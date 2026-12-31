#include "franky.hpp"
#include <algorithm>
#include <charconv>
#include <cstring>
#include <fcntl.h>
#include <map>
#include <set>
#include <sys/stat.h>
#include <unistd.h>

namespace franky {
namespace {
using Args=std::vector<string>;
using std::to_string;
using std::runtime_error;
constexpr int64_t MaxBytes=32*1024*1024, MaxPixels=24'000'000;
enum Kind {Still, Sound, Movie};
struct Format { string ext, demux, decoders, codec; Kind kind; };
const Format& format_of(const string& path){
    static const std::map<string,Format> formats{
        {"png", {"png","png_pipe","png","png",Still}},
        {"jpg", {"jpg","jpeg_pipe","mjpeg","mjpeg",Still}},
        {"webp",{"webp","webp_pipe","webp","webp",Still}},
        {"wav", {"wav","wav","pcm_s16le,pcm_s24le,pcm_s32le,pcm_u8,pcm_f32le","",Sound}},
        {"flac",{"flac","flac","flac","flac",Sound}},
        {"mp4", {"mp4","mov","h264,aac","h264",Movie}}
    };
    auto dot=path.rfind('.');
    string ext=dot==string::npos?"":path.substr(dot+1);
    for(char& c:ext) if(c>='A'&&c<='Z') c+='a'-'A';
    if(ext=="jpeg")ext="jpg";
    auto it=formats.find(ext);
    if(it==formats.end())throw runtime_error("Formato multimedia no admitido. Usa PNG, JPEG, WebP, WAV, FLAC o MP4.");
    return it->second;
}
bool tag(const Bytes& data,size_t pos,string s){
    return pos<=data.size()&&s.size()<=data.size()-pos&&!std::memcmp(data.data()+pos,s.data(),s.size());
}
void signature(const Bytes& b,const Format& f){
    bool ok=false;
    if(f.ext=="png"){
        ok=tag(b,0,"\x89PNG\r\n\x1A\n");
        for(size_t p=8; p+12<=b.size();){
            if(tag(b,p+4,"acTL"))throw runtime_error("PNG animado no admitido.");
            size_t len=0;
            for(int i=0;i<4;i++)len=(len<<8)|b[p+i];
            p+=12+len;
        }
    }else if(f.ext=="jpg")ok=tag(b,0,"\xff\xd8\xff");
    else if(f.ext=="webp"){
        ok=tag(b,0,"RIFF")&&tag(b,8,"WEBP");
        if(tag(b,12,"VP8X")&&b.size()>20&&(b[20]&2))throw runtime_error("WebP animado no admitido.");
    }else if(f.ext=="wav")ok=tag(b,0,"RIFF")&&tag(b,8,"WAVE");
    else if(f.ext=="flac")ok=tag(b,0,"fLaC");
    else if(f.ext=="mp4")ok=tag(b,4,"ftyp");
    if(!ok)throw runtime_error("La firma del archivo no coincide con la extensión.");
}
struct FD{int n; ~FD(){if(n>=0)close(n);}};
void write_private(const string& p, const Bytes& b){
    FD fd{open(p.c_str(),O_CREAT|O_EXCL|O_NOFOLLOW|O_WRONLY|O_CLOEXEC,0600)};
    if(fd.n<0)throw runtime_error("No se pudo preparar el medio.");
    for(size_t i=0;i<b.size();){
        ssize_t n=write(fd.n,b.data()+i,b.size()-i);
        if(n<0&&errno==EINTR)continue;
        if(n<=0)throw runtime_error("Error al preparar la copia multimedia.");
        i+=size_t(n);
    }
}
Bytes read_private(const string& p){
    FD fd{open(p.c_str(),O_RDONLY|O_NONBLOCK|O_NOFOLLOW|O_CLOEXEC)};
    struct stat st{};
    if(fd.n<0||fstat(fd.n,&st)||!S_ISREG(st.st_mode)||st.st_size<=0||st.st_size>MaxBytes)
        throw runtime_error("La salida está vacía o supera 32 MiB.");
    Bytes b(size_t(st.st_size));
    for(size_t i=0;i<b.size();){
        ssize_t n=read(fd.n,b.data()+i,b.size()-i);
        if(n<0&&errno==EINTR)continue;
        if(n<=0)throw runtime_error("Salida multimedia incompleta.");
        i+=size_t(n);
    }
    return b;
}
Process invoke(const Context& c,const Args& args,int ms){
    c.check();
    Process p=run(c,args,ms,1024);
    c.check();
    if(p.timeout)throw runtime_error("Tiempo multimedia agotado.");
    if(p.code||p.signal||p.truncated)
        throw runtime_error("Falló "+args[0]+" ("+to_string(p.code)+") "+clean_utf8(p.err.substr(0,1024)));
    return p;
}
void input(Args& argv,const Format& f,const string& name){
    argv.insert(argv.end(),{"-max_alloc","134217728","-max_pixels",to_string(MaxPixels),
        "-protocol_whitelist","file","-f",f.demux,"-codec_whitelist",f.decoders,"-threads","1"});
    if(f.kind==Movie)argv.insert(argv.end(),{"-enable_drefs","0","-use_absolute_path","0"});
    argv.insert(argv.end(),{"-i",name});
}
int64_t positive(const string& s){
    int64_t n=0;
    auto res=std::from_chars(s.data(),s.data()+s.size(),n);
    if(res.ec!=std::errc{}||res.ptr!=s.data()+s.size()||n<0||n>1000000000)throw runtime_error("Metadatos numéricos inválidos.");
    return n;
}
int64_t millis(const string& s){
    size_t dot=s.find('.');
    string tail=(dot==string::npos?"":s.substr(dot+1))+"000";
    return positive(s.substr(0,dot))*1000+positive(tail.substr(0,3));
}
struct Meta {
    int64_t w=0,h=0,rate=0,channels=0,ms=0,frame_ms=0;
    string video,audio;
    Json describe(const Format& fmt)const{
        Json j;
        j.set("format",fmt.ext);
        j.set("kind",fmt.kind==Still?"image":fmt.kind==Movie?"video":"audio");
        if(!video.empty()){j.set("video_codec",video);j.set("width",w);j.set("height",h);}
        if(!audio.empty()){j.set("audio_codec",audio);j.set("sample_rate",rate);j.set("channels",channels);}
        if(ms)j.set("duration_ms",ms);
        return j;
    }
};
void dimensions(int64_t w,int64_t h,Kind kind){
    if(w<1||h<1||w>8192||h>8192||w*h>(kind==Movie?8294400:MaxPixels))
        throw runtime_error("Dimensiones fuera del límite multimedia.");
}
Meta probe(const Context& c,const Format& f,const string& name){
    Args argv={"/usr/bin/ffprobe","-v","error","-show_entries",
        "stream=codec_type,codec_name,width,height,sample_rate,channels,avg_frame_rate:stream_side_data=rotation:format=duration","-of","json"};
    input(argv,f,name);
    Json j=Json::parse(invoke(c,argv,8000).out), streams=j.get("streams");
    Meta m;
    if(streams.length()<1||streams.length()>(f.kind==Movie?2:1))throw runtime_error("Número de pistas no admitido.");
    for(int i=0;i<streams.length();++i){
        Json stream=streams.at(i);string type=stream.str("codec_type"),codec=stream.str("codec_name");
        if(type=="video"&&m.video.empty()&&f.kind!=Sound&&codec==f.codec){
            m.video=codec;m.w=stream.num("width");m.h=stream.num("height");
            dimensions(m.w,m.h,f.kind);
            if(stream.has("side_data_list")){
                Json side=stream.get("side_data_list");
                for(int k=0;k<side.length();k++)
                    if(side.at(k).num("rotation",0)!=0)throw runtime_error("Normaliza la orientación de la pista antes de editar.");
            }
            if(f.kind==Movie){
                string fps=stream.str("avg_frame_rate");
                auto slash=fps.find('/');
                if(slash==string::npos)throw runtime_error("Frecuencia de video ausente.");
                auto n=positive(fps.substr(0,slash)),d=positive(fps.substr(slash+1));
                if(!n||!d||n>120*d||n<d)throw runtime_error("Video fuera del rango de 1 a 120 fps.");
                m.frame_ms=(1000*d+n-1)/n;
            }
        }else if(type=="audio"&&m.audio.empty()&&f.kind!=Still&&
              ((f.kind==Movie&&codec=="aac")||(f.kind==Sound&&
               (","+f.decoders+",").find(","+codec+",")!=string::npos))){
            m.audio=codec;m.rate=positive(stream.str("sample_rate"));m.channels=stream.num("channels");
            if(m.rate<8000||m.rate>192000||m.channels<1||m.channels>8)throw runtime_error("Pista de audio fuera de rango.");
        }else throw runtime_error("Códec o combinación de pistas no admitidos.");
    }
    if((f.kind==Sound&&m.audio.empty())||(f.kind!=Sound&&m.video.empty()))throw runtime_error("Falta la pista principal.");
    if(f.kind!=Still){
        m.ms=millis(j.get("format").str("duration"));
        if(!m.ms||m.ms>(f.kind==Movie?300000:600000))throw runtime_error("Duración multimedia fuera de rango.");
    }
    return m;
}
int64_t number(const Json& j,const string& k,int64_t lo,int64_t hi,int64_t fallback){
    if(!j.has(k))return fallback;
    auto v=j.num(k);
    if(v<lo||v>hi)throw runtime_error(k+" fuera de rango.");
    return v;
}
void reject(bool test,const char* reason){if(test)throw runtime_error(reason);}
struct Edit {
    int64_t w=0,h=0,ms=0;
    Args options;
};
Edit edit_parameters(const Json& q,const Meta& m,const Format& target,const string& action){
    Edit e;
    bool crop=q.has("crop_w")||q.has("crop_h")||q.has("crop_x")||q.has("crop_y");
    bool resize=q.has("width")||q.has("height");
    bool rotate=q.has("turn"),trim=q.has("start_ms")||q.has("duration_ms"),gain=q.has("gain_db");
    reject((action=="crop"&&!crop)||(action=="resize"&&!resize)||(action=="rotate"&&!rotate)
        ||(action=="trim"&&!trim)||(action=="volume"&&!gain)
        ||(action=="edit"&&!(crop||resize||rotate||trim||gain)),"Faltan parámetros de edición.");
    reject((action!="convert"&&action!="edit"&&action!="rotate"&&action!="resize"&&action!="trim"
        &&action!="volume"&&action!="crop"),"Acción multimedia desconocida.");
    reject(action!="edit"&&((crop&&action!="crop")||(rotate&&action!="rotate")||(resize&&action!="resize")
        ||(gain&&action!="volume")||(trim&&action!="trim")),"Usa edit para combinar operaciones.");
    reject(target.kind==Sound&&(crop||resize||rotate),"Esta edición necesita imagen o video.");
    reject(target.kind==Still&&trim,"Una imagen fija no tiene duración.");
    reject(gain&&m.audio.empty(),"No hay audio para ajustar.");
    auto& argv=e.options;
    e.ms=m.ms;
    if(trim){
        int64_t start=number(q,"start_ms",0,m.ms-1,0);
        e.ms=number(q,"duration_ms",1,m.ms-start,m.ms-start);
        reject(target.kind==Movie&&e.ms<m.frame_ms,"El recorte debe contener al menos un fotograma.");
        argv.insert(argv.end(),{"-ss",to_string(start)+"ms","-t",to_string(e.ms)+"ms"});
    }
    if(gain){
        auto db=number(q,"gain_db",-60,12,0);
        argv.insert(argv.end(),{"-af","volume="+to_string(db)+"dB"});
    }
    if(target.kind==Sound)return e;
    e.w=m.w;e.h=m.h;
    string vf;
    if(crop){
        auto x=number(q,"crop_x",0,m.w-1,0),y=number(q,"crop_y",0,m.h-1,0);
        e.w=number(q,"crop_w",1,m.w-x,0);e.h=number(q,"crop_h",1,m.h-y,0);
        reject(!e.w||!e.h,"Especifica crop_w y crop_h.");
        vf+="crop="+to_string(e.w)+":"+to_string(e.h)+":"+to_string(x)+":"+to_string(y)+":exact=1,";
    }
    if(rotate){
        auto turn=q.num("turn");
        if(turn==90)vf+="transpose=clock,";
        else if(turn==180)vf+="hflip,vflip,";
        else if(turn==270)vf+="transpose=cclock,";
        else throw runtime_error("turn debe ser 90, 180 o 270.");
        if(turn!=180)std::swap(e.w,e.h);
    }
    if(resize){
        int64_t w=number(q,"width",1,8192,0),h=number(q,"height",1,8192,0);
        if(!w)w=std::max<int64_t>(1,(h*e.w+e.h/2)/e.h);
        if(!h)h=std::max<int64_t>(1,(w*e.h+e.w/2)/e.w);
        if(target.kind==Movie){
            if(!q.has("width"))w+=w%2;
            if(!q.has("height"))h+=h%2;
        }
        e.w=w;e.h=h;
        vf+="scale="+to_string(w)+":"+to_string(h)+":flags=lanczos,";
    }
    dimensions(e.w,e.h,target.kind);
    reject(target.kind==Movie&&((e.w|e.h)&1),"MP4 requiere dimensiones finales pares.");
    if(!vf.empty())argv.insert(argv.end(),{"-vf",vf+"setsar=1"});
    return e;
}
void output_settings(Args& a,const Format& f){
    a.insert(a.end(),{"-map_metadata","-1","-map_chapters","-1","-sn","-dn","-threads","1"});
    if(f.kind==Still){
        a.insert(a.end(),{"-map","0:v:0","-frames:v","1","-an"});
        if(f.ext=="png")a.insert(a.end(),{"-c:v","png","-pix_fmt","rgba"});
        if(f.ext=="jpg")a.insert(a.end(),{"-c:v","mjpeg","-pix_fmt","yuvj444p","-q:v","2"});
        if(f.ext=="webp")a.insert(a.end(),{"-c:v","libwebp","-pix_fmt","bgra","-lossless","1"});
        a.insert(a.end(),{"-f","image2","-update","1"});
    }else if(f.kind==Sound){
        a.insert(a.end(),{"-map","0:a:0","-vn","-c:a",f.ext=="wav"?"pcm_s16le":"flac","-f",f.ext});
    }else{
        a.insert(a.end(),{"-map","0:v:0","-map","0:a:0?","-c:v","libx264","-preset","veryfast",
            "-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-movflags","+faststart","-f","mp4"});
    }
}
}  // namespace

Json media(const Context& ctx,const Json& q){
    string action=q.str("action"),src=q.str("source"),dst=q.str("destination");
    static const std::set<string> common={"tool","action","hand","after","label","source"};
    static const std::set<string> editing={"destination","turn","width","height","crop_x","crop_y",
        "crop_w","crop_h","gain_db","start_ms","duration_ms"};
    for(const auto& key:q.keys())
        if(!common.count(key)&&(action=="inspect"||!editing.count(key)))
            throw runtime_error("Parámetro multimedia no admitido: "+key);
    const auto& from=format_of(src);
    const auto& to=action=="inspect"?from:format_of(dst);
    reject(action=="inspect"&&!dst.empty(),"inspect no acepta destino.");
    reject(action!="inspect"&&src==dst,"Usa un destino nuevo.");
    reject(from.kind!=to.kind,"La salida debe conservar la categoría del medio.");
    string in="original."+from.ext,out="result."+to.ext;
    ctx.phase("media_probe");
    Bytes source=ctx.read(src);
    signature(source,from);
    write_private(ctx.temp+"/"+in,source);
    auto m=probe(ctx,from,in);
    Json result;
    result.set("action",action);result.set("input",m.describe(from));result.set("source",src);
    result.set("source_sha256",sha256(source));result.set("source_bytes",int64_t(source.size()));
    if(action=="inspect")return result;
    auto edit=edit_parameters(q,m,to,action);
    Args argv={"/usr/bin/ffmpeg","-nostdin","-n","-v","error","-xerror","-filter_threads","1","-noautorotate"};
    input(argv,from,in);
    argv.insert(argv.end(),edit.options.begin(),edit.options.end());
    output_settings(argv,to);
    argv.push_back(out);
    ctx.phase("media_encode");
    auto proc=invoke(ctx,argv,45000);
    ctx.phase("media_verify");
    Bytes output=read_private(ctx.temp+"/"+out);
    signature(output,to);
    auto v=probe(ctx,to,out);
    reject(v.w!=edit.w||v.h!=edit.h||v.channels!=m.channels||v.rate!=m.rate,"Geometría o audio de salida inesperados.");
    int64_t tolerance=to.kind==Movie?std::max<int64_t>(100,m.frame_ms+50):2;
    reject(std::abs(edit.ms-v.ms)>tolerance,"La duración comprobada no coincide con la solicitada.");
    Args verify={"/usr/bin/ffmpeg","-v","error","-nostdin","-xerror","-filter_threads","1"};
    input(verify,to,out);
    verify.insert(verify.end(),{"-map","0","-threads","1","-f","null","-"});
    invoke(ctx,verify,30000);
    result.set("output",v.describe(to));result.set("destination",dst);result.set("sha256",sha256(output));
    result.set("bytes",int64_t(output.size()));result.set("encode_us",proc.wall_us);
    result.set("encode_cpu_us",proc.cpu_us);result.set("encode_rss_kib",proc.rss_kib);
    result.boolean("decoded",true);
    ctx.phase("media_publish");
    ctx.check();
    ctx.publish(dst,output);
    return result;
}
} // namespace franky
