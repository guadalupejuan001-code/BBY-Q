"""Extra black-box checks. Never execute generated code or shell commands."""
import ast,operator as op,json,sys,random,math,struct,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from skill_graph import Graph
from curriculum_i8 import apply
from continual_graph import file_digest

def code_generation(g):
    names=['alpha','bravo','delta','uno','beta','valor','total','cambio','factor','jota']
    rng=random.Random(419320)
    cases=[]
    for i in range(96):
        left,right=rng.sample(names,2)
        action,operator,klass=rng.choice([('sumar',op.add,ast.Add),('restar',op.sub,ast.Sub),
            ('multiplicar',op.mul,ast.Mult),('comparar',op.lt,ast.Lt)])
        text=f'función f{i} de {left} y {right} para {action}'
        cases.append((text,operator,klass,left,right))
    sources=apply(g,'VI-02',[t[0]for t in cases])
    checks=0
    for i,(src,(_,fn,klass,a,b))in enumerate(zip(sources,cases,strict=True)):
        tree=ast.parse(src)
        assert len(tree.body)==1 and isinstance(tree.body[0],ast.FunctionDef)
        fun=tree.body[0]
        assert fun.name=='f'+str(i) and [x.arg for x in fun.args.args]==[a,b]
        assert not fun.decorator_list and not fun.args.defaults and len(fun.body)==1
        body=fun.body[0]
        assert isinstance(body,ast.Return)
        y=body.value
        if isinstance(y,ast.BinOp):
            sign,left,right=y.op,y.left,y.right
        else:
            assert isinstance(y,ast.Compare) and len(y.ops)==len(y.comparators)==1
            sign,left,right=y.ops[0],y.left,y.comparators[0]
        assert type(sign)==klass and isinstance(left,ast.Name) and isinstance(right,ast.Name)
        assert left.id==a and right.id==b
        operation={ast.Add:op.add,ast.Sub:op.sub,ast.Mult:op.mul,ast.Lt:op.lt}[type(sign)]
        for x in (-31,-1,0,4,23):
            for z in (-2,0,5,9):
                assert operation(x,z)==fn(x,z)
                checks+=1
    other={}
    for code,rows in {
        'VI-05':[f'base * t{i} + base * fin' for i in range(32)],
        'VI-11':[f'si nivel menor {i} llamar cerrar' for i in range(32)],
        'VI-12':[f'método leer_{i} leer campo dato' for i in range(32)],
        'VI-13':[f'lista items para j aplicar sumar {i}' for i in range(32)],
        'VI-39':[f'doble con {i} espera objetivo' for i in range(32)],
        'VI-40':[f'encadenar uno luego dos con {i} espera meta' for i in range(32)],
        'VI-48':[f'módulo base{i} expone clave como dato' for i in range(32)],
        'VI-50':[f'let fila{i} = {i} ;' for i in range(32)],
    }.items():
        for text in apply(g,code,rows):
            assert text and len(ast.parse(text).body)==1,(code,text)
        other[code]=len(rows)
    return dict(functions=len(sources),operator_checks=checks,syntax_checks=other,generated_text_executed=False,example=sources[0])

def acoustic(g):
    # Two harmonic bands, integer amplitude labels. No natural voice is used.
    rng=random.Random(804142)
    inputs=[];targets=[];mixes=[]
    for _ in range(64):
        a,b=rng.sample(range(1,31),2)
        inputs.extend([[a,1],[b,1]])
        targets.append(int(b>a))
        mixes.append((a,b))
    response=apply(g,'IV-36',inputs)
    assert response==[v for c in mixes for v in c]
    features=[]
    with TemporaryDirectory() as tmp:
        for i,(a,b) in enumerate(zip(response[::2],response[1::2])):
            phases=[rng.uniform(0,math.tau) for _ in range(2)]
            seq=[round(450*sum(v*math.sin(math.tau*k*t/8000+phi)
                for k,v,phi in zip([500,1500],[a,b],phases)))for t in range(320)]
            path=str(Path(tmp)/'signal.wav')
            with wave.open(path,'wb') as out:
                out.setnchannels(1);out.setsampwidth(2);out.setframerate(8000)
                out.writeframes(struct.pack('<320h',*seq))
            with wave.open(path,'rb') as src:
                recovered=struct.unpack('<320h',src.readframes(320))
            def estimate(k):
                quad=[sum(v*f(math.tau*k*t/8000)for t,v in enumerate(recovered))for f in (math.sin,math.cos)]
                return round(math.hypot(*quad)/(160*450))
            features.append([estimate(500),estimate(1500)])
    assert features==[list(m) for m in mixes]
    assert apply(g,'IV-35',features)==targets
    return dict(files=len(features),amplitudes=len(inputs),dominant_band_correct=len(targets),
                sample_rate=8000,features_by='host quadrature',speech_recognition=False)

def inspect_limits(g):
    misses=0
    for code,bad in [('V-14',[4,0]),('II-17',[2,3,33]),('XVII-04',[2,7]),('XVIII-17',[3,0])]:
        try:apply(g,code,[bad])
        except ValueError:misses+=1
    assert misses==4
    assert apply(g,'IV-17',['Eva canta luna para Leo','orden desconocido'])==[None,None]
    return dict(invalid_numeric_rejected=misses,unknown_text_abstentions=2)

if __name__=='__main__':
    p=Path(sys.argv[1])
    before=file_digest(p)
    with Graph(p)as g:
        result=dict(python=code_generation(g),acoustic=acoustic(g),limits=inspect_limits(g))
    assert file_digest(p)==before
    print(json.dumps(result,ensure_ascii=False,indent=2))
