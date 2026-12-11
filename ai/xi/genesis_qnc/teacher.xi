# QNC seed teacher: only this module can read the unknown seed.
# Query access is an experimental contract, not a security boundary.
# Input width at A, coherent count A+8, classical count A+16.
# Sparse classical query length A+24, indices at A+12288.
# Secret seed packed at A+4096. r0 index -> r1 bit; clobber r2,r3.
label teacher_bit
mov r2 r0
div r2 8
add r2 8500000000000004096
load8 r1 $r2
mov r3 r0
mod r3 8
label tb_shift
cmp r3 0
je tb_done
div r1 2
sub r3 1
jmp tb_shift
label tb_done
mod r1 2
ret

# Coherent phase oracle U_s: |x> -> (-1)^(s dot x)|x>.
# Every physical/simulated gate is executed; one logical oracle invocation.
label teacher_phase
load64 r0 8500000000000000008
add r0 1
store64 8500000000000000008 r0
set r4 0
label tp_next
load64 r0 8500000000000000000
cmp r4 r0
jge tp_done
mov r0 r4
call teacher_bit
cmp r1 0
je tp_skip
z $r4
label tp_skip
add r4 1
jmp tp_next
label tp_done
ret

# Classical value oracle: arbitrary sparse binary input, returns ONE bit.
# Basis queries have O(1) work and are the optimal exact classical strategy.
label teacher_value
load64 r0 8500000000000000016
add r0 1
store64 8500000000000000016 r0
set r4 0
set r5 0
label tv_next
load64 r0 8500000000000000024
cmp r4 r0
jge tv_done
mov r0 r4
mul r0 8
add r0 8500000000000012288
load64 r0 $r0
call teacher_bit
add r5 r1
mod r5 2
add r4 1
jmp tv_next
label tv_done
mov r1 r5
ret
