"""Comprueba el instalador en una carpeta temporal y contrasta ficheros reales.
Con dos argumentos adicionales admite la APK de Laplace y el ZIP de pruebas 129.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys,os,subprocess as sp,hashlib,json,re,struct,math,sqlite3,csv,zipfile,io,wave
root=Path(__file__).resolve().parents[2]
lab=root/'Muestras14'
script=root/'REVERSE-33.sh'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run(*args,stdin=None):
    return sp.run(args,capture_output=True,check=True,text=True,env=env,timeout=45,input=stdin).stdout
def check(path,kind,oracle,**kwargs):
    former=sha(path)
    r=json.loads(run('bash',start,'--analizar',path))
    assert former==sha(path)and r['sha256']==[former]
    assert r['tipo']==kind,(path,r)
    for k,v in kwargs.items():assert r['datos'][k]==v,(k,v,r)
    log['lecturas'].append(dict(archivo=path.name,contraste=oracle,resultado=r))
    return r
def compare(a,b):
    val=json.loads(run('bash',start,'--comparar',a,b))
    assert val['sha256']==[sha(a),sha(b)]
    log['comparaciones'].append(val)
    return val
def database(f):
    con=sqlite3.connect(f.resolve().as_uri()+'?mode=ro&immutable=1',uri=True)
    try:check(f,'SQLite','sqlite3 en modo inmutable',paginasFisicas=con.execute('pragma page_count').fetchone()[0],bytesPagina=con.execute('pragma page_size').fetchone()[0])
    finally:con.close()
def png(p):
    from PIL import Image
    with Image.open(p)as im:
        w,h=im.size;im.verify()
    check(p,'PNG','Pillow verify',ancho=w,alto=h)
def recorded(apk,archive,tmp):
    log['originales']={p.name:sha(p)for p in [apk,archive]}
    with zipfile.ZipFile(apk)as z:
        ns=z.namelist()
        assert all(k in ns for k in ['AndroidManifest.xml','classes.dex','classes2.dex','resources.arsc'])
        check(apk,'APK','Directorio ZIP de Python y presencia de manifiesto y recursos',entradas=len(ns),dex=sum(bool(re.fullmatch(r'classes(?:[2-9]|\d\d+)?\.dex',v))for v in ns),abi=sorted({n.split('/')[1]for n in ns if n.startswith('lib/')and n.endswith('.so')}))
        for key in ('classes.dex','classes2.dex'):
            assert z.getinfo(key).file_size<500000
            f=tmp/key;b=z.read(key);f.write_bytes(b)
            assert b[:4]==b'dex\n'and int.from_bytes(b[32:36],'little')==len(b)
            check(f,'DEX','Cabecera con int.from_bytes y control de longitud',clases=int.from_bytes(b[96:100],'little'),version=b[4:7].decode())
    with zipfile.ZipFile(archive)as z:
        check(archive,'ZIP','zipfile de Python',entradas=len(z.namelist()))
        def take(k):
            k='Windows-Reverse-129/arranques/'+k
            assert z.getinfo(k).file_size<1000000
            p=tmp/Path(k).name;p.write_bytes(z.read(k));return p
        png(take('Windows-Reverse-129.png'))
        x,y=take('linea-128.csv'),take('linea-129.csv')
        results=[]
        for f,add in [(x,False),(y,True)]:
            rows=list(csv.DictReader(io.StringIO(f.read_text())))
            fields=['translated','interpreted','law']+(['wim']if add else [])
            assert all(int(row['steps'])==sum(int(row[k])for k in fields)for row in rows)
            r=check(f,'Traza de arranque','csv.DictReader, suma de contadores y primeros instantes')
            assert len(rows)==r['muestras']and r['balance']['estado']=='validada'
            assert set(r['balance']['campos'])==set(fields)and r['balance']['aciertos']==len(rows)-len(rows)//2
            assert r['contadores']['wim']==int(rows[-1]['wim'])
            hit={s:min(int(row['ms']) for row in rows if row['stage']==s)for s in {row['stage']for row in rows}}
            assert hit=={v['fase']:v['ms']for v in r['fases']};results.append(hit)
        r=compare(x,y);assert r['nuevosSumandos']==['wim']
        assert all(s['deltaMs']==results[1][s['fase']]-results[0][s['fase']]for s in r['deltas'])
    assert log['originales']=={p.name:sha(p)for p in [apk,archive]}
with TemporaryDirectory()as path:
    home=Path(path);env={**os.environ,'HOME':path,'LC_ALL':'C.UTF-8'}
    start=home/'REVERSE/iniciar'
    log={'instalador':sha(script),'plataforma':'Linux x86-64, instalación temporal','lecturas':[],'comparaciones':[]}
    run('bash',script,'--aqui','--ayuda')
    demos=json.loads(run('bash',start,'--demostrar'));assert len(demos)==6 and demos[3]['calculo']['testigo']['x']==0
    chatDemo=run('bash',start,'--chat',stdin='/demuestra\n/salir\n')
    assert all(r['resumen']in chatDemo for r in demos)
    log['demostraciones']=len(demos)
    expected=json.loads((root/'codigo23/pruebas/casos48.json').read_bytes())
    user=run('bash',start,'--chat',stdin=''.join('/practica '+k+'\n'for k in expected)+'/salir\n')
    for k in expected:assert k+' · 'in user,k
    log['familiasEnChat']=len(expected)
    for f,a in [('escala.a64.o','AARCH64'),('instrumento.o','X86_64')]:
        p=lab/f;hdr=run('readelf','-h',p)
        assert ('AArch64'in hdr if a=='AARCH64' else 'X86-64'in hdr)
        n=int(re.search(r'Number of section headers:\s+(\d+)',hdr)[1])
        check(p,'ELF','GNU readelf',arquitectura=a,secciones=n)
    for f,typ,token in [('escala.pe','PE','PE32+'),('escala.macho','Mach-O','Mach-O 64-bit arm64'),('escala.wasm','WebAssembly','WebAssembly'),('Escala.class','JVM','version 61.0')]:
        p=lab/f;v=run('file','-b',p).strip()
        assert token in v,v
        r=check(p,typ,'file · '+v)
        if typ in ['WebAssembly','JVM']:assert r['datos']['calculo']['coeficientes']==[7,3]
        if typ=='PE':assert r['datos']['secciones']==int(re.search(r'(\d+) sections',v)[1])
    with zipfile.ZipFile(lab/'Escala.jar')as z:
        check(lab/'Escala.jar','JAR','zipfile',entradas=len(z.namelist()))
    for hz in [440,925]:
        p=lab/('tono%d.wav'%hz)
        with wave.open(str(p))as f:
            r=check(p,'WAV','wave y frecuencia programada '+str(hz)+' Hz',muestreo=f.getframerate(),canales=f.getnchannels(),muestras=f.getnframes())
            assert abs(r['datos']['crucesHz']-hz)<.1
    database(lab/'pulsos.db');database(root/'Genesis/BBYQ.sqlite');png(lab/'matriz.png')
    check(lab/'piramide.obj','OBJ','Determinante de tetraedro de ejes 2, 3, 4 dividido entre seis',volumen=4,caras=4,irregulares=0)
    check(lab/'abierta.obj','OBJ','Misma pieza sin una cara',volumen=None,caras=3,irregulares=3)
    check(lab/'disco.img','GPT','Geometría de la imagen generada',particiones=1,sectores=128)
    for i,coef in enumerate([dict(a=3,b=7),dict(a=7,b=11,c=3),dict(a=9,b=4,modulo=23),dict(a=7,b=3,tope=52)],1):
        val=check(lab/f'caja-{i}.csv','Caja negra','Parámetros usados en el programa C')
        assert val['modelo']==coef and val['aciertos']==val['prueba']==7
    for opt in ['O0','O3']:
        r=check(lab/f'registro-{opt}.csv','Registro de calibración','Medidas instrumentadas de estructura C',paso=8)
        assert r['ajuste']['modelo']==dict(a=3,b=7)
    check(lab/'circuito.csv','Lógica','Ocho combinaciones tomadas del programa C')
    same=compare(lab/'Escala.class',lab/'escala.wasm')
    assert same['calculo']['estado']=='coinciden los coeficientes'
    diff=compare(lab/'Escala.class',lab/'EscalaB.class')
    assert diff['calculo']['testigo']=={'x':0,'primera':7,'segunda':8}
    p=home/'mediciones de banco.csv';p.write_bytes((lab/'caja-3.csv').read_bytes())
    chat=run('bash',start,'--chat',stdin=f'/aprende-csv contador {p}\n/entrena escala 0,7 1,10 2,13 3,16 4,19 | 5,22 6,25 7,28\n/entrena mal 0,7 1,10 2,13 3,16 4,19 | 5,22 6,25 7,55\n/pausa\n/aprende-csv pausa {p}\n/reanuda\n/salir\n')
    assert 'Guardé contador' in chat and 'Guardé escala'in chat and 'falla en x = 7' in chat and 'Aprendizaje en pausa' in chat,chat[-800:]
    recall=run('bash',script,'--aqui','--chat',stdin='/leyes\n/predice contador 200\n/predice escala -12\n/salir\n')
    assert f'predigo {(9*200+4)%23}.'in recall and 'predigo -29.'in recall
    prof=json.loads((home/'REVERSE/memoria/aprendizaje.json').read_bytes())
    assert set(prof['leyes14'])=={'ley_escala','ley_contador'}
    log['persistencia']=dict(reinstalacion=True,aprendidas=2,refutadas=1,pausa=True)
    if len(sys.argv)==3:recorded(Path(sys.argv[1]).resolve(),Path(sys.argv[2]).resolve(),home)
    else:assert len(sys.argv)==1
    print(json.dumps(log,indent=2,ensure_ascii=False))
