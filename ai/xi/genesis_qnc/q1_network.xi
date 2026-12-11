# Q1.1: two nonlinear hidden units, 64 logical input connections.
# modes: 0 dense classical (64 trainable weights), 1 seeded analytical,
# 2 seeded native entangled GHZ readout (8 trainable parameters).
# Each hidden unit has 32 inputs, 4 generated weight groups.
# w_i = sign_i(seed) * theta[4*hidden + (i mod 4)].
# Native XI performs projection, inference, MSE and SGD.
# Control: mode +0, seed +8, count +16, train +24, lr +32,
# accumulated loss +40, sample index +48, total updates +56.
# Dataset: 64 float64 inputs + target, stride 520. Parameters +4000.
label q1_batch
store64 8600000000000000048 0
fstore 8600000000000000040 0
label q1_batch_next
load64 r0 8600000000000000048
load64 r1 8600000000000000016
cmp r0 r1
jge q1_batch_done
call q1_features
call q1_forward
call q1_loss
load64 r0 8600000000000000024
cmp r0 1
jne q1_batch_advance
call q1_update
label q1_batch_advance
load64 r0 8600000000000000048
add r0 1
store64 8600000000000000048 r0
jmp q1_batch_next
label q1_batch_done
fload f0 8600000000000000040
load64 r0 8600000000000000016
itof f1 r0
fdiv f0 f1
femit mse f0
load64 r0 8600000000000000056
print r0
ret

label q1_features
load64 r0 8600000000000000048
mul r0 520
add r0 8600000000001000000
mov r7 r0
add r0 512
fload f0 $r0
fstore 8600000000000000064 f0
load64 r0 8600000000000000000
cmp r0 0
je q1_dense_features
# Zero the eight aggregate features. No dense parameter array is formed.
set r1 0
label q1_zero_features
mov r0 r1
mul r0 8
add r0 8600000000000002000
fstore $r0 0
add r1 1
cmp r1 8
jlt q1_zero_features
load64 r6 8600000000000000008
set r1 0
label q1_seed_feature
mul r6 1103515245
add r6 12345
mod r6 2147483648
mov r0 r1
mul r0 8
add r0 r7
fload f0 $r0
cmp r6 1073741824
jge q1_positive
fmul f0 -1
label q1_positive
mov r2 r1
mod r2 4
mov r3 r1
div r3 32
mul r3 4
add r2 r3
mul r2 8
add r2 8600000000000002000
fload f1 $r2
fadd f1 f0
fstore $r2 f1
add r1 1
cmp r1 64
jlt q1_seed_feature
store64 8600000000000000072 4
ret
label q1_dense_features
set r1 0
label q1_dense_copy
mov r0 r1
mul r0 8
mov r2 r0
add r0 r7
fload f0 $r0
add r2 8600000000000002000
fstore $r2 f0
add r1 1
cmp r1 64
jlt q1_dense_copy
store64 8600000000000000072 32
ret

label q1_forward
set r10 0
label q1_hidden
load64 r11 8600000000000000072
mov r12 r10
mul r12 r11
set r3 0
fset f10 0
label q1_dot
mov r0 r12
add r0 r3
mul r0 8
mov r1 r0
add r0 8600000000000002000
add r1 8600000000000004000
fload f0 $r0
fload f1 $r1
fmul f0 f1
fadd f10 f0
add r3 1
cmp r3 r11
jlt q1_dot
load64 r0 8600000000000000000
cmp r0 2
je q1_quantum
fsin f11 f10
fcos f12 f10
jmp q1_store_hidden
label q1_quantum
call q1_ghz
ry 20000 f10
# For RY(phi) on the first member of GHZ, <Z X...X> = -sin(phi).
fexpect f11 Z:20000 X:20001 X:20002 X:20003 X:20004 X:20005 X:20006 X:20007
fmul f11 -1
fexpect f12 X:20000 X:20001 X:20002 X:20003 X:20004 X:20005 X:20006 X:20007
label q1_store_hidden
mov r0 r10
mul r0 8
mov r1 r0
add r0 8600000000000006000
add r1 8600000000000006100
fstore $r0 f11
fstore $r1 f12
add r10 1
cmp r10 2
jlt q1_hidden
fload f0 8600000000000006000
fload f1 8600000000000006008
fadd f0 f1
fmul f0 .5
fstore 8600000000000000080 f0
ret

label q1_ghz
qprepare 20000 8
h 20000
cx 20000 20001
cx 20001 20002
cx 20002 20003
cx 20003 20004
cx 20004 20005
cx 20005 20006
cx 20006 20007
ret

label q1_loss
fload f0 8600000000000000080
fload f1 8600000000000000064
fsub f0 f1
fstore 8600000000000000088 f0
fmul f0 f0
fload f1 8600000000000000040
fadd f1 f0
fstore 8600000000000000040 f1
ret

label q1_update
# SGD on half squared error. Both hidden derivatives use pre-update state.
load64 r11 8600000000000000072
set r10 0
label q1_update_hidden
mov r0 r10
mul r0 8
add r0 8600000000000006100
fload f2 $r0
fload f3 8600000000000000088
fmul f2 f3
fmul f2 .5
fload f3 8600000000000000032
fmul f2 f3
mov r12 r10
mul r12 r11
set r3 0
label q1_update_weight
mov r0 r12
add r0 r3
mul r0 8
mov r1 r0
add r0 8600000000000002000
add r1 8600000000000004000
fload f0 $r0
fmul f0 f2
fload f1 $r1
fsub f1 f0
fstore $r1 f1
add r3 1
cmp r3 r11
jlt q1_update_weight
add r10 1
cmp r10 2
jlt q1_update_hidden
load64 r0 8600000000000000056
add r0 1
store64 8600000000000000056 r0
ret
