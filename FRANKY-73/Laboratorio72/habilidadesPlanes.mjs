// El adaptador de /plan72 se contrasta con respuestas archivadas externas al
// planificador, sin pedir al intérprete que produzca sus propias referencias.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {isDeepStrictEqual as igual} from 'node:util'
import {cards,codes} from '../codigo37/app/genesis13.mjs'
import {layout} from '../codigo37/app/combinacion13.mjs'
import {plan72} from '../codigo37/app/planes72.mjs'

if(process.argv.length!==3)throw Error('Uso: node habilidadesPlanes.mjs directorio_del_inventario')
const carpeta=resolve(process.argv[2])
const lista=readFileSync(join(carpeta,'habilidades.jsonl'),'utf8').trimEnd().split('\n').map(v=>JSON.parse(v))
const referencia=JSON.parse(readFileSync(fileURLToPath(new URL('../codigo37/pruebas/referencia.json',import.meta.url))))
const escribir=(nombre,datos)=>writeFileSync(join(carpeta,'habilidades-'+nombre),datos,{flag:'wx'})

function datos(form,x,ausenciaExplicita=true){
  const valores=form.shape==='raw'?[x]:form.shape==='obj'?form.args.map(k=>x[k]):x
  return Object.fromEntries(form.args.flatMap((_,i)=>!ausenciaExplicita&&valores?.[i]==null?[]:[['a'+i,valores?.[i]??null]]))
}
function ejecutar(datos,pasos){
  try{
    return plan72({},{},{meta:pasos.at(-1).da,datos,pasos})
  }catch(error){return {estado:'excepcion',motivo:error.message}}
}
function exacto(r,y,pasos){
  return r.estado==='resuelto'&&r.fallos.length===0&&r.prueba.length===pasos.length&&
    Number.isFinite(r.confianza)&&r.prueba.every(({id,evidencia},i)=>id===pasos[i].id&&evidencia===codes[id])&&
    igual(JSON.parse(JSON.stringify(r.valor)),y)
}
// Invariantes físicos y de unidades definidos por separado del motor.
function imposible(id,x){
  switch(id){
    case 'VII-21':return x.desplazamiento>=x.tamano
    case 'VII-38':return x.espera>x.ciclos||x.bytes_por_ciclo===0
    case 'VII-20':return x.instancias===0
    case 'XII-04':return !x.nodos||!x.nucleos||x.nodos*x.memoria_nodo<x.reserva_global
    case 'XII-35':return Math.max(x.exito_a,x.exito_b)>1000
    default:return false
  }
}

function probarCadena(t,primerPaso,form){
  if(!t.cadena)return null
  const {indices,oraculos,spec,extras}=t.cadena
  const [id,...args]=spec.split(' | ')[1].split(' ')
  const enlace=args.find(x=>x.startsWith('@1'))
  const primero={...primerPaso}
  if(enlace.includes('.'))primero.campo=enlace.slice(3)
  const segundo={id,usa:args.map(a=>a===enlace?'puente':a),da:'resultado'}
  const entradas=indices.map(i=>datos(form,referencia[t.registro][i][0]))
  const testigos=indices.map(i=>{
    const y=referencia[t.registro][i][1][1]
    return primero.campo?y[primero.campo]:y
  })
  const fallos=[]
  for(const j of [0,1]){
    const pasos=[primero,segundo]
    const r=ejecutar({...entradas[j],...extras},pasos)
    const sinPrimero=ejecutar({puente:testigos[1-j],...extras},[segundo])
    const sinSegundo=ejecutar(entradas[j],[primero])
    const cumple=exacto(r,oraculos[j],pasos)&&exacto(sinPrimero,oraculos[1-j],[segundo])&&
      exacto(sinSegundo,testigos[j],[primero])&&!igual(testigos[j],oraculos[j])&&
      !igual(oraculos[0],oraculos[1])
    if(!cumple)fallos.push({i:indices[j],motivo:r.fallos?.[0]?.motivo??r.motivo??'Control de dependencia fallido'})
  }
  return {spec,superada:!fallos.length,fallos}
}

function probar(t){
  const form=layout(cards[t.registro])
  const paso={id:t.id,usa:form.args.map((_,i)=>'a'+i),da:'puente'}
  const resultado={id:t.id,validos:0,exactos:0,sinRespuesta:0,pendientes:0,imposibles:[],exigenNull:[],fallos:[]}
  for(const [i,[x,[estado,y]]] of referencia[t.registro].entries()){
    if(igual(x,cards[t.registro].example))continue
    const r=ejecutar(datos(form,x),[paso])
    if(estado==='answer'&&!imposible(t.id,x)){
      resultado.validos++
      if(exacto(r,y,[paso])){
        resultado.exactos++
        const omitidos=datos(form,x,false)
        if(Object.keys(omitidos).length<paso.usa.length&&!exacto(ejecutar(omitidos,[paso]),y,[paso]))resultado.exigenNull.push(i)
        continue
      }
    }else{
      resultado.sinRespuesta++
      if(estado==='answer')resultado.imposibles.push(i)
      if(r.estado==='pendiente'&&r.valor===null&&r.confianza===0){resultado.pendientes++;continue}
    }
    resultado.fallos.push({i,estado,motivo:r.fallos?.[0]?.motivo??r.motivo??r.estado})
  }
  resultado.cadena=probarCadena(t,paso,form)
  return resultado
}
const resultados=lista.map(probar)
const cantidad=f=>resultados.filter(f).length
const suma=f=>resultados.reduce((total,t)=>total+f(t),0)
const resumen={
  ids:resultados.length,conAcierto:cantidad(t=>t.exactos>0),
  sinDiferencias:cantidad(t=>t.exactos>0&&!t.fallos.length),
  validos:suma(t=>t.validos),exactos:suma(t=>t.exactos),
  exigenNull:suma(t=>t.exigenNull.length),fueraDeDominio:suma(t=>t.imposibles.length),sinRespuesta:suma(t=>t.sinRespuesta),pendientes:suma(t=>t.pendientes),
  pruebasDeCadena:cantidad(t=>!!t.cadena),dependencia:cantidad(t=>t.cadena?.superada),
  diferencias:resultados.filter(t=>t.fallos.length).map(t=>t.id)
}
escribir('planes.jsonl',resultados.map(t=>JSON.stringify(t)+'\n').join(''))
escribir('planes-resumen.json',JSON.stringify(resumen,null,2)+'\n')
console.log(resumen)
