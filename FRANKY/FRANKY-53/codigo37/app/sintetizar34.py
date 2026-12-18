"""Inducción de rutas tipadas, composición de operadores y escritura por posición AST."""
import ast
import json
import re
import hashlib
import subprocess
from collections import defaultdict
from pathlib import Path

HERE=Path(__file__).resolve().parent
ITEM=None
SAFE=2**53-1

def require(condition, why):
    if not condition:
        raise ValueError(why)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def unique_object(items):
    out=dict(items)
    require(len(out)==len(items),'Claves repetidas en JSON')
    return out

def parse_file(path, data):
    def load(s):
        return json.loads(s,object_pairs_hook=unique_object,parse_constant=lambda x: (_ for _ in ()).throw(ValueError(x)))
    s=data.decode('utf-8-sig')
    if path.endswith('.jsonl'):
        return [load(line) for line in s.splitlines() if line.strip()]
    return [load(s)]

def walk(x,path=()):
    if isinstance(x,dict):
        for k,v in x.items():
            yield from walk(v,path+(k,))
    elif isinstance(x,list):
        for v in x:
            yield from walk(v,path+(ITEM,))
    elif type(x) is int:
        yield path,x

def canonical(path):
    # Las claves decimales forman mapas. Los índices de listas conservan un tipo separado.
    return tuple(('lista',) if k is ITEM else ('mapa',) if k.isdecimal() else ('campo',k) for k in path)

def infer(node, reports):
    cols=defaultdict(list)
    for f,docs in reports.items():
        for doc in docs:
            for path,v in walk(doc):
                cols[f,canonical(path)].append(v)
    # La edición 33 admite 21 cifras. Una columna con datos de mayor longitud se reserva para revisión.
    batches={k:[str(n) for n in vals] for k,vals in cols.items()
             if vals and max(abs(v) for v in vals)<10**21}
    out=subprocess.run([node,str(HERE/'criterio34.mjs')],input=json.dumps(list(batches.values())),
        check=True,capture_output=True,timeout=55,text=True)
    plans=json.loads(out.stdout)
    require(len(plans)==len(batches),'Respuesta incompleta del selector')
    found=defaultdict(list)
    missing=[]
    for (f,p),plan in zip(batches,plans):
        vals=cols[f,p]
        if plan.get('operador')=='decimal' and min(vals)>=-(1<<63) and max(vals)<1<<64:
            found[f].append((p,plan,vals))
        elif plan['diferencias']:
            missing.append({'archivo':f,'ruta':p,'motivo':'Muestra no concluyente o fuera del dominio'})
    for f,p in cols.keys()-batches.keys():
        missing.append({'archivo':f,'ruta':p,'motivo':'Excede el intervalo de observación'})
    return found,missing,len(cols)

def trie(paths):
    root={}
    for path in paths:
        t=root
        for step in path:
            require('value' not in t,'Rutas incompatibles')
            t=t.setdefault(step,{})
        require(not t or 'value' in t,'Rutas incompatibles')
        t['value']=True
    return root

def reference(x,t,back=False):
    if 'value' in t:
        if x is None:return None
        if back:
            require(type(x) is str and str(int(x))==x,'Se perdió el tipo decimal')
            return int(x)
        require(type(x) is int and -(1<<63)<=x<1<<64,'Tipo no entero en una ruta aprendida')
        return str(x)
    if isinstance(x,list) and ('lista',) in t:
        return [reference(v,t[('lista',)],back) for v in x]
    if isinstance(x,dict):
        def nested(k,v):
            step=('mapa',) if k.isdecimal() else ('campo',k)
            return reference(v,t[step],back) if step in t else v
        return {k:nested(k,v) for k,v in x.items()}
    return x

def compile_tree(paths,symbol):
    """Genera una función por subárbol distinto. Los nombres y la profundidad se deducen."""
    root=trie(paths)
    parts=[]
    available={}
    def emit(t):
        spec=repr(sorted((repr(k),repr(v)) for k,v in t.items()))
        if spec in available:return available[spec]
        if 'value' in t:
            body=['if x is None: return None',
                'if type(x) is not int or not -(1 << 63) <= x < (1 << 64):',
                "    raise ValueError('Se requiere un entero original de 64 bits')",
                'return str(x)']
        else:
            body=[]
            if ('lista',) in t:
                sub=emit(t[('lista',)])
                body.extend(['if isinstance(x, (tuple, list)):',f'    return [{sub}(v) for v in x]'])
            fields=defaultdict(list)
            for key in sorted(t):
                if key[0]=='campo':fields[emit(t[key])].append(key[1])
            if fields or ('mapa',) in t:
                body+=['if isinstance(x, dict):','    out = x.copy()']
                for ref,keys in fields.items():
                    body.extend([f'    for name in {tuple(keys)!r}:','        if name in x:',
                                 f'            out[name] = {ref}(x[name])'])
                if ('mapa',) in t:
                    ref=emit(t[('mapa',)])
                    body.extend(['    for name, v in x.items():','        if str(name).isdecimal():',
                                 f'            out[name] = {ref}(v)'])
                body.append('    return out')
            body.append('return x')
        name='op_'+str(len(available))
        available[spec]=name
        parts.append('    def '+name+'(x):\n'+''.join('        '+s+'\n' for s in body))
        return name
    fn=emit(root)
    code='def '+symbol+'(dato):\n'+''.join(parts)+'    return '+fn+'(dato)\n'
    return code,len(parts)

def offset(data,node,end=False):
    ls=data.splitlines(True)
    line,col=(node.end_lineno,node.end_col_offset) if end else (node.lineno,node.col_offset)
    return sum(map(len,ls[:line-1]))+col

def before_code(data,tree):
    end=0
    for n in tree.body:
        doc=isinstance(n,ast.Expr) and isinstance(n.value,ast.Constant) and isinstance(n.value.value,str)
        if doc or isinstance(n,(ast.Import,ast.ImportFrom)):
            end=n.end_lineno
        else:break
    lines=data.splitlines(True)
    if not end:
        for line in lines:
            if line.strip() and not line.lstrip().startswith(b'#'):break
            end+=1
    return sum(map(len,lines[:end]))

def put(data,changes):
    last=len(data)
    for i,j,insert in sorted(changes,reverse=True):
        require(0<=i<=j<=last,'Cambios solapados')
        data=data[:i]+insert.encode()+data[j:]
        last=i
    compile(data,'<propuesta>','exec')
    return data

def json_sites(tree):
    mods=set()
    names=set()
    for n in ast.walk(tree):
        if isinstance(n,ast.Import):
            mods.update(s.asname or s.name for s in n.names if s.name=='json')
        if isinstance(n,ast.ImportFrom) and n.module=='json':
            names.update(s.asname or s.name for s in n.names if s.name in ('dump','dumps'))
    for n in ast.walk(tree):
        if not isinstance(n,ast.Call):continue
        f=n.func
        match=isinstance(f,ast.Name) and f.id in names
        match|=isinstance(f,ast.Attribute) and f.attr in ('dump','dumps') and isinstance(f.value,ast.Name) and f.value.id in mods
        if match:
            obj=n.args[0] if n.args else next((k.value for k in n.keywords if k.arg=='obj'),None)
            if obj and not isinstance(obj,ast.Starred):yield n,obj

def strings(tree):
    return {n.value for n in ast.walk(tree) if isinstance(n,ast.Constant) and type(n.value) is str}

def features(file,paths,name,tree,sites):
    path=Path(file)
    names=strings(tree)
    other=Path(name)
    common=0
    for x,y in zip(path.parent.parts,other.parent.parts):
        if x!=y:break
        common+=1
    overlap=set(k[1] for p in paths for k in p if k[0]=='campo') & names
    base=any(Path(lit).name==path.name for lit in names if len(lit)<500)
    any_file=any(lit.endswith(('.json','.jsonl')) for lit in names)
    return [1,int(base),int(bool(overlap)),int(common>0),int(path.parent==other.parent),
            int(path.stem==other.stem),int(any_file and not base),int(len(sites)>1),
            int(base and common>0),int(bool(overlap) and not any_file),int(common==0 and bool(path.parent.parts) and bool(other.parent.parts))]

def rank(file,paths,modules,weights):
    choices=[]
    for name,(tree,sites) in modules.items():
        if not sites:continue
        v=features(file,paths,name,tree,sites)
        score=sum(w*x for w,x in zip(weights,v,strict=True))
        choices.append((score,name))
    return sorted(choices,key=lambda t:(-t[0],t[1]))

def encode_docs(name,docs):
    if name.endswith('.jsonl'):
        text=''.join(json.dumps(row,ensure_ascii=False,allow_nan=False)+'\n' for row in docs)
    else:text=json.dumps(docs[0],indent=2,ensure_ascii=False,allow_nan=False)+'\n'
    return text.encode()

def resolve(files,found,reports,symbol):
    """Síntesis por contraejemplos. Una ruta inicial, revisión y extensión mínima."""
    selected=set()
    first=next(p for name in files for p,_,_ in found[name])
    selected.add(first)
    trail=[]
    goal={name:trie([p for p,_,_ in found[name]]) for name in files}
    required={name:{p for p,_,_ in found[name]} for name in files}
    while True:
        code,ops=compile_tree(sorted(selected),symbol)
        ns={'__builtins__':dict(isinstance=isinstance,type=type,int=int,dict=dict,tuple=tuple,str=str,list=list,ValueError=ValueError)}
        exec(compile(code,'<programa sintetizado>','exec'),ns)
        fn=ns[symbol]
        mismatch=None
        for name in files:
            for j,row in enumerate(reports[name]):
                if fn(row)==reference(row,goal[name]):continue
                absent=sorted({canonical(path) for path,_ in walk(row)} & (required[name]-selected))
                require(absent,'Contratos incompatibles para una misma salida')
                mismatch={'archivo':name,'registro':j,'ruta_faltante':absent[0]}
                break
            if mismatch:break
        trail.append({'rutas':len(selected),'programa':digest(code.encode()),'contraejemplo':mismatch})
        if mismatch is None:return code,ops,fn,trail
        selected.add(mismatch['ruta_faltante'])

def link_reports(reports,found,modules,data,model,changes,proofs,issues):
    groups=defaultdict(list)
    audit=[]
    for name,rows in sorted(found.items()):
        paths=[p for p,_,_ in rows]
        ranked=rank(name,paths,modules,model['pesos'])
        best=ranked[0] if ranked else (0,None)
        second=max(0,ranked[1][0] if len(ranked)>1 else 0)
        audit.append({'informe':name,'candidatos':ranked[:3],'camino':[p for p in paths]})
        if (best[0]<model['corte'] or best[0]-second<model['margen'] or
                any(p.get('solo_lectura') for _,p,_ in rows) or len(modules[best[1]][1])!=1):
            # El camino es verificable aunque el productor sea ambiguo. No editar sus fuentes.
            groups[None].append(name)
            continue
        groups[best[1]].append(name)
    adapters=[]
    external={}
    for name in groups.pop(None,[]):
        paths=sorted(set(p for p,_,_ in found[name]))
        symbol='_leer_'+digest(repr(paths).encode())[:10]
        code,ops,fn,trail=resolve([name],found,reports,symbol)
        expected=trie(paths)
        target=[fn(row) for row in reports[name]]
        require(target==[reference(row,expected) for row in reports[name]],'Error en lector independiente')
        require([reference(row,expected,True) for row in target]==reports[name],'Lectura no reversible')
        external[name]=encode_docs(name,target)
        proofs[name]=code
        adapters.append({'clase':'lector externo','simbolo':symbol,'salidas':[name],
            'operadores':ops,'ciclos':trail,'filas_probadas':len(target),'productor':None})
    for src,files in groups.items():
        tree,sites=modules[src]
        paths=sorted(set(path for name in files for path,_,_ in found[name]))
        if len(sites)!=1:
            issues.append({'archivo':src,'motivo':'Varias salidas JSON en el mismo módulo'})
            continue
        symbol='_serializar_'+digest(repr(paths).encode())[:10]
        require(symbol not in data[src].decode(),'Nombre ya ocupado')
        code,ops,fn,trail=resolve(files,found,reports,symbol)
        batches=0
        for name in files:
            expected=trie([p for p,_,_ in found[name]])
            output=[]
            for row in reports[name]:
                got=fn(row)
                require(got==reference(row,expected) and reference(got,expected,True)==row,'Cambios colaterales')
                output.append(got)
            wire=encode_docs(name,output)
            require(parse_file(name,wire)==output,'Serialización inválida')
            changes[name]=wire
            batches+=len(output)
        _,arg=sites[0]
        start,stop=offset(data[src],arg),offset(data[src],arg,True)
        pos=before_code(data[src],tree)
        original=data[src][start:stop].decode()
        changes[src]=put(data[src],[(pos,pos,'\n'+code+'\n'),(start,stop,symbol+'('+original+')')])
        proofs[src]=code
        adapters.append({'clase':'serialización','productor':src,'salidas':files,'operadores':ops,'ciclos':trail,
                         'simbolo':symbol,'filas_probadas':batches,'linea':arg.lineno})
    return adapters,audit,external
