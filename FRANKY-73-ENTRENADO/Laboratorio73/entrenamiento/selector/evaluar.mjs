import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {recomendar73} from '../../../codigo37/app/usarSelector73.mjs'
import {alternativas,analizar,normalizar,ordenar,preparar,firma} from '../../../codigo37/app/modeloSelector73.mjs'
import {buscar26} from '../../../codigo37/app/asociar26.mjs'
import {codes,run} from '../../../codigo37/app/genesis13.mjs'
import {inventario,porRegistro,clave,leer,lineas,pares,preguntas,hash,archivo,destino} from './banco.mjs'
import {entrenar} from './entrenar.mjs'

for(const f of ['congelado.sha256','examen.sha256','desafio.sha256'])for(const fila of lineas(f)){
  const [esperado,ruta]=fila.split('  ')
  assert.equal(hash(leer(ruta)),esperado,ruta)
}
const m=preparar(JSON.parse(readFileSync(archivo)))
const sin=preparar(entrenar(false).datos)
const meta=JSON.parse(readFileSync(destino('ajuste.json')))
assert.equal(meta.sha256,hash(readFileSync(archivo)))
const reserva=pares('reserva.txt'), fuera=lineas('fuera.txt'), ambiguas=lineas('ambiguas.txt')
const ajuste=new Set([...preguntas.map(([,q])=>q),...lineas('negativos.txt'),...inventario.map(f=>f.titulo)].map(normalizar))
const test=[...reserva.map(([,q])=>q),...fuera,...ambiguas].map(normalizar)
assert.equal(test.length,new Set(test).size)
for(const q of [...reserva.map(([,q])=>q),...fuera])assert(!ajuste.has(normalizar(q)),q)
const vistas=new Set([...porRegistro.values()].flatMap(s=>s.ajuste.map(clave)))
const ids=new Map(inventario.map(t=>[t.id,t]))
const entrenadas=new Set(preguntas.map(([id])=>id))
const registros=[], filas=[], sumas={}, grupos={}
const positivo=()=>({n:0,anterior1:0,simple1:0,sinPreguntas1:0,primero:0,primeros5:0,
  acierta:0,equivoca:0,abstiene:0,ganaAnterior:0,pierdeAnterior:0,ganaSimple:0,pierdeSimple:0})
const negativo=()=>({n:0,abstiene:0,falsas:0,ambiguo:0,insuficiente:0})
function revisar(grupo,id,texto,guardar=true){
  const es=ids.get(id)?.registro, q=analizar(texto)
  if(id)assert(es,id)
  assert(!q.estado,texto)
  const {estado,id:decision,candidatos}=recomendar73(texto)
  assert.equal(new Set(candidatos.map(c=>codes[c.id])).size,candidatos.length)
  const prev=buscar26(texto,1133).find(c=>ids.has(c.id))?.id??null
  const sim=ordenar(m,alternativas(m,q),true)[0], sinQ=ordenar(sin,alternativas(sin,q))[0]
  const simple=sim?m.fichas[sim.i].id:null, sinPreguntas=sinQ?sin.fichas[sinQ.i].id:null
  const top=candidatos.map(c=>c.id)
  const posicion=es?top.findIndex(k=>codes[k]===es)+1:null
  const veredicto=decision?(codes[decision]===es?'acierta':'equivoca'):'abstiene'
  const fila={grupo,id,texto,anterior:prev,simple,sinPreguntas,top,decision,estado,posicion,veredicto}
  if(guardar)registros.push(fila)
  function sumar(s){
    s.n++
    if(es){
      const previo=codes[prev]===es, base=codes[simple]===es, mejor=posicion===1
      s.anterior1+=+previo; s.simple1+=+base; s.sinPreguntas1+=+(codes[sinPreguntas]===es)
      s.primero+=+mejor; s.primeros5+=+(posicion>0); s[veredicto]++
      s.ganaAnterior+=+(!previo&&mejor); s.pierdeAnterior+=+(previo&&!mejor)
      s.ganaSimple+=+(!base&&mejor); s.pierdeSimple+=+(base&&!mejor)
    }else{
      if(decision)s.falsas++
      else{s.abstiene++; s[estado]++}
    }
  }
  sumar(sumas[grupo]??=(es?positivo():negativo()))
  if(grupo==='nuevas'){
    const sub=entrenadas.has(id)?'conPreguntaEnAjuste':'soloMetadatosYReferencias'
    sumar(grupos[sub]??=positivo())
    sumar(grupos[id.startsWith('IR-')?'inversas':'generales']??=positivo())
  }
  return fila
}
const previas=[...leer('../../../codigo37/app/rutas60.mjs').split('\n').find(l=>l.startsWith('const desambiguar=')).matchAll(/\['([^']+)','([^']+)'\]/g)]
for(const [,q,id] of previas)if(ids.has(id))revisar('historicas60',id,q)
assert(sumas.historicas60.n>0)
for(const [id,q] of preguntas)revisar('ajusteManual',id,q)
for(const [id,q] of reserva){
  const x=porRegistro.get(codes[id]).reserva[0]
  revisar('nuevas',id,q)
  revisar('nuevasConEntrada',id,q+' '+JSON.stringify(x))
}
for(const n of fuera)revisar('fuera',null,n)
for(const n of ambiguas)revisar('ambiguas',null,n)
for(const n of lineas('cercanas.txt'))revisar('cercanas',null,n)
const controles=new Map()
const repetidas=new Map()
for(const t of inventario){
  const k=normalizar(t.titulo)
  repetidas.set(k,(repetidas.get(k)||0)+1)
}
const porForma=new Map()
for(const [k,ii] of m.formas)porForma.set(k,new Set(ii.map(i=>m.fichas[i].registro)))
for(const [i,t] of inventario.entries()){
  const {id,registro,descriptor,titulo,otrosIds}=t
  const {ajuste,reserva:[x]}=porRegistro.get(registro)
  assert(!vistas.has(clave(x)),id)
  const forma=firma(x), rivales=porForma.get(forma)?.size??0
  const conocido=revisar('tituloConocido',id,titulo,false)
  if(!controles.has(registro)){
    // El oráculo solo recibe la entrada reservada de su propio registro.
    assert.equal(run(id,structuredClone(x)).status,'answer')
    const r=revisar('soloEntrada',id,JSON.stringify(x),false)
    controles.set(registro,r)
  }
  const entrada=controles.get(registro)
  const natural=registros.find(f=>f.grupo==='nuevas'&&f.id===id)
  const dominio=m.fichas[i].tamanos[1], a=meta.porId[i]
  filas.push({id,titulo,registro,descriptor,alias:otrosIds.join('|'),consultasAjuste:a,
    referenciasAjuste:ajuste.length,terminosDescripcion:dominio,preguntasManuales:preguntas.filter(([k])=>k===id).length,
    tituloCompartido:repetidas.get(normalizar(titulo))>1,tituloSeleccion:conocido.decision||'',tituloEstado:conocido.estado,
    etiquetaExacta:conocido.decision===id,entradaReservadaSHA256:hash(clave(x)),registrosConForma:rivales,
    entradaPrimero:entrada.top[0]||'',entradaDecision:entrada.decision||'',entradaResultado:entrada.veredicto,
    entradaEnCinco:entrada.posicion>0,parafrasisNueva:natural?.veredicto||'',parafrasisCandidatos:natural?.top.join('|')||'',
    limites:[otrosIds.length?'alias':'',!dominio?'sin_descripcion_adicional':'',rivales>1?'forma_compartida':!rivales?'forma_nueva':'',
      !natural?'sin_parafrasis_nueva':''].filter(Boolean).join('|')})
}
assert.equal(filas.length,1065)
const csv=v=>'"'+String(v).replaceAll('"','""')+'"'
const csvTexto=[Object.keys(filas[0]).join(','),...filas.map(t=>Object.values(t).map(csv).join(','))].join('\n')+'\n'
const r={modelo:meta.sha256,sumas,grupos,
  entradasReservadas:controles.size,entradasDistintas:new Set(filas.map(t=>t.entradaReservadaSHA256)).size,
  titulosExactos:filas.filter(f=>f.etiquetaExacta).length,
  colisiones:{titulos:[...repetidas].filter(([,n])=>n>1),formasCompartidas:[...porForma.values()].filter(s=>s.size>1).length,
    registrosConFormaCompartida:new Set(filas.filter(f=>f.registrosConForma>1).map(f=>f.registro)).size,
    registrosSinFormaConocida:new Set(filas.filter(f=>!f.registrosConForma).map(f=>f.registro)).size,
    alias:filas.filter(f=>f.alias).length},
  huellaInventario:hash(csvTexto)}
writeFileSync(destino('inventario.csv'),csvTexto)
writeFileSync(destino('decisiones.jsonl'),registros.map(t=>JSON.stringify(t)).join('\n')+'\n')
writeFileSync(destino('evaluacion.json'),JSON.stringify(r,null,2)+'\n')
console.log(JSON.stringify(r,null,2))
