"""Prueba del instalador con hogares temporales y un sustituto de proot-distro.
No sustituye una prueba física en Android."""
import tempfile, shutil, subprocess, os, json, sqlite3, sys, hashlib
from pathlib import Path
src=Path(sys.argv[1]).resolve()
def run(home,args=(),text='',**kw):
    r=subprocess.run(['bash',str(src),*args],input=text,env={**os.environ,'HOME':str(home),'XDG_DATA_HOME':str(home/'.local/share'),'OPENCODE_DB':'',**kw},text=True,capture_output=True,timeout=45)
    if r.returncode:raise AssertionError((r.returncode,r.stdout[-360:],r.stderr[-250:]))
    return r.stdout
def db(home):
    p=home/'.local/share/opencode';p.mkdir(parents=True)
    f=p/'opencode.db'
    with sqlite3.connect(f)as con:
        con.executescript('CREATE TABLE session(id TEXT); CREATE TABLE message(id TEXT); CREATE TABLE part(id TEXT);')
    return f
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
with tempfile.TemporaryDirectory()as tmp:
    b=Path(tmp);h=b/'hogar con espacio';h.mkdir()
    assert 'PRUEBA LOCAL SUPERADA'in run(h,['--prueba'])
    assert sorted(p.name for p in h.iterdir())==['REVERSE']
    x=run(h,['--chat'],'Explícame el peaje del olvido\nMe refería al principio de Landauer\n/salir\n')
    assert 'Aprendí'in x
    p=h/'REVERSE/memoria/aprendizaje.json';before=sha(p)
    assert 'Conexiones'in run(h,['--estado'])and before==sha(p)
    assert 'Por tus aclaraciones'in run(h,['--chat'],'Repasemos el olvido y su peaje\n/salir\n')
    assert p.stat().st_mode&0o777==0o600
    assert len(list((h/'REVERSE/versiones').iterdir()))==1
    assert 'PRUEBA LOCAL SUPERADA'in run(h,['--prueba'])
    cli=b/'bin';cli.mkdir()
    shim=cli/'proot-distro'
    shim.write_text('''#!/usr/bin/env bash
set -eu
[[ $1 == login && $3 == -- ]] || exit 22
export HOME="$SIM/$2"
export XDG_DATA_HOME="$HOME/.local/share"
[[ -d "$HOME" ]] || exit 5
shift 3
[[ $1 == bash && $2 == -lc ]] || exit 4
shift 2
exec bash -c "$@"
''');shim.chmod(0o700)
    host=b/'host';host.mkdir();dist=b/'distro';dist.mkdir()
    env={'SIM':str(dist),'PATH':str(cli)+':'+os.environ['PATH'],'REVERSE_SQLITE':'python'}
    for i,d in enumerate(['ubuntu','debian']):
        guest=dist/d;guest.mkdir()
        foreign=db(guest);old=sha(foreign)
        os.utime(foreign,(123+i,123+i))
        out=run(host,['--diagnostico'],**env)
        assert 'DIAGNÓSTICO CORRECTO'in out and '· '+d in out and 'Python'in out,out
        assert (guest/'REVERSE/iniciar').is_file()and not list((guest/'REVERSE').glob('.instalador.*'))
        assert not (host/'REVERSE').exists() and sha(foreign)==old
    assert '· ubuntu'in run(host,['--ubuntu','--diagnostico'],**env)
    f=db(host)
    assert 'Entorno actual'in run(host,['--diagnostico'],**env)
    os.utime(f,(1,1))
    assert 'Entorno actual'in run(host,['--aqui','--diagnostico'],**env)
    # Una base de OpenCode más reciente no debe desviar una actualización a otro perfil.
    ubuntu = dist/'ubuntu'
    debian = dist/'debian'
    run(ubuntu, ['--aqui','--chat'], '/idea Un astillero\n/salir\n')
    u = ubuntu/'REVERSE/memoria/aprendizaje.json'
    os.utime(u,(140,140))
    os.utime(f,(200,200))
    anterior = sha(u)
    out = run(host, ['--estado'], **env)
    assert 'Memoria existente · ubuntu' in out and 'Un astillero' in out and sha(u)==anterior,out
    run(debian, ['--aqui','--chat'], '/idea Un puerto\n/salir\n')
    dmem = debian/'REVERSE/memoria/aprendizaje.json'
    os.utime(dmem,(150,150))
    otra = sha(dmem)
    out = run(host, ['--estado'], **env)
    assert 'Memoria existente · debian' in out and 'Un puerto' in out and sha(dmem)==otra,out
    assert sha(u)==anterior and not (host/'REVERSE/memoria/aprendizaje.json').exists()
    r=run(h,['--chat'],'/pausa\nejemplo abc 1 2 3\n/reanuda\n/nuevo\n/estado\n/salir\n')
    assert 'en pausa'in r and 'Retomé'in r and not json.loads(p.read_bytes())['tasks']
    print(json.dumps(dict(platform='Linux, selección de contenedores simulada',sha256=sha(src),private=True,retained=True,pathsWithSpaces=True,ubuntu=True,debian=True,current=True,pythonSQLite=True,noDatabaseWrites=True,pause=True,override=True,prioridadPerfil=True,perfilMasReciente=True),ensure_ascii=False,indent=2))
