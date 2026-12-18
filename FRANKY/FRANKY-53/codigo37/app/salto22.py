"""Avance por ciclos del simulador inducido. Solo predicciones."""
from mundos22 import validar,palabra,saltar,pedir,MAXVAL

def adelantar(m,peticion):
    k,d,t=validar(m)
    pedir(type(peticion) is dict and {'bloque','veces'}<=set(peticion)<={'desde','bloque','veces'},
          'Indica bloque, veces y opcionalmente desde.')
    base=palabra(peticion.get('desde',[]),k)
    bloque=palabra(peticion['bloque'],k,256)
    n=peticion['veces']
    pedir(bloque and type(n) is int and 0<n<=10**12,'Bloque no vacío y de 1 a 10¹² repeticiones.')
    s=(0,0,0)
    for a in base:s,y=saltar(t,d,s,a)
    # Cota conservadora sobre todas las posiciones intermedias.
    pasos=n*len(bloque)
    c=max(abs(z) for fila in t for _,z in fila)
    if d:
        cota=abs(s[1])+pasos*(abs(s[2])+c) if d==1 else abs(s[1])+pasos*abs(s[2])+c*pasos*(pasos+1)//2
        pedir(cota<=MAXVAL,'No puedo garantizar el intervalo numérico en el salto. Reduce las repeticiones.')
    antes={}
    i=hechas=periodo=omitidas=0
    while i<n:
        q,x,v=s
        if q in antes and not periodo:
            j,x0,v0=antes[q]
            periodo=i-j
            L=periodo*len(bloque)
            r=(n-i)//periodo
            # En cada período el incremento de velocidad es idéntico. El
            # desplazamiento suma una progresión aritmética con razón L*dv.
            if r:
                dv=v-v0
                if d:
                    y=x+r*(x-x0)+L*dv*r*(r+1)//2
                    s=(q,y,v+r*dv)
                i+=r*periodo
                omitidas=r*L
                continue
        antes[q]=(i,x,v)
        for a in bloque:s,y=saltar(t,d,s,a)
        i+=1
        hechas+=len(bloque)
    return dict(estado='solo predicción',valor=y,modo=s[0],pasos=pasos,calculados=hechas,
                omitidos=omitidas,periodo_bloques=periodo,prefijo=len(base))
