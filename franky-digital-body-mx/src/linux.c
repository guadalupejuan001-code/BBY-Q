#define _GNU_SOURCE
#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <errno.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/stat.h>
#include <pthread.h>
#include <stdatomic.h>
#include <time.h>
#include <inttypes.h>
#include <openssl/sha.h>
#include <openssl/evp.h>
#include "core.h"

#define N 64
#define MAX_BYTES (32UL*1024*1024)
#define MAX_ARG 1024
enum {SCAN,COMPARE,HASH,COPY,REPLACE,NOTE};
static const char *names[]={"scan","compare","hash","copy","replace","note"};
static const char *gestures[]={"magnifier","compare","magnifier","glove","pencil","keyboard"};
typedef struct { uint64_t state,deps,r,w,hand; } Rec;
_Static_assert(sizeof(Rec)==40,"ABI MX");
typedef struct {
 int kind, root, id, hand;
 char src[128], arg1[MAX_ARG+1], arg2[MAX_ARG+1], dst[128];
 uint64_t deps,begin,end, metric;
 char digest[65], error[160];
 bool ok;
 atomic_bool done;
 pthread_t thread;
} Task;
typedef struct {uint8_t *p;size_t n;} Buf;
static Rec graph[N];static Task tasks[N];static int count;
static char resources[N][128];static int resource_count;
static pthread_mutex_t alarm_lock=PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t alarm_cond=PTHREAD_COND_INITIALIZER;
static uint64_t now_ns(void){struct timespec ts;clock_gettime(CLOCK_MONOTONIC,&ts);return (uint64_t)ts.tv_sec*1000000000ull+ts.tv_nsec;}
static void hex_digest(const uint8_t *p,size_t n,char out[65]){for(size_t j=0;j<n;j++)snprintf(out+j*2,3,"%02x",p[j]);}
static void phase(Task *t,const char *name){
 flockfile(stdout);
 printf("{\"event\":\"task_phase\",\"hand\":%d,\"task\":%d,\"at_ns\":%" PRIu64 ",\"begin_ns\":%" PRIu64 ",\"tool\":\"%s\",\"gesture\":\"%s\",\"phase\":\"%s\"}\n",t->hand,t->id,now_ns(),t->begin,names[t->kind],gestures[t->kind],name);
 fflush(stdout);funlockfile(stdout);
}
static int fail(Task *t,const char *msg){snprintf(t->error,sizeof t->error,"%s",msg);return -1;}
static bool safe_name(const char *s){
 size_t n=strlen(s);if(n==0||n>127||s[0]=='.'||strcmp(s,"-")==0)return false;
 for(size_t i=0;i<n;i++){unsigned char c=s[i];if(!((c>='a'&&c<='z')||(c>='A'&&c<='Z')||(c>='0'&&c<='9')||c=='-'||c=='_'||c=='.'))return false;}
 return true;
}
static bool absent(const char *s){return !strcmp(s,"-");}
static int resource(const char *s){for(int i=0;i<resource_count;i++)if(!strcmp(resources[i],s))return i;if(resource_count==N)return -1;strcpy(resources[resource_count],s);return resource_count++;}
static bool mask_file(uint64_t *m,const char *s){int n=resource(s);if(n<0)return false;*m|=UINT64_C(1)<<n;return true;}
static int read_fd(Task *t,int fd,Buf *out){
 struct stat a,b;
 if(fstat(fd,&a)||!S_ISREG(a.st_mode)||a.st_size<0||(uint64_t)a.st_size>MAX_BYTES){close(fd);return fail(t,"archivo no regular o supera 32 MiB");}
 out->n=(size_t)a.st_size;out->p=malloc(out->n?out->n:1);if(!out->p){close(fd);return fail(t,"memoria insuficiente");}
 size_t off=0;while(off<out->n){ssize_t n=read(fd,out->p+off,out->n-off);if(n<0&&errno==EINTR)continue;if(n<=0){close(fd);free(out->p);out->p=NULL;return fail(t,"lectura incompleta");}off+=(size_t)n;}
 bool same=!fstat(fd,&b)&&a.st_size==b.st_size&&a.st_mtim.tv_sec==b.st_mtim.tv_sec&&a.st_mtim.tv_nsec==b.st_mtim.tv_nsec&&a.st_ctim.tv_sec==b.st_ctim.tv_sec&&a.st_ctim.tv_nsec==b.st_ctim.tv_nsec;
 close(fd);if(!same){free(out->p);out->p=NULL;return fail(t,"archivo cambió durante lectura");}return 0;
}
static int read_file(Task *t,const char *name,Buf *out){int fd=openat(t->root,name,O_RDONLY|O_NOFOLLOW|O_CLOEXEC|O_NONBLOCK);if(fd<0)return fail(t,"no se pudo abrir entrada regular autorizada");return read_fd(t,fd,out);}
static int write_all(int fd,const uint8_t *p,size_t n){size_t off=0;while(off<n){ssize_t r=write(fd,p+off,n-off);if(r<0&&errno==EINTR)continue;if(r<=0)return -1;off+=(size_t)r;}return 0;}
// Nunca sobrescribe. Verifica copia temporal antes de publicar por linkat.
static int publish(Task *t,const uint8_t *p,size_t n){
 phase(t,"prepare_output");char tmp[128];snprintf(tmp,sizeof(tmp),".franky-%ld-%d-%" PRIu64,(long)getpid(),t->id,now_ns());
 int fd=openat(t->root,tmp,O_RDWR|O_CREAT|O_EXCL|O_CLOEXEC|O_NOFOLLOW,0600);
 if(fd<0)return fail(t,"no se pudo crear temporal");
 int result=-1;bool published=false;struct stat a={0},b={0};
 if(fstat(fd,&a)){close(fd);return fail(t,"no se pudo identificar temporal");}
 if(write_all(fd,p,n)||fsync(fd)||lseek(fd,0,SEEK_SET)<0){fail(t,"fallo escribiendo temporal");goto done;}
 phase(t,"verify_output");Buf check={0};int duplicate=dup(fd);if(duplicate<0){fail(t,"fallo duplicando descriptor");goto done;}
 // dup comparte posición, que ya fue devuelta a cero.
 if(read_fd(t,duplicate,&check))goto done;
 bool verified=check.n==n&&!memcmp(check.p,p,n);free(check.p);
 if(!verified){fail(t,"verificación exacta de temporal falló");goto done;}
 {unsigned char d[SHA256_DIGEST_LENGTH];SHA256(p,n,d);hex_digest(d,sizeof d,t->digest);}
 // Verificar que el nombre temporal todavía refiere al descriptor creado.
 if(fstat(fd,&a)||fstatat(t->root,tmp,&b,AT_SYMLINK_NOFOLLOW)||a.st_dev!=b.st_dev||a.st_ino!=b.st_ino){fail(t,"temporal sustituido");goto done;}
 phase(t,"publish");char proc[64];snprintf(proc,sizeof proc,"/proc/self/fd/%d",fd);
 if(linkat(AT_FDCWD,proc,t->root,t->dst,AT_SYMLINK_FOLLOW)){fail(t,"destino existe o no se pudo publicar");goto done;}
 published=true;
 if(fsync(t->root)){fail(t,"archivo publicado, persistencia de directorio no confirmada");goto done;}
 result=0;
done:
 close(fd); // solo borrar temporal si sigue siendo el mismo nombre de esta operación
 if(fstatat(t->root,tmp,&b,AT_SYMLINK_NOFOLLOW)==0&&a.st_ino&&a.st_dev==b.st_dev&&a.st_ino==b.st_ino)unlinkat(t->root,tmp,0);
 // Si se publicó y falló fsync, no elimina la salida: el evento lo declara.
 (void)published;
 return result;
}
static uint8_t *combine(const Buf *a,const void *b,size_t n){
 if(a->n>SIZE_MAX-n)return NULL;
 uint8_t *p=malloc(a->n+n+(a->n+n==0));
 if(!p)return NULL;
 memcpy(p,a->p,a->n);if(n&&b)memcpy(p+a->n,b,n);return p;
}
static void *work(void *vp){
 Task *t=vp;Buf a={0},b={0};uint8_t *mem=NULL,*ref=NULL;
 uint64_t err=0;
 t->begin=now_ns();phase(t,"running");
 if(t->kind!=NOTE){phase(t,"read");if(read_file(t,t->src,&a))goto end;}
 phase(t,"execute");
 if(t->kind==SCAN){
  size_t n=strlen(t->arg1);mem=combine(&a,t->arg1,n);if(!mem){fail(t,"memoria insuficiente");goto end;}
  t->metric=mx_count_pattern(mem,a.n+n,&err,0,a.n,a.n,n);
  phase(t,"verify");uint64_t check=0;if(n<=a.n)for(size_t i=0;i<=a.n-n;i++)if(!memcmp(a.p+i,t->arg1,n))check++;
  if(err||t->metric!=check){fail(t,"conteo MX no coincide");goto end;}t->ok=true;
 }else if(t->kind==COMPARE){
  phase(t,"read_second");if(read_file(t,t->arg1,&b))goto end;phase(t,"execute");
  mem=combine(&a,b.p,b.n);if(!mem){fail(t,"memoria insuficiente");goto end;}
  t->metric=mx_difference(mem,a.n+b.n,&err,0,a.n,a.n,b.n);
  phase(t,"verify");uint64_t check=a.n>b.n?a.n-b.n:b.n-a.n;size_t n=a.n<b.n?a.n:b.n;
  for(size_t i=0;i<n;i++)check+=a.p[i]!=b.p[i];
  if(err||t->metric!=check){fail(t,"diferencia MX no coincide");goto end;}t->ok=true;
 }else if(t->kind==HASH){
  unsigned char sha[SHA256_DIGEST_LENGTH], independent[EVP_MAX_MD_SIZE];unsigned n=0;
  SHA256(a.p,a.n,sha);phase(t,"verify");
  if(!EVP_Digest(a.p,a.n,independent,&n,EVP_sha256(),NULL)||n!=sizeof sha||memcmp(sha,independent,n)){fail(t,"digest no coincide");goto end;}
  hex_digest(sha,sizeof sha,t->digest);t->metric=a.n;t->ok=true;
 }else if(t->kind==COPY){
  t->metric=a.n;t->ok=publish(t,a.p,a.n)==0;
 }else if(t->kind==NOTE){
  t->metric=strlen(t->arg1);t->ok=publish(t,(const uint8_t*)t->arg1,t->metric)==0;
 }else if(t->kind==REPLACE){
  size_t n=strlen(t->arg1);mem=combine(&a,NULL,2*n); // allocate manually below
  if(!mem){fail(t,"memoria insuficiente");goto end;}
  memcpy(mem+a.n,t->arg1,n);memcpy(mem+a.n+n,t->arg2,n);
  t->metric=mx_replace_equal(mem,a.n+2*n,&err,0,a.n,a.n,a.n+n,n);
  phase(t,"verify");ref=malloc(a.n?a.n:1);if(!ref){fail(t,"memoria insuficiente");goto end;}
  memcpy(ref,a.p,a.n);uint64_t cnt=0;
  if(n<=a.n)for(size_t i=0;i<=a.n-n;){if(!memcmp(a.p+i,t->arg1,n)){memcpy(ref+i,t->arg2,n);cnt++;i+=n;}else i++;}
  if(err||cnt!=t->metric||memcmp(ref,mem,a.n)){fail(t,"reemplazo MX no coincide");goto end;}
  t->ok=publish(t,mem,a.n)==0;
 }
end:
 free(a.p);free(b.p);free(mem);free(ref);t->end=now_ns();
 pthread_mutex_lock(&alarm_lock);atomic_store_explicit(&t->done,true,memory_order_release);pthread_cond_signal(&alarm_cond);pthread_mutex_unlock(&alarm_lock);
 return NULL;
}
static bool parse_plan(FILE *f,int root){
 char *line=NULL;size_t cap=0;ssize_t len;uint64_t output_mask=0;bool good=false;
 while((len=getline(&line,&cap,f))>=0){
  if(len>8192||memchr(line,0,(size_t)len))goto done;
  while(len>0&&(line[len-1]=='\n'||line[len-1]=='\r'))line[--len]=0;
  if(!len||line[0]=='#')continue;
  if(count==N)goto done;
  char *fields[6];char *p=line;for(int i=0;i<6;i++){fields[i]=strsep(&p,"\t");if(!fields[i]||!*fields[i])goto done;}if(p)goto done;
  Task *t=&tasks[count];t->root=root;t->id=count;int k=-1;for(int i=0;i<6;i++)if(!strcmp(fields[0],names[i]))k=i;if(k<0)goto done;t->kind=k;
  if(strlen(fields[2])>MAX_ARG||strlen(fields[3])>MAX_ARG)goto done;
  bool writes=k==COPY||k==REPLACE||k==NOTE;
  if(k==NOTE){if(!absent(fields[1]))goto done;}else if(!safe_name(fields[1]))goto done;
  if(writes){if(!safe_name(fields[4]))goto done;}else if(!absent(fields[4]))goto done;
  if(k==COMPARE&&!safe_name(fields[2]))goto done;
  if((k==COPY||k==HASH)&&!absent(fields[2]))goto done;
  if(k!=REPLACE&&!absent(fields[3]))goto done;
  if((k==SCAN||k==REPLACE)&&strlen(fields[2])>256)goto done;
  if(k==REPLACE&&strlen(fields[2])!=strlen(fields[3]))goto done;
  // No external process commands or unescaped filenames.
  if(fields[5][0]=='-'||fields[5][0]=='+')goto done;
  char *ep;errno=0;unsigned long long d=strtoull(fields[5],&ep,0);if(errno||*ep)goto done;
  t->deps=d;strcpy(t->src,fields[1]);strcpy(t->arg1,fields[2]);strcpy(t->arg2,fields[3]);strcpy(t->dst,fields[4]);
  Rec *r=&graph[count];r->deps=d;
  if(k!=NOTE&&!mask_file(&r->r,t->src))goto done;
  if(k==COMPARE&&!mask_file(&r->r,t->arg1))goto done;
  if(writes){
   if(!mask_file(&r->w,t->dst)||(r->w&output_mask)||(r->r&r->w))goto done;
   struct stat st;if(fstatat(root,t->dst,&st,AT_SYMLINK_NOFOLLOW)==0||errno!=ENOENT)goto done;
   output_mask|=r->w;
  }
  atomic_init(&t->done,false);count++;
 }
 if(ferror(f))goto done;
 {uint64_t err=0;if(!mx_valid((uint8_t*)graph,sizeof graph,&err,count)||err)goto done;}
 // Exige dependencia explícita (transitiva) para consumir cada salida del mismo plan.
 for(int i=0;i<count;i++){
  uint64_t closure=graph[i].deps;
  for(int pass=0;pass<count;pass++)for(int j=0;j<count;j++)if(closure&(UINT64_C(1)<<j))closure|=graph[j].deps;
  for(int j=0;j<count;j++)if((graph[i].r&graph[j].w)&&!(closure&(UINT64_C(1)<<j)))goto done;
 }
 good=true;
done:free(line);return good;
}
static void event(const char *what,int hand,int id,const Task *t){
 // nombres de herramientas, gestos y errores constan de literales controlados.
 flockfile(stdout);
 printf("{\"event\":\"%s\",\"hand\":%d,\"task\":%d,\"at_ns\":%" PRIu64,what,hand,id,now_ns());
 if(t){
  printf(",\"tool\":\"%s\",\"gesture\":\"%s\",\"begin_ns\":%" PRIu64 ",\"end_ns\":%" PRIu64 ",\"metric\":%" PRIu64 ",\"sha256\":\"%s\",\"error\":\"%s\"",names[t->kind],gestures[t->kind],t->begin,t->end,t->metric,t->digest,t->error);
  printf(",\"source\":\"%s\",\"destination\":\"%s\"",t->src,t->dst);
  if(t->end){uint64_t err=0;printf(",\"elapsed_ns\":%" PRIu64,mx_elapsed_ns((uint8_t*)graph,sizeof graph,&err,t->begin,t->end));}
 }
 puts("}");fflush(stdout);funlockfile(stdout);
}
int main(int argc,char **argv){
 if(argc!=4||strcmp(argv[1],"batch")){fprintf(stderr,"Uso: %s batch DIRECTORIO PLAN.tsv\n",argv[0]);return 2;}
 int root=open(argv[2],O_RDONLY|O_DIRECTORY|O_NOFOLLOW|O_CLOEXEC);if(root<0){perror("directorio");return 2;}
 FILE *f=fopen(argv[3],"r");if(!f){perror("plan");close(root);return 2;}
 bool ok=parse_plan(f,root);fclose(f);
 if(!ok){fprintf(stderr,"Plan inválido: formato, dependencias, ámbito, destinos o límites. No se ejecutaron tareas.\n");close(root);return 2;}
 int slots[4]={-1,-1,-1,-1};uint64_t err=0;event("mission_started",0,-1,NULL);
 while(1){
  for(int h=0;h<4;h++)if(slots[h]>=0){
   int i=slots[h];Task *t=&tasks[i];
   if(atomic_load_explicit(&t->done,memory_order_acquire)){
    pthread_join(t->thread,NULL);
    if(!mx_finish((uint8_t*)graph,sizeof graph,&err,count,i,h+1,t->ok)||err){fprintf(stderr,"Error máquina de estados\n");abort();}
    event(t->ok?"task_verified":"task_failed",h+1,i,t);slots[h]=-1;
   }
  }
  uint64_t blocked_before=0;
  for(int i=0;i<count;i++)if(graph[i].state==4)blocked_before|=UINT64_C(1)<<i;
  mx_propagate((uint8_t*)graph,sizeof graph,&err,count);if(err)abort();
  for(int i=0;i<count;i++)if(graph[i].state==4&&!(blocked_before&(UINT64_C(1)<<i)))event("task_blocked",0,i,&tasks[i]);
  bool launch_failed=false;
  for(int h=0;h<4;h++)if(slots[h]<0){
   uint64_t c=mx_claim((uint8_t*)graph,sizeof graph,&err,count,h+1);if(err)abort();if(!c)continue;
   int i=(int)c-1;Task *t=&tasks[i];t->hand=h+1;
   event("task_started",h+1,i,t);slots[h]=i;
   if(pthread_create(&t->thread,NULL,work,t)){
    launch_failed=true;fail(t,"no se pudo iniciar hilo");mx_finish((uint8_t*)graph,sizeof graph,&err,count,i,h+1,0);event("task_failed",h+1,i,t);slots[h]=-1;
   }
  }
  int running=0,pending=0;for(int i=0;i<count;i++){running+=graph[i].state==1;pending+=graph[i].state==0;}
  if(!running){if(pending){if(launch_failed)continue;fprintf(stderr,"Plan sin progreso\n");close(root);return 1;}break;}
  pthread_mutex_lock(&alarm_lock);bool any=false;
  for(int h=0;h<4;h++)if(slots[h]>=0&&atomic_load_explicit(&tasks[slots[h]].done,memory_order_acquire))any=true;
  if(!any)pthread_cond_wait(&alarm_cond,&alarm_lock);
  pthread_mutex_unlock(&alarm_lock);
 }
 ok=true;for(int i=0;i<count;i++)if(graph[i].state!=2)ok=false;
 event(ok?"mission_verified":"mission_failed",0,-1,NULL);close(root);return ok?0:1;
}
