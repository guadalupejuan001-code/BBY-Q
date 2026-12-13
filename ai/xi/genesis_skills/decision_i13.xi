# One ranking operator. The nine learned integers live in RVPC2.
# cmp, gate indices x/y, I.2 op, score indices a/b, order, tie index/order.
# Tables are framed by count. Reinitialize the optimum on every boundary.
# Emit admissibility, raw score, raw tie field and exact optima for each row.
label decision_run
load64 r8 8916000000000000080
set r9 8916000000000100000
label decision_table
load64 r10 $r9
mov r7 r10
add r9 8
set r11 8916000000000400000
set r12 0
label decision_row
load64 r0 8916000000000000000
set r15 1
cmp r0 0
je decision_score
load64 r4 8916000000000000008
mul r4 8
add r4 r9
load64 r1 $r4
load64 r4 8916000000000000016
mul r4 8
add r4 r9
load64 r2 $r4
cmp r0 1
je decision_le
cmp r0 2
je decision_lt
cmp r0 3
je decision_eq
cmp r1 r2
jne decision_score
jmp decision_reject
label decision_le
cmp r1 r2
jle decision_score
jmp decision_reject
label decision_lt
cmp r1 r2
jlt decision_score
jmp decision_reject
label decision_eq
cmp r1 r2
je decision_score
label decision_reject
set r15 0
label decision_score
load64 r4 8916000000000000032
mul r4 8
add r4 r9
load64 r1 $r4
load64 r4 8916000000000000040
mul r4 8
add r4 r9
load64 r2 $r4
load64 r0 8916000000000000024
mov r3 r1
cmp r0 0
je decision_value
call i2_op
label decision_value
load64 r4 8916000000000000056
mul r4 8
add r4 r9
load64 r5 $r4
print r15
print r3
print r5
load64 r4 8916000000000000048
mul r3 r4
load64 r4 8916000000000000064
mul r5 r4
store64 $r11 r15
add r11 8
store64 $r11 r3
add r11 8
store64 $r11 r5
add r11 8
cmp r15 0
je decision_next
cmp r12 0
je decision_better
cmp r3 r13
jgt decision_better
jlt decision_next
cmp r5 r14
jle decision_next
label decision_better
set r12 1
mov r13 r3
mov r14 r5
label decision_next
add r9 40
sub r10 1
cmp r10 0
jgt decision_row
# Preserve ties; a table with no admissible option yields all zeroes.
set r11 8916000000000400000
label decision_winner
load64 r0 $r11
add r11 8
load64 r1 $r11
add r11 8
load64 r2 $r11
add r11 8
set r3 0
cmp r0 0
je decision_emit
cmp r1 r13
jne decision_emit
cmp r2 r14
jne decision_emit
set r3 1
label decision_emit
print r3
sub r7 1
cmp r7 0
jgt decision_winner
sub r8 1
cmp r8 0
jgt decision_table
ret
