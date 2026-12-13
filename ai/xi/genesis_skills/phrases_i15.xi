# Learned output programs are lists of five integers per instruction.
# The first word in each input row is an entry address in a frozen RVPC2 bank.
# Each output has a tag (literal, span, inflection or integer) and one operand.
label phrases_run
load64 r15 8918000000000000000
set r14 8918000000000100000
label phrases_case
load64 r13 $r14
add r14 8
load64 r12 $r13
add r13 8
label phrases_op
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
cmp r0 1
jle phrases_emit
cmp r0 3
je phrases_emit
mov r5 r1
mul r5 8
add r5 r14
load64 r6 $r5
cmp r0 2
je phrases_lookup
mov r5 r2
mul r5 8
add r5 r14
load64 r7 $r5
cmp r0 4
je phrases_sum
cmp r0 5
je phrases_difference
cmp r0 6
je phrases_product
cmp r0 7
je phrases_compare
cmp r0 8
je phrases_distance
# Text equality selects one of two learned tokens.
mov r1 r3
cmp r6 r7
jne phrases_literal
mov r1 r4
jmp phrases_literal
label phrases_lookup
# r2 = table address, r3 = entry count. Unknown vocabulary asks for help.
load64 r8 $r2
add r2 8
load64 r1 $r2
add r2 8
cmp r8 r6
je phrases_literal
sub r3 1
cmp r3 0
jne phrases_lookup
set r1 -1
jmp phrases_literal
label phrases_compare
mov r1 r3
cmp r6 r7
jlt phrases_literal
mov r1 r4
cmp r6 r7
je phrases_literal
add r1 1
jmp phrases_literal
label phrases_distance
cmp r6 r7
jge phrases_difference
sub r7 r6
mov r6 r7
jmp phrases_numeric
label phrases_sum
add r6 r7
jmp phrases_numeric
label phrases_difference
sub r6 r7
jmp phrases_numeric
label phrases_product
mul r6 r7
label phrases_numeric
set r0 4
mov r1 r6
jmp phrases_emit
label phrases_literal
set r0 0
label phrases_emit
print r0
print r1
sub r12 1
cmp r12 0
jne phrases_op
add r14 80
sub r15 1
cmp r15 0
jne phrases_case
ret
