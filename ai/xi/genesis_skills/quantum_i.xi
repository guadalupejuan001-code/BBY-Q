# Skills I-Q: adaptive variational concept learner. All model calculations in XI.
# Fixed GHZ feature activation, not a quantum speedup or a general cognitive skill.
# Seed defines 8 signed connections from 4 trainable shared theta, plus bias.
# After epoch 4, training-only mistakes can unlock 8 independent residuals.
# Raw z = bias + seed_projection*theta + x*delta.
# phi = z/(1+abs(z)); prediction = sin(phi), using native entangled readout.
# Gradient of activation = cos(phi)/(1+abs(z))^2.
# Control: +0 seed,+8 mode (0 analytic,1 quantum),+16 expanded,+24 count,
# +40 epoch,+48 sample,+56 pre-update errors,+72 updates,+80 growth epoch,
# +88 score,+96 target,+104 activation derivative.
# Bias +1000, theta +1016, residual +1100; scratch features +2000/+2100.
# Dataset +10000, 8 bits + signed label, stride 72.
label iq_features
load64 r7 8900000000000000048
mul r7 72
add r7 8900000000000010000
set r8 0
label iq_zero
mov r0 r8
mul r0 8
add r0 8900000000000002100
fstore $r0 0
add r8 1
cmp r8 4
jlt iq_zero
load64 r6 8900000000000000000
set r8 0
label iq_encode
mov r0 r8
mul r0 8
mov r1 r0
add r0 r7
add r1 8900000000000002000
load64 r2 $r0
mul r2 2
sub r2 1
itof f0 r2
fstore $r1 f0
mul r6 1103515245
add r6 12345
mod r6 2147483648
cmp r6 1073741824
jge iq_sign_ready
fmul f0 -1
label iq_sign_ready
mov r0 r8
mod r0 4
mul r0 8
add r0 8900000000000002100
fload f1 $r0
fadd f1 f0
fstore $r0 f1
add r8 1
cmp r8 8
jlt iq_encode
ret

label iq_forward
fload f10 8900000000000001000
set r8 0
label iq_dot
mov r0 r8
mul r0 8
mov r1 r0
add r0 8900000000000002100
add r1 8900000000000001016
fload f0 $r0
fload f1 $r1
fmul f0 f1
fadd f10 f0
add r8 1
cmp r8 4
jlt iq_dot
load64 r0 8900000000000000016
cmp r0 1
jne iq_squash
set r8 0
label iq_residual_dot
mov r0 r8
mul r0 8
mov r1 r0
add r0 8900000000000002000
add r1 8900000000000001100
fload f0 $r0
fload f1 $r1
fmul f0 f1
fadd f10 f0
add r8 1
cmp r8 8
jlt iq_residual_dot
label iq_squash
fmov f13 f10
fcmp f13 0
jge iq_abs_ready
fmul f13 -1
label iq_abs_ready
fadd f13 1
fdiv f10 f13
load64 r0 8900000000000000008
cmp r0 1
je iq_quantum
fsin f11 f10
fcos f12 f10
jmp iq_activation
label iq_quantum
qprepare 21000 8
h 21000
cx 21000 21001
cx 21001 21002
cx 21002 21003
cx 21003 21004
cx 21004 21005
cx 21005 21006
cx 21006 21007
ry 21000 f10
fexpect f11 Z:21000 X:21001 X:21002 X:21003 X:21004 X:21005 X:21006 X:21007
fmul f11 -1
fexpect f12 X:21000 X:21001 X:21002 X:21003 X:21004 X:21005 X:21006 X:21007
label iq_activation
fmul f13 f13
fdiv f12 f13
fstore 8900000000000000088 f11
fstore 8900000000000000104 f12
ret

# Read feedback only after forward prediction. Margin loss with exact
# derivative of the measured activation; no target enters the feature map.
label iq_feedback
load64 r0 8900000000000000048
mul r0 72
add r0 8900000000000010064
load64 r1 $r0
itof f0 r1
fstore 8900000000000000096 f0
fload f1 8900000000000000088
set r2 1
fcmp f1 0
jge iq_label
set r2 -1
label iq_label
cmp r1 r2
je iq_margin
load64 r0 8900000000000000056
add r0 1
store64 8900000000000000056 r0
label iq_margin
fmul f1 f0
fcmp f1 .15
jge iq_feedback_done
fload f2 8900000000000000104
fmul f2 f0
fmul f2 .35
fload f3 8900000000000001000
fadd f3 f2
fstore 8900000000000001000 f3
load64 r0 8900000000000000016
cmp r0 1
je iq_residual_update
fmul f2 .5
set r8 0
label iq_theta_update
mov r0 r8
mul r0 8
mov r1 r0
add r0 8900000000000002100
add r1 8900000000000001016
fload f0 $r0
fmul f0 f2
fload f1 $r1
fadd f1 f0
fstore $r1 f1
add r8 1
cmp r8 4
jlt iq_theta_update
jmp iq_update_count
label iq_residual_update
set r8 0
label iq_delta_update
mov r0 r8
mul r0 8
mov r1 r0
add r0 8900000000000002000
add r1 8900000000000001100
fload f0 $r0
fmul f0 f2
fload f1 $r1
fadd f1 f0
fstore $r1 f1
add r8 1
cmp r8 8
jlt iq_delta_update
label iq_update_count
load64 r0 8900000000000000072
add r0 1
store64 8900000000000000072 r0
label iq_feedback_done
ret

label iq_epoch
store64 8900000000000000048 0
store64 8900000000000000056 0
label iq_epoch_next
load64 r0 8900000000000000048
load64 r1 8900000000000000024
cmp r0 r1
jge iq_epoch_done
call iq_features
call iq_forward
call iq_feedback
load64 r0 8900000000000000048
add r0 1
store64 8900000000000000048 r0
jmp iq_epoch_next
label iq_epoch_done
load64 r0 8900000000000000040
add r0 1
store64 8900000000000000040 r0
cmp r0 4
jne iq_report
load64 r1 8900000000000000056
cmp r1 0
je iq_report
store64 8900000000000000016 1
store64 8900000000000000080 r0
label iq_report
load64 r0 8900000000000000056
print r0
load64 r0 8900000000000000072
print r0
load64 r0 8900000000000000016
print r0
ret

# Inference receives features only; no labels are read by this entrypoint.
label iq_predict
store64 8900000000000000048 0
label iq_predict_next
load64 r0 8900000000000000048
load64 r1 8900000000000000024
cmp r0 r1
jge iq_predict_done
call iq_features
call iq_forward
fload f0 8900000000000000088
set r0 1
fcmp f0 0
jge iq_emit
set r0 0
label iq_emit
print r0
femit score f0
load64 r0 8900000000000000048
add r0 1
store64 8900000000000000048 r0
jmp iq_predict_next
label iq_predict_done
ret

# Clear raw examples and activation scratch before durable publication.
label iq_clear
set r8 0
label iq_clear_rows
mov r0 r8
mul r0 8
add r0 8900000000000010000
store64 $r0 0
add r8 1
cmp r8 2304
jlt iq_clear_rows
set r8 0
label iq_clear_features
mov r0 r8
mul r0 8
add r0 8900000000000002000
store64 $r0 0
add r8 1
cmp r8 32
jlt iq_clear_features
store64 8900000000000000024 0
store64 8900000000000000048 0
store64 8900000000000000056 0
fstore 8900000000000000088 0
fstore 8900000000000000096 0
fstore 8900000000000000104 0
# Remove example-dependent quantum state, retaining trained parameters.
load64 r0 8900000000000000008
cmp r0 1
jne iq_clear_done
qprepare 21000 8
label iq_clear_done
ret
