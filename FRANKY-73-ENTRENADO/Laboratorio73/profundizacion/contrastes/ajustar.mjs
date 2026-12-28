// Regresión logística que decide si la alternativa elegida se justifica.
// El vocabulario y las construcciones de control cambian entre particiones.
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {candidatosContraste73 as preparar,puntuarContraste73 as nota,contrastes73} from '../../../codigo37/app/contrastes73.mjs'
const raiz=new URL('../../../',import.meta.url)
const guardar=(f,d)=>writeFileSync(new URL(f,raiz),JSON.stringify(d,null,1)+'\n')
function* casos(seed,n,validacion){
 const r=k=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>13)%k
 const abc=validacion?'tgnkp':'sbvrlm'
 const sil=()=>abc[r(abc.length)]+'iaoue'[r(5)]
 const voz=()=>sil()+sil()+sil()
 const may=s=>s[0].toUpperCase()+s.slice(1)
 for(let i=0;i<n;i++){
  let [a,b,c,d,e]=Array.from({length:5},voz)
  if(new Set([a,b,c,d,e]).size!==5){i--;continue}
  if(r(2)){a=may(a);b=may(b)}
  if(r(2)){c=may(c);d=may(d)}
  const j=r(2),k=(i>>1)%20,op=r(8),x=[a,b][j],y=[c,d][j],otro=[b,a][j]
  let s,q,pista,valor=y
  switch(k){
   case 0:
    s=validacion?'En la fiesta, a cada '+a+' le dan '+c+' y a cada '+b+' le dan '+d:'Cada '+a+' recibe '+c+' y cada '+b+' recibe '+d
    q=validacion?'¿Qué me entregan?':'¿Qué voy a recibir?';pista='Tengo '+x;break
   case 1:
    s=validacion?'Se oye «'+c+'» cuando llega '+a+' y «'+d+'» cuando llega '+b:'Suena «'+c+'» con '+a+' y «'+d+'» con '+b
    q=validacion?'¿Qué se oirá?':'¿Qué suena?';pista='Ya llegó '+x;break
   case 2:
    s=validacion?a+' vigila '+c+' y '+b+' vigila '+d:a+' cuida '+c+' y '+b+' cuida '+d
    q='¿Quién '+(validacion?'vigila ':'cuida ')+y+'?';pista='Han pasado dos horas';valor=x;break
   case 3:
    s=validacion?'En la caja '+a+' hay '+c+' y en la caja '+b+', '+d:'En el vaso '+a+' puse '+c+' y en el '+b+', '+d
    q=validacion?'¿Qué hay en la que llevo?':'¿Qué contiene el que escogí?';pista='Elegí '+x;break
   case 4:
    s=validacion?'El camino '+a+' termina en '+c+'. El camino '+b+' termina en '+d:'El barco '+a+' va a '+c+'. El barco '+b+' va a '+d
    q=validacion?'¿Dónde termina mi camino?':'¿A dónde voy?';pista='Voy por '+x;break
   case 5:
    s=validacion?'Entró '+a+' cantando y mi vecina encontró '+c:'Llega '+a+' temprano y mi hermana se lleva '+c
    q='¿Qué '+(validacion?'encontró ':'se lleva ')+a+'?';pista='Hoy tengo prisa';valor=null;break
   case 6:
    s=validacion?'En '+a+' vi a '+b+' y compramos '+c+' en '+d:'De '+a+' salimos con '+b+' y nos fuimos a '+c+' por '+d
    q='¿Qué ropa lleva '+a+'?';pista='Mañana también';valor=null;break
   case 7:
    s=validacion?'El '+a+' cuesta '+c+' y el '+b+' cuesta '+d:'El '+a+' vale '+c+' y el '+b+' vale '+d
    q=validacion?'¿Cuándo llegaron los de '+x+'?':'¿De qué color es '+x+'?';pista='Los vi ayer';valor=null;break
   case 8:
    s=validacion?'Cuando sale '+a+' aparece '+c+' y cuando sale '+b+' aparece '+d:'Si entra '+a+' sale '+c+' y si entra '+b+' sale '+d
    q=validacion?'¿Qué aparece?':'¿Qué sale?';pista='Veo '+x
    break
   case 9:
    s=validacion?'Cada '+a+' recoge '+c+' y cada '+b+' recoge '+d:'El '+a+' produce '+c+' y el '+b+' produce '+d
    q=validacion?'¿Qué recoge '+x+'?':'¿Qué produce '+x+'?';pista='Hoy salió el sol';break
   case 10:
    s=validacion?'A '+a+' le tocó '+c+' y a '+b+', '+d:'Eligieron a '+a+' para '+c+' y a '+b+' para '+d
    pista=validacion?'Me tocó '+y:'Me ofrecieron '+y;q=validacion?'¿Con quién voy?':'¿Cómo se llama la persona que eligieron?';valor=x;break
   case 11:
    s=validacion?'El '+a+' es de '+c+' y el '+b+' es de '+d:'Aparté '+a+' en '+c+' y '+b+' en '+d
    pista='Después hubo una pausa';q=validacion?'¿De qué es '+x+'?':'¿Dónde quedó '+x+'?';break
   case 12:
    s=validacion?'En la garita '+a+' entró con '+c+' y '+b+' con '+d:a+' lleva '+c+' y '+b+' lleva '+d
    pista='Me interesa '+x;q=validacion?'¿Qué traía?':'¿Qué tiene?';break
   case 13:
    s=validacion?'El festival de '+a+' cerró pronto y abrieron un cine en '+b:'La torre de '+a+' cayó tarde y perdimos el vuelo a '+b
    pista='Hoy es lunes';q='¿Cómo se llama la capital de '+a+'?';valor=null;break
   case 14:
    s=validacion?'El antiguo '+a+' sale de '+c+' y llega a '+d:'En '+a+' los juegos atrajeron a '+b+' y la música gustó a '+d
    pista='Ya ha pasado una semana';q='¿Quién organizó todo en '+a+'?';valor=null;break
   case 15:
    s=validacion?a+' escogió el '+c+' y '+b+' el '+d:a+' reservó el '+c+' y '+b+' el '+d
    pista='Finalmente vi a '+x;q=validacion?'¿Qué escogió?':'¿Qué reservó?';break
   case 16:
    s=validacion?'Dejé el '+a+' con el '+c+' y la '+b+' con un '+d:'Puse el '+a+' en un '+c+' y la '+b+' en la '+d
    q=validacion?'¿Con cuál está lo mío?':'¿En cuál está el mío?';pista='Elegí '+x;break
   case 17:
    s=validacion?'En la llanura '+a+' sabe abrir '+c+' y '+b+' sabe abrir '+d:'Según las normas, '+a+' maneja '+c+' y '+b+' maneja '+d
    q=validacion?'¿Quién puede entrar?':'¿Quién sirve para ayudar?';pista=validacion?'Hay que abrir '+y:'Necesito ayuda con '+y;valor=x;break
   case 18:
    s=validacion?'Una '+a+' tiene el color '+c+' y el '+b+' queda de color '+d:'Una '+a+' se vuelve '+c+' y el '+b+' cambia a '+d
    q=validacion?'¿Qué aspecto tiene?':'¿En qué se convierte?';pista='Solo tengo '+x;break
   case 19:
    s=validacion?'La '+a+' busca una '+c+' y encontraron una '+d:'La '+a+' deja una '+c+' y se va a una '+b
    q='¿Quién viaja con '+a+'?';pista='Otra vez';valor=null;break
  }
  const hs=[...s.split('. ')]
  if(k!==2&&k!==10&&k!==17&&op===1)hs.push('Primero había '+otro)
  if(op!==3||k!==2)hs.push(pista)
  if(op===2||op===5){
   hs.push(validacion?'Invirtieron la relación':'Se intercambiaron los destinos')
   if(valor)valor=k===2||k===10||k===17?otro:[d,c][j]
  }else if(op===4){
   hs.push(validacion?'Nadie conoce el nuevo resultado':'Se perdió el registro')
   valor=null
  }else if(op===6)hs.push('Antes de salir anoté '+e)
  if(k===2&&op===7)hs.pop()
  if(op===3||op===5)hs.push(validacion?'Dejé pasar unas jornadas':'Después volvimos a casa')
  if(op===3)hs.push('Era tarde', 'Me hicieron esperar')
  yield {q,fs:hs.map((s,i)=>({s,i:i+1,j:1})),valor,k}
 }
}
const muestras=[],h=createHash('sha256')
for(const x of casos(170832,24000,false)){
 h.update(JSON.stringify(x))
 for(const a of preparar(x.q,x.fs))muestras.push([a,+(a.valor===x.valor)])
}
const pesos=muestras[0][0].rasgos.map(()=>0)
for(let ep=0;ep<24;ep++){
 const tasa=.07/(ep+1)
 for(const [a,y] of muestras){
  const grad=y-1/(1+Math.exp(-nota(a,pesos)))
  for(let i=0;i<pesos.length;i++)pesos[i]+=tasa*(grad*a.rasgos[i]-.001*pesos[i])
 }
}
const m={pesos:pesos.map(v=>+v.toFixed(6)),corte:0,firme:1,margen:1}
guardar('codigo37/app/datos/contrastes73.json',m)
const resultado={ajuste:24000,propuestas:muestras.length,huella:h.digest('hex'),control:0,aciertos:0,incorrectos:0,omisiones:0,rechazos:0,porGrupo:{}}
const hm=createHash('sha256')
for(const x of casos(331598,6000,true)){
 const r=contrastes73(x.q,x.fs,m),p=r?.valor??null
 const k=p===x.valor?p?'aciertos':'rechazos':p?'incorrectos':'omisiones'
 resultado.control++
 resultado[k]++
 const grupo=resultado.porGrupo[x.k]??={}
 grupo[k]=(grupo[k]??0)+1
 hm.update(JSON.stringify([x,p]))
}
resultado.huellaControl=hm.digest('hex')
guardar('Pruebas73/profundizacion/contrastes/desarrollo.json',resultado)
console.log(resultado)
