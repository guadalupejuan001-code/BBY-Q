"""Verificación del paquete final con un perfil nuevo temporal. No utiliza la sesión de X."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os, subprocess, hashlib, json
base=Path(__file__).resolve().parents[2]
sh=base/'REVERSE-35.sh'
with TemporaryDirectory() as h:
    home=Path(h)
    root=home/'REVERSE'
    entorno=dict(os.environ, HOME=h,XDG_DATA_HOME=h+'/.local/share',OPENCODE_DB='')
    def lanzar(f,*args,lineas=()):
        r=subprocess.run(['bash',str(f),*args],input='\n'.join([*lineas,'/salir','']),text=True,capture_output=True,env=entorno,timeout=45)
        assert r.returncode==0,(r.returncode,r.stderr)
        return r.stdout.replace(h,'<hogar de prueba>')
    lanzar(sh,'--aqui','--prueba')
    def cli(*args,**kw):return lanzar(root/'iniciar',*args,**kw)
    integridad=json.loads(cli('--integridad'))
    assert integridad['estado']=='coincide' and integridad['edicion']==35 and integridad['esperados']==integridad['revisados']
    def estado():return json.loads((root/'memoria/aprendizaje.json').read_bytes())['flujo35']
    pasos=[]
    def paso(nombre,cmds,puntos,racha):
        r=cli('--chat',lineas=cmds)
        f=estado()
        assert (f['puntos'],f['racha'])==(puntos,racha),r
        pasos.append(dict(caso=nombre,entrada=cmds,salida=r,puntos=puntos,racha=racha))
        return f
    f=paso('Tres tandas independientes de la misma tarea en una orden',[
        '¿Cuál es tu propósito?', '/codigo js suma','/serie [[[2,3],5]] | [[[4,5],9]] | [[[7,8],15]]','/flujo'],6,3)
    assert [r['valor'] for r in f['recientes']]==[1,2,3]
    igual=paso('Duplicado en otro lenguaje, referencia incorrecta y un elogio',[
        '/codigo python suma','/probar [[[2,3],5]]','/probar [[[4,5],12]]','me sirvió','/flujo'],6,3)
    assert igual==f
    paso('Continuación de la tarea al cambiar de lenguaje',[
        '/codigo python suma','/probar [[[-5,9],4]]','/flujo'],10,4)
    paso('Otra función empieza de nuevo',[
        '/codigo js cuenta','/probar [[[8,9],2]]','/flujo'],11,1)
    paso('Pausa, reanudación y exploración interna',[
        '/pausa','/investiga','/reanuda','/investiga','/flujo'],11,0)
    paso('Tres referencias posteriores a una hipótesis ya fijada',[
        'ejemplos delta 0 0 0; 1 0 1; 0 1 1; 1 1 2; 0 2 2','ejemplo delta -1 -2 -3','ejemplo delta 0 -1 -1','ejemplo delta -1 -1 -2','ejemplo delta 1 2 3','/flujo'],17,3)
    assert estado()['minutos']==180
    memoria=root/'memoria/aprendizaje.json'
    original=memoria.read_bytes()
    demostracion=cli('--ensayo35')
    ensayo=json.loads(cli('--ensayo35','--json'))
    assert ensayo['verificadas']==34 and ensayo['porTransferencia']==2 and ensayo['ensayo']
    assert '34 de 36' in demostracion and memoria.read_bytes()==original
    archivo=base/'codigo35/app/datos/ensayo35.json'
    lote=json.loads(cli('--lote35',str(archivo)))
    assert lote['verificadas']==34 and lote['puntosNuevos']==34 and estado()['puntos']==51
    primero=estado()
    repeticion=json.loads(cli('--lote35',str(archivo)))
    assert repeticion['directas']==34 and repeticion['puntosNuevos']==0 and estado()==primero
    f=home/'con otras muestras.json'
    f.write_bytes(subprocess.check_output(['node',str(base/'codigo35/pruebas/lote35.mjs'),'3501']))
    segundo=json.loads(cli('--lote35',str(f)))
    assert segundo['directas']==34 and segundo['puntosNuevos']==68 and estado()['puntos']==119
    sesion=cli('--chat',lineas=['/usar35 faro [4,1,3]','/flujo'])
    assert '32 según' in sesion and 'Continuidad alta' in sesion and len(json.loads(memoria.read_bytes())['destrezas35'])==34,sesion
    def resumen(obj):return {k:v for k,v in obj.items() if k!='tareas'}
    paralelo=dict(demo=demostracion,memoriaIntactaTrasDemo=True,primeraVez=resumen(lote),repeticion=resumen(repeticion),otrasMuestras=resumen(segundo),sesion=sesion)
    informe=dict(paralelo=paralelo,entorno='Linux x86-64. Instalación temporal aislada.',sha256=hashlib.sha256(sh.read_bytes()).hexdigest(),integridad=integridad,pasos=pasos)
    print(json.dumps(informe,ensure_ascii=False,indent=2))
