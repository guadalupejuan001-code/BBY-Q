# I.18. The host groups the demonstrations by each admissible predicate.
# Each row has (left, right, sum of squared left class counts, sum on right).
# Maximize Gini purity as an exact rational. Earlier tests break exact ties.
label evidence_fit
load64 r15 8930000000000000000
set r14 8930000000000100000
set r13 0
set r12 -1
set r11 1
set r10 -1
label evidence_candidate
load64 r0 $r14
add r14 8
load64 r1 $r14
add r14 8
load64 r2 $r14
add r14 8
load64 r3 $r14
add r14 8
mul r2 r1
mul r3 r0
add r2 r3
mul r0 r1
mov r4 r2
mul r4 r11
mov r5 r12
mul r5 r0
cmp r4 r5
jle evidence_next
mov r12 r2
mov r11 r0
mov r10 r13
label evidence_next
add r13 1
sub r15 1
cmp r15 0
jne evidence_candidate
print r10
ret

# The frozen state holds root-to-leaf clauses. Raw columns are 8-byte words.
# A clause survives a missing field unless a known predicate excludes it.
# Each bit in the output identifies one reachable leaf, including conflicts.
label evidence_run
load64 r15 8930000000000000000
set r14 8930000000000100000
label evidence_row
load64 r13 8930000000000001024
set r12 8930000000000001032
set r11 0
set r10 1
label evidence_clause
load64 r9 $r12
add r12 8
mov r8 r10
label evidence_term
load64 r0 $r12
add r12 8
load64 r1 $r12
add r12 8
load64 r2 $r12
add r12 8
load64 r3 $r12
add r12 8
load64 r4 $r12
add r12 8
load64 r5 $r12
add r12 8
cmp r8 0
je evidence_continue
add r1 r14
add r2 r14
add r3 r14
add r4 r14
load64 r1 $r1
load64 r2 $r2
load64 r3 $r3
load64 r4 $r4
cmp r1 -2000000000
je evidence_continue
cmp r2 -2000000000
je evidence_continue
cmp r3 -2000000000
je evidence_continue
cmp r4 -2000000000
je evidence_continue
cmp r0 0
je evidence_flag
cmp r0 1
je evidence_equal
cmp r0 2
je evidence_less
cmp r0 6
je evidence_deviation
add r1 r2
mov r2 r3
cmp r0 3
je evidence_equal
cmp r0 4
je evidence_less
cmp r0 5
je evidence_greater
add r2 r4
cmp r0 7
je evidence_equal
jmp evidence_less
label evidence_deviation
sub r1 r2
cmp r1 0
jge evidence_absolute
mul r1 -1
label evidence_absolute
mov r2 r3
label evidence_greater
cmp r1 r2
jgt evidence_yes
jmp evidence_no
label evidence_equal
cmp r1 r2
je evidence_yes
jmp evidence_no
label evidence_less
cmp r1 r2
jlt evidence_yes
jmp evidence_no
label evidence_flag
cmp r1 1
je evidence_yes
label evidence_no
cmp r5 0
je evidence_continue
jmp evidence_exclude
label evidence_yes
cmp r5 1
je evidence_continue
label evidence_exclude
set r8 0
label evidence_continue
sub r9 1
cmp r9 0
jne evidence_term
add r11 r8
mul r10 2
sub r13 1
cmp r13 0
jne evidence_clause
print r11
add r14 64
sub r15 1
cmp r15 0
jne evidence_row
ret
