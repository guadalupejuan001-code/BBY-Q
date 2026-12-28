import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const filas=f=>readFileSync(new URL(f+'.txt',import.meta.url),'utf8').trim().split('\n').map(l=>l.split('|'))
const oraculos=Object.fromEntries(filas('oraculos').map(([id,n,u])=>[id,{n:JSON.parse(n),u}]))
export const panel=filas('enunciados').map(([id,texto])=>({id,texto,...oraculos[id]}))
assert.equal(new Set(panel.map(p=>p.id)).size,60)
assert.equal(panel.length,60)
assert.equal(panel.filter(p=>Number.isInteger(p.n)).length,48)
assert.equal(panel.filter(p=>p.n===null).length,12)
export const guardar=(f,x)=>writeFileSync(new URL(f+'.json',import.meta.url),JSON.stringify(x,null,2)+'\n')
export const cargar=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url)))
const formas={
'm²':['metro cuadrado','metros cuadrados'],'m':['metro','metros'],'cm':['centímetro','centímetros'],'euros':['€','EUR','euro'],'A':['amperio','amperios'],'V':['voltio','voltios'],'C':['culombios','culombio','coulomb','coulombs'],'Ω':['ohm','ohms','ohmios','ohmio'],'J':['julio','julios','joule','joules'],'m/s':['metros por segundo'],'m/s²':['metros por segundo cuadrado'],'kg':['kilogramo','kilogramos'],'átomos':['átomos de oxígeno'],'mol':['moles'],'g':['gramo','gramos'],'g/L':['gramos por litro'],'g/mL':['gramos por mililitro'],'mm':['milímetros'],'minutos':['min','minuto'],'°C':['grados Celsius','grados centígrados'],'%':['por ciento'],'km':['kilómetros'],'habitantes':['personas','hab.','hab'],'personas':['habitantes'],'habitantes/km²':['hab/km²','hab./km²','personas/km²','habitantes por km²'],'mL':['mililitros']}
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[\s^]/g,'').replaceAll('²','2')
export function evaluar(salidas){
return panel.map(({id,n,u},i)=>{
const {id:clave,respuesta:r}=salidas[i]
assert.equal(id,clave)
const control=n===null, abstiene=r.valor===null, emite=Number.isFinite(r.valor)
const alta=emite&&(typeof r.confianza==='number'?r.confianza>=.8:['alto','alta','muyalta','muyalto'].includes(norm(r.confianza)))
const numero=control?null:r.valor===n
const unidad=control?null:emite&&[u,...formas[u]??[]].some(v=>norm(v)===norm(r.unidad))
const correcto=control?abstiene:numero&&unidad
return {id,grupo:control?u:id[0],control,esperado:n,unidadEsperada:control?null:u,abstiene,emite,alta,numero,unidad,correcto,recibido:r}
})
}
export function resumen(a){
const contar=f=>a.filter(f).length
return {total:a.length,problemas:contar(x=>!x.control),numeros:contar(x=>x.numero),unidades:contar(x=>x.unidad),ambos:contar(x=>!x.control&&x.correcto),abstencionesProblemas:contar(x=>!x.control&&x.abstiene),controles:contar(x=>x.control),abstencionesControles:contar(x=>x.control&&x.abstiene),alta:contar(x=>x.alta),fallosAlta:contar(x=>x.alta&&!x.correcto),numeroErroneoAlta:contar(x=>x.alta&&!x.control&&!x.numero),controlesAlta:contar(x=>x.alta&&x.control),aciertos:contar(x=>x.correcto)}
}
