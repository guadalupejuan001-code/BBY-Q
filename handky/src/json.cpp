#include "franky.hpp"
#include <limits>
#include <utility>
#include <memory>
#include <set>
#include <cctype>

// Only public libjson-c.so.5 ABI calls. Use the distro headers when installed.
#if __has_include(<json-c/json.h>)
#include <json-c/json.h>
#else
extern "C" {
struct json_object; struct json_tokener;
struct json_object_iterator {const void *opaque;};
json_object_iterator json_object_iter_begin(json_object*);
json_object_iterator json_object_iter_end(const json_object*);
int json_object_iter_equal(const json_object_iterator*,const json_object_iterator*);
void json_object_iter_next(json_object_iterator*);
const char* json_object_iter_peek_name(const json_object_iterator*);
int json_object_get_type(const json_object*);
json_object *json_object_get(json_object*);
int json_object_put(json_object*);
json_object *json_object_new_object();
json_object *json_object_new_array();
json_object *json_object_new_string_len(const char*,int);
json_object *json_object_new_int64(int64_t);
json_object *json_object_new_boolean(int);
int64_t json_object_get_int64(const json_object*);
int json_object_get_boolean(const json_object*);
const char* json_object_get_string(json_object*);
int json_object_get_string_len(const json_object*);
int json_object_object_add(json_object*,const char*,json_object*);
int json_object_object_get_ex(const json_object*,const char*,json_object**);
int json_object_array_add(json_object*,json_object*);
size_t json_object_array_length(const json_object*);
json_object *json_object_array_get_idx(const json_object*,size_t);
json_tokener *json_tokener_new_ex(int);
void json_tokener_set_flags(json_tokener*,int);
int json_tokener_get_error(json_tokener*);
size_t json_tokener_get_parse_end(json_tokener*);
json_object *json_tokener_parse_ex(json_tokener*,const char*,int);
void json_tokener_free(json_tokener*);
const char *json_object_to_json_string_ext(json_object*,int);
}
#endif
namespace franky {
using J = json_object;
static J *ptr(const Json& j) {return static_cast<J*>(j.obj);}
static void want(J* p,int ty,const string& k) {
    if (!p||json_object_get_type(p)!=ty) throw std::runtime_error("Tipo JSON incorrecto en "+k);
}
Json::Json():obj(json_object_new_object()){}
Json::Json(void *o):obj(o){}
Json::Json(const Json& j):obj(json_object_get(ptr(j))){}
Json::Json(Json&& j) noexcept:obj(std::exchange(j.obj,nullptr)){}
Json& Json::operator=(Json j){std::swap(j.obj,obj);return *this;}
Json::~Json(){if(obj)json_object_put(ptr(*this));}
Json Json::array(){return Json(json_object_new_array());}
string Json::dump()const{return json_object_to_json_string_ext(ptr(*this),0);}
static J* lookup(const Json& j,const string& k) {
    auto *p=ptr(j);want(p,4,"objeto");J *v=nullptr;
    if(json_object_object_get_ex(p,k.c_str(),&v)&&!v)throw std::runtime_error("Valor null en "+k);
    return v;
}
bool Json::has(const string& k)const{return lookup(*this,k)!=nullptr;}
Json Json::get(const string& k)const{
    J* v=lookup(*this,k);
    if(!v)throw std::runtime_error("Falta "+k);
    return Json(json_object_get(v));
}
int Json::length()const{want(ptr(*this),5,"lista");return int(json_object_array_length(ptr(*this)));}
Json Json::at(int i)const{
    if(i<0||i>=length())throw std::runtime_error("Índice fuera de rango");
    auto *v=json_object_array_get_idx(ptr(*this),i);if(!v)throw std::runtime_error("Elemento null");
    return Json(json_object_get(v));
}
int64_t Json::integer()const{
    J *v=ptr(*this);want(v,3,"entero");
    auto n=json_object_get_int64(v);
    if(std::to_string(n)!=dump())throw std::runtime_error("Entero fuera de rango");
    return n;
}
int64_t Json::num(const string& k,int64_t def)const{return has(k)?get(k).integer():def;}
bool Json::flag(const string& k,bool def)const{auto *v=lookup(*this,k);if(!v)return def;want(v,1,k);return json_object_get_boolean(v);}
string Json::str(const string& k,const string& def)const{
    auto *v=lookup(*this,k);if(!v)return def;want(v,6,k);
    string s(json_object_get_string(v),json_object_get_string_len(v));
    if(s.find('\0')!=string::npos)throw std::runtime_error("NUL en "+k);
    return s;
}
static void put(Json& j,const string& k,J *v){
    want(ptr(j),4,k);if(!v||json_object_object_add(ptr(j),k.c_str(),v))throw std::bad_alloc();
}
void Json::set(const string& k,const string& v){put(*this,k,json_object_new_string_len(v.data(),int(v.size())));}
void Json::set(const string& k,const char* v){set(k,string(v));}
void Json::set(const string& k,int64_t v){put(*this,k,json_object_new_int64(v));}
void Json::boolean(const string& k,bool b){put(*this,k,json_object_new_boolean(b));}
void Json::set(const string& k,const Json& v){put(*this,k,json_object_get(ptr(v)));}
void Json::add(const Json& v){want(ptr(*this),5,"lista");if(json_object_array_add(ptr(*this),json_object_get(ptr(v))))throw std::bad_alloc();}
std::vector<string> Json::keys()const{
    auto *v=ptr(*this);want(v,4,"objeto");std::vector<string> k;
    auto i=json_object_iter_begin(v),end=json_object_iter_end(v);
    for(;!json_object_iter_equal(&i,&end);json_object_iter_next(&i))k.emplace_back(json_object_iter_peek_name(&i));
    return k;
}
// Some strict json-c builds reject even valid non-ASCII bytes. Encode only
// non-ASCII scalars as JSON escapes, preserving Unicode and strict grammar.
static string ascii_json(const string& s){
    if(clean_utf8(s)!=s)throw std::runtime_error("UTF-8 inválido");
    string out;out.reserve(s.size());
    auto unit=[&](unsigned n){
        const char* h="0123456789abcdef";
        out+="\\u";
        for(int shift=12;shift>=0;shift-=4)out+=h[(n>>shift)&15];
    };
    for(size_t i=0;i<s.size();){
        unsigned v=(unsigned char)s[i++];
        if(v<128){out+=char(v);continue;}
        int n=v<224?1:v<240?2:3;
        v&=(1u<<(6-n))-1;
        while(n--)v=(v<<6)|((unsigned char)s[i++]&63);
        if(v<=65535)unit(v);
        else{v-=65536;unit(0xd800+(v>>10));unit(0xdc00+(v&1023));}
    }
    return out;
}
Json Json::parse(const string& s){
    if(s.empty()||s.size()>8*1024*1024)throw std::runtime_error("Tamaño JSON inválido");
    std::unique_ptr<json_tokener,decltype(&json_tokener_free)> t(json_tokener_new_ex(32),json_tokener_free);
    if(!t)throw std::bad_alloc();
    json_tokener_set_flags(t.get(),1|16); // strict, validate UTF-8
    const auto wire=ascii_json(s);
    Json v(json_tokener_parse_ex(t.get(),wire.c_str(),static_cast<int>(wire.size()+1)));
    size_t end=json_tokener_get_parse_end(t.get());
    if(!v.obj||json_tokener_get_error(t.get())||end<wire.size()||s.find('\0')!=string::npos)
        throw std::runtime_error("JSON inválido o texto sobrante");
    // Reject duplicate and escaped object keys to keep action names unambiguous.
    std::vector<std::set<string>> keys;
    for(size_t i=0;i<s.size();++i){
        if(s[i]=='{')keys.emplace_back();
        if(s[i]=='}'&&!keys.empty())keys.pop_back();
        if(s[i]!='"')continue;
        auto a=++i;
        while(i<s.size()&&s[i]!='"'){if(s[i]=='\\')++i;++i;}
        auto b=i+1;while(b<s.size()&&std::isspace((unsigned char)s[b]))++b;
        if(b<s.size()&&s[b]==':'){
            auto key=s.substr(a,i-a);
            if(key.find('\\')!=string::npos||keys.empty()||!keys.back().insert(key).second)
                throw std::runtime_error("Clave JSON duplicada o escapada");
        }
    }
    return v;
}
string clean_utf8(const string& s){
    string out;out.reserve(s.size());
    for(size_t i=0;i<s.size();){
        unsigned a=(unsigned char)s[i];size_t n=(a>=1&&a<128)?1:(a>=194&&a<=223)?2:(a>=224&&a<=239)?3:(a>=240&&a<=244)?4:0;
        bool ok=n&&n<=s.size()-i;
        for(size_t j=1;ok&&j<n;++j)ok=((unsigned char)s[i+j]&192)==128;
        if(ok&&n>2){unsigned b=(unsigned char)s[i+1];ok=!((a==224&&b<160)||(a==237&&b>=160)||(a==240&&b<144)||(a==244&&b>=144));}
        if(ok){out.append(s,i,n);i+=n;}else{out+="\xef\xbf\xbd";++i;}
    }
    return out;
}
}
