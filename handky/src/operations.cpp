#include "io.hpp"
#include "core.h"
#include <algorithm>
#include <chrono>
#include <cstring>
#include <fstream>
#include <sstream>
#include <thread>
#include <sys/resource.h>
#include <unistd.h>
namespace franky {
using std::runtime_error;
using Clock=std::chrono::steady_clock;
static uint64_t cpu_ns(){timespec t{};clock_gettime(CLOCK_THREAD_CPUTIME_ID,&t);return t.tv_sec*1000000000ULL+t.tv_nsec;}
static int64_t getfield(const string& file,const string& name){
    std::ifstream in(file);string line;
    while(std::getline(in,line)){
        if(line.compare(0,name.size(),name)==0){
            int64_t v=0;std::istringstream val(line.substr(name.size()));if(val>>v)return v;
        }
    }
    return -1;
}
Json measure(const Context& ctx,const Json& q){
    Json out;auto action=q.str("action","system");
    out.set("action",action);
    if(action=="system"){
        ctx.phase("sample_resources");
        out.set("logical_cpu",int64_t(sysconf(_SC_NPROCESSORS_ONLN)));
        out.set("process_rss_kib",getfield("/proc/self/status","VmRSS:"));
        out.set("process_peak_kib",getfield("/proc/self/status","VmHWM:"));
        out.set("available_kib",getfield("/proc/meminfo","MemAvailable:"));
        out.set("total_kib",getfield("/proc/meminfo","MemTotal:"));
        out.set("process_read_bytes",getfield("/proc/self/io","read_bytes:"));
        out.set("process_write_bytes",getfield("/proc/self/io","write_bytes:"));
        return out;
    }
    if(action!="benchmark")throw runtime_error("Usa system o benchmark");
    auto name=q.str("source"),mode=q.str("operation","read");
    auto n=q.num("samples",8);
    if(n<1||n>128||(mode!="read"&&mode!="hash"))throw runtime_error("Muestras 1..128, operation read o hash");
    auto data=ctx.read(name);auto original=sha256(data);
    if(uint64_t(n)*data.size()>(512ULL<<20))throw runtime_error("Límite de 512 MiB por medición");
    std::vector<uint64_t> times(n);
    int64_t cpu=0;ctx.phase("benchmark");
    for(int i=0;i<n;i++){
        ctx.check();auto c0=cpu_ns();auto start=Clock::now();
        string h;
        if(mode=="read")data=ctx.read(name);else h=sha256(data);
        auto end=Clock::now();cpu+=cpu_ns()-c0;
        times[i]=std::chrono::duration_cast<std::chrono::nanoseconds>(end-start).count();
        if((mode=="read"?sha256(data):h)!=original)throw runtime_error("Cambió el contenido medido");
        Json progress;progress.set("completed",int64_t(i+1));progress.set("total",n);progress.set("sample_ns",int64_t(times[i]));
        ctx.emit("sample",progress);
    }
    ctx.phase("aggregate");
    uint64_t err=0;auto mem=reinterpret_cast<uint8_t*>(times.data());auto len=times.size()*8;
    if(!mx_sort_times(mem,len,&err,n)||err)throw runtime_error("Error ordenando las muestras MX");
    uint64_t sum=mx_aggregate(mem,len,&err,n);
    out.set("min_ns",int64_t(times.front()));out.set("max_ns",int64_t(times.back()));
    out.set("p50_ns",int64_t(mx_percentile(mem,len,&err,n,50)));
    out.set("p95_ns",int64_t(mx_percentile(mem,len,&err,n,95)));
    out.set("p99_ns",int64_t(mx_percentile(mem,len,&err,n,99)));
    if(err)throw runtime_error("Error calculando percentiles MX");
    out.set("mean_ns",int64_t(sum/n));
    out.set("cpu_ns",cpu);out.set("samples",n);out.set("operation",mode);
    out.set("bytes_per_sample",int64_t(data.size()));out.set("source_sha256",original);
    if(sum)out.set("bytes_per_second",int64_t(uint64_t(n)*data.size()*1000000000ULL/sum));
    return out;
}
Json operations(const Context& c,const Json& q){
    string tool=q.str("tool");
    if(tool=="media")return media(c,q);
    if(tool=="terminal"||tool=="debug")return devtools(c,q);
    if(tool=="clipboard"||tool=="restore"||tool=="notebook")return memory(c,q);
    if(tool=="meter")return measure(c,q);
    Json result;uint64_t err=0;
    auto source=q.str("source"),dst=q.str("destination");
    c.phase(tool=="note"?"write":"read");
    Bytes a;
    if(tool=="note"){
        auto txt=q.str("text");if(!q.has("text")||txt.size()>(1U<<20))throw runtime_error("Texto ausente o superior a 1 MiB");
        a.assign(txt.begin(),txt.end());
    }else a=c.read(source);
    size_t n=a.size();result.set("bytes",int64_t(n));c.phase("execute");
    if(tool=="scan"||tool=="replace"){
        string old=q.str("pattern"),repl=q.str("replacement");size_t m=old.size();
        if(m==0||m>256)throw runtime_error("El patrón debe tener entre 1 y 256 bytes");
        if(tool=="replace"&&m!=repl.size())throw runtime_error("El reemplazo requiere igual longitud en bytes");
        a.insert(a.end(),old.begin(),old.end());a.insert(a.end(),repl.begin(),repl.end());
        auto ref=a;
        uint64_t v=tool=="scan"?mx_count_pattern(a.data(),a.size(),&err,0,n,n,m)
            :mx_replace_equal(a.data(),a.size(),&err,0,n,n,n+m,m);
        if(err)throw runtime_error("Fallo de acceso MX");
        c.phase("verify");uint64_t check=0;
        for(size_t i=0;i+m<=n;){
            if((i&65535)==0)c.check();
            if(memcmp(ref.data()+i,old.data(),m)==0){
                ++check;
                if(tool=="replace"){memcpy(ref.data()+i,repl.data(),m);i+=m;continue;}
            }
            ++i;
        }
        if(v!=check||ref!=a)throw runtime_error("Verificación de patrón fallida");
        a.resize(n);result.set("metric",int64_t(v));
    }else if(tool=="compare"){
        auto b=c.read(q.str("other"));a.insert(a.end(),b.begin(),b.end());
        uint64_t v=mx_difference(a.data(),a.size(),&err,0,n,n,b.size());
        uint64_t ref=std::max(n,b.size())-std::min(n,b.size());
        for(size_t i=0;i<std::min(n,b.size());++i)ref+=a[i]!=b[i];
        if(err||v!=ref)throw runtime_error("Diferencia no verificada");
        result.set("metric",int64_t(v));result.boolean("equal",v==0);return result;
    }else if(tool!="note"&&tool!="copy"&&tool!="hash")throw runtime_error("Herramienta desconocida");
    if(tool!="scan")result.set("sha256",sha256(a));
    if(tool=="copy"||tool=="replace"||tool=="note"){
        c.publish(dst,a);result.set("destination",dst);
    }
    return result;
}
}
