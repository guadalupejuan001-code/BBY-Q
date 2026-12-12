# Learned Mealy machine. The persisted bank holds width and row-major
# (destination, emission) pairs. No domain vocabulary or rules here.
# Negative input denotes the boundary between independent test sequences.
label flow_run
load64 r1 8913000000000000000
load64 r2 8913000000000000008
set r3 8913000000000100000
set r4 0
label flow_next
load64 r5 $r3
cmp r5 -1
je flow_reset
mov r6 r4
mul r6 r1
add r6 r5
mul r6 16
add r6 8913000000000000104
load64 r4 $r6
add r6 8
load64 r7 $r6
print r7
jmp flow_count
label flow_reset
set r4 0
label flow_count
add r3 8
sub r2 1
cmp r2 0
jgt flow_next
ret
