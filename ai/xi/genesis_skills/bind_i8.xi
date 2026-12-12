# A matrix of features, one column per possible binding. Last column is
# the observed output only in training. Heads persist at base + 60000.
# K, n, column stride, head, [candidate i, j, op]. Features are column-major.
label bind_find
load64 r13 8920000000000000000
load64 r12 8920000000000000008
mov r11 r12
mul r11 8
mov r10 r13
mul r10 r11
add r10 8920000000000100000
set r8 0
set r9 0
set r7 0
label bind_try
mov r4 r8
mul r4 r11
add r4 8920000000000100000
mov r5 r9
mul r5 r11
add r5 8920000000000100000
mov r14 r10
set r6 0
label bind_eval
load64 r1 $r4
mov r3 r1
cmp r7 0
je bind_compare
load64 r2 $r5
mov r0 r7
call i2_op
label bind_compare
load64 r15 $r14
cmp r15 r3
jne bind_next
add r14 8
add r4 8
add r5 8
add r6 1
cmp r6 r12
jlt bind_eval
print r8
print r9
print r7
ret
label bind_next
add r8 1
cmp r8 r13
jlt bind_try
set r8 0
cmp r7 0
je bind_ops
add r9 1
cmp r9 r13
jlt bind_try
set r9 0
label bind_ops
add r7 1
load64 r0 8920000000000000016
cmp r7 r0
jle bind_try
set r1 -1
print r1
ret

# Each output head carries a fitted source, optional second source and XI op.
label bind_emit
load64 r12 8920000000000000008
load64 r10 8920000000000000024
mul r10 24
add r10 8920000000000060000
load64 r4 $r10
add r10 8
load64 r5 $r10
add r10 8
load64 r7 $r10
mul r4 r12
mul r4 8
add r4 8920000000000100000
mul r5 r12
mul r5 8
add r5 8920000000000100000
set r6 0
label bind_row
load64 r1 $r4
mov r3 r1
cmp r7 0
je bind_print
load64 r2 $r5
mov r0 r7
call i2_op
label bind_print
print r3
add r4 8
add r5 8
add r6 1
cmp r6 r12
jlt bind_row
ret
