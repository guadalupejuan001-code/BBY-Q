import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,existsSync,readFileSync,writeFileSync,rmSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {recomendar73} from '../../../codigo37/app/usarSelector73.mjs'
import {codes} from '../../../codigo37/app/genesis13.mjs'
import {inventario,porRegistro,clave,archivo,destino,hash,leer,lineas} from './banco.mjs'

test('Cuatro nombres públicos corresponden a dos consultas sin respuesta única',()=>{
  for(const [texto,ids] of [['Redacción científica',['IV-24','X-18']],['Reconocimiento de patrones',['I-14','VIII-14']]]){
    const r=recomendar73(texto)
    assert.equal(r.id,null)
    assert.equal(r.estado,'ambiguo')
    assert.deepEqual(new Set(r.candidatos.slice(0,2).map(t=>t.id)),new Set(ids))
  }
  const r=recomendar73('Aprendizaje supervisado')
  assert.equal(r.id,'III-01')
  assert(r.candidatos[0].alias.includes('II-01'))
  r.candidatos[0].alias.length=0
  assert.equal(recomendar73('Aprendizaje supervisado').candidatos[0].alias.length,6)
})
test('Límites, privacidad y forma de los argumentos',()=>{
  for(const q of ['',undefined,43,null,{},'a'.repeat(2049),'t []','x {','[1] [2]','{"numero":1}; x()']){
    assert.deepEqual(recomendar73(q),{estado:'invalido',id:null,candidatos:[]})
  }
  for(const q of ['Privado, derivada del polinomio','No analices esto','solo escucha','no guardes mi nombre']){
    assert.equal(recomendar73(q).estado,'restringido')
  }
  assert.equal(recomendar73('[1,2,3]').estado,'ambiguo')
  assert.equal(recomendar73('{"escala":12,"desplazamiento":9,"registro":7}').id,'VI-08')
  assert.equal(recomendar73('{"capa_privada":2,"instancias":4,"capa_comun":5}').id,'VII-20')
  assert.equal(recomendar73('Git [false, false]').id,null)
  assert.equal(recomendar73('{"__proto__":{"modificado":1}}').id,null)
  assert.equal({}.modificado,undefined)
})
test('La recomendación solo señala candidatos públicos distintos, sin una salida calculada',()=>{
  for(const {titulo} of inventario){
    const r=recomendar73(titulo)
    assert.deepEqual(Object.keys(r).sort(),['candidatos','estado','id'])
    assert.deepEqual(r,JSON.parse(JSON.stringify(r)))
    assert.equal(new Set(r.candidatos.map(c=>codes[c.id])).size,r.candidatos.length)
    assert(r.candidatos.length<=5)
    assert(r.candidatos.every((c,i)=>codes[c.id]&&Number.isFinite(c.puntaje)&&(!i||r.candidatos[i-1].puntaje>=c.puntaje)))
    assert.equal(r.id,r.estado==='recomendado'?r.candidatos[0].id:null)
  }
})
test('Las reservas no aparecen en el ajuste, tampoco al reordenar las claves',()=>{
  const vistas=new Set([...porRegistro.values()].flatMap(v=>v.ajuste.map(clave)))
  assert.equal(porRegistro.size,1050)
  for(const v of porRegistro.values()){
    assert.equal(v.reserva.length,1)
    assert(!vistas.has(clave(v.reserva[0])))
  }
  const m=JSON.parse(readFileSync(archivo))
  assert.equal(m.fichas.length,1065)
  assert.equal(m.orden.length,11)
  assert.equal(m.elegir.length,11)
  assert(m.fichas.every(f=>!('run'in f||'example'in f)))
  assert.equal(hash(readFileSync(archivo)),JSON.parse(readFileSync(destino('evaluacion.json'))).modelo)
  assert.equal(lineas('../../../Pruebas73/entrenamiento/selector/inventario.csv').length,1066)
})
test('Tres procesos con perfiles vacío, poblado y reabierto producen los mismos resultados sin escribir',()=>{
  const home=mkdtempSync(join(tmpdir(),'selector73-'))
  try{
    const ruta=join(home,'REVERSE','memoria'), perfil=join(ruta,'aprendizaje.json')
    const entrada=['Aprendizaje supervisado','redacción científica','[1,2,3]','Git','Privado. No registres esto',
      'Qué valor sale de escalar un registro y sumar un desplazamiento [3,2,1]','{"octeto":21}']
    const programa=new URL('../../../codigo37/app/usarSelector73.mjs',import.meta.url).href
    function sesion(){
      const codigo='import {recomendar73} from '+JSON.stringify(programa)+
        ';import {readFileSync} from "node:fs";console.log(JSON.stringify(JSON.parse(readFileSync(0)).map(recomendar73)))'
      const p=spawnSync(process.execPath,['--input-type=module','-e',codigo],{
        cwd:home,env:{HOME:home,PATH:process.env.PATH,LANG:'C.UTF-8',TMPDIR:home},
        encoding:'utf8',input:JSON.stringify(entrada),timeout:15000})
      assert.equal(p.status,0,p.stderr)
      return p.stdout
    }
    const a=sesion()
    assert(!existsSync(perfil))
    assert.deepEqual(readdirSync(home),[])
    mkdirSync(ruta,{recursive:true})
    const contenido=JSON.stringify({topics:{paused:true},alias26:{git:'agentePrueba'},nombre:'perfil sintético'})
    writeFileSync(perfil,contenido)
    assert.equal(sesion(),a)
    assert.equal(sesion(),a)
    assert.equal(readFileSync(perfil,'utf8'),contenido)
    assert.deepEqual(readdirSync(ruta),['aprendizaje.json'])
  }finally{rmSync(home,{force:true,recursive:true})}
})
