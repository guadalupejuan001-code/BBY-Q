// Comprobar persistencia en procesos distintos y con instalaciones aisladas.
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {restaurar73} from '../restaurar.mjs'
import {createHash} from 'node:crypto'
const [ant,nuevo]=process.argv.slice(2).map(v=>resolve(v))
if(!!ant!==!!nuevo)throw Error('Facilita ambos instaladores o ninguno.')
const copias=ant?null:restaurar73('platicar')
const home=mkdtempSync(join(tmpdir(),'prueba73-'))
const perfil=join(home,'REVERSE/memoria/aprendizaje.json')
const leer=()=>JSON.parse(readFileSync(perfil))
const huella=r=>createHash('sha256').update(readFileSync(r)).digest('hex')
const registro=[]
function proceso(args,input='',cwd=home,cmd='bash'){
 return execFileSync(cmd,args,{cwd,input,encoding:'utf8',timeout:180000,env:{
 HOME:cwd,XDG_DATA_HOME:join(cwd,'xdg'),PATH:process.env.PATH,REVERSE_DISTRO:'local',OPENCODE_DB:'',LANG:'C.UTF-8'}})
}
function chat(version,turnos,instalar=false,cwd=home){
 const input=[...turnos,'/salir',''].join('\n')
 const salida=nuevo?proceso(instalar?[version==='A'?ant:nuevo,cwd===home?'--aqui':'--termux','--chat']:[join(cwd,'REVERSE/iniciar'),'--chat'],input,cwd):
  proceso([join(version==='A'?copias.original:copias.actual,'codigo37/app/reverse.mjs'),'--chat'],input,cwd,process.execPath)
 assert.match(salida,/Cerré FRANKY/)
 const respuestas=salida.split('¿Qué me cuentas?').at(-1).split('Cerré FRANKY')[0].trim()
 registro.push({version,perfil:cwd===home?'principal':'vacío',turnos,respuestas})
 return respuestas
}
const mostrar=q=>q.split('\n').filter(l=>l.startsWith('{')).map(l=>JSON.parse(l))
try{
 chat('A',['/aprende72 pista [[2,7],[3,9],[4,11],[6,15],[10,23]]','/hecho72 ["olmo","en","patio"]','/guardar72 patio',
  '/ejemplos73 pendiente [[2,2,4],[7,7,14]]',
  '/esquema73 eco [["¿Quién releva a Luz?","Luz toma el relevo"],["¿Quién releva a Ada?","Ada toma el relevo"]]'],true)
 const original=readFileSync(perfil),a=leer()
 assert.ok(a.memoria73.tareas.length&&a.memoria73.esquemas.length)
 const inicio=chat('B',['/calcula73 trayectoria [[-2,3],[3,-1],4]','/verifica73 VI-08 {"entrada":[13,3,2]}',
  '/problema73 Un motor de 125 W funciona durante 8 segundos. ¿Cuánta energía usa?'],true)
 assert.deepEqual(mostrar(inicio).map(d=>d.valor),[[10,-1],41,1000])
 const b=leer()
 for(const k of Object.keys(a))assert.deepEqual(a[k],b[k],k)
 const mismoArchivo=original.equals(readFileSync(perfil))
 const sesiones=chat('B',['/predice72 pista 27','/usar72 patio','/consulta72 ["olmo","en"]','¿Quién releva a Inés?',
  '/investiga73 pendiente [[7,5,12],[-3,8,5],[4,1,5],[2,-1,1]]',
  '/ejemplos73 vientos [[1,4,2,8,20],[3,7,4,9,57],[6,2,-4,3,0],[2,5,3,-2,4],[-2,7,4,-1,-18],[12,3,2,1,38]]'])
 for(const s of ['pista(27) = 57','patio','Inés toma el relevo'])assert(sesiones.includes(s),sesiones)
 const prueba=chat('B',['/deduce73 pendiente [22,53]','/deduce73 vientos [13,8,-3,5]',
  '/control73 vientos [[7,9,4,-8,31],[3,5,7,2,29],[4,-5,1,8,-12]]'])
 assert.deepEqual(mostrar(prueba).slice(0,2).map(d=>d.valor),[75,89],prueba)
 const refuta=chat('B',['/control73 vientos [[8,8,4,5,85]]','/deduce73 vientos [5,7,11,9]'])
 assert.match(refuta,/refutada/)
 const reparada=chat('B',['/rectifica73 vientos [[8,8,4,5,84]]','/pausa','/ejemplos73 omitida [[1,3],[2,6]]','/reanuda'])
 assert.equal(leer().memoria73.tareas.some(x=>x.nombre==='omitida'),false,reparada)
 const plan={datos:{a:3,b:7,c:5,d:9,t:11},pasos:[
  {id:'@vientos',usa:['a','b','c','d'],da:'potencia'},{id:'%energia',usa:['potencia','t'],da:'fin'}],meta:'fin'}
 const r=chat('B',['/deduce73 vientos [5,7,11,9]','/plan72 '+JSON.stringify(plan)],!!nuevo)
 assert.deepEqual(mostrar(r).map(v=>v.valor),[134,726],r)
 const patron=chat('B',['/patron73 orla [["a b","b a"],["c d","d c"],["ola sal","sal ola"]]',
  '/ejemplos73 senda [[-8,5],[-7,6],[-2,11],[0,13],[4,17],[6,19],[9,22],[15,28]]'])
 assert.match(patron,/hipotesis/)
 const sondeo=mostrar(chat('B',['/aplica73 orla "roble oro pez nube"','/sondea73 orla ["río sal","roble oro pez nube"]','/deduce73 senda [38]']))
 assert.equal(sondeo[0].estado,'ambiguo')
 assert.equal(sondeo[1].x,'roble oro pez nube')
 assert.equal(sondeo[2].valor,51)
 chat('B',['/patron73 orla [["roble oro pez nube","nube pez oro roble"]]',
  '/control73 senda [[1,15],[-3,11],[8,22]]'])
 const prueba2=mostrar(chat('B',['/deduce73 senda [38]','/aplica73 orla "norte oeste agua tierra aire"']))
 assert.equal(prueba2[0].valor,null)
 assert.equal(prueba2[1].valor,'aire tierra agua oeste norte')
 chat('B',['/rectifica73 senda [[-8,6],[-7,7],[-2,12],[0,14],[4,18],[6,20],[9,23],[15,29]]'])
 const plan2={datos:{x:'sol lluvia bosque'},pasos:[{id:'&orla',usa:['x'],da:'y'}],meta:'y'}
 const cierre=mostrar(chat('B',['/deduce73 senda [99]','/plan72 '+JSON.stringify(plan2),'/deduce73 vientos [13,8,-3,5]']))
 assert.deepEqual(cierre.map(t=>t.valor),[113,'bosque lluvia sol',89])
 // La regla directa y la composición aciertan los dos ejemplos iniciales.
 // El experimento activo sólo guarda el caso en que las dos divergen.
 const caso=(a,b,c,d=c)=>({entrada:a,hechos:[[a,'une',b],[c,'fija',b],[a,'atajo',d]],salida:c})
 const ajuste=[caso('Kea','Mar','Uro'),caso('Tilo','Lena','Lago')]
 const oraculo=[caso('Perla','Loto','Alba'),caso('Nube','Polo','Seda','Tara')]
 const {salida,...consulta}=caso('Sol','Helio','Oxígeno','Cobre')
 const texto='/inferirred73 enlace '+JSON.stringify(consulta)
 const alta=mostrar(chat('B',['/red73 enlace '+JSON.stringify(ajuste)]))
 assert.equal(alta[0].estado,'ambiguo')
 const dudas=mostrar(chat('B',[texto,'/sondeared73 enlace '+JSON.stringify(oraculo.map(({entrada,hechos})=>({entrada,hechos}))) ]))
 assert.equal(dudas[0].valor,null);assert.equal(dudas[1].indice,1)
 const aprendizaje=mostrar(chat('B',['/investigared73 enlace '+JSON.stringify(oraculo)]))
 assert.deepEqual(aprendizaje[0].ensayos.map(t=>t.indice),[1])
 assert.equal(leer().memoria73.redes[0].datos.length,3)
 const red={datos:consulta,pasos:[{id:'#enlace',usa:['hechos','entrada'],da:'sustancia'},
  {id:'elemento',usa:['sustancia'],da:'elemento'}],meta:'elemento'}
 const puente={origen:[['o','une','p'],['p','fija','q']],destino:[['r','guia','s'],['s','vigila','t']],
  consulta:{hechos:[['Tao','guia','Nardo'],['Lina','vigila','Nardo'],['Ola','guia','Ari']],entrada:'Tao'}}
 const logrado=mostrar(chat('B',[texto,'/plan72 '+JSON.stringify(red),'/transferir73 enlace '+JSON.stringify(puente)],!!nuevo))
 assert.equal(logrado[0].valor,salida)
 assert.equal(logrado[1].estado,'resuelto',JSON.stringify(logrado[1]))
 assert.match(JSON.stringify(logrado[1].valor),/ox[ií]geno/iu)
 assert.equal(logrado[2].valor,'Lina')
 const mala={...oraculo[1],salida:'Tara'}
 chat('B',['/red73 enlace '+JSON.stringify([mala])])
 const sinAcuerdo=mostrar(chat('B',[texto,'/rectificared73 enlace '+JSON.stringify([oraculo[1]])]))
 assert.equal(sinAcuerdo[0].estado,'contradiccion')
 assert.equal(sinAcuerdo[1].estado,'hipotesis')
 const corregido=mostrar(chat('B',[texto]))
 assert.equal(corregido[0].valor,salida)
 const limpio=mkdtempSync(join(home,'control-'))
 const negativo=chat('B',['/deduce73 vientos [5,7,11,9]','/calcula73 energia [66,11]','/deduce73 senda [99]','/aplica73 orla "sol lluvia bosque"',texto],!!nuevo,limpio)
 assert.ok(!negativo.includes('"valor":134')&&negativo.includes('"valor":726'),negativo)
 assert(!negativo.includes('"valor":113')&&!negativo.includes('bosque lluvia sol'))
 assert(!negativo.includes(salida),negativo)
 chat('B',['/borrar73 enlace confirmar'])
 assert.equal(leer().memoria73.redes.length,0)
 assert(!chat('B',[texto]).includes(salida))
 // Nueva enseñanza en el perfil migrado. Cambian el referente y la frase al aplicar.
 const uso='Ponte a fedear a Franky para mejorar la conversación'
 const controlVacio=chat('B',[uso],false,limpio)
 assert.doesNotMatch(controlVacio,/potenciar a Franky/iu)
 const ejemplos=chat('B',['/aprende67 fedear | potenciar un proyecto | fedear el chat para que mejore su conversación',
  '/aprende67 fedear | darle ventaja al rival | fedear al enemigo durante la partida','/guardar67'])
 assert.match(ejemplos,/Guardé 2 ejemplos/u)
 const transferencia=chat('B',[uso,'/charla estado','/nuevo','/charla estado'])
 assert.match(transferencia,/potenciar a Franky para mejorar la conversación/u)
 assert.equal(mostrar(transferencia)[0].ultimo.origen,'significado')
 assert.deepEqual(mostrar(transferencia).at(-1),{modo:'auto',turnos:0,ultimo:null})
 const privada=chat('B',['/pausa','Mi gato se llama Ciruelo','/reanuda','/charla estado'])
 assert.equal(mostrar(privada).at(-1)?.turnos,0)
 assert(!JSON.stringify(leer()).includes('Ciruelo'))
 let instalacion=null
 if(nuevo){
  const control=JSON.parse(proceso([join(home,'REVERSE/iniciar'),'--integridad']))
  assert.equal(control.edicion,73);assert.equal(control.estado,'coincide')
  proceso([nuevo,'--fuentes'])
  const carpeta=readdirSync(home).find(x=>x.startsWith('FRANKY-fuentes.'))
  const zip=join(home,carpeta,'FRANKY-73-ENTRENADO.zip')
  assert.deepEqual(readFileSync(zip),readFileSync(nuevo.replace(/\.sh$/,'.zip')))
  instalacion={zipIdentico:true,archivos:control.revisados,zip:huella(zip),instalador:huella(nuevo)}
 }
 console.log(JSON.stringify({procesos:registro.length,camposHeredados:Object.keys(a).length,mismoArchivo,instalacion,registro},null,1))
}finally{
 copias?.limpiar()
 rmSync(home,{recursive:true,force:true})
}
