# Learned left path, right path and set operator in five RVPC2 slots.
# r13 is vector size in bytes. r14 points to the output of the current path.
# The start node has offset zero. Exclude it only AFTER composing the paths.
label links_run
load64 r13 8915000000000000064
set r15 8915000000000000000
set r14 8915000000000010000
call links_path
load64 r12 8915000000000000032
cmp r12 0
je links_result
set r15 8915000000000000016
set r14 8915000000000020000
call links_path
load64 r12 8915000000000000032
label links_result
set r0 8
label links_combine
cmp r0 r13
jge links_done
mov r1 r0
add r1 8915000000000010000
load64 r2 $r1
cmp r12 0
je links_print
add r1 10000
load64 r3 $r1
cmp r12 1
je links_union
cmp r12 2
je links_and
cmp r12 3
je links_minus
cmp r2 r3
je links_zero
jmp links_one
label links_union
cmp r3 1
je links_one
jmp links_print
label links_and
cmp r3 0
je links_zero
jmp links_print
label links_minus
cmp r3 1
je links_zero
jmp links_print
label links_one
set r2 1
jmp links_print
label links_zero
set r2 0
label links_print
print r2
add r0 8
jmp links_combine
label links_done
ret

# Begin each path at the anchor, independent of the previous call.
label links_path
set r0 0
label links_clear
mov r1 r14
add r1 r0
store64 $r1 0
add r0 8
cmp r0 r13
jlt links_clear
store64 $r14 1
load64 r12 $r15
call links_step
add r15 8
load64 r12 $r15
cmp r12 0
je links_return
call links_step
label links_return
ret

# 1..4 one hop, 5..8 positive closure, 9..12 reflexive closure.
# The source is immutable during the first scan. Later passes only add nodes.
label links_step
set r10 8915000000000030000
set r0 0
label links_copy
mov r1 r14
add r1 r0
load64 r2 $r1
mov r3 r10
add r3 r0
store64 $r3 r2
cmp r12 9
jge links_keep
store64 $r1 0
label links_keep
add r0 8
cmp r0 r13
jlt links_copy
set r11 0
cmp r12 5
jlt links_select
set r11 1
sub r12 4
cmp r12 5
jlt links_select
sub r12 4
label links_select
set r8 8915000000000100000
cmp r12 2
jle links_scan
add r8 20000
sub r12 2
label links_scan
set r9 0
mov r0 r8
load64 r1 $r0
add r0 8
label links_edge
cmp r1 0
je links_pass
load64 r2 $r0
add r0 8
load64 r3 $r0
add r0 8
cmp r12 1
je links_forward
mov r4 r2
mov r2 r3
mov r3 r4
label links_forward
add r2 r10
load64 r4 $r2
cmp r4 0
je links_next
add r3 r14
load64 r4 $r3
cmp r4 1
je links_next
store64 $r3 1
set r9 1
label links_next
sub r1 1
jmp links_edge
label links_pass
cmp r11 0
je links_trace
cmp r9 0
je links_trace
mov r10 r14
jmp links_scan
label links_trace
load64 r0 8915000000000000072
cmp r0 0
je links_end
set r0 0
label links_trace_item
mov r1 r14
add r1 r0
load64 r2 $r1
print r2
add r0 8
cmp r0 r13
jlt links_trace_item
label links_end
ret
