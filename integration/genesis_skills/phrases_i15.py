"""Learn synchronous input/output rules from parallel text. XI executes the
learned token program. No course vocabulary, task names or teacher in inference.
"""
from collections import Counter, defaultdict
from functools import lru_cache
from itertools import combinations
from pathlib import Path
import re
import tempfile
import unicodedata

import plans_i14
import skills_i as sk
import skills_i2 as i2
from links_i12 import read_input
from skill_graph import SIGNATURE,digest,rights

SIGNATURE['phrase']='controlled utterance -> text with aligned spans or abstention'
BASE=8918000000000000000
LIB=(sk.ROOT/'ai/xi/genesis_skills/phrases_i15.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
NUM=re.compile(r'(?:0|-?[1-9][0-9]{0,5})\Z')
WORD=re.compile(r'[^\W\d_][\w]*\Z')
OPS=['literal','copia','vocabulario','terminacion','suma','resta','producto','comparacion','distancia','igualdad']


def tokens(s):
    if not isinstance(s,str) or not 1<=len(s)<=600 or not s.isprintable():
        raise ValueError('Se necesita una frase imprimible')
    xs=re.findall(r'-?[0-9]+|[^\W\d]\w*|[^\s\w]',unicodedata.normalize('NFC',s))
    if not 1<=len(xs)<=96 or any(len(x)>64 for x in xs):
        raise ValueError('Frase vacía o fuera del límite')
    return xs


def render(xs):
    out=''
    for x in xs:
        if out and x not in ',.;:!?)' and out[-1]not in '¿¡(':out+=' '
        out+=x
    return out


def normalized(s):return render(tokens(s))


def partition(xs,ys):
    table={}
    for a,b in zip(xs,ys,strict=True):
        if a in table and table[a]!=b:return None
        table[a]=b
    return table


def ending(xs,ys):
    edits=set()
    for a,b in zip(xs,ys,strict=True):
        i=0
        while i<min(len(a),len(b))and a[i]==b[i]:i+=1
        if not i:return None
        edits.add((a[i:],b[i:]))
    if len(edits)!=1:return None
    old,new=edits.pop()
    # Keep the shared input ending as context, not just the differing letters.
    for k in range(len(old)+1,min(map(len,xs))):
        shared=xs[0][-k:]
        if not all(x.endswith(shared)for x in xs):break
        new=shared[0]+new
        old=shared
    return [old,new]


def infer(columns,types,ys):
    if len(set(ys))==1:return [0,ys[0]]
    candidates=[]
    for i,x in enumerate(columns):
        if x==ys:candidates.append([1,i])
        elif types[i]=='w':
            if len(set(x))>=8:
                edit=ending(x,ys)
                if edit:candidates.append([3,i,*edit])
            counts=Counter(x)
            if 2<=len(counts)<=8 and min(counts.values())>=2:
                table=partition(x,ys)
                if table:candidates.append([2,i,table])
    for i,j in combinations(range(len(columns)),2):
        if types[i]!=types[j]:continue
        a,b=columns[i],columns[j]
        if types[i]=='n':
            pairs=list(zip(map(int,a),map(int,b)))
            for tag,x,y,values in [(4,i,j,[u+v for u,v in pairs]),(5,i,j,[u-v for u,v in pairs]),
                                   (5,j,i,[v-u for u,v in pairs]),(6,i,j,[u*v for u,v in pairs]),
                                   (8,i,j,[abs(u-v) for u,v in pairs])]:
                if list(map(str,values))==ys:candidates.append([tag,x,y])
            labels=[(u>v)-(u<v)for u,v in pairs]
            cmp=partition(labels,ys)
            if cmp and len(cmp)==3 and min(Counter(labels).values())>=2:
                candidates.append([7,i,j,cmp[-1],cmp[0],cmp[1]])
        else:
            equal=[x==y for x,y in zip(a,b)]
            cmp=partition(equal,ys)
            if cmp and len(cmp)==2 and min(Counter(equal).values())>=2:
                candidates.append([9,i,j,cmp[False],cmp[True]])
    if len(candidates)!=1:
        raise ValueError('La demostración admite varias reglas o ninguna. Varía un campo cada vez.')
    return candidates[0]


def structure(pairs):
    source=[tokens(x)for x,y in pairs]
    target=[tokens(y)for x,y in pairs]
    pattern,columns,types=[],[],[]
    for values in zip(*source,strict=True):
        if len(set(values))==1:
            pattern.append(values[0])
        else:
            if all(NUM.fullmatch(v)for v in values):kind='n'
            elif all(WORD.fullmatch(v)for v in values):kind='w'
            else:raise ValueError('Tipos mezclados')
            pattern.append(None)
            types.append(kind)
            columns.append(list(values))
    if not 1<=len(columns)<=10 or len(pattern)==len(columns):
        raise ValueError('Se necesitan palabras estables y campos variables')
    program=[infer(columns,types,list(y))for y in zip(*target,strict=True)]
    if not any(row[0] for row in program):raise ValueError('Respuesta constante')
    fixed={str(op[1]):sorted(op[2])for op in program if op[0]==2}
    # A two-way lexical choice can mark a special numeric value. Require
    # repeated contrasts and many different alternatives in the examples.
    agreements=[]
    for j,kind in enumerate(types):
        if kind!='n' or len(set(columns[j]))<7:continue
        special=[(n,hits)for n,hits in Counter(columns[j]).items()if hits>=4]
        for index,words in fixed.items():
            if len(words)!=2:continue
            i=int(index)
            for n,hits in special:
                for word in words:
                    if all((v==n)==(w==word)for v,w in zip(columns[j],columns[i],strict=True)):
                        agreements.append([j,n,i,word])
    return dict(pattern=pattern,types=types,program=program,vocabulary=fixed,agreements=agreements)


def separate(rows):
    # Two distinct readings may have identical lengths. Search repeated cues
    # without consulting a label describing the construction.
    try:return [structure(rows)]
    except ValueError as problem:
        text=str(problem)
    splits=set()
    for col in zip(*(tokens(x)for x,y in rows),strict=True):
        for k,n in Counter(col).items():
            if 8<=n<=len(rows)-8:
                splits.add(tuple(v==col[0] if len(set(col))==2 else (v==k)==(col[0]==k)for v in col))
    valid=[]
    for split in sorted(splits):
        try:parts=[structure([r for r,j in zip(rows,split)if j==chosen])for chosen in (True,False)]
        except ValueError:continue
        valid.append(parts)
    if len(valid)!=1:raise ValueError(text)
    return valid[0]


def parse(rule,words):
    pattern=rule['pattern']
    @lru_cache(None)
    def rec(i,j,k):
        if i==len(pattern):return [()]if j==len(words)else []
        if j==len(words):return []
        if pattern[i]is not None:
            if pattern[i].casefold()!=words[j].casefold():return []
            return rec(i+1,j+1,k)
        out=[]
        number=rule['types'][k]=='n'
        vocab=rule['vocabulary'].get(str(k))
        if vocab and words[j]not in vocab:return []
        for end in range(j+1,min(j+(1 if number or vocab else 12),len(words))+1):
            if not (NUM if number else WORD).fullmatch(words[end-1]):break
            for suffix in rec(i+1,end,k+1):
                out.append((' '.join(words[j:end]),*suffix))
                if len(out)>1:return out
        return out
    return rec(0,0,0)


def match(cfg,text):
    words=tokens(text)
    matches=[(r,fields)for r in cfg['rules']for fields in parse(r,words)]
    if len(matches)!=1:return None
    rule,fields=matches[0]
    for j,n,i,word in rule['agreements']:
        if (fields[j]==n)!=(fields[i]==word):return None
    for row in rule['program']:
        if row[0]==3:
            x=fields[row[1]]
            if ' 'in x or not x.endswith(row[2])or len(x)<=len(row[2]):return None
    return rule,fields


def compile_rules(rules):
    data=[]
    strings=[]
    vocabulary=sorted({k for r in rules for op in r['program']if op[0]==2 for k in op[2]})
    for r in rules:
        r['address']=BASE+1024+8*len(data)
        table=[]
        code=[len(r['program'])]
        start=r['address']+8*(1+5*len(r['program']))
        for op in r['program']:
            tag=op[0]
            if tag==0:
                row=[0,len(strings)]
                strings.append(op[1])
            elif tag==2:
                row=[2,op[1],start+8*len(table),len(op[2])]
                for word,out in sorted(op[2].items()):
                    table.extend([vocabulary.index(word),len(strings)])
                    strings.append(out)
            elif tag==3:row=op[:2]
            elif tag in (7,9):
                row=[tag,op[1],op[2],len(strings),len(strings)+1]
                strings.extend(op[3:])
            else:row=op
            code.extend([*row,*([0]*(5-len(row)))])
        data.extend(code+table)
    if len(data)>11000:raise ValueError('Programa demasiado grande')
    with tempfile.TemporaryDirectory()as tmp:
        start,end=Path(tmp)/'start',Path(tmp)/'model'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start)as s:
            for i in range(0,len(data),512):
                i2.invoke(s,sk.stage(BASE+1024+i*8,data[i:i+512]))
            s.save(end)
        return end.read_bytes(),dict(operator=OP,rules=rules,vocabulary=vocabulary,strings=strings,
                                     cells=len(data),code_sha=digest(data))


def pairs(rows,lo=8,hi=256):
    items=[]
    for row in sk.array(rows,lo,hi):
        x,y=sk.array(row,2,2)
        items.append([normalized(x),normalized(y)])
    if len({x.casefold()for x,y in items})!=len(items):raise ValueError('Ejemplo repetido')
    return items


def fit(train):
    train=pairs(train)
    groups=defaultdict(list)
    for x,y in train:groups[len(tokens(x))].append((x,y))
    if len(groups)>8 or any(len(g)<8 for g in groups.values()):
        raise ValueError('Cada construcción necesita al menos ocho contrastes')
    rules=[r for n in sorted(groups)for r in separate(groups[n])]
    if len(rules)>8:raise ValueError('Demasiadas construcciones')
    blob,cfg=compile_rules(rules)
    if execute(blob,cfg,[x for x,y in train])!=[y for x,y in train]:
        raise ValueError('Solapamiento o fallo de reconstrucción')
    return blob,cfg,train


def execute(blob,cfg,texts):
    if cfg['operator']!=OP:raise ValueError('Operador incompatible')
    sk.array(texts,1,256)
    answers=[None]*len(texts)
    supported=[]
    for k,text in enumerate(texts):
        m=match(cfg,text)
        if m is not None:supported.append((k,*m))
    if not supported:return answers
    with tempfile.TemporaryDirectory()as tmp:
        path=Path(tmp)/'learned'
        path.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',path)as s:
            for i in range(0,len(supported),12):
                batch=supported[i:i+12]
                frame=[]
                for _,r,fields in batch:
                    codes={v:j for j,v in enumerate(cfg['vocabulary'])}
                    values=[int(x)if t=='n'else codes.setdefault(x,len(codes))
                            for t,x in zip(r['types'],fields,strict=True)]
                    frame.extend([r['address'],*values,*([0]*(10-len(values)))])
                source=sk.stage(BASE,[len(batch)])+sk.stage(BASE+100000,frame)
                raw=iter(i2.invoke(s,source+'call phrases_run\nhalt\n'+LIB)[0])
                for k,r,fields in batch:
                    result=[]
                    missing=False
                    for op in r['program']:
                        tag,v=next(raw),next(raw)
                        if tag==0:
                            if v<0:missing=True
                            else:result.append(cfg['strings'][v])
                        elif tag==1:result.append(fields[v])
                        elif tag==3:
                            x=fields[v]
                            result.append(x[:len(x)-len(op[2])]+op[3])
                        elif tag==4:result.append(str(v))
                        else:raise RuntimeError('Operación XI desconocida')
                    if not missing:answers[k]=render(result)
                if next(raw,None)is not None:raise RuntimeError('Salida XI sobrante')
    return answers


def get(g,name):
    key='phrase:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Frase desconocida')
    rec=g.inspect(key)
    if rec['representation']!='phrase'or rec['status']!='bounded_transfer':
        raise ValueError('Falta la prueba de transferencia')
    return rec


def use(g,name,texts):
    rec=get(g,name)
    return execute(g.payload(rec),rec['model'],texts)


def publish(g,product,name,domain,source,topics,exam,transfer):
    key='phrase:'+i2.check_name(name)
    if g.has(key):raise ValueError('Nombre ocupado')
    if not isinstance(domain,str)or not domain.isprintable()or not 1<=len(domain)<=260:
        raise ValueError('Describe la tarea')
    blob,cfg,train=product
    seen={x.casefold()for x,y in train}
    outputs={y for x,y in train}
    def assess(rows):
        rows=pairs(rows,8,128)
        if any(x.casefold()in seen for x,y in rows):raise ValueError('Consultas compartidas')
        seen.update(x.casefold()for x,y in rows)
        predicted=execute(blob,cfg,[x for x,y in rows])
        if predicted!=[y for x,y in rows]:raise ValueError('No superó el examen reservado')
        new=sum(y not in outputs for y in predicted)
        if new<len(rows)//2:raise ValueError('Faltan respuestas inéditas')
        outputs.update(predicted)
        return dict(total=len(rows),correct=len(rows),novel_outputs=new,split=digest(rows))
    checked=assess(exam)
    held=assess(transfer)
    receipt=dict(committed=True,native_XI=True,restart_verified=True,query_count=len(train),
                 holdout_correct=checked['correct'],holdout_total=checked['total'])
    with g.transaction():
        rec=g.publish(key,'phrase',domain,topics,[],blob,cfg,receipt,source,
                      'Lenguaje controlado. Un análisis único no garantiza la verdad de la premisa.')
        g.log('learn:'+key,'induction',source,operator=OP,examples=digest(train),exam=checked)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**held)
        if use(g,name,[x for x,y in transfer])!=[y for x,y in pairs(transfer)]:
            raise ValueError('No se recuperó el modelo')
    return dict(id=key,domain=domain,topics=topics,examples=len(train),training=digest(train),
                exam=checked,transfer=held,checkpoint=rec['snapshot'],bytes=len(blob),
                rules=cfg['rules'],general_mastery=False)


def interpret(g,text):
    found=[]
    for key in g.keys():
        if not key.startswith('phrase:'):continue
        rec=get(g,key[7:])
        if match(rec['model'],text) is None:continue
        result=execute(g.payload(rec),rec['model'],[text])[0]
        if result is not None:found.append((key[7:],result))
    if len(found)!=1:
        return dict(status='abstain',reason='Varias lecturas'if found else 'Sin lectura comprobada',
                    candidates=[k for k,v in found])
    return dict(status='answer',name=found[0][0],text=found[0][1])


def plan_from_text(g,text):
    result=interpret(g,text)
    if result.get('name')!='objetivo':raise ValueError('No se identificó un objetivo de planificación')
    parts=result['text'].split(' | ')
    if len(parts)!=4:raise ValueError('Faltan campos del plan')
    name,initial,goal,block=parts
    if name not in {k[5:]for k in g.keys()if k.startswith('plan:')}:
        raise ValueError('Entorno desconocido')
    query=dict(inicio=[initial],meta=[goal],bloqueadas=[]if block=='ninguna'else [block])
    route=plans_i14.use(g,name,[query])[0]
    return dict(status='answer',reading=result['text'],name=name,query=query,route=route)


def command(g,op,args):
    if op=='aprender-frases'and len(args)==1:
        try:
            req=read_input(args[0])
            if set(req)!={'domain','name','rights','train','exam','transfer'}:
                raise ValueError('Formato de lección incorrecto')
            src=req['rights']
            source=rights(src['origin'],src['license'],src['approved'])
            return publish(g,fit(req['train']),req['name'],req['domain'],source,[],req['exam'],req['transfer'])
        except (KeyError,TypeError,IndexError,RecursionError)as exc:
            raise ValueError('Lección incompleta')from exc
    try:
        if op=='frases'and not args:
            return {k[7:]:get(g,k[7:])['domain']for k in g.keys()if k.startswith('phrase:')}
        if op=='interpretar'and len(args)==1:return interpret(g,args[0])
        if op=='trazar'and len(args)==1:return plan_from_text(g,args[0])
        if op=='frase'and len(args)==2:
            y=use(g,args[0],[args[1]])[0]
            if y is not None:return dict(status='answer',name=args[0],text=y)
            raise ValueError('No hay una lectura inequívoca con el vocabulario aprendido')
        if op=='frases-archivo'and len(args)==2:
            return use(g,args[0],read_input(args[1]))
    except (ValueError,KeyError,TypeError,IndexError,RecursionError)as exc:
        return dict(status='abstain',reason=str(exc))
    raise ValueError('Consulta la ayuda sobre frases')
