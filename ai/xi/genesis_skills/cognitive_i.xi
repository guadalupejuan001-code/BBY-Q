# BBY Q Skill Engine I.1: typed cognitive primitives, native XI.
# Isolated scratch at 8800000000000000000; learned concept slots at 8800000000000050000.
# Host supplies bounded numeric observations. No host-side inference.

# Paraconsistent forward-chaining Horn inference. 32 propositions, two
# explicit literals per proposition: 1..32 positive, 33..64 negative.
# Rules (premise1,premise2,consequent), premise2=0 means unary.
# A+0 rule count, A+8 queried positive proposition, flags +1000, rules +2000.
label sk_logic
set r10 0
label sl_pass
set r8 0
set r9 0
label sl_rule
load64 r0 8800000000000000000
cmp r9 r0
jge sl_done_pass
mov r1 r9
mul r1 24
add r1 8800000000000002000
load64 r2 $r1
add r1 8
load64 r3 $r1
add r1 8
load64 r4 $r1
mul r2 8
add r2 8800000000000001000
load64 r5 $r2
cmp r5 1
jne sl_next
cmp r3 0
je sl_conclusion
mul r3 8
add r3 8800000000000001000
load64 r5 $r3
cmp r5 1
jne sl_next
label sl_conclusion
mul r4 8
add r4 8800000000000001000
load64 r5 $r4
cmp r5 0
jne sl_next
store64 $r4 1
add r8 1
add r10 1
label sl_next
add r9 1
jmp sl_rule
label sl_done_pass
cmp r8 0
jne sl_pass
load64 r1 8800000000000000008
mul r1 8
add r1 8800000000000001000
load64 r2 $r1
add r1 256
load64 r3 $r1
mul r3 2
add r2 r3
print r2
print r10
ret

# Concept acquisition: discover a conjunction of one or two out of eight
# observed binary features. Exhaustively test all 36 candidates, including
# the one-feature hypotheses. No target is encoded in the learner.
# A+0 training rows, A+8 destination slot (1..32), +16/24 winner,
# +32 number of compatible hypotheses. Training rows at +10000, 9 int64.
label sk_concept_fit
store64 8800000000000000032 0
store64 8800000000000000016 -1
store64 8800000000000000024 -1
set r8 0
label sc_first
mov r9 r8
label sc_second
set r10 0
label sc_example
load64 r0 8800000000000000000
cmp r10 r0
jge sc_accept
mov r1 r10
mul r1 72
add r1 8800000000000010000
mov r2 r8
mul r2 8
add r2 r1
load64 r3 $r2
mov r2 r9
mul r2 8
add r2 r1
load64 r4 $r2
mul r3 r4
add r1 64
load64 r4 $r1
cmp r3 r4
jne sc_next
add r10 1
jmp sc_example
label sc_accept
load64 r0 8800000000000000032
add r0 1
store64 8800000000000000032 r0
store64 8800000000000000016 r8
store64 8800000000000000024 r9
label sc_next
add r9 1
cmp r9 8
jlt sc_second
add r8 1
cmp r8 8
jlt sc_first
load64 r0 8800000000000000032
print r0
load64 r0 8800000000000000016
print r0
load64 r0 8800000000000000024
print r0
ret

# Predict on an independent input, staged at +20000. Candidate not yet saved.
label sk_concept_candidate
load64 r0 8800000000000000032
cmp r0 1
jne sk_invalid
load64 r1 8800000000000000016
load64 r2 8800000000000000024
jmp sc_predict
label sk_concept_query
load64 r0 8800000000000000008
cmp r0 1
jlt sk_invalid
cmp r0 32
jgt sk_invalid
mul r0 24
add r0 8800000000000050000
load64 r3 $r0
cmp r3 1
jne sk_invalid
add r0 8
load64 r1 $r0
add r0 8
load64 r2 $r0
label sc_predict
mul r1 8
add r1 8800000000000020000
mul r2 8
add r2 8800000000000020000
load64 r3 $r1
load64 r4 $r2
mul r3 r4
print r3
ret
label sk_concept_commit
load64 r0 8800000000000000032
cmp r0 1
jne sk_invalid
load64 r0 8800000000000000008
cmp r0 1
jlt sk_invalid
cmp r0 32
jgt sk_invalid
mul r0 24
add r0 8800000000000050000
load64 r1 $r0
cmp r1 0
jne sk_invalid
store64 $r0 1
add r0 8
load64 r1 8800000000000000016
store64 $r0 r1
add r0 8
load64 r1 8800000000000000024
store64 $r0 r1
ret
label sk_concept_clear
# Clear transport and candidate scratch. Only the learned rule remains.
set r8 0
label sc_clear
mov r0 r8
mul r0 8
add r0 8800000000000010000
store64 $r0 0
add r8 1
cmp r8 2304
jlt sc_clear
store64 8800000000000000000 0
store64 8800000000000000008 0
store64 8800000000000000016 0
store64 8800000000000000024 0
store64 8800000000000000032 0
ret

# Bayesian updating from conditionally independent likelihood pairs.
# A+0 count; prior f64 at +8; likelihood pairs +10000. If impossible
# evidence, status=0 and posterior is not meaningful.
label sk_bayes
fload f10 8800000000000000008
set r8 0
label sb_next
load64 r0 8800000000000000000
cmp r8 r0
jge sb_done
mov r1 r8
mul r1 16
add r1 8800000000000010000
fload f0 $r1
add r1 8
fload f1 $r1
fmul f0 f10
fset f2 1
fsub f2 f10
fmul f1 f2
fmov f2 f0
fadd f2 f1
fcmp f2 0
jle sb_impossible
fdiv f0 f2
fmov f10 f0
add r8 1
jmp sb_next
label sb_done
set r0 1
print r0
femit posterior f10
ret
label sb_impossible
set r0 0
print r0
ret

# Paired intervention estimate. No causal claim for observational-only
# rows. A+0 count, +8 intervention-design flag, +10000 baseline/treatment.
label sk_effect
load64 r0 8800000000000000008
cmp r0 1
jne se_unknown
set r8 0
set r9 0
label se_next
load64 r0 8800000000000000000
cmp r8 r0
jge se_done
mov r1 r8
mul r1 16
add r1 8800000000000010000
load64 r2 $r1
add r1 8
load64 r3 $r1
sub r3 r2
add r9 r3
add r8 1
jmp se_next
label se_done
itof f0 r9
itof f1 r8
fdiv f0 f1
set r0 1
print r0
femit mean_effect f0
ret
label se_unknown
set r0 0
print r0
ret

# Rigid 2D rotation by k quarter turns plus translation, exact integers.
# A+0 k, +8 x, +16 y, +24 tx, +32 ty.
label sk_spatial
load64 r8 8800000000000000000
load64 r1 8800000000000000008
load64 r2 8800000000000000016
label ss_rotate
cmp r8 0
je ss_translate
mov r3 r1
mov r1 r2
mul r1 -1
mov r2 r3
sub r8 1
jmp ss_rotate
label ss_translate
load64 r3 8800000000000000024
add r1 r3
load64 r3 8800000000000000032
add r2 r3
print r1
print r2
ret

# Weighted directed shortest path with optional excluded edge.
# Positive weights, bounded graph. Bellman-Ford; predecessor path readout.
# A+0 nodes,+8 edges,+16 start,+24 goal,+32 banned edge index (-1 none)
# +10000 edge rows (u,v,cost); +2000 distances, +3000 predecessors.
label sk_plan
set r8 0
label sp_init
load64 r0 8800000000000000000
cmp r8 r0
jge sp_start
mov r1 r8
mul r1 8
mov r2 r1
add r1 8800000000000002000
add r2 8800000000000003000
store64 $r1 1000000000
store64 $r2 -1
add r8 1
jmp sp_init
label sp_start
load64 r0 8800000000000000016
mul r0 8
add r0 8800000000000002000
store64 $r0 0
set r10 1
label sp_pass
load64 r0 8800000000000000000
cmp r10 r0
jge sp_result
set r9 0
set r11 0
label sp_edge
load64 r0 8800000000000000008
cmp r9 r0
jge sp_end_pass
load64 r0 8800000000000000032
cmp r9 r0
je sp_next
mov r1 r9
mul r1 24
add r1 8800000000000010000
load64 r2 $r1
add r1 8
load64 r3 $r1
add r1 8
load64 r4 $r1
mov r5 r2
mul r5 8
add r5 8800000000000002000
load64 r6 $r5
cmp r6 1000000000
je sp_next
add r6 r4
mov r5 r3
mul r5 8
add r5 8800000000000002000
load64 r7 $r5
cmp r6 r7
jge sp_next
store64 $r5 r6
mov r5 r3
mul r5 8
add r5 8800000000000003000
store64 $r5 r2
set r11 1
label sp_next
add r9 1
jmp sp_edge
label sp_end_pass
cmp r11 0
je sp_result
add r10 1
jmp sp_pass
label sp_result
load64 r8 8800000000000000024
mov r0 r8
mul r0 8
add r0 8800000000000002000
load64 r1 $r0
cmp r1 1000000000
jne sp_path
set r1 -1
print r1
ret
label sp_path
print r1
set r9 0
label sp_previous
print r8
load64 r0 8800000000000000016
cmp r8 r0
je sp_finish
mov r0 r8
mul r0 8
add r0 8800000000000003000
load64 r8 $r0
cmp r8 0
jlt sk_invalid
add r9 1
load64 r0 8800000000000000000
cmp r9 r0
jge sk_invalid
jmp sp_previous
label sp_finish
ret

# Systemic simulation: synchronous x(t+1)=M*x(t)+b. 1..4 variables.
# A+0 n,+8 steps; +10000 matrix row-major, +11000 b, +12000 state,
# +13000 next. Simultaneous updates; never overwrite a live old variable.
label sk_simulate
set r8 0
load64 r9 8800000000000000000
label sy_step
load64 r0 8800000000000000008
cmp r8 r0
jge sy_result
set r10 0
label sy_row
cmp r10 r9
jge sy_publish
mov r0 r10
mul r0 8
add r0 8800000000000011000
load64 r11 $r0
set r12 0
label sy_col
cmp r12 r9
jge sy_store
mov r0 r10
mul r0 r9
add r0 r12
mul r0 8
add r0 8800000000000010000
load64 r1 $r0
mov r0 r12
mul r0 8
add r0 8800000000000012000
load64 r2 $r0
mul r1 r2
add r11 r1
add r12 1
jmp sy_col
label sy_store
mov r0 r10
mul r0 8
add r0 8800000000000013000
store64 $r0 r11
add r10 1
jmp sy_row
label sy_publish
set r10 0
label sy_copy
cmp r10 r9
jge sy_advance
mov r0 r10
mul r0 8
mov r1 r0
add r0 8800000000000013000
add r1 8800000000000012000
load64 r2 $r0
store64 $r1 r2
add r10 1
jmp sy_copy
label sy_advance
add r8 1
jmp sy_step
label sy_result
set r10 0
label sy_print
cmp r10 r9
jge sy_done
mov r0 r10
mul r0 8
add r0 8800000000000012000
load64 r1 $r0
print r1
add r10 1
jmp sy_print
label sy_done
ret

# Attention/decision: optimal binary allocation under a finite budget.
# Score = relevance*reliability. Exact 0/1 knapsack, deterministic ties.
# A+0 items (<=16),+8 budget (<=64), +10000 rows cost,relevance,reliability.
# DP scores +2000, masks +3000. Descending capacity prevents duplicate use.
label sk_attention
set r8 0
load64 r9 8800000000000000008
label sa_init
cmp r8 r9
jgt sa_start
mov r0 r8
mul r0 8
mov r1 r0
add r0 8800000000000002000
add r1 8800000000000003000
store64 $r0 0
store64 $r1 0
add r8 1
jmp sa_init
label sa_start
set r10 0
set r14 1
label sa_item
load64 r0 8800000000000000000
cmp r10 r0
jge sa_done
mov r0 r10
mul r0 24
add r0 8800000000000010000
load64 r11 $r0
add r0 8
load64 r12 $r0
add r0 8
load64 r13 $r0
mul r12 r13
mov r8 r9
label sa_capacity
cmp r8 r11
jlt sa_next
mov r0 r8
sub r0 r11
mul r0 8
mov r1 r0
add r0 8800000000000002000
add r1 8800000000000003000
load64 r2 $r0
load64 r3 $r1
add r2 r12
mov r0 r8
mul r0 8
mov r1 r0
add r0 8800000000000002000
add r1 8800000000000003000
load64 r4 $r0
cmp r2 r4
jle sa_dec
store64 $r0 r2
add r3 r14
store64 $r1 r3
label sa_dec
sub r8 1
jmp sa_capacity
label sa_next
add r10 1
mul r14 2
jmp sa_item
label sa_done
mov r0 r9
mul r0 8
mov r1 r0
add r0 8800000000000002000
add r1 8800000000000003000
load64 r2 $r0
load64 r3 $r1
print r2
print r3
ret

# Structured visual perception: binary 8x8 input -> measured geometry.
# Output count, minX,minY,maxX,maxY, class 0 empty / 1 filled box / 2 other.
label sk_perception
set r8 0
set r9 0
set r10 8
set r11 8
set r12 -1
set r13 -1
label sv_pixel
cmp r8 64
jge sv_class
mov r0 r8
mul r0 8
add r0 8800000000000010000
load64 r1 $r0
cmp r1 0
je sv_next
add r9 1
mov r2 r8
mod r2 8
mov r3 r8
div r3 8
cmp r2 r10
jge sv_min_y
mov r10 r2
label sv_min_y
cmp r3 r11
jge sv_max_x
mov r11 r3
label sv_max_x
cmp r2 r12
jle sv_max_y
mov r12 r2
label sv_max_y
cmp r3 r13
jle sv_next
mov r13 r3
label sv_next
add r8 1
jmp sv_pixel
label sv_class
set r14 0
cmp r9 0
je sv_empty
mov r0 r12
sub r0 r10
add r0 1
mov r1 r13
sub r1 r11
add r1 1
mul r0 r1
set r14 2
cmp r0 r9
jne sv_result
set r14 1
jmp sv_result
label sv_empty
set r10 -1
set r11 -1
label sv_result
print r9
print r10
print r11
print r12
print r13
print r14
ret
label sk_invalid
set r0 0
div r0 0
ret
