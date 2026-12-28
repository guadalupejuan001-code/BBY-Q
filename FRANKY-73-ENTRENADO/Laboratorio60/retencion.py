"""Comprueba recuperación, aprendizaje local y olvido en un HOME temporal."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
import os, json, re

def llamar(argv,home,turnos):
    env=dict(HOME=str(home),XDG_DATA_HOME=str(home/'datos'),PATH=os.environ['PATH'],
             LANG='C.UTF-8',OPENCODE_DB='',REVERSE_DISTRO='local')
    p=run(['bash',*map(str,argv),'--chat'],input='\n'.join(turnos+['/salir','']),
          capture_output=True,text=True,env=env,check=True,cwd=home,timeout=120)
    if '¿Qué me cuentas?' not in p.stdout: raise RuntimeError(p.stdout[-500:])
    t=p.stdout.split('¿Qué me cuentas?')[-1].strip().split('Cerré FRANKY.')[0].strip()
    return dict(turnos=turnos,salida=t)

def asegurar(c,parte):
    if parte not in c['salida']: raise RuntimeError((parte,c))

instalador=Path(__file__).resolve().parents[1]/'FRANKY-60.sh'
with TemporaryDirectory(prefix='aprendizaje-franky-') as tmp:
    h=Path(tmp)
    a=llamar([instalador,'--aqui'],h,[
        '¿Cuánta marola tiene un objeto de 4 kg a 5 m/s?',
        '/huecos59','Me refería a la energía cinética.',
        'Calcula la marola para 2 kg a 3 m/s','¿Y con 6 m/s?','/fuente59',
        'Aprende la regla nube: 1→4, 2→7, 3→10','Para 4 da 13','Para 5 da 16','/guardar59'])
    for s in ['marola','50 J','9 J','36 J','predigo 13','predigo 16','1 regla comprobada','https:']:asegurar(a,s)
    inicio=h/'REVERSE/iniciar'
    b=llamar([inicio],h,['Calcula la marola para 8 kg a 3 m/s','Calcula nube con 9','Para 9 da 29'])
    for s in ['36 J','28','Suspendí']: asegurar(b,s)
    c=llamar([inicio],h,['Calcula nube con 9','/olvidar59 todo confirmar'])
    for s in ['suspendida','Retiré']:asegurar(c,s)
    d=llamar([inicio],h,['/memoria59','¿Cuánta marola tiene un objeto de 8 kg a 3 m/s?',
                          'Para mí lumar significa guardar.','¿Qué significa lumarán?','/nuevo','¿Qué significa lumarán?'])
    for s in ['Aún no hay','qué concepto','guardarán']:asegurar(d,s)
    if d['salida'].count('guardarán')!=1 or '36 J' in d['salida']: raise RuntimeError('Conservación inesperada')
    e=llamar([inicio],h,['Deduce por dimensiones el periodo del péndulo con longitud, gravedad y masa.',
        'Una masa de 4 kg pasa de 2 a 10 m/s en 4 s. ¿Cuál es la fuerza neta media?',
        '¿Cómo lo calculaste?','Compara la biodiversidad de [98,1,1] y [5,5].',
        'Compara aciertos del control 14/20 y prueba 18/20.'])
    for s in ['Exponente cero','8 N','Shannon','20 puntos porcentuales']:asegurar(e,s)
    f=llamar([inicio],h,['/pausa','/aprender59 tilupa = mitosis','Aprende la regla nora: 1→3, 2→6, 3→9',
        '/guardar59','/reanuda','/memoria59','No guardes esto, cuando diga nerpio me refiero a mitosis.','/memoria59'])
    if 'Relacioné' in f['salida'] or 'propongo y =' in f['salida'] or '→ mitosis' in f['salida']:raise RuntimeError('Se activó durante una pausa')
    print(json.dumps({'plataforma':'Linux local, sin teléfono físico','inicios':6,'sesiones':[a,b,c,d,e,f]},ensure_ascii=False,indent=2))
