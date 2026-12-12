"""Reproduce I-Q, trace the first roundoff and isolate feedback amplification.

Diagnostic copies of XI are assembled in memory. Never publish these banks.
Run verify_skills_iq.py first. Its criteria, source and evidence are unchanged.
"""
import json
import math
from pathlib import Path
import struct
import tempfile
import time

import skills_i as sk
import skills_iq as iq
from verify_skills_iq import fixture


def instrument(control):
    # Compare both observables at the *actual* angle, not just a test grid.
    marker = 'label iq_activation\n'
    assert iq.LIB.count(marker) == 1
    audit = """femit phi f10
femit sin_actual f11
femit cos_actual f12
fsin f27 f10
fcos f28 f10
femit sin_reference f27
femit cos_reference f28
"""
    if control == 'analytic_gradient':
        # Intervention only: keep the GHZ score/decision, supply the analytic
        # cosine to the update. This is NOT a quantum equivalence result.
        audit += 'fmov f12 f28\n'
    code = iq.LIB.replace(marker, marker + audit)
    step = 'call iq_feedback\n'
    assert code.count(step) == 1
    return code.replace(step, step + f"""femit derivative f12
mem_materialize {iq.A+72} 8
mem_materialize {iq.A+1000} 8
mem_materialize {iq.A+1016} 32
mem_materialize {iq.A+1100} 64
""")


def trace(base, kind, seed, shuffle, control):
    train, hold, transfer = fixture(kind, seed, shuffle)
    lib = instrument(control)
    rows, history = [], []
    started = time.perf_counter()
    with sk.XiSession(sk.RT/'xi_session', base) as s:
        iq.invoke(s, sk.stage(iq.A, [seed, int(control != 'analytic')]))
        iq.stage(s, train, True)
        for epoch in range(iq.EPOCHS):
            events, _ = s.execute('#!reverse-pc-machine-v1\nbudget 100000000\ncall iq_epoch\nhalt\n' + lib)
            history.append([e['value'] for e in events if e['type'] == 'register'])
            samples = [e['value'] for e in events if e['type'] == 'metric']
            raw = b''.join(bytes.fromhex(e['hex']) for e in events if e['type'] == 'memory_materialization')
            assert len(samples) == 6*len(train) and len(raw) == 112*len(train)
            for i, data in enumerate(struct.iter_unpack('<q13d', raw)):
                phi, sin, cos, ref_s, ref_c, grad = samples[i*6:i*6+6]
                rows.append(dict(step=len(rows)+1, epoch=epoch+1, sample=i+1,
                                 phi=phi, score=sin, cos=cos, derivative=grad,
                                 sin_error=abs(sin-ref_s), cos_error=abs(cos-ref_c),
                                 updates=data[0], weights=list(data[1:])))
        assert iq.params(s) == rows[-1]['weights']
        # Inference always uses the original mode (no gradient in inference).
        test = iq.exam(s, hold)
        pred, scores = iq.predict_native(s, [r[:8] for r in transfer])
        stats = s.metrics()
    return rows, dict(history=history, holdout=test, scores=scores, predictions=pred,
                      transfer_correct=sum(p == r[-1] for p, r in zip(pred, transfer)),
                      trace_wall_ms=1000*(time.perf_counter()-started), runtime=stats)


def delta(a, b):
    return max(abs(x-y) for x, y in zip(a, b, strict=True))


def analyze(base, case, seed, shuffle):
    traces = {mode: trace(base, case['kind'], seed, shuffle, mode)
              for mode in ('analytic', 'quantum', 'analytic_gradient')}
    for mode in ('analytic', 'quantum'):
        raw, run = traces[mode]
        original = case['routes'][mode]
        assert raw[-1]['weights'] == original['receipt']['weights']
        assert run['scores'] == original['scores'] and run['predictions'] == original['predictions']
    a, ar = traces['analytic']
    q, qr = traces['quantum']
    c, cr = traces['analytic_gradient']
    errors = [delta(x['weights'], y['weights']) for x, y in zip(a, q, strict=True)]
    first = next((i for i, x in enumerate(errors) if x), None)
    decisions_equal = all((x['updates'], x['score'] >= 0) == (y['updates'], y['score'] >= 0)
                          for x, y in zip(a, q))
    return dict(kind=case['kind'], seed=seed, shuffle=shuffle, steps=len(a),
                first_weight_difference=None if first is None else dict(
                    analytic=a[first], quantum=q[first], delta=errors[first]),
                first_weight_delta_ge_1e8=next((i+1 for i, x in enumerate(errors) if x >= 1e-8), None),
                epoch_end_weight_delta=errors[len(a)//iq.EPOCHS-1::len(a)//iq.EPOCHS],
                max_same_angle_gate_error=max(max(x['sin_error'], x['cos_error']) for x in q),
                identical_per_step_decisions=decisions_equal, peak_weight_delta=max(errors),
                final_weight_delta=errors[-1], final_score_delta=delta(qr['scores'], ar['scores']),
                strict_1e8_equivalence=case['strict_1e8_equivalence'],
                diagnostic_analytic_gradient=dict(
                    max_weight_delta=max(delta(x['weights'], y['weights']) for x, y in zip(c, a)),
                    final_score_delta=delta(cr['scores'], ar['scores']),
                    same_history=cr['history'] == ar['history']),
                instrumented_runs={k: {field: v[field] for field in
                    ('trace_wall_ms', 'runtime', 'transfer_correct')} for k, (_, v) in traces.items()})


def main():
    out = sk.ROOT/'build/genesis'
    baseline = json.loads((out/'skills-iq-evidence.json').read_bytes())
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)/'blank.rvp'
        sk.init_snapshot(base)
        cases = [analyze(base, case, case['routes']['quantum']['receipt']['seed'], shuffle)
                 for case, shuffle in zip(baseline['cases'], (82016, 82017, 82018), strict=True)]
    report = dict(schema='BBYQ-IQ-feedback-audit-v1', cases=cases, identity=iq.identity(),
                  strict_1e8_equivalence=baseline['strict_1e8_equivalence'],
                  functional_1e5_equivalence=baseline['functional_analytic_equivalence_verified'],
                  control_only=True, original_trace_endpoints_verified=True, quantum_advantage_claim=False)
    (out/'iq-audit-evidence.json').write_text(json.dumps(report, indent=2, allow_nan=False)+'\n')
    for case in cases:
        print(case['kind'], case['first_weight_delta_ge_1e8'], case['final_weight_delta'],
              case['diagnostic_analytic_gradient'])


if __name__ == '__main__':
    main()
