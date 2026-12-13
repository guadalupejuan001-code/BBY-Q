"""Single public Linux entry. No legacy runtime discovery or fallbacks."""
import argparse
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'integration/genesis_skills'))
from bbyq_i5 import Engine, main as skills_main
from continual_graph import checkpoint, inventory, reconcile
from focus_i6 import restate
from review_i6 import infer
from lesson_i6 import discover
from revision_i7 import revise,recall,revisions
import practice_i8
import induction_i9
import flow_i10
import series_i11
import links_i12
import decision_i13
import plans_i14
import phrases_i15
import amplitudes_i16
import dialogues_i17
import evidence_i18
from memory import Session, list_sessions


def state_path():
    if os.environ.get('BBYQ_DB'):
        return Path(os.environ['BBYQ_DB']).expanduser()
    home = Path(os.environ.get('XDG_DATA_HOME') or Path.home()/'.local/share')
    return home/'bbyq'/'genesis.sqlite'


def ensure(path, seed, expected):
    if path.is_symlink():
        raise ValueError('Se requiere un archivo de trabajo propio')
    if not path.exists():
        if not seed.is_file():
            raise ValueError('Falta el grafo inicial. Indica --seed o ejecuta ./bbyq entrenar')
        path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        try:
            checkpoint(seed, path, expected=expected)
        except FileExistsError:
            if not path.is_file():
                raise
    if seed.exists() and path.samefile(seed):
        raise ValueError('Usa una copia de trabajo distinta de la base inicial')
    if not path.is_file():
        raise ValueError('La memoria debe ser un archivo regular')
    with Engine(path) as g:
        g.node('language:cursor')
        g.node('policy:cell')


def status_line(st):
    position = 'sin iniciar' if st['step'] is None else f"paso {st['step']+1}/{st['length']}"
    return f"{st['name']}  ·  {st['episode']}  ·  {position}  ·  {st['turns']} respuestas"


def history_line(row):
    if row['op']=='note':
        return f"Nota [{row['note_key']}] {row['value']}"
    return f"X  {row['question']}\nBBY Q  {row['answer'] or 'Sin respuesta verificada.'}"


def interactive(s, episode):
    st = s.open(episode)
    print('BBY Q · Genesis  / ', status_line(st))
    if st['last_answer']:
        print('Última respuesta ·', st['last_answer'])
    notes = s.notes()
    if notes:
        print('Notas de esta sesión ·', ', '.join(notes))
    print('Prueba «¿Qué pasó primero?», «¿Y después?» o «¿Y al final?».')
    if s.g.has('focus:episode'):
        print('Prueba «¿Dónde fallaste?» o «¿Qué paso costó más?». /decir en repite el paso en inglés.')
    if s.g.has(induction_i9.POLICY):
        print('Para enseñar una transformación escribe /aprender nombre. Para probarla, /usar nombre texto.')
    if s.g.has('stream:patrones'):
        print('Escribe /progreso para consultar el catálogo o /flujos para ver los procedimientos.')
    if s.g.has('evidence:respaldo'):
        print('Prueba «Comprueba si la sede es Lima. Según Ana, la sede es Lima.» o consulta /criterios.')
    if s.g.has('talk:empatia'):
        print('Prueba «Me siento frustrado por el proyecto» y luego «Solo quiero que me escuches».')
        print('Usa «Corrijo, quiero un consejo» para cambiar la petición o /nuevo para cambiar de tema.')
    if s.g.has('amp:bloch'):
        print('Prueba /cuanticas o /circuito {"n":2,"puertas":[["H",0],["CX",0,1]]}.')
    if s.g.has('phrase:objetivo'):
        print('Escribe /frases, /interpretar seguido de una frase o /trazar seguido de una meta.')
    if s.g.has('plan:mover'):
        print('Escribe /planes para ver los entornos que aprendí a planificar.')
    if s.g.has('choice:prioridad'):
        print('Escribe /decisiones para comparar opciones con restricciones.')
    if s.g.has('paths:dependencias'):
        print('Escribe /mapas para consultar las relaciones que puedo seguir.')
    if s.g.has('series:regresion'):
        print('Escribe /series para consultar las tablas que puedo analizar.')
    print('Guardo el diálogo y las notas en este equipo. /ayuda muestra los comandos.')
    while True:
        try:
            text = input('X > ').strip()
            if not text or text=='/salir':
                break
            if text=='/ayuda':
                print('/estado · /nota clave texto · /ver clave · /notas · /historial [antes] · /decir normal|tecnico|en · /salir')
                print('/aprender nombre · /usar nombre texto · /habilidades')
                print('/progreso · /flujos · /flujo nombre símbolo símbolo ...')
                print('/series · /serie nombre tabla_JSON')
                print('/mapas · /mapa nombre mapa_JSON')
                print('/decisiones · /elegir nombre tabla_JSON')
                print('/planes · /plan nombre consulta_JSON · /efectos nombre')
                print('/frases · /interpretar TEXTO · /frase NOMBRE TEXTO · /trazar TEXTO')
                print('/cuanticas · /cuantica NOMBRE VECTOR · /circuito JSON · /recuperar-cubit VECTOR')
                print('/dialogos · /entender TEXTO · /escuchar NOMBRE TEXTO · /nuevo')
                print('/criterios · /evaluar NOMBRE JSON · /revisar NOMBRE JSON · /completar JSON · /rectificar-dato JSON · /comprobar TEXTO')
            elif text=='/criterios':
                for k,v in evidence_i18.catalog(s.g).items():
                    print(k,'·',v['domain'],'·',', '.join(v['fields']))
            elif text.startswith(('/evaluar ','/comprobar ','/cotejar ')):
                op,raw=text[1:].split(maxsplit=1)
                args=raw.split(maxsplit=1)if op=='evaluar'else [raw]
                result=evidence_i18.command(s.g,op,args)
                print(result['text'])
                if result.get('basis'):print('Datos decisivos ·',', '.join(result['basis']))
            elif text.startswith(('/revisar ','/completar ','/rectificar-dato ')):
                op,raw=text[1:].split(maxsplit=1)
                result=evidence_i18.update(s,op,raw.split(maxsplit=1)if op=='revisar'else[raw])
                print(result['text'])
                if result.get('basis'):print('Datos decisivos ·',', '.join(result['basis']))
            elif text=='/dialogos':
                for name,row in dialogues_i17.command(s.g,'dialogos',[]).items():
                    print(name,'·',row['domain'])
            elif text=='/nuevo':
                print(dialogues_i17.respond(s,text,reset=True)['text'])
            elif text.startswith('/entender '):
                print(evidence_i18.respond(s,text.split(maxsplit=1)[1])['text'])
            elif text.startswith('/escuchar '):
                print(dialogues_i17.command(s.g,'escuchar',text.split(maxsplit=2)[1:])['text'])
            elif text=='/cuanticas':
                for name,row in amplitudes_i16.command(s.g,'cuanticas',[]).items():
                    print(name,'·',', '.join(row['inputs']),'·',row['domain'])
            elif text.startswith(('/cuantica ','/circuito ','/recuperar-cubit ')):
                cmd,*parts=text[1:].split(maxsplit=2 if text.startswith('/cuantica ')else 1)
                result=amplitudes_i16.command(s.g,cmd,parts)
                if result['status']!='answer':print(result['reason'])
                elif cmd=='circuito':
                    print('Pesos',result['pesos'],'· norma',result['norma'],'· amplitudes',result['estado'])
                    if 'entrelazado'in result:print('Entrelazado' if result['entrelazado'] else 'Separable')
                elif cmd=='recuperar-cubit':
                    print('Cable',result['cable'],'· cúbit lógico',result['logico'],'·',result['condicion'])
                else:print(result['outputs'],'·',result['domain'])
            elif text=='/frases':
                for name,domain in phrases_i15.command(s.g,'frases',[]).items():
                    print(name,'·',domain)
            elif text.startswith(('/interpretar ','/frase ','/trazar ')):
                args=text[1:].split(maxsplit=2 if text.startswith('/frase ') else 1)
                answer=phrases_i15.command(s.g,args[0],args[1:])
                if answer['status']!='answer':print(answer['reason'])
                elif 'route'in answer:
                    route=answer['route']
                    print(route['situacion'],'· coste',route['coste'],'·',route['acciones'])
                else:print(answer['text'])
            elif text=='/planes':
                for name,r in plans_i14.command(s.g,'planes',[]).items():
                    print(name,'·',r['domain'])
            elif text.startswith('/efectos '):
                print(plans_i14.command(s.g,'efectos',[text.split(maxsplit=1)[1]]))
            elif text.startswith('/plan '):
                _,name,raw=text.split(maxsplit=2)
                answer=plans_i14.command(s.g,'plan',[name,raw])
                if answer['status']=='answer':
                    print('Resultado',answer['situacion'],'· coste',answer['coste'],'·',answer['acciones'])
                else:
                    print(answer['reason'])
            elif text=='/decisiones':
                for name,r in decision_i13.command(s.g,'decisiones',[]).items():
                    print(name,'· id, '+', '.join(r['fields']),'·',r['domain'])
            elif text.startswith('/elegir '):
                _,name,raw=text.split(maxsplit=2)
                answer=decision_i13.command(s.g,'elegir',[name,raw])
                if answer['status']=='answer':
                    print('Elegidas',answer['elegidas'],'· regla',answer['regla'])
                else:
                    print(answer['reason'])
            elif text=='/mapas':
                for name,r in links_i12.command(s.g,'mapas',[]).items():
                    print(name,'·',', '.join(r['fields']),'·',r['domain'])
            elif text.startswith('/mapa '):
                _,name,raw=text.split(maxsplit=2)
                answer=links_i12.command(s.g,'mapa',[name,raw])
                if answer['status']=='answer':
                    print('Resultado',answer['nodos'],'· pasos',answer['pasos'])
                else:
                    print(answer['reason'])
            elif text=='/series':
                for name,r in series_i11.command(s.g,'series',[]).items():
                    layout=r['layout']
                    print(name,'·',', '.join([layout['group'],*layout['fields']]),'·',r['domain'])
            elif text.startswith('/serie '):
                _,name,raw=text.split(maxsplit=2)
                answer=series_i11.command(s.g,'serie',[name,raw])
                print(answer['outputs']if answer['status']=='answer'else answer['reason'])
            elif text=='/progreso':
                data=flow_i10.progress(s.g)
                print('Catálogo',data['total'],'· completas',data['complete'],'· evidencia acotada',data['partial'],
                      '· solo ejercicios',data['exercise_only'],'· sin prueba',data['without_test'])
            elif text=='/flujos':
                for name,description in flow_i10.command(s.g,'flujos',[]).items():
                    print(name,'·',description)
            elif text.startswith('/flujo '):
                _,name,*tokens=text.split()
                values=flow_i10.use(s.g,name,[tokens])[0]
                print(' '.join(values)if values is not None else 'Hay símbolos desconocidos para este procedimiento.')
            elif text=='/habilidades':
                print(', '.join(k[6:] for k in s.g.keys() if k.startswith('texto:')) or 'Sin relaciones aprendidas')
            elif text.startswith('/aprender '):
                induction_i9.assisted(s.g,text.split(maxsplit=1)[1])
            elif text.startswith('/usar '):
                _,name,raw=text.split(maxsplit=2)
                key='texto:'+name
                if not s.g.has(key):raise ValueError('Habilidad desconocida')
                value=induction_i9.use(s.g,key,[raw])[0]
                print(value if value is not None else 'No tengo evidencia suficiente para esta entrada.')
            elif text.startswith('/decir '):
                reply=restate(s,text.split(maxsplit=1)[1])
                print(reply['text'] or 'Falta evidencia.')
            elif text=='/estado':
                print(status_line(s.status()))
            elif text.startswith('/nota '):
                _,key,value = text.split(maxsplit=2)
                s.remember(key,value)
                print('Nota guardada en',s.name)
            elif text.startswith('/ver '):
                print(s.notes().get(text.split(maxsplit=1)[1],'No hay una nota con esa clave en esta sesión.'))
            elif text=='/notas':
                for key,value in s.notes().items():
                    print(key, '·', value)
            elif text=='/historial' or text.startswith('/historial '):
                parts = text.split()
                page = s.history(before=int(parts[1]) if len(parts)>1 else None)
                for row in page['rows']:
                    print(history_line(row))
                if page['before']:
                    print('Ver anteriores con /historial',page['before'])
            elif text.startswith('/'):
                print('Comando desconocido. Usa /ayuda.')
            else:
                if s.g.has('talk:empatia'):
                    if s.g.has('evidence:respaldo') and text.lower().startswith('comprueba si '):
                        print(evidence_i18.command(s.g,'comprobar',[text])['text'])
                        continue
                    response=evidence_i18.respond(s,text,automatic=True)
                    if response is not None:
                        print(response['text'])
                        continue
                r = s.question(text)
                if r['op']=='answer':
                    f = r['facts']
                    print(r['answer'])
                    print('Paso',r['step']+1,' · estado',f['state'],' · predicción',f['prediction'],
                          ' · resultado',f['observed'],' · coste',f['cost'])
                else:
                    print('No identifiqué un paso verificable. Conservo tu posición.')
        except (KeyboardInterrupt, EOFError):
            print()
            break
        except (ValueError, IndexError) as exc:
            print('No guardé el cambio.',str(exc))


def assess_range(result, examples, target, pool=None, *, strict):
    """Check validated inputs only. This gate never sees a probe label or changes the graph."""
    bounds = [(min(col), max(col)) for col in zip(*(row[:4] for row in examples))]
    outside = [i for i, (lo, hi) in enumerate(bounds) if not lo <= target[i] <= hi]
    result = dict(result, outside_columns=[i+1 for i in outside], strict_range=strict)
    if outside:
        result['warning'] = 'La consulta sale del rango observado. La confianza se estimó en otras tareas.'
    if not strict:
        return result

    def defer(reason, query=None):
        # A fitted probability for a hypothesis is not confidence in the veto.
        result['base_confidence'] = result.pop('confidence')
        result.update(status='ask' if query is not None else 'abstain', reason=reason,
                      value=None, selected=None, confidence=None, query=query)
        return result

    if result['mismatches']:
        return defer('conflicting_examples')
    def distance(row):
        return sum(abs(x-y) for x,y in zip(row[:4],target))

    if not outside:
        # One covering point can agree with the wrong rule by coincidence.
        # Before release, prefer a closer unmeasured neighbour if one exists.
        if result['status']=='answer' and pool:
            nearest=min(pool,key=distance)
            if distance(nearest)<min(map(distance,examples)):
                if len(examples)>=64:
                    return defer('example_budget')
                return defer('confirm_neighbour',nearest)
        return result
    if len(examples) >= 64:
        return defer('example_budget')
    # Favour an unlabelled probe that encloses as many uncovered coordinates
    # as possible. Resolve ties by distance to the request, then input order.
    def coverage(row):
        return sum(min(bounds[i][0],row[i]) <= target[i] <= max(bounds[i][1],row[i])
                   for i in outside)

    def priority(row):
        return (coverage(row), -distance(row))

    candidate = max(pool or (), key=priority, default=None)
    if candidate is not None and coverage(candidate):
        return defer('confirm_range',candidate)
    return defer('unsupported_range')


def check_revisions(g,result,examples,target,pool=None):
    """A verified revision can veto an answer even with no examples inside its interval."""
    chosen=result['selected']
    keys=[k for k in revisions(g) if k!=chosen]
    if not keys:
        return result
    # infer already checked the 64 observations, target and 63 unlabelled options.
    n=len(examples)
    rows=[r[:4] for r in examples]+[target]+(pool or [])
    values=g.columns([chosen,*keys],[r+[0]*4 for r in rows])
    baseline=values[chosen]
    labels=[r[-1] for r in examples]
    if baseline[:n]!=labels or baseline[n]!=result['value']:
        raise RuntimeError('Inconsistent graph prediction')
    rivals=[k for k in keys if values[k][:n]==labels and values[k][n]!=baseline[n]]
    if not rivals:
        return result
    # Only ask for a measurement that separates the proposed answer from at
    # least one exact fit that predicts a different target. No hidden labels.
    probe=None
    if n<64:
        separation=[sum(values[k][i]!=baseline[i] for k in rivals) for i in range(n+1,len(rows))]
        if any(separation):
            probe=pool[separation.index(max(separation))]
    return dict(result,status='ask' if probe is not None else 'abstain',
                reason='indistinguishable_revisions',value=None,selected=None,
                base_confidence=result['confidence'],confidence=None,query=probe,
                compatible_models=[chosen,*rivals])


def execute(argv=None, *, packaged_seed=None, expected=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    parser = argparse.ArgumentParser(prog='bbyq',description='BBY Q · Genesis · Linux',
        epilog='dialogo, sesiones, abrir, estado, preguntar, nota, notas, historial, auditar, respaldo, entrenar, actualizar. '
               'inferir o contrastar EJEMPLOS CONSULTA [OPCIONES], descubrir ARCHIVO, rectificar ARCHIVO, decir SESIÓN ESTILO. '
               'aprender ARCHIVO, usar NOMBRE ENTRADAS_JSON, relacionar EJEMPLOS CONSULTA [OPCIONES], diagnosticar NOMBRE ARCHIVO, metodo. '
               'criterios, evaluar NOMBRE JSON, evaluar-archivo NOMBRE ARCHIVO, cotejar JSON, cotejar-archivo ARCHIVO, comprobar TEXTO, aprender-criterio ARCHIVO, revisar SESION NOMBRE JSON, completar SESION JSON, rectificar-dato SESION JSON. '
               'dialogos, entender TEXTO, escuchar NOMBRE TEXTO, escuchar-archivo NOMBRE ARCHIVO, conversar SESION TEXTO, nuevo-tema SESION, aprender-dialogo ARCHIVO. '
               'cuanticas, cuantica NOMBRE VECTOR, cuantica-archivo NOMBRE ARCHIVO, circuito JSON, recuperar-cubit VECTOR, aprender-cuantica ARCHIVO. '
               'frases, interpretar TEXTO, frase NOMBRE TEXTO, trazar TEXTO, aprender-frases ARCHIVO, frases-archivo NOMBRE ARCHIVO. '
               'planes, plan NOMBRE CONSULTA_JSON, plan-archivo NOMBRE ARCHIVO, efectos NOMBRE, aprender-plan ARCHIVO, '
               'continuar-plan NOMBRE ARCHIVO, priorizar-planes ARCHIVO. '
               'decisiones, elegir NOMBRE TABLA_JSON, elegir-archivo NOMBRE ARCHIVO, aprender-decision ARCHIVO, priorizar-pruebas ARCHIVO. '
               'mapas, mapa NOMBRE MAPA_JSON, mapa-archivo NOMBRE ARCHIVO, aprender-mapa ARCHIVO. '
               'series, serie NOMBRE TABLA_JSON, serie-csv NOMBRE ARCHIVO, aprender-serie ARCHIVO. '
               'progreso [detalle], flujos, flujo NOMBRE LISTA_JSON, aprender-flujo ARCHIVO. '
               'seleccionar EJEMPLOS CONSULTA [OPCIONES], lotes, habilidad CÓDIGO [ENTRADA_JSON], practicar ARCHIVO. '
               'Los comandos de habilidades como predict, learn, probe-file o index usan el mismo grafo.')
    parser.add_argument('--db',type=Path,default=state_path(),help='memoria local de trabajo')
    parser.add_argument('--seed',type=Path,default=None,help='instantánea de Genesis para el primer uso')
    parser.add_argument('command',nargs='?',default='dialogo')
    parser.add_argument('args',nargs=argparse.REMAINDER)
    a=parser.parse_args(argv)
    db=a.db.expanduser().absolute()
    op=a.command
    seed=a.seed or packaged_seed or ROOT/'build/integrated-i18/BBYQ.sqlite'
    if a.seed is not None:
        expected=None
    if op=='entrenar':
        if packaged_seed is not None:
            raise ValueError('El entrenamiento completo se ejecuta desde el repositorio. Usa learn para una lección.')
        if len(a.args)>1:
            parser.error('entrenar [directorio-nuevo]')
        folder=Path(a.args[0]).absolute() if a.args else ROOT/'build/integrated-i18'
        subprocess.run(['bash',ROOT/'integration/genesis_skills/train_i18.sh',folder],cwd=ROOT,check=True)
        return dict(seed=str(folder/'BBYQ.sqlite'),working_graph_unchanged=True)
    if op in ('quantum','language','turn','install-e034','prepare','migrate-state','migrate-session'):
        raise ValueError('Esa entrada es histórica. Usa ./bbyq --help para ver los comandos de Genesis.')
    if op=='audit' and seed.is_file() and db.exists() and db.samefile(seed):
        return inventory(db)
    if op not in ('init','restore'):
        ensure(db,seed,expected)
    if op=='actualizar':
        if a.args:
            parser.error('actualizar')
        with Engine(seed) as source:
            if list_sessions(source,verify=True) or not source.has('focus:episode') or not source.has('page:revision-12') or not source.event('batch:I8-29') or not source.has(induction_i9.POLICY) or not source.has('stream:patrones') or not source.has('series:regresion') or not source.has('paths:dependencias') or not source.has('choice:prioridad') or not source.has('plan:mover') or not source.has('phrase:objetivo') or not source.has('amp:bloch') or not source.has('amp:ruido') or not source.has('talk:empatia') or not source.has('talk:contexto') or not source.has('evidence:respaldo') or not source.has('evidence:novedad'):
                raise ValueError('Se requiere una base de distribución I.18 sin sesiones')
        return reconcile(db,seed,expected or inventory(seed)['root'])
    if op in ('criterios','evaluar','evaluar-archivo','cotejar','cotejar-archivo','comprobar','aprender-criterio','revisar','completar','rectificar-dato'):
        with Engine(db)as g:
            if not g.has('evidence:respaldo'):raise ValueError('Actualiza primero a I.18')
            if op in ('revisar','completar','rectificar-dato'):
                if len(a.args)!=(3 if op=='revisar'else 2):raise ValueError('Indica la sesión y los datos')
                s=Session(g,a.args[0])
                s.open()
                return evidence_i18.update(s,op,a.args[1:])
            return evidence_i18.command(g,op,a.args)
    if op in ('dialogos','entender','escuchar','escuchar-archivo','aprender-dialogo','conversar','nuevo-tema'):
        with Engine(db)as g:
            if not g.has('talk:empatia'):raise ValueError('Actualiza primero a I.17')
            if op in ('conversar','nuevo-tema'):
                reset=op=='nuevo-tema'
                if len(a.args)!=(1 if reset else 2):raise ValueError('Indica la sesión y el texto si corresponde')
                s=Session(g,a.args[0])
                s.open()
                if reset:return dialogues_i17.respond(s,'/nuevo',reset=True)
                return evidence_i18.respond(s,a.args[1])
            if op=='entender'and len(a.args)==1:
                if g.has('evidence:respaldo')and a.args[0].lower().startswith('comprueba si '):
                    return evidence_i18.command(g,'comprobar',a.args)
                canonical=evidence_i18.colloquial(a.args[0])
                if canonical:return dialogues_i17.command(g,op,[canonical])
            return dialogues_i17.command(g,op,a.args)
    if op in ('cuanticas','cuantica','cuantica-archivo','circuito','recuperar-cubit','aprender-cuantica'):
        with Engine(db)as g:
            if not g.has('amp:bloch'):raise ValueError('Actualiza primero a I.16')
            return amplitudes_i16.command(g,op,a.args)
    if op in ('frases','frase','frases-archivo','interpretar','trazar','aprender-frases'):
        with Engine(db)as g:
            if not g.has('phrase:objetivo'):raise ValueError('Actualiza primero a I.15')
            return phrases_i15.command(g,op,a.args)
    if op in ('planes','plan','plan-archivo','efectos','aprender-plan','continuar-plan','priorizar-planes'):
        with Engine(db) as g:
            if not g.has('plan:mover'):raise ValueError('Actualiza primero a I.14')
            return plans_i14.command(g,op,a.args)
    if op in ('decisiones','elegir','elegir-archivo','aprender-decision','priorizar-pruebas'):
        with Engine(db) as g:
            if not g.has('choice:prioridad'):raise ValueError('Actualiza primero a I.13')
            return decision_i13.command(g,op,a.args)
    if op in ('mapas','mapa','mapa-archivo','aprender-mapa'):
        with Engine(db) as g:
            if not g.has('paths:dependencias'):raise ValueError('Actualiza primero a I.12')
            return links_i12.command(g,op,a.args)
    if op in ('series','serie','serie-csv','aprender-serie'):
        with Engine(db)as g:
            if not g.has('series:regresion'):raise ValueError('Actualiza primero a I.11')
            return series_i11.command(g,op,a.args)
    if op in ('progreso','flujos','flujo','aprender-flujo'):
        with Engine(db) as g:
            if op!='progreso' and not g.has('stream:patrones'):raise ValueError('Actualiza primero a I.10')
            return flow_i10.command(g,op,a.args)
    if op in ('aprender','usar','relacionar','diagnosticar','metodo'):
        with Engine(db) as g:
            if not g.has(induction_i9.POLICY):raise ValueError('Se requiere actualizar a I.9')
            return induction_i9.command(g,op,a.args)
    if op=='seleccionar':
        import selection_i8
        with Engine(db) as g:
            return selection_i8.command(g,a.args)
    if op in ('lotes','habilidad','practicar') or (op=='predict' and a.args and a.args[0].startswith('unit:')):
        with Engine(db) as g:
            result=practice_i8.command(g,op,a.args)
            if op=='lotes':
                result.update(scope='Recuento de ejercicios. No acredita adquisición de cada habilidad.',
                              general_mastery=False)
            if op=='habilidad':
                result['exercise_only']=True
                result['scope']='El ejercicio no acredita haber adquirido la habilidad completa.'
            return result
    if op in ('inferir','contrastar'):
        if len(a.args) not in (2,3):
            parser.error(op+' EJEMPLOS CONSULTA [OPCIONES]')
        with Engine(db) as g:
            inputs=[json.loads(v) for v in a.args]
            result=infer(g,*inputs)
            # The confidence bank remains fixed. Use an uncalibrated correction
            # only if no original rule explains all observed examples.
            if op=='contrastar' and result['mismatches']:
                recovered=recall(g,inputs[0],inputs[1])
                if recovered is not None:
                    result=recovered
            # A discriminating measurement takes priority over proximity.
            if op=='contrastar' and result['status']=='answer' and not result['mismatches']:
                result=check_revisions(g,result,*inputs)
                if result['status']!='answer':
                    return result
            return assess_range(result,*inputs,strict=op=='contrastar')
    if op in ('descubrir','rectificar'):
        if len(a.args)!=1:
            parser.error(op+' ARCHIVO')
        return (revise if op=='rectificar' else discover)(db,a.args[0])
    if op=='decir':
        if len(a.args)!=2:
            parser.error('decir SESIÓN normal|tecnico|en')
        with Engine(db) as g:
            return restate(Session(g,a.args[0]),a.args[1])
    if op in ('abrir','dialogo','estado','preguntar','notas','nota','historial','sesiones','auditar','respaldo'):
        q=argparse.ArgumentParser(prog='bbyq '+op)
        if op in ('abrir','dialogo','estado','preguntar','notas','nota','historial'):
            q.add_argument('session',nargs='?' if op=='dialogo' else None,default='principal')
        if op in ('abrir','dialogo'):
            q.add_argument('--event')
        if op in ('nota','preguntar'):
            if op=='nota':
                q.add_argument('key')
            q.add_argument('text')
            q.add_argument('--id')
        if op=='historial':
            q.add_argument('--limit',type=int,default=20)
            q.add_argument('--before',type=int)
        if op=='respaldo':
            q.add_argument('destination',type=Path)
        opts=q.parse_args(a.args)
        with Engine(db) as g:
            if op in ('auditar','respaldo'):
                sessions=list_sessions(g,verify=True)
                report=inventory(db) if op=='auditar' else checkpoint(db,opts.destination)
                return dict(**report,session_count=len(sessions),engine='Genesis')
            if op=='sesiones':
                return list_sessions(g)
            s=Session(g,opts.session)
            if op=='abrir':
                return s.open(opts.event)
            if op=='dialogo':
                return interactive(s,opts.event)
            if op=='estado':
                return s.status()
            if op=='preguntar':
                return s.question(opts.text,opts.id)
            if op=='nota':
                return s.remember(opts.key,opts.text,opts.id)
            if op=='notas':
                return s.notes()
            return s.history(opts.limit,opts.before)
    if op=='ask' and a.args and a.args[0].startswith('session_'):
        raise ValueError('Los cursores de sesión se usan mediante preguntar')
    if op=='merge' and a.args:
        with Engine(Path(a.args[0])) as source:
            if list_sessions(source,verify=True):
                raise ValueError('No se incorporan sesiones privadas desde otro grafo. Usa restore en una copia nueva.')
    saved=sys.argv
    try:
        sys.argv=['bbyq',str(db),op,*a.args]
        return skills_main()
    finally:
        sys.argv=saved


def main(argv=None, **kw):
    os.umask(0o077)
    try:
        value=execute(argv,**kw)
        if value is not None:
            print(json.dumps(value,ensure_ascii=False,allow_nan=False))
    except (OSError,ValueError,KeyError,sqlite3.Error,RuntimeError,subprocess.CalledProcessError) as exc:
        print('BBY Q ·',str(exc),file=sys.stderr)
        return 2
    return 0


if __name__=='__main__':
    raise SystemExit(main())
