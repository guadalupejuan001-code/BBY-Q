import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {cards,codes,resolveId,run} from '../app/genesis13.mjs'
import {chain,layout,matchFields} from '../app/combinacion13.mjs'
import {createDesk,search} from '../app/taller13.mjs'

const clave='proposito:nakama'
const referencia=JSON.parse(readFileSync(new URL('referencia49.json',import.meta.url),'utf8'))[clave]
test('49 · Una ficha propia con alias, fuera de los códigos académicos',()=>{
 for(const id of ['nakama','NAKAMA',clave])assert.equal(resolveId(id),clave)
 assert.equal(Object.values(codes).includes(clave),false)
 assert.equal(search('propósito de franky')[0],clave)
 assert.equal(search('compañero de X')[0],clave)
 assert.deepEqual(layout(cards[clave]),{args:['peticion','evidencia'],shape:'obj'})
 const x={peticion:'pensar',evidencia:'incompleta'}
 assert.deepEqual(matchFields(x),[{key:clave,x}])
})
test('49 · Veinte pares de petición y evidencia y tres entradas incompletas',()=>{
 const pares=new Set()
 for(const [x,[estado,dato]] of referencia){
  const r=run('nakama',Object.freeze(x))
  assert.equal(r.status,estado)
  assert.deepEqual(estado==='answer'?r.value:r.missing,dato)
  if(estado==='answer')pares.add(x.peticion+' '+x.evidencia)
 }
 assert.equal(pares.size,20)
})
test('49 · Solo consulta y decisión. Ni la ficha ni las entradas dejan cambios de perfil',()=>{
 const taller=createDesk()
 const p=Object.freeze({topics:Object.freeze({paused:true}),retos:Object.freeze({})})
 const q=s=>taller.talk(s,{profile:p,save(){assert.fail('Escritura inesperada')}})
 assert.match(q('/buscar nakama'),/proposito:nakama/)
 assert.match(q('/ficha nakama'),/ser compañero y nakama de X/)
 assert.match(q('/ejemplo nakama'),/Resultado · comprobar/)
 assert.match(q('/usa proposito:nakama peticion=pensar'),/Falta · evidencia/)
 assert.match(q('/dato evidencia=contradictoria'),/Resultado · contrastar/)
 assert.match(q('/cambia peticion=escuchar'),/Resultado · escuchar/)
 assert.match(q('/usa nakama {"peticion":"acompañar","evidencia":"verificada"}'),/Resultado · acompañar/)
 assert.match(q('/resuelve peticion=celebrar evidencia=ninguna'),/Resultado · celebrar/)
})
test('49 · Una cadena puede entregar una petición y contrastar la respuesta',()=>{
 const spec='texto:equipo frase | nakama @1 evidencia | III-15 @2 esperado legible claro'
 const entrada={frase:'equipo=escuchar',evidencia:'contradictoria',esperado:'escuchar',legible:true,claro:true}
 const r=chain(spec,entrada)
 assert.deepEqual(r.steps.map(p=>p.value),['escuchar','escuchar','acuerdo'])
 assert.notEqual(chain(spec,{...entrada,esperado:'contrastar'}).value,'acuerdo')
 assert.throws(()=>chain(spec,{...entrada,frase:'equipo=imponer'}),/Paso 2/)
})
test('49 · El selector rechaza acciones desconocidas, propiedades adicionales y accesores',()=>{
 let leido=false
 const normal={peticion:'escuchar',evidencia:'verificada'}
 const acceso={get peticion(){leido=true;return 'escuchar'},evidencia:'verificada'}
 for(const x of ['escuchar',false,null,[],{...normal,peticion:'aceptar'}, {evidencia:'inventada'},
  {...normal,accion:'guardar'},Object.create(normal),acceso])assert.throws(()=>run(clave,x))
 assert(!leido)
})
test('49 · El chat distingue /aplica de una cadena guardada y de una función aprendida',t=>{
 const dir=mkdtempSync(join(tmpdir(),'franky49-cadena-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const app=fileURLToPath(new URL('../app/reverse.mjs',import.meta.url))
 const hablar=(...ordenes)=>{
  const r=spawnSync(process.execPath,[app,'--chat'],{
   env:{...process.env,HOME:dir,OPENCODE_DB:'',XDG_DATA_HOME:join(dir,'datos')},
   input:[...ordenes,'/salir',''].join('\n'),encoding:'utf8',timeout:30000})
  assert.equal(r.status,0,r.stderr)
  return r.stdout
 }
 const guardar=hablar('/explorar 4','/combina formula4 nakama peticion evidencia | III-15 @1 esperado legible claro')
 assert.match(guardar,/Guardé la secuencia formula4/)
 const perfil=join(dir,'REVERSE/memoria/aprendizaje.json'),antes=readFileSync(perfil,'utf8')
 const ejecutar=hablar('/aplica formula4 [3,5,2]','/aplica formula4 peticion=contrastar evidencia=contradictoria esperado=contrastar legible=true claro=true',
  '/aplica formula4 {"peticion":"pensar","evidencia":"verificada","esperado":"comprobar","legible":true,"claro":true}')
 assert.match(ejecutar,/Resultado · 13\./)
 assert.match(ejecutar,/Paso 1 · proposito:nakama → contrastar/)
 assert.match(ejecutar,/Paso 1 · proposito:nakama → comprobar/)
 assert.equal(ejecutar.match(/Resultado · acuerdo/g)?.length,2)
 assert.equal(readFileSync(perfil,'utf8'),antes)
})
