"""Active identification of action effects. XI searches learned transitions.
No commands or user-provided actions are executed. Environment observations
come only from the training callback. The planner never receives demonstrations.
"""
from contextlib import contextmanager
from pathlib import Path
import tempfile
import decision_i13
import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE, digest, rights
from links_i12 import read_input, strict_json, symbol

SIGNATURE['plan'] = 'initial facts, goal, optional changes -> least-cost action sequence'
BASE = 8917000000000000000
LIB = (sk.ROOT/'ai/xi/genesis_skills/plans_i14.xi').read_text()
OP = digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])


def unique(xs,lo,hi):
    result = [symbol(x) for x in sk.array(xs,lo,hi)]
    if len(set(result))!=len(result):
        raise ValueError('Nombre repetido')
    return result


def bits(k,names):
    return [x for j,x in enumerate(names) if k & (1<<j)]


def mask(xs,names):
    fields = unique(xs,0,len(names))
    if not set(fields)<=set(names):
        raise ValueError('Hecho o acción desconocidos')
    return sum(1<<names.index(x) for x in fields)


def predict(rule,state):
    positive,negative,add,remove,cost = rule
    if (state & positive)!=positive or state & negative:
        return None
    return (state | add) & ~remove,cost


def induce(width,count,observe,quota):
    """Identify a conjunctive guard and unconditional add/delete effects.
    One accepted state and all its bit neighbours identify such an operator
    up to changes on unreachable inputs. Consult no activity or field names.
    """
    full=(1<<width)-1
    samples={}
    rules=[]
    details=[]
    def ask(a,state):
        if (a,state) not in samples:
            if len(samples)>=quota:
                raise ValueError('Faltan observaciones para identificar los efectos')
            val=observe(a,state)
            if val is not None:
                end,price=val
                val=sk.integer(end,0,full),sk.integer(price,1,1000000)
            samples[a,state]=val
        return samples[a,state]

    seeds=[0,full]+[s for i in range(width)for s in (1<<i,full^(1<<i))]
    for a in range(count):
        first=len(samples)
        witness=next((s for s in seeds if ask(a,s) is not None),None)
        if witness is None:
            raise ValueError('Ninguna experiencia válida para una acción')
        end,cost=ask(a,witness)
        need=forbid=add=remove=0
        for i in range(width):
            bit=1<<i
            other=ask(a,witness^bit)
            if other is None:
                if witness & bit:need|=bit
                else:forbid|=bit
            if (witness^end)&bit or (other is not None and not ((other[0]^end)&bit)):
                if end & bit:add|=bit
                else:remove|=bit
        rule=need,forbid,add,remove,cost
        if (need|forbid).bit_count()>3 or not (add|remove):
            raise ValueError('Acción fuera del modelo de intervención')
        if any(predict(rule,s)!=y for (index,s),y in samples.items()if index==a):
            raise ValueError('Las consecuencias se contradicen o dependen del contexto')
        details.append(dict(witness=witness,queries=len(samples)-first))
        rules.append(rule)
    trace=[[a,s,list(y)if y is not None else None]for (a,s),y in samples.items()]
    return rules,trace,dict(queries=len(trace),accepted=sum(y is not None for _,_,y in trace),
                            actions=details,probed_states=len({s for _,s,_ in trace}))


def snapshot(rules,width):
    # Compile the inferred dynamics, never paths or goals. Each row is
    # addressed by (state, action). Negative successors mean unavailable.
    table=[]
    for state in range(1<<width):
        for rule in rules:
            effect=predict(rule,state)
            table.append(-1 if effect is None else effect[0])
    with tempfile.TemporaryDirectory() as d:
        start,end=Path(d)/'empty',Path(d)/'trained'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            i2.invoke(s,sk.stage(BASE,[len(rules)])+sk.stage(BASE+256,sk.flatten(rules)))
            for i in range(0,len(table),640):
                i2.invoke(s,sk.stage(BASE+1000+8*i,table[i:i+640]))
            s.save(end)
        return end.read_bytes()


def fit(facts,actions,observe,quota=384):
    facts=unique(facts,5,8)
    actions=unique(actions,2,16)
    rules,trace,cost=induce(len(facts),len(actions),observe,sk.integer(quota,1,512))
    cfg=dict(operator=OP,facts=facts,actions=actions)
    return snapshot(rules,len(facts)),cfg,cost,trace


def descriptor(s,cfg):
    n=len(cfg['actions'])
    raw=i2.invoke(s,''.join(f'load64 r0 {addr}\nprint r0\n' for addr in
                  [BASE]+[BASE+256+8*i for i in range(n*5)]))[0]
    if len(raw)!=1+n*5 or raw[0]!=n:
        raise ValueError('Modelo de acciones dañado')
    rules=[tuple(raw[i:i+5])for i in range(1,len(raw),5)]
    for yes,no,add,drop,cost in rules:
        flags=yes|no|add|drop
        if not 0<=flags<(1<<len(cfg['facts'])) or yes&no or add&drop or not 1<=cost<=1000000:
            raise ValueError('Efecto inválido')
    return rules


def explain(cfg,rules):
    names=cfg['facts']
    return {name:dict(requiere=bits(yes,names),incompatible=bits(no,names),
                      agrega=bits(add,names),retira=bits(drop,names),coste=cost)
            for name,(yes,no,add,drop,cost)in zip(cfg['actions'],rules,strict=True)}


def encode(case,cfg,rules):
    allowed={'inicio','meta','sin','bloqueadas','costes'}
    if not isinstance(case,dict)or not {'inicio','meta'}<=case.keys()<=allowed:
        raise ValueError('Se requieren inicio y meta, con cambios opcionales')
    facts,actions=cfg['facts'],cfg['actions']
    start=mask(case['inicio'],facts)
    goal=mask(case['meta'],facts)
    avoid=mask(case.get('sin',[]),facts)
    blocked=mask(case.get('bloqueadas',[]),actions)
    overrides=case.get('costes',{})
    if goal&avoid or not (goal|avoid):
        raise ValueError('Objetivo vacío o contradictorio')
    if not isinstance(overrides,dict) or not set(overrides)<=set(actions):
        raise ValueError('Costes desconocidos')
    prices=[]
    for i,(action,rule)in enumerate(zip(actions,rules,strict=True)):
        price=sk.integer(overrides.get(action,rule[-1]),1,1000000)
        if blocked&(1<<i):
            if action in overrides:raise ValueError('La acción no está disponible')
            price=0
        prices.append(price)
    return start,goal,avoid,tuple(prices)


def frame(query):
    start,goal,avoid,prices=query
    matches=[]
    for shift in (0,4):
        g=(goal>>shift)&15
        n=(avoid>>shift)&15
        matches.extend(int((x&g)==g and not (x&n))for x in range(16))
    return [start,*matches,*prices]


def decode(raw,query,cfg,rules):
    start,goal,avoid,prices=query
    end=next(raw)
    if end==-1:
        return dict(situacion='sin_ruta',coste=None,acciones=[],estados=[],costes=[])
    objective=next(raw)
    steps=objective%256
    chain=[end]
    moves=[]
    for _ in range(steps):
        action,prev=next(raw),next(raw)
        edge=predict(rules[action],prev)
        if not prices[action] or edge is None or edge[0]!=chain[-1]:
            raise RuntimeError('Transición XI incompatible')
        chain.append(prev)
        moves.append(action)
    costs=[prices[i]for i in reversed(moves)]
    if (chain[-1]!=start or goal&end!=goal or avoid&end or sum(costs)!=objective//256
            or len(set(chain))!=len(chain)):
        raise RuntimeError('Ruta XI inválida')
    return dict(situacion='plan' if steps else 'logrado',coste=sum(costs),
                acciones=[cfg['actions'][i]for i in reversed(moves)],costes=costs,
                estados=[bits(state,cfg['facts'])for state in reversed(chain)])


@contextmanager
def opened(blob,cfg):
    if cfg['operator']!=OP:raise ValueError('Operador incompatible')
    with tempfile.TemporaryDirectory()as tmp:
        path=Path(tmp)/'world'
        path.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',path)as s:
            yield s,descriptor(s,cfg)


def execute(blob,cfg,cases):
    answers=[]
    with opened(blob,cfg)as (s,rules):
        queries=[encode(x,cfg,rules)for x in cases]
        for i in range(0,len(queries),12):
            batch=queries[i:i+12]
            data=sk.flatten([frame(q)for q in batch])
            body=sk.stage(BASE+8,[len(batch)])+sk.stage(BASE+40000,data)
            raw=iter(i2.invoke(s,body+'call plans_run\nhalt\n'+LIB)[0])
            for q in batch:
                answers.append(decode(raw,q,cfg,rules))
            if next(raw,None)is not None:raise RuntimeError('Respuesta XI sobrante')
    return rules,queries,answers


def get(g,name):
    key='plan:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Procedimiento desconocido')
    rec=g.inspect(key)
    if rec['representation']!='plan' or rec['status']!='bounded_transfer':
        raise ValueError('Falta comprobar la transferencia')
    return rec


def use(g,name,cases):
    rec=get(g,name)
    return execute(g.payload(rec),rec['model'],sk.array(cases,1,128))[2]


def objective(ans):
    return None if ans['coste']is None else [ans['coste'],len(ans['acciones'])]


def publish(g,product,name,domain,source,topics,exam,transfer):
    key='plan:'+i2.check_name(name)
    if g.has(key):raise ValueError('Nombre ya en uso')
    if not isinstance(domain,str)or not domain.isprintable()or not 1<=len(domain)<=260:
        raise ValueError('Describe el dominio')
    blob,cfg,cost,trace=product
    seen={s for _,s,_ in trace}

    def assess(pairs,changed):
        cases,expected=[],[]
        for pair in sk.array(pairs,8,96):
            q,label=sk.array(pair,2,2)
            cases.append(q)
            if label is not None:
                v,n=sk.array(label,2,2)
                sk.integer(v,0,255000000)
                sk.integer(n,0,255)
            expected.append(label)
        rules,queries,answers=execute(blob,cfg,cases)
        default=tuple(r[-1]for r in rules)
        starts={q[0]for q in queries}
        if starts&seen or len(set(queries))!=len(queries):
            raise ValueError('Estados iniciales compartidos entre fases o consultas repetidas')
        seen.update(starts)
        if any((q[-1]!=default)!=changed for q in queries):
            raise ValueError('El examen usa el entorno original y la transferencia debe modificarlo')
        if [objective(x)for x in answers]!=expected:
            raise ValueError('Plan no óptimo en un caso reservado')
        steps=[len(x['acciones'])for x in answers]
        if sum(k>=2 for k in steps)<len(cases)//2:
            raise ValueError('Faltan suficientes planes de varios pasos')
        return rules,answers,dict(total=len(cases),correct=len(cases),split=digest(pairs),
            distinct_starts=len(starts),multistep=sum(k>=2 for k in steps),longest=max(steps),
            steps=sum(steps),unreachable=expected.count(None),already=expected.count([0,0]),
            blocked=sum(0 in q[-1]for q in queries),changed_prices=sum(any(a and a!=b for a,b in
                zip(q[-1],default,strict=True))for q in queries))
    rules,_,checked=assess(exam,False)
    second,answers,held=assess(transfer,True)
    if rules!=second:raise RuntimeError('Modelo inestable')
    receipt=dict(committed=True,native_XI=True,restart_verified=True,query_count=cost['queries'],
                 holdout_correct=checked['correct'],holdout_total=checked['total'])
    with g.transaction():
        rec=g.publish(key,'plan',domain,topics,[],blob,cfg,receipt,source,
                      'Simulación determinista, estado totalmente observado y acciones de coste positivo.')
        g.log('learn:'+key,'interventions',source,operator=OP,cost=cost,observations=digest(trace),exam=checked)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**held)
        if use(g,name,[x for x,y in transfer])!=answers:
            raise ValueError('No se recuperó el plan')
    return dict(id=key,domain=domain,topics=topics,facts=cfg['facts'],actions=cfg['actions'],
                effects=explain(cfg,rules),training=cost,observations=digest(trace),exam=checked,
                transfer=held,checkpoint=rec['snapshot'],bytes=len(blob),general_mastery=False)


class Question(Exception):
    pass


def teach(g,request):
    name=i2.check_name(request['name'])
    if g.has('plan:'+name):raise ValueError('Nombre ya en uso')
    auth=request['rights']
    source=rights(auth['origin'],auth['license'],auth['approved'])
    replies=sk.array(request['answers'],0,512)
    facts,actions=request['facts'],request['actions']
    used=0
    def observe(a,state):
        nonlocal used
        query=dict(inicio=bits(state,facts),accion=actions[a])
        if used==len(replies):raise Question(query)
        asked,value=sk.array(replies[used],2,2)
        if asked!=query:raise ValueError('Observación fuera de turno')
        used+=1
        if value is None:return None
        if not isinstance(value,dict)or set(value)!={'fin','coste'}:
            raise ValueError('Falta el efecto observado')
        return mask(value['fin'],facts),value['coste']
    try:
        product=fit(facts,actions,observe,request.get('quota',384))
    except Question as q:
        return dict(status='ask',query=q.args[0],index=used,committed=False)
    if used!=len(replies):raise ValueError('Observaciones no solicitadas')
    return publish(g,product,name,request['domain'],source,[],request['exam'],request['transfer'])


def resume(g,name,request):
    """Compare a predicted checkpoint to an observation. Only plan the suffix."""
    if not isinstance(request,dict)or set(request)-{'consulta','pasos','observado','bloqueadas','costes'}:
        raise ValueError('Datos de continuación inválidos')
    original=request['consulta']
    first=use(g,name,[original])[0]
    if first['situacion']=='sin_ruta':
        raise ValueError('No hay un plan inicial que continuar')
    k=sk.integer(request['pasos'],0,len(first['acciones']))
    expected=first['estados'][k]
    current=request['observado']
    updated=dict(original,inicio=current)
    for key in ('bloqueadas','costes'):
        if key in request:updated[key]=request[key]
    revised=use(g,name,[updated])[0]
    return dict(status='answer',previstas=first['acciones'],esperado=expected,observado=current,
                discrepancia=set(expected)!=set(current),cambio_de_ruta=first['acciones'][k:]!=revised['acciones'],
                coste_previo_estimado=sum(first['costes'][:k]),restante=revised)


def prioritize(g,request):
    """Combine learned durations with the previously learned priority rule."""
    if not isinstance(request,dict) or set(request)!={'tope','tareas'}:
        raise ValueError('Se necesitan un tope y una lista de tareas')
    limit=sk.integer(request['tope'],0,1000000)
    plans={}
    options=[]
    for item in sk.array(request['tareas'],1,32):
        if not isinstance(item,dict) or set(item)!={'id','plan','consulta','urgencia','impacto','plazo'}:
            raise ValueError('Tarea incompleta')
        key=symbol(item['id'])
        if key in plans:raise ValueError('Identificador de tarea repetido')
        fields={k:sk.integer(item[k],-1000000,1000000)for k in ('urgencia','impacto','plazo')}
        plan=use(g,item['plan'],[item['consulta']])[0]
        plans[key]=plan
        if plan['situacion']=='plan' and plan['coste']<=1000000:
            options.append(dict(id=key,minutos=plan['coste'],tope=limit,**fields))
    choice=decision_i13.use(g,'prioridad',[options],True)[0] if options else None
    return dict(status='answer',planes=plans,seleccion=choice,elegidas=choice['elegidas'] if choice else [])


def command(g,op,args):
    try:
        if op=='planes' and not args:
            return {k[5:]:dict(domain=r['domain'],facts=r['model']['facts'],actions=r['model']['actions'],
                               topics=r['families'])for k in g.keys()if k.startswith('plan:')for r in [get(g,k[5:])]}
        if op=='efectos' and len(args)==1:
            rec=get(g,args[0])
            with opened(g.payload(rec),rec['model'])as (_,rules):
                return explain(rec['model'],rules)
        if op=='aprender-plan' and len(args)==1:
            return teach(g,read_input(args[0]))
        if op in ('continuar-plan','priorizar-planes'):
            try:
                if op=='continuar-plan' and len(args)==2:
                    return resume(g,args[0],read_input(args[1]))
                if op=='priorizar-planes' and len(args)==1:
                    return prioritize(g,read_input(args[0]))
            except (ValueError,TypeError,KeyError,IndexError,RecursionError)as exc:
                return dict(status='abstain',reason=str(exc),acciones=None)
        if op in ('plan','plan-archivo')and len(args)==2:
            try:
                name,raw=args
                case=strict_json(raw)if op=='plan'else read_input(raw)
                ans=use(g,name,[case])[0]
                return dict(status='answer',topic=get(g,name)['families'],**ans)
            except (ValueError,RecursionError)as exc:
                return dict(status='abstain',reason=str(exc),acciones=None)
    except (KeyError,IndexError,TypeError,RecursionError)as exc:
        raise ValueError('Faltan datos válidos de planificación')from exc
    raise ValueError('Consulta la ayuda sobre planes')
