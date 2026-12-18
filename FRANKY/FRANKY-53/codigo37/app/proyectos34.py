"""REVERSE IA 34. Recibe un árbol local y publica una copia independiente o se abstiene."""
import ast, difflib, json, os, shutil, stat, subprocess, sys, tempfile
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from sintetizar34 import require,digest,infer,link_reports,parse_file,json_sites,canonical
from enlaces34 import synthesize

def write_json(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')

def index_tree(root):
    files={}
    for folder,dirs,names in os.walk(root,followlinks=False):
        dirs[:]=sorted(d for d in dirs if d not in {'.git','__pycache__'})
        for entry in dirs:
            require(not (Path(folder)/entry).is_symlink(),'Directorio enlazado')
        for name in sorted(names):
            file=Path(folder)/name
            key=file.relative_to(root).as_posix()
            require(stat.S_ISREG(file.lstat().st_mode),'Se requiere archivo regular en '+key)
            require('\n' not in key and '\r' not in key,'Ruta con salto de línea')
            files[key]=file
    require(files,'Carpeta sin archivos')
    return files

def sign(files):
    return {k:digest(f.read_bytes()) for k,f in files.items()}

def manifest(files,hashes):
    # El manifiesto de entrada es una precondición. Se protege el suyo por separado.
    if 'SHA256SUMS' not in files:return []
    rows=[]
    for line in files['SHA256SUMS'].read_text().splitlines():
        expected,name=line.split('  ',1)
        key=name.removeprefix('./')
        require(key in hashes and hashes[key]==expected,'El inventario de origen no coincide en '+name)
        rows.append((key,name))
    return rows

def wrap_tests(adapters,proofs):
    # Prueba con valores testigo sobre una función receptora aislada, sin cargar el proveedor.
    n=0
    for task in adapters:
        if task['clase']!='interfaz':continue
        code=proofs[task['productor']]
        block=next(x for x in ast.parse(code).body if x.name==task['simbolo'])
        args=[object() for _ in block.args.args]
        kws={k.arg:object() for k in block.args.kwonlyargs}
        ns={'__builtins__':{},task['destino']:lambda *a,**kw:(a,kw)}
        exec(compile(code,'<enlace>','exec'),ns)
        a,b=ns[task['simbolo']](*args,**kws)
        require(len(a)+len(b)==len(args)+len(kws) and
            set([*args,*kws.values()])==set([*a,*b.values()]),'El puente pierde un argumento')
        n+=1
    return n

def make_export(proofs,adapters):
    """Ensambla un conversor autónomo con la forma deducida para cada informe."""
    units={}
    registry=[]
    for a in adapters:
        if a['clase']=='interfaz':continue
        key=a['productor'] or a['salidas'][0]
        spec=next(n for n in ast.parse(proofs[key]).body if n.name==a['simbolo'])
        units[spec.name]=ast.unparse(spec)+'\n'
        for file in a['salidas']:
            registry.append('    '+repr(file)+': '+spec.name+',')
    source='"""Conversión de registros nativos a decimales sin redondeo."""\nimport json,sys\n'
    source+='\n'.join(units.values())+'\nRUTAS = {\n'+'\n'.join(registry)+'\n}\n'
    source+="""
def convertir(ruta, entrada):
    fn=RUTAS[ruta]
    def unico(pares):
        obj=dict(pares)
        if len(obj)!=len(pares):raise ValueError('Claves repetidas')
        return obj
    def convertir_uno(s):
        return json.dumps(fn(json.loads(s,object_pairs_hook=unico)),ensure_ascii=False,allow_nan=False)
    if ruta.endswith('.jsonl'):
        return chr(10).join(convertir_uno(s) for s in entrada.splitlines() if s.strip())
    return convertir_uno(entrada)

if __name__=='__main__':
    if len(sys.argv)!=2 or sys.argv[1] not in RUTAS:
        raise SystemExit('Indica la ruta de un contrato. Opciones disponibles'+chr(10)+chr(10).join(RUTAS))
    print(convertir(sys.argv[1],sys.stdin.read()))
"""
    compile(source,'<exportador>','exec')
    return source

def run(node,origin,output):
    base=Path(origin).resolve(strict=True)
    dest=Path(output).absolute()
    require(base.is_dir() and not dest.exists() and not dest.is_symlink(),'Indica una carpeta de entrada y una salida nueva')
    require(dest.parent.is_dir() and not dest.resolve().is_relative_to(base),'La copia debe estar fuera del proyecto con un padre existente')
    files=index_tree(base)
    initial=sign(files)
    inventory=manifest(files,initial)
    modules={};data={};reports={};issues=[];changes={};proofs={}
    for key,file in sorted(files.items()):
        if file.suffix.lower() not in ('.py','.json','.jsonl'):continue
        raw=file.read_bytes()
        if file.suffix=='.py':
            tree=ast.parse(raw,filename=key)
            data[key]=raw
            modules[key]=(tree,list(json_sites(tree)))
        else:
            reports[key]=parse_file(key,raw)
    model=json.loads((HERE/'datos/proyectos34.json').read_text())
    found,reserves,cols=infer(node,reports)
    issues.extend(reserves)
    adapted,ranking,external=link_reports(reports,found,modules,data,model,changes,proofs,issues)
    adapted+=synthesize(modules,data,changes,proofs,issues)
    wrappers=wrap_tests(adapted,proofs)
    contract={}
    for file,series in sorted(found.items()):
        indexed={p:{'ruta':p,'evidencia':[],'decision':plan} for p,plan,_ in series}
        def enumerate_ints(x,n,keys=(),path=()):
            if isinstance(x,dict):
                for k,v in x.items():enumerate_ints(v,n,keys+(k,),path+(k,))
            elif isinstance(x,list):
                for i,v in enumerate(x):enumerate_ints(v,n,keys+(i,),path+(None,))
            elif type(x) is int and canonical(path) in indexed:
                indexed[canonical(path)]['evidencia'].append([n,keys,str(x)])
        for j,row in enumerate(reports[file]):enumerate_ints(row,j)
        contract[file]=list(indexed.values())
    status='abstencion' if issues else 'propuesta' if changes else 'lectores' if external else 'sin_cambios'
    summary={'edicion':34,'estado':status,'archivos':len(files),'modulos':len(modules),'documentos':len(reports),
        'series':cols,'origen_sha256':digest(json.dumps(initial,sort_keys=True).encode()),'modelo':model,
        'adaptadores':adapted,'candidatos':ranking,'reservas':issues,'pruebas_de_argumentos':wrappers}
    with tempfile.TemporaryDirectory(dir=dest.parent,prefix='.rev34-') as tmp:
        area=Path(tmp)/'trabajo'
        area.mkdir(mode=0o700)
        if status in ('propuesta','lectores'):
            if changes:
                if inventory:
                    updated=''.join((digest(changes[k]) if k in changes else initial[k])+'  '+s+'\n' for k,s in inventory)
                    changes['SHA256SUMS']=updated.encode()
                target=area/'proyecto'
                patch=[]
                for k,path in files.items():
                    new=target/k
                    new.parent.mkdir(parents=True,exist_ok=True)
                    if k in changes:
                        new.write_bytes(changes[k])
                        patch.extend(difflib.unified_diff(path.read_text(encoding='utf-8').splitlines(True),
                            changes[k].decode().splitlines(True),fromfile='a/'+k,tofile='b/'+k))
                    else:
                        shutil.copyfile(path,new)
                    new.chmod(stat.S_IMODE(path.stat().st_mode)&0o777)
                catalog=index_tree(target)
                after=sign(catalog)
                require(after.keys()==initial.keys(),'Copia incompleta')
                require(set(k for k in initial if initial[k]!=after[k])==set(changes),'Conjunto de cambios discordante')
                manifest(catalog,after)
                summary['salida_sha256']=digest(json.dumps(after,sort_keys=True).encode())
                summary['cambios']=[{'ruta':k,'antes':initial[k],'despues':after[k]} for k in sorted(changes)]
                (area/'cambios.diff').write_text(''.join(patch))
            for f,wire in external.items():
                path=area/'lecturas'/f
                path.parent.mkdir(parents=True,exist_ok=True)
                path.write_bytes(wire)
            summary['solo_lectura']=sorted(external)
            (area/'exportar.py').write_text(make_export(proofs,adapted))
            for f in contract:
                source=files[f].read_text(encoding='utf-8-sig')
                result=subprocess.run([sys.executable,'-I','-B','-S',str(area/'exportar.py'),f],
                    input=source,capture_output=True,text=True,timeout=30,check=True)
                expected=external[f] if f in external else changes[f]
                require(parse_file(f,result.stdout.encode())==parse_file(f,expected),'Conversor divergente')
            write_json(area/'contratos.json',contract)
            write_json(area/'generados.json',proofs)
            shutil.copyfile(HERE/'lector34.mjs',area/'leer.mjs')
            result=subprocess.check_output([node,str(area/'leer.mjs')],text=True,timeout=55)
            summary['lectura']=json.loads(result)
            require(summary['lectura']['total']==sum(len(xs) for rows in found.values() for _,_,xs in rows),
                    'Prueba de lectura incompleta')
        require(initial==sign(index_tree(base)),'El origen cambió durante el análisis')
        write_json(area/'decision.json',summary)
        require(not dest.exists() and not dest.is_symlink(),'Salida ya ocupada')
        area.rename(dest)
    print(json.dumps({'estado':status,'archivos':len(files),'adaptadores':len(adapted),
        'modificados':len(summary.get('cambios',[])),'lectura':summary.get('lectura'),
        'reservas':len(issues),'destino':str(dest)},ensure_ascii=False))
if __name__=='__main__':
    try:
        if len(sys.argv)!=4:raise ValueError('Faltan el origen y el destino')
        run(*sys.argv[1:])
    except (ValueError,SyntaxError,OSError,subprocess.SubprocessError,RecursionError) as exc:
        print('No se publicó una copia. '+str(exc)[:380],file=sys.stderr)
        sys.exit(2)
