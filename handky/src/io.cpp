#include "io.hpp"
#include <algorithm>
#include <cerrno>
#include <cstring>
#include <filesystem>
#include <fcntl.h>
#include <openssl/sha.h>
#include <openssl/crypto.h>
#include <sys/random.h>
#include <sys/stat.h>
#include <unistd.h>
namespace franky {
namespace fs=std::filesystem;
using std::runtime_error;
constexpr size_t MAX_BYTES=32U<<20;
struct FD {
    int f;
    explicit FD(int fd):f(fd){if(f<0)throw runtime_error("No se pudo abrir el recurso: "+string(strerror(errno)));}
    ~FD(){close(f);}
    FD(const FD&)=delete; FD& operator=(const FD&)=delete;
};
string hex(const unsigned char* p,size_t n){
    const char *d="0123456789abcdef";string h;
    for(size_t i=0;i<n;i++){h+=d[p[i]>>4];h+=d[p[i]&15];}return h;
}
string sha256(const Bytes& b){
    unsigned char h[32];if(!SHA256(b.data(),b.size(),h))throw runtime_error("No se pudo verificar el contenido");
    return hex(h,sizeof h);
}
Bytes random_bytes(size_t n){
    Bytes b(n);for(size_t i=0;i<n;){ssize_t k=getrandom(b.data()+i,n-i,0);
        if(k<0&&errno==EINTR)continue;
        if(k<=0)throw runtime_error("No hay aleatoriedad del sistema");
        i+=k;
    }return b;
}
string identity(){auto b=random_bytes(16);return hex(b.data(),b.size());}
bool valid_name(const string& s){
    return !s.empty()&&s.size()<=160&&s[0]!='.'&&s!="-"
        &&s.find('/')==string::npos&&s.find('\\')==string::npos
        &&std::none_of(s.begin(),s.end(),[](unsigned char c){return c<32||c==127;});
}
void Context::check()const{if(stop->load())throw runtime_error("Misión cancelada");}
static Bytes exact(int fd,size_t n){
    Bytes data(n);
    for(size_t i=0;i<n;){
        auto k=read(fd,data.data()+i,n-i);if(k<0&&errno==EINTR)continue;
        if(k<=0)throw runtime_error("Lectura incompleta");
        i+=k;
    }return data;
}
static void write_full(int fd,const Bytes& b){
    for(size_t i=0;i<b.size();){
        auto k=write(fd,b.data()+i,b.size()-i);if(k<0&&errno==EINTR)continue;
        if(k<=0)throw runtime_error("Escritura incompleta");
        i+=k;
    }
    if(fsync(fd))throw runtime_error("No se pudo sincronizar el archivo");
}
Bytes Context::read(const string& name)const{
    check();if(!valid_name(name))throw runtime_error("Se requiere un nombre de archivo local sin rutas");
    FD fd(openat(root,name.c_str(),O_RDONLY|O_NONBLOCK|O_NOFOLLOW|O_CLOEXEC));
    struct stat a{},b{};
    if(fstat(fd.f,&a)||!S_ISREG(a.st_mode)||a.st_size<0||size_t(a.st_size)>MAX_BYTES)
        throw runtime_error("Se requiere un archivo regular de hasta 32 MiB");
    auto data=exact(fd.f,a.st_size);
    if(fstat(fd.f,&b)||a.st_size!=b.st_size||a.st_mtim.tv_sec!=b.st_mtim.tv_sec||
       a.st_mtim.tv_nsec!=b.st_mtim.tv_nsec||a.st_ctim.tv_sec!=b.st_ctim.tv_sec||a.st_ctim.tv_nsec!=b.st_ctim.tv_nsec)
        throw runtime_error("El archivo cambió durante la lectura");
    check();return data;
}
void Context::publish(const string& name,const Bytes& data)const{
    check();
    if(!valid_name(name)||data.size()>MAX_BYTES)throw runtime_error("Destino inválido o salida superior a 32 MiB");
    string tmp=".franky-"+identity();phase("prepare_output");
    FD fd(openat(root,tmp.c_str(),O_RDWR|O_CREAT|O_EXCL|O_NOFOLLOW|O_CLOEXEC,0600));
    struct Cleanup {int dir;string path;~Cleanup(){unlinkat(dir,path.c_str(),0);}} cleanup{root,tmp};
    write_full(fd.f,data);phase("verify_output");
    if(lseek(fd.f,0,SEEK_SET)<0||exact(fd.f,data.size())!=data)throw runtime_error("Falló la comprobación de la copia");
    string proc="/proc/self/fd/"+std::to_string(fd.f);
    check();phase("publish");
    if(linkat(AT_FDCWD,proc.c_str(),root,name.c_str(),AT_SYMLINK_FOLLOW))
        throw runtime_error(errno==EEXIST?"El destino ya existe":"Error de publicación sin reemplazo");
    if(fsync(root))throw runtime_error("Publicado, persistencia pendiente de confirmar");
    try{snapshot(*this,name,data);}catch(const std::exception& e){
        throw runtime_error("Archivo publicado, falló el historial: "+string(e.what()));}
}
static void private_dir(const string& path){
    fs::create_directories(path);struct stat st{};
    if(lstat(path.c_str(),&st)||!S_ISDIR(st.st_mode)||st.st_uid!=geteuid()||(st.st_mode&0077))
        throw runtime_error("El estado privado de FRANKY necesita un directorio propio con permisos 0700");
}
string private_base(){
    auto home=getenv("HOME"),xdg=getenv("XDG_STATE_HOME"),explicit_dir=getenv("FRANKY_HOME");
    string p=explicit_dir?explicit_dir:xdg?string(xdg)+"/franky-mx":home?string(home)+"/.local/state/franky-mx":"";
    if(!fs::path(p).is_absolute())throw runtime_error("FRANKY_HOME debe ser absoluto");
    private_dir(p);return fs::canonical(p).string();
}
string project_state(const string& base,int fd){
    struct stat st{};
    if(fstat(fd,&st))throw runtime_error("Proyecto no disponible");
    string key=fs::canonical("/proc/self/fd/"+std::to_string(fd)).string();
    if(key==base||key.rfind(base+"/",0)==0)throw runtime_error("La carpeta de estado no puede ser el proyecto");
    key+=":"+std::to_string(st.st_dev)+":"+std::to_string(st.st_ino);
    auto p=base+"/projects/"+sha256(Bytes(key.begin(),key.end()));
    private_dir(p);return p;
}
static Bytes secret_file(int fd,size_t length){
    struct stat s{};
    if(fstat(fd,&s)||!S_ISREG(s.st_mode)||s.st_uid!=geteuid()||(s.st_mode&0077)||s.st_size!=off_t(length))
        throw runtime_error("Credencial de FRANKY inválida o permisos demasiado amplios");
    if(lseek(fd,0,SEEK_SET)<0)throw runtime_error("Credencial ilegible");
    return exact(fd,length);
}
void pair_host(const string& base,const string& file){
    if(file.empty()||!fs::path(file).is_absolute())throw runtime_error("Indica la ruta absoluta de una credencial nueva");
    auto token=random_bytes(32);auto digest=sha256(token);
    string name=base+"/host.sha256";
    if(access(name.c_str(),F_OK)==0)throw runtime_error("Instalación ya vinculada");
    FD out(open(file.c_str(),O_WRONLY|O_CREAT|O_EXCL|O_CLOEXEC|O_NOFOLLOW,0600));
    try{
        write_full(out.f,token);
        FD ref(open(name.c_str(),O_WRONLY|O_CREAT|O_EXCL|O_CLOEXEC|O_NOFOLLOW,0600));
        try{write_full(ref.f,Bytes(digest.begin(),digest.end()));}catch(...){unlink(name.c_str());throw;}
    }catch(...){unlink(file.c_str());throw;}
}
void authorize(const string& base){
    auto f=getenv("FRANKY_SESSION_FILE");auto passed=getenv("FRANKY_SESSION_FD");
    if(!f&&(!passed||string(passed)!="3"))throw runtime_error("Se requiere una sesión vinculada a FRANKY");
    FD key(f?open(f,O_RDONLY|O_CLOEXEC|O_NOFOLLOW|O_NONBLOCK):3);
    auto token=secret_file(key.f,32);
    auto digest=sha256(token);OPENSSL_cleanse(token.data(),token.size());
    FD ref(open((base+"/host.sha256").c_str(),O_RDONLY|O_CLOEXEC|O_NOFOLLOW|O_NONBLOCK));
    auto expected=secret_file(ref.f,64);
    if(CRYPTO_memcmp(expected.data(),digest.data(),64))throw runtime_error("Credencial de FRANKY incorrecta");
}
}
