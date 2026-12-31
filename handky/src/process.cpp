#include "franky.hpp"
#include <algorithm>
#include <chrono>
#include <csignal>
#include <cstring>
#include <fcntl.h>
#include <poll.h>
#include <sys/prctl.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <unistd.h>

namespace franky {
namespace {
struct Pipe {
    int f[2]={-1,-1};
    Pipe(){
        if(pipe2(f,O_CLOEXEC)) throw std::runtime_error("No se pudo crear el canal del proceso");
        if(fcntl(f[0],F_SETFL,O_NONBLOCK)<0){
            close(f[0]);close(f[1]);throw std::runtime_error("No se pudo configurar el canal");
        }
    }
    void closeWriter(){close(f[1]);f[1]=-1;}
    ~Pipe(){for(int fd:f)if(fd>=0)close(fd);}
};
void limit(int resource,rlim_t n){
    rlimit lim{n,n};
    if(setrlimit(resource,&lim))_exit(126);
}
int64_t us(timeval t){return t.tv_sec*1000000LL+t.tv_usec;}
using Clock=std::chrono::steady_clock;
}
Process run(const Context& c,const std::vector<string>& args,int timeout_ms,int memory_mb,
            const std::vector<string>& env,size_t cap){
    c.check();
    if(args.empty()||args[0].empty()||args[0][0]!='/'||timeout_ms<1||timeout_ms>120000||memory_mb<0||cap>2*1024*1024)
        throw std::runtime_error("Parámetros de proceso incorrectos");
    if(access(args[0].c_str(),X_OK))throw std::runtime_error("Ejecutable no disponible: "+args[0]);
    std::vector<string> environment={"PATH=/usr/bin:/bin","LANG=C","LC_ALL=C","TZ=UTC","HOME="+c.temp,"TMPDIR="+c.temp,
        "OPENBLAS_NUM_THREADS=1","OMP_NUM_THREADS=1"};
    environment.insert(environment.end(),env.begin(),env.end());
    std::vector<char*> argv,envp;
    for(auto& s:args)argv.push_back(const_cast<char*>(s.c_str()));
    for(auto& s:environment)envp.push_back(s.data());
    argv.push_back(nullptr);envp.push_back(nullptr);
    Pipe out,err;
    Process result;
    result.out.reserve(cap);result.err.reserve(cap);
    auto start=Clock::now();
    const pid_t parent=getpid();
    auto pid=fork();
    if(pid<0)throw std::runtime_error("No se pudo iniciar el proceso");
    if(pid==0){
        if(setpgid(0,0)||prctl(PR_SET_PDEATHSIG,SIGKILL)||getppid()!=parent||
           prctl(PR_SET_NO_NEW_PRIVS,1,0,0,0)||chdir(c.temp.c_str()))_exit(126);
        signal(SIGPIPE,SIG_DFL);signal(SIGINT,SIG_DFL);signal(SIGTERM,SIG_DFL);
        int nul=open("/dev/null",O_RDONLY|O_CLOEXEC);
        if(nul<0||dup2(nul,0)<0||dup2(out.f[1],1)<0||dup2(err.f[1],2)<0)_exit(126);
        if(close_range(3,~0U,0))_exit(126);
        limit(RLIMIT_CORE,0);limit(RLIMIT_NOFILE,128);limit(RLIMIT_FSIZE,40ULL<<20);
        limit(RLIMIT_CPU,(timeout_ms+999)/1000+1);
        if(memory_mb)limit(RLIMIT_AS,uint64_t(memory_mb)<<20);
        execve(argv[0],argv.data(),envp.data());_exit(127);
    }
    setpgid(pid,pid);out.closeWriter();err.closeWriter();
    auto pump=[&](int fd,string& stream){
        char b[8192];
        for(int k=0;k<32;k++){
            ssize_t n=read(fd,b,sizeof b);
            if(n<=0)break;
            auto take=std::min<size_t>(n,cap-stream.size());
            stream.append(b,take);
            if(take<size_t(n))result.truncated=true;
        }
    };
    auto deadline=start+std::chrono::milliseconds(timeout_ms);
    bool ioerr=false;
    int status=0;
    while(true){
        pump(out.f[0],result.out);pump(err.f[0],result.err);
        siginfo_t info{};
        int rc=waitid(P_PID,pid,&info,WEXITED|WNOHANG|WNOWAIT);
        if(rc<0&&errno!=EINTR){ioerr=true;break;}
        if(rc==0&&info.si_pid==pid)break;
        if(c.stop->load())break;
        if(Clock::now()>=deadline){result.timeout=true;break;}
        pollfd polls[]={{out.f[0],POLLIN,0},{err.f[0],POLLIN,0}};
        int ms=std::clamp<int>(std::chrono::duration_cast<std::chrono::milliseconds>(deadline-Clock::now()).count(),1,12);
        poll(polls,2,ms);
    }
    // Keep the group leader unreaped until all group members have been stopped.
    kill(-pid,SIGKILL);kill(pid,SIGKILL);
    rusage ru{};
    while(wait4(pid,&status,0,&ru)<0){if(errno==EINTR)continue;ioerr=true;break;}
    pump(out.f[0],result.out);pump(err.f[0],result.err);
    result.wall_us=std::chrono::duration_cast<std::chrono::microseconds>(Clock::now()-start).count();
    result.cpu_us=us(ru.ru_utime)+us(ru.ru_stime);result.rss_kib=ru.ru_maxrss;
    result.signal=WIFSIGNALED(status)?WTERMSIG(status):0;
    result.code=WIFEXITED(status)?WEXITSTATUS(status):128+result.signal;
    c.check();
    if(ioerr)throw std::runtime_error("No se pudo recoger el estado del proceso");
    return result;
}
}
