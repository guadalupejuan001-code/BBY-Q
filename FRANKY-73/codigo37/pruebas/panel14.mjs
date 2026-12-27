// Prueba sin navegador del JS empaquetado con una interfaz DOM mínima.
// No mide maquetación visual ni reproduce las peculiaridades de Android.
import vm from 'node:vm';
import {readFileSync as read} from 'node:fs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const html=read(new URL('../../REVERSE-24-Laboratorio.html',import.meta.url),'utf8');
const script=html.split('<script>')[1].split('</script>')[0],els=new Map();
class Element{
 constructor(tag){this.tag=tag;this.children=[];this._text='';this.value='';this.dataset={};this.style={};this.files=[];this.classList={remove(){},add(){}}}
 get firstChild(){return this.children[0]}get lastChild(){return this.children.at(-1)}
 get valueAsNumber(){return Number(this.value)}
 set textContent(v){this.children=[];this._text=String(v)}
 get textContent(){return this._text+this.children.map(c=>c.textContent||'').join(' ')}
 append(...items){for(const item of items){this.children.push(item);item.parent=this}}
 setAttribute(name,v){this[name]=v}
 replaceChildren(...items){this._text='';this.children=[];this.append(...items)}
 remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}
 scrollIntoView(){}
 querySelector(){return null}
}
class Option extends Element{constructor(t,v){super('option');this.textContent=t;this.value=v}}
for(const [,tag,k]of html.split('<script>')[0].matchAll(/<(\w+)\b[^>]*\sid="([^"]+)"/g)){
 assert(!els.has(k),k);els.set(k,new Element(tag))
}
const get=k=>{assert(els.has(k),k);return els.get(k)};
get('filter').value='all';get('future14').value='27';
const env=vm.createContext({innerWidth:390,console,TextEncoder,TextDecoder,atob,Uint8Array,DataView,Option,structuredClone,document:{getElementById:get,createElement:x=>new Element(x),createElementNS:(_,x)=>new Element(x),createTextNode:x=>({textContent:x}),querySelector(){return null}}});
const execute=s=>vm.runInContext(s,env,{timeout:20000});
execute(script);
const pruebas22={casos:0,pasos:0,libres:0};
for(let i=0;i<7;++i){
 get('caso22').value=String(i);get('caso22').onchange();
 pruebas22.casos++;
 for(let j=1;j<=Number(get('paso22').max);j++){
  get('paso22').value=String(j);get('paso22').oninput();
  assert.equal(get('y22').textContent,get('real22').textContent);
  for(const el of get('lienzo22').children)for(const k of ['x1','y1','x2','y2','cx','cy'])if(k in el)assert(Number.isFinite(Number(el[k])));
  pruebas22.pasos++;
 }
 get('rama22').value='0 1 0 1';
 get('prueba22').onclick();
 assert.equal(get('real22').textContent,'—');
 get('prev22').onclick();assert.equal(get('paso22').value,'3');
 get('next22').onclick();assert.equal(get('paso22').value,'4');
 get('rama22').value='99';
 get('prueba22').onclick();
 assert.match(get('mensaje22').textContent,/Escribe/);
 pruebas22.libres++;
}
get('fallo22').onclick();assert.equal(get('y22').textContent,'28');assert.equal(get('real22').textContent,'30');
get('alternar22').onclick();assert.equal(get('y22').textContent,'30');
get('plan22').onclick();get('caso22').value='0';get('caso22').onchange();
assert.equal(get('sol21').textContent,'[-5, 8, 2]');
assert.match(get('contador21').textContent,/3 \/ 3/);
get('antes21').onclick();assert.match(get('contador21').textContent,/1 \/ 3/);
get('despues21').onclick();
for(let i=0;i<8;i++){
  get('t21').value=String(i);get('t21').oninput();assert.match(get('contador21').textContent,/3 \/ 3/);
}
get('radio21').value='7';get('radio21').oninput();assert.equal(get('sol21').textContent,'Sin solución');
get('cubo21').onclick();
for (const v of ['XWYZ','XYZW','XZYW']){
  get('plano21').value=v;get('plano21').onchange();
  assert.equal(get('lienzo21').children.filter(t=>t.tag==='circle').length,16);
  for(const a of [-180,-93,0,63,90,180]){
    get('ang21').value=String(a);get('ang21').oninput();
    for(const u of get('lienzo21').children)for(const k of ['x1','y1','x2','y2','cx','cy'])if(k in u)assert(Number.isFinite(Number(u[k])));
  }
}
get('corte21').onclick();
for (const [n,m] of [[0,'6 vértices · 12 aristas'],[1,'12 vértices · 18 aristas'],[-3,'4 vértices · 6 aristas'],[4,'1 vértice · 0 aristas']]){
 get('altura21').value=String(n);get('altura21').oninput();assert.equal(get('contador21').textContent,m);
}
get('plan21').onclick();get('reset21').onclick();
for(let i=1;i<=20;i++){get('experimento21').value='C'+String(i).padStart(2,'0');get('experimento21').onchange();assert(get('formula21').textContent)}
const pruebas21={escenas:8,giros:18,cortes:4,retos:20};
assert.equal(get('reto20').children.length,45);
get('destapar20').onclick();
assert.match(get('regla20').textContent,/120000000000/);
assert.match(get('marca20').textContent,/506 → 512/);
const marcas20={completas:0,abstenciones:0,errores:0};
for(let i=0;i<45;i++){
 get('reto20').value=String(i);get('reto20').onchange();
 assert(get('secreto20').hidden);get('mas20').onclick();get('destapar20').onclick();
 const nota=get('marca20').textContent;
 if(nota.startsWith('Se abstuvo'))marcas20.abstenciones++;
 else if(nota.startsWith('Sin errores'))marcas20.completas++;
 else marcas20.errores++;
 get('apuesta20').value=get('pReal20').textContent;get('destapar20').onclick();
 assert.match(get('acierto20').textContent,/Acertaste/);get('volver20').onclick();
 assert(get('secreto20').hidden);
}
assert.deepEqual(marcas20,{completas:30,abstenciones:6,errores:9});
get('otro20').onclick();assert.equal(get('reto20').value,'0');
const pantalla19=[];
for(let nivel=1;nivel<=10;nivel++){
 get('lesson19').value=String(nivel);get('lesson19').onchange();
 assert.notEqual(get('resValor19').textContent,'Revisa el ejemplo',nivel+' '+get('nota19').textContent);
 pantalla19.push(get('resValor19').textContent);
}
assert.equal(pantalla19[9],'63 vueltas');
assert.match(get('nota19').textContent,/18446744073709551614/);
assert.equal(pantalla19[8],'1000000 vueltas');
assert.equal(pantalla19[5],'1 pulso');
get('input19').value='0, 1, 18446744073709551615, 100';get('run19').onclick();
assert.match(get('nota19').textContent,/Agotó la cuota/);
get('lesson19').value='8';get('lesson19').onchange();
for(let i=0;i<85;i++){get('input19').value=String(i);get('run19').onclick();assert.match(get('nota19').textContent,/Coincide/)}
get('lesson19').value='3';get('lesson19').onchange();get('input19').value='1920,1080,7680';get('run19').onclick();assert.equal(get('resValor19').textContent,'Aceptado');
get('lesson19').value='10';get('lesson19').onchange();

assert(!get('chat').hidden);get('modeCode').onclick();
assert(!get('code15').hidden);
assert.match(get('result18').textContent,/Norte\s+95/);
get('cpu18').onclick();assert.match(get('result18').textContent,/23860049059/);
get('lang18').value='js';get('lang18').onchange();assert.match(get('codigo18').textContent,/export function resolver/);
get('input18').value='128';get('input18').onchange();assert.match(get('nota18').textContent,/99 filas/);
get('mediana18').onclick();assert.match(get('result18').textContent,/A\s+11/);
get('texto18').value='[{}]';get('texto18').oninput();assert(get('descarga18').disabled);get('aplicar18').onclick();assert.match(get('result18').textContent,/Falta/);
get('ventas18').onclick();assert(!get('descarga18').disabled);
get('tick18').value='1';get('tick18').oninput();assert.match(get('informe18').textContent,/oculta/);
get('tick18').value='300';get('tick18').oninput();assert.equal(get('valorBien18').textContent,'211');
execute('send("/datos python suma [importe] por [tienda]")');assert.match(get('log').lastChild.textContent,/def resolver/);
execute('send("/probar-datos ventas")');assert.match(get('log').lastChild.textContent,/165/);
get('modeWin').onclick();
assert(!get('win16').hidden);
assert.match(get('hallazgo17').textContent,/1640/);assert(get('vercpp17').hidden);
get('paso17').onclick();assert.match(get('hallazgo17').textContent,/44/);get('todo17').onclick();assert.match(get('hallazgo17').textContent,/ADC AL, 0/);
assert.match(get('solucion17').textContent,/Alu reconstruida/);
get('caso17').value='2';get('caso17').onchange();get('todo17').onclick();assert.match(get('hallazgo17').textContent,/39 opciones/);
get('mias17').value='[[0,1,1,0],[0,1,2,0]]';get('analiza17').onclick();assert.match(get('hallazgo17').textContent,/Ningún programa/);assert(get('vercpp17').hidden);
get('cero17').onclick();
assert.match(get('salidas17').textContent,/Última salida 2/);
assert.match(get('error17').textContent,/Predije 0/);
get('quitar17').onclick();assert.match(get('salidas17').textContent,/Última salida 0/);
get('siguiente17').onclick();assert.match(get('error17').textContent,/2 de 7/);
get('equipo17').value='teclado';get('equipo17').onchange();assert.equal(get('acciones17').children.length,10);
get('limpiar17').onclick();get('acciones17').children[0].onclick();assert.match(get('salidas17').textContent,/activar/);
assert.match(get('valor17').textContent,/0x80/);assert.equal(get('bits17').children.length,8);
get('acarreo17').onclick();assert.match(get('flags17').textContent,/CF\s+1/);
get('comparar17').onclick();assert.match(get('regla17').textContent,/conserva el acumulador/);
get('ajustar17').onclick();assert.match(get('deduccion17').textContent,/Una regla compatible/);
get('a17').value='256';get('calcular17').onclick();assert.match(get('valor17').textContent,/sin signo/);
assert.match(get('cppAlu17').textContent,/op_ADC/);
get('signo17').onclick();
assert.match(get('wEvidence').textContent,/5610004/);
get('wRun').value='128';get('wRun').onchange();
assert.match(get('wEvidence').textContent,/5670000/);
get('wEbs').onclick();assert(get('wFig').hidden);
get('wQuery').value='por que 512 bits y no 256';get('wAsk').onclick();
assert.match(get('wLesson').textContent,/QRAM/);
get('wMod').value='8';get('wMod').onchange();
assert.equal(get('wResult').textContent,'Resultado · 1');
get('wValues').value='1920 1080 7679';get('wTry').onclick();
assert.equal(get('wResult').textContent,'Resultado · 0');
get('modeCode').onclick();
assert(!get('code15').hidden);
const results15=[];
for(let i=0;i<6;i++){
 get('samples15').children[i].onclick();results15.push(get('out15').textContent);
 for(const l of ['c','js','python']){
   get('lang15').value=l;get('lang15').onchange();
   assert(get('view15').textContent.includes(({python:'def resolver(',js:'export function resolver(',c:'int resolver('})[l]),get('view15').textContent.slice(0,100))
 }
}
assert.deepEqual(results15,['20','[8,7,3]','3048','[6,9,12]','3','17'].map(v=>'Resultado · '+v));
get('repair15').onclick();assert(get('reason15').textContent.includes('debía dar 20'),get('reason15').textContent);
get('intent15').value='genera un sistema operativo entero';get('generate15').onclick();assert(get('download15').disabled);
execute("send('/coding')");assert(get('log').lastChild.textContent.includes('10668'));
get('modeIR').onclick();
assert(!get('ir14').hidden);
assert.match(get('result14').textContent,/3x²/);
get('future14').value='5';get('future14').oninput();assert.match(get('prediction14').textContent,/121/);
let demos=[];
for(const [i,k] of ['3x²','mín(','3x + 7','7 y 8','⊕','Volumen'].entries()){
 get('cases14').children[i].onclick();const r=JSON.parse(get('json14').textContent);
 assert((r.formula||r.resumen).includes(k),r.resumen);demos.push(r.resumen)
}
function file(name){return {name,size:1,arrayBuffer:async()=>Uint8Array.from(read(new URL('../../Muestras14/'+name,import.meta.url))).buffer}}
get('file14').files=[file('tono440.wav')];await get('read14').onclick();assert.match(get('explain14').textContent,/440/);
get('file14').files=[file('Escala.class')];get('other14').files=[file('escala.wasm')];await get('read14').onclick();assert.match(get('explain14').textContent,/3x \+ 7/);
const res=JSON.parse(read(new URL('casos48.json',import.meta.url)));
let n=0;
for(const [k,result]of Object.entries(res)){
 get('family14').value=k;get('family14').onchange();get('solve14').onclick();
 assert(get('worked14').textContent.includes('Resultado'));
 assert.deepEqual(JSON.parse(execute('JSON.stringify(practicar("'+k+'").resultado)')),result);
 for(const choice of get('skill14').children){
    get('skill14').value=choice.value;get('skill14').onchange();get('open14').onclick();
    assert(get('code').textContent.includes(choice.value));assert(get('answer').textContent.includes('Resultado'),choice.value+' '+get('answer').textContent);n++
 }
}
assert.equal(n,440);
get('modeChat').onclick();
for(const [q,match]of [['/practica R02','46'],['/inversa ELF','R08'],['/entrena alfa 0,2 1,5 2,8 3,11 4,14 | 5,17 6,20 7,23','Guardé'],['/predice alfa 12','38'],['/ejemplo plan:mover','7'],['/bell','entrelazado']]){
 execute('send('+JSON.stringify(q)+')');assert(get('log').lastChild.textContent.includes(match),get('log').lastChild.textContent)
}
const ref=JSON.parse(read(new URL('referencia.json',import.meta.url)));
env.reference=ref;
let bench=execute('(()=>{let n=0;const norm=v=>JSON.stringify(v,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b))):x);for(let [k,rows]of Object.entries(reference))for(const [x,[s,y]]of rows){const r=genesis13.run(k,x),v=r.status==="answer"?r.value:r.missing??[];if(r.status!==s||norm(v)!==norm(y)&&!(k.startsWith("q12:")&&Math.abs(v-y)<1e-14))throw Error(k);n++}return n})()');
assert.equal(bench,32010);
console.log(JSON.stringify({pruebas22,pruebas21,marcas20,entorno:'Node.js con DOM simulado. No prueba la representación visual.',sha256:createHash('sha256').update(html).digest('hex'),pantalla19,results15,demos,lecturaSimulada:2,familias:48,ejemplos:n,regresion:bench},null,2))
