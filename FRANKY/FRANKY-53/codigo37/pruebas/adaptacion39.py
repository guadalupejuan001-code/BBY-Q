"""Ensayo de aprendizaje con el instalador real y un hogar efímero."""
from tempfile import TemporaryDirectory
from pathlib import Path
from subprocess import run
from hashlib import sha256
import os, json, sys
base=Path(__file__).resolve().parents[2]
def tarea(nombre,xs,fn):
    filas=[[x,fn(x)] for x in xs]
    return dict(id=nombre,ajuste=filas[:4],control=filas[4:])

def problema(nombre,n):
    # Dos leyes dan la misma salida en los siete ejemplos visibles.
    # El control se escribe antes de consultar el programa.
    entradas=[]
    for i in range(10):
        a=n+3*i+4
        b=(i*7)%11-6
        t=3*a if i%2 else -3*a
        entradas.append([t,b-(10 if i>=7 else 0),a-4-t-b])
    return tarea(nombre,entradas,lambda x:abs(x[0]))

def primer_fallo(medir):
    inicial=tarea('previa',[[3,4,-6],[9,1,7],[-6,3,8],[7,9,-1],[12,9,6],[1,0,-19],[13,24,-6],[31,-7,1],[-3,21,18],[24,9,3]],lambda x:3*sum(x)+12)
    primera=medir(inicial)
    assert primera['estado']=='verificada' and primera['a']==['afin',['f',5],3,12],primera
    fallo=medir(problema('isla',11))
    assert fallo['estado']=='refutada por control reservado' and not fallo['puntos'],fallo

def prueba(ruta):
    instalar=Path(ruta).resolve()
    with TemporaryDirectory() as d:
        home=Path(d)
        env=dict(os.environ,HOME=d,XDG_DATA_HOME=d+'/.local/share',OPENCODE_DB='',REVERSE_DISTRO='local')
        iniciar=home/'REVERSE/iniciar'
        def ejecutar(*argumentos):
            r=run(['bash',*map(str,argumentos)],env=env,text=True,capture_output=True,timeout=60,cwd=home)
            assert r.returncode==0,(r.stderr[:400],r.stdout[-500:])
            return r.stdout
        ejecutar(instalar,'--aqui','--estado')
        version=json.loads(ejecutar(iniciar,'--integridad'))['edicion']
        pasos=[]
        def medir(t):
            archivo=home/'tarea.json'
            archivo.write_text(json.dumps([t]))
            r=json.loads(ejecutar(iniciar,'--lote',archivo))
            resultado=r['tareas'][0]
            pasos.append(dict(problema=json.loads(archivo.read_bytes())[0],resultado=resultado,puntos=r['puntosNuevos']))
            return resultado
        primer_fallo(medir)
        cabo=problema('cabo',53)
        revision=medir(cabo)
        if version in (39,40,41,42,43,44,45,46,47,48,49,50,51,52,53):
            assert revision['estado']=='ambigua' and revision['revisadaPorAntecedente'],revision
            assert not revision['puntos'] and set(revision['metodos'])=={'memoria','directo','componer','inducir','transferir'},revision
            x=revision['contraste']['entrada']
            assert x not in [f[0] for f in cabo['ajuste']+cabo['control']]
            cabo['ajuste'].append([x,abs(x[0])])
            cierre=medir(cabo)
            assert cierre['a']==['abs',['f',0]] and cierre['puntos']==1,cierre
            assert medir(cabo)['puntos']==0
            datos=json.loads((home/'REVERSE/memoria/aprendizaje.json').read_bytes())
            criterio=datos['criterio39']
            assert criterio['metodos']['memoria']['fallos']==1 and criterio['revisiones']==1
            assert datos['flujo35']['puntos']==2
        else:
            assert version==38 and revision['estado']=='refutada por control reservado'
            criterio=None
        return dict(edicion=version,sha256=sha256(instalar.read_bytes()).hexdigest(),pasos=pasos,historial=criterio)

if __name__=='__main__':
    print(json.dumps([prueba(f) for f in sys.argv[1:] or [base/'FRANKY-53.sh']],ensure_ascii=False,indent=2))
