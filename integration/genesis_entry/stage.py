"""Make a reproducible Genesis-only tree for training or the Linux distribution."""
import argparse
import ast
import hashlib
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[2]


def stage(target, *, training):
    target.mkdir(parents=True, exist_ok=False, mode=0o700)
    paths = ['bbyq', 'bbyq.mjs', 'integration/genesis_entry/cli_genesis.py',
             'integration/genesis_entry/memory.py','integration/genesis_cognition/cognition.py',
             'ai/xi/genesis_cognition/cognition.xi', 'ai/xi/genesis_qnc/q12_adaptive.xi',
             'ai/xi/genesis/associations.xi','integration/genesis_skills/data/catalog.json']
    for sub in ['ai/xi/genesis_skills', 'integration/genesis_skills']:
        for p in (ROOT/sub).iterdir():
            if not p.is_file() or p.suffix not in {'.py','.c','.xi','.cpp','.sh','.mjs'}:
                continue
            if not training and (p.name.startswith(('verify_', 'audit_', 'compare_')) or
                                 p.suffix in {'.cpp','.mjs','.sh'}):
                continue
            paths.append(str(p.relative_to(ROOT)))
    paths.extend(str(p.relative_to(ROOT)) for p in (ROOT/'integration/genesis').glob('*.mjs')
                 if training or not p.name.endswith('.test.mjs'))
    if training:
        paths.append('integration/genesis_entry/stage.py')
        paths.append('integration/genesis_skills/data/changes_i9.json')
        for sub in ['ai/xi/genesis_qnc','integration/genesis_qnc']:
            paths.extend(str(p.relative_to(ROOT)) for p in (ROOT/sub).iterdir()
                         if p.is_file() and p.suffix in {'.py','.xi','.cpp','.c'})
    else:
        paths.extend(['deps/reverse-pc/scripts/xi_session_client.py',
                      'deps/reverse-pc/build/xi_session','deps/reverse-pc/build/reverse_pc'])
    hashes={}
    for rel in sorted(set(paths)):
        source = ROOT/rel
        if source.is_symlink() or not source.is_file():
            raise ValueError('Invalid runtime source '+rel)
        dest=target/rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        if rel=='integration/genesis_cognition/cognition.py':
            # Preserve the XI operators. Exclude the standalone C0 chat bridge
            # and its old entry point from both training and distribution.
            body=source.read_text()
            bridge=[n for n in ast.parse(body).body if isinstance(n,ast.FunctionDef)
                    and n.name=='chat']
            if bridge:
                body=''.join(body.splitlines(keepends=True)[:bridge[0].lineno-1])
            names={n.name for n in ast.parse(body).body if isinstance(n,ast.FunctionDef)}
            if not {'fit','execute','lower','stage','identity','counters'} <= names or 'import language' in body:
                raise ValueError('Unexpected C0 boundary')
            dest.write_text(body)
        else:
            shutil.copyfile(source,dest)
        dest.chmod(0o700 if rel=='bbyq' or rel.startswith('deps/reverse-pc/build/') else 0o600)
        hashes[rel]=hashlib.sha256(dest.read_bytes()).hexdigest()
    (target/'genesis-files.json').write_text(json.dumps(hashes,indent=2)+'\n')
    return hashes


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('target',type=Path)
    p.add_argument('--training',action='store_true')
    a=p.parse_args()
    print(len(stage(a.target,training=a.training)),'Genesis files')
