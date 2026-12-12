# XI on the common numeric skill graph. No arithmetic tasks or labels encoded.
# Control: K, observations, test column address, query pool length.
# 64 observation addresses +1000, labels +2000, pool addresses +3000.
# One row of predicted values per example. Loss vector +10000.
# Return the nearest skill, loss, predicted scalar, best competing loss
# FOR A DIFFERENT PREDICTION, and the next discriminating pool index.
label review_rank
load64 r15 8940000000000000000
load64 r14 8940000000000000008
load64 r13 8940000000000000016
set r12 -1
mov r11 r14
add r11 1
set r10 0
label review_rule
set r9 0
set r8 0
label review_sample
mov r0 r8
mul r0 8
mov r1 r0
add r0 8940000000000001000
add r1 8940000000000002000
load64 r0 $r0
load64 r1 $r1
mov r2 r10
mul r2 8
add r0 r2
load64 r3 $r0
cmp r1 r3
je review_match
add r9 1
label review_match
add r8 1
cmp r8 r14
jlt review_sample
mov r0 r10
mul r0 8
add r0 8940000000000010000
store64 $r0 r9
cmp r9 r11
jge review_next
mov r12 r10
mov r11 r9
label review_next
add r10 1
cmp r10 r15
jlt review_rule
mov r0 r12
mul r0 8
add r0 r13
load64 r7 $r0
mov r6 r14
add r6 1
set r10 0
label review_rival
mov r0 r10
mul r0 8
mov r1 r0
add r0 r13
load64 r2 $r0
cmp r2 r7
je review_same
add r1 8940000000000010000
load64 r2 $r1
cmp r2 r6
jge review_same
mov r6 r2
label review_same
add r10 1
cmp r10 r15
jlt review_rival
print r12
print r11
print r7
print r6
# Probe the pool where the most low-loss rivals disagree with the winner.
# Exact minimizers carry K+1 votes, runners up one. No pool outcomes here.
set r5 -1
set r4 0
set r8 0
label review_probe
load64 r0 8940000000000000024
cmp r8 r0
jge review_report
mov r0 r8
mul r0 8
add r0 8940000000000003000
load64 r9 $r0
mov r0 r12
mul r0 8
add r0 r9
load64 r7 $r0
set r10 0
set r3 0
label review_disagree
mov r0 r10
mul r0 8
mov r1 r0
add r0 r9
load64 r2 $r0
cmp r2 r7
je review_counted
add r1 8940000000000010000
load64 r2 $r1
sub r2 r11
cmp r2 1
jgt review_counted
add r3 1
cmp r2 0
jne review_counted
add r3 r15
label review_counted
add r10 1
cmp r10 r15
jlt review_disagree
cmp r3 r4
jle review_retain
mov r5 r8
mov r4 r3
label review_retain
add r8 1
jmp review_probe
label review_report
print r5
print r4
ret
