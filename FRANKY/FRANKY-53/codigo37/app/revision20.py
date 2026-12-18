"""Búsqueda de contraejemplos. Solo recibe observaciones, sin fichas del problema."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from metodo20 import (candidatos,canon,pares,entrada,num,paquete,pred,explicar,cargar,
                       cercanos,ejecutar,exigir,Counter,json)
def proponer(p,rs):
    if not p or len({len(x)for x,y in p})!=1 or len(p[0][0])>12:return None
    p=sorted(p);d=len(p[0][0]);vistos={tuple(x)for x,y in p}
    cotas=[(min(c),max(c)) for c in zip(*(x for x,y in p))]
    opciones={}
    def incluir(x,origen,valor):
        k=tuple(x)
        if k in vistos or not all(a<=t<=b for (a,b),t in zip(cotas,x)):return
        if k not in opciones or opciones[k][0]<valor:opciones[k]=(valor,origen)
    if d==1:
        grupos=[(a,b,y!=z)for ([a],y),([b],z)in zip(p,p[1:])if b-a>1]
        pocos=len({canon(y)for x,y in p})<=10
        for a,b,cambio in grupos:
            medio=(a+b)//2
            for v in cercanos(a+1,b-1):
                incluir([v],'aislar un cambio'if cambio else 'cubrir un intervalo',
                         (1000 if cambio and pocos else 0)+(b-a).bit_length()*2-abs(v-medio)/(b-a))
    else:
        # Explora en cada eje las superficies en que dos programas dan valores distintos.
        # Las combinaciones son numéricas. No se suponen nombres, unidades ni significado.
        for x,y in p[:40]:
            for i,(a,b) in enumerate(cotas):
                vs={a,b,x[i]-1,x[i]+1,(a+b)//2}
                if d<=3:
                    for m in rs[:10]:
                        if m[0]!='condiciones':continue
                        for j,k,op,l,h in m[1]:
                            if j!=i or op not in (0,1):continue
                            u=(l if h is None else h)-(x[k] if op else 0)
                            vs.update((u,u+1,u-1))
                for v in sorted(vs):
                    nuevo=x.copy();nuevo[i]=v
                    incluir(nuevo,'variar una coordenada',float(abs(v-x[i]))/max(b-a,1))
    if not opciones:return None
    mejor=None;rs=rs[:18]
    for k,(peso,motivo) in opciones.items():
        conteo=Counter(canon(pred(m,list(k)))for m in rs)
        dis=len(rs)**2-sum(n*n for n in conteo.values())
        if dis:motivo='separar hipótesis'
        valor=dis,peso,tuple(k),motivo
        if mejor is None or valor>mejor:mejor=valor
    return list(mejor[2]),mejor[3],bool(mejor[0])
def ensayo(p,observar):
    p=list(p);w=cargar();rs=candidatos(p,False,w)
    antes=paquete(rs);hist=[]
    for i in range(16):
        q=proponer(p,rs)
        if not q:break
        x,motivo,difiere=q
        if i>=4 and rs and not difiere and motivo!='aislar un cambio':break
        if i>=6 and not rs and len({canon(y) for u,y in p})>1:break
        y=observar(x)
        hist.append(dict(x=x,y=y,prevision=pred(rs[0],x)if rs else None,motivo=motivo))
        p.append((x,y))
        # Inducir desde cero tras cada respuesta permite abandonar la familia elegida.
        rs=candidatos(p,False,w)
    return dict(inicial=antes,final=paquete(rs),consultas=hist)
def protocolo():
    def oracle(x):
        print(canon(dict(pregunta=x)),flush=True)
        return json.loads(input())
    print(canon(ensayo(pares(json.loads(input())),oracle)),flush=True)
def local(modo,raw,argumento):
    if modo=='revisar':
        p=pares(json.loads(raw));rs=candidatos(p,False,cargar())
        q=proponer(p,rs)
        if not q:return canon(dict(consulta=None,motivo='Faltan entradas de formato comparable o ya se cubrió el intervalo.'))
        x,motivo,dis=q
        return canon(dict(consulta=x,motivo=motivo,alternativas=len({canon(pred(r,x))for r in rs})))
    if modo=='comprobar':
        p=pares(json.loads(raw));rs=candidatos(p,False,cargar())
        x,y=pares([json.loads(argumento)])[0]
        exigir(all(u!=x for u,v in p),'Esa entrada ya está en los ejemplos.')
        predicha=pred(rs[0],x)if rs else None
        actual=json.loads(ejecutar('agregar',raw,argumento))
        actual.update(anterior=predicha,coincide=predicha==y if rs else None)
        return canon(actual)
    return ejecutar(modo,raw,argumento)
if __name__=='__main__':
    try:
        if sys.argv[1]=='banco':protocolo()
        else:print(local(sys.argv[1],sys.stdin.read(),sys.argv[2]if len(sys.argv)>2 else ''))
    except (ValueError,TypeError,KeyError,IndexError,RecursionError)as err:
        print('REVERSE · '+str(err),file=sys.stderr);sys.exit(2)
