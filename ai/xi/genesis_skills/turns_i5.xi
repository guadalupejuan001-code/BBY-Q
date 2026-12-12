# Learn word-to-reference constraints. Each token has a support count and
# five match counts. No token or semantic lookup table is in the program.
# r10 token, r11 demonstrated step. +0..32 positions supplied by context.
label turns_addr
mov r0 r10
mul r0 64
add r0 8990000000000001000
ret

label turns_observe
call turns_addr
load64 r1 $r0
add r1 1
store64 $r0 r1
set r2 0
label turns_check
mov r3 r2
mul r3 8
add r3 8990000000000000000
load64 r4 $r3
add r0 8
cmp r4 r11
jne turns_skip
load64 r5 $r0
add r5 1
store64 $r0 r5
label turns_skip
add r2 1
cmp r2 5
jlt turns_check
ret

# A cue votes only after two observations and exactly one surviving rule.
# All voting words must agree. r12 is the current vote, -1 none, -2 conflict.
label turns_vote
call turns_addr
load64 r1 $r0
cmp r1 2
jlt turns_done
set r2 0
set r6 -1
label turns_test
add r0 8
load64 r3 $r0
cmp r3 r1
jne turns_next
cmp r6 -1
jne turns_done
mov r6 r2
label turns_next
add r2 1
cmp r2 5
jlt turns_test
cmp r6 -1
je turns_done
cmp r12 -1
je turns_take
cmp r12 r6
je turns_done
set r12 -2
ret
label turns_take
mov r12 r6
label turns_done
ret

label turns_resolve
cmp r12 0
jlt turns_unknown
mul r12 8
add r12 8990000000000000000
load64 r0 $r12
print r0
ret
label turns_unknown
set r0 -1
print r0
ret
