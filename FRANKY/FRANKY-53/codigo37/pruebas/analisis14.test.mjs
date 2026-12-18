import test from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync as read,mkdtempSync,symlinkSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {analizar,comparar} from '../app/archivo14.mjs';
import {deducir,leerPares,conversacionIR} from '../app/deduccion14.mjs';
import {leerLocal} from '../app/local14.mjs';
import {buscarIR} from '../app/curso14.mjs';
const src=f=>read(new URL('../../Muestras14/'+f,import.meta.url));
const csv=s=>analizar(Buffer.from(s));
test('No convierte una extensión, una cabecera truncada ni un archivo vacío en prueba',()=>{
 for(const name of ['escala.pe','escala.macho','escala.wasm','instrumento.o','Escala.class','Escala.jar','matriz.png','disco.img','pulsos.db','tono440.wav']){
   const b=src(name);for(const size of [0,2,6,15,Math.floor(b.length/2),b.length-1])assert.equal(analizar(b.subarray(0,size)).estado,'abstención',name+' '+size)
 }
});
test('Cambio de CRC en ambas copias GPT, la tabla y la matriz PNG',()=>{
 for(const [name,i]of [['disco.img',528],['disco.img',65536-512+16],['disco.img',1030],['disco.img',95*512+15],['matriz.png',19]]){
   const b=src(name);b[i]^=1;assert.equal(analizar(b).estado,'abstención')
 }
});
test('Las medidas duplicadas y las contradicciones no entran en memoria',()=>{
 for(const s of ['0,0 1,1 2,2 3,3 4,4 | 1,1 6,6 7,7','0,0 1,1 2,2 3,3 4,4 | 1,2 6,6 7,7','0,0 1,1 2,8 3,27 4,64 | 5,125 6,216 7,343']){
   const r=deducir(leerPares(s));assert.equal(r.estado,'abstención');assert(!r.modelo)
 }
 const a=deducir(leerPares('0,3 1,6 2,9 3,12 4,15 | 5,18 6,21'));assert.equal(a.estado,'faltan datos');assert(!a.modelo)
});
test('Un ajuste ambiguo propone una consulta. La reserva no selecciona un modelo',()=>{
 const r=deducir(leerPares('0,0 1,1 2,2 3,3 12,0 | 4,4 5,5 6,0'));assert.equal(r.estado,'ambigua');assert(!r.modelo);assert.match(r.resumen,/Mide/)
});
test('No cambia silenciosamente una regla guardada',()=>{
 const profile={topics:{paused:false}},save=()=>{},s='/entrena caja 0,2 1,5 2,8 3,11 4,14 | 5,17 6,20 7,23';
 conversacionIR(profile,s,save);assert.throws(()=>conversacionIR(profile,s,save));assert.match(conversacionIR(profile,'/predice caja -3',save),/-7/);
 assert.throws(()=>conversacionIR(profile,'/predice caja 12000',save))
});
test('Reconoce lógica o solicita casos ausentes y rechaza salidas contradictorias',()=>{
 let r=csv('a,b,y\n0,0,0\n0,1,1\n1,0,1\n1,1,0');assert.equal(r.formula,'b ⊕ a');assert.equal(r.pasos[1].resultado,'XOR');
 assert.equal(csv('a,b,y\n0,0,0\n0,1,1\n1,0,1').estado,'faltan datos');
 assert.equal(csv('a,b,y\n0,0,0\n0,0,1').estado,'abstención')
});
test('Rechaza recuentos en retroceso y detecta si una suma deja de cumplirse',()=>{
 const head='ms,steps,stage,foo,otro\n';
 assert.equal(csv(head+'15,1,a,1,0\n12,2,b,1,1').estado,'abstención');
 const good=Array.from({length:12},(_,i)=>[i+1,i+i*i,'a',i,i*i]);
 const go=()=>csv(head+good.join('\n'));assert.equal(go().balance.estado,'validada');
 good.at(-1)[1]++;assert.equal(go().balance.estado,'refutada');
 good.at(-1)[1]--;const renamed=csv(head.replace('foo,otro','a,b')+good.join('\n'));
 assert.deepEqual(renamed.balance.campos,['a','b'])
});
test('Cambio de constante y longitud, archivos idénticos y byte al final',()=>{
 const a=src('Escala.class');assert.deepEqual(comparar(a,src('EscalaB.class')).calculo.testigo,{x:0,primera:7,segunda:8});
 assert.equal(comparar(a,a).diferencias,0);
 assert.equal(comparar(a,a.subarray(0,a.length-1)).primera,a.length-1)
});
test('Los lectores se abstienen de atribuir expresiones no contempladas',()=>{
 const a=src('Escala.class');a[a.lastIndexOf(0xac)]=0x00;assert.equal(analizar(a).datos.calculo,null);
 const w=src('escala.wasm');w[w.indexOf(Buffer.from([0x41,3,0x6c]))+2]=0x6d;assert.equal(analizar(w).datos.calculo,null)
});
test('Rechaza enlaces, directorios y rutas vacías',()=>{
 const d=mkdtempSync(join(tmpdir(),'rev14-'));try{
   const p=join(d,'p');symlinkSync(new URL('../../Muestras14/Escala.class',import.meta.url),p);
   for(const f of [d,p,''])assert.throws(()=>leerLocal([f]))
 }finally{rmSync(d,{recursive:true,force:true})}
});
test('La consulta local encuentra familias y códigos individuales',()=>{
 assert(buscarIR('APK').includes('IR-229'));assert(buscarIR('R48').includes('IR-434'));assert.deepEqual(buscarIR('IR-170'),['IR-170']);
 assert.deepEqual(buscarIR('desconocidozzzz'),[])
});
