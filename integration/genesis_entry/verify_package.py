"""Test the installed zipapp in a new user data directory, then move it."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def run(folder):
    meta=json.loads((folder/'runtime.json').read_text())
    def check():
        return hashlib.sha256((folder/'BBYQ.sqlite').read_bytes()).hexdigest()
    assert check()==meta['seed_sha256']
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        env=dict(HOME=str(root), XDG_DATA_HOME=str(root/'data'), PATH=os.environ['PATH'], LC_ALL='C.UTF-8')
        def invoke(*args,stdin=None):
            return subprocess.check_output([sys.executable,folder/'BBYQ.pyz',*args],input=stdin,
                                           cwd=root,env=env,timeout=60,text=True)
        def query(*args):
            return json.loads(invoke(*args))
        assert 'resultado 24' in invoke('demo')
        assert not (root/'data').exists()
        assert 'Paso 1 ' in invoke('dialogo','X',stdin='¿Qué pasó primero?\n/nota siguiente revisar el coste\n/salir\n')
        assert query('abrir','Otra','--event','cell:0')['turns']==0
        assert query('notas','Otra')=={}
        folder=Path(shutil.copytree(folder,root/'moved'))
        r=invoke('dialogo','X',stdin='/ver siguiente\n¿Y después?\n/salir\n')
        assert 'revisar el coste' in r and 'Paso 2 ' in r
        assert query('estado','Otra')['step'] is None
        assert query('estado','X')['step']==1
        assert len(query('dialogos'))==30
        assert query('conversar','X','Me siento frustrado por el proyecto')['status']=='ask'
        assert query('conversar','Otra','Quiero un consejo')['status']=='ask'
        reply=query('conversar','X','Solo quiero que me escuches')
        assert 'Te escucho.'in reply['text'] and reply['name']=='empatia'
        advice=query('conversar','X','Corrijo, quiero un consejo')
        assert advice['changes']==1 and 'Podrías empezar'in advice['text']
        assert query('conversar','Otra','Hoy me siento cansada')['fields']['vivencia']=='cansada'
        assert query('estado','X')['step']==1 and query('estado','Otra')['step']is None
        assert query('nuevo-tema','X')['status']=='reset'
        assert query('conversar','X','Solo quiero que me escuches')['status']=='ask'
        assert query('entender','Estoy cansada. Quiero ayuda desconocida.')['status']=='abstain'
        assert query('entender','Estoy cansada. Quiero un consejo. Solo quiero que me escuches.')['status']=='clarify'
        assert query('entender','Primero hablamos de la escuela y después de la plaza. Volvamos al segundo tema.')['text'].startswith('Retomemos la plaza.')
        assert query('entender','Isa propone empezar a las 26. Pablo prefiere empezar a las 12.')['status']=='abstain'
        assert 'Te escucho.' in invoke('dialogo','X',stdin='/nuevo\nEstoy alegre\nSolo quiero que me escuches\n/salir\n')
        assert query('conversar','Otra','Ando inquieta por un cambio')['status']=='ask'
        assert 'Te escucho.'in query('conversar','Otra','que me oigas')['text']
        assert 'coinciden'in query('entender','Nora cree que la reunión es en el teatro. La nota de la reunión dice el mismo teatro.')['text']
        assert '10 min.'in query('entender','Para practicar tengo veinte minutos. Me piden al menos treinta minutos.')['text']
        assert len(query('criterios'))==30
        assert query('revisar','X','sintesis','{"minimo":2,"favor":3}')['missing']==['contra']
        assert query('revisar','Otra','sintesis','{"minimo":1,"favor":0}')['status']=='ask'
        assert query('completar','X','{"contra":0}')['verdict']=='respaldada'
        assert query('completar','Otra','{"contra":1}')['verdict']=='contradicha'
        assert query('rectificar-dato','X','{"contra":2}')['verdict']=='conflicto'
        assert query('evaluar','respaldo','{"fuente_vigente":false}')['verdict']=='sin_respaldo'
        assert query('evaluar','sintesis','{"favor":0,"contra":true,"minimo":1}')['status']=='abstain'
        report=query('comprobar','Comprueba si la sede es Lima. Según Ana, la sede es Lima. Según Ivo, la sede es Quito.')
        assert report['verdict']=='conflicto' and report['counts']==dict(favor=1,contra=1,minimo=1)
        assert 'Te escucho.' in query('conversar','X','Ando bajoneado por lo del trabajo, ¿me oyes un rato?')['text']
        assert query('conversar','X','Corrijo, quiero un consejo.')['changes']==1
        assert query('estado','X')['step']==1 and query('estado','Otra')['step']is None
        s=query('auditar')
        invoke('demo')
        assert query('auditar')==s and s['skill']==945
        stats=query('progreso')
        assert (stats['total'],stats['partial'],stats['exercise_only'],stats['complete'])==(625,287,338,0)
        assert len(query('progreso','detalle')['items'])==625 and len(query('flujos'))==20
        assert len(query('planes'))==30
        assert len(query('frases'))==30
        assert len(query('cuanticas'))==20
        assert query('cuantica','bloch','[1,0,0,1]')['values']==[0,2,0,2]
        assert query('cuantica','medir','[0,0,0,0]')['status']=='abstain'
        assert query('cuantica','medir','[1,2,false,1]')['status']=='abstain'
        assert query('cuantica','ruido','[1,2,0,1,1,2]')['status']=='abstain'
        assert query('circuito','{"n":2,"puertas":[["CX",0,0]]}')['status']=='abstain'
        gates='{"n":2,"puertas":[["H",0],["CX",0,1]]}'
        assert query('circuito',gates)['pesos']==[1,0,0,1]
        assert 'Entrelazado' in invoke('dialogo','X',stdin='/circuito '+gates+'\n/salir\n')
        code=query('cuantica','codificar','[1,0,0,1]')['values']
        assert query('recuperar-cubit',json.dumps(code))['logico']==[1,0,0,1]
        for wire in range(3):
            damaged=[0]*16
            bit=1<<(2-wire)
            damaged[2*bit]=damaged[2*(7^bit)+1]=1
            fixed=query('recuperar-cubit',json.dumps(damaged))
            assert fixed['cable']==wire and fixed['logico']==[0,1,-1,0]
        assert query('recuperar-cubit',json.dumps([1,0,1,0]+[0]*12))['status']=='abstain'
        phase=query('circuito','{"n":2,"puertas":[["H",0],["CX",0,1],["H",1]]}')
        product=query('circuito','{"n":2,"puertas":[["H",0],["H",1]]}')
        assert phase['pesos']==product['pesos']==[1]*4
        assert phase['entrelazado'] and not product['entrelazado']
        sample='En mover quiero pasar de inicio a depositada sin usar abrir.'
        assert query('interpretar',sample)['text']=='mover | inicio | depositada | abrir'
        assert query('trazar',sample)['route']['coste']==10
        assert query('trazar',sample.replace('abrir','avanzar'))['route']['situacion']=='sin_ruta'
        assert query('trazar',sample.replace('abrir','borrar'))['status']=='abstain'
        assert query('interpretar','Texto desconocido.')['status']=='abstain'
        assert query('frase','traducir','Emma got 13 boxes of pencils in Lima.')['status']=='abstain'
        assert 'coste 10' in invoke('dialogo','X',stdin='/trazar '+sample+'\n/salir\n')
        assert query('interpretar','Para Eva el mínimo es 70 puntos. Su resultado fue 70.')['text'].endswith('alcanza el mínimo de 70.')
        assert query('frase','pasado','Hoy Luis va a vivir en Madrid. Ayer también.')['status']=='abstain'
        trip=dict(inicio=['inicio'],meta=['depositada'])
        def route(**change):return query('plan','mover',json.dumps(dict(trip,**change)))
        initial=route()
        assert initial['coste']==7 and initial['acciones']==['avanzar','subir','tomar','volver','abrir','pasar','dejar']
        assert route(bloqueadas=['abrir'])['coste']==10
        assert route(costes={'rodear':1})['coste']==5
        assert route(bloqueadas=['abrir','rodear'])['situacion']=='sin_ruta'
        assert route(inicio=['depositada'])['situacion']=='logrado'
        assert route(meta=['desconocida'])['status']=='abstain'
        assert route(sin=['depositada'])['status']=='abstain'
        assert route(costes={'rodear':0})['status']=='abstain'
        assert query('efectos','mover')['tomar']['agrega']==['llave']
        example_plan=root/'route.json'
        example_plan.write_text(json.dumps(trip))
        assert query('plan-archivo','mover',example_plan)==initial
        assert 'coste 7' in invoke('dialogo','X',stdin='/plan mover '+json.dumps(trip)+'\n/salir\n')
        request=dict(consulta=trip,pasos=1,observado=['centro','llave'])
        example_plan.write_text(json.dumps(request))
        change=query('continuar-plan','mover',example_plan)
        assert change['discrepancia'] and change['restante']['acciones']==['abrir','pasar','dejar']
        task=dict(plan='mover',consulta=trip,id='a',urgencia=5,impacto=5,plazo=1)
        example_plan.write_text(json.dumps(dict(tope=7,tareas=[task,dict(task,id='b',urgencia=9,
                consulta=dict(trip,bloqueadas=['abrir']))])))
        assert query('priorizar-planes',example_plan)['elegidas']==['a']
        assert len(query('decisiones'))==20
        options=[dict(id='A',minutos=5,tope=5,urgencia=2,impacto=3,plazo=5),
                 dict(id='B',minutos=5,tope=6,urgencia=3,impacto=4,plazo=1),
                 dict(id='C',minutos=9,tope=5,urgencia=9,impacto=9,plazo=0)]
        choice=query('elegir','prioridad',json.dumps(options))
        assert choice['elegidas']==['B'] and choice['detalle'][2]['admisible'] is False
        assert query('elegir','prioridad',json.dumps(options[2:]))['elegidas']==[]
        assert query('elegir','prioridad',json.dumps([options[0]]*2))['status']=='abstain'
        tied=options+[dict(options[1],id='D')]
        assert query('elegir','prioridad',json.dumps(tied))['elegidas']==['B','D']
        assert "Elegidas ['B']" in invoke('dialogo','X',stdin='/elegir prioridad '+json.dumps(options)+'\n/salir\n')
        case=root/'prueba.json'
        case.write_text(json.dumps(options))
        assert query('elegir-archivo','prioridad',case)==choice
        request=dict(mapa=dict(inicio='base',usa=[['app','base']],cubre=[['A','app'],['B','base']]),
                     historial=[dict(prueba='A',pasa=k) for k in [1,0]],opciones=options)
        case.write_text(json.dumps(request))
        combined=query('priorizar-pruebas',case)
        assert combined['regresiones']==['A'] and combined['elegidas']==['A'] and combined['preferencia']
        options[0]['minutos']=10
        case.write_text(json.dumps(request))
        assert query('priorizar-pruebas',case)['elegidas']==['B']
        options.pop(0)
        case.write_text(json.dumps(request))
        assert query('priorizar-pruebas',case)['status']=='abstain'
        assert len(query('mapas'))==20
        links=dict(inicio='A',requiere=[['B','C'],['A','B'],['B','A'],['A','B'],['N','Z']])
        decision=query('mapa','dependencias',json.dumps(links))
        assert decision['nodos']==['B','C'] and decision['pasos']==[['A','B','C']]
        assert decision['regla']['izquierda'][0]['pasos']=='uno_o_mas'
        graph=root/'mapa.json'
        graph.write_text(json.dumps(links))
        assert query('mapa-archivo','dependencias',graph)==decision
        assert query('mapa','dependencias','{"inicio":"A","requiere":[["A"]]}')['status']=='abstain'
        assert "Resultado ['B', 'C']" in invoke('dialogo','X',stdin='/mapa dependencias '+json.dumps(links)+'\n/salir\n')
        assert len(query('series'))==20
        rows=[dict(prueba=key,pasa=v)for key,v in zip('ABAAB',[1,1,0,0,1])]
        answer=query('serie','regresion',json.dumps(rows))
        assert answer==dict(status='answer',outputs=[0,0,1,0,0],topic=['VI-41'])
        assert query('serie','regresion','[{"prueba":"X","pasa":2}]')['status']=='abstain'
        example=root/'ejemplo.csv'
        example.write_text('pasa,prueba\n1,A\n1,B\n0,A\n0,A\n1,B\n')
        assert query('serie-csv','regresion',example)==answer
        assert '[0, 0, 1, 0, 0]'in invoke('dialogo','X',stdin='/serie regresion '+json.dumps(rows)+'\n/salir\n')
        assert query('flujo','sentido','["dinero","el","banco","parque","banco"]')['outputs']==['_','_','entidad','_','asiento']
        assert query('flujo','suma','["11","00"]')['outputs']==['0','1']
        assert query('flujo','puertas','["H","Z","H","P0"]')['outputs']==['_','_','_','0.0']
        assert query('flujo','patrones','["a","z"]')==dict(status='abstain',outputs=None)
        assert query('auditar')==s
        batches=query('lotes')
        assert batches['sizes']==[11]+[20]*27+[10] and batches['total']==625
        assert query('habilidad','II-17','[7,4,25]')['value']==1
        assert query('habilidad','IV-17',json.dumps('Eva dibuja luna para Leo'))['value']=='Eva draws luna for Leo'
        assert query('habilidad','IV-17',json.dumps('Eva canta luna para Leo'))['status']=='abstain'
        assert query('habilidad','VI-02')['example']
        observations='[[[3,0],3],[[5,0],5],[[1,0],1]]'
        assert query('seleccionar',observations,'[4,2]')['status']=='abstain'
        request=query('seleccionar',observations,'[4,2]','[[7,0],[4,5],[6,3]]')
        assert request['status']=='ask' and request['query'] in [[4,5],[6,3]]
        selected=query('seleccionar','[[[3,4],7],[[5,7],12],[[1,2],3],[[6,1],7]]','[8,9]')
        assert selected['value']==17 and selected['confidence'] is None and selected['scanned']==561
        assert query('seleccionar','[[[3,0],31000],[[5,0],5],[[1,0],1]]','[4,2]')['reason']=='no_match'

        assert query('predict','unit:II-17','[[7,4,25],[7,4,30]]')==[1,0]
        assert query('auditar')==s
        assert query('habilidad','II-09')['exercise_only']
        assert query('usar','equipo','["equipo=Bruma zona rural","ausente","equipo=A equipo=B"]')==['Bruma',None,None]
        assert query('usar','equipo','["equipo=Ala-Verde","zona equipo=Sol-De-Mar","equipo=Nube.X","equipo=Luz-"]')==['Ala-Verde','Sol-De-Mar',None,None]
        assert query('usar','cambios','["81 14 nueva/ruta.rs","6 2 ejemplo"]')==['rs +81 -14',None]
        assert query('usar','funcion','["    def _variable7(foo):","def sin_cierre"]')==['_variable7',None]
        assert query('usar','fecha','["09/04/2041"]')==['2041-04-09']
        support=[['zona sur turno=4 equipo=Mar','Mar'],['zona este turno=5 equipo=Sol','Sol'],
                 ['zona norte turno=8 equipo=Nube','Nube']]
        goal='equipo=Rojo turno=8'
        q='turno=12 equipo=Luz zona norte'
        assert query('relacionar',json.dumps(support),json.dumps(goal))['status']=='abstain'
        query_result=query('relacionar',json.dumps(support),json.dumps(goal),json.dumps(['zona oeste turno=10 equipo=Agua',q]))
        assert query_result['query']==q
        assert query('relacionar',json.dumps(support+[[q,'Luz']]),json.dumps(goal))['value']=='Rojo'
        audit_file=root/'diagnosis.json'
        a=[[f'zona norte turno={j} equipo=Sol','Sol'] for j in range(10,18)]
        b=[[f'grupo=Sol zona libre turno={j}','Sol'] for j in range(21,29)]
        audit_file.write_text(json.dumps(a+b))
        bias=query('diagnosticar','equipo',audit_file)
        assert bias['familiar_minus_changed']==1 and bias['lower_performance']=='changed'
        assert query('auditar')==s
        assert query('notas','X')=={'siguiente':'revisar el coste'}
        sample='[[22,20,30,20,0,0,0,0]]'
        assert query('predict','page:s12',sample)==[42]
        assert query('predict','page:revision-01',sample)==[43]
        observations='[[11,7,9,28,18],[2,3,19,9,5],[28,13,31,9,41],[20,24,30,22,45],[24,18,28,24,43],[8,27,32,25,35]]'
        recovered=query('contrastar',observations,'[22,20,30,20]')
        assert recovered['value']==43 and recovered['selected']=='page:revision-01'
        assert recovered['confidence'] is None and query('auditar')==s
        # Both models agree outside the changed interval. A single observed
        # difference can rule out the parent but cannot certify a revision.
        hidden=[[-18,15,-14,-24,-216],[10,21,17,-30,-920],[-3,-20,-8,-26,1088],[6,-3,-17,27,-366]]
        target='[-18,3,-1,5]'
        assert query('inferir',json.dumps(hidden),target)['value']==66
        ambiguous=query('contrastar',json.dumps(hidden),target)
        assert ambiguous['status']=='abstain' and ambiguous['confidence'] is None
        assert ambiguous['reason']=='indistinguishable_revisions' and ambiguous['value'] is None
        assert 'page:revision-04' in ambiguous['compatible_models']
        assert query('contrastar',json.dumps(hidden),target,'[[1,0,1,22]]')['status']=='abstain'
        probe=query('contrastar',json.dumps(hidden),target,'[[1,0,1,22],[1,0,1,4]]')
        assert probe['status']=='ask' and probe['query']==[1,0,1,4] and probe['value'] is None
        hidden.append([1,0,1,4,-1])
        assert query('contrastar',json.dumps(hidden),target)['value'] is None
        hidden.append([1,2,3,4,19])
        confirmed=query('contrastar',json.dumps(hidden),target)
        assert confirmed['value']==63 and confirmed['selected']=='page:revision-04'
        assert query('auditar')==s
        import random
        rng=random.Random(495281)
        pairs=rng.sample([[x,y]for x in range(24)for y in range(24)],128)
        rows=[[v,v[0]*v[1]+v[1]] for v in pairs]
        exercise=dict(name='nueva',prompt='Prueba privada de dos factores',kind='integer',
                fields=['veces','cantidad'],signed=False,train=rows[:64],exam=rows[64:80],
                transfer=rows[80:112],restart=rows[112:],
                rights=dict(origin='prueba',license='own-synthetic',approved=True))
        path=root/'nueva.json'
        def reject(lesson):
            path.write_text(json.dumps(lesson))
            bad=subprocess.run([sys.executable,folder/'BBYQ.pyz','practicar',path],
                               cwd=root,capture_output=True,env=env,timeout=60,text=True)
            assert bad.returncode==2 and 'Traceback' not in bad.stderr,bad
            assert query('auditar')==s
        reject(dict(exercise,rights=dict(exercise['rights'],approved=False)))
        reject(dict(exercise,exam=rows[:16]))
        reject(dict(exercise,restart=rows[112:127]+[[rows[-1][0],-8001]]))
        path.write_text(json.dumps(exercise))
        own=query('practicar',path)
        assert own['restart_correct']==16 and own['transfer_correct']==32
        assert query('habilidad','local-nueva','[25,4]')['value']==104
        assert query('lotes')==batches and query('auditar')['skill']==s['skill']+1
        assert query('notas','X')=={'siguiente':'revisar el coste'}
        before_new=query('auditar')
        invoke('dialogo','X',stdin='/aprender duda\npropios\n/cancelar\n/salir\n')
        assert query('auditar')==before_new
        guide='/aprender destino\npropios\nenvio=7 destino=Quito canal=eco\nQuito\nenvio=8 destino=Lima canal=sol\nLima\nenvio=9 destino=Roma canal=mar\nRoma\nenvio=10 destino=Oslo canal=alto\norden corta canal=luz destino=Tokio envio=11\n\nTokio\nTokio\ndestino=Paris envio=12\nParis\ndestino=Lyon envio=13\nLyon\ndestino=Guayaquil envio=14\nGuayaquil\ndestino=Madrid envio=15\nMadrid\nfecha alta destino=Sevilla envio=16 zona A\nSevilla\ncanal azul envio=18 destino=Huelva\nHuelva\nruta=17 destino=Quito pais=Ecuador\nQuito\nid=88 entrega destino=Managua zona=Oeste\nManagua\n/salir\n'
        text=invoke('dialogo','X',stdin=guide)
        assert 'Aprendizaje guardado en texto:destino' in text and 'Prueba propuesta' in text,text
        assert query('usar','destino',json.dumps(['envio nuevo destino=Granada id=89','sin destino']))==['Granada',None]
        assert query('auditar')['skill']==before_new['skill']+1
        assert query('notas','X')=={'siguiente':'revisar el coste'}
        assert check()==meta['seed_sha256']
        return dict(assisted_reopened=True,diagnosis=bias,request_example=query_result,selection=selected,query_selected=request,new_practice=own,failed_practice_rollbacks=3,batches=batches,unknown_cue_rejected=True,source=meta['head'],seed=check(),qualified=s,revision=recovered,dialogue_reopened=True,
                    ambiguous=ambiguous,discriminator=probe,resolved=confirmed,
                    isolated_notes=True,package_relocated=True,disposable_demo=True,retained_models=s['skill'])


if __name__=='__main__':
    result=run(Path(sys.argv[1]).resolve())
    out=Path(__file__).resolve().parents[2]/'build/genesis/package-evidence.json'
    out.parent.mkdir(exist_ok=True,parents=True)
    out.write_text(json.dumps(result,indent=2)+'\n')
    print('GENESIS_PACKAGE_PASS',result)
