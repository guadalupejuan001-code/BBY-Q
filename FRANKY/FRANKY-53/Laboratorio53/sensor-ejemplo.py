"""Aprendizaje por mediciones en un perfil temporal de FRANKY 53.
Ejecutar con python3 Laboratorio53/sensor-ejemplo.py desde el paquete completo.
Se usa la posición final de un ciclo, descrita únicamente en el lado externo.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, subprocess, os, random, hashlib

if not __debug__:
    raise RuntimeError('Ejecuta sin -O y sin PYTHONOPTIMIZE.')

raiz=Path(__file__).resolve().parents[1]
def observar(xs):
    s=0
    for c in xs:
        s=(3*s+c)%7
    return s

def hablar(lanzador,env):
    with subprocess.Popen(['bash',lanzador,'--sensor42','ciclo'],env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,bufsize=1) as proc:
        def decir(obj):
            print(json.dumps(obj,separators=(',',':')),file=proc.stdin,flush=True)
        cadenas=[list(map(int,bin(k)[3:])) for k in range(2,16)]
        decir({'ajuste':[[x,observar(x)] for x in cadenas]})
        consultas=0
        for linea in proc.stdout:
            d=json.loads(linea)
            if 'medir' in d:
                x=d['medir']
                assert 1<=len(x)<=32 and all(s in (0,1) for s in x)
                decir({'y':observar(x)})
                consultas+=1
            elif 'estado' in d:
                proc.stdin.close()
                assert proc.wait(timeout=30)==0
                return dict(d,preguntas=consultas)
            elif 'cierre' in d:
                azar=random.Random(42762)
                xx=[[azar.randrange(2) for _ in range(50+i)] for i in range(48)]
                decir({'cierre':d['cierre'],'control':[[x,observar(x)] for x in xx]})
            else:
                raise ValueError('Mensaje desconocido')
        raise RuntimeError('Se interrumpió el ensayo de la fuente.')
def main():
    with TemporaryDirectory() as home:
        env=dict(os.environ,HOME=home,XDG_DATA_HOME=home+'/datos',OPENCODE_DB='',REVERSE_DISTRO='local')
        iniciar=Path(home)/'REVERSE/iniciar'
        def ejecutar(archivo,*args,entrada=''):
            r=subprocess.run(['bash',archivo,*args],env=env,text=True,capture_output=True,input=entrada,cwd=home,timeout=90)
            assert r.returncode==0,(r.stdout[-200:],r.stderr[-200:])
            return r.stdout
        instalador=raiz/'FRANKY-53.sh'
        sha=hashlib.sha256(instalador.read_bytes()).hexdigest()
        s=ejecutar(instalador,'--aqui','--chat',entrada='/crear42\n/crear42\n/flujo\n/ensayo42\n/salir\n')
        assert 'Operación U1 guardada' in s and 'Equivalente a U1' in s and s.count('equivalente a O')>=4
        archivo=Path(home)/'REVERSE/memoria/aprendizaje.json'
        previo=json.loads(archivo.read_text())
        assert previo['flujo35']['logros']==1
        primero=hablar(iniciar,env)
        assert '48/48' in primero['mensaje'] and 'U2 guardada' in primero['mensaje']
        actual=archivo.read_bytes()
        segundo=hablar(iniciar,env)
        assert segundo['estado']=='equivalente' and actual==archivo.read_bytes()
        prueba=[1,0,1,1]*1000
        orden='/operacion42 U2 '+json.dumps(prueba,separators=(',',':'))
        chat=ejecutar(iniciar,'--chat',entrada=orden+'\n/salir\n')
        assert 'U2 · '+str(observar(prueba)) in chat
        perfil=json.loads(archivo.read_text())
        assert perfil['flujo35']==previo['flujo35']
        integridad=json.loads(ejecutar(iniciar,'--integridad').splitlines()[-1])
        assert integridad['edicion']==53 and integridad['estado']=='coincide'
        assert hashlib.sha256(instalador.read_bytes()).hexdigest()==sha
        print(json.dumps(dict(sha256=sha,sensor=primero,repeticion=segundo,ejecucionLarga=len(prueba),salida=observar(prueba),perfilTemporal=True,
         tablaPersonal=perfil['operaciones42']['propias'][0]['tabla'],perfilPuntos=perfil['flujo35']['puntos'],
         sesion=s.replace(home,'~'),integridad=integridad),indent=2,ensure_ascii=False))
if __name__=='__main__':
    main()
