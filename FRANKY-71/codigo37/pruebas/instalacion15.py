"""Ejecuta el flujo de usuario desde un perfil 14 temporal hasta un proyecto exportado."""
import json,hashlib,os,csv,io,sys,tempfile,subprocess as sp
from pathlib import Path
here=Path(__file__).resolve().parents[1]
root=here.parent
installer=root/'REVERSE-15.sh'
ex=root/'Ejemplos15'
ex.mkdir(exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run(*a,stdin='',env=None,cwd=None):
    r=sp.run(a,capture_output=True,input=stdin,env=env,cwd=cwd,text=True,timeout=60)
    if r.returncode:raise RuntimeError(r.stderr[-500:]+r.stdout[-500:])
    return r.stdout
def report(name,p,field='wim'):
    rows=list(csv.DictReader(io.StringIO(p.read_text(encoding='utf-8-sig'))))
    v=[int(row[field])for row in rows];ref=sum(y-x for x,y in zip(v,v[1:])if y>x)
    got=int(run('python3','-I',ex/'avance.py','--csv',p,field))
    assert got==ref
    return dict(archivo=name,sha256=sha(p),columna=field,filas=len(rows),sumaIncrementosPositivos=got,referencia=ref)
with tempfile.TemporaryDirectory()as tmp:
    home=Path(tmp)/'perfil de X';home.mkdir()
    env={**os.environ,'HOME':str(home),'XDG_DATA_HOME':str(home/'datos')}
    old=root/'REVERSE-14.sh'
    def bash(f,*args,stdin=''):return run('bash',f,*args,env=env,stdin=stdin)
    def chat(*lines):return bash(home/'REVERSE/iniciar','--chat',stdin='\n'.join([*lines,'/salir','']))
    bash(old,'--aqui','--chat',stdin='/entrena escala 0,7 1,10 2,13 3,16 4,19 | 5,22 6,25 7,28\n/salir\n')
    before=(home/'REVERSE/memoria/aprendizaje.json').read_bytes()
    out=bash(installer,'--aqui','--coding')
    assert '7/7 casos superados' in out and 'debía dar 20'in out
    data=dict(ajuste=[[[4,1,-2],20],[[1,3],0],[[-4,6,5],52],[[0,0,8,8],128]],prueba=[[[],0],[[2,2,-5],8],[[5,4,2],20]])
    oldcode='def resolver(datos): return sum(x for x in datos if x % 2 == 0)'
    repair=chat('/reparar '+json.dumps(dict(fuente=oldcode,**data)),'/probar','/guardar-programa energia','/exportar energia','/traducir c','/probar','/exportar energia','/traducir js','/probar','/exportar energia')
    assert repair.count('7/7 casos superados')==3 and 'debía dar 20'in repair,repair[-500:]
    assert (home/'REVERSE/memoria/antes-de-15.json').read_bytes()==before
    out=chat('/codigo python @energia','/evaluar [2,4,-3,8]','/codigo python ley escala','/probar','/exportar escala','/traducir c','/probar','/traducir js','/probar')
    assert 'Resultado · 84'in out and out.count('9/9 casos superados')==3,out[-600:]
    out=chat('Escribe una función en Python que calcule las diferencias consecutivas, conserve los positivos y sume','/probar','/exportar avance','/exportar avance','/codigo c genesis VI-08','/probar','/evaluar [3,4,5]','/exportar registro')
    assert 'Resultado · 17'in out and 'ya existe'in out and out.count('Ejecución real')==2,out
    ab=dict(ajuste=[[[2,3,-1,2],[6,9,-3,6]],[[4,5,-2],[12,15,-6]],[[2,2,2],[6,6,6]]],prueba=[[[1,6],[3,18]],[[-3,8],[-9,24]]])
    out=chat('/aprende-codigo triple '+json.dumps(ab),'/aporta []','/aporta [9,9,6,-12,-3]','/mis-programas','/codigo js @triple','/evaluar [3,0,0,4,1,-1]','/probar')
    assert 'Prueba con [0]'in out and 'Resultado · [9,12,3,-3]'in out,out[-900:]
    out=chat('/pausa','/codigo js suma','/guardar-programa testpausa','/reanuda','/mis-programas','/codigo python @energia','/probar')
    assert 'Aprendizaje en pausa'in out and '@testpausa'not in out and '@energia'in out and 'Ejecución real' in out
    for name in ['energia.py','energia.mjs','energia.c','avance.py','escala.py','registro.c']:
        p=home/'REVERSE/programas'/name
        (ex/name).write_bytes(p.read_bytes())
        assert p.stat().st_mode&0o077==0
    assert run('python3','-I',ex/'energia.py','[4,1,-2]').strip()=='20'
    assert run('node',ex/'energia.mjs','[4,1,-2]').strip()=='20'
    assert run('python3','-I',ex/'escala.py','12').strip()=='43'
    for n in ['energia','registro']:
        run('cc','-DREVERSE_PRUEBAS','-Wall','-Wextra','-Werror','-std=c11',ex/(n+'.c'),'-o',home/n)
        assert run(home/n).startswith('OK')
    (ex/'contador.csv').write_text('numero,wim\n1,0\n2,40\n3,50\n4,10\n5,40\n')
    measured=[report('contador.csv',ex/'contador.csv')]
    assert measured[0]['referencia']==80
    if len(sys.argv)==3:
        for path in map(Path,sys.argv[1:]):
            for field in ['wim','reuse','output']:
                measured.append(report(path.name,path,field))
    print(json.dumps(dict(installer=sha(installer),base=sha(old),entorno='Linux x86-64, usuario temporal, actualización desde 14',codigoCorregido=oldcode,pruebasPorLenguaje=7,memoriaConservada=True,leyAnterior='escala',programaRecordado='energia',aceptaAclaraciones=True,pausa=True,archivos={p.name:sha(p)for p in sorted(ex.iterdir()) if p.is_file()},mediciones=measured),ensure_ascii=False,indent=2))
