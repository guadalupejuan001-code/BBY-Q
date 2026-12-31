#include "io.hpp"
#include "core.h"
#include <array>
#include <algorithm>
#include <chrono>
#include <csignal>
#include <condition_variable>
#include <cstdio>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <fcntl.h>
#include <iostream>
#include <map>
#include <mutex>
#include <set>
#include <sstream>
#include <sys/file.h>
#include <sys/resource.h>
#include <sys/stat.h>
#include <thread>
#include <unistd.h>

namespace franky {
using std::runtime_error;
using U=uint64_t;
namespace fs=std::filesystem;
static std::atomic_bool cancelled{false};
static_assert(std::atomic_bool::is_always_lock_free);
static void cancel(int){cancelled.store(true);}
static int64_t ns(){
    timespec t{};clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec*1000000000LL+t.tv_nsec;
}
static int64_t cpu(){
    timespec t{};clock_gettime(CLOCK_THREAD_CPUTIME_ID,&t);return t.tv_sec*1000000000LL+t.tv_nsec;
}
static std::mutex writing;
static int64_t seq=0;
static void send(Json e){
    std::lock_guard<std::mutex> lock(writing);
    e.set("seq",++seq);e.set("at_ns",ns());e.set("protocol","franky.body/2");
    std::cout<<e.dump()<<'\n'<<std::flush;
    if(!std::cout)cancelled.store(true);
}
struct Spec{const char* gesture; const char* label; const char* actions;const char* fields;};
static const std::map<string,Spec> registry={
 {"notebook",{"notebook","Cuaderno","append list get","kind text title id query limit before"}},
 {"clipboard",{"clipboard","Portapapeles","copy paste peek clear","text source destination preview"}},
 {"restore",{"restore","Restaurador","save list recover undo redo","source destination version limit before confirm expected_sha256"}},
 {"terminal",{"terminal","Terminal","build test check","source destination expected_stdout entry args expected_value timeout_ms"}},
 {"debug",{"debug","Depurador","test","source expected_stdout timeout_ms"}},
 {"media",{"media","Multimedia","inspect convert rotate crop resize trim volume edit","source destination turn width height crop_x crop_y crop_w crop_h start_ms duration_ms gain_db"}},
 {"meter",{"meter","Medidor","system benchmark","source samples operation"}},
 {"scan",{"magnifier","Lupa","","source pattern"}},
 {"compare",{"compare","Comparador","","source other"}},
 {"copy",{"glove","Copia","","source destination"}},
 {"note",{"keyboard","Teclado de notas","","text destination"}},
 {"hash",{"verify","Verificador","","source"}},
 {"replace",{"pencil","Editor","","source pattern replacement destination"}}
};
static Json catalog(){
    Json event,list=Json::array();event.set("event","catalog");event.set("product","Handky");event.set("host","FRANKY");event.set("module","franky.handky");event.set("version","0.3.0");
    event.set("hands",int64_t(4));event.set("max_tasks",int64_t(64));
    for(const auto& [name,s]:registry){
        Json item;item.set("tool",name);item.set("label",s.label);item.set("gesture",s.gesture);
        item.boolean("requires_exec",name=="terminal"||name=="debug");
        item.boolean("requires_hand",name=="notebook"||name=="clipboard");
        item.set("actions",s.actions);item.set("fields",s.fields);list.add(item);
    }event.set("tools",list);return event;
}
struct Record {U state=0,after=0,read=0,write=0,hand=0;};
static_assert(sizeof(Record)==40);
struct Task {
    Json req;string tool,label,action;
    bool done=false,ok=false;
    std::thread thread;
};
static bool in_words(const string& words,const string& key){
    if(key.empty()||key.find(' ')!=string::npos)return false;
    return (" "+words+" ").find(" "+key+" ")!=string::npos;
}
struct Plan {
    std::array<Record,64> g{};
    std::array<Task,64> tasks;
    int n=0;
    uint8_t* mem(){return reinterpret_cast<uint8_t*>(g.data());}
    static constexpr size_t bytes=sizeof(g);
    std::map<string,int> objects;
    U resource(const string& name){
        if(!valid_name(name))throw runtime_error("Ruta inválida. Se requiere un nombre simple");
        int index=objects.emplace(name,int(objects.size())).first->second;
        if(index>=64)throw runtime_error("Más de 64 recursos en el plan");
        return U(1)<<index;
    }
    explicit Plan(const Json& input){
        Json list=input;
        if(input.dump().front()=='{'){
            for(auto& k:input.keys())if(k!="tasks"&&k!="label")throw runtime_error("Campo de misión desconocido: "+k);
            list=input.get("tasks");
        }
        n=list.length();
        if(n<1||n>64)throw runtime_error("Se admiten entre 1 y 64 tareas");
        U creates=0;
        for(int i=0;i<n;i++){
            auto& t=tasks[i];auto& rec=g[i];t.req=list.at(i);auto& q=t.req;
            auto tool=t.tool=q.str("tool");if(!registry.count(tool))throw runtime_error("Herramienta sin registrar: "+tool);
            const auto& spec=registry.at(tool);
            t.label=q.str("label",spec.label);t.action=q.str("action");
            if(t.label.size()>256)throw runtime_error("Etiqueta demasiado larga");
            for(auto& key:q.keys())if(!in_words("tool action label hand after",key)&&!in_words(spec.fields,key))
                throw runtime_error("Campo desconocido para "+tool+": "+key);
            if(q.has("action")&&!in_words(spec.actions,t.action))throw runtime_error("Acción no válida en "+tool);
            int64_t hand=q.num("hand",0);
            if(hand<0||hand>4||(!hand&&(q.has("hand")||tool=="clipboard"||tool=="notebook")))
                throw runtime_error("La mano debe estar entre 1 y 4");
            rec.hand=hand;
            if(q.has("after")){
                auto a=q.get("after");if(a.length()>64)throw runtime_error("Demasiadas dependencias");
                for(int k=0;k<a.length();++k){
                    int64_t ix=a.at(k).integer();
                    if(ix<0||ix>=n)throw runtime_error("Dependencia fuera de rango");
                    rec.after|=U(1)<<ix;
                }
            }
            bool undo=tool=="restore"&&(t.action=="undo"||t.action=="redo");
            if((tool=="notebook"||tool=="restore"||tool=="clipboard"||tool=="media")&&t.action.empty())
                throw runtime_error("Indica la acción para "+tool);
            if(q.has("source")){
                auto mask=resource(q.str("source"));
                if(undo)rec.write|=mask;
                else rec.read|=mask;
            }
            if(q.has("other"))rec.read|=resource(q.str("other"));
            if(q.has("destination")){
                auto mask=resource(q.str("destination"));
                if((rec.read|rec.write|creates)&mask)throw runtime_error("Salida duplicada o igual a la entrada");
                creates|=mask;rec.write|=mask;
            }
        }
        U err=0;
        if(!mx_valid(mem(),bytes,&err,n)||err)throw runtime_error("Grafo inválido o cíclico");
        std::array<U,64> closure{};
        for(int i=0;i<n;i++)closure[i]=g[i].after;
        for(int k=0;k<n;k++)for(int i=0;i<n;i++)if(closure[i]&(U(1)<<k))closure[i]|=closure[k];
        for(int i=0;i<n;i++)for(int j=0;j<i;j++){
            bool clash=(g[i].write&(g[j].read|g[j].write))||(g[j].write&g[i].read);
            if(clash&&!(closure[i]&(U(1)<<j))&&!(closure[j]&(U(1)<<i)))
                throw runtime_error("Conflicto de recursos. Especifica el orden con after");
        }
    }
    ~Plan(){for(auto& t:tasks)if(t.thread.joinable())t.thread.join();}
};
static Json basic(const string& mission,const string& type,int hand,int index,const Task* t){
    Json e;e.set("mission",mission);e.set("event",type);e.set("hand",int64_t(hand));e.set("task",int64_t(index));
    if(t){
        e.set("tool",t->tool);e.set("gesture",registry.at(t->tool).gesture);e.set("label",t->label);
        if(!t->action.empty())e.set("action",t->action);
        for(const char *k:{"source","destination"})if(t->req.has(k))e.set(k,t->req.str(k));
    }return e;
}
struct Mission {
    const int root;
    const string state,mid=identity();
    const bool allow_exec;
    std::mutex wake;std::condition_variable cv;
    Mission(int fd,string s,bool a):root(fd),state(std::move(s)),allow_exec(a){}
    void job(Task& t,int h,int i){
        const auto begin=ns(),startcpu=cpu();
        auto e=basic(mid,"task_started",h,i,&t);e.set("begin_ns",begin);send(e);
        Context c{h,i,mid,state,state+"/work-"+mid+"-"+std::to_string(i),root,allow_exec,&cancelled,
            [&](const string& name,const Json& detail){
                auto j=basic(mid,"task_phase",h,i,&t);j.set("begin_ns",begin);j.set("phase",name);
                j.set("elapsed_ns",ns()-begin);j.set("detail",detail);send(j);
            }};
        Json result;
        bool created=false;
        try{
            c.check();
            if(mkdir(c.temp.c_str(),0700))throw runtime_error("Espacio temporal no disponible");
            created=true;
            c.phase("running");
            result=operations(c,t.req);t.ok=result.flag("ok",true);
        }catch(const std::exception& ex){t.ok=false;result.set("error",clean_utf8(ex.what()));}
        if(created){std::error_code ec;fs::remove_all(c.temp,ec);if(ec)result.set("cleanup_warning","Temporal sin retirar");}
        auto end=ns();uint64_t err=0;uint8_t none=0;
        Json f=basic(mid,t.ok?"task_verified":"task_failed",h,i,&t);
        f.set("begin_ns",begin);f.set("end_ns",end);
        f.set("elapsed_ns",int64_t(mx_elapsed_ns(&none,1,&err,begin,end)));f.set("cpu_us",int64_t((cpu()-startcpu)/1000));
        f.boolean("cancelled",!t.ok&&cancelled.load());
        try{journal(c,f);}catch(const std::exception& ex){
            f.set("journal_error",clean_utf8(ex.what()));
            f.boolean("operation_succeeded",t.ok);t.ok=false;f.set("event","task_failed");
            if(!result.has("error"))result.set("error","Operación realizada, falló el registro del cuaderno");
        }
        result.boolean("ok",t.ok);f.set("result",result);
        if(!t.ok)f.set("error",result.str("error","Falló la herramienta"));
        send(f);
        {std::lock_guard<std::mutex> lock(wake);t.done=true;}
        cv.notify_one();
    }
    int dispatch(Plan& p){
        auto start=ns();auto first=basic(mid,"mission_started",0,-1,nullptr);first.set("total",int64_t(p.n));send(first);
        int active[4]={-1,-1,-1,-1};U err=0;
        int finished=0,failed=0,blocked=0;int running=0,peak=0;
        while(finished<p.n){
            for(int h=0;h<4;h++){
                int i=active[h];if(i<0)continue;
                auto& t=p.tasks[i];
                {std::lock_guard<std::mutex> lock(wake);if(!t.done)continue;}
                t.thread.join();
                if(!mx_finish(p.mem(),p.bytes,&err,p.n,i,h+1,t.ok)||err)throw runtime_error("Fallo de estado MX");
                active[h]=-1;--running;++finished;if(!t.ok)++failed;
            }
            U before=0;
            for(int i=0;i<p.n;++i)if(p.g[i].state==0)before|=U(1)<<i;
            mx_propagate(p.mem(),p.bytes,&err,p.n);if(err)throw runtime_error("Fallo propagando dependencias");
            for(int i=0;i<p.n;++i)if((before&(U(1)<<i))&&(p.g[i].state==4||cancelled.load())){
                p.g[i].state=4;++finished;++blocked;
                auto b=basic(mid,"task_blocked",int(p.g[i].hand),i,&p.tasks[i]);
                b.set("reason",cancelled.load()?"cancelled":"dependency_failed");send(b);
            }
            for(int h=0;h<4&&!cancelled.load();h++)if(active[h]<0){
                U v=mx_claim(p.mem(),p.bytes,&err,p.n,h+1);
                if(err||v>U(p.n))throw runtime_error("Asignación MX fuera de rango");
                if(!v)continue;
                int i=int(v)-1;auto& t=p.tasks[i];
                try{t.thread=std::thread(&Mission::job,this,std::ref(t),h+1,i);}
                catch(...){cancelled.store(true);throw;}
                active[h]=i;peak=std::max(peak,++running);
            }
            if(finished==p.n)break;
            if(!running){if(cancelled.load())continue;throw runtime_error("Plan sin tareas disponibles");}
            std::unique_lock<std::mutex> guard(wake);
            cv.wait_for(guard,std::chrono::milliseconds(100),[&]{
                for(auto v:active)if(v>=0&&p.tasks[v].done)return true;
                return false;
            });
        }
        auto e=basic(mid,cancelled.load()?"mission_cancelled":failed?"mission_failed":"mission_verified",0,-1,nullptr);
        e.set("verified",int64_t(finished-failed-blocked));e.set("failed",int64_t(failed));
        e.set("blocked",int64_t(blocked));e.set("elapsed_ns",ns()-start);e.set("peak_assigned",int64_t(peak));send(e);
        return cancelled.load()?130:failed?1:0;
    }
};
static string input(const string& path){
    std::ifstream file;std::istream* in=&std::cin;
    if(path!="-"){file.open(path);if(!file)throw runtime_error("No se pudo abrir el plan");in=&file;}
    string data;char chunk[8192];
    do{
        in->read(chunk,sizeof chunk);data.append(chunk,size_t(in->gcount()));
        if(data.size()>1024*1024)throw runtime_error("Plan superior a 1 MiB");
    }while(*in);
    if(in->bad())throw runtime_error("Error de lectura del plan");
    return data;
}
int start(int argc,char** argv){
    umask(0077);signal(SIGINT,cancel);signal(SIGTERM,cancel);signal(SIGPIPE,SIG_IGN);
    if(argc==2&&string(argv[1])=="catalog"){send(catalog());return 0;}
    if(argc==3&&string(argv[1])=="pair"){
        pair_host(private_base(),argv[2]);Json e;e.set("event","franky_paired");send(e);return 0;
    }
    if((argc!=4&&argc!=5)||string(argv[1])!="run"||(argc==5&&string(argv[4])!="--allow-exec"))
        throw runtime_error("Uso: franky-mx catalog | pair /credencial | run PROYECTO PLAN.json|- [--allow-exec]");
    auto base=private_base();authorize(base);
    int root=open(argv[2],O_RDONLY|O_CLOEXEC|O_DIRECTORY|O_NOFOLLOW);
    if(root<0)throw runtime_error("Proyecto no disponible");
    auto state=project_state(base,root);
    auto payload=Json::parse(input(argv[3]));
    Mission m(root,state,argc==5);Plan plan(payload);
    bool preview=true;
    for(int i=0;i<plan.n;i++){
        const auto& t=plan.tasks[i];const auto& a=t.action;
        if((t.tool=="terminal"||t.tool=="debug")&&!m.allow_exec)
            throw runtime_error("FRANKY necesita autorización explícita para ejecutar un programa local");
        if(!((t.tool=="notebook"&&(a=="list"||a=="get"))||
            (t.tool=="clipboard"&&a=="peek")||(t.tool=="restore"&&a=="list")))preview=false;
    }
    if(!preview){
        int lock=open((state+"/mission.lock").c_str(),O_RDWR|O_CREAT|O_NOFOLLOW|O_CLOEXEC,0600);
        if(lock<0||flock(lock,LOCK_EX|LOCK_NB))throw runtime_error("Proyecto ocupado por otra misión");
    }
    return m.dispatch(plan);
}
}
int main(int argc,char** argv)try{return franky::start(argc,argv);}
catch(const std::exception& ex){
    franky::Json e;e.set("event","mission_rejected");e.set("error",franky::clean_utf8(ex.what()));franky::send(e);return 2;
}
