# Genesis / QNC — Linux production acceptance contract

Objective from X (2026-12-11): BBY Q must learn from demanding authorized
OpenCode sessions without fixed prototype bottlenecks preventing growth.
GPT Pro and Fable are intended teachers, not embedded brains. Their exact
availability, API compatibility and permission to use output for training
must be checked for the provider/account actually selected.

## First measured defect and experimental correction
Q1.1 passed its native CI (run 48790901207). On the structured family the
8-parameter seed and entangled routes matched the analytical reference,
while the unstructured family exposed the expressive limitation of a
fixed seed (median heldout MSE 0.0329883248 vs dense 1.0606635e-8).
Q1.2 retains the original model and adds q12_adaptive.xi: a generator with
8 theta values and an optional 64-coordinate additive residual. Initially
all residuals are zero. If mean prequential squared error over the last 64
training examples of a 256-example interval exceeds .008, freeze theta
and unlock residuals; inference and holdout cannot trigger growth. The
threshold was calibrated using earlier Q1.1 synthetic cases 0..2; the
separate native qualification uses trials 10..12. This is a bounded
experimental correction, not a claim of arbitrary width or scalability.
The 64 residuals can express any of the 64 original input weights.
The entangled path remains mathematically equivalent to its analytic
control. No physical or computational quantum advantage is claimed.

## Requirements for the later Linux integration — not yet implemented here
- No silent data loss: replace the A0 16 KB field / 64 KB request constraints
  with bounded chunks, content hashes, verified reassembly, durable
  acknowledgements, retry/backpressure and explicit rejection receipts.
  Preserve authorized visible dialogue, complete edits, code, tool results
  and their order and provenance. Never request hidden reasoning, tokens,
  credentials, private system prompts or unrelated projects. Use only data
  for which the user has rights and the provider permits training. Do not
  assume access to weights or internals of an external model.
- Context: persistent long-session indexing and dependency-aware retrieval,
  not a permanent 64-token or 32-class learning ceiling. Maintain raw
  authorized evidence separately from compact learned state; do not equate
  log retention with understanding. Handle long source files and multi-turn
  tasks without silently truncating them.
- Learning: preserve a single published knowledge lineage; allow rules,
  generative parameters, sparse exceptions, and new capacity if independent
  exams show benefit. No arbitrary fixed topology in the production design;
  resource budgets remain finite and configurable. Do not delete existing
  capabilities on expansion. A1.1 supervised examples are a test, not a
  sufficient final linguistic model.
- Agentic work: explicit unprivileged Linux sandbox, no inherited secrets,
  filesystem scoping, resource controls, controlled network, independently
  checked compilation/tests. Captured model commands are untrusted data,
  never executed just because a teacher executed them. Train only from
  authorized examples or independently generated solutions; verify outcomes.
- Performance: adaptive scheduling, disk-backed durable work queues and
  memory limits, so learning does not stall the user's terminal. Compare
  elapsed time, CPU, RSS, data-loading and accuracy with optimized classical
  baselines on the same hardware, including the actual REVERSE Linux guest.
  Evaluate the actual benefits of Mundo X, InfiniteCore, QRAM and Laplace;
  these latter two are not integrated by Q1.2.
- Acceptance: heldout long dialogue and code tasks, teacher disconnected,
  unseen repositories, language composition, Bash/Git/compiler debugging,
  incremental transfer, interruption/restart, and no regressions. No claim
  of matching GPT Pro/Fable until measured. Keep original checkpoints.

Q1.2 is not an automatic training service and does not change the current
Observer or install anything in the user's Linux VM.
