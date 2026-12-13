# I.17. Select exact hypotheses by comparing aligned response columns.
# Each data row contains a candidate index followed by pairs of observed
# and proposed symbol identifiers. Return -1 on any discrepancy.
label talk_fit
load64 r15 8920000000000000000
set r14 8920000000000100000
label talk_candidate
load64 r1 $r14
add r14 8
load64 r2 $r14
add r14 8
label talk_contrast
load64 r3 $r14
add r14 8
load64 r4 $r14
add r14 8
cmp r3 r4
je talk_consistent
set r1 -1
label talk_consistent
sub r2 1
cmp r2 0
jne talk_contrast
print r1
sub r15 1
cmp r15 0
jne talk_candidate
ret

# Frozen instructions have six words. Inputs are eight words per turn group.
# Emit literal identifiers, negative span references or computed integers.
label talk_run
load64 r15 8920000000000000000
set r14 8920000000000100000
label talk_dialogue
load64 r12 8920000000000001024
set r13 8920000000000001032
label talk_next
load64 r0 $r13
add r13 8
load64 r1 $r13
add r13 8
load64 r2 $r13
add r13 8
load64 r3 $r13
add r13 8
load64 r4 $r13
add r13 8
load64 r5 $r13
add r13 8
cmp r0 0
je talk_emit
cmp r0 1
je talk_copy
mul r1 8
add r1 r14
load64 r6 $r1
cmp r0 2
je talk_vocabulary
mul r2 8
add r2 r14
load64 r7 $r2
cmp r0 3
je talk_sum
cmp r0 4
je talk_diff
cmp r0 5
je talk_min
cmp r0 6
je talk_max
cmp r0 7
je talk_distance
cmp r0 9
je talk_same
mov r1 r3
cmp r6 r7
jlt talk_emit
mov r1 r4
cmp r6 r7
je talk_emit
mov r1 r5
jmp talk_emit
label talk_same
mov r1 r3
cmp r6 r7
jne talk_emit
mov r1 r4
jmp talk_emit
label talk_copy
mul r1 -1
sub r1 1
jmp talk_emit
label talk_vocabulary
load64 r8 $r2
add r2 8
load64 r1 $r2
add r2 8
cmp r8 r6
je talk_emit
sub r3 1
cmp r3 0
jne talk_vocabulary
set r1 -99
jmp talk_emit
label talk_sum
mov r1 r6
add r1 r7
jmp talk_emit
label talk_distance
cmp r6 r7
jge talk_diff
mov r1 r7
sub r1 r6
jmp talk_emit
label talk_diff
mov r1 r6
sub r1 r7
jmp talk_emit
label talk_min
mov r1 r6
cmp r6 r7
jle talk_emit
mov r1 r7
jmp talk_emit
label talk_max
mov r1 r6
cmp r6 r7
jge talk_emit
mov r1 r7
label talk_emit
print r1
sub r12 1
cmp r12 0
jne talk_next
add r14 64
sub r15 1
cmp r15 0
jne talk_dialogue
ret
