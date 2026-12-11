# I.2: general finite expression induction from examples, not a table of
# answers indexed by skill. All hypothesis search and execution are native XI.
# Grammar: 8 terminals (4 observed features, 0,1,-1,2), 9 binary operators,
# up to two left-associated operations. Shorter hypotheses searched first.
# Candidate IDs: [0,8) terminal, [8,584) binary, [584,42056) composed.
# A+0 sample count, +8 slot (1..64), +16 candidate ID, +24 checked.
# Descriptor +100 op1, +108 op2, +116 i, +124 j, +132 k.
# Rows +10000, stride72: 8 terminals followed by observed output.
# Persistent learned program slots +50000; zero is empty, id+1 otherwise.

label i2_decode
mov r0 r8
store64 8950000000000000100 0
store64 8950000000000000108 0
store64 8950000000000000124 0
store64 8950000000000000132 0
cmp r0 8
jlt i2_terminal
sub r0 8
cmp r0 576
jlt i2_binary
sub r0 576
mov r1 r0
mod r1 8
store64 8950000000000000132 r1
div r0 8
mov r1 r0
mod r1 9
add r1 1
store64 8950000000000000108 r1
div r0 9
label i2_binary
mov r1 r0
mod r1 8
store64 8950000000000000124 r1
div r0 8
mov r1 r0
mod r1 8
store64 8950000000000000116 r1
div r0 8
add r0 1
store64 8950000000000000100 r0
ret
label i2_terminal
store64 8950000000000000116 r0
ret

# r0 opcode, r1/r2 operands; return r3, preserve r6,r8,r9.
label i2_op
cmp r0 1
je i2_add
cmp r0 2
je i2_sub
cmp r0 3
je i2_mul
cmp r0 4
je i2_min
cmp r0 5
je i2_max
cmp r0 6
je i2_eq
cmp r0 7
je i2_lt
cmp r0 8
je i2_abs
cmp r0 9
je i2_ne
jmp i2_invalid
label i2_add
mov r3 r1
add r3 r2
ret
label i2_sub
mov r3 r1
sub r3 r2
ret
label i2_mul
mov r3 r1
mul r3 r2
ret
label i2_min
mov r3 r1
cmp r1 r2
jle i2_min_done
mov r3 r2
label i2_min_done
ret
label i2_max
mov r3 r1
cmp r1 r2
jge i2_max_done
mov r3 r2
label i2_max_done
ret
label i2_eq
set r3 0
cmp r1 r2
jne i2_eq_done
set r3 1
label i2_eq_done
ret
label i2_lt
set r3 0
cmp r1 r2
jge i2_lt_done
set r3 1
label i2_lt_done
ret
label i2_abs
mov r3 r1
sub r3 r2
cmp r3 0
jge i2_abs_done
mul r3 -1
label i2_abs_done
ret
label i2_ne
set r3 0
cmp r1 r2
je i2_ne_done
set r3 1
label i2_ne_done
ret

# Evaluate current descriptor on row r9; output r3, no target read.
label i2_eval
mov r6 r9
mul r6 72
add r6 8950000000000010000
load64 r0 8950000000000000116
mul r0 8
add r0 r6
load64 r1 $r0
load64 r0 8950000000000000100
cmp r0 0
jne i2_eval_first
mov r3 r1
ret
label i2_eval_first
load64 r4 8950000000000000124
mul r4 8
add r4 r6
load64 r2 $r4
call i2_op
load64 r0 8950000000000000108
cmp r0 0
je i2_eval_done
mov r1 r3
load64 r4 8950000000000000132
mul r4 8
add r4 r6
load64 r2 $r4
call i2_op
label i2_eval_done
ret

label i2_fit
load64 r0 8950000000000000000
cmp r0 4
jlt i2_invalid
cmp r0 128
jgt i2_invalid
store64 8950000000000000016 -1
set r8 0
label i2_try
cmp r8 42056
jge i2_not_found
call i2_decode
set r9 0
label i2_train_row
load64 r0 8950000000000000000
cmp r9 r0
jge i2_found
call i2_eval
add r6 64
load64 r0 $r6
cmp r3 r0
jne i2_next
add r9 1
jmp i2_train_row
label i2_next
add r8 1
jmp i2_try
label i2_found
store64 8950000000000000016 r8
print r8
add r8 1
store64 8950000000000000024 r8
print r8
ret
label i2_not_found
set r0 -1
print r0
store64 8950000000000000024 r8
print r8
ret

label i2_predict_candidate
load64 r8 8950000000000000016
jmp i2_predict_common
label i2_predict
load64 r0 8950000000000000008
cmp r0 1
jlt i2_invalid
cmp r0 64
jgt i2_invalid
mul r0 8
add r0 8950000000000050000
load64 r8 $r0
sub r8 1
label i2_predict_common
cmp r8 0
jlt i2_invalid
cmp r8 42056
jge i2_invalid
call i2_decode
set r9 0
label i2_pred_row
load64 r0 8950000000000000000
cmp r9 r0
jge i2_pred_done
call i2_eval
print r3
add r9 1
jmp i2_pred_row
label i2_pred_done
ret
label i2_commit
load64 r0 8950000000000000008
cmp r0 1
jlt i2_invalid
cmp r0 64
jgt i2_invalid
mul r0 8
add r0 8950000000000050000
load64 r1 $r0
cmp r1 0
jne i2_invalid
load64 r1 8950000000000000016
cmp r1 0
jlt i2_invalid
cmp r1 42056
jge i2_invalid
add r1 1
store64 $r0 r1
ret

# Empirical Bayesian acquisition, four contexts, Bernoulli outcomes.
# Same rows: context in terminal0, observed outcome at terminal8.
# Counts are durable, not computed from a supplied likelihood table.
# A+60000 slot stride64; each context stores positive and total counts.
label i2_probability_fit
load64 r0 8950000000000000008
cmp r0 1
jlt i2_invalid
cmp r0 64
jgt i2_invalid
mul r0 64
add r0 8950000000000060000
mov r7 r0
set r9 0
label i2_prob_train
load64 r0 8950000000000000000
cmp r9 r0
jge i2_prob_train_done
mov r6 r9
mul r6 72
add r6 8950000000000010000
load64 r1 $r6
cmp r1 0
jlt i2_invalid
cmp r1 3
jgt i2_invalid
mul r1 16
add r1 r7
add r6 64
load64 r2 $r6
cmp r2 0
je i2_prob_label_ok
cmp r2 1
jne i2_invalid
label i2_prob_label_ok
load64 r3 $r1
add r3 r2
store64 $r1 r3
add r1 8
load64 r3 $r1
add r3 1
store64 $r1 r3
add r9 1
jmp i2_prob_train
label i2_prob_train_done
ret
label i2_probability_predict
load64 r0 8950000000000000008
cmp r0 1
jlt i2_invalid
cmp r0 64
jgt i2_invalid
mul r0 64
add r0 8950000000000060000
mov r7 r0
set r9 0
label i2_prob_predict
load64 r0 8950000000000000000
cmp r9 r0
jge i2_prob_pred_done
mov r6 r9
mul r6 72
add r6 8950000000000010000
load64 r1 $r6
cmp r1 0
jlt i2_invalid
cmp r1 3
jgt i2_invalid
mul r1 16
add r1 r7
load64 r2 $r1
add r1 8
load64 r3 $r1
add r2 1
add r3 2
itof f0 r2
itof f1 r3
fdiv f0 f1
femit probability f0
add r9 1
jmp i2_prob_predict
label i2_prob_pred_done
ret

label i2_clear
set r8 0
label i2_erase
mov r0 r8
mul r0 8
add r0 8950000000000010000
store64 $r0 0
add r8 1
cmp r8 1152
jlt i2_erase
store64 8950000000000000000 0
store64 8950000000000000008 0
store64 8950000000000000016 0
store64 8950000000000000024 0
store64 8950000000000000100 0
store64 8950000000000000108 0
store64 8950000000000000116 0
store64 8950000000000000124 0
store64 8950000000000000132 0
ret
label i2_invalid
set r0 0
div r0 0
ret
