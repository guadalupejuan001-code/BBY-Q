# One persisted descriptor, inferred from labelled series.
# [partition, map, left, right, scan, readout, feature, reverse]
# Row: three features, zero, group number, new group, new series.
# A new series resets even when a frame contains multiple series.
# Group slots survive frame boundaries and are initialized before each read.
label series_run
load64 r8 8914000000000000064
set r9 8914000000000100000
label series_next
load64 r0 8914000000000000008
load64 r4 8914000000000000016
mul r4 8
add r4 r9
load64 r1 $r4
load64 r4 8914000000000000024
mul r4 8
add r4 r9
load64 r2 $r4
mov r3 r1
cmp r0 0
je series_group
call i2_op
label series_group
load64 r0 8914000000000000000
mov r4 r9
add r4 32
load64 r6 $r4
add r4 8
cmp r0 0
jne series_flags
set r6 0
add r4 8
label series_flags
load64 r7 $r4
mul r6 16
add r6 8914000000000200000
load64 r0 8914000000000000032
cmp r0 5
je series_streak
cmp r7 0
je series_old
store64 $r6 r3
cmp r0 6
jne series_read
add r6 8
store64 $r6 r3
set r3 0
jmp series_read
label series_old
load64 r1 $r6
cmp r0 0
je series_plus
cmp r0 1
je series_low
cmp r0 2
je series_high
cmp r0 3
je series_initial
cmp r0 4
je series_prev
# range, pair of minimum and maximum
cmp r1 r3
jle series_range_high
mov r1 r3
store64 $r6 r1
label series_range_high
add r6 8
load64 r2 $r6
cmp r2 r3
jge series_range_out
mov r2 r3
store64 $r6 r2
label series_range_out
mov r3 r2
sub r3 r1
jmp series_read
label series_streak
cmp r3 0
je series_write
set r3 1
cmp r7 0
jne series_write
load64 r1 $r6
add r3 r1
jmp series_write
label series_plus
add r3 r1
jmp series_write
label series_low
cmp r3 r1
jlt series_write
jmp series_initial
label series_high
cmp r3 r1
jgt series_write
jmp series_initial
label series_prev
store64 $r6 r3
label series_initial
mov r3 r1
jmp series_read
label series_write
store64 $r6 r3
label series_read
load64 r0 8914000000000000040
cmp r0 0
je series_emit
load64 r4 8914000000000000048
mul r4 8
add r4 r9
load64 r1 $r4
mov r2 r3
load64 r4 8914000000000000056
cmp r4 0
jne series_op
mov r2 r1
mov r1 r3
label series_op
call i2_op
label series_emit
print r3
add r9 56
sub r8 1
cmp r8 0
jgt series_next
ret
