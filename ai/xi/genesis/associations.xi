# Genesis A1: supervised lexical association, native XI only.
# Native state: class-token document frequencies, capped 32 classes, 4096 IDs.
# Host supplies distinct token IDs (lexical transport), class 1..32 for learn.
# Query: class 0; print predicted class, best score, runner-up. No weight writes.
# All addresses local to an isolated RVPC2 bank in the personal database.
# M=8400000000000000000, input count M+0, label M+8, class count M+16.
# Input IDs M+128; table M+65536, stride 32776, count per word.
label a1_validate
load64 r0 8400000000000000000
cmp r0 1
jlt a1_invalid
cmp r0 64
jgt a1_invalid
load64 r1 8400000000000000016
cmp r1 1
jlt a1_invalid
cmp r1 32
jgt a1_invalid
set r2 0
label a1_valid_next
cmp r2 r0
jge a1_valid_done
mov r3 r2
mul r3 8
add r3 8400000000000000128
load64 r4 $r3
cmp r4 1
jlt a1_invalid
cmp r4 4096
jgt a1_invalid
# Reject duplicate IDs so repeated words cannot inflate evidence.
set r5 0
label a1_check_duplicate
cmp r5 r2
jge a1_unique
mov r6 r5
mul r6 8
add r6 8400000000000000128
load64 r6 $r6
cmp r6 r4
je a1_invalid
add r5 1
jmp a1_check_duplicate
label a1_unique
add r2 1
jmp a1_valid_next
label a1_valid_done
ret
label a1_invalid
set r0 0
div r0 0
ret
label a1_learn
call a1_validate
load64 r1 8400000000000000008
cmp r1 1
jlt a1_invalid
load64 r2 8400000000000000016
cmp r1 r2
jgt a1_invalid
mul r1 32776
add r1 8400000000000065536
set r2 0
label a1_learn_next
cmp r2 r0
jge a1_learn_done
mov r3 r2
mul r3 8
add r3 8400000000000000128
load64 r4 $r3
mul r4 8
add r4 r1
load64 r5 $r4
cmp r5 65535
jge a1_learn_skip
add r5 1
store64 $r4 r5
label a1_learn_skip
add r2 1
jmp a1_learn_next
label a1_learn_done
load64 r0 8400000000000000024
add r0 1
store64 8400000000000000024 r0
print r0
ret
label a1_predict
call a1_validate
# Each word votes only if observed in >=2 distinct approved examples of
# exactly one class. Shared words and unseen words do not vote.
set r8 0
set r9 0
set r10 0
set r11 1
label a1_score_class
load64 r0 8400000000000000016
cmp r11 r0
jgt a1_rank_done
set r12 0
set r13 0
label a1_score_word
load64 r0 8400000000000000000
cmp r13 r0
jge a1_rank_class
mov r1 r13
mul r1 8
add r1 8400000000000000128
load64 r2 $r1
mul r2 8
mov r3 r11
mul r3 32776
add r3 8400000000000065536
add r3 r2
load64 r4 $r3
cmp r4 2
jlt a1_next_word
set r5 1
label a1_other_class
load64 r0 8400000000000000016
cmp r5 r0
jgt a1_vote
cmp r5 r11
je a1_other_next
mov r6 r5
mul r6 32776
add r6 8400000000000065536
add r6 r2
load64 r7 $r6
cmp r7 2
jge a1_next_word
label a1_other_next
add r5 1
jmp a1_other_class
label a1_vote
add r12 1
label a1_next_word
add r13 1
jmp a1_score_word
label a1_rank_class
cmp r12 r9
jle a1_rank_second
mov r10 r9
mov r9 r12
mov r8 r11
jmp a1_rank_next
label a1_rank_second
cmp r12 r10
jle a1_rank_next
mov r10 r12
label a1_rank_next
add r11 1
jmp a1_score_class
label a1_rank_done
# At least two independent cues; refuse ties or any competing intent.
cmp r9 2
jlt a1_abstain
cmp r10 0
jne a1_abstain
jmp a1_report
label a1_abstain
set r8 0
label a1_report
print r8
print r9
print r10
ret
