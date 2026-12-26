import {readFileSync as leer,writeFileSync as guardar} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gunzipSync,gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {familias} from './reserva.mjs'
import {si,no,ns,conflicto,reserva,nombre} from './oraculo.mjs'

execFileSync('sha256sum',['-c','SELLO.sha256'],{stdio:'inherit'})
const bruto=gunzipSync(leer('casos.ndjson.gz'))
if(createHash('sha256').update(bruto).digest('hex')!==leer('huella.txt','utf8').split(' ')[0])throw Error('Corpus alterado')
const datos=bruto.toString().trim().split('\n').map(x=>JSON.parse(x))
const {crearSemantica72}=await import('../../../codigo37/app/semantica72.mjs')
const {abstraer72,proyectar72}=await import('../../../codigo37/app/relaciones72.mjs')
function grafo(hx){const g=crearSemantica72();for(const paso of hx)g.hecho(...paso);return g}
function consulta({hx,op,args,otro,pares}){
 const g=grafo(hx)
 if(op==='proyectar')return proyectar72(abstraer72(g,pares),grafo(otro),...args)
 return g[op](...args)
}
function traducir(x,op){
 if(x===null||x===undefined)return ns
 const esTexto=op==='analogia'||op==='proyectar'
 const estado=(x.estado??'').toString().toLowerCase().replaceAll(' ','_')
 if([ns,'desconocida','incierto','indeterminado','desconocido','insuficiente','sin_datos','sin_resultado','no_se'].includes(estado))return ns
 if(['ambiguo','ambigua','multiple'].includes(estado))return 'ambiguo'
 if(estado===conflicto)return conflicto
 if(estado===si||estado===no)return estado
 if(op==='predecir'){
   if(['ocurre','ocurrira','ocurrirá','presente','verdadero','si','sí','confirmado','predicho','positivo','activo','producido'].includes(estado))return si
   if(['no_ocurre','no_ocurrira','no_ocurrirá','ausente','falso','no','descartado','negativo','inactivo','impedido','bloqueado'].includes(estado))return no
 }
 const valor=(typeof x==='object')?(x.valor??x.ocurre??x.sucede??x.resultado??x.prediccion??x.respuesta??x.objeto):x
 if(typeof valor==='boolean')return valor?si:no
 if(typeof valor==='string'&&valor&&(esTexto||estado==='conocido'||op==='consulta'))return nombre(valor)
 if(esTexto&&typeof x==='object'&&('valor' in x)&&x.valor==null)return ns
 return 'sin_traduccion'
}
const decidida=x=>x===si||x===no||x===conflicto||x.startsWith('=')
const coincide=(esperado,obtenido)=>esperado===reserva?[ns,'ambiguo'].includes(obtenido):esperado===obtenido
const lineas=[]
const inicio=Date.now()
for(const d of datos){
 const {f,i,m,op,objetivo}=d
 let real,estado,confianza=null,detalle
 try{
    const x=consulta(d)
    real=traducir(x,op)
    estado=x?.estado??typeof x
    confianza=Number.isFinite(x?.confianza)?x.confianza:null
    if(real==='sin_traduccion')detalle=typeof x==='object'?Object.keys(x):String(x)
 }catch(error){real='error';estado='error';detalle=String(error.message).slice(0,120)}
 const ok=coincide(objetivo,real)
 lineas.push({f,i,m,op,objetivo,real,ok,estado,confianza,detalle})
}
const duracion=Date.now()-inicio
guardar('respuestas.ndjson.gz',gzipSync(lineas.map(x=>JSON.stringify(x)).join('\n')+'\n',{level:9}))
function medir(xs){
 const n=xs.length
 const contar=pr=>xs.filter(pr).length
 const pares=new Set(xs.map(x=>x.f+'.'+x.i))
 const fallidos=new Set(xs.filter(x=>!x.ok).map(x=>x.f+'.'+x.i))
 const necesarias=contar(x=>decidida(x.objetivo))
 const cobertura=contar(x=>decidida(x.real)&&decidida(x.objetivo))
 const omitibles=contar(x=>!decidida(x.objetivo))
 const exceso=contar(x=>decidida(x.real)&&!decidida(x.objetivo))
 const positivos=contar(x=>x.objetivo===conflicto)
 const tp=contar(x=>x.objetivo===conflicto&&x.real===conflicto)
 const fp=contar(x=>x.objetivo!==conflicto&&x.real===conflicto)
 const totalAltas=contar(x=>x.confianza>=0.8)
 const fallosAltas=contar(x=>!x.ok&&x.confianza>=0.8)
 const estados={}
 for(const x of xs)estados[x.estado]=(estados[x.estado]??0)+1
 return {n,aciertos:contar(x=>x.ok),grupos:pares.size,gruposPerfectos:pares.size-fallidos.size,decididas:contar(x=>decidida(x.real)),necesarias,cobertura,omitibles,exceso,positivos,tp,fp,fallosAltas,totalAltas,sinConfianza:contar(x=>x.confianza===null),sinTraducir:contar(x=>x.real==='sin_traduccion'),errores:contar(x=>x.real==='error'),estados}
}
const porFamilia=Object.fromEntries(Object.keys(familias).map(f=>[f,medir(lineas.filter(x=>x.f===f))]))
const porVariante=Object.fromEntries([...new Set(lineas.map(x=>x.f+' '+x.m))].map(k=>[k,medir(lineas.filter(x=>x.f+' '+x.m===k))]))
const tramos=Object.fromEntries(['B','P','Total'].map(k=>[k,medir(lineas.filter(x=>k==='Total'||x.f.startsWith(k)))]))
guardar('metricas.json',JSON.stringify({tramos,porFamilia,porVariante,duracionMs:duracion},null,2)+'\n')
const informe=['# Resultados de la reserva de estructuras','',
 'Cada fracción muestra el numerador sobre su población. El guion indica una población vacía. Los 32 grupos por familia comparten casos relacionados.','',
 '| Serie | Aciertos | Grupos perfectos | Cobertura exigible | Afirmaciones injustificadas¹ | Conflictos detectados | Falsos conflictos | Errores con confianza alta |',
 '|---|---:|---:|---:|---:|---:|---:|---:|']
const frac=(n,d)=>d?n+'/'+d:'–'
for(const [k,x] of Object.entries({...tramos,...porFamilia})){
 informe.push('| '+[k+(familias[k]?' '+familias[k]:''),frac(x.aciertos,x.n),frac(x.gruposPerfectos,x.grupos),frac(x.cobertura,x.necesarias),frac(x.exceso,x.omitibles),frac(x.tp,x.positivos),frac(x.fp,x.n-x.positivos),frac(x.fallosAltas,x.totalAltas)].join(' | ')+' |')
}
informe.push('','¹ Cuenta cualquier decisión concreta, incluidas negaciones y contradicciones, cuando se esperaba incertidumbre. La cobertura mide respuestas concretas en consultas con una respuesta concreta exigible. La última columna usa como denominador las salidas con confianza ≥ 0,8.','',
 'Se registraron '+tramos.Total.errores+' excepciones, '+tramos.Total.sinTraducir+' respuestas sin traducción y '+tramos.Total.sinConfianza+' sin confianza numérica.','',
 '## Desglose de las variantes que fallaron','')
for(const [k,x] of Object.entries(porVariante)){
 if(x.aciertos===x.n)continue
 const muestra=lineas.find(l=>l.f+' '+l.m===k&&!l.ok)
 informe.push('- '+k+' obtuvo '+frac(x.aciertos,x.n)+'. En el grupo '+muestra.i+' se pedía `'+muestra.objetivo+'` y devolvió `'+muestra.real+'` (estado `'+muestra.estado+'`, confianza '+(muestra.confianza??'sin dato')+').')
}
guardar('RESULTADOS.md',informe.join('\n')+'\n')
console.log(JSON.stringify(tramos,null,2))
