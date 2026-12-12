# Explore a reversible sandbox. Each arm is a (context, learned effect) pair.
# Same count snapshot as i4_policy. Allocate the initial support before
# maximizing expected reduction of Beta posterior variance after one trial.
# With a=s+1, b=n-s+1 and d=a+b this is a*b/(d*d*(d+1)*(d+1)).
# A+50000 stores per-arm availability, assigned by the typed transport.
label i5_query
load64 r15 8970000000000000000
load64 r14 8970000000000000008
mul r14 r15
set r13 -1
set r12 -1
set r11 0
label i5_query_loop
mov r0 r11
mul r0 8
add r0 8970000000000050000
load64 r2 $r0
cmp r2 1
jne i5_query_skip
mov r0 r11
div r0 r15
mov r1 r11
mod r1 r15
call i4_stats
load64 r2 $r0
add r0 8
load64 r3 $r0
cmp r2 8
jge i5_query_variance
set r4 10000000000
sub r4 r2
jmp i5_query_compare
label i5_query_variance
mov r4 r2
sub r4 r3
add r4 1
add r3 1
mul r4 r3
mul r4 10000000000
add r2 2
div r4 r2
div r4 r2
add r2 1
div r4 r2
div r4 r2
label i5_query_compare
cmp r4 r12
jle i5_query_skip
mov r13 r11
mov r12 r4
label i5_query_skip
add r11 1
cmp r11 r14
jlt i5_query_loop
print r13
print r12
ret
