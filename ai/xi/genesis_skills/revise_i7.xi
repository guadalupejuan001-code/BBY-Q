# I.7. Each row is [prediction-column address, observation, x0..x3].
# First M rows have observed y. The rest have a zero placeholder, never a label.
# +0 M, +8 N, +16 K, +24 widest remaining split, +32 preferred axis,
# +40 lower and +48 upper endpoint of possible thresholds.
# +1000 parent column indices, +50000 packed rows (48 bytes).
# A candidate adds one nonzero signed residual inside an inclusive interval.
# A residual that is neither zero nor the common offset rules out that parent.
label revision_fit
load64 r15 8930000000000000000
load64 r14 8930000000000000016
set r13 0
label revision_parent
mov r0 r13
mul r0 8
add r0 8930000000000001000
load64 r12 $r0
mov r11 r12
mul r11 8
set r10 0
set r9 0
set r8 0
set r7 8930000000000050000
label revision_difference
load64 r0 $r7
add r0 r11
load64 r1 $r0
mov r0 r7
add r0 8
load64 r2 $r0
sub r2 r1
cmp r2 0
je revision_stored
cmp r10 0
je revision_first
cmp r10 r2
jne revision_advance
jmp revision_match
label revision_first
mov r10 r2
label revision_match
add r9 1
label revision_stored
mov r0 r8
mul r0 8
add r0 8930000000000070000
store64 $r0 r2
add r7 48
add r8 1
cmp r8 r15
jlt revision_difference
cmp r9 0
je revision_pending
cmp r9 r15
je revision_pending
set r8 0
label revision_axis
set r6 33
set r5 -33
set r7 0
mov r4 r8
mul r4 8
add r4 8930000000000050016
label revision_hull
mov r0 r7
mul r0 8
add r0 8930000000000070000
load64 r1 $r0
cmp r1 0
je revision_hull_next
load64 r1 $r4
cmp r1 r6
jge revision_max
mov r6 r1
label revision_max
cmp r1 r5
jle revision_hull_next
mov r5 r1
label revision_hull_next
add r4 48
add r7 1
cmp r7 r15
jlt revision_hull
# The closest unaffected values give hard outer bounds.
set r3 -32
set r2 32
set r7 0
mov r4 r8
mul r4 8
add r4 8930000000000050016
label revision_edges
mov r0 r7
mul r0 8
add r0 8930000000000070000
load64 r1 $r0
cmp r1 0
jne revision_edge_next
load64 r1 $r4
cmp r1 r6
jlt revision_left
cmp r1 r5
jle revision_axis_next
sub r1 1
cmp r1 r2
jge revision_edge_next
mov r2 r1
jmp revision_edge_next
label revision_left
add r1 1
cmp r1 r3
jle revision_edge_next
mov r3 r1
label revision_edge_next
add r4 48
add r7 1
cmp r7 r15
jlt revision_edges
print r12
print r8
print r10
print r9
print r3
print r6
print r5
print r2
label revision_axis_next
add r8 1
cmp r8 4
jlt revision_axis
jmp revision_advance
label revision_pending
# Do not confuse a lack of contrasts with evidence for a new law.
print r12
set r0 -1
print r0
print r10
print r9
print r0
print r0
print r0
print r0
label revision_advance
add r13 1
cmp r13 r14
jlt revision_parent
ret

# Search unlabeled values. A probe between competing thresholds splits the
# hypothesis set. Maximize the smaller side. Without such a probe, prefer
# underrepresented coordinates by summed distances to nearest observations.
label revision_choose
load64 r15 8930000000000000000
load64 r14 8930000000000000008
load64 r13 8930000000000000032
mov r12 r15
set r11 -1
set r10 -1
label revision_option
mov r9 r12
mul r9 48
add r9 8930000000000050016
set r8 0
set r7 0
label revision_coord
mov r6 r8
mul r6 8
mov r0 r9
add r0 r6
load64 r5 $r0
add r6 8930000000000050016
set r4 65
set r3 0
label revision_nearest
load64 r2 $r6
sub r2 r5
cmp r2 0
jge revision_abs
mul r2 -1
label revision_abs
cmp r2 r4
jge revision_more
mov r4 r2
label revision_more
add r6 48
add r3 1
cmp r3 r15
jlt revision_nearest
add r7 r4
cmp r8 r13
jne revision_next_coord
load64 r2 8930000000000000040
load64 r1 8930000000000000048
sub r1 r5
sub r5 r2
cmp r5 r1
jle revision_balance
mov r5 r1
label revision_balance
cmp r5 0
jle revision_next_coord
mul r5 512
add r7 r5
label revision_next_coord
add r8 1
cmp r8 4
jlt revision_coord
cmp r7 r10
jle revision_more_options
mov r10 r7
mov r11 r12
label revision_more_options
add r12 1
cmp r12 r14
jlt revision_option
print r11
print r10
ret
