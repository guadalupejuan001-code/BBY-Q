# QNC learner. No reference to teacher seed addresses.
# The learned seed at A+8192 is a packed parameter vector of a parity neuron.
# Its generation rule f_w(x)=XOR_i(w_i AND x_i) defines 2^n responses
# without a dense truth table. It learns ONLY this promised family.
# Pack a previously unset bit, r0 index and r1 value.
label pack_bit
mov r2 r0
div r2 8
add r2 8500000000000008192
mov r3 r0
mod r3 8
label pb_shift
cmp r3 0
je pb_done
mul r1 2
sub r3 1
jmp pb_shift
label pb_done
load8 r5 $r2
add r5 r1
store8 $r2 r5
ret

label quantum_learn
load64 r7 8500000000000000000
set r6 0
label ql_prepare
h $r6
add r6 1
cmp r6 r7
jlt ql_prepare
call teacher_phase
call quantum_decode
ret

# Ablation: H-H without the coherent oracle.
label no_oracle_learn
load64 r7 8500000000000000000
set r6 0
label no_prepare
h $r6
add r6 1
cmp r6 r7
jlt no_prepare
call quantum_decode
ret

label quantum_decode
set r6 0
label qd_next
h $r6
# Deterministic basis readout: require |<Z>| approximately 1, not a
# probability threshold on an uncertain state. This is exact ideal readout,
# not a physical shot or access to arbitrary amplitudes.
fexpect f0 Z:$r6
set r1 0
fcmp f0 0.999999999
jge qd_pack
fcmp f0 -0.999999999
jle qd_one
set r0 0
div r0 0
label qd_one
set r1 1
label qd_pack
mov r0 r6
call pack_bit
add r6 1
cmp r6 r7
jlt qd_next
ret

label classical_learn
load64 r7 8500000000000000000
store64 8500000000000000024 1
set r6 0
label cl_next
store64 8500000000000012288 r6
call teacher_value
mov r0 r6
call pack_bit
add r6 1
cmp r6 r7
jlt cl_next
ret

# Native inference using only learned packed seed, no teacher present.
label seed_predict
set r4 0
set r5 0
label sp_next
load64 r0 8500000000000000024
cmp r4 r0
jge sp_done
mov r0 r4
mul r0 8
add r0 8500000000000012288
load64 r0 $r0
mov r2 r0
div r2 8
add r2 8500000000000008192
load8 r1 $r2
mod r0 8
label sp_shift
cmp r0 0
je sp_bit
div r1 2
sub r0 1
jmp sp_shift
label sp_bit
mod r1 2
add r5 r1
mod r5 2
add r4 1
jmp sp_next
label sp_done
print r5
ret
