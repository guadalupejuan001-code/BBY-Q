# Skills I.1 extra native temporal and sequence operations.
# sk_temporal: weighted precedence DAG. Each edge u->v means start(v)
# >= finish(u); per-task durations are nonnegative. Computes earliest
# starts/finishes, refuses cycles. A+0 nodes,+8 edges,+10000 durations,
# +11000 edge pairs, +2000 indegrees,+3000 start,+4000 done.
label sk_temporal
set r8 0
load64 r9 8800000000000000000
label st_init
cmp r8 r9
jge st_indegree
mov r0 r8
mul r0 8
mov r1 r0
mov r2 r0
add r0 8800000000000002000
add r1 8800000000000003000
add r2 8800000000000004000
store64 $r0 0
store64 $r1 0
store64 $r2 0
add r8 1
jmp st_init
label st_indegree
set r8 0
label st_ind_edge
load64 r0 8800000000000000008
cmp r8 r0
jge st_sort
mov r0 r8
mul r0 16
add r0 8800000000000011000
add r0 8
load64 r1 $r0
mul r1 8
add r1 8800000000000002000
load64 r2 $r1
add r2 1
store64 $r1 r2
add r8 1
jmp st_ind_edge
label st_sort
set r10 0
label st_round
cmp r10 r9
jge st_result
set r8 0
label st_find
cmp r8 r9
jge st_cycle
mov r0 r8
mul r0 8
mov r1 r0
add r0 8800000000000004000
add r1 8800000000000002000
load64 r2 $r0
cmp r2 0
jne st_find_next
load64 r2 $r1
cmp r2 0
je st_found
label st_find_next
add r8 1
jmp st_find
label st_found
store64 $r0 1
mov r0 r8
mul r0 8
mov r1 r0
add r0 8800000000000003000
add r1 8800000000000010000
load64 r11 $r0
load64 r2 $r1
add r11 r2
set r12 0
label st_outgoing
load64 r0 8800000000000000008
cmp r12 r0
jge st_advance
mov r0 r12
mul r0 16
add r0 8800000000000011000
load64 r1 $r0
cmp r1 r8
jne st_out_next
add r0 8
load64 r2 $r0
mul r2 8
mov r3 r2
add r2 8800000000000002000
add r3 8800000000000003000
load64 r4 $r2
sub r4 1
store64 $r2 r4
load64 r4 $r3
cmp r11 r4
jle st_out_next
store64 $r3 r11
label st_out_next
add r12 1
jmp st_outgoing
label st_advance
add r10 1
jmp st_round
label st_result
set r0 1
print r0
set r8 0
label st_print
cmp r8 r9
jge st_done
mov r0 r8
mul r0 8
mov r1 r0
add r0 8800000000000003000
add r1 8800000000000010000
load64 r2 $r0
load64 r3 $r1
add r3 r2
print r2
print r3
add r8 1
jmp st_print
label st_done
ret
label st_cycle
set r0 0
print r0
ret

# sk_sequence: infer the smallest degree <=2 whose finite differences
# explain all >=4 observations. Output degree and next value, or -1.
# This is a polynomial-family hypothesis, not certainty about an arbitrary sequence.
# A+0 count; integer values at +10000.
label sk_sequence
load64 r9 8800000000000000000
load64 r10 8800000000000010000
load64 r11 8800000000000010008
sub r11 r10
load64 r12 8800000000000010016
load64 r0 8800000000000010008
sub r12 r0
sub r12 r11
mov r13 r11
set r8 2
label sq_next
cmp r8 r9
jge sq_result
mov r0 r8
mul r0 8
add r0 8800000000000010000
load64 r1 $r0
sub r0 8
load64 r2 $r0
mov r3 r1
sub r3 r2
mov r4 r3
sub r4 r13
cmp r4 r12
jne sq_unknown
mov r13 r3
mov r10 r1
add r8 1
jmp sq_next
label sq_result
set r0 2
cmp r12 0
jne sq_predict
set r0 1
cmp r11 0
jne sq_predict
set r0 0
label sq_predict
add r13 r12
add r10 r13
print r0
print r10
ret
label sq_unknown
set r0 -1
print r0
ret
