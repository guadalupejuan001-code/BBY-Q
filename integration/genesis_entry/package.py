"""Pack the Genesis-only Linux runtime, with a separately verifiable seed."""
import argparse
from pathlib import Path
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile

from stage import stage, ROOT


def build(path, output, revision):
    sys.path.insert(0,str(ROOT/'integration/genesis_skills'))
    import evidence_i18
    import dialogues_i17
    import amplitudes_i16
    import phrases_i15
    import plans_i14
    import decision_i13
    import links_i12
    import series_i11
    import flow_i10
    import induction_i9
    import curriculum_i8  # Register the typed representation.
    from continual_graph import inventory
    from skill_graph import Graph
    from memory import list_sessions
    output.mkdir(mode=0o700,parents=True,exist_ok=False)
    seed=output/'BBYQ.sqlite'
    shutil.copyfile(path,seed)
    seed.chmod(0o600)
    with Graph(seed) as graph:
        if list_sessions(graph,verify=True):
            raise ValueError('Never distribute a private working graph')
    info=inventory(seed)
    if info['skill']!=945 or info['event']!=2332 or info['payload']!=524:
        raise ValueError('Expected the independently qualified I.18 seed')
    info['head']=revision
    info['seed_sha256']=hashlib.sha256(seed.read_bytes()).hexdigest()
    with tempfile.TemporaryDirectory() as tmp:
        source=Path(tmp)/'runtime'
        info['files']=stage(source,training=False)
        with zipfile.ZipFile(output/'BBYQ.pyz','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
            def write(key,data):
                entry=zipfile.ZipInfo(key,date_time=(2026,12,12,0,0,0))
                z.writestr(entry,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
            write('__main__.py',Path(__file__).with_name('launcher.py').read_bytes())
            write('manifest.json',json.dumps(info,sort_keys=True,indent=2).encode())
            for key in sorted(info['files']):
                write(key,(source/key).read_bytes())
    (output/'runtime.json').write_text(json.dumps(info,sort_keys=True,indent=2)+'\n')
    return info


if __name__=='__main__':
    os.umask(0o077)
    p=argparse.ArgumentParser()
    p.add_argument('seed',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    revision=subprocess.check_output(['git','rev-parse','HEAD'],text=True,cwd=ROOT).strip()
    info=build(a.seed,a.output,revision)
    print('GENESIS_PACKAGE',info['root'],len(info['files']))
