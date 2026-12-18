# REVERSE 13. R48 de Genesis, con transporte de operandos a los programas locales.
from pathlib import Path
from math import sqrt, log, isfinite
from itertools import product
import json,sys,subprocess
folder=Path(__file__).resolve().parent
sys.path.insert(0,str(folder))
import qmath_i23 as q
AX='XYZ'
PAIR=[a+b for a,b in product(AX,repeat=2)]
LABELS=[a+'I' for a in AX]+['I'+b for b in AX]+PAIR
CHANNEL=['t'+a for a in AX]+[a+'<-'+b for a,b in product(AX,repeat=2)]
BELL={'Phi+':[1,-1,1],'Phi-':[-1,1,1],'Psi+':[1,1,-1],'Psi-':[-1,-1,-1]}
UNITARIES={'I':q.eye(3),'X':[[1,0,0],[0,-1,0],[0,0,-1]],
           'H':[[0,0,1],[0,-1,0],[1,0,0]],'Z':[[-1,0,0],[0,-1,0],[0,0,1]],
           'S':[[0,-1,0],[1,0,0],[0,0,1]]}
EPS=1e-9
MAX_SHOTS=200000


def require(ok,reason):
    if not ok:raise ValueError(reason)


def fields(raw,allowed,mandatory=()):
    require(isinstance(raw,dict)and set(mandatory)<=raw.keys()<=set(allowed),
            'Se requieren campos válidos para esta medición. Admitidos '+', '.join(allowed))


def real(x,lo=-1,hi=1):
    require(type(x)in (float,int) and lo<=x<=hi and isfinite(x),'Número real fuera de rango')
    return float(x)


def vec(raw):
    require(type(raw)is list and len(raw)==3,'Indica [X,Y,Z] para la preparación.')
    r=list(map(real,raw))
    require(q.dot(r,r)<=1+1e-12,'La preparación debe pertenecer a la esfera de Bloch.')
    return r


def counts(data,k):
    require(type(data)is list and len(data)==k and all(type(x)is int and x>=0 for x in data)
            and 0<sum(data)<=MAX_SHOTS,'Se esperan recuentos enteros con 1 a 200000 tiros por ajuste.')
    return data


def xyz(i):
    return [int(i==j) for j in range(3)]


def design(a,r=None):
    unit=xyz(AX.index(a))
    if r is None:return unit
    return unit+[k*z for k in unit for z in r]


def pair_rows(a):
    return [[int(name==t) for name in LABELS]for t in (a[0]+'I','I'+a[1],a)]


def matrix(theta,basis):
    d=len(basis[0])
    return q.linear([1/d]+[x/d for x in theta],[q.eye(d)]+basis)


def calibration(raw):
    fields(raw,AX)
    result={}
    for axis in AX:
        pair=raw.get(axis,[1,0])
        require(isinstance(pair,list) and len(pair)==2,'Cada eje requiere P(+|+) y P(+|−).')
        p,m=[real(z,0,1)for z in pair]
        result[axis]=p+m-1,p-m
    return result


def recommend(kind,null,values,vectors,cal):
    """Greedy rank increase, then target the worst direction of the design."""
    if not null and not values:return None
    options=[]
    if kind=='par':
        options=[(pair_rows(a),dict(ejes=a))for a in PAIR]
    else:
        states=[None]if kind=='estado'else [[s*x for x in u]for u in q.eye(3) for s in (1,-1)]+[[0,0,0]]
        for r in states:
            for a in AX:
                design_row=[x*cal[a][1]for x in design(a,r)]
                options.append(([design_row],dict(eje=a,**({'preparacion':r}if r is not None else {}))))
    def score(option):
        rows=option[0]
        targets=null or [vectors[0]]
        return sum(q.dot(x,v)**2 for x in rows for v in targets)
    chosen=max(options,key=score)
    if score(chosen)<1e-14:
        return dict(accion='revisar_calibracion',ejes=[a for a in AX if abs(cal[a][1])<1e-6])
    return dict(accion='medir' if null else 'reforzar',**chosen[1])


def gate(mode,rows,cal):
    n={'estado':3,'par':15,'proceso':12}[mode]
    geo=q.geometry(rows,n)
    rank,condition,null,values,vectors=geo
    names={'estado':list(AX),'par':LABELS,'proceso':CHANNEL}[mode]
    result=dict(tipo=mode,rango=rank,parametros=n,condicion=condition,
                siguiente=recommend(mode,null,values,vectors,cal))
    if null:
        result.update(status='ask',motivo='faltan_contrastes_independientes',
                      indeterminados=[name for j,name in enumerate(names)
                                      if any(abs(u[j])>1e-7 for u in null)])
    elif condition>100000:
        result.update(status='abstain',motivo='inversion_inestable')
    return geo,result


def measured(rows,alpha):
    """Distribution-free intervals. No independence between columns is required."""
    scale=sqrt(2*log(2*len(rows)/alpha))
    return [scale/sqrt(w)for a,y,w in rows]


def row_report(rows,theta,half,raw,radius):
    residual=[abs(q.dot(a,theta)-y)for a,y,w in rows]
    # A contradiction can be certified even if the fit has been projected.
    # If truth is within the LS ball, every predicted mean must obey its band.
    conflict=any(abs(q.dot(a,raw)-y)>e+sqrt(q.dot(a,a))*radius+1e-9
                 for (a,y,w),e in zip(rows,half,strict=True))
    return dict(rms=sqrt(q.dot(residual,residual)/len(rows)),residuo_maximo=max(residual),
                fuera_de_banda=sum(r>h for r,h in zip(residual,half,strict=True)),
                contradiccion=conflict)


def channel_outputs(theta,requested):
    shift=theta[:3]
    A=[theta[i:i+3]for i in (3,6,9)]
    return dict(traslacion=shift,matriz=A,
                predicciones=[dict(entrada=r,salida=[s+q.dot(line,r)for s,line in zip(shift,A)])
                               for r in requested])


def axis_fidelity(theta,ideal):
    mixed=max(0.,(1-q.dot(theta,theta))*(1-q.dot(ideal,ideal)))
    return min(1.,max(0.,(1+q.dot(theta,ideal)+sqrt(mixed))/2))


def reference(mode,ref):
    if ref is None:return None
    if mode=='estado':return vec(ref)
    book=BELL if mode=='par'else UNITARIES
    require(type(ref)is str and ref in book,'Referencias disponibles '+', '.join(book))
    return ref


class Solver:
    def __init__(self,pipe):
        self.pipe=pipe
        data=json.loads((folder/'bases48.json').read_bytes())
        self.bases={k:[[[(complex(*z) if type(z) is list else z)for z in line]for line in matrix]for matrix in values]for k,values in data.items()}

    def evaluate(self,key,points):
        if not points:return []
        self.trace[key]=self.trace.get(key,0)+len(points)
        self.pipe.stdin.write(json.dumps([key,points])+'\n')
        self.pipe.stdin.flush()
        values=json.loads(self.pipe.stdout.readline())
        require(isinstance(values,list)and len(values)==len(points),'Fuera del dominio de '+key)
        return values

    def sub(self,k,points):return self.evaluate('ir:IR-'+str(k),points)
    def prior(self,name,items):return self.evaluate('amp:'+name,items)

    def singles(self,groups,cal,ref,margin):
        equal=[]
        unequal=[]
        for j,(r,data)in enumerate(groups):
            fields(data,AX)
            for a,vs in data.items():counts(vs,2)
            if set(data)==set(AX):
                if len(set(sum(v)for v in data.values()))==1:equal.append(j)
                else:unequal.append(j)
        balances={}
        common=self.sub(434,[[v[a][0]for a in AX]+[sum(v['X'])]for j in equal for _,v in [groups[j]]])
        for j,z in zip(equal,common,strict=True):
            balances[j]=[x/z[-1]for x in z[:3]]
        unbalanced=self.prior('tomografia',[sum([groups[j][1][a]for a in AX],[])for j in unequal])
        for j,z in zip(unequal,unbalanced,strict=True):
            balances[j]=[z[k]/z[k+1]for k in (0,2,4)]
        rows=[]
        metrics=[]
        sigmas=[]
        comparisons=[]
        for j,(r,data)in enumerate(groups):
            for i,a in enumerate(AX):
                if a not in data:continue
                k,l=data[a]
                n=k+l
                off,gain=cal[a]
                observed=balances[j][i]if j in balances else (k-l)/n
                rows.append(([u*gain for u in design(a,r)],observed-off,n))
                sigmas.append([k,n])
                metric=dict(eje=a,tiros=n,frecuencia_mas=k/n,contraste_lectura=gain)
                if r is not None:metric['entrada']=j
                if ref is not None:
                    probability=(1+off+gain*ref[i])/2
                    metric['probabilidad_declarada']=probability
                    comparisons.append([round(1000*probability),round(1000*k/n),margin,abs(gain)>1e-8])
                metrics.append(metric)
        for item,sigma in zip(metrics,self.sub(439,sigmas),strict=True):
            item['error_empirico_por_mil']=sigma
        for item,result in zip(metrics,self.sub(435,comparisons)):
            item['contraste_referencia']=result
        return rows,metrics

    def doubles(self,raw):
        fields(raw,PAIR)
        keys=sorted(raw)
        samples=[counts(raw[key],4)for key in keys]
        rows=[]
        metrics=[]
        points=self.prior('correlacion',samples)
        for axis,(n,x,y,xy)in zip(keys,points,strict=True):
            for d,numer in zip(pair_rows(axis),(x,y,xy),strict=True):
                rows.append((d,numer/n,n))
            metrics.append(dict(ejes=axis,tiros=n,primero=x/n,segundo=y/n,correlacion=xy/n))
        return rows,metrics

    def state(self,answer,theta,raw,ref,cal,raw_data):
        answer['bloch']=theta
        answer['bloch_lineal']=raw
        # The I.22 integer test is auxiliary. The spectral test remains authoritative.
        a=round((1+raw[2])*500000)
        c=round(sqrt(raw[0]**2+raw[1]**2)*500000)
        if 0<=a<=1000000 and c<=1000000:
            verdict=self.sub(436,[[a,1000000-a,c,1000000]])[0]
            answer['positividad_lineal_redondeada']=bool(verdict)
        if ref is not None:
            answer['fidelidad']=axis_fidelity(theta,ref)
            for i,axis in enumerate(AX):
                if abs(ref[i])==1 and axis in raw_data and cal[axis]==(0,1):
                    pair=raw_data[axis]
                    answer['fidelidad_directa_por_mil']=self.sub(438,[[pair[int(ref[i]<0)],sum(pair)]])[0]

    def process(self,answer,theta,ref,asked):
        answer.update(channel_outputs(theta,asked))
        if ref is not None:
            tr=sum(q.dot(row,expected)for row,expected in zip(answer['matriz'],UNITARIES[ref]))
            answer['fidelidad_proceso']=min(1.,max(0.,(1+tr)/4))
            answer['fidelidad_media']=(1+2*answer['fidelidad_proceso'])/3
        # Diagonal-input slice only. Exact affine predictions above retain all terms.
        t,A=theta[2],theta[11]
        zero=round(500*(1-t-A))
        one=round(500*(1-t+A))
        fractions=[0,250,500,750,1000]
        predicted=self.sub(437,[[zero,one,v]for v in fractions])
        answer['poblacion_uno']=[dict(entrada_por_mil=v,salida_por_millon=p['salida_por_millon'])
                                for v,p in zip(fractions,predicted,strict=True)]

    def solve(self,req):
        self.trace={}
        require(type(req)is dict,'Se requiere un objeto JSON.')
        mode=req.get('tipo','estado')
        require(type(mode)is str and mode in ('estado','par','proceso'),'Indica estado, par o proceso.')
        allowed=['tipo','referencia','confianza']
        if mode!='par':allowed+=['lectura']
        if mode=='estado':allowed+=['tolerancia_por_mil']
        if mode=='proceso':allowed+=['entradas','consultas']
        else:allowed+=['medidas']
        fields(req,allowed)
        ref=reference(mode,req.get('referencia'))
        cal=calibration(req.get('lectura',{}))
        confidence=real(req.get('confianza',.95),.8,.999999)
        margin=req.get('tolerancia_por_mil',50)
        require(type(margin)is int and 0<=margin<=1000,'Tolerancia en milésimas no válida.')
        if mode=='par':
            rows,metrics=self.doubles(req.get('medidas',{}))
        elif mode=='proceso':
            inputs=req.get('entradas',[])
            asked=req.get('consultas',[])
            require(type(inputs)is list and len(inputs)<=64 and type(asked)is list and len(asked)<=64,
                    'Máximo de 64 preparaciones y 64 consultas.')
            asked=[vec(a)for a in asked]
            groups=[]
            for g in inputs:
                fields(g,['preparacion','medidas'],['preparacion','medidas'])
                groups.append((vec(g['preparacion']),g['medidas']))
            rows,metrics=self.singles(groups,cal,None,margin)
        else:
            data=req.get('medidas',{})
            rows,metrics=self.singles([(None,data)],cal,ref,margin)
        geometry,result=gate(mode,rows,cal)
        result.update(especialidad='R48',usadas=self.trace,observaciones=metrics,
                      tiros=sum(m['tiros']for m in metrics),confianza=confidence)
        if ref is not None:result['referencia']=ref
        if mode=='estado' and len(data)==1:
            result['parcial']=self.sub(440,[[next(iter(data))]])[0]
        if 'status'in result:
            if mode=='estado' and rows:
                half=measured(rows,1-confidence)
                # Missing axes cannot repair contradictions on measured axes.
                sq=0.
                for (a,y,w),e in zip(rows,half,strict=True):
                    gain=sqrt(q.dot(a,a))
                    if abs(y)>e and not gain:
                        result.update(status='abstain',motivo='lectura_incompatible')
                        return result
                    if gain:sq+=(max(0.,abs(y)-e)/gain)**2
                if sq>1+EPS:
                    result.update(status='abstain',motivo='mediciones_incompatibles')
            return result
        raw=q.fit(rows,result['parametros'],geometry)
        base=self.bases[mode]
        d=len(base[0])
        original=matrix(raw,base)
        bands=measured(rows,1-confidence)
        radius=sqrt(sum(h*h*w for h,(_,_,w)in zip(bands,rows,strict=True))/geometry[3][0])
        bound=radius/sqrt(d)
        result.update(cota_frobenius=bound,min_autovalor_lineal=q.eig(original)[0][0],
                      cota_informativa=bound<sqrt(2.))
        if mode!='par' and any(abs(m['contraste_lectura'])<.01 for m in metrics):
            result.update(status='abstain',motivo='calibracion_debil',siguiente=dict(accion='revisar_calibracion'))
            return result
        for m,h in zip(metrics,bands[::3]if mode=='par'else bands,strict=True):
            m['radio_media_observada']=h
        # Reject measurements with a provable conflict, including a non-CP channel.
        if result['min_autovalor_lineal'] < -bound-EPS:
            result.update(status='abstain',motivo='incompatible_con_la_region_fisica')
            return result
        try:rho,steps=q.physical(original,mode=='proceso')
        except ArithmeticError:
            result.update(status='abstain',motivo='proyeccion_sin_convergencia')
            return result
        correction=q.distance(rho,original)
        theta=[q.inner(rho,v)for v in base]
        check=row_report(rows,theta,bands,raw,radius)
        result.update(ajuste=check,distancia_proyeccion=correction,iteraciones=steps)
        if correction>bound+EPS or check['contradiccion']:
            result.update(status='abstain',motivo='mediciones_incompatibles')
            return result
        eigen=q.eig(rho)[0]
        trace=sum(rho[i][i].real for i in range(d))
        if mode=='proceso':
            result['error_traza_parcial']=q.distance(q.marginal(rho),[[.5,0],[0,.5]])
        require(min(eigen)>=-EPS and abs(trace-1)<EPS and result.get('error_traza_parcial',0)<EPS,
                'No se pudo verificar la reconstrucción.')
        result.update(status='answer',traza=trace,autovalores=eigen,
                      correccion=correction>EPS,pureza=q.inner(rho,rho))
        if mode=='proceso':
            result['choi_normalizada']=q.encode(rho)
            self.process(result,theta,ref,asked)
        elif mode=='estado':
            result['densidad']=q.encode(rho)
            self.state(result,theta,raw,ref,cal,data)
        else:
            result.update(densidad=q.encode(rho),bloch_a=theta[:3],bloch_b=theta[3:6],
                          correlaciones=dict(zip(PAIR,theta[6:])))
            f={k:min(1.,max(0.,(1+q.dot(s,theta[6::4]))/4)) for k,s in BELL.items()}
            name=max(f,key=f.get)
            lower=max(0.,f[name]-bound-EPS)
            result.update(bell=dict(estado=name,fidelidad=f[name],limite_inferior=lower,
                    testigo='entrelazamiento_certificado_bajo_supuestos' if lower>.5 else 'inconcluso'))
            if ref is not None:result['fidelidad']=max(0.,min(1.,f[ref]))
        return result


if __name__=='__main__':
    try:
        if sys.version_info<(3,10):raise ValueError('R48 requiere Python 3.10 o posterior.')
        req=json.load(sys.stdin)
        with subprocess.Popen([sys.argv[1],str(folder/'sub48.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,encoding='utf8')as pipe:
            solver=Solver(pipe)
            if type(req)is list:
                require(1<=len(req)<=32,'Prueba lotes de 1 a 32 entradas.')
                value=[solver.solve(x)for x in req]
            else:value=solver.solve(req)
            print(json.dumps(value,ensure_ascii=False,allow_nan=False))
    except (ValueError,TypeError,KeyError,ArithmeticError,IndexError)as ex:
        print(json.dumps({'error':str(ex)}))
