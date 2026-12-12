/* Owned Linux fixture. Deliberately no shell, command parser, path or network API.
 * One request = five small integers plus a one-shot availability fault. */
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <linux/audit.h>
#include <linux/filter.h>
#include <linux/seccomp.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <sys/prctl.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <sys/syscall.h>
#include <unistd.h>

#if defined(__x86_64__)
#define ARCH AUDIT_ARCH_X86_64
#elif defined(__aarch64__)
#define ARCH AUDIT_ARCH_AARCH64
#else
#error unsupported Linux ABI
#endif

#define ALLOW(n) BPF_JUMP(BPF_JMP|BPF_JEQ|BPF_K, SYS_##n, 0, 1), \
                 BPF_STMT(BPF_RET|BPF_K, SECCOMP_RET_ALLOW)

static int constrain(void) {
    struct sock_filter rules[] = {
        BPF_STMT(BPF_LD|BPF_W|BPF_ABS, offsetof(struct seccomp_data, arch)),
        BPF_JUMP(BPF_JMP|BPF_JEQ|BPF_K, ARCH, 1, 0),
        BPF_STMT(BPF_RET|BPF_K, SECCOMP_RET_KILL_PROCESS),
        BPF_STMT(BPF_LD|BPF_W|BPF_ABS, offsetof(struct seccomp_data, nr)),
        ALLOW(read), ALLOW(write), ALLOW(pread64), ALLOW(pwrite64),
        ALLOW(exit_group), ALLOW(exit), ALLOW(rt_sigreturn),
        BPF_STMT(BPF_RET|BPF_K, SECCOMP_RET_ERRNO | EPERM)
    };
    struct sock_fprog f = {sizeof rules / sizeof *rules, rules};
    struct rlimit cpu = {5,5}, size = {4096,4096}, memory = {64u<<20,64u<<20};
    if (getuid()==0 || geteuid()==0 || setrlimit(RLIMIT_CPU,&cpu)
        || setrlimit(RLIMIT_FSIZE,&size) || setrlimit(RLIMIT_AS,&memory)
        || prctl(PR_SET_NO_NEW_PRIVS,1,0,0,0)
        || prctl(PR_SET_SECCOMP,SECCOMP_MODE_FILTER,&f)) return -1;
    if (syscall(SYS_socket,AF_INET,SOCK_STREAM,0) != -1 || errno != EPERM) return -1;
    if (syscall(SYS_openat,AT_FDCWD,".",O_RDONLY,0) != -1 || errno != EPERM) return -1;
    return 0;
}

int main(int argc, char **argv) {
    if (argc != 2) return 2;
    int fd = atoi(argv[1]);
    if (fd < 3 || constrain()) return 3;
    int32_t req[6], ok = 1;
    if (write(1,&ok,4)!=4) return 4;
    for (;;) {
        ssize_t n = read(0,req,sizeof req);
        if (!n) return 0;
        if (n != sizeof req) return 5;
        int x=req[0], a=req[1], b=req[2], channel=req[3], op=req[4], fault=req[5];
        if (x<0 || x>31 || a<1 || a>6 || b<1 || b>6 || channel<0 ||
            channel>1 || op<0 || op>=5 || fault<0 || fault>1) return 6;
        /* The examiner can reset the file between experiments. Verify the
           actual precondition and read back the file after each action. */
        int32_t value;
        if (pread(fd,&value,4,0)!=4 || value!=x) return 7;
        const int effects[] = {x+a+b, x-1, x+a*b, x+1, x-a-b};
        const int cost[2][5] = {{1,2,5,2,1},{6,1,1,1,4}};
        if (!fault) value = effects[op];
        if (pwrite(fd,&value,4,0)!=4 || pread(fd,&value,4,0)!=4) return 8;
        int32_t reply[] = {value, cost[channel][op], !fault};
        if (write(1,reply,sizeof reply)!=sizeof reply) return 9;
    }
}
