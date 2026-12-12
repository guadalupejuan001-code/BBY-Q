# Skills I.3: native reusable-program induction and active experiment choice.
# Depends only on i2_op from the unchanged I.2 library.
# Matrix rows at +100000, stride 384 = 48 signed words.
# 0..7 raw features, 8..11 constants (0,1,-1,2), 12..43 learned bank slots.
# Imported skills are verified outputs of independently restored XI banks.
# Learned composites are evaluated natively in insertion/topological order.
# A+0 total rows, +8 observed rows, +16 bank size, +24 terminal count,
# +32 consistent candidate count, +40 first consistent ID, +48 next row
# (-1 means no disagreement on remaining pool), +56 separation score,
# +64 checked candidates, +72 prediction slot, +80 candidate ID.
# Observed labels at +6000. Pool predictions of first consistent candidate
# at +2000, disagreement counts at +4000. No pool labels enter this program.
# Durable slot +50000 + 16*slot: nterm, candidate. nterm=0 for import.
# Grammar: terminal or one binary operator applied to any two earlier terms.
# Arbitrary nesting through already acquired nodes (bounded by bank capacity).
# Candidate id in [0,n) terminal; else n + (op-1)*n*n + left*n + right.

# r8 candidate, r7 nterm. Return r0 opcode (0 terminal), r1 left,r2 right.
label i3_decode
mov r0 r8
cmp r0 r7
jge i3_binary
mov r1 r0
set r0 0
set r2 0
ret
label i3_binary
sub r0 r7
mov r2 r0
mod r2 r7
div r0 r7
mov r1 r0
mod r1 r7
div r0 r7
add r0 1
ret

# r8 candidate, r7 nterm, r9 row -> r3 value. Preserve r7..r15.
label i3_eval
call i3_decode
mov r6 r9
mul r6 384
add r6 8960000000000100000
mul r1 8
add r1 r6
load64 r1 $r1
cmp r0 0
jne i3_eval_binary
mov r3 r1
ret
label i3_eval_binary
mul r2 8
add r2 r6
load64 r2 $r2
call i2_op
ret

# Populate previously acquired composites. Imported slots are left unchanged.
label i3_materialize
set r9 0
label i3_mat_row
load64 r0 8960000000000000000
cmp r9 r0
jge i3_mat_done
set r10 0
label i3_mat_node
load64 r0 8960000000000000016
cmp r10 r0
jge i3_mat_next
mov r0 r10
mul r0 16
add r0 8960000000000050000
load64 r7 $r0
cmp r7 0
je i3_mat_advance
# The stored grammar may refer only to the prefix available at acquisition.
mov r1 r10
add r1 12
cmp r7 r1
jgt i3_invalid
cmp r7 12
jlt i3_invalid
add r0 8
load64 r8 $r0
cmp r8 0
jlt i3_invalid
mov r1 r7
mul r1 r7
mul r1 9
add r1 r7
cmp r8 r1
jge i3_invalid
call i3_eval
# Explicit arithmetic-domain bound for downstream multiplication.
cmp r3 -1048576
jlt i3_invalid
cmp r3 1048576
jgt i3_invalid
mov r0 r9
mul r0 384
mov r1 r10
add r1 12
mul r1 8
add r0 r1
add r0 8960000000000100000
store64 $r0 r3
label i3_mat_advance
add r10 1
jmp i3_mat_node
label i3_mat_next
add r9 1
jmp i3_mat_row
label i3_mat_done
ret

# Scan the full bounded hypothesis space; only the observed prefix has labels.
# Count separation from the first consistent hypothesis on each unlabeled row.
label i3_fit
load64 r7 8960000000000000016
cmp r7 0
jlt i3_invalid
cmp r7 31
jgt i3_invalid
add r7 12
store64 8960000000000000024 r7
mov r15 r7
mul r15 r7
mul r15 9
add r15 r7
store64 8960000000000000064 r15
store64 8960000000000000032 0
store64 8960000000000000040 -1
store64 8960000000000000048 -1
store64 8960000000000000056 0
# zero per-row disagreement counts
set r9 0
label i3_zero
load64 r0 8960000000000000000
cmp r9 r0
jge i3_scan_start
mov r0 r9
mul r0 8
add r0 8960000000000004000
store64 $r0 0
add r9 1
jmp i3_zero
label i3_scan_start
set r8 0
label i3_try
cmp r8 r15
jge i3_select
set r9 0
label i3_check
load64 r0 8960000000000000008
cmp r9 r0
jge i3_consistent
call i3_eval
mov r0 r9
mul r0 8
add r0 8960000000000006000
load64 r1 $r0
cmp r1 r3
jne i3_next
add r9 1
jmp i3_check
label i3_consistent
load64 r14 8960000000000000032
cmp r14 0
jne i3_pool
store64 8960000000000000040 r8
label i3_pool
load64 r0 8960000000000000000
cmp r9 r0
jge i3_add_count
call i3_eval
mov r0 r9
mul r0 8
mov r1 r0
add r0 8960000000000002000
add r1 8960000000000004000
cmp r14 0
jne i3_compare
store64 $r0 r3
jmp i3_pool_next
label i3_compare
load64 r2 $r0
cmp r2 r3
je i3_pool_next
load64 r2 $r1
add r2 1
store64 $r1 r2
label i3_pool_next
add r9 1
jmp i3_pool
label i3_add_count
add r14 1
store64 8960000000000000032 r14
label i3_next
add r8 1
jmp i3_try

# Score = min(number agreeing with first, number disagreeing with first).
# Stable tie-break is the row order. This is not full information gain.
label i3_select
load64 r14 8960000000000000032
cmp r14 0
je i3_report
load64 r9 8960000000000000008
label i3_score
load64 r0 8960000000000000000
cmp r9 r0
jge i3_report
mov r0 r9
mul r0 8
add r0 8960000000000004000
load64 r1 $r0
mov r2 r14
sub r2 r1
cmp r1 r2
jle i3_balance
mov r1 r2
label i3_balance
load64 r0 8960000000000000056
cmp r1 r0
jle i3_score_next
store64 8960000000000000056 r1
store64 8960000000000000048 r9
label i3_score_next
add r9 1
jmp i3_score
label i3_report
load64 r0 8960000000000000032
print r0
load64 r0 8960000000000000040
print r0
load64 r0 8960000000000000048
print r0
load64 r0 8960000000000000056
print r0
load64 r0 8960000000000000064
print r0
ret

# Describe learned candidate, and predict on a separately staged exam.
label i3_describe
load64 r7 8960000000000000024
load64 r8 8960000000000000040
cmp r8 0
jlt i3_invalid
call i3_decode
print r0
print r1
print r2
ret
label i3_predict_candidate
load64 r7 8960000000000000024
load64 r8 8960000000000000040
cmp r8 0
jlt i3_invalid
set r9 0
label i3_pred
load64 r0 8960000000000000000
cmp r9 r0
jge i3_pred_done
call i3_eval
print r3
add r9 1
jmp i3_pred
label i3_pred_done
ret

label i3_commit
load64 r7 8960000000000000024
load64 r8 8960000000000000040
cmp r8 0
jlt i3_invalid
load64 r0 8960000000000000016
cmp r0 0
jlt i3_invalid
cmp r0 31
jgt i3_invalid
mov r1 r0
add r1 12
cmp r1 r7
jne i3_invalid
mul r0 16
add r0 8960000000000050000
load64 r1 $r0
cmp r1 0
jne i3_invalid
store64 $r0 r7
add r0 8
store64 $r0 r8
ret

# Read a restored model's column; no exam labels are present.
label i3_read_slot
load64 r10 8960000000000000072
cmp r10 0
jlt i3_invalid
load64 r0 8960000000000000016
cmp r10 r0
jge i3_invalid
add r10 12
mul r10 8
set r9 0
label i3_read
load64 r0 8960000000000000000
cmp r9 r0
jge i3_read_done
mov r0 r9
mul r0 384
add r0 r10
add r0 8960000000000100000
load64 r1 $r0
print r1
add r9 1
jmp i3_read
label i3_read_done
ret

# Scratch is never part of the published knowledge.
label i3_clear
set r9 0
label i3_clear_matrix
mov r0 r9
mul r0 8
add r0 8960000000000100000
store64 $r0 0
add r9 1
cmp r9 6144
jlt i3_clear_matrix
set r9 0
label i3_clear_small
mov r0 r9
mul r0 8
mov r1 r0
mov r2 r0
add r0 8960000000000002000
add r1 8960000000000004000
add r2 8960000000000006000
store64 $r0 0
store64 $r1 0
store64 $r2 0
add r9 1
cmp r9 128
jlt i3_clear_small
store64 8960000000000000000 0
store64 8960000000000000008 0
store64 8960000000000000016 0
store64 8960000000000000024 0
store64 8960000000000000032 0
store64 8960000000000000040 0
store64 8960000000000000048 0
store64 8960000000000000056 0
store64 8960000000000000064 0
store64 8960000000000000072 0
store64 8960000000000000080 0
ret
label i3_invalid
set r0 0
div r0 0
ret
