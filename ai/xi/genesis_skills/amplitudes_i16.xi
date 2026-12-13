# I.16. One quadratic learner for every numerical observable.
# Each training row has [kind, f(anchor), f(i), f(j), f(i+j)].
# For kind 1 and 2, i == j. Emit twice the fitted coefficient so
# that a non-integral answer is rejected before publication.
label amp_fit
load64 r15 8919000000000000000
set r14 8919000000000100000
label amp_next
load64 r0 $r14
add r14 8
load64 r1 $r14
add r14 8
load64 r2 $r14
add r14 8
load64 r3 $r14
add r14 8
load64 r4 $r14
add r14 8
cmp r0 0
je amp_constant
cmp r0 1
je amp_linear
sub r4 r2
sub r4 r3
add r4 r1
cmp r0 2
je amp_out
mul r4 2
jmp amp_out
label amp_constant
mov r4 r1
mul r4 2
jmp amp_out
label amp_linear
mul r1 3
mul r2 4
sub r2 r1
sub r2 r4
mov r4 r2
label amp_out
print r4
sub r15 1
cmp r15 0
jgt amp_next
ret

# The restored bank holds a center and one sparse block per output.
# No training labels are present. Coordinate zero is the constant 1.
label amp_run
load64 r15 8919000000000000000
set r14 8919000000000100000
store64 8919000000000200000 1
label amp_sample
set r13 8919000000000001024
load64 r12 $r13
add r13 8
load64 r11 $r13
add r13 8
set r10 8919000000000200008
label amp_center
load64 r0 $r14
add r14 8
load64 r1 $r13
add r13 8
sub r0 r1
store64 $r10 r0
add r10 8
sub r12 1
cmp r12 0
jgt amp_center
label amp_column
load64 r9 $r13
add r13 8
set r8 0
cmp r9 0
je amp_emit
label amp_term
load64 r0 $r13
add r13 8
load64 r1 $r13
add r13 8
load64 r2 $r13
add r13 8
load64 r3 $r0
load64 r4 $r1
mul r3 r4
mul r3 r2
add r8 r3
sub r9 1
cmp r9 0
jgt amp_term
label amp_emit
print r8
sub r11 1
cmp r11 0
jgt amp_column
sub r15 1
cmp r15 0
jgt amp_sample
ret
