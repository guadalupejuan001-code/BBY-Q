"""Induce finite rules from labelled examples, keeping the teacher out of inference.

Inputs have no lesson identifiers during fitting. Search a bounded grammar for
the smallest consistent tree. XI breaks ties by Gini purity and executes the
resulting clauses, propagating uncertainty when a column is unknown.
"""
from collections import Counter
from functools import lru_cache
from itertools import combinations
from pathlib import Path
from tempfile import TemporaryDirectory
import unicodedata

import dialogues_i17
import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE,digest,rights
from links_i12 import read_input
from series_i11 import strict_json

SIGNATURE['evidence']='typed partial observation -> justified verdict or clarification'
BASE=8930000000000000000
LIB=(sk.ROOT/'ai/xi/genesis_skills/evidence_i18.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
MISSING=-2000000000
OPS=('marca','igual','menor','suma_igual','suma_menor','suma_mayor','desviacion','balance','comparar_sumas')
LIMIT=1000000
MAX_NODES=7

def phrase(s):
    if not isinstance(s,str)or not 1<=len(s)<=96 or not s.strip()or not s.isprintable():
        raise ValueError('Se necesita un dato de texto breve')
    return ' '.join(unicodedata.normalize('NFC',s).casefold().split())

def schema(fields):
    if not isinstance(fields,dict)or not 2<=len(fields)<=8:
        raise ValueError('Se requieren de dos a ocho campos')
    for k,v in fields.items():
        i2.check_name(k)
        if v not in ('texto','numero','marca'):raise ValueError('Tipo de columna desconocido')
    if list(fields.values()).count('numero')>4:raise ValueError('Se admiten hasta cuatro columnas numéricas')
    return dict(sorted(fields.items()))

def encode(fields,row,full=False):
    if not isinstance(row,dict)or not set(row)<=set(fields):
        raise ValueError('La entrada contiene campos no reconocidos')
    symbols={}
    values=[]
    for k,t in fields.items():
        v=row.get(k)
        if v is None:
            if full:raise ValueError('Falta un campo en la demostración')
            values.append(MISSING)
        elif t=='numero':values.append(sk.integer(v,0,LIMIT))
        elif t=='texto':values.append(symbols.setdefault(phrase(v),len(symbols)+1))
        elif type(v)is bool:values.append(int(v))
        else:raise ValueError('La marca debe ser booleana')
    return tuple(values+[0]*(8-len(values)))

def grammar(fields):
    flags=[i for i,t in enumerate(fields.values())if t=='marca']
    nums=[i for i,t in enumerate(fields.values())if t=='numero']
    strings=[i for i,t in enumerate(fields.values())if t=='texto']
    for i in flags:yield (0,i)
    for i,j in combinations(strings,2):yield (1,i,j)
    for i,j in combinations(nums,2):
        yield (1,i,j)
        yield (2,i,j)
        yield (2,j,i)
    for i,j in combinations(nums,2):
        for k in nums:
            if k not in (i,j):
                for op in (3,4,5,6):yield (op,i,j,k)
    if len(nums)==4:
        for i,j in combinations(nums,2):
            k,l=[a for a in nums if a not in (i,j)]
            if i<k:yield (7,i,j,k,l)
            yield (8,i,j,k,l)

def evaluate(test,row):
    tag,*indices=test
    vs=[row[i] for i in indices]
    if MISSING in vs:return None
    a,b,c,d=(vs+[0]*4)[:4]
    if tag==0:return a==1
    if tag==1:return a==b
    if tag==2:return a<b
    if tag==3:return a+b==c
    if tag==4:return a+b<c
    if tag==5:return a+b>c
    if tag==6:return abs(a-b)>c
    if tag==7:return a+b==c+d
    if tag==8:return a+b<c+d
    raise ValueError('Predicado desconocido')

def invoke(s,entry,values,n):
    body=sk.stage(BASE,[n])+sk.stage(BASE+100000,values)+'call evidence_'+entry+'\nhalt\n'+LIB
    return i2.invoke(s,body)[0]

def search(session,fields,inputs,labels):
    # Bit sets describe which observations satisfy each test. No raw training
    # record is written to the immutable program. Require two examples per leaf.
    tests=list(grammar(fields))
    masks=[sum(1<<i for i,row in enumerate(inputs)if evaluate(test,row))for test in tests]
    classes={label:sum(1<<i for i,v in enumerate(labels)if v==label)for label in sorted(set(labels))}
    stats=dict(predicates=len(tests),subproblems=0,native_selections=0,eligible=0)
    def sizes(mask):return [(m&mask).bit_count() for m in classes.values()if m&mask]
    @lru_cache(maxsize=32000)
    def splits(mask,budget):
        stats['subproblems']+=1
        if stats['subproblems']>60000:raise ValueError('Demasiadas alternativas para el límite de búsqueda')
        counts=sizes(mask)
        if min(counts)<2 or len(counts)>budget+1:return ()
        if len(counts)==1:return (None,)
        seen=set()
        best=[]
        for i,positive in enumerate(masks):
            hi=mask&positive
            lo=mask^hi
            if lo.bit_count()<2 or hi.bit_count()<2 or hi in seen:continue
            seen.update([lo,hi])
            a,b=sizes(lo),sizes(hi)
            if min(a+b)<2 or len(a)+len(b)>budget+1:continue
            for left in range(len(a)-1,budget-len(b)+1):
                right=budget-left-1
                if splits(lo,left)and splits(hi,right):
                    best.append((i,lo,hi,left,right))
                    break
        return tuple(best)
    leaves=[]
    def build(mask,budget,path):
        candidates=splits(mask,budget)
        if candidates==(None,):
            label=next(k for k,m in classes.items()if m&mask)
            leaves.append(dict(tests=path,label=label,examples=mask.bit_count()))
            return
        rows=[]
        for _,lo,hi,_,_ in candidates:
            rows.append([lo.bit_count(),hi.bit_count(),sum(n*n for n in sizes(lo)),sum(n*n for n in sizes(hi))])
        index,=invoke(session,'fit',sk.flatten(rows),len(rows))
        if not 0<=index<len(candidates):raise RuntimeError('Selección XI inválida')
        stats['native_selections']+=1
        stats['eligible']+=len(rows)
        i,lo,hi,left,right=candidates[index]
        build(lo,left,path+[[list(tests[i]),False]])
        build(hi,right,path+[[list(tests[i]),True]])
    whole=(1<<len(inputs))-1
    for size in range(len(classes)-1,MAX_NODES+1):
        if splits(whole,size):
            build(whole,size,[])
            assert size==len(leaves)-1==stats['native_selections']
            return leaves,dict(stats,nodes=size)
    raise ValueError('Los datos no permiten un árbol compacto con dos ejemplos por hoja')

def serialized(fields,leaves):
    words=[len(leaves)]
    for leaf in leaves:
        words.append(len(leaf['tests']))
        for test,result in leaf['tests']:
            tag,*args=test
            offsets=[8*i for i in args]
            words.extend([tag,*offsets,*([offsets[0]]*(4-len(args))),int(result)])
    # Bind text labels and the schema to this executable state as well.
    words.append(int(digest([fields,leaves])[:12],16))
    return words

def signature(fields,row):
    return digest({k:phrase(v)if fields[k]=='texto'else v for k,v in row.items()})

def samples(fields,pairs,seen,lower):
    inputs=[]
    labels=[]
    canonical={}
    for row in sk.array(pairs,lower,256):
        x,y=sk.array(row,2,2)
        vector=encode(fields,x,True)
        key=signature(fields,x)
        if key in seen:raise ValueError('Ejemplo repetido dentro del curso o entre fases')
        seen.add(key)
        i2.check_name(y)
        if canonical.setdefault(vector,y)!=y:raise ValueError('Observaciones equivalentes con etiquetas incompatibles')
        inputs.append(vector)
        labels.append(y)
    return inputs,labels

def fit(fields,train):
    fields=schema(fields)
    seen=set()
    inputs,labels=samples(fields,train,seen,12)
    if not 2<=len(set(labels))<=8:raise ValueError('Se requieren entre dos y ocho categorías')
    with TemporaryDirectory()as d:
        start,end=Path(d)/'empty',Path(d)/'bank'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            leaves,stats=search(s,fields,inputs,labels)
        data=serialized(fields,leaves)
        cfg=dict(fields=fields,leaves=leaves,operator=OP,program=digest(data))
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            i2.invoke(s,sk.stage(BASE+1024,data))
            s.save(end)
        blob=end.read_bytes()
    outputs=execute(blob,cfg,inputs)
    if [unique(cfg,m)for m in outputs]!=labels:raise ValueError('La regla no reconstruye el ajuste')
    return blob,cfg,stats

def execute(blob,cfg,inputs):
    if cfg['operator']!=OP or digest(serialized(cfg['fields'],cfg['leaves']))!=cfg['program']:
        raise ValueError('Versión de regla no compatible')
    out=[]
    with TemporaryDirectory()as d:
        f=Path(d)/'bank'
        f.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',f)as s:
            for i in range(0,len(inputs),64):
                block=inputs[i:i+64]
                out.extend(invoke(s,'run',sk.flatten(block),len(block)))
    if len(out)!=len(inputs)or any(not 0<m<1<<len(cfg['leaves'])for m in out):
        raise RuntimeError('Salida del árbol incompleta')
    return out

def unique(cfg,mask):
    labels={leaf['label']for j,leaf in enumerate(cfg['leaves'])if (mask>>j)&1}
    return next(iter(labels))if len(labels)==1 else None

def why(cfg,row,mask):
    keys=list(cfg['fields'])
    possible=[]
    exclusions=[]
    ask=Counter()
    for i,leaf in enumerate(cfg['leaves']):
        blockers=[]
        need=set()
        for test,expected in leaf['tests']:
            answer=evaluate(test,row)
            if answer is None:need.update(j for j in test[1:]if row[j]==MISSING)
            elif answer!=expected: blockers.append(tuple(test[1:]))
        if bool(blockers)==bool((mask>>i)&1):raise RuntimeError('La explicación difiere del estado XI')
        if blockers:exclusions.append((leaf['label'],blockers))
        else:
            possible.append(leaf['label'])
            ask.update(sorted(need))
    labels=sorted(set(possible))
    if len(labels)>1:
        order=sorted(ask,key=lambda j:(-ask[j],j))
        return dict(status='ask',options=labels,missing=[keys[j]for j in order],
                    text='¿Puedes indicar el dato «'+keys[order[0]].replace('_',' ')+'»?')
    # A certificate need only exclude leaves with a different verdict.
    blockers=[b for k,b in exclusions if k!=labels[0]]
    supplied=[i for i,k in enumerate(keys)if row[i]!=MISSING]
    for width in range(len(supplied)+1):
        for subset in combinations(supplied,width):
            if all(any(set(b)<=set(subset)for b in group)for group in blockers):
                proof=[keys[j]for j in subset]
                return dict(status='answer',verdict=labels[0],basis=proof,
                            text=labels[0].replace('_',' ').capitalize()+'.')
    raise RuntimeError('No se pudo justificar el resultado')

def get(g,name):
    key='evidence:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Falta la habilidad de contraste')
    rec=g.inspect(key)
    if rec['representation']!='evidence'or rec['status']!='bounded_transfer':raise ValueError('Regla pendiente')
    return rec

def use(g,name,rows,explain=True):
    rec=get(g,name)
    cfg=rec['model']
    inputs=[encode(cfg['fields'],x)for x in sk.array(rows,1,256)]
    masks=execute(g.payload(rec),cfg,inputs)
    if not explain:return [unique(cfg,m)for m in masks]
    return [why(cfg,x,m)for x,m in zip(inputs,masks,strict=True)]

def publish(g,name,domain,source,topics,fields,train,exam,transfer):
    key='evidence:'+i2.check_name(name)
    if g.has(key):raise ValueError('Ya existe esta regla')
    phrase(domain)
    blob,cfg,stats=fit(fields,train)
    seen={signature(cfg['fields'],x)for x,y in train}
    def check(phase):
        inputs,labels=samples(cfg['fields'],phase,seen,12)
        masks=execute(blob,cfg,inputs)
        if [unique(cfg,m)for m in masks]!=labels:raise ValueError('Hay respuestas distintas a la referencia reservada')
        if set(masks)!={1<<j for j in range(len(cfg['leaves']))}:raise ValueError('Faltan casos que prueben alguna rama')
        return dict(total=len(labels),correct=len(labels),leaves_covered=len(set(masks)),split=digest(phase))
    one,two=check(exam),check(transfer)
    receipt=dict(native_XI=True,native_selection=True,committed=True,restart_verified=True,
                 query_count=len(train),holdout_total=one['total'],holdout_correct=one['correct'])
    with g.transaction():
        rec=g.publish(key,'evidence',domain,topics,[],blob,cfg,receipt,source,
                      'Conclusión circunscrita a los datos declarados y a la familia de comparaciones enseñada.')
        g.log('learn:'+key,'induction',source,operator=OP,training=digest(train),search=stats,exam=one)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**two)
        if use(g,name,[x for x,_ in exam],False)!=[y for _,y in exam]:
            raise RuntimeError('Falló la reapertura de la regla')
    return dict(id=key,topics=topics,domain=domain,examples=len(train),training=digest(train),search=stats,
                checkpoint=rec['snapshot'],fields=cfg['fields'],program=cfg['program'],exam=one,transfer=two,
                general_mastery=False)

def catalog(g):
    return {k[9:]:{a:r[a]for a in ('domain','families')}|dict(fields=r['model']['fields'])
            for k in g.keys()if k.startswith('evidence:')for r in [get(g,k[9:])]}

def contrast(g,case):
    # Orchestration is explicit. Each classification and the final threshold
    # come from trained programs. An origin can contribute at most one vote.
    if not isinstance(case,dict)or set(case)!={'tema','afirmacion','minimo','fuentes'}:
        raise ValueError('Indica tema, afirmacion, minimo y fuentes')
    n=sk.integer(case['minimo'],1,64)
    sources=sk.array(case['fuentes'],0,64)
    phrase(case['tema'])
    phrase(case['afirmacion'])
    heads=[]
    for s in sources:
        if not isinstance(s,dict)or set(s)!={'origen','autor','tema','dato','rastreable','retirada'}:
            raise ValueError('Se requieren origen, autor, tema, dato, rastreable y retirada')
        for k in ('origen','autor','tema','dato'):phrase(s[k])
        if type(s['rastreable'])is not bool or type(s['retirada'])is not bool:raise ValueError('Marcas de fuente inválidas')
        heads.append({k:s[k]for k in ('autor','origen','rastreable','retirada')})
    source_types=use(g,'fuentes',heads,False)if sources else []
    matches=[dict(tema=case['tema'],tema_fuente=s['tema'],afirmacion=case['afirmacion'],
                  dato=s['dato'],fuente_vigente=k in ('primaria','secundaria'))
             for s,k in zip(sources,source_types,strict=True)]
    votes=use(g,'respaldo',matches,False)if sources else []
    origins={}
    rows=[]
    for j,(s,kind,v) in enumerate(zip(sources,source_types,votes,strict=True)):
        key=phrase(s['origen'])
        rows.append(dict(index=j,origin=s['origen'],kind=kind,verdict=v))
        if v!='sin_respaldo':origins.setdefault(key,{}).setdefault(phrase(s['dato']),v)
    disputed=sorted(key for key,values in origins.items()if len(values)>1)
    totals=Counter(next(iter(data.values()))for data in origins.values()if len(data)==1)
    counts=dict(favor=totals['respaldada'],contra=totals['contradicha'],minimo=n)
    summary=use(g,'sintesis',[counts])[0]
    return dict(status='answer',verdict=summary['verdict'],counts=counts,
                excluded_conflicts=disputed,sources=rows,chain=['fuentes','respaldo','sintesis'],
                text=summary['text']+f" A favor, {counts['favor']}. En contra, {counts['contra']}. Orígenes con datos incompatibles, {len(disputed)}.")

def parse_report(text):
    # This notation represents a single-valued property. Reference names are
    # declared by the caller and carry no guarantee of real independence.
    import re
    raw=dialogues_i17.string(text,4000)
    clauses=[v.strip()for v in re.split(r'[.;]+',raw)if v.strip()]
    pattern=r'(.{1,96}?) es (.{1,96})'
    head=re.fullmatch(r'comprueba si '+pattern,clauses[0],re.I)if clauses else None
    if not head:raise ValueError('Empieza con «Comprueba si la sede es Lima».')
    sources=[]
    for clause in clauses[1:]:
        match=re.fullmatch(r'seg[uú]n ([^,]{1,96}), '+pattern,clause,re.I)
        if not match:raise ValueError('Separa con puntos las fuentes «Según Ana, la sede es Lima».')
        who,topic,value=match.groups()
        sources.append(dict(origen=who,autor=who,tema=topic,dato=value,rastreable=True,retirada=False))
    return dict(tema=head[1],afirmacion=head[2],minimo=1,fuentes=sources)

def update(session,action,args):
    import json
    g=session.g
    with g.transaction():
        head=session._head()
        previous=session._read(session._last(),head)
        old=previous['data']
        if action=='revisar'and len(args)==2:
            name,raw=args
            facts={}
        elif action in ('completar','rectificar-dato')and len(args)==1:
            last=old
            while last['op']=='note':last=session._read(last['index']-1,head)['data']
            if last['op']!='evidence':raise ValueError('Inicia un caso con revisar')
            facts=dict(last['inputs'])
            name=last['case']
            raw=args[0]
        else:raise ValueError('Consulta la ayuda de revisión')
        change=strict_json(raw)
        if not isinstance(change,dict)or len(change)>8:raise ValueError('Se necesita un objeto de datos')
        if action!='revisar'and not change:raise ValueError('Faltan los datos de continuación')
        for k,v in change.items():
            if action=='completar'and facts.get(k)is not None and facts[k]!=v:
                raise ValueError('Usa rectificar-dato para cambiar una observación')
            if action=='rectificar-dato'and k not in facts:raise ValueError('Indica un campo existente')
            facts[k]=v
        r=use(g,name,[facts])[0]
        question=action+' '+name+' '+json.dumps(change,ensure_ascii=False,sort_keys=True)
        result=dict(r,case=name,inputs=facts)
        saved=session._append(previous,op='evidence',case=name,inputs=facts,result=result,
             question=question,answer=r['text'],episode=old['episode'],turns=old['turns'],step=old['step'],
             request=None,fingerprint=digest(['evidence',question,result]))
        session._read(saved['index'],head)
    return result

def colloquial(text):
    # Explicit input adapter. Only an affirmative, stand-alone request after
    # a feeling may fill the support field. Keep quoted/negative cues unknown.
    import re
    pat=(r'((?:ando|estoy|me siento|hoy me siento|últimamente me siento) [^,;.!?¿¡]{1,170})'
         r'(?:[,;.!]+\s*|\s+y\s+|\s+pero\s+)¿?'
         r'(?:me (?:oyes|escuchas)|(?:puedes|podrías) (?:oírme|escucharme)|'
         r'me (?:puedes|podrías) (?:oír|escuchar))(?: (?:un rato|un momento|un poco|por favor))?[?.!]*')
    m=re.fullmatch(pat,text.strip(),re.I)
    return m[1]+'. Solo quiero que me escuches.'if m else None

def respond(session,text,automatic=False):
    canonical=colloquial(text)
    if not canonical:return dialogues_i17.respond(session,text,automatic=automatic)
    g=session.g
    turns=dialogues_i17.parts(canonical)
    with g.transaction():
        head=session._head()
        prior=session._read(session._last(),head)
        old=prior['data']
        result=dialogues_i17.interpret(g,dialogues_i17.bank(g),turns)
        if result['status']!='answer':turns=[]
        saved=session._append(prior,op='dialogue',question=text,answer=result['text'],context=turns,
             episode=old['episode'],step=old['step'],turns=old['turns'],request=None,
             fingerprint=digest(['dialogue',text]),result=result,normalized=canonical)
        session._read(saved['index'],head)
    return result

def command(g,op,args):
    if op=='aprender-criterio'and len(args)==1:
        x=read_input(args[0])
        if not isinstance(x,dict)or set(x)!={'name','domain','rights','fields','train','exam','transfer'}:
            raise ValueError('Lección de contraste incompleta')
        try:
            src=rights(x['rights']['origin'],x['rights']['license'],x['rights']['approved'])
            return publish(g,x['name'],x['domain'],src,[],x['fields'],x['train'],x['exam'],x['transfer'])
        except (KeyError,TypeError,IndexError,RecursionError)as exc:
            raise ValueError('Revisa el formato de la lección')from exc
    try:
        if op=='criterios'and not args:return catalog(g)
        if op=='evaluar'and len(args)==2:return use(g,args[0],[strict_json(args[1])])[0]
        if op=='evaluar-archivo'and len(args)==2:return use(g,args[0],read_input(args[1]))
        if op=='cotejar-archivo'and len(args)==1:return contrast(g,read_input(args[0]))
        if op=='cotejar'and len(args)==1:return contrast(g,strict_json(args[0]))
        if op=='comprobar'and len(args)==1:return contrast(g,parse_report(args[0]))
    except (ValueError,KeyError,IndexError,TypeError,RecursionError)as exc:
        return dict(status='abstain',text=str(exc))
    raise ValueError('Consulta la ayuda de criterios')
