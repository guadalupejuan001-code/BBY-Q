import {si,no,ns,conflicto,literal,nombre,alcance,destinos,respuesta,reserva} from './oraculo.mjs'
export const familias={
 B01:'Signos opuestos y ausencia de prueba', B02:'Exclusividad simultánea y cambio entre fechas',
 B03:'Doble camino transitivo y corte', B04:'Historial y rectificación explícita',
 B05:'Creencias de dos observadores', B06:'Predicción en cadena con intervención',
 B07:'Analogía de una relación',B08:'Transferencia de un enlace',
 B09:'Generalización de dos enlaces',B10:'Contraejemplo que separa dos reglas',
 P01:'Conflicto entre conclusión transitiva y negación directa',
 P02:'Caminos repartidos entre observadores',P03:'Intervención en ciclo con dos entradas y dos salidas',
 P04:'Analogía por cadena de dos relaciones',P05:'Transferencia de tres enlaces con ramas muertas',
 P06:'Transferencia con inversión interior',P07:'Reglas rivales indistinguibles en entrenamiento',
 P08:'Composición y contraejemplo contra un atajo',P09:'Creencias exclusivas que cambian y se corrigen',
 P10:'Corte parcial en retículo de gran profundidad'
}
function azar(seed){
 let x=seed
 return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n}
}
export function* corpus(){
 for(const f of Object.keys(familias)) for(let i=0;i<32;i++){
   const rnd=azar((0x7d15efbc + i*1103515245 + (f[0]==='P'?19823:0)+Number(f.slice(1))*71137)>>>0)
   const shuffle=xs=>{xs=xs.slice();for(let j=xs.length-1;j>0;j--){let k=rnd(j+1);[xs[k],xs[j]]=[xs[j],xs[k]]}return xs}
   const vistos=new Set()
   function id(){let s; do{s=Array.from({length:7},()=>'abcdefghijklmnopqrstuvwxyz'[rnd(26)]).join('')}while(vistos.has(s)); vistos.add(s);return s}
   const ids=n=>Array.from({length:n},id)
   const [a,b,c,d,e,h,j,k,p,q,u,v,z,r,t,w,y]=ids(17)
   const ex=['color','en','estado','titular'][i%4]
   const tr=['antes','mayor','parte','es','causa','implica'][i%6]
   const t0=10+rnd(30),t1=t0+1+rnd(8)
   const salida=[]
   const anota=(m,hx,op,args,objetivo,extra={})=>salida.push({f,i,m,hx,op,args,objetivo,...extra})
   const preg=(m,hx,obj,args=[a,r,b])=>anota(m,hx,'consulta',args,obj)
   const neg={positivo:false}
   const ruido=[[a,t,b],[b,r,a,neg],[c,r,b],[a,r,d,neg]]
   const bin=(ss,rel,oo,opciones={})=>[ss,rel,oo,opciones]
   if(f==='B01'){
     for(const [m,l] of [['solo si',[true]],['solo no',[false]],['sin dato',[]],['si y no',[true,false]],['no y si',[false,true]]]){
       const hx=shuffle(ruido).concat(l.map(positivo=>[a,r,b,{positivo}]))
       preg(m,hx,literal(l.includes(true),l.includes(false)))
     }
   }
   if(f==='B02'){
      for(const [m,s] of [['simultáneos',t0],['sucesivos',t1]]){
        const hx=[[a,ex,b,{tiempo:t0}],[c,ex,b,{tiempo:s}],[a,ex,d,{tiempo:s}]]
        preg(m,hx,s===t0?conflicto:nombre(d),[a,ex,null,{tiempo:s}])
      }
      preg('dos iguales',[[a,ex,b],[a,ex,b],[d,ex,c]],nombre(b),[a,ex,null])
   }
   if(f==='B03'||f==='P01'||f==='P02'||f==='P10'){
      const ar=[]
      let l=a
      const n=f==='P10'?5+rnd(4):1+rnd(2)
      for(let pos=0;pos<n;pos++){
        const fin=pos===n-1?b:id(),[x1,x2]=ids(2)
        ar.push([l,x1],[x1,fin],[l,x2],[x2,fin])
        l=fin
      }
      const paso=4*rnd(n)
      if(f==='P02'){
        for(const [m,quitar] of [['juntos',[]],['divididos',[paso,paso+2]],['un camino',[paso+2]]]){
          const hx=shuffle(ar.map(([s,o],idx)=>[s,tr,o,{perspectiva:quitar.includes(idx)?q:p}]))
          for(const [idx,obs] of [p,q].entries()){
             const aristas=hx.filter(x=>x[3].perspectiva===obs).map(([s,_,o])=>[s,o])
             preg(m+' '+(idx+1),hx,literal(alcance(aristas,[a],b),false),[a,tr,b,{perspectiva:obs}])
          }
        }
      }else{
        for(const [m,cortes] of [['ambas',[]],['queda una',[paso]],['corte total',[paso,paso+2]]]){
          const aristas=ar.filter((x,idx)=>!cortes.includes(idx))
          const hx=ar.map(([s,o],idx)=>[s,cortes.includes(idx)?r:tr,o])
          if(f==='P01')hx.push([a,tr,b,neg])
          hx.push([z,tr,b,neg],[a,tr,u])
          preg(m,shuffle(hx),literal(alcance(aristas,[a],b),f==='P01'),[a,tr,b])
        }
      }
   }
   if(f==='B04'){
     const hx=[[a,ex,b,{tiempo:t0}],[a,ex,c,{tiempo:t1}],[k,ex,h,{tiempo:t1}]]
     preg('instante anterior',hx,nombre(b),[a,ex,null,{tiempo:t0}])
     preg('último',hx,nombre(c),[a,ex,null])
     preg('corregido',[...hx,[a,ex,d,{tiempo:t1,corregir:true}]],nombre(d),[a,ex,null,{tiempo:t1}])
     preg('antes del primer dato',hx,ns,[a,ex,null,{tiempo:t0-1}])
   }
   if(f==='B05'){
     const hx=shuffle([[a,r,b,{perspectiva:p}],[a,r,b,{perspectiva:q,positivo:false}],[a,t,b],[c,r,b]])
     for(const [m,obs,resp] of [['observador a',p,si],['observador b',q,no],['mundo','',ns],['tercero',k,ns]])preg(m,hx,resp,[a,r,b,{perspectiva:obs}])
   }
   if(f==='P09'){
     const hx=shuffle([[a,ex,b,{tiempo:t0,perspectiva:p}],[a,ex,b,{tiempo:t0,perspectiva:q}],[a,ex,c,{tiempo:t1,perspectiva:p}],[a,ex,d,{tiempo:t1,perspectiva:q}]])
     hx.push([a,ex,e,{tiempo:t1,perspectiva:q,corregir:true}])
     for(const [m,obs,tiempo,resp] of [['previo',q,t0,b],['vigente',p,t1,c],['corregido',q,t1,e],['sin observador','',t1,null]])preg(m,hx,resp?nombre(resp):ns,[a,ex,null,{tiempo,perspectiva:obs}])
   }
   if(f==='B06'||f==='P03'){
     const ar=f==='B06'?[[a,c],[c,d],[d,b],[h,k]]:[[a,c],[a,d],[c,j],[d,j],[j,k],[k,j],[j,e],[k,h],[e,b],[h,b],[v,k]]
     const hx=shuffle(ar.map(([s,o])=>[s,'causa',o]))
     const ensayos=f==='B06'?[['activo',[a],[]],['mediador ausente',[a],[c]],['intervención directa',[d],[c]],['desconectado',[h],[]]]:
       [['ciclo aislado',[],[]],['una entrada',[a],[c]],['sin entradas',[a],[c,d]],['fuente auxiliar',[a,v],[c,d]],['una salida',[a],[e]],['sin salidas',[a],[e,h]]]
     for(const [m,presentes,ausentes] of ensayos)anota(m,hx,'predecir',[b,{presentes,ausentes,cerrado:true}],alcance(ar,presentes,b,ausentes)?si:no)
   }
   if(f==='B07'||f==='P04'){
     const comp=f==='P04'
     const palabra=comp?[[r,false],[t,false]]:[[r,false]]
     const base=comp?[[a,r,u],[u,t,b],[c,r,v],[c,w,z]]:[[a,r,b],[c,w,z],[h,r,j]]
     for(const [m,opciones] of [['único',[d]],['sin paralelo',[]],['dos candidatos',[d,e]]]){
       const hx=shuffle(base.concat(opciones.map(o=>[comp?v:c,comp?t:r,o])))
       anota(m,hx,'analogia',[a,b,c],respuesta(destinos(hx,c,palabra)))
     }
   }
   if(['B08','B09','B10','P05','P06','P07','P08'].includes(f)){
     const palabra=({B08:[[r]],B09:[[r],[t]],B10:[[r]],P05:[[r],[t],[w]],P06:[[r],[t,true],[w]],P07:[[r]],P08:[[r],[t]]})[f]
     const atajo=['B10','P07','P08'].includes(f)
     function camino(inicio,fin,esquema){
        const ar=[];let s=inicio
        for(const [idx,[rel,inv]] of esquema.entries()){
          const o=idx===esquema.length-1?fin:id()
          ar.push(inv?[o,rel,s]:[s,rel,o]);s=o
        }
        return ar
     }
     let hx=[],pares=[]
     for(let n=0;n<3+rnd(2);n++){
        const [s,o,m]=ids(3)
        pares.push([s,o]);hx.push(...camino(s,o,palabra),[s,k,m],[m,u,id()])
        if(atajo)hx.push([s,y,o])
        if(f==='P05')hx.push([s,r,id()])
     }
     if(atajo&&f!=='P07'){
        pares.push([h,j,false]);hx.push([h,y,j],...camino(h,v,palabra))
     }
     hx=shuffle(hx);pares=shuffle(pares)
     const pr=camino(a,b,palabra)
     const decoy=[[a,k,c],[c,u,z],[d,r,j],[j,t,p]]
     if(f==='P05')decoy.push([a,r,id()])
     for(const [m,trozo] of [['completo',pr],['incompleto',pr.slice(0,-1)]]){
        const otro=shuffle([...trozo,...decoy,...(atajo?[[a,y,e]]:[])])
        const resp=f==='P07'?reserva:respuesta(destinos(otro,a,palabra))
        anota(m,hx,'proyectar',[a],resp,{pares,otro})
     }
   }
   yield* salida
 }
}
