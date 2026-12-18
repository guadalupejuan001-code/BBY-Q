"""Reparación local guiada por ejemplos. El código recibido solo se analiza."""
import ast,operator as op,json,sys,itertools,math,difflib,io,tokenize
from pathlib import Path
from collections import Counter
class Limite(ValueError):pass
def exigir(v,msg):
    if not v:raise Limite(msg)
def forma(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True,allow_nan=False)
def datos(x,depth=0):
    exigir(depth<=6,'Anidamiento excesivo.')
    if type(x)is int:exigir(abs(x)<2**53,'Entero fuera de rango.')
    elif type(x)is str:exigir(len(x)<=2048,'Texto demasiado largo.')
    elif type(x)in(list,dict):
        exigir(len(x)<=256,'Colección demasiado grande.')
        if type(x)is dict:exigir(all(type(k)is str and len(k)<=128 for k in x),'Clave no admitida.')
        for z in (x.values() if type(x)is dict else x):datos(z,depth+1)
    else:exigir(x is None or type(x)is bool,'Se admiten enteros, booleanos, textos, listas, objetos y null.')
    return x
BIN={ast.Add:op.add,ast.Sub:op.sub,ast.Mult:op.mul,ast.FloorDiv:op.floordiv,ast.Mod:op.mod,ast.BitAnd:op.and_,ast.BitOr:op.or_,ast.BitXor:op.xor}
CMP={ast.Eq:op.eq,ast.NotEq:op.ne,ast.Lt:op.lt,ast.Gt:op.gt,ast.LtE:op.le,ast.GtE:op.ge,ast.In:lambda a,b:a in b,ast.NotIn:lambda a,b:a not in b}
UN={ast.Not:op.not_,ast.USub:op.neg,ast.UAdd:op.pos}
BUILT={'len':len,'abs':abs,'sum':sum,'min':min,'max':max,'sorted':sorted,'range':range,'all':all,'any':any}
STR={k:getattr(str,k)for k in ('strip','lstrip','rstrip','lower','upper','startswith','endswith','count','split','isdigit','isalpha')}
PERMITIDOS=(ast.Module,ast.GeneratorExp,ast.ListComp,ast.comprehension,ast.Tuple,ast.FunctionDef,ast.arguments,ast.arg,ast.Name,ast.Load,ast.Store,ast.Constant,ast.If,ast.IfExp,ast.For,ast.Return,ast.Assign,ast.AugAssign,ast.BinOp,ast.UnaryOp,ast.Compare,ast.BoolOp,ast.And,ast.Or,ast.List,ast.Dict,ast.Call,ast.Attribute,ast.Subscript,ast.Slice,ast.Expr,ast.Break,ast.Continue,ast.Pass,*BIN,*CMP,*UN)
def analizar(src,entry='resolver'):
    exigir(type(src)is str and len(src.encode())<=12000,'Se admiten hasta 12 000 bytes de Python.')
    t=ast.parse(src)
    exigir(1<=len(t.body)<=8 and all(type(f)is ast.FunctionDef for f in t.body),'Usa de una a ocho funciones sin código global, clases ni importaciones.')
    fs={f.name:f for f in t.body}
    exigir(entry in fs and len(fs)==len(t.body) and not set(fs)&(BUILT.keys()|{'zip'}),'Revisa la función principal o los nombres repetidos.')
    todo=list(ast.walk(t));exigir(len(todo)<=460,'Máximo de 460 nodos de sintaxis.')
    def validar_stmts(stmts,loop=False):
        for s in stmts:
            if isinstance(s,(ast.Break,ast.Continue)):exigir(loop,'Salto fuera de un bucle.')
            if isinstance(s,(ast.For,ast.If)):
                validar_stmts(s.body,loop or isinstance(s,ast.For));validar_stmts(s.orelse,loop)
    for f in t.body:
        a=f.args
        exigir(not(f.decorator_list or f.returns or a.defaults or a.kwonlyargs or a.kwarg or a.vararg or a.posonlyargs or getattr(f,'type_params',None))and len(a.args)<=6,'Usa parámetros posicionales sin anotaciones ni decoradores.')
        exigir(len(set(p.arg for p in a.args))==len(a.args)and all(not p.annotation for p in a.args),'Revisa los parámetros de la función.')
        variables={i.arg for i in a.args}|{n.id for n in ast.walk(f)if isinstance(n,ast.Name)and isinstance(n.ctx,ast.Store)}
        exigir(not variables&(set(fs)|BUILT.keys()|{'zip'}),'No ocultes funciones con variables locales.')
        validar_stmts(f.body)
    parent={c:n for n in todo for c in ast.iter_child_nodes(n)}
    for n in todo:
        exigir(isinstance(n,PERMITIDOS),'Construcción fuera del curso · '+type(n).__name__)
        if isinstance(n,ast.Constant):datos(n.value)
        if isinstance(n,(ast.GeneratorExp,ast.ListComp)):
            exigir(len(n.generators)==1 and not n.generators[0].is_async,'Una iteración por comprensión.')
            if isinstance(n,ast.GeneratorExp):
                call=parent[n]
                exigir(isinstance(call,ast.Call)and isinstance(call.func,ast.Name)and call.func.id=='sum' and len(call.args)==1,'Solo se admite un generador dentro de sum.')
            gen=n.generators[0]
            if isinstance(gen.target,ast.Tuple):
                exigir(all(isinstance(k,ast.Name)for k in gen.target.elts)and isinstance(gen.iter,ast.Call) and isinstance(gen.iter.func,ast.Name)and gen.iter.func.id=='zip' and len(gen.target.elts)==len(gen.iter.args),'Para pares usa zip con el mismo número de entradas y variables.')
            else:exigir(isinstance(gen.target,ast.Name),'Variable no admitida en la comprensión.')
        if isinstance(n,ast.Tuple):exigir(isinstance(parent[n],ast.comprehension),'Las tuplas solo se admiten para recibir pares de zip.')
        if isinstance(n,ast.Dict):exigir(None not in n.keys,'No se admite expansión de mapas.')
        if isinstance(n,ast.Assign):exigir(len(n.targets)==1 and isinstance(n.targets[0],ast.Name),'Asigna a una sola variable local.')
        if isinstance(n,(ast.AugAssign,ast.For)):exigir(isinstance(n.target,ast.Name),'Usa un nombre de variable simple.')
        if isinstance(n,ast.Call):
            exigir(not n.keywords and len(n.args)<=8,'Argumentos no admitidos.')
            if isinstance(n.func,ast.Name)and n.func.id=='zip':
                exigir(isinstance(parent[n],ast.comprehension)and parent[n].iter is n and isinstance(parent[n].target,ast.Tuple),'zip solo está disponible en comprensiones.')
                continue
            exigir(isinstance(n.func,ast.Attribute)or isinstance(n.func,ast.Name)and n.func.id in (BUILT.keys()|fs.keys()),'Llamada fuera del subconjunto admitido.')
        if isinstance(n,ast.Attribute):
            exigir(isinstance(parent[n],ast.Call)and parent[n].func is n and n.attr in STR.keys()|{'get','append'},'Método o atributo no permitido.')
            if n.attr=='append':exigir(isinstance(parent[parent[n]],ast.Expr)and isinstance(n.value,ast.Name),'Usa append en una lista local.')
        if isinstance(n,ast.Expr):
            exigir(isinstance(n.value,ast.Call)and isinstance(n.value.func,ast.Attribute)and n.value.func.attr=='append','Solo se admite append como instrucción de efecto.')
    return fs
def operar(f,a,b):
    if isinstance(f,ast.Mult)and {type(a),type(b)}=={str,int}:
        text,n=(a,b)if type(a)is str else (b,a)
        exigir(abs(n)<=2048 and len(text)*n<=2048,'Texto demasiado largo.')
        return text*n
    if isinstance(f,(ast.Mult,ast.Mod,ast.FloorDiv))and (type(a)is not int or type(b)is not int):raise TypeError()
    if isinstance(f,ast.Add)and (type(a)is list or type(b)is list):raise TypeError()
    return datos(BIN[type(f)](a,b))
class Salir(Exception):pass
class Siguiente(Exception):pass
class Devolver(Exception):pass
class Maquina:
    def __init__(self,fs):self.fs=fs
    def prueba(self,entry,args):
        self.rest=16000;self.lineas=set();self.pila=[];self.linea=0;self.memoria=0
        try:
            valor=self.llamar(entry,args)
            exigir(len(forma(valor))<=16384,'Salida demasiado larga.')
            return True,valor,self.lineas
        except (ArithmeticError,LookupError,TypeError,ValueError,RecursionError,NameError)as e:
            return False,dict(error=type(e).__name__,linea=self.linea),self.lineas
    def llamar(self,nombre,args):
        f=self.fs[nombre]
        if len(args)!=len(f.args.args):raise TypeError()
        exigir(nombre not in self.pila and len(self.pila)<8,'Sin recursión en esta edición.')
        self.pila.append(nombre)
        local={arg.arg:x for arg,x in zip(f.args.args,args)}
        propias=set()
        def tick():
            self.rest-=1
            if self.rest<0:raise Limite('Presupuesto agotado.')
        def E(n):
            tick()
            if n is None:return None
            if isinstance(n,ast.Name):
                if n.id not in local:raise NameError()
                return local[n.id]
            if isinstance(n,ast.Constant):return n.value
            if isinstance(n,(ast.GeneratorExp,ast.ListComp)):
                gen=n.generators[0];guardar=local.copy()
                pares=isinstance(gen.target,ast.Tuple)
                seq=zip(*(E(a)for a in gen.iter.args))if pares else E(gen.iter)
                salida=[]
                try:
                    for elem in seq:
                        tick()
                        if pares:
                            for var,x in zip(gen.target.elts,elem):local[var.id]=x
                        else:local[gen.target.id]=elem
                        if all(E(k)for k in gen.ifs):
                            v=E(n.elt)
                            exigir(type(v)not in(list,dict)and len(salida)<256,'Comprensión limitada a 256 escalares.')
                            salida.append(v)
                finally:
                    local.clear();local.update(guardar)
                return salida
            if isinstance(n,ast.List):return datos([E(z)for z in n.elts])
            if isinstance(n,ast.Dict):return datos({E(k):E(v)for k,v in zip(n.keys,n.values)})
            if isinstance(n,ast.Subscript):return E(n.value)[E(n.slice)]
            if isinstance(n,ast.Slice):return slice(E(n.lower),E(n.upper),E(n.step))
            if isinstance(n,ast.BinOp):return operar(n.op,E(n.left),E(n.right))
            if isinstance(n,ast.UnaryOp):return datos(UN[type(n.op)](E(n.operand)))
            if isinstance(n,ast.IfExp):return E(n.body if E(n.test) else n.orelse)
            if isinstance(n,ast.BoolOp):
                for child in n.values:
                    y=E(child)
                    if bool(y)==isinstance(n.op,ast.Or):break
                return y
            if isinstance(n,ast.Compare):
                y=E(n.left)
                for k,z in zip(n.ops,n.comparators):
                    b=E(z)
                    if not CMP[type(k)](y,b):return False
                    y=b
                return True
            if isinstance(n,ast.Call):
                if isinstance(n.func,ast.Attribute):
                    x=E(n.func.value);key=n.func.attr;values=[E(i) for i in n.args]
                    if type(x)is dict and key=='get':return x.get(*values)
                    if type(x)is str and key in STR:return datos(STR[key](x,*values))
                    if key=='append'and type(x)is list and n.func.value.id in propias and len(values)==1:
                        v=values[0]
                        exigir(type(v)not in(list,dict)and len(x)<256,'append solo admite escalares en listas locales.')
                        self.memoria+=len(v)if type(v)is str else 8
                        exigir(self.memoria<32768,'Resultado acumulado demasiado grande.')
                        x.append(v);return None
                    raise TypeError()
                fun=n.func.id;values=[E(i) for i in n.args]
                if fun in self.fs:return self.llamar(fun,values)
                y=BUILT[fun](*values)
                if type(y)is range:
                    exigir(len(y)<=512,'Rango excesivo.');return y
                return datos(y)
            raise TypeError()
        def bloque(body):
            for n in body:
                tick();self.lineas.add(n.lineno);self.linea=n.lineno
                if isinstance(n,ast.Assign):
                    k=n.targets[0].id;local[k]=E(n.value);propias.discard(k)
                    if isinstance(n.value,ast.List):propias.add(k)
                elif isinstance(n,ast.AugAssign):
                    k=n.target.id;local[k]=operar(n.op,local[k],E(n.value))
                elif isinstance(n,ast.For):
                    seq=E(n.iter)
                    for item in seq:
                        tick();propias.discard(n.target.id);local[n.target.id]=item
                        try:bloque(n.body)
                        except Siguiente:continue
                        except Salir:break
                    else:bloque(n.orelse)
                elif isinstance(n,ast.If):bloque(n.body if E(n.test) else n.orelse)
                elif isinstance(n,ast.Expr):E(n.value)
                elif isinstance(n,ast.Break):raise Salir()
                elif isinstance(n,ast.Continue):raise Siguiente()
                elif isinstance(n,ast.Return):raise Devolver(E(n.value))
        try:bloque(f.body)
        except Devolver as e:return datos(e.args[0])
        finally:self.pila.pop()
        return None

# Las ediciones son cambios de un token. No se reescribe ni reformatea todo el archivo.
GRUPOS=[
 ('comparar',('==','!=','<','<=','>','>=')),
 ('aritmetica',('+','-','*','//','%')),
 ('acumular',('+=','-=','*=')),
 ('logica',('and','or')),
 ('extremo',('min','max')),
 ('texto',('lower','upper')),('recorte',('strip','lstrip','rstrip')),
 ('literal',('0','1','2','3','4','5','8','10','16')),
 ('booleano',('True','False'))]
def tokens(src):
    return [t for t in tokenize.generate_tokens(io.StringIO(src).readline) if t.type in(tokenize.NUMBER,tokenize.OP,tokenize.NAME,tokenize.STRING)]
def inventario(src,fs):
    lineas=src.splitlines(keepends=True);pos=[0]
    for s in lineas:pos.append(pos[-1]+len(s))
    ts=tokens(src)
    for i,t in enumerate(ts):
        ln,col=t.start;x=t.string
        left=ts[i-1].string if i and ts[i-1].end[0]==ln else ''
        right=ts[i+1].string if i+1<len(ts) and ts[i+1].start[0]==ln else ''
        text=lineas[ln-1].strip()
        for tipo,grupo in GRUPOS:
            if x not in grupo:continue
            if tipo in ('texto','recorte') and left!='.':continue
            if tipo=='aritmetica' and left in ('','(',':',',','[','=','return','*','+','-'):continue
            if tipo=='extremo' and right!='(':continue
            for destino in grupo:
                if x==destino:continue
                yield (pos[ln-1]+col,ln,x,destino,tipo,left,right,text)
        if x=='-' and left in ('[',':','(',',') and right.isdigit():
            yield (pos[ln-1]+col,ln,x,'','signo',left,right,text)
        if x in ('1','2')and left in ('[',':')and right in (']',':'):
            yield (pos[ln-1]+col,ln,x,'-'+x,'signo',left,right,text)
def editar(src,cambios):
    for pos,ln,x,y,*_ in sorted(cambios,reverse=True):
        exigir(src[pos:pos+len(x)]==x,'No coincide el texto original.')
        src=src[:pos]+y+src[pos+len(x):]
    return src
def revisar(fs,entry,casos):
    m=Maquina(fs);return [m.prueba(entry,r[0]) for r in casos]
def comparar(resultados,casos):
    return [i for i,(ok,y,_)in enumerate(resultados) if not ok or forma(y)!=forma(casos[i][1])]
def fallos_base(fs,entry,casos):
    res=revisar(fs,entry,casos);mal=comparar(res,casos)
    fail=Counter();paso=Counter();tipo=Counter()
    for i,(ok,y,lines)in enumerate(res):
        (fail if i in mal else paso).update(lines)
        if i not in mal:continue
        esperado=casos[i][1]
        if not ok:tipo[y['error']]+=1;continue
        if type(y)is type(esperado)is int:
            if esperado==0:tipo['espera0']+=1
            if y==0:tipo['dio0']+=1
            if y==-esperado:tipo['inverso']+=1
            if abs(y-esperado)==1:tipo['unidad']+=1
            tipo['alto'if y>esperado else 'bajo']+=1
        elif type(y)is bool:tipo['booleano']+=1
        elif type(y)is list and type(esperado)is list:
            tipo['mismaLongitud' if len(y)==len(esperado)else 'longitud']+=1
        else:tipo['otro']+=1
    return dict(fallos=mal,salidas=res,fallaron=fail,pasaron=paso,rasgos=[k for k,v in tipo.items()if v*2>=len(mal)])
def rasgos(cambio,base):
    _,ln,x,y,t,left,right,text=cambio
    lead=text.split()[0]if text.split()[0] in ('if','elif','return','for')else 'asigna'
    def forma_token(s):
        return 'id' if s.isidentifier()and s not in ('range','return','if','for')else 'num' if s.isdigit()else s
    pair=x+'>'+y
    r=['tipo='+t,'origen='+x,'par='+pair,'destino='+t+y,'linea='+lead+t,'cambio='+lead+pair,
       'izq='+forma_token(left)+pair,'der='+forma_token(right)+pair,
       'indexa='+str('['in text)+t,'itera='+str('range(' in text)+pair]
    for h in base['rasgos']:r+=['error='+h+t,'errorPar='+h+pair]
    return r
def puntuar(edit,base,pesos):
    ln=edit[1];f=base['fallaron'][ln];p=base['pasaron'][ln]
    prioridad=f/math.sqrt(max(1,(f+p)*len(base['fallos'])))
    return sum(pesos.get(k,0)for k in rasgos(edit,base))+prioridad*4
def preparar(casos,arity,necesarios=1):
    exigir(type(casos)is list and necesarios<=len(casos)<=64,'Revisa la cantidad de ejemplos. Se admiten hasta 64 por grupo.')
    seen=set()
    for row in casos:
        exigir(type(row)is list and len(row)==2 and type(row[0])is list and len(row[0])==arity,'Cada prueba tiene la forma [[argumentos], salida].')
        datos(row[0]);datos(row[1]);key=forma(row[0])
        exigir(key not in seen,'Entrada repetida o contradictoria.');seen.add(key)
    return seen
def fila_fallo(base,ejemplos):
    if not base['fallos']:return None
    i=base['fallos'][0];salida=base['salidas'][i]
    return dict(argumentos=ejemplos[i][0],esperado=ejemplos[i][1],obtenido=salida[1],lineas=sorted(salida[2]))
def sondeos(ejemplos):
    vistos=set()
    for args,_ in ejemplos[:12]:
        for j,x in enumerate(args):
            if type(x)is int:valores=[0,1,-1,2,x+1,x-1,9]
            elif type(x)is str:valores=['',' A ','aB','0','xx ']
            elif type(x)is list:
                valores=[[],x[::-1],x[:1],x[:2],x[:1]*2]
                if all(type(t)is int for t in x):valores+=[[0],[1,1],[-1,0,1],[2,3,5],[-7,4],[1,4,1]]
            else:continue
            for v in valores:
                if type(v)is int and abs(v)>=2**53:continue
                a=args[:j]+[v]+args[j+1:];k=forma(a)
                if k not in vistos:
                    vistos.add(k);yield a
                if len(vistos)>=45:return
def coincide(a,b,env):
    if isinstance(a,ast.Name)and a.id.startswith('patron'):
        if not isinstance(b,ast.Name):return False
        return env.setdefault(a.id,b.id)==b.id
    if type(a)!=type(b):return False
    if isinstance(a,ast.AST):return all(coincide(getattr(a,k),getattr(b,k),env)for k in a._fields)
    if isinstance(a,list):return len(a)==len(b)and all(coincide(u,v,env)for u,v in zip(a,b))
    return a==b
def cargar_reglas():
    return json.loads((Path(__file__).resolve().parent/'datos/reglas18.json').read_text())
def sugerir(src,fs,entry,ejemplos,base,reglas,local):
    # La sangría y las columnas de ast están expresadas en bytes de UTF-8.
    lines=src.splitlines(keepends=True)
    offsets=[0]
    for line in lines:offsets.append(offsets[-1]+len(line))
    offset=lambda line,c:offsets[line-1]+len(lines[line-1].encode()[:c].decode())
    class Instanciar(ast.NodeTransformer):
        def visit_Name(self,n):
            n.id=env.get(n.id,n.id);return n
    patrones=[(ast.parse(r['entrada']).body[0],r)for r in reglas]
    for f in fs.values():
        for node in ast.walk(f):
            if not isinstance(node,ast.stmt)or node.lineno not in base['fallaron']:continue
            a=offset(node.lineno,node.col_offset);z=offset(node.end_lineno,node.end_col_offset)
            inicio=src[offsets[node.lineno-1]:a]
            if inicio.strip()or '#'in src[a:z]:continue
            for pa,r in patrones:
                env={}
                if not coincide(pa,node,env):continue
                n=Instanciar().visit(ast.parse(r['salida']))
                new=ast.unparse(n).replace('\n','\n'+inicio)
                yield (a,node.lineno,src[a:z],new,r['tema'],'','','')
    # Cuando una constante desconocida se comporta como coeficiente afín,
    # dos observaciones internas permiten proponer su valor. Se vuelve a verificar.
    for tok in tokens(src):
        if tok.type!=tokenize.NUMBER or not tok.string.isdigit()or len(tok.string)>8:continue
        line,column=tok.start
        if not base['fallaron'][line]:continue
        def cambio(v):return (offsets[line-1]+column,line,tok.string,str(v),'Constante por diferencia finita','','','')
        def sim(v):
            return Maquina(analizar(editar(src,[cambio(v)]),entry))
        zero,one=sim(0),sim(1)
        for xs,target in ejemplos:
            if type(target)is not int:continue
            p,u,_=zero.prueba(entry,xs);q,v,_=one.prueba(entry,xs)
            if p and q and type(u)is int and type(v)is int and u!=v and (target-u)%(v-u)==0:
                val=(target-u)//(v-u)
                if 0<=val<=1000000 and str(val)!=tok.string:yield cambio(val)
                break
        if local:
            # Con topes o saturación la pendiente en cero puede ser distinta.
            # Probar también la vecindad del código recibido, usando solo fallos visibles.
            original=int(tok.string)
            candidatos=Counter()
            for delta in (1,-1):
                vecino=sim(original+delta)
                for i in base['fallos']:
                    xs,target=ejemplos[i]
                    ok,y,_=base['salidas'][i]
                    if not ok or type(target)is not int or type(y)is not int:continue
                    ok,z,_=vecino.prueba(entry,xs)
                    if ok and type(z)is int and z!=y and (target-y)%(z-y)==0:
                        v=original+delta*((target-y)//(z-y))
                        if 0<=v<=1000000 and v!=original:candidatos[v]+=1
            for v,n in candidatos.most_common(5):yield cambio(v)

def cargar_expresiones():
    return json.loads((Path(__file__).resolve().parent/'datos/expresiones18.json').read_text())
def fragmentos(src,fs,ejemplos,base,reglas):
    # Las reglas solo se proponen en líneas de la traza fallida. Las columnas de AST son bytes.
    lineas=src.splitlines(keepends=True)
    posiciones=list(itertools.accumulate([0]+[len(s)for s in lineas]))
    def pos(i,j):return posiciones[i-1]+len(lineas[i-1].encode()[:j].decode())
    limites=Counter()
    for i in base['fallos']:
        for x in ejemplos[i][0]:
            if type(x)is str and x:
                limites.update([x[0],x[-1]])
    caracteres=[k for k,n in limites.most_common(8)]
    parametros=[''.join(t)for n in (1,2,3)for t in itertools.combinations(caracteres,n)]
    class Sustituir(ast.NodeTransformer):
        def visit_Name(self,node):
            if node.id=='parametro_texto':return ast.Constant(value=literal)
            node.id=env.get(node.id,node.id)
            return node
    for r in reglas:
        patron=ast.parse(r['entrada'],mode='eval').body
        for f in fs.values():
            for node in ast.walk(f):
                if not isinstance(node,ast.expr)or not base['fallaron'][node.lineno]:continue
                if isinstance(node,ast.Name)and (not isinstance(node.ctx,ast.Load)or node.id in fs or node.id in BUILT or node.id=='zip'):continue
                env={}
                if not coincide(patron,node,env):continue
                a=pos(node.lineno,node.col_offset);z=pos(node.end_lineno,node.end_col_offset)
                if '#' in src[a:z] or '\n' in src[a:z]:continue
                for literal in parametros if r['texto'] else [None]:
                    nuevo=Sustituir().visit(ast.parse(r['salida'],mode='eval').body)
                    yield (a,node.lineno,src[a:z],ast.unparse(nuevo),r['tema'],'','','')


def plantilla(forma):
    expr={'entero':'dato','lista':'[x for x in dato]','suma':'sum(x for x in dato)'}
    exigir(type(forma)is str and forma in expr,'Indica forma entero, lista o suma.')
    return 'def resolver(dato):\n    return '+expr[forma]+'\n'
def forma_simple(fs,entry):
    f=fs[entry]
    if len(f.args.args)!=1 or len(f.body)!=1 or not isinstance(f.body[0],ast.Return):return
    nombre=f.args.args[0].arg
    def mismo(x,y):return isinstance(x,ast.Name)and x.id==y
    v=f.body[0].value
    if mismo(v,nombre):return 'entero',v
    if isinstance(v,ast.ListComp):modo='lista'
    elif isinstance(v,ast.Call)and mismo(v.func,'sum') and len(v.args)==1 and isinstance(v.args[0],ast.GeneratorExp):modo='suma';v=v.args[0]
    else:return
    g=v.generators[0]
    if not g.ifs and mismo(g.iter,nombre) and isinstance(g.target,ast.Name) and mismo(v.elt,g.target.id):return modo,v.elt
def formulas(src,fs,entry,ejemplos,r):
    # Síntesis enumerativa por firmas de comportamiento. Solo consulta el grupo de ajuste.
    par=forma_simple(fs,entry)
    if not par:return
    modo,node=par
    xs=[];salidas=[];filas=[]
    for args,out in ejemplos:
        a=args[0]
        if modo=='entero':a=[a]
        if type(a)is not list or any(type(v)is not int or abs(v)>10**7 for v in a):return
        if modo=='lista':
            if type(out)is not list or len(out)!=len(a)or any(type(v)is not int for v in out):return
            salidas.extend(out)
        else:
            if type(out)is not int:return
            salidas.append(out)
        filas.append(a)
        xs.extend(a)
    if not xs or len(xs)>512:return
    # Reusar los resultados escalares repetidos en los totales por fila.
    valores=tuple(dict.fromkeys(xs))
    if len(valores)>100:return
    idx={x:i for i,x in enumerate(valores)}
    if modo=='suma':
        grupos=[tuple(Counter(idx[x]for x in a).items())for a in filas]
        def acepta(vec):return all(sum(vec[i]*n for i,n in g)==s for g,s in zip(grupos,salidas))
    else:
        obj=dict(zip(xs,salidas))
        if any(obj[x]!=s for x,s in zip(xs,salidas)):return
        esperado=tuple(obj[x]for x in valores)
        def acepta(vec):return vec[:len(valores)]==esperado
    linea=src.splitlines(True)
    pos=sum(len(s)for s in linea[:node.lineno-1])+len(linea[node.lineno-1].encode()[:node.col_offset].decode())
    # Sondas sin etiqueta para no confundir expresiones con el mismo resultado en pocos ejemplos.
    sonda=tuple(dict.fromkeys(valores+(-49,-13,-1,0,1,2,11,17,33,65,112,257)))
    nombres=node.id
    pasos=[('+',op.add,None),('-',op.sub,None),('*',op.mul,None)]
    for k in (1,2,3,4,5,6,7,8,9,16,32,64,256):
        pasos.extend([('+',op.add,k),('-',op.sub,k)])
        if k>1:pasos.extend([('*',op.mul,k),('//',op.floordiv,k),('%',op.mod,k)])
    r['expresionesProbadas']=0
    vistos={sonda}
    nivel=[(sonda,nombres)]
    for profundidad in range(1,4):
        otro=[];encontradas=0
        for vector,texto in nivel:
            for simbolo,funcion,k in pasos:
                r['expresionesProbadas']+=1
                if k is None:vec=tuple(map(funcion,vector,sonda))
                else:vec=tuple(map(funcion,vector,itertools.repeat(k)))
                if max(vec)>=2**53 or min(vec)<=-2**53:continue
                if profundidad<3:
                    if vec in vistos:continue
                    vistos.add(vec)
                if (profundidad<3 or acepta(vec)):
                    reemplazo='('+texto+' '+simbolo+' '+(nombres if k is None else str(k))+')'
                    if acepta(vec):
                        r['profundidad']=profundidad
                        yield (pos,node.lineno,nombres,reemplazo[1:-1],'Síntesis por ejemplos','','','')
                        encontradas+=1
                        if encontradas>=24:return
                    elif profundidad<3:otro.append((vec,reemplazo))
        if encontradas:return
        nivel=otro


def buscar(src,entry,ejemplos,pesos,ciclo=4,reglas=None,local=False,expresiones=None,contrastar=True,sintesis=False,desde_cero=False):
    fs=analizar(src,entry);preparar(ejemplos,len(fs[entry].args.args),2)
    base=fallos_base(fs,entry,ejemplos);fallos=base['fallos']
    r=dict(estado='sin_cambio',fallosAntes=len(fallos),ejemplos=len(ejemplos),primerFallo=fila_fallo(base,ejemplos),intentos=0,compatibles=0)
    if not fallos:
        if desde_cero:r.update(estado='propuesta',codigo=src,compatibles=1)
        return r
    cand=[] if desde_cero else [x for x in inventario(src,fs)if base['fallaron'][x[1]]and (ciclo>1 or x[4] in ('comparar','aritmetica','acumular'))]
    cand.sort(key=lambda x:-puntuar(x,base,pesos))
    limites={1:34,2:58,3:115,4:290}
    lim=limites[ciclo]
    aciertos=[];pasos=[];revisados=set()
    def intento(edits):
        key=tuple(sorted((e[0],e[3]) for e in edits))
        if key in revisados or r['intentos']>=lim:return
        revisados.add(key);r['intentos']+=1
        mod=editar(src,edits)
        try:func=analizar(mod,entry)
        except (SyntaxError,Limite,RecursionError):return
        bad=comparar(revisar(func,entry,ejemplos),ejemplos)
        if not bad:aciertos.append((mod,func,edits))
        if len(edits)==1:pasos.append((len(bad),len(set(bad)-set(fallos)),edits[0]))
    for e in cand[:lim]:intento([e])
    if ciclo>=3 and not aciertos:
        pasos.sort(key=lambda p:p[:2])
        pools=[(x[0]+x[1],j,x[2])for j,x in enumerate(pasos)]
        parejas=[]
        for (p,i,e),(q,j,h)in itertools.combinations(pools,2):
            if e[0]==h[0]:continue
            prioridad=(p+q)*1.4+math.sqrt(i+1)+math.sqrt(j+1)-0.18*(puntuar(e,base,pesos)+puntuar(h,base,pesos))
            parejas.append((prioridad,i,j,e,h))
        for _,_,_,e,h in sorted(parejas):
            if r['intentos']>=lim or len(aciertos)>=10:break
            intento([e,h])
    if not desde_cero and reglas is not None and not aciertos:
        lim+=80
        for e in sugerir(src,fs,entry,ejemplos,base,reglas,local):
            if r['intentos']>=lim:break
            intento([e])
    # Una combinación de dos cambios puede coincidir por casualidad con todos los casos.
    # Contrástala con una operación de estructura antes de darla por buena.
    if not desde_cero and expresiones and (not aciertos or contrastar and all(len(a[2])>1 for a in aciertos)):
        lim+=100
        for e in fragmentos(src,fs,ejemplos,base,expresiones):
            if r['intentos']>=lim:break
            intento([e])
    if sintesis and not aciertos:
        lim+=24
        for e in formulas(src,fs,entry,ejemplos,r):intento([e])
    r['compatibles']=len(aciertos)
    if not aciertos:
        r.update(estado='sin_solucion',motivo='Ningún cambio probado satisface los ejemplos. Revisa el contrato o amplía las clases de edición.')
        return r
    mod,func,edits=aciertos[0]
    if ciclo>=4 and len(aciertos)>1:
        maquinas=[Maquina(a[1])for a in aciertos]
        for a in sondeos(ejemplos):
            ys=[m.prueba(entry,a)for m in maquinas]
            if all(y[0]for y in ys)and len({forma(y[1])for y in ys})>1:
                r.update(estado='ambiguo',pregunta=a,alternativas=[json.loads(y)for y in sorted(set(forma(i[1])for i in ys))][:4],motivo='Hay parches que difieren en este ejemplo. Indica la salida esperada y vuelve a intentarlo.')
                return r
    diff=''.join(difflib.unified_diff((src.rstrip('\n')+'\n').splitlines(True),(mod.rstrip('\n')+'\n').splitlines(True),fromfile='a/modulo.py',tofile='b/modulo.py'))
    r.update(estado='propuesta',codigo=mod,parche=diff,cambios=[dict(linea=ln,antes=x,despues=y,familia=t)for _,ln,x,y,t,*_ in edits])
    return r
def verificar(r,src,entry,ejemplos,pruebas):
    fs=analizar(src,entry);n=len(fs[entry].args.args)
    exigir(not (preparar(ejemplos,n,2)&preparar(pruebas,n,0)),'Las pruebas deben tener entradas distintas de las de ajuste.')
    if r['estado'] not in ('propuesta','sin_cambio'):return r
    if not pruebas:return r
    inform=fallos_base(analizar(r.get('codigo',src),entry),entry,pruebas)
    r['reserva']=dict(total=len(pruebas),fallos=len(inform['fallos']),ejemplo=fila_fallo(inform,pruebas))
    if inform['fallos']:
        r.update(estado='rechazada',motivo='Falló un caso de reserva. No se utilizó para escoger otro parche.')
        r.pop('codigo',None);r.pop('parche',None)
    elif r['estado']=='propuesta':r['estado']='verificada'
    return r
def resolver(d,local=True):
    exigir(type(d)is dict,'Se requiere un objeto JSON.')
    src=d.get('fuente');entry=d.get('funcion','resolver');ejemplos=d.get('ajuste');test=d.get('prueba',[])
    creando=src is None and 'forma' in d
    if creando:
        src=plantilla(d['forma']);entry='resolver'
        preparar(ejemplos,1,2);preparar(test,1,0)
        def numeros(x):return type(x)is list and all(type(v)is int for v in x)
        for (x,),y in ejemplos+test:
            exigir(type(x)is int if d['forma']=='entero' else numeros(x),'La entrada debe ser un entero o una lista de enteros según la forma.')
            exigir(numeros(y) and len(y)==len(x) if d['forma']=='lista' else type(y)is int,'Salida incompatible con la forma de síntesis elegida.')
        xs=[n for (x,),_ in ejemplos for n in ([x] if d['forma']=='entero' else x)]
        exigir(0<len(xs)<=512 and len(set(xs))<=100 and max(map(abs,xs))<=10**7,'Usa de 1 a 512 enteros de ajuste, hasta 100 distintos, entre −10⁷ y 10⁷.')
    exigir(type(entry)is str and entry.isidentifier(),'Nombre de función no válido.')
    pesos=json.loads((Path(__file__).resolve().parent/'datos/ediciones18.json').read_text())['pesos']
    r=verificar(buscar(src,entry,ejemplos,pesos,reglas=cargar_reglas(),local=local,expresiones=cargar_expresiones(),sintesis=True,desde_cero=creando),src,entry,ejemplos,test)
    if creando:
        r['forma']=d['forma'];r['cambios']=[]
        if 'codigo' in r:
            r['parche']=''.join(difflib.unified_diff([],r['codigo'].splitlines(True),fromfile='/dev/null',tofile='b/solucion.py'))
    return r
if __name__=='__main__':
    try:
        b=sys.stdin.buffer.read(160001)
        exigir(len(b)<=160000,'Datos de entrada demasiado extensos.')
        print(forma(resolver(json.loads(b))))
    except (Limite,SyntaxError,TypeError,ValueError,RecursionError,KeyError,tokenize.TokenError,OverflowError)as exc:
        print(forma(dict(estado='no_admitido',motivo=str(exc)[:210])))

