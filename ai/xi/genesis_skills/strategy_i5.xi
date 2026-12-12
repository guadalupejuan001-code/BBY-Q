# Finite-horizon recovery on the same I.4 count snapshot and I.3 effects.
# A+48 is an upper bound on recoveries (0..3). i4_policy supplies the
# unmodified admission mask. No host trajectory or action labels are inputs.
label i5_policy
call i4_policy
set r14 0
label i5_estimate
load64 r0 8970000000000000016
mov r1 r14
call i4_stats
load64 r2 $r0
add r0 8
load64 r3 $r0
add r0 8
load64 r4 $r0
mov r0 r14
mul r0 8
add r0 8970000000000008000
load64 r5 $r0
cmp r5 0
jle i5_next_estimate
# Success probability (verified+1)/(visits+2). Price per attempt,
# including failed ones. Reward and expense in units of 1/10000.
mul r4 10000
div r4 r2
add r3 1
add r2 2
mov r0 r14
mul r0 24
add r0 8970000000000009000
store64 $r0 r3
add r0 8
store64 $r0 r2
add r0 8
store64 $r0 r4
label i5_next_estimate
add r14 1
cmp r14 r15
jlt i5_estimate

# V(t,e,x) stored at +40000 + 1024*t + 256*e + 8*x.
# e=0 permits acting, but the first rejection terminates the episode.
# Goal is absorbing. Zero represents the outside option of abstaining.
set r9 0
load64 r13 8970000000000000024
label i5_time
set r7 0
label i5_allowance
mov r8 r9
mul r8 4
add r8 r7
mul r8 256
add r8 8970000000000040000
set r10 0
label i5_state
set r11 0
set r12 -1
cmp r10 r13
jne i5_other
set r11 1000000
jmp i5_emit
label i5_other
cmp r9 0
je i5_emit
set r6 0
cmp r7 0
je i5_choose
mov r0 r10
mul r0 8
add r0 r8
sub r0 1280
load64 r6 $r0
label i5_choose
set r14 0
label i5_action
mov r0 r14
mul r0 8
add r0 8970000000000008000
load64 r1 $r0
cmp r1 0
jle i5_next
mov r0 r10
mul r0 r15
add r0 r14
mul r0 8
add r0 8970000000000010000
load64 r1 $r0
cmp r1 0
jlt i5_next
cmp r1 32
jge i5_next
mul r1 8
add r1 r8
sub r1 1024
load64 r5 $r1
# An action whose successful branch has no onward value cannot be
# justified by hoping it will fail.
cmp r5 0
jle i5_next
mov r0 r14
mul r0 24
add r0 8970000000000009000
load64 r1 $r0
add r0 8
load64 r2 $r0
add r0 8
load64 r3 $r0
mov r4 r2
sub r4 r1
mul r4 r6
mul r5 r1
add r5 r4
div r5 r2
sub r5 r3
cmp r5 r11
jle i5_next
mov r11 r5
mov r12 r14
label i5_next
add r14 1
cmp r14 r15
jlt i5_action
label i5_emit
mov r0 r10
mul r0 8
add r0 r8
store64 $r0 r11
print r12
add r10 1
cmp r10 32
jlt i5_state
add r7 1
load64 r0 8970000000000000048
cmp r7 r0
jle i5_allowance
add r9 1
load64 r0 8970000000000000032
cmp r9 r0
jle i5_time
ret
