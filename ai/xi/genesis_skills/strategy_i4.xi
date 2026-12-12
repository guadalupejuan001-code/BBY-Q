# Model-based control over learned I.3 effects. No action has fixed semantics.
# A=8970000000000000000. Counts are the only durable policy parameters.
# +0 actions, +8 contexts. Stats at +1000 (+0 visits,+8 successes,+16 cost)
# indexed by context * actions + action. Host validates dimensions <= 16 each.
# r0 = context, r1 = action -> r0 = address.
label i4_stats
load64 r2 8970000000000000000
mul r0 r2
add r0 r1
mul r0 24
add r0 8970000000000001000
ret

# Staged r0=context,r1=action,r3=cost,r4=verified effect (0/1).
label i4_feedback
call i4_stats
load64 r5 $r0
add r5 1
store64 $r0 r5
add r0 8
load64 r5 $r0
add r5 r4
store64 $r0 r5
add r0 8
load64 r5 $r0
add r5 r3
store64 $r0 r5
ret

# +16 context, +24 goal, +32 horizon, +40 unavailable action (-1=none).
# Estimate effective unit cost from consequences; unknown = forbidden.
# Report Beta(1,1) predictive probability separately from the admission rule.
label i4_policy
load64 r15 8970000000000000000
set r14 0
label i4_price
load64 r0 8970000000000000016
mov r1 r14
call i4_stats
load64 r3 $r0
add r0 8
load64 r4 $r0
add r0 8
load64 r5 $r0
itof f0 r4
fadd f0 1
itof f1 r3
fadd f1 2
fdiv f0 f1
femit confidence f0
set r6 -1
cmp r3 8
jlt i4_price_done
mov r7 r4
mul r7 4
mov r8 r3
mul r8 3
cmp r7 r8
jlt i4_price_done
load64 r0 8970000000000000040
cmp r0 r14
je i4_price_done
mov r6 r5
add r6 r4
sub r6 1
div r6 r4
label i4_price_done
print r6
mov r0 r14
mul r0 8
add r0 8970000000000008000
store64 $r0 r6
add r14 1
cmp r14 r15
jlt i4_price

# Bellman backups, with V_0(goal)=0 and infinity elsewhere.
# +10000 next state [state,action] from restored models. Costs by horizon
# at +20000 and actions emitted in increasing horizon, then state order.
set r9 0
load64 r13 8970000000000000024
label i4_horizon
set r10 0
label i4_state
set r11 100000000
set r12 -1
cmp r10 r13
jne i4_other
set r11 0
jmp i4_record
label i4_other
cmp r9 0
je i4_record
set r14 0
label i4_action
mov r0 r14
mul r0 8
add r0 8970000000000008000
load64 r4 $r0
cmp r4 0
jle i4_skip
mov r0 r10
mul r0 r15
add r0 r14
mul r0 8
add r0 8970000000000010000
load64 r3 $r0
cmp r3 0
jlt i4_skip
cmp r3 32
jge i4_skip
mov r0 r9
sub r0 1
mul r0 32
add r0 r3
mul r0 8
add r0 8970000000000020000
load64 r5 $r0
add r5 r4
cmp r5 r11
jge i4_skip
mov r11 r5
mov r12 r14
label i4_skip
add r14 1
cmp r14 r15
jlt i4_action
label i4_record
mov r0 r9
mul r0 32
add r0 r10
mul r0 8
add r0 8970000000000020000
store64 $r0 r11
print r12
add r10 1
cmp r10 32
jlt i4_state
add r9 1
load64 r0 8970000000000000032
cmp r9 r0
jle i4_horizon
ret
