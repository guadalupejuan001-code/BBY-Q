"""Learn clause boundaries and responses from annotated Spanish dialogues.

The instructor supplies aligned spans, not implementation code. The runtime
contains no course-specific vocabulary, routing table or named responses.
"""
from collections import Counter
from itertools import combinations
from pathlib import Path
from tempfile import TemporaryDirectory
import re
import unicodedata

import amplitudes_i16
import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE,digest,rights
from links_i12 import read_input

SIGNATURE['dialogue']='bounded dialogue turns -> grounded reply, follow-up or abstention'
BASE=8920000000000000000
LIB=(sk.ROOT/'ai/xi/genesis_skills/dialogues_i17.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
OPS=['literal','copia','vocabulario','suma','resta','minimo','maximo','distancia','orden','igualdad','referencia']
NUM=re.compile(r'(?:0|[1-9][0-9]{0,4})\Z')
WORD=re.compile(r"[^\W\d_]+(?:[-'][^\W\d_]+)*\Z")
CORRECTION=re.compile(r'^(?:corrijo|rectifico|corrección|correccion|mejor dicho)\s*[:,]?\s+',re.I)


def string(s,limit=600):
    if not isinstance(s,str)or not s.strip() or len(s)>limit or not s.isprintable():
        raise ValueError('Se necesita texto breve e imprimible')
    return ' '.join(unicodedata.normalize('NFC',s).split())


def fold(s):
    return s.lower().translate(str.maketrans('áéíóú','aeiou'))


SMALL=('cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince '
       'dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro '
       'veinticinco veintiseis veintisiete veintiocho veintinueve').split()
TENS='treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split()
SPOKEN={v:str(i)for i,v in enumerate(SMALL)}
SPOKEN.update(una='1',un='1',veintiuna='21',veintiun='21')
for _i,_v in enumerate(TENS,3):
    SPOKEN[_v]=str(10*_i)
    for _j in [*SMALL[1:10],'una','un']:
        SPOKEN[_v+' y '+_j]=str(10*_i+int(SPOKEN[_j]))


def referent(text):
    # Interpret "el mismo cine" and "el cine" as equivalent in a literal
    # comparison. Keep the original span for output and preserve other words.
    words=fold(text).split()
    same={'el':'mismo','la':'misma','los':'mismos','las':'mismas'}
    if len(words)>=3 and same.get(words[0])==words[1]:
        words.pop(1)
    return ' '.join(words)


def parts(raw):
    messages=[raw]if isinstance(raw,str)else sk.array(raw,1,8)
    turns=[]
    for msg in messages:
        for sentence in re.split(r'[.?!¿¡;|]+',string(msg)):
            sentence=sentence.strip(' ¿¡')
            if not sentence:continue
            sentence=re.sub(r'^(?:oye|hola|por favor), +','',sentence,flags=re.I)
            plain=CORRECTION.sub('',sentence)
            words=plain.replace(',',' ').split()
            if not 1<=len(words)<=48 or any(len(w)>60 or not (WORD.fullmatch(w)or NUM.fullmatch(w))for w in words):
                raise ValueError('Usa frases breves con palabras y cantidades enteras de 0 a 99999')
            turns.append([words,plain!=sentence])
    return sk.array(turns,1,8)


def signature(raw):
    return [[list(map(fold,w)),fix] for w,fix in parts(raw)]


def annotate(text,values):
    # Each labelled span must occur exactly once. Learn the surrounding words
    # and the placement of each field, regardless of its position in the turn.
    (words,fix),=parts(text)
    if fix or not isinstance(values,dict)or not 1<=len(values)<=4:
        raise ValueError('Se requiere una frase anotada por turno')
    marks={}
    occupied=set()
    for k,value in values.items():
        i2.check_name(k)
        v=string(value,180).split()
        if len(v)>12:raise ValueError('Campo demasiado largo')
        hits=[i for i in range(len(words))if words[i:i+len(v)]==v]
        if len(hits)!=1:raise ValueError('Se necesita un fragmento único en su turno')
        a=hits[0]
        span=set(range(a,a+len(v)))
        if occupied&span:raise ValueError('Fragmentos solapados')
        marks[a]=k
        occupied.update(span)
    pattern=[]
    for i,word in enumerate(words):
        if i not in occupied:pattern.append(fold(word))
        elif i in marks:
            if pattern and isinstance(pattern[-1],list):raise ValueError('Separa los campos con palabras')
            pattern.append([marks[i]])
    if len(pattern)==len(values):raise ValueError('Falta un ancla verbal')
    return pattern


def matches(pattern,words,numbers):
    norm=[fold(w)for w in words]
    found=[]
    def visit(i,j,data):
        if len(found)>1:return
        if i==len(pattern):
            if j==len(words):found.append(data)
            return
        if j>=len(words):return
        item=pattern[i]
        if isinstance(item,str):
            if item==norm[j]:visit(i+1,j+1,data)
            return
        key=item[0]
        end=min(j+(3 if key in numbers else 12),len(words)-len(pattern)+i+1)
        for stop in range(j+1,end+1):
            value=' '.join(words[j:stop])
            if key in numbers:
                if not NUM.fullmatch(value):
                    value=SPOKEN.get(fold(value))
                    if value is None:continue
            elif not all(WORD.fullmatch(v)for v in words[j:stop]):continue
            visit(i+1,stop,dict(data,**{key:value}))
    visit(0,0,{})
    return found


def parse(model,turns):
    fields={}
    changes=0
    conflict=False
    for words,correction in turns:
        options=[]
        for pattern in model['patterns']:
            for value in matches(pattern,words,model['numbers']):
                if value not in options:options.append(value)
        if not options:return None
        if len(options)!=1:return dict(status='conflict')
        update=options[0]
        repeat=bool(fields.keys()&update.keys())
        if correction and not repeat:return None
        if repeat:
            different=any(fold(fields[k])!=fold(v)for k,v in update.items())
            if different and not correction:conflict=True
            if correction:changes+=1
        fields.update(update)
    if conflict:return dict(status='conflict')
    missing=[k for k in model['fields']if k not in fields]
    if any(k in fields and k in ('hora','otra_hora')and int(fields[k])>23 for k in model['numbers']):
        return dict(status='unknown')
    if any(k in fields and fold(fields[k])not in values for k,values in model['closed'].items()):
        return dict(status='unknown')
    if missing:return dict(status='partial',missing=missing,fields=fields)
    return dict(status='ready',fields=fields,changes=changes)


def identifier(text):
    return int(digest(text)[:12],16)


def invoke(session,label,rows):
    return i2.invoke(session,sk.stage(BASE,[len(rows)])+sk.stage(BASE+100000,sk.flatten(rows))
                     +'call talk_'+label+'\nhalt\n'+LIB)[0]


def dictionary(xs,ys,limit):
    groups={}
    for x,y in zip(xs,ys,strict=True):
        if x in groups and groups[x]!=y:return None
        groups[x]=y
    if not 2<=len(groups)<=limit or min(Counter(xs).values())<2:return None
    return groups


def hypotheses(columns,numeric,ys):
    for i,col in enumerate(columns):
        yield [1,i],col
    for i,j in combinations(range(len(columns)),2):
        if (i in numeric)!=(j in numeric):continue
        if i in numeric:
            pairs=[(int(x),int(y))for x,y in zip(columns[i],columns[j],strict=True)]
            for code,op in [(3,lambda x,y:x+y),(4,lambda x,y:x-y),(5,min),(6,max),(7,lambda x,y:abs(x-y))]:
                yield [code,i,j],[str(op(x,y))for x,y in pairs]
            yield [4,j,i],[str(y-x)for x,y in pairs]
            signs=[1+(x>y)-(x<y)for x,y in pairs]
            table=dictionary(signs,ys,3)
            if table and len(table)==3:
                yield [8,i,j,*[table[k]for k in range(3)]],[table[k]for k in signs]
        else:
            signs=[int(referent(x)==referent(y))for x,y in zip(columns[i],columns[j],strict=True)]
            table=dictionary(signs,ys,2)
            if table:yield [9,i,j,table[0],table[1]],[table[k]for k in signs]
    for i,col in enumerate(columns):
        if i in numeric:continue
        keys=[fold(x)for x in col]
        links=[[j for j,c in enumerate(columns)if j!=i and c[t]==y] for t,y in enumerate(ys)]
        if all(len(group)==1 for group in links):
            references=dictionary(keys,[group[0]for group in links],8)
            if references and len(set(references.values()))>1:
                yield [10,i,references],[columns[references[k]][t] for t,k in enumerate(keys)]
        table=dictionary(keys,ys,8)
        if table and list(col)!=list(ys):yield [2,i,table],[table[k]for k in keys]


def induce(session,columns,numeric,ys):
    if len(set(ys))==1:return [0,ys[0]]
    pool=list(hypotheses(columns,numeric,ys))
    # Use lossless symbol IDs local to this column, including rejected candidates.
    vocab={}
    def token(s):return vocab.setdefault(s,len(vocab))
    rows=[[i,len(ys),*[v for a,b in zip(ys,pred,strict=True)for v in (token(a),token(b))]]
          for i,(_,pred)in enumerate(pool)]
    winners=[]
    for j in range(0,len(rows),8):
        winners.extend(t for t in invoke(session,'fit',rows[j:j+8]) if t>=0)
    if len(winners)!=1:
        raise ValueError('Varía los datos para identificar una regla única por segmento')
    return pool[winners[0]][0]


def compile_program(cfg):
    program=cfg['program']
    lex={}
    def symbol(s):
        key=identifier(s)
        if lex.setdefault(str(key),s)!=s:raise ValueError('Colisión de símbolos')
        return key
    blocks=[]
    tables=[]
    for inst in program:
        tag=inst[0]
        if tag==0:row=[0,symbol(inst[1])]
        elif tag in (2,10):
            _,column,table=inst
            row=[2,column,BASE+1032+8*(6*len(program)+len(tables)),len(table)]
            keys=set()
            for k,value in sorted(table.items()):
                keys.add(identifier(k))
                tables.extend([identifier(k),symbol(value)if tag==2 else -value-1])
            if len(keys)!=len(table):raise ValueError('Colisión de vocabulario')
        elif tag in (8,9):row=[*inst[:3],*map(symbol,inst[3:])]
        else:row=list(inst)
        blocks.extend(row+[0]*(6-len(row)))
    return [len(program),*blocks,*tables,identifier(cfg['patterns'])],lex


def fit(train,questions=None):
    rows=sk.array(train,12,128)
    patterns=[]
    frames=[]
    answers=[]
    roles=None
    seen=set()
    counts=Counter()
    for row in rows:
        turns,reply=sk.array(row,2,2)
        fields={}
        sets=[]
        texts=[]
        for pair in sk.array(turns,2,4):
            sentence,labels=sk.array(pair,2,2)
            pattern=annotate(sentence,labels)
            if fields.keys()&labels.keys():raise ValueError('Campo repetido en el ajuste')
            fields.update(labels)
            texts.append(sentence)
            sets.append(sorted(labels))
            if pattern not in patterns:patterns.append(pattern)
            counts[digest(pattern)]+=1
        code=digest(signature(texts))
        if code in seen:raise ValueError('Ejemplo repetido')
        seen.add(code)
        if roles is None:roles=sorted(sets)
        if sorted(sets)!=roles or len(fields)>8:raise ValueError('Conserva los campos de cada turno')
        frames.append(fields)
        parts_out=sk.array(reply,1,30)
        if any(not isinstance(s,str) or not s.isprintable()or not 1<=len(s)<=180 for s in parts_out):
            raise ValueError('Segmento de salida inválido')
        answers.append(parts_out)
    if min(counts.values())<3 or len(patterns)>24:raise ValueError('Repite cada construcción con datos distintos')
    keys=sorted(frames[0])
    columns=[[r[k]for r in frames]for k in keys]
    if any(len(set(c))<2 for c in columns):raise ValueError('Se necesita variación en cada campo')
    numeric={i for i,c in enumerate(columns)if all(NUM.fullmatch(v)for v in c)}
    with TemporaryDirectory()as d:
        start,end=Path(d)/'start',Path(d)/'end'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            program=[induce(s,columns,numeric,ys) for ys in zip(*answers,strict=True)]
        if not any(op[0]for op in program):raise ValueError('Respuesta constante')
        closed={keys[op[1]]:sorted(op[2])for op in program if op[0]in (2,10)}
        cfg=dict(operator=OP,fields=keys,numbers=[keys[i]for i in sorted(numeric)],
                 patterns=patterns,closed=closed,program=program)
        if questions is not None:
            if not isinstance(questions,dict)or set(questions)!={','.join(r)for r in roles}:
                raise ValueError('Cada turno necesita una pregunta de aclaración')
            cfg['questions']={k:string(v,250)for k,v in questions.items()}
        data,lex=compile_program(cfg)
        cfg.update(literals=lex,code_sha=digest(data))
        # Never persist the example-comparison buffer or target responses.
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            for j in range(0,len(data),320):i2.invoke(s,sk.stage(BASE+1024+j*8,data[j:j+320]))
            s.save(end)
        blob=end.read_bytes()
    parsed=[parse(cfg,parts([x for x,_ in row]))for row,_ in rows]
    if any(not p or p['status']!='ready' or p['fields']!=f for p,f in zip(parsed,frames,strict=True)):
        raise ValueError('Anotaciones ambiguas al releer las frases')
    if execute(blob,cfg,frames)!=[''.join(y)for y in answers]:raise ValueError('Falló la reconstrucción')
    return blob,cfg,rows


def execute(blob,cfg,frames):
    if cfg['operator']!=OP:raise ValueError('Modelo incompatible')
    keys=cfg['fields']
    compared={keys[i]for op in cfg['program']if op[0]==9 for i in op[1:3]}
    inputs=[]
    for f in sk.array(frames,1,256):
        inputs.append([int(f[k]) if k in cfg['numbers'] else
                       identifier(referent(f[k]) if k in compared else fold(f[k])) for k in keys]+[0]*(8-len(keys)))
    out=[]
    with TemporaryDirectory()as d:
        p=Path(d)/'bank'
        p.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',p)as s:
            for j in range(0,len(inputs),32):out.extend(invoke(s,'run',inputs[j:j+32]))
    if len(out)!=len(cfg['program'])*len(inputs):raise RuntimeError('Salida incompleta de XI')
    cursor=iter(out)
    results=[]
    for fields in frames:
        chunks=[]
        for tag,*args in cfg['program']:
            v=next(cursor)
            if tag in (1,10):val=fields[keys[-v-1]]
            elif 3<=tag<=7:val=str(v)
            else:val=cfg['literals'][str(v)]
            chunks.append(val)
        results.append(''.join(chunks))
    return results


def get(g,name):
    key='talk:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Falta una lección de diálogo')
    r=g.inspect(key)
    if r['representation']!='dialogue' or r['status']!='bounded_transfer':
        raise ValueError('Evaluación incompleta')
    return r


def use(g,name,requests):
    rec=get(g,name)
    cfg=rec['model']
    valid=[]
    out=[None]*len(sk.array(requests,1,256))
    for i,raw in enumerate(requests):
        try:info=parse(cfg,split_joint({name:rec},parts(raw)))
        except ValueError:continue
        if info and info['status']=='ready':valid.append((i,info['fields']))
    if valid:
        values=execute(g.payload(rec),cfg,[fields for _,fields in valid])
        for (i,_),text in zip(valid,values,strict=True):out[i]=text
    return out


def publish(g,product,name,domain,source,topics,exam,transfer):
    key='talk:'+i2.check_name(name)
    if g.has(key):raise ValueError('El nombre ya existe')
    domain=string(domain,300)
    blob,cfg,train=product
    seen={digest(signature([t for t,_ in turns]))for turns,_ in train}
    previous={''.join(y)for _,y in train}
    def assess(pairs):
        frames=[]
        expected=[]
        changes=0
        for row in sk.array(pairs,12,256):
            messages,reply=sk.array(row,2,2)
            code=digest(signature(messages))
            if code in seen:raise ValueError('Diálogo repetido entre fases')
            seen.add(code)
            state=parse(cfg,parts(messages))
            if not state or state['status']!='ready':raise ValueError('Diálogo reservado sin resolver')
            changes+=state['changes']
            frames.append(state['fields'])
            expected.append(string(reply,1200))
        result=execute(blob,cfg,frames)
        if result!=expected:raise ValueError('La regla falló en diálogos reservados')
        fresh=set(result)-previous
        if 2*len(fresh)<len(result):raise ValueError('Muy pocas respuestas nuevas')
        previous.update(result)
        return dict(total=len(result),correct=len(result),novel_distinct=len(fresh),changes=changes,split=digest(pairs))
    one,two=assess(exam),assess(transfer)
    check=dict(native_XI=True,native_selection=True,committed=True,restart_verified=True,query_count=len(train),
               holdout_total=one['total'],holdout_correct=one['correct'])
    with g.transaction():
        rec=g.publish(key,'dialogue',domain,topics,[],blob,cfg,check,source,
                      'Construcciones enseñadas y datos explícitos. Las interpretaciones sociales se deben confirmar con la persona.')
        g.log('learn:'+key,'induction',source,operator=OP,examples=digest(train),exam=one)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**two)
        if use(g,name,[x for x,y in transfer])!=[y for x,y in transfer]:
            raise RuntimeError('La respuesta cambió tras guardar la lección')
    return dict(id=key,domain=domain,topics=topics,examples=len(train),training=digest(train),exam=one,
                transfer=two,checkpoint=rec['snapshot'],fields=cfg['fields'],patterns=len(cfg['patterns']),
                operations=[OPS[r[0]]for r in cfg['program']if r[0]],code_sha=cfg['code_sha'],general_mastery=False)


def bank(g,name=None):
    names=[name]if name is not None else [k[5:]for k in g.keys()if k.startswith('talk:')]
    return {k:get(g,k)for k in names}


def route(records,turns):
    options={}
    for name,rec in records.items():
        info=parse(rec['model'],turns)
        if info:options[name]=info
    ready=[k for k,v in options.items()if v['status']=='ready']
    if len(ready)>1:
        return dict(status='clarify',candidates=ready,text='Veo varias lecturas posibles. ¿Cuál quieres usar? '+' / '.join(ready))
    if ready:
        name=ready[0]
        return dict(name=name,**options[name])
    if any(v['status']=='conflict'for v in options.values()):
        return dict(status='clarify',text='Los datos admiten más de una lectura. ¿Puedes reformular o decir «Corrijo» y repetir el dato correcto?')
    pending={k:v for k,v in options.items()if v['status']=='partial'}
    if pending:
        needed=sorted({k for v in pending.values()for k in v['missing']})
        prompt='¿Puedes completar la idea con estos datos? '+', '.join(k.replace('_',' ')for k in needed)+'.'
        if len(pending)==1:
            model=records[next(iter(pending))]['model']
            prompt=model.get('questions',{}).get(','.join(needed),prompt)
        return dict(status='ask',missing=needed,candidates=list(pending),text=prompt)
    if any(v['status']=='unknown'for v in options.values()):
        return dict(status='abstain',text='No reconozco esa opción. ¿Puedes decirlo de otra manera?',reason='vocabulary')
    return dict(status='abstain',reason='pattern',text='Todavía no reconozco esa forma de decirlo.')


def split_joint(records,turns):
    # A conjunction is a boundary only if the two clauses jointly support
    # exactly one complete reading. Keep normal uses of “y” inside spans.
    if len(turns)!=1 or turns[0][1]:return turns
    words=turns[0][0]
    options=[]
    for i in range(1,len(words)-1):
        if fold(words[i])not in ('y','pero'):continue
        pair=[[words[:i],False],[words[i+1:],False]]
        if route(records,pair)['status']=='ready':options.append(pair)
    if len(options)>1:raise ValueError('Hay varias separaciones posibles. Usa un punto entre ideas.')
    return options[0]if options else turns


def interpret(g,records,turns):
    r=route(records,turns)
    if r['status']!='ready':return r
    rec=records[r['name']]
    answer=execute(g.payload(rec),rec['model'],[r['fields']])[0]
    return dict(r,status='answer',text=answer,topics=rec['families'])


def short_reply(records,previous,incoming):
    # A direct answer such as "un consejo" can fill one known categorical
    # field only if the active question identifies exactly one model.
    if (not previous or previous['status']!='ask' or len(previous['candidates'])!=1
            or len(previous['missing'])!=1 or len(incoming)!=1 or incoming[0][1]):
        return incoming
    model=records[previous['candidates'][0]]['model']
    key=previous['missing'][0]
    words=incoming[0][0]
    allowed=model['closed'].get(key,[])
    if fold(' '.join(words))not in allowed:return incoming
    for pattern in model['patterns']:
        if [t for t in pattern if isinstance(t,list)]==[[key]]:
            return [[[w for t in pattern for w in (words if isinstance(t,list)else [t])],False]]
    return incoming


def respond(session,text,*,automatic=False,reset=False):
    """One atomic conversation event. Leave the earlier episode cursor untouched."""
    g=session.g
    try:incoming=[]if reset else parts(text)
    except ValueError:
        if automatic:return None
        raise
    with g.transaction():
        head=session._head()
        prior=session._read(session._last(),head)
        old=prior['data']
        context=[]
        for j in range(old['index'],0,-1):
            item=session._read(j,head)['data']
            if item['op']=='note':continue
            if item['op']=='dialogue':context=item['context']
            break
        if reset:
            result=dict(status='reset',text='Empezamos otro tema.')
            context=[]
        else:
            records=bank(g)
            incoming=split_joint(records,incoming)
            previous=route(records,context)if context else None
            incoming=short_reply(records,previous,incoming)
            use_previous=bool(previous and (previous['status']=='ask'or incoming[0][1]))
            turns=(context if use_previous else [])+incoming
            if len(turns)>8:raise ValueError('Usa /nuevo para iniciar otro tema')
            result=interpret(g,records,turns)
            if use_previous and result.get('reason')=='pattern' and not incoming[0][1]:
                turns=incoming
                result=interpret(g,records,turns)
            if result['status']=='abstain' and automatic and not incoming[0][1] and not use_previous:
                return None
            if result['status'] in ('answer','ask'):context=turns
        saved=session._append(prior,op='dialogue',question=text,answer=result['text'],context=context,
                    episode=old['episode'],step=old['step'],turns=old['turns'],request=None,
                    fingerprint=digest(['dialogue',text]),result=result)
        session._read(saved['index'],head)
    return result


def command(g,op,args):
    if op=='aprender-dialogo' and len(args)==1:
        r=read_input(args[0])
        if not isinstance(r,dict) or set(r)!={'name','domain','rights','train','exam','transfer'}:
            raise ValueError('Lección de diálogo incompleta')
        try:
            src=rights(r['rights']['origin'],r['rights']['license'],r['rights']['approved'])
            return publish(g,fit(r['train']),r['name'],r['domain'],src,[],r['exam'],r['transfer'])
        except (TypeError,KeyError,IndexError,RecursionError)as exc:
            raise ValueError('Revisa el formato de las demostraciones')from exc
    if op=='dialogos'and not args:
        return {name:dict(domain=r['domain'],topics=r['families'],fields=r['model']['fields'],
                          patterns=len(r['model']['patterns']))for name,r in bank(g).items()}
    try:
        if op=='escuchar-archivo'and len(args)==2:
            return use(g,args[0],sk.array(read_input(args[1]),1,256))
        if (op=='entender'and len(args)==1)or (op=='escuchar'and len(args)==2):
            records=bank(g,args[0]if op=='escuchar'else None)
            return interpret(g,records,split_joint(records,parts(args[-1])))
    except (ValueError,KeyError,IndexError,TypeError,RecursionError)as e:
        return dict(status='abstain',text=str(e),reason='input')
    raise ValueError('Consulta la ayuda sobre diálogos')
