// FRANKY Digital Body · private per-project memory
#include "franky.hpp"
#include <algorithm>
#include <array>
#include <cerrno>
#include <fcntl.h>
#include <linux/fs.h>
#include <sys/random.h>
#include <sys/syscall.h>
#include <chrono>
#include <cstdint>
#include <limits>
#include <mutex>
#include <stdexcept>
#include <string>
#include <sys/stat.h>
#include <unistd.h>

#if __has_include(<sqlite3.h>)
#include <sqlite3.h>
#else
// Small, stable subset of the SQLite 3 C ABI for runtime-only RDL builds.
extern "C" {
struct sqlite3;
struct sqlite3_stmt;
using sqlite3_int64 = long long;
int sqlite3_open_v2(const char*, sqlite3**, int, const char*);
int sqlite3_close_v2(sqlite3*);
const char* sqlite3_errmsg(sqlite3*);
int sqlite3_busy_timeout(sqlite3*,int);
int sqlite3_exec(sqlite3*,const char*,int(*)(void*,int,char**,char**),void*,char**);
int sqlite3_prepare_v2(sqlite3*,const char*,int,sqlite3_stmt**,const char**);
int sqlite3_finalize(sqlite3_stmt*);
int sqlite3_step(sqlite3_stmt*);
int sqlite3_bind_int64(sqlite3_stmt*,int,sqlite3_int64);
int sqlite3_bind_text(sqlite3_stmt*,int,const char*,int,void(*)(void*));
int sqlite3_bind_blob(sqlite3_stmt*,int,const void*,int,void(*)(void*));
sqlite3_int64 sqlite3_column_int64(sqlite3_stmt*,int);
const unsigned char* sqlite3_column_text(sqlite3_stmt*,int);
const void* sqlite3_column_blob(sqlite3_stmt*,int);
int sqlite3_column_bytes(sqlite3_stmt*,int);
sqlite3_int64 sqlite3_last_insert_rowid(sqlite3*);
}
constexpr int SQLITE_OK=0, SQLITE_ROW=100, SQLITE_DONE=101;
constexpr int SQLITE_OPEN_READWRITE=2, SQLITE_OPEN_CREATE=4,
              SQLITE_OPEN_FULLMUTEX=0x10000, SQLITE_OPEN_NOFOLLOW=0x01000000;
#define SQLITE_TRANSIENT (reinterpret_cast<void(*)(void*)>(-1))
#endif

namespace franky {
namespace {
using std::string;
using std::runtime_error;
using Number = std::int64_t;
Number timestamp_ms(){
    return std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::system_clock::now().time_since_epoch()).count();
}

class Database final {
    sqlite3* handle = nullptr;
public:
    explicit Database(const string& file){
        constexpr int flags=SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE |
                            SQLITE_OPEN_FULLMUTEX | SQLITE_OPEN_NOFOLLOW;
        try {
            check(sqlite3_open_v2(file.c_str(), &handle, flags, nullptr));
            check(sqlite3_busy_timeout(handle, 8000));
            sql("PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; "
                "PRAGMA synchronous=FULL; PRAGMA temp_store=MEMORY;");
        } catch(...) {
            sqlite3_close_v2(handle);
            throw;
        }
    }
    Database(const Database&)=delete;
    Database& operator=(const Database&)=delete;
    ~Database(){ sqlite3_close_v2(handle); }
    void check(int rc) const {
        if(rc!=SQLITE_OK)
            throw runtime_error(string("Memoria FRANKY: ")+
                                (handle? sqlite3_errmsg(handle): "SQLite no disponible"));
    }
    void sql(const char* query) const {
        check(sqlite3_exec(handle,query,nullptr,nullptr,nullptr));
    }
    sqlite3* raw() const { return handle; }
    Number inserted_id() const { return sqlite3_last_insert_rowid(handle); }
};

class Statement final {
    Database& db;
    sqlite3_stmt* st = nullptr;
public:
    Statement(Database& connection, const char* query): db(connection){
        db.check(sqlite3_prepare_v2(db.raw(),query,-1,&st,nullptr));
    }
    Statement(const Statement&)=delete;
    Statement& operator=(const Statement&)=delete;
    ~Statement(){ sqlite3_finalize(st); }
    Statement& bind(int slot, Number value){
        db.check(sqlite3_bind_int64(st,slot,value));
        return *this;
    }
    Statement& bind(int slot, const string& value){
        if(value.size()>size_t(std::numeric_limits<int>::max()))
            throw runtime_error("Texto demasiado largo");
        db.check(sqlite3_bind_text(st,slot,value.c_str(),int(value.size()),SQLITE_TRANSIENT));
        return *this;
    }
    Statement& bind_blob(int slot, const string& value){
        if(value.size()>size_t(std::numeric_limits<int>::max()))
            throw runtime_error("Contenido demasiado grande");
        db.check(sqlite3_bind_blob(st,slot,value.c_str(),int(value.size()),SQLITE_TRANSIENT));
        return *this;
    }
    bool next(){
        const int rc=sqlite3_step(st);
        if(rc==SQLITE_ROW)return true;
        if(rc==SQLITE_DONE)return false;
        db.check(rc);
        return false;
    }
    void execute(){
        if(next())throw runtime_error("Respuesta SQLite inesperada");
    }
    Number number(int column) const {return sqlite3_column_int64(st,column);}
    string text(int column) const {
        const auto* p=sqlite3_column_text(st,column);
        if(!p)throw runtime_error("Texto ausente en la memoria de FRANKY");
        return string(reinterpret_cast<const char*>(p),sqlite3_column_bytes(st,column));
    }
    string blob(int column) const {
        const void* p=sqlite3_column_blob(st,column);
        const int n=sqlite3_column_bytes(st,column);
        if(!n)return {};
        if(!p)throw runtime_error("Contenido inaccesible");
        return string(static_cast<const char*>(p),n);
    }
};

class Transaction final {
    Database& db;
    bool committed=false;
public:
    explicit Transaction(Database& database):db(database){db.sql("BEGIN IMMEDIATE");}
    Transaction(const Transaction&)=delete;
    Transaction& operator=(const Transaction&)=delete;
    ~Transaction(){
        if(!committed)sqlite3_exec(db.raw(),"ROLLBACK",nullptr,nullptr,nullptr);
    }
    void commit(){db.sql("COMMIT");committed=true;}
};

struct Descriptor {
    const int fd;
    explicit Descriptor(int value):fd(value){
        if(fd<0)throw runtime_error("No se pudo abrir el recurso privado de FRANKY");
    }
    ~Descriptor(){ close(fd); }
    Descriptor(const Descriptor&)=delete;
    Descriptor& operator=(const Descriptor&)=delete;
};

string db_file(const Context& ctx){
    if(ctx.hand<1 || ctx.hand>4)throw runtime_error("La mano debe estar entre 1 y 4");
    struct stat info{};
    if(ctx.state.empty() || ctx.state.front()!='/' || lstat(ctx.state.c_str(),&info)
       || !S_ISDIR(info.st_mode) || info.st_uid!=geteuid() || (info.st_mode&0077))
        throw runtime_error("La memoria requiere un directorio privado de FRANKY");
    const auto path=ctx.state+"/memory.sqlite3";
    // Closing a second fd for an active SQLite database invalidates process-wide
    // POSIX record locks. Only open a new inode once, before its first use.
    static std::mutex create_lock;
    const std::lock_guard<std::mutex> guard(create_lock);
    const int fd=open(path.c_str(),O_CREAT|O_EXCL|O_RDWR|O_CLOEXEC|O_NOFOLLOW,0600);
    if(fd>=0)close(fd);
    else if(errno!=EEXIST)throw runtime_error("No se pudo crear la memoria privada de FRANKY");
    if(lstat(path.c_str(),&info) || !S_ISREG(info.st_mode) || info.st_uid!=geteuid()
       || info.st_nlink!=1 || (info.st_mode&0077))
        throw runtime_error("La base de memoria no es privada");
    return path;
}

void schema(Database& db){
    Number v;
    {
        Statement q(db,"PRAGMA user_version");
        if(!q.next())throw runtime_error("No se pudo leer la versión de memoria");
        v=q.number(0);
    }
    if(v==1)return;
    if(v!=0)throw runtime_error("Versión de memoria más nueva que este ejecutable");
    Transaction tx(db);
    db.sql(R"sql(
        CREATE TABLE IF NOT EXISTS notes(
            id INTEGER PRIMARY KEY, hand INTEGER NOT NULL CHECK(hand BETWEEN 1 AND 4),
            mission TEXT NOT NULL, task INTEGER NOT NULL, created_ms INTEGER NOT NULL,
            kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS notes_hand_id ON notes(hand,id);
        CREATE TABLE IF NOT EXISTS clipboard(
            hand INTEGER PRIMARY KEY CHECK(hand BETWEEN 1 AND 4),
            created_ms INTEGER NOT NULL, source TEXT NOT NULL,
            digest TEXT NOT NULL, data BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS contents(
            digest TEXT PRIMARY KEY, data BLOB NOT NULL);
        CREATE TABLE IF NOT EXISTS versions(
            id INTEGER PRIMARY KEY, source TEXT NOT NULL,
            digest TEXT NOT NULL REFERENCES contents(digest), hand INTEGER NOT NULL,
            mission TEXT NOT NULL, created_ms INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS version_source_id ON versions(source,id);
        CREATE TABLE IF NOT EXISTS timeline(
            source TEXT NOT NULL, pos INTEGER NOT NULL,
            version INTEGER NOT NULL REFERENCES versions(id), PRIMARY KEY(source,pos));
        CREATE TABLE IF NOT EXISTS cursors(source TEXT PRIMARY KEY,pos INTEGER NOT NULL);
        PRAGMA user_version=1;
    )sql");
    tx.commit();
}

string field(const Json& req,const string& key,size_t max,bool required=true){
    const auto value=req.str(key);
    if((value.empty() && required) || value.size()>max || clean_utf8(value)!=value)
        throw runtime_error("Campo ausente, inválido o demasiado largo: "+key);
    return value;
}
Number limit(const Json& req){
    Number n=req.num("limit",20);
    if(n<1 || n>100)throw runtime_error("limit debe estar entre 1 y 100");
    return n;
}
Number positive(const Json& req,const string& key){
    Number n=req.num(key,0);
    if(n<=0)throw runtime_error("Se requiere un identificador positivo: "+key);
    return n;
}
Number before(const Json& req){
    return req.has("before") ? positive(req,"before") : std::numeric_limits<Number>::max();
}
Number add_note(Database& db, const Context& ctx, const string& kind,
                const string& title,const string& body) {
    Statement q(db,"INSERT INTO notes(hand,mission,task,created_ms,kind,title,body)"
                   " VALUES(?,?,?,?,?,?,?)");
    q.bind(1,ctx.hand).bind(2,ctx.mission).bind(3,ctx.task).bind(4,timestamp_ms())
     .bind(5,kind).bind(6,title).bind(7,body).execute();
    return db.inserted_id();
}

string preview(const string& text){
    if(text.size()<=512)return text;
    size_t n=512;
    while(n && (static_cast<unsigned char>(text[n])&0xc0)==0x80)--n;
    return text.substr(0,n);
}

Json notebook(Database& db, const Context& ctx,const Json& req,const string& action){
    Json result;
    if(action=="append"){
        const auto kind=req.str("kind","knowledge");
        if(kind!="knowledge" && kind!="progress" && kind!="hypothesis" && kind!="decision")
            throw runtime_error("kind debe ser knowledge, progress, hypothesis o decision");
        auto title=field(req,"title",256,false);
        auto body=field(req,"text",16384);
        ctx.phase("notebook_save");
        Transaction tx(db);
        result.set("id",add_note(db,ctx,kind,title,body));
        tx.commit();
        result.set("kind",kind);
        return result;
    }
    if(action!="list" && action!="get")throw runtime_error("Acción de cuaderno desconocida");
    ctx.phase("notebook_read");
    bool get=action=="get";
    const auto query=field(req,"query",256,false);
    const auto kind=field(req,"kind",32,false);
    const Number maximum=get?1:limit(req);
    Statement q(db, "SELECT id,task,mission,created_ms,kind,title,body FROM notes "
                    "WHERE hand=? AND (?2=0 OR id=?2) AND id<?3 "
                    "AND (?4='' OR kind=?4) "
                    "AND (?5='' OR instr(lower(body),lower(?5))>0 OR instr(lower(title),lower(?5))>0) "
                    "ORDER BY id DESC LIMIT ?6");
    q.bind(1,ctx.hand).bind(2,get?positive(req,"id"):0).bind(3,before(req))
     .bind(4,kind).bind(5,query).bind(6,maximum+1);
    Json entries=Json::array();
    Number cursor=0;
    while(q.next()){
        if(entries.length()>=maximum){ result.set("next_before",cursor); break; }
        Json row;
        cursor=q.number(0);
        row.set("id",cursor); row.set("task",q.number(1));
        row.set("mission",q.text(2)); row.set("created_ms",q.number(3));
        row.set("kind",q.text(4)); row.set("title",q.text(5));
        const auto text=q.text(6);
        row.set("text",get ? text : preview(text));
        row.boolean("truncated",!get && text.size()>512);
        if(get){result.set("entry",row);return result;}
        entries.add(row);
    }
    if(get)throw runtime_error("La entrada no existe en el cuaderno de esta mano");
    result.set("entries",entries);
    return result;
}

Bytes bytes_from(const string& raw){return Bytes(raw.begin(),raw.end());}
string raw_from(const Bytes& b){return string(b.begin(),b.end());}

Json clipboard(Database& db, const Context& ctx,const Json& req,const string& action){
    Json result;
    if(action=="clear"){
        ctx.phase("clipboard_clear");
        Transaction tx(db);
        Statement(db,"DELETE FROM clipboard WHERE hand=?").bind(1,ctx.hand).execute();
        tx.commit();
        result.boolean("empty",true);
        return result;
    }
    if(action=="copy"){
        if(req.has("text")==req.has("source"))
            throw runtime_error("Elige un único origen del portapapeles, text o source");
        ctx.phase("clipboard_copy");
        const string source=req.has("source") ? field(req,"source",255) : "";
        const auto data=source.empty() ? bytes_from(field(req,"text",1024*1024,false)) : ctx.read(source);
        const auto digest=sha256(data);
        const Number stamp=timestamp_ms();
        ctx.check();
        Transaction tx(db);
        Statement q(db,"INSERT OR REPLACE INTO clipboard(hand,created_ms,source,digest,data) "
                       "VALUES(?,?,?,?,?)");
        q.bind(1,ctx.hand).bind(2,stamp).bind(3,source).bind(4,digest).bind_blob(5,raw_from(data)).execute();
        tx.commit();
        result.set("sha256",digest); result.set("bytes",Number(data.size()));
        result.set("source",source); result.set("created_ms",stamp);
        result.boolean("empty",false);
        return result;
    }
    if(action!="peek" && action!="paste")throw runtime_error("Acción de portapapeles desconocida");
    ctx.phase(action=="paste"?"clipboard_paste":"clipboard_peek");
    Bytes data;
    {
        // Finalize the read before publish(), which saves a snapshot through another connection.
        Statement q(db,"SELECT created_ms,source,digest,data FROM clipboard WHERE hand=?");
        q.bind(1,ctx.hand);
        if(!q.next()){
            if(action=="paste")throw runtime_error("Portapapeles vacío para esta mano");
            result.boolean("empty",true);
            return result;
        }
        result.boolean("empty",false);
        data=bytes_from(q.blob(3));
        if(sha256(data)!=q.text(2))throw runtime_error("Contenido del portapapeles alterado");
        result.set("created_ms",q.number(0));result.set("source",q.text(1));
        result.set("sha256",q.text(2));result.set("bytes",Number(data.size()));
        if(req.flag("preview",false) && action=="peek" && q.text(1).empty()){
            result.set("preview",preview(raw_from(data)));
            result.boolean("truncated",data.size()>512);
        }
    }
    if(action=="paste"){
        const auto dest=field(req,"destination",255);
        ctx.check();ctx.publish(dest,data);
        result.set("destination",dest);
    }
    return result;
}

struct Revision {
    Number pos=0;
    Number id=0;
    string digest;
};
Revision position(Database& db,const string& name,Number offset=0){
    Statement q(db,"SELECT t.pos,t.version,v.digest FROM cursors c "
                   "JOIN timeline t ON c.source=t.source AND t.pos=c.pos+?1 "
                   "JOIN versions v ON t.version=v.id AND t.source=v.source "
                   "WHERE c.source=?2");
    q.bind(1,offset).bind(2,name);
    if(!q.next())return {};
    return {q.number(0),q.number(1),q.text(2)};
}
void set_position(Database& db,const string& name,Number pos){
    Statement(db,"INSERT OR REPLACE INTO cursors(source,pos) VALUES(?,?)")
        .bind(1,name).bind(2,pos).execute();
}

// Repeated bytes share an object, and a new edit after undo only branches the
// active timeline. All older versions remain available for copy recovery.
Revision store(Database& db,const Context& ctx,const string& name,
               const Bytes& data,const string& digest){
    Revision current=position(db,name);
    if(current.digest==digest)return current;
    Statement(db,"INSERT OR IGNORE INTO contents(digest,data) VALUES(?,?)")
        .bind(1,digest).bind_blob(2,raw_from(data)).execute();
    Statement(db,"INSERT INTO versions(source,digest,hand,mission,created_ms) VALUES(?,?,?,?,?)")
        .bind(1,name).bind(2,digest).bind(3,ctx.hand).bind(4,ctx.mission).bind(5,timestamp_ms()).execute();
    const Number id=db.inserted_id();
    Statement(db,"DELETE FROM timeline WHERE source=? AND pos>?")
        .bind(1,name).bind(2,current.pos).execute();
    Statement(db,"INSERT INTO timeline(source,pos,version) VALUES(?,?,?)")
        .bind(1,name).bind(2,current.pos+1).bind(3,id).execute();
    set_position(db,name,current.pos+1);
    return {current.pos+1,id,digest};
}

Bytes retrieve(Database& db,const string& name,Number version){
    Statement q(db,"SELECT c.data,c.digest FROM versions v JOIN contents c ON "
                   "v.digest=c.digest WHERE v.source=? AND v.id=?");
    q.bind(1,name).bind(2,version);
    if(!q.next())throw runtime_error("La versión no corresponde a este archivo y proyecto");
    auto data=bytes_from(q.blob(0));
    if(sha256(data)!=q.text(1))throw runtime_error("Versión alterada. Recuperación cancelada");
    return data;
}

Json versions(Database& db,const Json& req,const string& name){
    const Number maximum=limit(req);
    Json result;
    Json rows=Json::array();
    Statement q(db,"SELECT v.id,v.digest,v.hand,v.mission,v.created_ms,length(c.data),"
                   "EXISTS(SELECT 1 FROM timeline t JOIN cursors u "
                   "ON u.source=t.source AND t.pos=u.pos WHERE t.version=v.id) "
                   "FROM versions v JOIN contents c ON v.digest=c.digest "
                   "WHERE v.source=? AND v.id<? ORDER BY v.id DESC LIMIT ?");
    q.bind(1,name).bind(2,before(req)).bind(3,maximum+1);
    Number cursor=0;
    while(q.next()){
        if(rows.length()>=maximum){result.set("next_before",cursor);break;}
        Json row;cursor=q.number(0);
        row.set("version",cursor);row.set("sha256",q.text(1));row.set("hand",q.number(2));
        row.set("mission",q.text(3));row.set("created_ms",q.number(4));row.set("bytes",q.number(5));
        row.boolean("current_snapshot",q.number(6)!=0);
        rows.add(row);
    }
    result.set("versions",rows);
    return result;
}

bool same_file(const struct stat& a,const struct stat& b){
    return a.st_dev==b.st_dev && a.st_ino==b.st_ino;
}
bool names_file(int dir,const string& name,const struct stat& expected){
    struct stat now{};
    return fstatat(dir,name.c_str(),&now,AT_SYMLINK_NOFOLLOW)==0 && same_file(now,expected);
}
bool matches_fd(int fd,const Bytes& data){
    std::array<unsigned char,32768> buf;
    size_t i=0;
    while(i<data.size()){
        const ssize_t r=pread(fd,buf.data(),std::min(buf.size(),data.size()-i),off_t(i));
        if(r<0 && errno==EINTR)continue;
        if(r<=0 || !std::equal(buf.begin(),buf.begin()+r,data.begin()+i))return false;
        i+=size_t(r);
    }
    struct stat file{};
    return fstat(fd,&file)==0 && file.st_size==off_t(data.size());
}

string temp_name(){
    unsigned char random[16]{};
    if(getrandom(random,sizeof random,0)!=ssize_t(sizeof random))
        throw runtime_error("No se pudo generar un nombre temporal");
    string name=".franky-restore-";
    for(unsigned c:random){
        name.push_back("0123456789abcdef"[c/16]);
        name.push_back("0123456789abcdef"[c%16]);
    }
    return name;
}

void exchange(const Context& ctx,const string& name,const Bytes& current,
              const Bytes& target,Transaction& tx){
    const int dir=ctx.root;
    Descriptor old(openat(dir,name.c_str(),O_RDONLY|O_NOFOLLOW|O_NONBLOCK|O_CLOEXEC));
    struct stat a{},b{};
    if(fstat(old.fd,&a) || !S_ISREG(a.st_mode) || a.st_nlink!=1 || a.st_uid!=geteuid()
       || (a.st_mode&07000)!=0 || !(a.st_mode&S_IWUSR) || !matches_fd(old.fd,current))
        throw runtime_error("La fuente cambió o no es un archivo propio y editable de enlace único");
    const auto tmp=temp_name();
    Descriptor fresh(openat(dir,tmp.c_str(),O_CREAT|O_EXCL|O_RDWR|O_NOFOLLOW|O_CLOEXEC,0600));
    if(fstat(fresh.fd,&b))throw runtime_error("Fallo de control del archivo temporal de restauración");
    auto swap=[&]{
        return syscall(SYS_renameat2,dir,name.c_str(),dir,tmp.c_str(),RENAME_EXCHANGE)==0;
    };
    bool exchanged=false;
    try {
        size_t i=0;
        while(i<target.size()){
            const ssize_t n=write(fresh.fd,target.data()+i,target.size()-i);
            if(n<0 && errno==EINTR)continue;
            if(n<=0)throw runtime_error("Fallo escribiendo la versión recuperada");
            i+=size_t(n);
        }
        if(fchmod(fresh.fd,a.st_mode&0777) || fsync(fresh.fd) || !matches_fd(fresh.fd,target))
            throw runtime_error("Falló la comprobación de la copia temporal");
        ctx.check();
        if(!names_file(dir,name,a) || !names_file(dir,tmp,b) || !swap())
            throw runtime_error("Intercambio atómico no disponible o archivo sustituido");
        exchanged=true;
        if(!names_file(dir,tmp,a) || !names_file(dir,name,b) || !matches_fd(old.fd,current)
           || !matches_fd(fresh.fd,target) || fsync(dir))
            throw runtime_error("Conflicto al verificar la restauración");
        tx.commit();
    } catch(...){
        if(exchanged){
            // Avoid overwriting a concurrent replacement during rollback.
            if(!names_file(dir,name,b) || !names_file(dir,tmp,a) || !swap())
                throw runtime_error("Conflicto externo. Revisa el original temporal "+tmp);
            fsync(dir);
        }
        if(names_file(dir,tmp,b))unlinkat(dir,tmp.c_str(),0);
        throw;
    }
    if(!names_file(dir,tmp,a) || unlinkat(dir,tmp.c_str(),0) || fsync(dir))
        throw runtime_error("Versión aplicada. No se confirmó la limpieza de "+tmp);
}

Json restore(Database& db,const Context& ctx,const Json& req,const string& action){
    const auto name=field(req,"source",255);
    Json out;
    if(action=="list"){
        ctx.phase("list_versions");
        return versions(db,req,name);
    }
    if(action=="save"){
        ctx.phase("snapshot");
        const auto data=ctx.read(name);
        const auto digest=sha256(data);
        ctx.check();
        Transaction tx(db);
        const auto saved=store(db,ctx,name,data,digest);
        tx.commit();
        out.set("version",saved.id);out.set("sha256",digest);out.set("bytes",Number(data.size()));
        return out;
    }
    if(action=="recover"){
        const auto id=positive(req,"version");
        const auto destination=field(req,"destination",255);
        if(name==destination)throw runtime_error("La recuperación exige un destino nuevo");
        ctx.phase("recover_copy");
        const auto data=retrieve(db,name,id);
        ctx.check();ctx.publish(destination,data);
        out.set("destination",destination);out.set("version",id);
        out.set("sha256",sha256(data));out.set("bytes",Number(data.size()));
        return out;
    }
    if(action!="undo" && action!="redo")throw runtime_error("Acción de restauración desconocida");
    if(!req.flag("confirm",false))throw runtime_error("Se requiere confirmar la sustitución con confirm=true");
    const auto expected=field(req,"expected_sha256",64);
    ctx.phase("verify_current");
    const auto current=ctx.read(name);
    if(sha256(current)!=expected)throw runtime_error("El archivo actual no coincide con expected_sha256");
    ctx.check();
    // Save a newly observed edit before moving the cursor, even if the system
    // halts after the atomic filesystem exchange and before the last COMMIT.
    {
        Transaction guard(db);
        if(action=="redo" && position(db,name).digest!=expected)
            throw runtime_error("El archivo ha cambiado después de deshacer");
        if(action=="undo" && position(db,name).id==0)
            throw runtime_error("Falta una versión guardada anterior");
        store(db,ctx,name,current,expected);
        guard.commit();
    }
    ctx.phase(action=="undo"?"undo":"redo");
    Transaction tx(db);
    const auto head=position(db,name);
    if(head.digest!=expected)throw runtime_error("Conflicto de versiones al restaurar");
    const auto revision=position(db,name,action=="undo"?-1:1);
    if(!revision.id)throw runtime_error("No existe otra versión en esa dirección");
    const auto data=retrieve(db,name,revision.id);
    set_position(db,name,revision.pos);
    exchange(ctx,name,current,data,tx);
    out.set("previous_version",head.id);out.set("version",revision.id);
    out.set("sha256",revision.digest);out.set("bytes",Number(data.size()));
    return out;
}
} // anonymous namespace

void snapshot(const Context& ctx,const string& name,const Bytes& data){
    Database db(db_file(ctx));schema(db);
    const auto digest=sha256(data);
    Transaction tx(db);
    store(db,ctx,name,data,digest);
    tx.commit();
}

void journal(const Context& ctx,const Json& event){
    // A completion record never copies command/output, argv, note text,
    // clipboard data or file contents into a second notebook.
    const auto tool=event.str("tool","franky");
    const auto state=event.str("event","task_finished");
    string action=event.str("action");
    if(action.empty() && event.has("result") &&
       (tool=="notebook" || tool=="clipboard" || tool=="restore")){
        action=event.get("result").str("action");
    }
    if(state=="task_verified" &&
       ((tool=="notebook" && (action=="list" || action=="get")) ||
        (tool=="clipboard" && action=="peek") ||
        (tool=="restore" && action=="list")))return;
    Json summary;
    summary.set("tool",tool);summary.set("event",state);
    if(!action.empty())summary.set("action",action);
    for(const auto* key:{"elapsed_ns","elapsed_us","duration_us","wall_us","cpu_us","rss_kib"})
        if(event.has(key))summary.set(key,event.num(key));
    Database db(db_file(ctx));schema(db);
    Transaction tx(db);
    add_note(db,ctx,"journal",tool+" · "+state,summary.dump());
    tx.commit();
}

Json memory(const Context& ctx,const Json& req){
    ctx.check();
    const auto tool=field(req,"tool",32);
    const auto action=field(req,"action",32);
    Database db(db_file(ctx));schema(db);
    Json result;
    if(tool=="notebook")result=notebook(db,ctx,req,action);
    else if(tool=="clipboard")result=clipboard(db,ctx,req,action);
    else if(tool=="restore")result=restore(db,ctx,req,action);
    else throw runtime_error("Herramienta de memoria desconocida");
    result.set("hand",Number(ctx.hand));result.set("action",action);
    result.boolean("ok",true);
    return result;
}
} // namespace franky
