/* One already-opened regular file. No paths, shell, or interpreted text.
   Reuse the same syscall policy and resource limits as the I.4 cell. */
#define main lab_cell_entry
#include "lab_cell.c"
#undef main
int main(int argc,char **argv) {
    if (argc!=2) return 2;
    int fd=atoi(argv[1]);
    if (fd<3 || constrain()) return 3;
    int32_t request[2], ok=1;
    if (write(1,&ok,4)!=4) return 4;
    for (;;) {
        ssize_t n=read(0,request,sizeof request);
        if (!n) return 0;
        if (n!=sizeof request) return 5;
        int at=request[0], length=request[1];
        if (at<0 || at>32 || length<1 || length>32) return 6;
        unsigned char before[64], after[64], contents[32];
        for (int i=0;i<length;i++) contents[i]=(unsigned char)(128+i);
        ssize_t original=pread(fd,before,sizeof before,0);
        ssize_t available=pread(fd,before,sizeof before,at);
        ssize_t got=pread(fd,before,(size_t)length,at);
        ssize_t sent=pwrite(fd,contents,(size_t)length,at);
        ssize_t final=pread(fd,after,sizeof after,0);
        if (original<0 || available<0 || got<0 || sent!=length || final<0) return 7;
        int zeros=0;
        for(int i=0;i<final;i++) zeros+=after[i]==0;
        int32_t reply[6]={original,available,got,sent,final,zeros};
        if(write(1,reply,sizeof reply)!=sizeof reply) return 8;
    }
}
