"""Inferir llamadas Python entre módulos. Nunca importa ni ejecuta los proyectos de entrada."""
import ast
import keyword
from collections import defaultdict
from pathlib import PurePosixPath
from sintetizar34 import put

def name(n):
    if isinstance(n,ast.Name):return n.id
    if isinstance(n,ast.Attribute):return n.attr
    return ''

def public(s):
    return s and s.isidentifier() and not s.startswith('_') and not keyword.iskeyword(s)

def module_of(file,ref,modules):
    path=PurePosixPath(file)
    part=ref.replace('.','/')+'.py'
    for p in [str(path.parent/part),part]:
        if p in modules and p!=file:return p
    if '/' in part:
        known=[m for m in modules if m.endswith('/'+part)]
        if len(known)==1:return known[0]
    return None

def origin(expr,bindings,mods,level=0):
    if level>6:return
    if isinstance(expr,ast.Name) and expr.id in bindings:
        return origin(bindings[expr.id],bindings,mods,level+1)
    if isinstance(expr,ast.Call) and name(expr.func)=='module_from_spec' and expr.args:
        return origin(expr.args[0],bindings,mods,level+1)
    if isinstance(expr,ast.Call) and name(expr.func)=='spec_from_file_location' and len(expr.args)>1:
        return origin(expr.args[1],bindings,mods,level+1)
    for value in ast.walk(expr):
        if isinstance(value,ast.Constant) and type(value.value) is str and value.value.endswith('.py'):
            s=value.value.replace('\\','/').lstrip('/')
            found=[f for f in mods if f==s or f.endswith('/'+s)]
            if len(found)==1:return found[0]

def edges(src,tree,mods):
    direct={}
    aliases={}
    defs={}
    for stmt in tree.body:
        if isinstance(stmt,ast.ImportFrom) and stmt.module and stmt.level<=1:
            mod=module_of(src,stmt.module,mods)
            if mod:
                for a in stmt.names:
                    if public(a.name):direct[a.asname or a.name]=(mod,a.name)
        if isinstance(stmt,ast.Import):
            for a in stmt.names:
                mod=module_of(src,a.name,mods)
                if mod and ('.' not in a.name or a.asname):
                    aliases[a.asname or a.name]=mod
        if isinstance(stmt,ast.Assign) and len(stmt.targets)==1 and isinstance(stmt.targets[0],ast.Name):
            key=stmt.targets[0].id
            defs[key]=stmt.value
            if isinstance(stmt.value,ast.Call) and name(stmt.value.func)=='module_from_spec':
                mod=origin(stmt.value,defs,mods)
                if mod:aliases[key]=mod
    parent={child:n for n in ast.walk(tree) for child in ast.iter_child_nodes(n)}
    read=defaultdict(set)
    for n in ast.walk(tree):
        if isinstance(n,ast.Subscript) and isinstance(n.value,ast.Name) and isinstance(n.slice,ast.Constant) and type(n.slice.value) is str:
            read[n.value.id].add(n.slice.value)
    for call in ast.walk(tree):
        if not isinstance(call,ast.Call):continue
        f=call.func
        link=direct.get(f.id) if isinstance(f,ast.Name) else None
        if isinstance(f,ast.Attribute) and isinstance(f.value,ast.Name) and f.value.id in aliases and public(f.attr):
            link=aliases[f.value.id],f.attr
        if not link:continue
        keys=set()
        container=parent.get(call)
        if isinstance(container,ast.Assign):
            for t in container.targets:
                if isinstance(t,ast.Name):keys.update(read[t.id])
        if isinstance(container,ast.Subscript) and isinstance(container.slice,ast.Constant) and type(container.slice.value) is str:
            keys.add(container.slice.value)
        yield link,call,keys

def exports(tree):
    out=set()
    for stmt in tree.body:
        if isinstance(stmt,(ast.FunctionDef,ast.ClassDef,ast.AsyncFunctionDef)):out.add(stmt.name)
        if isinstance(stmt,ast.Assign):
            out.update(t.id for x in stmt.targets for t in ast.walk(x) if isinstance(t,ast.Name) and isinstance(t.ctx,ast.Store))
        if isinstance(stmt,ast.AnnAssign) and isinstance(stmt.target,ast.Name):out.add(stmt.target.id)
        if isinstance(stmt,(ast.Import,ast.ImportFrom)):
            out.update(a.asname or a.name for a in stmt.names)
    return out

def local_nodes(block):
    """Los retornos de definiciones anidadas pertenecen a otra interfaz."""
    q=list(block.body)
    while q:
        n=q.pop()
        if isinstance(n,(ast.ClassDef,ast.FunctionDef,ast.AsyncFunctionDef,ast.Lambda)):
            continue
        yield n
        q.extend(ast.iter_child_nodes(n))

def outputs(fn):
    """Devuelve la forma demostrable del valor devuelto, o None si no puede inferirse."""
    seen=[]
    for n in local_nodes(fn):
        if not isinstance(n,ast.Return):continue
        x=n.value
        if isinstance(x,ast.Dict) and all(isinstance(k,ast.Constant) for k in x.keys):
            seen.append({k.value for k in x.keys})
        elif isinstance(x,ast.Call) and name(x.func)=='dict' and not x.args and all(z.arg for z in x.keywords):
            seen.append({z.arg for z in x.keywords})
        elif isinstance(x,(ast.Tuple,ast.List,ast.Constant)):seen.append(set())
        else:return None
    return set.intersection(*seen) if seen else set()

def binding(fn,num,keys):
    """Busca un cableado válido de argumentos posicionales y por nombre, sin inventar valores."""
    a=fn.args
    if a.vararg or a.kwarg or fn.decorator_list or not public(fn.name):return
    posonly=[x.arg for x in a.posonlyargs]
    positional=posonly+[x.arg for x in a.args]
    kwonly=[x.arg for x in a.kwonlyargs]
    all_args=positional+kwonly
    required=set(positional[:len(positional)-len(a.defaults)])
    required.update(k for k,d in zip(kwonly,a.kw_defaults) if d is None)
    if not set(keys)<=set(all_args) or num+len(keys)>len(all_args):return
    values={k:k for k in keys}
    free=[k for k in all_args if k not in keys]
    if set(keys)&set(positional[:num]):return
    # Conservar la posición declarada. No se decide entre varias palabras clave opcionales.
    if num>len(positional) and num-len(positional)<len([k for k in kwonly if k not in keys]):return
    for i,k in enumerate(free[:num]):
        if 'v'+str(i) in keys:return
        values[k]='v'+str(i)
    if not required.issubset(values):return
    args=[]
    skipped=False
    for k in posonly:
        if k not in values:skipped=True
        elif skipped:return
        else:args.append(values[k])
    for k in all_args[len(posonly):]:
        if k in values:args.append(k+'='+values[k])
    return fn.name+'('+', '.join(args)+')'

def synthesize(modules,data,changes,proofs,issues):
    work=defaultdict(list)
    for file,(tree,_) in modules.items():
        for (mod,old),call,keys in edges(file,tree,modules):
            if old not in exports(modules[mod][0]):
                work[mod,old].append((file,call,keys))
    adapters=[]
    for (mod,old),uses in sorted(work.items()):
        existing=changes.get(mod,data[mod])
        tree=ast.parse(existing)
        patterns={(len(c.args),tuple(sorted(k.arg or '' for k in c.keywords))) for _,c,_ in uses}
        def skip(reason):
            issues.append({'archivo':mod,'interfaz':old,'motivo':reason})
        if len(patterns)!=1 or any(isinstance(a,ast.Starred) for _,c,_ in uses for a in c.args):
            skip('Las llamadas usan formas distintas o parámetros dinámicos')
            continue
        n,kw=next(iter(patterns))
        if '' in kw or any(not public(k) for k in kw):
            skip('Parámetros dinámicos')
            continue
        needed=set().union(*(r for _,_,r in uses))
        choices=[]
        for fn in tree.body:
            if not isinstance(fn,ast.FunctionDef):continue
            got=outputs(fn)
            if needed and (got is None or not needed<=got):continue
            if any(isinstance(x,(ast.Yield,ast.YieldFrom)) for x in local_nodes(fn)):continue
            expr=binding(fn,n,kw)
            if expr:choices.append((fn,expr))
        if len(choices)!=1:
            skip('Hay '+str(len(choices))+' destinos compatibles. Se requiere evidencia adicional')
            continue
        fn,expr=choices[0]
        args=['v'+str(i) for i in range(n)]+(['*',*kw] if kw else [])
        if fn.name in args or fn.name==old:
            skip('Nombre ambiguo')
            continue
        code='def '+old+'('+', '.join(args)+'):\n    return '+expr+'\n'
        pos=sum(map(len,existing.splitlines(True)[:fn.end_lineno]))
        changes[mod]=put(existing,[(pos,pos,'\n\n'+code+'\n')])
        proofs[mod]=proofs.get(mod,"")+"\n"+code
        adapters.append({'clase':'interfaz','productor':mod,'simbolo':old,'destino':fn.name,
                         'consumidores':sorted({f for f,_,_ in uses}),'sitios':len(uses),
                         'argumentos':len(args)-bool(kw),'claves_observadas':sorted(needed)})
    return adapters
