// Alcance: contratos históricos. No atribuye dominio general a un nombre público.
import {readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {isDeepStrictEqual as igual} from 'node:util'
import {agruparNucleos} from './habilidadesNucleos.mjs'
import {probarPerfil} from './habilidadesPerfil.mjs'

if(![4,5].includes(process.argv.length)) throw Error("Uso: node habilidades.mjs raíz_de_la_edición directorio_nuevo [raíz_que_crea_el_perfil]")
const raiz=resolve(process.argv[2]), salida=resolve(process.argv[3])
const app=join(raiz,'codigo37','app')
const origen=join(resolve(process.argv[4]??raiz),'codigo37','app')
const cargar=f=>import(pathToFileURL(join(app,f+'.mjs')).href)
const {cards,codes,resolveId,run,info}=await cargar('genesis13')
const {chain,layout}=await cargar('combinacion13')
const {deducir}=await cargar('deduccion14')
const {specialty}=await cargar('especialidades13')
const {listado60,rutas60}=await cargar('rutas60')
const leer=f=>readFileSync(join(raiz,'codigo37','pruebas',f))
const referencia=JSON.parse(leer('referencia.json'))
const contraste=JSON.parse(gunzipSync(leer('contraste14.json.gz')))
const huella=x=>createHash('sha256').update(x).digest('hex')
const lista=listado60()
const habilidades=lista.filter(x=>x.tipo==='habilidad')
const especialidades=lista.filter(x=>x.tipo==='especialidad')
const numerar=(a,f)=>new Set(a.map(f)).size
const por=(a,f)=>{
  const r=new Map()
  for(const v of a){
    const k=f(v)
    if(!r.has(k))r.set(k,[])
    r.get(k).push(v)
  }
  return r
}
const destinos=por(habilidades,t=>t.registro)
const descriptor=t=>huella(JSON.stringify([cards[t.registro].rep,cards[t.registro].run]))
const programas=por(habilidades,descriptor)
// La referencia en JSON no puede distinguir el cero con signo.
function canon(x) {
  if(typeof x==='number') {
    if(!Number.isFinite(x))throw Error('Número no finito')
    return x===0 ? 0 : x
  }
  if(Array.isArray(x))return x.map(canon)
  if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])]))
  if(['string','boolean'].includes(typeof x)||x===null)return x
  throw Error('Resultado fuera de JSON')
}
const clave=x=>JSON.stringify(canon(x))
function verificar(id,x,[estado,esperado]) {
  try {
    const r=run(id,structuredClone(x))
    if(r.status!==estado)return false
    const v=estado==='answer'?r.value:r.missing??[]
    return igual(canon(v),canon(esperado))
  } catch {return false}
}
const vectores=(k)=>referencia[k].map(([x,[s,y]],i)=>({x,s,y,i}))
const elegibles=(k)=>vectores(k).filter(t=>t.s==='answer' && clave(t.x)!==clave(cards[k].example))
mkdirSync(salida)
function guardar(nombre,datos){
  writeFileSync(join(salida,'habilidades-'+nombre+'.json'),JSON.stringify(datos,null,2)+'\n',{flag:'wx'})
}

// Las consultas /usa se envían al chat completo por una tubería sin interacción ni red.
function conversar(home,consultas,programa=app){
  const datos=consultas.map(p=>'/banco\n'+(typeof p==='string'?p:'/usa '+p.id+' '+JSON.stringify(p.x))).join('\n')+'\n/banco\n/salir\n'
  const proc=spawnSync(process.execPath,[join(programa,'reverse.mjs'),'--chat'],{
    cwd:home,env:{HOME:home,PATH:process.env.PATH,LANG:'C.UTF-8',TMPDIR:home},
    encoding:'utf8',input:datos,maxBuffer:16*1024*1024,timeout:180000
  })
  if(proc.status!==0)throw Error('Fallo de chat '+(proc.error?.message??proc.stderr))
  const r=proc.stdout.split(info()+'\n').slice(1,-1)
  if(r.length!==consultas.length)throw Error('Cantidad incorrecta de turnos en el canal /banco')
  return r.map(x=>x.trimEnd())
}
// Hay dos interfaces. Taller13 usa el registro y criterio26 el código público.
// Ambas convierten '_' en espacios. Se comprueba por separado la pérdida de literalidad.
function correcto(c,turno,literal=false){
  const [encabezado]=turno.split('\n')
  if(![c.registro,c.id].some(k=>encabezado===k+' · '+cards[c.registro].name))return false
  const partes=turno.split('\nResultado · ')
  if(partes.length!==2)return false
  const valor=partes[1].replace(/\nPrueba \/cambia campo=valor o \/limite campo\.$/u,'')
  if(typeof c.y==='string')return valor===c.y||(!literal&&valor===c.y.replaceAll('_',' '))
  try { return igual(canon(JSON.parse(valor)),canon(c.y)) } catch {return false}
}
function perfil(home){
  const p=join(home,'REVERSE','memoria','aprendizaje.json')
  return existsSync(p)?huella(readFileSync(p)):null
}
const secuencia=[0,1].map(n=>habilidades.map(({id,registro})=>{
  const elems=elegibles(registro)
  const t= n===0 ? elems[0] : elems.find(v=>clave(v.x)!==clave(elems[0].x))??elems[0]
  if(!t)throw Error('Falta control de chat para '+id)
  return {id,registro,...t}
}))
const hogares=[0,1].map(()=>mkdtempSync(join(salida,'temporal-')))
let antes,despues,control,estado
try {
  antes=conversar(hogares[0],secuencia[0],origen)
  const a=perfil(hogares[0])
  despues=conversar(hogares[0],secuencia[1])
  control=conversar(hogares[1],secuencia[1])
  estado={trasUso:a,trasReabrir:perfil(hogares[0]),trasControl:perfil(hogares[1])}
} finally {
  for(const home of hogares) rmSync(home,{recursive:true,force:true})
}

// Para que la composición cuente, dos resultados de la primera ficha deben
// provocar dos resultados finales distintos según un oráculo de la segunda.
// Los controles conservan el contrato de transporte, sin hacer fallar el intérprete.
function consumidores(z,ref) {
  const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e6
  if(natural(z))return [
    ['IR-146 '+ref+' divisor',{divisor:7},[Math.floor(z/7),z%7]],
    ...(z<=32?[['I-07 '+ref+' delta cero cero',{delta:3,cero:0},z+3]]:[])
  ]
  if(Number.isInteger(z)&&Math.abs(z)<=32)return [['I-07 '+ref+' delta cero cero',{delta:3,cero:0},z+3]]
  if(typeof z==='string'&&z.trim()&&[...z].length<=96)return [
    ['IR-041 '+ref,{},[[...z].length,Buffer.byteLength(z)]],
    ['III-15 '+ref+' origen claro claro',{origen:z,claro:true},'acuerdo']
  ]
  if(!Array.isArray(z)||!z.length||z.length>64)return []
  if(z.every(natural))return [
    ['IR-213 '+ref,{},z.reduce((a,b)=>a+b,0)],
    ['IR-389 '+ref,{},[Math.min(...z),Math.max(...z),Math.floor(z.reduce((a,b)=>a+b,0)/z.length)]]
  ]
  if(z.every(p=>Array.isArray(p)&&p.length===2&&p.every(natural)))return [
    ['IR-262 '+ref,{},[...z].sort(([a,b],[c,d])=>a-c||b-d).map(p=>p[1])]
  ]
  return []
}
function combinar(id,k) {
  const form=layout(cards[k])
  const vars=form.args.map((_,i)=>'a'+i)
  const inicial=id+' '+vars.join(' ')
  const opciones=new Map()
  for(const {i,x,y} of elegibles(k)){
    const args=form.shape==='raw'?[x]:form.shape==='obj'?form.args.map(a=>x[a]):x
    const campos=Object.fromEntries(vars.map((v,j)=>[v,args[j]]))
    const candidatos=[['@1',y],...(form.names??[]).filter(n=>Object.hasOwn(y,n)).map(n=>['@1.'+n,y[n]])]
    for(const [selector,z] of candidatos)for(let [fin,extras,w] of consumidores(z,selector)){
      if(codes[fin.split(' ')[0]]===k)continue
      const spec=inicial+' | '+fin
      const u=opciones.get(spec)
      if(u&&fin.startsWith('III-15 ')){
        extras=u.extras
        const normal=v=>v.normalize('NFC').toLowerCase().replaceAll('ß','ss').trim().replace(/\s+/gu,' ')
        w=normal(z)===normal(extras.origen)?'acuerdo':'discrepancia'
      }
      const datos={...campos,...extras}
      const fila={i,datos,extras,y,z,w,selector,fin}
      if(!u){opciones.set(spec,fila);continue}
      if(igual(u.w,w)||igual(u.y,y))continue
      // Se selecciona por tipos y respuestas de referencia antes de ejecutar la cadena.
      const registro={spec,indices:[u.i,i],extras,oraculos:[u.w,w]}
      try{
        const verificarFila=(p,otra)=>{
          const r=chain(spec,p.datos)
          const sinOrigen=chain('paso sustituto | '+fin.replace(selector,'@1'),{sustituto:otra.z,...p.extras})
          const sinFin=chain(inicial+' | paso '+selector,Object.fromEntries(vars.map(v=>[v,p.datos[v]])))
          return r.status==='answer' && igual(canon(r.value),canon(p.w)) && r.steps?.length===2 &&
            r.steps[0].key===k && r.steps[1].key===codes[fin.split(' ')[0]] &&
            igual(canon(r.steps[0].value),canon(p.y)) &&
            sinOrigen.status==='answer' && igual(canon(sinOrigen.value),canon(otra.w)) &&
            sinFin.status==='answer' && !igual(canon(sinFin.value),canon(p.w))
        }
        return {...registro,superada:verificarFila(u,fila)&&verificarFila(fila,u)}
      }catch(e){return {...registro,superada:false,error:e.message}}
    }
  }
  return null
}

// Especialidades heredadas. Se contrastan intervenciones de una sola salida
// sin alterar los otros datos ni escribir en la matriz de modelos.
const enlaces=new Map(),especiales=[]
for(const {id,registro:k,disponible} of especialidades){
  if(!disponible){especiales.push({id,registro:k,disponible});continue}
  const casos=vectores(k),fallos=casos.filter(t=>!verificar(id,t.x,[t.s,t.y])).map(t=>t.i)
  const ps=cards[k].run.steps.map(s=>Array.isArray(s)?s[1]:codes[s.id])
  const ensayos=ps.map(p=>({registro:p,ids:(destinos.get(p)||[]).map(t=>t.id),llamadas:0,sinPaso:0,cambio:null}))
  for(const {i,x,s,y} of casos){
    if(s!=='answer'||fallos.includes(i))continue
    const r=run(id,structuredClone(x))
    for(const t of ensayos) {
      const paso=r.steps?.find(v=>v.key===t.registro)
      if(!paso)continue
      t.llamadas++
      const sin=specialty(cards[k],structuredClone(x),cards,(p,a)=>p===t.registro?{status:'abstain'}:run(p,a))
      if(sin.status!=='answer')t.sinPaso++
      if(t.cambio)continue
      for(const v of vectores(t.registro)){
        if(v.s!=='answer'||igual(v.y,paso.value)||!verificar(t.registro,v.x,[v.s,v.y]))continue
        try{
          const con=specialty(cards[k],structuredClone(x),cards,(p,a)=>p===t.registro?{status:'answer',value:v.y}:run(p,a))
          if(con.status==='answer'&&!igual(y,con.value)){
            t.cambio={i,alternativa:v.i,anterior:y,nuevo:con.value}
            break
          }
        }catch{}
      }
    }
  }
  for(const e of ensayos)enlaces.set(e.registro,{especialidad:id,...e})
  especiales.push({id,registro:k,disponible,casos:casos.length,fallos,pasos:ensayos})
}

const nucleos=agruparNucleos({habilidades,cards,huella,clave,elegibles,verificar})
guardar('nucleos',nucleos.duplicados)
const perfilPersonal=probarPerfil({habilidades,cards,run,deducir,elegibles,conversar,origen,salida})
guardar('perfil',perfilPersonal.personal)
const filas=[],incidencias=[]
for(const [j,{id,titulo,registro:k}] of habilidades.entries()){
  const c=cards[k]
  const casos=vectores(k),otros=elegibles(k)
  const fallos=casos.filter(t=>!verificar(id,t.x,[t.s,t.y])).map(v=>v.i)
  const refIR=(contraste[id]||[]).filter(t=>t[0]!=='ajuste')
  const fallosIR=refIR.flatMap(([,x,y],i)=>verificar(id,x,['answer',y])?[]:[i])
  const acceso=rutas60('¿Qué hace la habilidad '+id+'?')
  const tituloR=rutas60('¿Qué hace la habilidad de '+titulo+'?')
  const ab=secuencia.map(turnos=>turnos[j])
  const chat={primera:ab[0].i,segunda:ab[1].i,distintas:clave(ab[0].x)!==clave(ab[1].x),
    aciertaAntes:correcto(ab[0],antes[j]),aciertaDespues:correcto(ab[1],despues[j]),
    aciertaLimpio:correcto(ab[1],control[j]),mismaRespuesta:despues[j]===control[j],
    literal:correcto(ab[0],antes[j],true)&&correcto(ab[1],despues[j],true)&&correcto(ab[1],control[j],true)}
  const enlace=enlaces.get(k)
  const cadena=combinar(id,k)
  const v={id,titulo,registro:k,rep:c.rep,descriptor:descriptor({registro:k}),
    nucleo:nucleos.porId.get(id)??null,
    otrosIds:destinos.get(k).filter(t=>t.id!==id).map(t=>t.id),
    existe:resolveId(id)===k&&!!c.run,
    recuperaId:acceso?.estado?.id===id,
    recuperaTitulo:tituloR?.estado?.id===id?'directo':
      tituloR?.estado?.opciones?.includes(id)?'eleccion':'sin ruta',
    casos:casos.length,fallos,entradasDistintas:numerar(casos,r=>clave(r.x)),
    fueraDelEjemplo:numerar(otros,r=>clave(r.x)),salidasDistintas:numerar(otros,r=>clave(r.y)),
    referencias14:refIR.length,fallos14:fallosIR,
    paridad:otros.length>0&&!fallos.length&&!fallosIR.length,
    chat,
    reto:perfilPersonal.resultados.get(id)??null,validaLeyes:perfilPersonal.idsIR.has(id),
    aprendizajePorUso:chat.distintas&&!chat.aciertaLimpio&&chat.aciertaDespues&&!chat.mismaRespuesta&&
      estado.trasUso!==null?'candidato':'no_demostrado',
    especialidad:enlace?.especialidad??null,intervencion:enlace?!!enlace.cambio:null,
    cadena
  }
  filas.push(v)
  if(!v.paridad||!v.recuperaId||!(chat.aciertaAntes&&chat.aciertaDespues&&chat.aciertaLimpio&&chat.mismaRespuesta)){
    incidencias.push({id,fallos,fallosIR,antes:antes[j],despues:despues[j],control:control[j]})
  }
}
const unicas=[...por(filas,t=>t.registro).values()].map(g=>g[0])
const pasos=especiales.flatMap(v=>v.pasos||[])
const contar=(a,f)=>a.filter(f).length
function resumir(a){
  const n=f=>contar(a,f)
  const suma=k=>a.reduce((s,v)=>s+v[k],0)
  return {
    filas:a.length,existen:n(t=>t.existe),rutaPorId:n(t=>t.recuperaId),rutaPorTitulo:n(t=>t.recuperaTitulo==='directo'),
    tituloConEleccion:n(t=>t.recuperaTitulo==='eleccion'),
    vectores:suma('casos'),referencias14:suma('referencias14'),paridad:n(t=>t.paridad),
    dosOmasSalidasFueraDelEjemplo:n(t=>t.salidasDistintas>=2),
    chatCompleto:n(({chat:c})=>c.aciertaAntes&&c.aciertaDespues&&c.aciertaLimpio),
    chatLiteral:n(({chat:c})=>c.literal),
    entradaDistintaAlReabrir:n(t=>t.chat.distintas),mismaRespuestaQueLimpio:n(t=>t.chat.mismaRespuesta),
    candidatosAprendizaje:n(t=>t.aprendizajePorUso==='candidato'),
    retos:n(t=>!!t.reto),retosRetenidos:n(t=>t.reto?.guardado),
    retosExactos:n(t=>t.reto?.exito),retosUnicos:n(t=>t.reto?.unico),
    retosExactosVariados:n(t=>t.reto?.dosResultados),retosUnicosVariados:n(t=>t.reto?.unico&&t.reto.dosResultados),
    participaEnValidacion:n(t=>t.validaLeyes),
    especialidadExacta:n(t=>!!t.especialidad),cambiaDecision:n(t=>t.intervencion),
    cadenaProbada:n(t=>!!t.cadena),cadenaConDependencia:n(t=>t.cadena?.superada),
    combinacionConDependencia:n(t=>t.cadena?.superada||t.intervencion)
  }
}
const resumen={node:process.version,
  conversacion:{primera:huella(JSON.stringify(antes)),segunda:huella(JSON.stringify(despues)),control:huella(JSON.stringify(control))},
  base:huella(readFileSync(join(app,'datos','genesis13.json'))),
  referencias:huella(leer('referencia.json')),contraste:huella(leer('contraste14.json.gz')),
  id:resumir(filas),porRegistro:resumir(unicas),
  gruposDeAlias:[...destinos].filter(([,g])=>g.length>1).map(([registro,g])=>({registro,ids:g.map(t=>t.id)})),
  descriptores:programas.size,nucleos:nucleos.estadisticas,
  programasIdenticosEnRegistrosDistintos:[...programas.values()].filter(g=>numerar(g,t=>t.registro)>1).map(g=>g.map(t=>t.id)),
  especialidades:{total:especiales.length,ejecutables:contar(especiales,t=>t.disponible),
      paridad:contar(especiales,t=>t.disponible&&!t.fallos.length),pasos:pasos.length,
      conLlamadas:contar(pasos,t=>t.llamadas>0),alRetirarSeAbstiene:contar(pasos,t=>t.sinPaso>0),
      conCambioObservable:contar(pasos,t=>!!t.cambio),variantes:pasos.filter(t=>!t.ids.length).map(t=>t.registro)},
  perfil:{...estado,programasReto:perfilPersonal.programas,
    leyes:perfilPersonal.personal.modelos.length,leyesSuperadas:contar(perfilPersonal.personal.modelos,t=>t.superado),
    cadenaRecuperada:perfilPersonal.personal.cadena.recuperada},
  incidencias:incidencias.length}
guardar('resumen',resumen)
guardar('especialidades',especiales)
guardar('incidencias',incidencias)
writeFileSync(join(salida,'habilidades.jsonl'),filas.map(f=>JSON.stringify(f)+'\n').join(''),{flag:'wx'})
const columnas=['id','titulo','registro','rep','otrosIds','existe','recuperaId','recuperaTitulo','casos','paridad',
  'fueraDelEjemplo','salidasDistintas','referencias14','chatCompleto','chatLiteral','aprendizajePorUso','retoExacto','retoUnico','retoVariado','validaLeyes','especialidad','intervencion','cadenaConDependencia']
const celda=x=>'"'+String(x??'').replaceAll('"','""')+'"'
const csv=filas.map(t=>{
  const v={...t,chatCompleto:t.chat.aciertaAntes&&t.chat.aciertaDespues&&t.chat.aciertaLimpio,
    chatLiteral:t.chat.literal,retoExacto:t.reto?.exito,retoUnico:t.reto?.unico,
    retoVariado:t.reto?.dosResultados,cadenaConDependencia:t.cadena?.superada}
  return columnas.map(k=>celda(v[k])).join(',')
})
writeFileSync(join(salida,'habilidades.csv'),[columnas.join(','),...csv].join('\n')+'\n',{flag:'wx'})
console.log(JSON.stringify(resumen.id,null,2))
