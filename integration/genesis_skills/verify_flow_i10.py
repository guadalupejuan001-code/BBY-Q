"""External supervised environments for I.10. Not shipped in the execution archive."""
import ast,csv,io,tokenize,json,math,random,resource,sys,time
from collections import Counter
from pathlib import Path
from bbyq_i5 import Engine
from continual_graph import checkpoint,file_digest,inventory,walk
from skill_graph import rights,digest
from engine import index
import flow_i10 as flow
import induction_i9  # Register I.8 and I.9 representations for checkpoint validation.

SOURCE=rights('BBYQ-online-instructor-I10','own-synthetic',True)


def syntax(xs):
    depth=0
    for x in xs:
        if x=='(':
            depth+=1
            if depth==4:depth=3;yield 'limite';continue
        if x==')':
            if not depth:yield 'cierre-invalido';continue
            depth-=1
        if x=='.':depth=0
        yield 'anidado' if depth else 'principal'


def english(xs):
    subjects={'he':('él','o'),'she':('ella','a'),'they':('ellos','os')}
    stems={'ready':'list','tired':'cansad','busy':'ocupad'}
    person=''
    for x in xs:
        if x in subjects:
            w,person=subjects[x];yield w
        elif x in stems:yield stems[x]+person if person else '?'
        elif x=='.':person='';yield x
        else:yield {'is':'está','are':'están','very':'muy'}[x]


def senses(xs):
    groups={'parque':'asiento','jardín':'asiento','ahorro':'entidad','dinero':'entidad','.':'sin-contexto'}
    for i,x in enumerate(xs):
        if x!='banco':yield '_';continue
        yield next((groups[t]for t in reversed(xs[:i])if t in groups),'sin-contexto')


def agreement(xs):
    suffix={'el':'o','la':'a','los':'os','las':'as'}
    article=None
    for x in xs:
        if x in suffix:article=x
        if x=='.':article=None
        if x in ('rojo','alto','nuevo')and article:yield x[:-1]+suffix[article]
        else:yield x


def divisible(xs):
    for j in range(1,len(xs)+1):
        yield 'si' if int(''.join(xs[:j]),2)%7==0 else 'no'


def addition(xs):
    # Pair of bits per step in little-endian order. Arbitrary-precision reference.
    a,b=(int(''.join(x[k]for x in reversed(xs)),2)for k in (0,1))
    for j in range(len(xs)):yield str(((a+b)>>j)&1)


def truth(xs):
    value=None
    pending=None
    for x in xs:
        if x=='fin':
            yield 'incompleto' if value is None or pending else str(value)
            value=pending=None
        elif x in ('y','o','xor'):
            if value is None or pending:value=pending=None;yield 'error'
            else:pending=x;yield 'pendiente'
        else:
            b=int(x)
            if value is None:value=b
            elif pending:value={'y':value&b,'o':value|b,'xor':value^b}[pending];pending=None
            else:value=None;yield 'error';continue
            yield str(value)


def declarations(xs):
    previous=None
    for x in xs:
        yield {'def':'función','class':'clase'}.get(previous,'otro') if x=='nombre'else 'otro'
        previous=x


def accumulator(xs):
    n=0
    for x in xs:
        if x=='leer':yield str(n%8);continue
        n={'cero':0,'uno':1,'doble':n*2,'inc':n+1,'dec':n-1}[x]
        yield '_'


def traces(xs):
    active=False
    for x in xs:
        if x=='abrir':
            yield 'reinicio' if active else 'inicio';active=True
        elif x in ('fallo','ok'):
            yield ('fallida' if x=='fallo' else 'completa')if active else 'huérfana'
            active=False
        else:yield 'dentro' if active else 'fuera'


def motif(xs):
    for i in range(len(xs)):
        text=''.join(xs[:i+1])
        yield next((w for w in ('ababa','bbaa')if text.endswith(w)),'_')


def segment(xs):
    for j,x in enumerate(xs):
        if x==',':yield 'dato' if xs[:j].count('"')%2 else 'corte'
        else:yield '_'


def quantum(xs):
    # Exact probabilities up to roundoff for a single ideal, real qubit.
    a,b=1.,0.
    for x in xs:
        if x=='H':a,b=(a+b)/math.sqrt(2),(a-b)/math.sqrt(2)
        if x=='X':a,b=b,a
        if x=='Z':b=-b
        yield str(round(a*a,3)+0.)if x=='P0'else '_'


def anomalies(xs):
    for j,x in enumerate(xs):
        last=xs[max(0,j-3):j+1]
        yield 'alerta' if last.count('alto')>=3 else 'normal'


def relay(xs):
    for i in range(1,len(xs)+1):
        last=next((int(t)for t in reversed(xs[:i])if int(t)<18 or int(t)>22),23)
        yield 'encendido' if last<18 else 'apagado'


def inventory_lesson(xs):
    n=0
    for x in xs:
        if x=='corte':n=0
        delta={'entra':1,'sale':-1}.get(x,0)
        if 0<=n+delta<=5:n+=delta;yield str(n)
        else:yield 'agotado' if delta<0 else 'lleno'


def intervals(xs):
    pitch={'do':0,'re':2,'mi':4,'fa':5,'sol':7,'la':9,'si':11}
    for a,b in zip((None,)+xs,xs):
        yield str(pitch[b]-pitch[a]) if a else 'inicio'


def location(xs):
    r=c=0
    for x in xs:
        dr,dc={'N':(-1,0),'S':(1,0),'O':(0,-1),'E':(0,1),'origen':(0,0)}[x]
        if x=='origen':r=c=0
        r=max(0,min(2,r+dr));c=max(0,min(2,c+dc))
        yield str(3*r+c)


def inspect_result(xs):
    expected=None
    for x in xs:
        kind,value=x.split('/')
        if kind=='meta':expected=value;yield 'espera'
        else:
            yield 'sin-meta' if expected is None else 'ok' if value==expected else 'fallo'
            expected=None


def recover(xs):
    failures=0
    for x in xs:
        if x in ('listo','iniciar'):
            failures=0;yield 'cerrar' if x=='listo'else 'probar';continue
        if x=='definitivo':failures=3
        else:failures+=1
        yield 'reintentar' if failures<3 else 'escalar'


# Names, curricular links and domain descriptions are metadata used only at publication.
# The learner sees a vocabulary, unlabelled practice inputs and an observation callback.
def tasks():
    return [
    ('IV-04','anidacion','Ámbito de grupos entre paréntesis hasta profundidad tres. El punto reinicia.','( ) palabra .',syntax),
    ('IV-17','traduccion','Inglés a español en cláusulas breves con sujeto y tres adjetivos.','he she they is are ready tired busy very .',english),
    ('IV-22','sentido','Sentido de banco a partir de la última pista de un vocabulario pequeño.','parque jardín ahorro dinero banco el en .',senses),
    ('IV-32','concordancia','Género y número de tres adjetivos tras un artículo. Se usa N para el sustantivo.','el la los las N rojo alto nuevo muy .',agreement),
    ('V-14','multiplo','Divisibilidad por siete de cada prefijo binario leído de izquierda a derecha.','0 1',divisible),
    ('V-22','suma','Suma por pares de bits desde los menos significativos. Añadir 00 al final para leer el acarreo.','00 01 10 11',addition),
    ('V-23','logica','Evaluación booleana de izquierda a derecha, sin precedencia, con aviso de sintaxis.','0 1 y o xor fin',truth),
    ('VI-03','declaraciones','Reconocer nombres declarados por def y class en una corriente de tokens de Python.','def class nombre otro',declarations),
    ('VI-08','interprete','Interpretar un lenguaje de acumulador de tres bits con lectura explícita.','cero uno doble inc dec leer',accumulator),
    ('VII-28','registro','Correlacionar inicios, pasos y cierres de operaciones seriales.','abrir paso fallo ok',traces),
    ('VIII-14','patrones','Detectar al terminar dos motivos, incluso solapados.','a b',motif),
    ('VIII-21','columnas','Encontrar separadores de campos entre comillas dobles en filas CSV normalizadas.',[',','"','x'],segment),
    ('IX-08','puertas','Probabilidad de cero tras componer H, X y Z en un cúbit ideal iniciado en cero. P0 consulta sin colapso.','H X Z P0',quantum),
    ('X-25','anomalias','Alerta al observar al menos tres lecturas altas en las últimas cuatro muestras.','alto bajo',anomalies),
    ('XII-26','histeresis','Relé simulado inicialmente apagado. Umbrales estrictos de 18 y 22 en cinco lecturas discretas.','16 18 20 22 24',relay),
    ('XIV-20','inventario','Existencias de 0 a 5, con rechazos por exceso o falta. Corte reinicia el conteo.','entra sale consulta corte',inventory_lesson),
    ('XVII-16','intervalos','Distancia en semitonos con signo entre dos notas naturales consecutivas de una octava.','do re mi fa sol la si',intervals),
    ('XVIII-02','posicion','Ubicación simulada en una cuadrícula de 3 por 3, con paredes y origen en la esquina superior izquierda.','N S E O origen',location),
    ('XIX-12','verificacion','Comparación de la última meta pendiente con una observación binaria.','meta/0 meta/1 visto/0 visto/1',inspect_result),
    ('XIX-13','recuperacion','Decisiones simuladas ante errores transitorios o definitivos. Dos reintentos como máximo por operación.','iniciar temporal definitivo listo',recover)]


def lesson(i,task):
    code,name,domain,letters,teacher=task
    alphabet=letters.split()if isinstance(letters,str)else letters
    def words(seed,lo,hi,n):
        rng=random.Random(seed+i*313)
        return [rng.choices(alphabet,k=rng.randint(lo,hi))for _ in range(n)]
    challenges=words(9267,12,23,64)
    def observe(x):return list(teacher(tuple(x)))
    product=flow.fit(alphabet,challenges,observe,12000)
    # Only now generate distinct holdouts, with longer and differently distributed inputs.
    exam=words(501773,29,47,24)
    held=words(23771,80,128,24)
    for n in range(8):
        order=random.Random(314159+i*311+n)
        block=order.choices(alphabet,k=2+n)
        held.append((block*100)[:160+n])
    def pairs(rows):return [[x,observe(x)]for x in rows]
    return product,pairs(exam),pairs(held)


def run(base,out,folder):
    before=file_digest(base)
    start=time.monotonic()
    snap=checkpoint(base,out)
    assert snap['skill']==725 and snap['event']==1892
    report=dict(before=snap,procedures=[])
    restore={}
    with Engine(out)as g:
        report['start']=flow.progress(g)
        for i,task in enumerate(tasks()):
            code,name,domain,_,_=task
            product,exam,held=lesson(i,task)
            rec=flow.publish(g,product,name,domain,SOURCE,[code],exam,held)
            assert rec['longest_training']<rec['exam']['shortest']<rec['transfer']['shortest']
            report['procedures'].append(rec)
            restore[name]=exam+held
            print(code,name,rec['training']['states'],len(rec['training']['revisions']),rec['training']['queries'],flush=True)
        report['end']=flow.progress(g)
    with Engine(base)as old,Engine(out)as g:
        original={(t,k):h for t,k,_,h in walk(old)}
        current={(t,k):h for t,k,_,h in walk(g)}
        assert original.items()<=current.items()
        report['kept']=len(original)
        for name,rows in restore.items():
            assert flow.use(g,name,[x for x,y in rows])==[y for x,y in rows]
            assert flow.use(g,name,[['fuera-del-alfabeto']])==[None]
        report['reopened']=sum(map(len,restore.values()))
        report['independent']=independent(g)
        registry=index(g)
    report['after']=inventory(out)
    assert report['after']['skill']==745 and report['after']['event']==1932
    assert report['start']['partial']==67 and report['end']['partial']==87
    assert before==file_digest(base) and report['end']['complete']==0
    report.update(operator=flow.OP,elapsed_s=time.monotonic()-start,peak_parent_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('flow-i10',report),('registry-i10',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('FLOW_I10_PASS',report['after'],report['reopened'])


def independent(g):
    """Independent references, using only already restored models."""
    from itertools import product
    summary={}
    def compare(name,rows):
        actual=[]
        for j in range(0,len(rows),96):
            actual.extend(flow.use(g,name,[x for x,y in rows[j:j+96]]))
        assert actual==[y for x,y in rows],name
        summary[name]=dict(correct=len(rows),total=len(rows),steps=sum(len(x)for x,y in rows),
                           examples_digest=digest(rows))

    # Compare against AST node declarations, never expose AST nodes as inputs.
    sources=[]
    counts=Counter()
    windows=[]
    for p in sorted(Path(__file__).parent.glob('*i10.py')):
        src=p.read_text()
        sources.append(p.name)
        expected={(n.lineno,n.name):('clase' if isinstance(n,ast.ClassDef)else 'función')
            for n in ast.walk(ast.parse(src))if isinstance(n,(ast.FunctionDef,ast.ClassDef,ast.AsyncFunctionDef))}
        xs=[];ys=[];found=set()
        for tk in tokenize.generate_tokens(io.StringIO(src).readline):
            if tk.type in (tokenize.COMMENT,tokenize.NL):continue
            value=tk.string
            x=(value if value in ('def','class') else 'nombre')if tk.type==tokenize.NAME else 'otro'
            k=(tk.start[0],value)
            y=expected.get(k,'otro') if k not in found else 'otro'
            if y!='otro':found.add(k)
            counts[y]+=1
            if len(xs)>=405 and xs[-1]not in ('def','class'):
                windows.append([xs,ys]);xs=[];ys=[]
            xs.append(x);ys.append(y)
        if xs:windows.append([xs,ys])
        assert found==set(expected)
    compare('declaraciones',windows)
    summary['declaraciones'].update(files=sources,types=counts)
    # An ordinary CSV writer quotes embedded commas and double quotes.
    rng=random.Random(71541)
    rows=[]
    for i in range(48):
        cells=[''.join(rng.choices('alfa, "xx',k=12))for _ in range(14)]
        buf=io.StringIO()
        csv.writer(buf).writerow(cells)
        raw=buf.getvalue().rstrip('\r\n')
        xs=[c if c in ',"'else 'x'for c in raw]
        flags=flow.use(g,'columnas',[xs])[0]
        boundaries=[-1]+[j for j,f in enumerate(flags)if f=='corte']+[len(raw)]
        restored=[]
        for a,b in zip(boundaries,boundaries[1:]):
            value=next(csv.reader([raw[a+1:b]],strict=True))
            assert len(value)==1
            restored.append(value[0])
        assert restored==cells
        rows.append(digest(cells))
    summary['columnas']=dict(rows=len(rows),fields=14*len(rows),correct=14*len(rows),examples_digest=digest(rows))
    # Bloch axes in exact integers provide an independent alternative to state-vector amplitudes.
    gates=[]
    for seq in product('HXZ',repeat=6):
        x,y,z=0,0,1
        for gate in seq:
            if gate=='H':x,y,z=z,-y,x
            elif gate=='X':y,z=-y,-z
            else:x,y=-x,-y
        gates.append([list(seq)+['P0'],['_']*6+[str((1+z)/2)]])
    compare('puertas',gates)
    # No claim that every short exhaustive sequence is absent from training.
    rows=[]
    for i in range(1024):
        word=f'{i:010b}'
        remainder=0
        answers=[]
        for bit in word:
            remainder=(remainder*2+int(bit))%7
            answers.append('no' if remainder else 'si')
        rows.append([list(word),answers])
    compare('multiplo',rows)
    compare('traduccion',[
        ['she is very tired .'.split(),'ella está muy cansada .'.split()],
        ['he is busy . they are ready .'.split(),'él está ocupado . ellos están listos .'.split()]])
    compare('sentido',[
        ['parque el banco . dinero en el banco'.split(),'_ _ asiento _ _ _ _ entidad'.split()],
        ['el banco . ahorro banco jardín banco'.split(),'_ sin-contexto _ _ entidad _ asiento'.split()]])
    compare('recuperacion',[
        ['iniciar temporal temporal temporal listo temporal'.split(),'probar reintentar reintentar escalar cerrar reintentar'.split()],
        ['definitivo temporal iniciar listo'.split(),'escalar escalar probar cerrar'.split()]])
    return summary


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Use Python without -O')
    run(Path(sys.argv[1]),Path(sys.argv[2]),Path(sys.argv[3]))
