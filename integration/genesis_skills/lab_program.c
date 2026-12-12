/* Run only the fixed C0 arithmetic grammar. Use the same restricted
   syscall set and resource tests as the lab cell. */
#define main isolated_cell
#include "lab_cell.c"
#undef main
#define main verified_candidate
#include "candidate.c"
#undef main
int main(int argc, char **argv) {
    if (setvbuf(stdout,NULL,_IONBF,0) || constrain()) return 4;
    return verified_candidate(argc,argv);
}
