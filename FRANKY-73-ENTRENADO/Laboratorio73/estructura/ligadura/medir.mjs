// Diagnóstico del lector aislado. Los paneles son material de desarrollo
// publicado. No se escriben sus entradas, sus sellos ni sus resultados.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {ligadura73} from '../../../codigo37/app/resolverLigadura73.mjs'
import {normal59} from '../../../codigo37/app/indice59.mjs'

const leer=x=>JSON.parse(readFileSync(new URL('../../../Pruebas73/'+x+'.json',import.meta.url)))
const huella=createHash('sha256')
const resumen={},fallos=[],delegadas=[]
function medir(grupo,id,turnos,esperado){
 const pregunta=turnos.at(-1)
 const filas=turnos.slice(0,-1).flatMap((s,i)=>s.includes('?')?[]:s.split(/[.;!]/u)
  .map(x=>x.trim()).filter(Boolean).map((s,j)=>({i:i+1,j:j+1,s})))
 const r=ligadura73(pregunta,filas)
 const obtenido=r?qValor(r):null
 const coincide=!!r&&esperado.split('|').map(normal59).includes(normal59(obtenido))
 const cuenta=resumen[grupo]??={consultas:0,aciertos:0,delegadas:0,errores:0}
 cuenta.consultas++
 if(coincide)cuenta.aciertos++
 else if(!r){
  cuenta.delegadas++
  delegadas.push({grupo,id})
 }else{
  cuenta.errores++
  fallos.push({grupo,id,turnos,esperado,obtenido})
 }
 huella.update(JSON.stringify([grupo,id,turnos,esperado,obtenido])+'\n')
}
function qValor(r){return r.valor??r.estado}

for(const n of [4,5]){
 const base='examen'+n+'/duda/'
 const entradas=leer(base+'entradas')
 for(const [i,o] of leer(base+'oraculos').entries()){
  const [a,b,c]=entradas.slice(3*i,3*i+3).map(e=>e.turnos??e)
  const g='examen'+n+'/'
  medir(g+'determinada',o.id+'a',a,o.opciones[0])
  medir(g+'determinada',o.id+'b',b,o.opciones[1])
  const conflicto=o.tipo==='conflicto'
  medir(g+(conflicto?'conflicto':'incompleta'),o.id,c.slice(0,-2),conflicto?'contradiccion':'desconocido')
  medir(g+'reparacion',o.id,c,o.opciones[o.indice??o.recuperada])
 }
}
const oraculos=leer('examen5/libre/oraculos')
for(const [id,s,a,b,c,q] of leer('examen5/libre/entradas')){
 medir('examen5/libre-determinada',id+'a',[s,a,q],oraculos[id][0])
 medir('examen5/libre-determinada',id+'b',[s,b,q],oraculos[id][1])
 medir('examen5/libre-incompleta',id+'c',[s,c,q],'desconocido')
}

// Permutación exhaustiva de identidad y contenido. Las expectativas
// proceden de las columnas generadas antes de construir el texto.
const personas=['Vina','Renso','Belu','Talco','Nia','Séfora','Brais','Efrén','Cleo','Fari']
const valores=['alfileres','nísperos','tinta','lienzo','cebollas','té','tizas','arcilla','nabos','cuero']
for(const [i,x] of personas.entries())for(const [j,y] of personas.entries())if(i!==j){
 const a=valores[(i+3)%10],b=valores[(j+3)%10],id=i+'-'+j
 const q='¿Qué compró '+x+'?'
 medir('permutaciones/paralela',id+'a',[x+' compró '+a+' y '+y+' '+b,q],a)
 medir('permutaciones/paralela',id+'b',[y+' compró '+a+' y '+x+' '+b,q],b)
 medir('permutaciones/orden',id,[y+' y '+x+' compraron '+a+' y '+b+', respectivamente',q],b)
 medir('permutaciones/ambigua',id,[x+' y '+y+' compraron '+a+' y '+b,q],'desconocido')
 const dato='el emblema de Vulia es '
 const p='¿Qué emblema tiene Vulia?'
 const origen='Según '+x+', '+dato+a,otro='Según '+y+', '+dato
 medir('permutaciones/acuerdo',id,[origen,otro+a,p],a)
 medir('permutaciones/conflicto',id,[origen,otro+b,p],'contradiccion')
 medir('permutaciones/baja',id,[origen,otro+b,x+' se equivocó',p],b)
 medir('permutaciones/sustitucion',id,[origen,'Retiro lo de '+a,dato+b,p],b)
}
console.log(JSON.stringify({lector:'ligadura73',alcance:'desarrollo, sin arbitraje ni chat',resumen,fallos,delegadas,sha256:huella.digest('hex')},null,2))
