# Contextual next-token induction from visible, grounded turns.
# r10..12 discrete features, r13 previous token, r14 training target.
# Per predecessor and cue: conflict word and 16 possible token successors.
# No token IDs, sentences, action meanings or preferred cues in this kernel.
label lm_address
mov r0 r13
mul r0 1024
add r0 8980000000000000000
mov r1 r5
mul r1 256
add r0 r1
mov r1 r10
cmp r5 0
je lm_got
mov r1 r11
cmp r5 1
je lm_got
mov r1 r12
label lm_got
add r1 1
mul r1 8
add r1 r0
ret

label lm_observe
set r5 0
label lm_train
call lm_address
load64 r2 $r1
cmp r2 0
je lm_first
cmp r2 r14
je lm_continue
store64 $r0 1
jmp lm_continue
label lm_first
store64 $r1 r14
label lm_continue
add r5 1
cmp r5 3
jlt lm_train
mov r13 r14
ret

# Combine supported cues, abstaining on disagreement or lack of evidence.
label lm_next
set r15 0
set r5 0
label lm_vote
call lm_address
load64 r2 $r0
cmp r2 1
je lm_skip
load64 r3 $r1
cmp r3 0
je lm_skip
cmp r15 0
je lm_choose
cmp r15 r3
jne lm_ambiguous
label lm_choose
mov r15 r3
label lm_skip
add r5 1
cmp r5 3
jlt lm_vote
ret
label lm_ambiguous
set r15 0
ret

# 1=BOS, 2=EOS, 0=unknown, -1=budget exhausted. Never emit a partial answer.
label lm_generate
set r13 1
label lm_token
call lm_next
print r15
cmp r15 2
jle lm_end
mov r13 r15
sub r9 1
cmp r9 0
jgt lm_token
set r15 -1
print r15
label lm_end
ret
