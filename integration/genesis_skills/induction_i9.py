"""Learn record transformations from demonstrations and the consequences of competing copies.

No field names, record formats or output layouts are predefined here. The graph
stores a learned reliability bank, the remaining relations and native XI heads.
"""
import re
import json
import tempfile
from pathlib import Path
from collections import Counter, defaultdict
import skills_i as sk
import skills_i2 as i2
import curriculum_i8 as xi
from skill_graph import SIGNATURE,digest,rights

SIGNATURE['reliability']='method + observed structure -> empirical success rate'
SIGNATURE['transduction']='record text -> learned text projection or abstain'
POLICY='metodo:campos'
OP=digest([xi.OP,sk.digest(Path(__file__).read_bytes())])
FAMILIES=('left','right','type','anchor')
TOKEN=re.compile(r'[^\W\d]\w*|\d+|\s+|[^\w\s]|_',re.UNICODE)

def tokens(text):
    if not isinstance(text,str) or not text or len(text)>1024 or not text.isprintable():
        raise ValueError('Una línea imprimible de hasta 1024 caracteres')
    values=TOKEN.findall(text)
    if len(values)>192 or ''.join(values)!=text:raise ValueError('Línea fuera de alcance')
    return values

def kind(t):
    if t.isdecimal():return 'digit'
    if t.isspace():return 'space'
    if (t[0].isalpha() or t[0]=='_') and any(c.isdigit() for c in t):return 'mixed'
    if (t[0].isalpha() or t[0]=='_'):return 'word'
    return 'punct'

def view(text):
    ts=tokens(text)
    classes=[kind(t) for t in ts]
    shapes=tuple(c if c in ('word','digit','mixed') else t for t,c in zip(ts,classes))
    by=defaultdict(list)
    for t,c in zip(ts,classes):by[c].append(t)
    # An anchor is a unique preceding word and its exact separator, not an
    # offset baked into a task. Repeated field names have no unique value.
    links=defaultdict(list)
    following={}
    positions={}
    last=None
    for j,c in enumerate(classes):
        if c in ('word','digit','mixed'):
            if last is not None and last+1<j:
                marker=(ts[last],''.join(ts[last+1:j]))
                links[marker].append(ts[j])
                positions[marker]=j
                following[marker]=ts[j+1]if j+1<len(ts) and classes[j+1]=='punct' else None
            last=j if c in ('word','mixed') else None
    return ts,classes,shapes,dict(by),dict(links),following,positions

def register(ts):
    for i,(t,c) in enumerate(zip(ts[0],ts[1])):
        yield (0,c,i)
        yield (1,ts[1][-1-i],-1-i)
    for c,items in ts[3].items():
        for i in range(len(items)):
            yield (2,c,i)
            yield (2,c,-1-i)
    for (tag,sep),items in ts[4].items():
        if len(items)==1:
            k=kind(items[0])
            yield (3,'identifier' if k in ('word','mixed') else k,tag,sep)

def compound(row,marker,separators):
    # The marker, separators and whole-field projection are fitted from feedback.
    # Require a unique marker and consume the entire non-space field or abstain.
    if len(row[4].get(marker,()))!=1:return None
    start=row[6][marker]
    j=start
    while j<len(row[0]) and row[1][j]!='space':
        if (j-start)%2:
            if row[0][j]not in separators:return None
        elif row[1][j]not in ('word','mixed'):return None
        j+=1
    return ''.join(row[0][start:j])if (j-start)%2 else None

def sequence_plans(src,dst):
    # Fixed-length token copies cannot explain the observed change of length.
    # Induce a repeated separator + identifier, with no literal field values.
    if any(len(t)%2==0 or any(kind(v)not in ('word','mixed')for v in t[::2])for t in dst):
        return []
    separators=sorted({v for t in dst for v in t[1::2]})
    if not separators or any(kind(v)!='punct' for v in separators):return []
    result=[]
    for tag,sep in src[0][4]:
        rule=(3,'sequence',tag,sep,*separators)
        if all(atom(row,rule)==''.join(out)for row,out in zip(src,dst,strict=True)):
            result.append(rule)
    return result

def outputs(plans,text):
    return [text]if plans[0][0][1]=='sequence' else tokens(text)

def atom(row,rule):
    f,c,a,*tail=rule
    if f==4:return a
    if f==3:
        if c=='sequence':return compound(row,(a,tail[0]),tail[1:])
        values=row[4].get((a,tail[0]),[])
        if len(values)!=1:return None
        value=values[0]
        if len(tail)>1 and row[5].get((a,tail[0]))!=tail[1]:return None
        if c=='identifier':return value if kind(value)in ('mixed','word')else None
    else:
        vals=row[0]if f<2 else row[3].get(c,[])
        if not -len(vals)<=a<len(vals):return None
        value=vals[a]
        if tail:
            i=a%len(vals)
            for shift,delimiter in tail:
                if not 0<=i+shift<len(vals) or vals[i+shift]!=delimiter:return None
    return value if kind(value)==c else None

def prepare(observations):
    src=[view(t) for t,_ in observations]
    dst=[tokens(y) for _,y in observations]
    if len({len(r) for r in dst})!=1:
        spans=sequence_plans(src,dst)
        if not spans:raise ValueError('No hay un campo de longitud variable que explique las muestras')
        return [spans],{r[2]for r in src}
    if len(dst[0])>40:raise ValueError('La salida excede 40 elementos')
    candidates=list(register(src[0]))
    cache=defaultdict(list)
    for rule in candidates:
        cache[tuple(atom(r,rule)for r in src)].append(rule)
    plans=[]
    for goal in zip(*dst):
        if len(set(goal))==1:
            plans.append([(4,kind(goal[0]),goal[0])])
        else:
            options=cache.get(goal,[])
            if not options:raise ValueError('No hay una relación que explique todas las observaciones')
            plans.append(options)
    if all(col[0][0]==4 for col in plans):raise ValueError('Falta variación en los resultados')
    return plans,{r[2]for r in src}

def context(row,shapes):
    return int(row[2]not in shapes)+2*int(any(sep.strip() for _,sep in row[4]))

def estimates(blob):
    with tempfile.TemporaryDirectory()as d:
        p=Path(d)/'reliability'
        p.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',p)as s:
            return [i2.prediction(s,[[i,0,0,0]for i in range(4)],slot,'probability') for slot in range(1,5)]

def reliability(traces):
    # I.2 fits observed successes, including wrong predictions and missing fields.
    # All outcomes come from evaluations made after proposing a relation.
    with tempfile.TemporaryDirectory()as d:
        path=Path(d)/'prior'
        out=Path(d)/'learned'
        sk.init_snapshot(path)
        with sk.XiSession(sk.RT/'xi_session',path)as s:
            for f in range(4):
                rows=[[c,0,0,0,y]for j,c,y in traces if j==f]
                if len(rows)<16:raise ValueError('Método sin experiencia suficiente')
                for pos in range(0,len(rows),128):
                    i2.stage(s,rows[pos:pos+128],True)
                    i2.invoke(s,sk.stage(i2.A+8,[f+1])+'call i2_probability_fit\ncall i2_clear')
            s.save(out)
        blob=out.read_bytes()
    return blob,estimates(blob)

def outcomes(plans,shapes,x,y):
    row=view(x)
    ctx=context(row,shapes)
    expected=outputs(plans,y)
    if len(expected)!=len(plans):raise ValueError('Salida fuera de formato')
    return [(rule[0],ctx,int(atom(row,rule)==v))for col,v in zip(plans,expected)
            for rule in col if rule[0]!=4]

def score(rule,ctx,bank):
    return 1.0 if rule[0]==4 else bank[rule[0]][ctx]

def forecast(plans,shapes,bank,x):
    row=view(x)
    ctx=context(row,shapes)
    values=[];chosen=[];risk=[];ambiguity=[]
    for col in plans:
        rule=max(col,key=lambda r:score(r,ctx,bank))
        val=atom(row,rule)
        weights=Counter()
        for r in col:
            weights[atom(row,r)]+=score(r,ctx,bank)
        if len(weights)>1:
            total=sum(weights.values())
            ambiguity.append(1-sum((v/total)**2 for v in weights.values()))
        values.append(val)
        if rule[0]!=4:
            risk.append(1-score(rule,ctx,bank))
            chosen.append(FAMILIES[rule[0]])
    return dict(context=ctx,estimate=None if None in values else ''.join(values),
                disagreement=sum(ambiguity),ambiguous=bool(ambiguity),methods=chosen,
                estimated_risk=max(risk,default=1))

def unit_cost(plans):return sum(len(col) for col in plans)

def policy(g):
    r=g.inspect(POLICY)
    if r['model']['operator']!=OP or r['status']!='bounded_transfer':
        raise ValueError('El método de revisión no corresponde a esta versión')
    return estimates(g.payload(r))

def fits(given,choices,budget,bank,observe,*,style='adaptive',quota=1000000):
    # The callback is only invoked AFTER selecting the question. No labels in choices.
    seen=list(given)
    remaining=list(choices)
    events=[]
    work=0
    while True:
        plans,shapes=prepare(seen)
        alternatives=unit_cost(plans)
        if not remaining or not budget:break
        cost=alternatives*len(remaining)
        if work+cost>quota:break
        work+=cost
        scans=[forecast(plans,shapes,bank,x)for x in remaining]
        if not any(s['ambiguous']for s in scans):break
        j=0 if style=='first' else max(range(len(scans)),key=lambda i:scans[i]['disagreement'])
        candidate=remaining.pop(j)
        guess=scans[j]
        y=observe(candidate)
        new=seen+[[candidate,y]]
        after,_=prepare(new)
        events.append(dict(round=len(events)+1,query=digest(candidate),observed=digest(y),
                         previous=digest(guess['estimate']),changed=guess['estimate']!=y,
                         methods=guess['methods'],before=alternatives,after=unit_cost(after),
                         disagreement=guess['disagreement'],remaining_budget=budget-1))
        seen=new
        budget-=1
    return plans,shapes,events,dict(used=work,limit=quota,remaining=budget,examples=len(seen),
                remaining_candidates=unit_cost(plans),probes_unexamined=len(remaining)),seen

def compile_relation(plans,shapes,seen,bank):
    # Copy a value selected by the persistent XI program. The candidate matrix
    # depends on input spans only. No target words are supplied during execution.
    rows=[view(x)for x,_ in seen]
    targets=[outputs(plans,y)for _,y in seen]
    # A stable closing delimiter is evidence from the examples.
    def constrained(rule):
        if rule[0]==3 and rule[1]!='sequence':
            nxt={row[5].get(tuple(rule[2:4]))for row in rows}
            if len(nxt)==1 and None not in nxt:return (*rule,nxt.pop())
        if rule[0]<2 and rule[1]in ('word','mixed','digit'):
            for d in (-1,1):
                neighbors=set()
                for row in rows:
                    i=rule[2]%len(row[0])+d
                    neighbors.add(row[0][i]if 0<=i<len(row[0])and row[1][i]=='punct' else None)
                if len(neighbors)==1 and None not in neighbors:rule=(*rule,(d,neighbors.pop()))
        return rule
    plans=[[constrained(r)for r in col]for col in plans]
    columns=[];heads=[];rules=[]
    with tempfile.TemporaryDirectory()as d:
        start=Path(d)/'blank'
        saved=Path(d)/'relation'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            for goal,col in zip(zip(*targets),plans,strict=True):
                order=sorted(col,key=lambda r:-sum(score(r,c,bank)for c in range(4)))
                for rule in order:
                    if rule not in rules:
                        rules.append(rule)
                        columns.append([atom(row,rule)for row in rows])
                # Reuse learned slots when the same field appears more than once.
                vocab={v:i for i,v in enumerate(sorted({t for a in columns for t in a}|set(goal)))}
                idx=xi.choose(s,[[vocab[v]for v in a]for a in columns],[vocab[v]for v in goal],0)[0]
                heads.append([idx,0,0])
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            xi.invoke(s,sk.stage(xi.SLOTS,sk.flatten(heads)))
            s.save(saved)
        blob=saved.read_bytes()
    cfg=dict(operator=OP,columns=rules,heads=len(heads),options=plans,shapes=sorted(shapes))
    if predict(blob,cfg,[x for x,_ in seen])!=[y for _,y in seen]:
        raise ValueError('Falló la recuperación tras el ajuste')
    return blob,cfg

def predict(blob,cfg,inputs):
    if cfg['operator']!=OP:raise ValueError('Operador de extracción incompatible')
    rows=[view(x)for x in sk.array(inputs,1,128)]
    unknown=set()
    for i,row in enumerate(rows):
        # Agreement in training does not guarantee agreement on new layouts.
        for col in cfg['options']:
            possible={atom(row,r) for r in col}
            if len(possible)!=1 or None in possible:
                unknown.add(i)
                break
    chars=[None];names={None:0}
    columns=[]
    for rule in cfg['columns']:
        col=[]
        for row in rows:
            v=atom(row,rule)
            if v not in names:
                names[v]=len(chars);chars.append(v)
            col.append(names[v])
        columns.append(col)
    with tempfile.TemporaryDirectory()as d:
        path=Path(d)/'state'
        path.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',path)as s:
            xi.matrix(s,columns)
            ctrl=sk.stage(xi.A,[len(columns),len(rows)])
            body=''.join(sk.stage(xi.A+24,[i])+'call bind_emit\n'for i in range(cfg['heads']))
            raw=xi.invoke(s,ctrl+body)
    if len(raw)!=len(rows)*cfg['heads']:raise RuntimeError('Salida XI incompleta')
    result=[]
    for i in range(len(rows)):
        values=[chars[j]for j in raw[i::len(rows)]]
        result.append(None if i in unknown or None in values else ''.join(values))
    return result

def use(g,key,inputs):
    r=g.inspect(key)
    if r['representation']!='transduction' or r['status']!='bounded_transfer':
        raise ValueError('Falta la aprobación de esta relación')
    return predict(g.payload(r),r['model'],inputs)

def partition(request):
    used=set()
    parts=[]
    for name,n in [('initial',3),('pool',0),('exam',4),('transfer',4)]:
        pairs=sk.array(request[name],n,64)
        for pair in pairs:
            x,y=sk.array(pair,2,2)
            tokens(x);tokens(y)
            if x in used:raise ValueError('Entradas repetidas entre particiones')
            used.add(x)
        if name!='pool' and len(set(y for _,y in pairs))<2:raise ValueError('Falta variación')
        parts.append(pairs)
    return parts

def learn(g,request):
    key='texto:'+i2.check_name(request['name'])
    auth=request['rights']
    src=rights(auth['origin'],auth['license'],auth['approved'])
    initial,pool,exam,transfer=partition(request)
    budget=sk.integer(request['budget'],0,len(pool))
    quota=sk.integer(request.get('quota',1000000),0,1000000)
    if g.has(key):raise ValueError('Nombre ya utilizado. Se conserva la versión anterior.')
    bank=policy(g)
    answers=dict(pool)
    plans,shapes,trace,cost,seen=fits(initial,list(answers),budget,bank,answers.__getitem__,quota=quota)
    blob,cfg=compile_relation(plans,shapes,seen,bank)
    receipt=dict(native_XI=True,committed=True,training_examples=len(seen),query_count=len(trace),
                 restart_verified=True,holdout_total=len(exam))
    def check(rows):
        pred=predict(blob,cfg,[x for x,_ in rows])
        return sum(t==y for t,(_,y) in zip(pred,rows,strict=True))
    receipt['holdout_correct']=check(exam)
    if receipt['holdout_correct']!=len(exam):raise ValueError('Examen fallido. Relación sin publicar.')
    if check(transfer)!=len(transfer):raise ValueError('Transferencia fallida. Relación sin publicar.')
    with g.transaction():
        record=g.publish(key,'transduction','Extracción y recomposición de campos de texto',['III-20'],
            [POLICY],blob,cfg,receipt,src,'Dominio local. Una forma desconocida puede producir abstención o error.')
        g.log('learn:'+key,'relation-feedback',src,parts=[digest(r)for r in (initial,pool,exam,transfer)],
              selected=digest(seen),trace=trace,cost=cost,operator=OP)
        g.log('transfer:'+key,'evaluation',src,model=digest(record),correct=len(transfer),
              total=len(transfer),passed=True,split=digest(transfer))
        if use(g,key,[x for x,_ in transfer])!=[y for _,y in transfer]:
            raise ValueError('Restauración fallida')
    return dict(key=key,queries=[x for x,y in seen[len(initial):]],trace=trace,exam=receipt,
                transfer=len(transfer),cost=cost,mastery=False)

def consult(g,pairs,target,choices):
    for pair in sk.array(pairs,3,64):
        x,y=sk.array(pair,2,2)
        tokens(x);tokens(y)
    for x in sk.array(choices,0,64)+[target]:tokens(x)
    if len({x for x,y in pairs}|set(choices)|{target})!=len(pairs)+len(choices)+1:
        raise ValueError('Entradas repetidas')
    bank=policy(g)
    plans,shapes=prepare(pairs)
    pred=forecast(plans,shapes,bank,target)
    if pred['ambiguous']:
        options=[(forecast(plans,shapes,bank,x)['disagreement'],x)for x in choices]
        best=max(options,default=(0,None))
        return dict(status='ask' if best[0]>0 else 'abstain',value=None,query=best[1]if best[0]>0 else None,
                    reason='competing_relations',alternatives=unit_cost(plans))
    value=pred['estimate']
    return dict(status='answer' if value is not None else 'abstain',value=value,methods=pred['methods'])

def command(g,op,args):
    try:
        if op=='diagnosticar' and len(args)==2:
            with Path(args[1]).open('rb')as f:raw=f.read(1048577)
            if len(raw)>1048576:raise ValueError('Prueba de más de 1 MiB')
            return diagnose(g,'texto:'+i2.check_name(args[0]),json.loads(raw))
        if op=='aprender' and len(args)==1:
            with Path(args[0]).open('rb')as f:raw=f.read(1048577)
            if len(raw)>1048576:raise ValueError('Lección de más de 1 MiB')
            return learn(g,json.loads(raw))
        if op=='usar' and len(args)==2:
            return use(g,'texto:'+i2.check_name(args[0]),json.loads(args[1]))
        if op=='relacionar' and len(args)in (2,3):
            return consult(g,json.loads(args[0]),json.loads(args[1]),json.loads(args[2])if len(args)==3 else [])
        if op=='metodo' and not args:
            return dict(scores=policy(g),methods=FAMILIES,record=g.inspect(POLICY)['exam'])
    except (TypeError,KeyError,RecursionError,IndexError) as exc:
        raise ValueError('Datos de práctica incompletos o incompatibles')from exc
    raise ValueError('Consulta --help para ver los argumentos')

def diagnose(g,key,tests):
    # Only input records are sent to the program. Measure both failures and
    # abstentions once the prediction is frozen. No learning from this command.
    r=g.inspect(key)
    rows=sk.array(tests,2,128)
    for row in rows:
        x,y=sk.array(row,2,2)
        tokens(x);tokens(y)
    if len({x for x,y in rows})!=len(rows):raise ValueError('Ejemplos repetidos')
    actual=use(g,key,[x for x,y in rows])
    shapes={tuple(s)for s in r['model']['shapes']}
    groups=defaultdict(Counter)
    issues=[]
    for i,((x,wanted),found) in enumerate(zip(rows,actual,strict=True)):
        group='familiar' if view(x)[2]in shapes else 'changed'
        status='correct' if found==wanted else ('abstain'if found is None else 'incorrect')
        groups[group][status]+=1
        if status!='correct':issues.append(dict(index=i,status=status,group=group))
    sizes={k:sum(d.values())for k,d in groups.items()}
    rates={k:d['correct']/sizes[k]for k,d in groups.items()}
    sufficient=len(sizes)==2 and min(sizes.values())>=4
    gap=(rates['familiar']-rates['changed'])if sufficient else None
    return dict(key=key,groups=dict(groups),sample_sizes=sizes,coverage_with_correct_answer=rates,
                familiar_minus_changed=gap,lower_performance=min(rates,key=rates.get)if gap else None,
                sufficient_groups=sufficient,issues=issues,observations_written=0,causal_claim=False)

def assisted(g,name):
    """Manually supplied examples only. Do not consume past messages or notes."""
    i2.check_name(name)
    if not g.has(POLICY):raise ValueError('Actualiza primero a I.9')
    if g.has('texto:'+name):raise ValueError('Ya existe una habilidad con este nombre')
    print('Usa datos propios. La regla aprendida estará disponible para todas las sesiones de esta cuenta.')
    print('Escribe /cancelar para salir. La conversación normal queda fuera del entrenamiento.')
    def read(prompt):
        t=input(prompt)
        if t=='/cancelar':raise ValueError('Práctica cancelada')
        return t
    if read('Para autorizar estos ejemplos escribe propios > ')!='propios':raise ValueError('Sin autorización')
    def pair(phase,n):
        x=read(f'{phase} {n} · entrada > ')
        y=read('Resultado esperado > ')
        tokens(x);tokens(y)
        return [x,y]
    initial=[pair('Demostración',j)for j in range(1,4)]
    options=[]
    print('Puedes proponer entradas sin respuesta. Termina con una línea vacía.')
    while len(options)<32:
        x=read('Opción > ')
        if not x:break
        tokens(x)
        if x in options or x in dict(initial):raise ValueError('Opción repetida')
        options.append(x)
    def ask(x):
        print('Para distinguir las relaciones necesito el resultado de',x)
        answer=read('Resultado observado > ')
        tokens(answer)
        return answer
    bank=policy(g)
    plans,shapes,events,cost,seen=fits(initial,options,min(4,len(options)),bank,ask)
    # Propose permutations of fields in explicitly authorised examples.
    # A proposed row has no reference label until the human answers it.
    while len(seen)<7 and any(len(col)>1 for col in plans):
        probe=distinguish(plans,shapes,bank,seen)
        if probe is None:break
        print('Quedan alternativas. Si esta combinación no tiene sentido, deja la respuesta vacía.')
        print('Prueba propuesta ·',probe)
        y=read('Resultado de la prueba > ')
        if not y:break
        tokens(y)
        seen.append([probe,y])
        plans,shapes=prepare(seen)
    print('Usa entradas nuevas para comprobar la regla. Cambia el formato en la segunda prueba.')
    exam=[pair('Examen',j)for j in range(1,5)]
    test=[pair('Transferencia',j)for j in range(1,5)]
    result=learn(g,dict(name=name,initial=initial,pool=seen[3:],budget=len(seen)-3,
                        exam=exam,transfer=test,rights=rights('local-reviewed','owned',True)))
    print('Aprendizaje guardado en',result['key'],'· usa /usar',name,'TEXTO')


def distinguish(plans,shapes,bank,examples):
    rows=set()
    for x,y in examples:
        parts=x.split()
        if 2<=len(parts)<=12 and ' '.join(parts)==x:
            for j in range(1,len(parts)):
                rows.add(' '.join(parts[j:]+parts[:j]))
    possible=[]
    for x in sorted(rows-set(dict(examples))):
        guess=forecast(plans,shapes,bank,x)
        if guess['ambiguous'] and guess['estimate'] is not None:
            possible.append((guess['disagreement'],x))
    return max(possible)[1]if possible else None
