# Native shortest plans for learned deterministic transitions.
# r15 = cases, r14 = request, r13 = actions, r12/r11 = FIFO head/tail,
# r10/r9 = best objective/state. Only the learned successors are persistent.
# Queue entries are unique while pending. Composite cost = 256*cost + steps.
label plans_run
load64 r15 8917000000000000008
load64 r13 8917000000000000000
set r14 8917000000000040000
label plans_case
set r0 8917000000000080000
label plans_init
store64 $r0 1000000000000
add r0 8
store64 $r0 0
add r0 24
cmp r0 8917000000000088192
jlt plans_init
set r10 1000000000000
set r9 -1
set r12 0
set r11 8
load64 r0 $r14
store64 8917000000000100000 r0
mul r0 32
add r0 8917000000000080000
store64 $r0 0
label plans_pop
cmp r12 r11
jge plans_result
mov r0 r12
mod r0 2048
add r0 8917000000000100000
load64 r8 $r0
add r12 8
mov r0 r8
mul r0 32
add r0 8917000000000080000
load64 r7 $r0
add r0 8
store64 $r0 0
cmp r7 r10
jge plans_pop
# Check the two halves of the goal, including facts that must be false.
mov r0 r8
mod r0 16
mul r0 8
add r0 r14
add r0 8
load64 r1 $r0
cmp r1 0
je plans_expand
mov r0 r8
div r0 16
mul r0 8
add r0 r14
add r0 136
load64 r1 $r0
cmp r1 0
je plans_expand
mov r10 r7
mov r9 r8
jmp plans_pop
label plans_expand
mov r6 r8
mul r6 r13
mul r6 8
add r6 8917000000000001000
set r5 0
label plans_edge
load64 r4 $r6
cmp r4 0
jlt plans_next
cmp r4 r8
je plans_next
mov r0 r5
mul r0 8
add r0 r14
add r0 264
load64 r3 $r0
cmp r3 0
je plans_next
mul r3 256
add r3 1
add r3 r7
cmp r3 r10
jge plans_next
mov r2 r4
mul r2 32
add r2 8917000000000080000
load64 r1 $r2
cmp r3 r1
jge plans_next
store64 $r2 r3
add r2 8
load64 r1 $r2
store64 $r2 1
add r2 8
store64 $r2 r8
add r2 8
store64 $r2 r5
cmp r1 1
je plans_next
mov r0 r11
mod r0 2048
add r0 8917000000000100000
store64 $r0 r4
add r11 8
label plans_next
add r6 8
add r5 1
cmp r5 r13
jlt plans_edge
jmp plans_pop
label plans_result
print r9
cmp r9 0
jlt plans_advance
print r10
label plans_back
mov r2 r9
mul r2 32
add r2 8917000000000080000
load64 r0 $r2
cmp r0 0
je plans_advance
add r2 16
load64 r9 $r2
add r2 8
load64 r1 $r2
print r1
print r9
jmp plans_back
label plans_advance
mov r0 r13
mul r0 8
add r14 r0
add r14 264
sub r15 1
cmp r15 0
jgt plans_case
ret
