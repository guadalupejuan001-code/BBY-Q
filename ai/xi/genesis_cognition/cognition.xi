# Genesis cognitive laboratory C0. Native hypothesis induction, active
# experiment selection, and persistent evidence-based family preference.
# A+0 count observations; +8 count available experiments; +16 hypotheses;
# +24 unresolved families; +32 preferred family; +40 scale; +48 bias;
# +56 score; +64 experiment index (-1 none); +72 predicted value;
# +80 verified feedback family; +88 verdict (1 pass, 0 fail).
# A+1000 family successes, +1100 failures; A+2000 candidate rows (family,scale,bias).
# A+10000 observations (a,b,value), A+20000 available inputs (a,b).
# Family grammar: sum, difference, product, abs difference, min, max, squares.
# Hypotheses y = scale * feature(a,b) + bias, scale nonzero in [-16,16].
# r0=family,r1=a,r2=b -> r3=feature, clobbers r4 only.
label c_feature
cmp r0 1
je cf_sum
cmp r0 2
je cf_diff
cmp r0 3
je cf_product
cmp r0 4
je cf_abs
cmp r0 5
je cf_min
cmp r0 6
je cf_max
cmp r0 7
je cf_squares
set r3 0
div r3 0
ret
label cf_sum
mov r3 r1
add r3 r2
ret
label cf_diff
mov r3 r1
sub r3 r2
ret
label cf_product
mov r3 r1
mul r3 r2
ret
label cf_abs
mov r3 r1
sub r3 r2
cmp r3 0
jge cf_abs_done
mul r3 -1
label cf_abs_done
ret
label cf_min
mov r3 r1
cmp r1 r2
jle cf_min_done
mov r3 r2
label cf_min_done
ret
label cf_max
mov r3 r1
cmp r1 r2
jge cf_max_done
mov r3 r2
label cf_max_done
ret
label cf_squares
mov r3 r1
mul r3 r1
mov r4 r2
mul r4 r2
add r3 r4
ret

# r9 observation index, r8 family -> feature r3 and observed y r5.
label c_observation
mov r6 r9
mul r6 24
add r6 8700000000000010000
load64 r1 $r6
add r6 8
load64 r2 $r6
add r6 8
load64 r5 $r6
mov r0 r8
call c_feature
ret

label c_fit
load64 r0 8700000000000000000
cmp r0 2
jlt c_invalid
cmp r0 64
jgt c_invalid
store64 8700000000000000016 0
store64 8700000000000000024 0
store64 8700000000000000032 0
store64 8700000000000000040 0
store64 8700000000000000048 0
store64 8700000000000000056 -1000000000
set r8 1
label c_family
set r9 0
call c_observation
mov r10 r3
mov r11 r5
set r9 1
label c_find_pair
load64 r0 8700000000000000000
cmp r9 r0
jge c_under
call c_observation
cmp r3 r10
jne c_derive
cmp r5 r11
jne c_next_family
add r9 1
jmp c_find_pair
label c_under
load64 r0 8700000000000000024
add r0 1
store64 8700000000000000024 r0
jmp c_next_family
label c_derive
sub r3 r10
sub r5 r11
mov r12 r5
mod r12 r3
cmp r12 0
jne c_next_family
mov r12 r5
div r12 r3
cmp r12 0
je c_next_family
cmp r12 -16
jlt c_next_family
cmp r12 16
jgt c_next_family
mov r13 r10
mul r13 r12
mul r13 -1
add r13 r11
cmp r13 -128
jlt c_next_family
cmp r13 128
jgt c_next_family
set r9 0
label c_verify_candidate
load64 r0 8700000000000000000
cmp r9 r0
jge c_accept
call c_observation
mul r3 r12
add r3 r13
cmp r3 r5
jne c_next_family
add r9 1
jmp c_verify_candidate
label c_accept
load64 r0 8700000000000000016
mov r1 r0
mul r1 24
add r1 8700000000000002000
store64 $r1 r8
add r1 8
store64 $r1 r12
add r1 8
store64 $r1 r13
add r0 1
store64 8700000000000000016 r0
# Prior is based only on verified earlier episodes, not current labels.
mov r1 r8
mul r1 8
mov r2 r1
add r1 8700000000000001000
add r2 8700000000000001100
load64 r3 $r1
load64 r4 $r2
mul r3 2
sub r3 r4
load64 r4 8700000000000000056
cmp r3 r4
jle c_next_family
store64 8700000000000000056 r3
store64 8700000000000000032 r8
store64 8700000000000000040 r12
store64 8700000000000000048 r13
label c_next_family
add r8 1
cmp r8 7
jle c_family
ret
label c_invalid
set r0 0
div r0 0
ret

# r9 pool index -> r1, r2. No labels exist in the native experiment pool.
label c_input
mov r6 r9
mul r6 16
add r6 8700000000000020000
load64 r1 $r6
add r6 8
load64 r2 $r6
ret

label c_suggest
store64 8700000000000000064 -1
store64 8700000000000000072 0
load64 r0 8700000000000000016
cmp r0 0
jne c_have_candidate
load64 r0 8700000000000000024
cmp r0 0
je c_suggest_done
# Only underdetermined hypotheses: request first remaining input.
load64 r0 8700000000000000008
cmp r0 0
je c_suggest_done
store64 8700000000000000064 0
ret
label c_have_candidate
set r9 0
label c_pool
load64 r0 8700000000000000008
cmp r9 r0
jge c_pool_end
call c_input
load64 r0 8700000000000000032
call c_feature
load64 r4 8700000000000000040
mul r3 r4
load64 r4 8700000000000000048
add r3 r4
mov r10 r3
set r11 0
label c_against
load64 r0 8700000000000000016
cmp r11 r0
jge c_pool_next
mov r12 r11
mul r12 24
add r12 8700000000000002000
load64 r8 $r12
add r12 8
load64 r13 $r12
add r12 8
load64 r14 $r12
call c_input
mov r0 r8
call c_feature
mul r3 r13
add r3 r14
cmp r3 r10
jne c_discriminate
add r11 1
jmp c_against
label c_pool_next
add r9 1
jmp c_pool
label c_discriminate
store64 8700000000000000064 r9
store64 8700000000000000072 r10
ret
label c_pool_end
# If an unresolved family remains, a fresh observation is still useful.
load64 r0 8700000000000000024
cmp r0 0
je c_suggest_done
load64 r0 8700000000000000008
cmp r0 0
je c_suggest_done
set r9 0
call c_input
load64 r0 8700000000000000032
call c_feature
load64 r4 8700000000000000040
mul r3 r4
load64 r4 8700000000000000048
add r3 r4
store64 8700000000000000064 0
store64 8700000000000000072 r3
label c_suggest_done
ret

# Update preference only from independently verified execution of a unique hypothesis.
label c_feedback
load64 r0 8700000000000000080
cmp r0 1
jlt c_invalid
cmp r0 7
jgt c_invalid
load64 r1 8700000000000000016
cmp r1 1
jne c_invalid
load64 r1 8700000000000000024
cmp r1 0
jne c_invalid
load64 r1 8700000000000000032
cmp r0 r1
jne c_invalid
mul r0 8
load64 r1 8700000000000000088
cmp r1 1
je c_reward
cmp r1 0
jne c_invalid
add r0 8700000000000001100
jmp c_counter
label c_reward
add r0 8700000000000001000
label c_counter
load64 r1 $r0
cmp r1 1000000
jge c_feedback_done
add r1 1
store64 $r0 r1
label c_feedback_done
ret
