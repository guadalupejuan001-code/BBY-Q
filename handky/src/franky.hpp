#pragma once
#include <string>
#include <cstdint>
#include <functional>
#include <stdexcept>
#include <vector>
#include <atomic>
#include <cstddef>
namespace franky {
using std::string;
using Bytes = std::vector<unsigned char>;
struct Json {
    void *obj;
    Json(); explicit Json(void *owned);
    Json(const Json&); Json(Json&&) noexcept; Json& operator=(Json); ~Json();
    static Json parse(const string&); static Json array();
    string dump() const;
    std::vector<string> keys() const; int64_t integer() const;
    bool has(const string&) const;
    string str(const string&,const string& def="") const;
    int64_t num(const string&,int64_t def=0) const;
    bool flag(const string&,bool def=false) const;
    Json get(const string&) const; Json at(int i) const; int length() const;
    void set(const string&,const string&); void set(const string&,const char*);
    void set(const string&,int64_t); void set(const string&,const Json&);
    void boolean(const string&,bool); void add(const Json&);
};
struct Context {
    int hand; // 1..4
    int task; // 0..63
    string mission; // unique id
    string state; // absolute private state directory for this project
    string temp; // absolute private empty temp directory for this job, auto-cleaned
    int root; // opened directory fd
    bool allow_exec; // user opted in
    std::atomic_bool *stop;
    std::function<void(const string&,const Json&)> emit;
    void phase(const string& name) const {emit(name, Json());}
    Bytes read(const string& name) const; // simple regular basenames up to 32 MiB
    void publish(const string& name,const Bytes& data) const; // new file only, <=32 MiB, auto-snapshot
    void check() const; // throws if cancelled
};
string sha256(const Bytes&);
string clean_utf8(const string&); // replace invalid bytes incl NUL
struct Process {
    int code=0,signal=0; bool timeout=false,truncated=false;
    string out,err; int64_t wall_us=0,cpu_us=0,rss_kib=0;
};
// Runs argv in ctx.temp, no shell. Executable absolute. Private environment incl PATH, TMPDIR, C locale, HOME=temp.
// Memory limit uses RLIMIT_AS in MiB, 0 disables AS limit. Default output cap EACH stream 64 KiB.
Process run(const Context&,const std::vector<string>& argv,int timeout_ms,int memory_mb=1024,
            const std::vector<string>& env={},size_t cap=65536);
Json devtools(const Context&,const Json& request);
Json media(const Context&,const Json& request);
Json memory(const Context&,const Json& request);
void snapshot(const Context&,const string& name,const Bytes& data); // record version, no file mutation
void journal(const Context&,const Json& event); // record mission task outcomes for automatic notebook
}
