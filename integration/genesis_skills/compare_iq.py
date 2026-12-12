"""End-to-end prices for I-Q and a standalone optimized CPU equivalent."""
import json
from pathlib import Path
import resource
import struct
import subprocess
import sys
import tempfile
import time

import skills_i as sk
import skills_iq as iq
from verify_skills_iq import fixture

CASES = [('seed_compatible',31337,82016), ('cross_group',44689,82017), ('single_feature',55109,82018)]


def pack(row):
    return sum(bit << i for i, bit in enumerate(row[:8]))


def worker(index, mode, exe, root):
    case, seed, shuffle = CASES[index]
    train, exam, test = fixture(case,seed,shuffle)
    start = time.perf_counter()
    if mode == 'cpp':
        def run(op, data):
            return subprocess.run([exe,op], input=data, capture_output=True, check=True, timeout=5).stdout
        data = struct.pack('<I',seed)+bytes(n for r in train for n in (pack(r),r[-1]))
        bank = root/'reference.bin'
        bank.write_bytes(run('fit',data))
        trained = time.perf_counter()
        model = bank.read_bytes()
        weights = list(struct.unpack('<II13d', model)[2:])
        def scores(rows):
            return list(struct.unpack('<'+str(len(rows))+'d',
                                      run('predict',model+bytes(map(pack, rows)))))
        hold = scores(exam)
        transfer = scores(test)
        size = bank.stat().st_size
        storage = size
    else:
        db = root/'native.sqlite'
        sk.init(db)
        rec = iq.learn(db, dict(name=case, seed=seed, train=train, holdout=exam, approved=True),mode)
        trained = time.perf_counter()
        assert rec['committed']
        weights, size, storage = rec['weights'],rec['checkpoint_bytes'],db.stat().st_size
        def scores(rows):
            return iq.predict(db,case,[r[:8] for r in rows])['scores']
        hold = scores(exam)
        transfer = scores(test)
    end = time.perf_counter()
    def outcomes(s, rows):
        return sum(int(v>=0)==r[-1] for v,r in zip(s,rows,strict=True))
    usage = resource.getrusage(resource.RUSAGE_CHILDREN)
    host = resource.getrusage(resource.RUSAGE_SELF)
    return dict(kind=case, mode=mode, seed=seed, shuffle=shuffle, training=96, epochs=16,
                scores=transfer, weights=weights, holdout_correct=outcomes(hold,exam),
                transfer_correct=outcomes(transfer,test), transfer_total=len(test),
                checkpoint_bytes=size, storage_bytes=storage, peak_child_kib=usage.ru_maxrss,
                peak_host_kib=host.ru_maxrss, child_cpu_ms=1000*(usage.ru_stime+usage.ru_utime),
                train_publish_ms=(trained-start)*1000, restored_evaluation_ms=(end-trained)*1000,
                whole_pipeline_ms=(end-start)*1000)


def main():
    if len(sys.argv) > 1:
        with tempfile.TemporaryDirectory() as tmp:
            print(json.dumps(worker(int(sys.argv[1]),sys.argv[2],sys.argv[3],Path(tmp))))
        return
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'iq-reference'
        flags = ['-std=c++17','-O3','-march=native','-ffp-contract=off','-Wall','-Wextra','-Werror']
        src = Path(__file__).with_name('iq_reference.cpp')
        subprocess.run(['g++',*flags,str(src),'-o',exe],check=True)
        report = dict(schema='BBYQ-IQ-control-v1',flags=flags,source=sk.digest(src.read_bytes()),
                      executable=sk.digest(exe.read_bytes()),quantum_advantage_claim=False,
                      scope='single run per case, fixture generation and compilation excluded. XI includes SQLite, cold exam, validation and RVPC2. C++ uses raw weights. RSS peaks are separate, not additive.',
                      rows=[])
        for i in range(len(CASES)):
            runs = {}
            for mode in ('cpp','analytic','quantum'):
                row = json.loads(subprocess.check_output([sys.executable,__file__,str(i),mode,exe]))
                assert row['holdout_correct']==64 and row['transfer_correct']==96
                runs[mode] = row
            for mode, row in runs.items():
                for field in ('weights','scores'):
                    err = max(abs(a-b) for a,b in zip(row[field], runs['cpp'][field], strict=True))
                    row[field+'_max_delta_cpp'] = err
                if mode == 'analytic':
                    assert max(row['weights_max_delta_cpp'],row['scores_max_delta_cpp']) < 1e-8
                report['rows'].append(row)
            print(CASES[i][0], {m: round(r['whole_pipeline_ms'],3) for m,r in runs.items()})
        path = sk.ROOT/'build/genesis/iq-comparison-evidence.json'
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(report, indent=2)+'\n')


if __name__ == '__main__':
    main()
