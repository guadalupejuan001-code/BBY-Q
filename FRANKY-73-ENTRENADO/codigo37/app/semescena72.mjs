import {normal59} from './indice59.mjs'
// Interpretación de sucesos y de sus participantes. Un cambio de lugar no
// modifica la perspectiva de quienes no lo presenciaron.
import {grupo,pos,hay,articulo,igual,copula,mental,percepcion,busca,ubicacion,negacion,
 movimiento,intercambio,sinInicio,sujetoObjeto,anterior,ahora} from './semlexico72.mjs'
import {sinDato,expresar} from './semconsulta72.mjs'
import {falta,resultado,ambiguo} from './semrespuesta72.mjs'

const salida=grupo('salio salieron fue marcho ausento abandono')
const regreso=grupo('volvio regresaron regresó regreso entro entraron llegaron llego')
const ausencia=grupo('fuera ausente ausentes lejos')
const quitaActor=grupo('se me lo la le los las no te nunca solo tambien que mientras ya habia sin al ayer despues hoy entonces ahora de en pero ,')
const moverYo=grupo('movi traslade cambie guarde deje coloque puse escondi lleve meti saque pase traje deposite desplace')
const sensor=new Set([...percepcion,...mental])
const rango=grupo('antes originalmente inicialmente primero inicio principio previamente ayer')
const correferencia=grupo('el ella ellos ellas yo tu')
const omiteLugar=new Set([...articulo,...ubicacion,'de','del'])
const meta=grupo('en para al a sobre bajo dentro hacia encima entre junto detras debajo')
function personas(xs,c){
 const nombres=[]
 for(const grupo of xs.join(' ').split(' y ')){
  const candidatos=grupo.split(' ').filter(x=>x&&!quitaActor.has(x))
  if(candidatos.length!==1)continue
  const x=candidatos[0]
  const persona=correferencia.has(x)&&x!=='yo'?c.h.persona:c.nombre(x)
  if(persona)nombres.push(persona)
 }
 return nombres
}
function referente(v,c){
 if(!v.length||v.length===1&&sujetoObjeto.has(v[0]))return c.h.objeto
 const o=c.frase(v)
 return o&&o.length<=80?o:''
}
function titulo(v){return v[0].toUpperCase()+v.slice(1)}
function registrarParticipantes(c){
 const {xs,h,escribir,frase}=c
 const i=pos(xs,intercambio)
 if(i<1||hay(xs,negacion)||hay(xs,grupo('quien si como cuando'))||xs.includes('que')&&!hay(xs,grupo('unico unica')))return false
 const inv=xs[i].startsWith('recib')
 const j=xs.indexOf(inv?'de':'a',i+1)
 if(j<0||j>=xs.length-1||articulo.has(xs[j+1]))return false
 const actor=personas(xs.slice(0,i),c)[0]
 const invertido=!inv&&j===i+1&&articulo.has(xs[j+2])
 const otro=invertido?c.nombre(xs[j+1]):frase(sinInicio(xs.slice(j+1),grupo('parte de')))
 if(!actor)return false
 const objeto=invertido?xs.slice(j+2):xs.slice(i+1,j)
 let o=referente(objeto,c)
 if(['suyo','suya','suyos','suyas'].includes(o)||hay(objeto,grupo('unico unica'))){
  const clase=objeto.findIndex(x=>['unico','unica'].includes(x))
  const actuales=c.filas(actor,'tiene').filter(f=>f.positivo&&(clase<0||igual(f.objeto.split(' ')[0],objeto[clase+1])))
  o=actuales.length===1?actuales[0].objeto:''
 }
 if(!actor||!otro||otro.includes(' ')||!o)return false
 const recibe=inv?actor:otro,da=inv?otro:actor
 const tiempo=c.tiempo+1,fuente='intercambio'
 escribir(o,'titular',recibe,{tiempo,fuente})
 escribir(da,'tiene',o,{positivo:false,tiempo,fuente})
 escribir(recibe,'tiene',o,{tiempo,fuente})
 escribir(o,'entrega',da,{tiempo,fuente})
 h.objeto=o;h.persona=recibe
 return true
}
function titular(c){
 const {xs,h,escribir,frase}=c
 const i=xs.findIndex((x,i)=>x==='nombre'&&xs[i-1]==='a'&&xs[i+1]==='de')
 const j=xs.findIndex(x=>['titular','dueño','dueña','propietario','propietaria'].includes(x))
 let sujeto,objeto
 if(i>0){
  sujeto=frase(xs.slice(i+2))
  const k=pos(xs,new Set([...copula,...movimiento]))
  objeto=k<1?h.objeto:referente(xs.slice(0,k),c)
 }else if(j>0&&['del','de'].includes(xs[j+1])){
  const k=pos(xs,copula)
  if(k<1)return null
  sujeto=frase(xs.slice(0,k));objeto=frase(xs.slice(j+2))
 }else if(xs.includes('pertenece')&&xs.includes('a')){
  objeto=frase(xs.slice(0,xs.indexOf('pertenece')))
  sujeto=frase(xs.slice(xs.indexOf('a')+1))
 }
 if(!sujeto||!objeto||sujeto.split(' ').length>3)return null
 h.persona=sujeto;h.objeto=objeto
 return escribir(objeto,'titular',sujeto,{positivo:!hay(xs,negacion),tiempo:c.tiempo+(i>0?1:0)})
}
function presencias(c){
 const {xs,h,escribir}=c
 let i=pos(xs,salida),presente=false
 if(i<0){i=pos(xs,regreso);presente=true}
 if(i<0&&hay(xs,ausencia)){i=pos(xs,copula);presente=false}
 if(i<1||hay(xs,movimiento)||hay(xs,negacion)||xs[i]==='fue'&&!xs.includes('se'))return null
 const quienes=personas(xs.slice(0,i),c)
 if(!quienes.length)return null
 for(const x of quienes)escribir(x,'presente','escena',{positivo:presente,tiempo:c.tiempo+1})
 h.persona=quienes.length===1?quienes[0]:''
 return resultado('registrado',presente,quienes.join(' y ')+(presente?' en la escena.':' fuera de la escena.'))
}
function observadores(c){
 let {xs}=c
 const coma=xs.indexOf(',')
 if(coma>0&&['al','despues','antes','por'].includes(xs[0])&&hay(xs.slice(coma+1),sensor))xs=xs.slice(coma+1)
 let a=xs,soloMental=false,testigos=[],ausentes=[]
 const mv=pos(xs,movimiento)
 const i=pos(xs,sensor)
 const mientras=xs[0]==='mientras'||xs[0]==='sin'&&xs[1]==='que'
 if(mientras&&mv>=0){
  const j=[i,pos(xs,copula),xs.indexOf('se'),pos(xs,salida)].filter(k=>k>0).sort((a,b)=>a-b)[0]??mv
  const quienes=personas(xs.slice(1,j),c)
  if(hay(xs.slice(0,mv),negacion)||hay(xs.slice(0,mv),ausencia)||hay(xs.slice(0,mv),salida))ausentes=quienes
  else testigos=quienes
  a=xs.slice(mv)
 }else if(xs[0]==='segun'&&xs[1]){
  soloMental=true;testigos=personas([xs[1]],c);a=sinInicio(xs.slice(2),grupo(','))
 }else if(i>0&&(mv<0||i<mv)){
  const inicio=xs.lastIndexOf('que',i-1)+1
  const quienes=personas(xs.slice(inicio,i),c)
  soloMental=mental.has(xs[i])
  if(hay(xs.slice(0,i),negacion))ausentes=quienes
  else testigos=quienes
  a=sinInicio(xs.slice(i+1),grupo('en que como , a'))
  // Un complemento locativo de percepción comparte el objeto directo.
  const d=pos(a,meta)
  if(!soloMental&&testigos.length&&d>0&&!hay(a,copula)&&!hay(a,movimiento)&&!hay(a,negacion)){
   a=[...a.slice(0,d),'estaba',...a.slice(d)]
  }
 }else if(xs[0]==='vi')a=sinInicio(xs.slice(1),grupo('que como'))
 const corte=a.findIndex((x,j)=>j>0&&(x==='mientras'||x==='sin'&&a[j+1]==='que'||x==='y'&&a.slice(j+1).includes('ni')))
 if(corte>=0){
  const cola=a.slice(corte+1)
  const quien=personas(cola.slice(0,Math.max(1,pos(cola,new Set([...sensor,...copula,'ni','se'])))),c)
  if(hay(cola,negacion)||a[corte]==='sin'||hay(cola,ausencia))ausentes.push(...quien)
  else testigos.push(...quien)
  a=a.slice(0,corte)
 }
 return {a,soloMental,testigos,ausentes}
}
function localizacion(c,v){
 const {a,soloMental,testigos,ausentes}=v,{h,escribir,consulta,aristas}=c
 const i=pos(a,movimiento),j=pos(a,copula),k=i>=0?i:j
 if(k<0||soloMental&&!testigos.length)return null
 const m=i>=0
 if(!m&&!ubicacion.has(a[j+1])&&!ahora.has(a[j+1]))return null
 const proposito=m?a.indexOf('para',k+1):-1
 const d=proposito>=0&&hay(a.slice(proposito+1),movimiento)?proposito:pos(a,meta,k+1)
 if(d<0&&m&&!soloMental&&!hay(a,negacion)&&['saco','saque','retiro','retire','llevo','movio','retiraron','sacaron'].includes(a[i])){
  const desde=a.findIndex((x,n)=>n>i&&['de','del'].includes(x))
  const o=referente(a.slice(i+1,desde<0?undefined:desde),c)
  const previo=o&&consulta(o,'en')
  if(previo?.estado==='conocido'&&(desde<0||igual(previo.valor,c.frase(a.slice(desde+1))))){
   return escribir(o,'en',previo.valor,{positivo:false,tiempo:c.tiempo+1,fuente:'salida'})
  }
 }
 if(d<0||!m&&a[d]==='a')return null
 const hasta=a[d]==='para'?pos(a,meta,d+1):d
 if(hasta<0)return null
 const desde=m?a.findIndex((x,n)=>n>i&&n<d&&['del','de'].includes(x)):-1
 const quitar=new Set([...ahora,...anterior,'no','todavia','ya','aun',','])
 let grupoObjeto=m?a.slice(i+1,desde>i?desde:d):a.slice(0,j)
 if(!grupoObjeto.length&&i>2&&['lo','la','los','las'].includes(a[i-1])&&articulo.has(a[0]))grupoObjeto=a.slice(0,i-1)
 const objeto=referente(grupoObjeto.filter(x=>!quitar.has(x)&&x!=='se'),c)
 const corte=a.findIndex((x,n)=>n>hasta+1&&(['antes','despues','mientras',','].includes(x)||x==='a'&&a[n+1]?.endsWith('as')))
 const lugar=sinInicio(a.slice(hasta+1,corte<0?undefined:corte),omiteLugar)
 const destino=c.frase(lugar)
 const enlace=a.slice(hasta,(corte<0?a.length:corte)-lugar.length)
 if(enlace[0]==='al')enlace.splice(0,1,'en','el')
 else if(['a','hacia'].includes(enlace[0]))enlace[0]='en'
 const preposicion=enlace.join(' ')
 if(preposicion.length>32)return null
 const origen=desde>i?c.frase(sinInicio(a.slice(desde+1,d),omiteLugar)):''
 if(!objeto||!destino||destino.split(' ').length>6||destino.length>100||objeto.includes(' y '))return null
 const positivo=!hay(a.slice(0,k+1),negacion)
 if(m&&!positivo)return falta('¿Dónde quedó '+objeto+' si no se produjo ese traslado?')
 const tiempo=c.tiempo+(m?1:0)
 const quienes=m&&!moverYo.has(a[i])?personas(a.slice(0,i),c):[]
 if(!soloMental){
  for(const f of aristas('',tiempo,'presente'))if(f.positivo)quienes.push(f.sujeto)
 }
 const vistos=[...new Set([...testigos,...quienes])].filter(x=>!ausentes.some(y=>igual(x,y)))
 const hechos=[]
 const anotar=(p,valor,t,fuente,positivo=true)=>{
  const dato=escribir(objeto,'en',valor,{tiempo:t,perspectiva:p,fuente,positivo,preposicion:t===tiempo?preposicion:'en'})
  hechos.push(dato)
 }
 if(origen&&!soloMental){
  const t=tiempo-1
  if(!consulta(objeto,'en',null,{tiempo:t}).valor)anotar('',origen,t,'origen del traslado')
  for(const p of ausentes){
   if(consulta(objeto,'en',null,{tiempo:t,perspectiva:p}).estado==='desconocido'){
    anotar(p,origen,t,'supuesto de conocimiento inicial')
   }
  }
 }
 if(!soloMental)anotar('',destino,tiempo,m?'traslado':'relato',positivo)
 for(const p of vistos)anotar(p,destino,tiempo,soloMental?'creencia':'observación',positivo)
 if(!hechos.length)return null
 h.objeto=objeto;h.sujeto=objeto
 if(testigos.length+ausentes.length===1)h.persona=[...testigos,...ausentes][0]
 else if(vistos.length===1)h.persona=vistos[0]
 else if(vistos.length>1)h.persona=''
 const discrepancia=hechos.find(x=>x.estado==='contradiccion')
 if(discrepancia)return discrepancia
 const informe=soloMental?'Según '+vistos.join(' y ')+', ':''
 return resultado(c.corregir?'corregido':'registrado',destino,informe+objeto+(positivo?' en ':' fuera de ')+destino+'.',
  hechos.flatMap(d=>d.evidencia))
}
export function registrarEscena(c){
 if(registrarParticipantes(c))return {ceder:true}
 const inicio=titular(c)??presencias(c)
 if(inicio)return inicio
 const v=observadores(c)
 c.vista=v
 return localizacion(c,v)
}
function quienCree(c,i){
 const {xs,nombre,h}=c
 if(xs[i]==='segun')return nombre(xs[i+1]??'')
 const inter=xs.indexOf('donde')
 const x=i>0&&i<inter?xs[i-1]:xs[i+1]
 if(correferencia.has(x)||!x||x==='que'||articulo.has(x))return h.persona
 return nombre(x)
}
function ultimas(c,o,r,p,antes){
 const {consulta,hechos}=c
 let tiempo=null
 if(antes){
  const ts=[...new Set(hechos.filter(f=>igual(f.sujeto,o)&&f.relacion===r&&igual(f.perspectiva,p)).map(f=>f.tiempo))].sort((x,y)=>y-x)
  if(!ts.length||ts.length===1&&ts[0]>=0)return falta('¿Cuál era la situación anterior de '+o+'?')
  tiempo=ts[1]??ts[0]
 }
 return consulta(o,r,null,{perspectiva:p,tiempo})
}
function preguntarLugar(c){
 const {xs,h,hechos}=c
 const d=xs.indexOf('donde'),buscar=pos(xs,busca)
 if(d<0)return null
 const m=pos(xs,new Set([...sensor,...busca,'segun']))
 const p=m>=0?quienCree(c,m):''
 const j=pos(xs,copula,d+1),mv=pos(xs,movimiento,d+1)
 let k=j>=0?j+1:mv>=0?mv+1:buscar>=0?buscar+2:d+1
 if(mv>=0&&xs[k]&&!articulo.has(xs[k])&&articulo.has(xs[k+1]))k++
 const fin=xs.indexOf('segun',k)
 const omitir=new Set([...ahora,...rango,'realmente','verdad','realidad','se','al','ultima','vez',','])
 const o=referente(xs.slice(k,fin<0?undefined:fin).filter((x,n)=>!((x==='de'||x==='en')&&['verdad','realidad'].includes(xs[k+n+1]))).filter(x=>!omitir.has(x)),c)
 if(!o||m!==-1&&!p)return falta(!o?'¿De qué objeto se trata?':'¿De qué observador se trata?')
 if(!hechos.some(f=>f.relacion==='en'&&igual(f.sujeto,o))&&m<0&&!h.objeto)return null
 const antes=hay(xs,anterior)&&!xs.includes('buscar')
 const r=ultimas(c,o,'en',p,antes)
 const pendiente=c.pendientes?.get(normal59(o))
 if(!p&&!antes&&pendiente!==undefined&&pendiente>=(r.evidencia.at(-1)?.id||0)){
  return resultado('ambiguo',null,'¿Se movió '+o+'? ¿A qué lugar?',r.evidencia,0,'¿Dónde quedó '+o+'?')
 }
 if(p&&!antes){
  const duda=c.filas(o,'percepcion incierta',p).at(-1)
  if(duda&&duda.id>(r.evidencia.at(-1)?.id||0))return sinDato(c,[...r.evidencia,duda],'ambiguo')
 }
 if(r.estado!=='conocido')return expresar(c,r)
 const supuesto=r.evidencia.some(f=>f.fuente.startsWith('supuesto'))
 const enlace=r.evidencia[0].preposicion||'en'
 if(!supuesto&&(p||mv>=0))return expresar(c,r,enlace.replace(/^dentro de /,'en ')+' '+r.valor)
 const verbo=xs.includes('estan')?'están':xs.includes('estaba')?'estaba':xs.includes('estaban')?'estaban':'está'
 const det=xs.slice(k).find(x=>['el','la','los','las'].includes(x))
 const sujeto=det?det+' '+o:o
 const texto=(p?'Según la información de '+p+', ':'')+sujeto+' '+verbo+' '+enlace+' '+r.valor+'.'+(supuesto?' Supongo que conocía el lugar inicial. ¿Lo había visto allí?':'')
 return resultado('conocido',r.valor,titulo(texto),r.evidencia,supuesto?.45:r.confianza)
}
function preguntarPropiedad(c){
 const {xs,frase,aristas,h}=c
 const i=xs.indexOf('quien')
 if(i<0)return null
 if(i>0&&xs[i-1]==='de'&&copula.has(xs[i+1])){
  const o=referente(xs.slice(i+2),c)
  if(!o||!c.hechos.length)return null
  const r=ultimas(c,o,'titular','',hay(xs,anterior))
  return expresar(c,r,r.valor==='yo'?'te pertenece':r.valor)
 }
 const j=pos(xs,grupo('nombre titular dueño dueña propietario propietaria tiene tenia conserva posee pertenece recibio entrego dio envio regalo'))
 if(j<0||j>i+3||j>i&&['en','ese','este'].includes(xs[j-1]))return null
 const entrega=intercambio.has(xs[j])&&xs[j]!=='recibio'
 let v=j<i?xs.slice(i+1):xs.slice(j+1)
 v=sinInicio(v,new Set([...copula,'del','de','a','le','ahora','antes']))
 const o=referente(v,c)
 if(!o)return falta('¿De qué objeto buscas al titular?')
 if(['tiene','tenia','conserva','posee'].includes(xs[j])){
  let tiempo=Infinity
  if(hay(xs,anterior)){
   const ts=new Set(c.hechos.filter(f=>!f.perspectiva&&f.relacion==='tiene'&&igual(f.objeto,o)).map(f=>f.tiempo))
   if(ts.size>=2)tiempo=[...ts].sort((a,b)=>b-a)[1]
   else if(ts.size)return sinDato(c)
  }
  const a=aristas('',tiempo,'tiene').filter(f=>f.positivo&&igual(f.objeto,o))
  const dudosa=c.filas(o,'transferencia incierta').at(-1)
  if(dudosa&&a.every(f=>f.id<dudosa.id))return sinDato(c,[...a,dudosa],'ambiguo')
  if(a.length===1){
   const sujeto=a[0].sujeto.toLowerCase()
   return expresar(c,resultado('conocido',sujeto,'',a,.85),sujeto==='yo'?'tú':sujeto)
  }
  if(a.length>1)return ambiguo(a,'¿A qué poseedor te refieres?')
 }
 const r=ultimas(c,o,entrega?'entrega':'titular','',hay(xs,anterior))
 if(r.estado==='conocido')return resultado('conocido',r.valor,titulo(r.valor)+'.',r.evidencia,r.confianza)
 if(r.estado!=='desconocido'||entrega)return r
 if(['pertenece','dueño','dueña','titular','propietaria','propietario'].includes(xs[j])&&c.hechos.length)return sinDato(c)
 const poseedores=aristas('',Infinity,'tiene').filter(f=>f.positivo&&igual(f.objeto,o))
 if(poseedores.length>1)return ambiguo(poseedores,'¿A qué poseedor te refieres?')
 if(poseedores.length)return resultado('conocido',poseedores[0].sujeto.toLowerCase(),titulo(poseedores[0].sujeto)+'.',poseedores,.85)
 if(!h.objeto&&xs[j]==='tiene'&&!xs.includes('nombre'))return null
 return sinDato(c)
}
export function preguntarEscena(c){
 return preguntarLugar(c)??preguntarPropiedad(c)
}
