import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDesk,search} from '../app/taller13.mjs';
import {cards,portable,total,run,circuit,resolveId,codes} from '../app/genesis13.mjs';
import {challengeText} from '../app/reto13.mjs';
import {chain,matchFields} from '../app/combinacion13.mjs';
import {createAudit} from '../app/observa/autocritica.mjs';
import {analyze} from '../app/observa/analisis.mjs';
import {demo,demos} from '../app/observa/ejemplos.mjs';
import {mkdtempSync,rmSync,readFileSync}from'node:fs';
import {join}from'node:path';
import {tmpdir}from'node:os';
import {loadPolicies,persist}from'../app/observa/interpretar.mjs';
function context(){
 const desk=createDesk(),profile={topics:{paused:false},retos:{}},audit=createAudit();
 const send=q=>desk.talk(q,{profile,audit,save(){},policies:[]});
 return {desk,profile,send}
}
test('Grafo completo y ejemplos ejecutables',()=>{
 assert.equal(total,1832);assert.equal(portable,1821);
 assert.equal(Object.keys(codes).length,1133);
 for(const [k,c]of Object.entries(cards)){
   assert.equal(resolveId(k),k);
   assert(c.deps.every(d=>Object.hasOwn(cards,d)));
   if(c.run)assert.equal(run(k,c.example).status,'answer',k);
   else assert.equal(run(k,{}).status,'abstain')
 }
});
test('El intérprete conserva el signo, la división entera y los límites del banco',()=>{
 assert.equal(run('VI-08',[3,4,5]).value,17);assert.equal(run('VI-08',[-3,4,5]).value,-7);
 for(const bad of [[true,2,1],[1,2,33],[-33,2,0],[2,2,0.75],[1,2]])assert.throws(()=>run('VI-08',bad));
 assert.equal(run('VI-08',{registro:2}).status,'ask');
 assert.throws(()=>run('constructor',{}))
});
test('Composición de tres modelos y replanteamiento del plazo',()=>{
 const {send}=context();
 assert.equal(search('tareas concurrentes')[0],'specialty:O06');
 const q=send('/ejemplo O06');
 assert.match(q,/adoptar ciclo/);assert.match(q,/Termina en 14/);
 assert.match(send('/limite rama_b'),/de 9 a 11/);
 assert.match(send('/porqué'),/Termina en 14/);
 assert.match(send('¿Y si la rama B tarda 16?'),/Termina en 21/);
 assert.throws(()=>send('/cambia rama_b=80'));
 assert.match(send('/porqué'),/reprogramar entrega/);
 assert.match(send('/volver'),/adoptar ciclo/);
});
test('Completar datos, detectar campos ajenos y abstenerse con alternativas',()=>{
 const {send}=context();
 assert.match(send('/usa XI-04 energia=12 calor=15'),/Falta · trabajo/);
 assert.match(send('/dato trabajo=2'),/"final":25/);
 assert.throws(()=>send('/dato otro=10'));
 assert.equal(run('XX-08',{}).status,'ask');
 const bad=run('XX-08',{conserva_anterior:false,caso_reservado:true,error_antes:8,error_despues:0});
 assert.equal(bad.value,'revertir');assert.deepEqual(bad.basis,['conserva_anterior']);
 assert.deepEqual(matchFields({a:1,b:2}).map(r=>r.key),['ir:IR-084'])
});
test('R01 obtiene señales nuevas y evita inferir con tasas inválidas',()=>{
 const {send}=context();assert.match(send('/ejemplo R01'),/informe compatible/);
 assert.throws(()=>send('/cambia {"error":{"aciertos":105}}'));
 assert.match(send('/cambia {"error":{"aciertos":90}}'),/error · ir:IR-008 → 0/);
});
test('Elige según campos explícitos y detecta la ambigüedad',()=>{
 const {send}=context();
 assert.match(send('calcula con rama_a=5 rama_b=8 barrera=2'),/Resultado · 10/);
 assert.match(send('/resuelve sin=2 sentido=5'),/No hay/);
 assert.match(send('/resuelve grupo_a=2 grupo_b=2'),/varias interpretaciones/);
});
test('La combinación conserva solo el esquema y admite nuevas entradas',()=>{
 const {send,profile}=context();
 assert.match(send('/combina calor XI-04 u q w | XI-15 @1.final s t'),/Guardé/);
 assert.match(send('/aplica calor u=40 q=15 w=11 s=3 t=4'),/"energia_libre":32/);
 assert.match(send('¿Y si t vale 6?'),/"energia_libre":26/);
 assert(!JSON.stringify(profile).includes('40'));
 assert.match(send('/aplica calor u=40 q=15 w=11 s=3'),/Falta · t/);
 assert.match(send('/dato t=4'),/"energia_libre":32/);
 assert.match(send('/borrar-combinacion calor confirmar'),/Retiré/);
 assert.throws(()=>send('/aplica calor u=10'))
});
test('Rechaza ciclos, referencias inválidas, comandos y campos no declarados',()=>{
 for(const spec of ['VI-08 @1 x a | VI-17 @1 z t','VI-08 x y a | VI-17 @1.foo z t','VI-08 x y a | VI-17 r z t','VI-08 x y a | bash @1','VI-08 x y a | VI-17 @1 3 t','VI-08 x __proto__ y | VI-17 @1 z t'])assert.throws(()=>chain(spec,{}));
 assert.equal(chain('VI-08 x y a | VI-17 @1 z t',{x:3,y:4,a:5,z:12,t:1}).value,18);
});
test('Prueba de las puertas H, CX, D y U, control de la norma y casos inválidos',()=>{
 const q=circuit({n:2,puertas:[['H',0],['CX',0,1]]});
 assert.deepEqual(q.weights,[1,0,0,1]);assert.equal(q.value.entrelazado,true);
 assert.deepEqual(circuit({n:2,puertas:[['H',1],['H',1]]}).weights,[1,0,0,0]);
 assert.deepEqual(circuit({n:1,puertas:[['U',0,1,0,0,0]]}).weights,[1,0]);
 assert.equal(circuit({n:2,puertas:[['D',0,1]]}).norm,4);
 assert.equal(circuit({n:6,puertas:[]}).weights.length,64);
 for(const e of [{n:7,puertas:[]},{n:1,estado:[0,0,0,0],puertas:[]},{n:2,puertas:[['CX',1,1]]},{n:2,puertas:[['H',-1]]},{n:2,puertas:[['H',true]]}])assert.throws(()=>circuit(e))
});
test('Reto con empate y elección de una observación que discrimina',()=>{
 const bank={};const msg=challengeText(bank,'/reto eco 1 1 1; 2 2 2; 3 3 3');
 assert.match(msg,/26 de 333/);assert.match(msg,/6 predicciones/);assert.match(msg,/1 12/);
 assert.match(challengeText(bank,'/predecir eco 1 12'),/Me abstengo/);
 const saved=JSON.stringify(bank);challengeText(bank,'/reto eco 1 12 12',true);assert.equal(JSON.stringify(bank),saved);
});
test('Contraste posterior, duplicados, retirada y resolución del conflicto',()=>{
 const bank={};const send=q=>challengeText(bank,q);
 send('/reto sol 1 1 2; 2 2 4; 3 3 6');send('/reto sol 2 3 5; 2 3 5; 2 3 5');assert.equal(bank.r_sol.hits,1);
 send('/reto sol 7 1 8; 3 2 5');assert.match(send('/predecir sol 9 4'),/→ 13/);
 send('/reto sol 9 4 12');assert.equal(bank.r_sol.retired,1);assert.match(send('/predecir sol 8 2'),/Me abstengo/);
 assert.match(send('/reto sol 9 4 13'),/Suspendí/);send('/corrige sol 9 4 13');assert.equal(bank.r_sol.hits,0);assert(!bank.r_sol.blocked)
});
test('Aprendizaje del criterio de verificación y recuperación sin retener el programa',t=>{
 const path=mkdtempSync(join(tmpdir(),'aprende13-'));t.after(()=>rmSync(path,{recursive:true,force:true}));
 const r=analyze(demo('sintaxis'),{permission:true});assert(r.training.passed);
 assert(persist(path,r,[]));const policies=loadPolicies(path);assert.equal(policies.length,1);
 assert(!readFileSync(join(path,'verificar-sintaxis.json'),'utf8').includes('suma.js'));
 assert(analyze(demo('pendiente'),{policies}).proposal)
});
test('Lector y modelos portátiles concuerdan sobre decisiones de laboratorio',()=>{
 let n=0;for(const name of demos){
   const r=analyze(demo(name));
   for(const t of r.trace)if(cards[t.id]?.run){assert.deepEqual(run(t.id,t.row).value??null,t.value,name+' '+t.id);n++}
 }assert(n>90)
});
test('Lectura local del pedido, privacidad y consulta posterior a OpenCode',()=>{
 const {send,desk}=context();desk.setReport(analyze(demo('autocritica')));
 assert.match(send('/ultimo'),/sin ejecutar|pendiente|Pendiente/);assert.match(send('/pregunta qué quedó pendiente'),/skipped|pending|claim/);
 assert.throws(()=>send('/leer password=XXXXX'));
 assert.match(send('/prompt Modifica suma.js y no modifiques suma.js.'),/incompatibles|contradic|aclarar/i);
 desk.reset();assert.match(send('/ultimo'),/Aún no/)
});
test('Recupera el referente en dos turnos y lo retira al reiniciar el hilo',()=>{
 const {send,desk}=context();
 assert.match(send('Al hablar de REVERSE usé una metáfora'),/Qué imagen/);
 assert.match(send('Dije que era un puente'),/REVERSE.*una conexión/);
 send('Al hablar de REVERSE usé una metáfora');desk.reset();
 assert(!String(send('Dije que era un puente')).includes('REVERSE'));
 assert.match(send('Me siento frustrado por el proyecto'),/Qué necesitas/);
 assert.match(send('Que me escuches'),/frustrado.*Te escucho/)
});
test('Compara cifras y permite una corrección explícita',()=>{
 const x=['La primera medición de código dio doce','En la segunda medición contamos 20'];
 assert.match(run('talk:presentar',x).value,/12 a 20.*8 unidades/);
 assert.equal(run('talk:presentar',[...x,'En la segunda medición contamos 17']).status,'abstain');
 assert.match(run('talk:presentar',[...x,'Corrijo, en la segunda medición contamos 17']).value,/12 a 17.*5 unidades/)
});
test('Una frase invierte el orden narrado sin inventar una segunda acción',()=>{
 const {send}=context();
 assert.equal(send('Antes de llevar planos a Quito llevé libros a Bogotá.'),'Llevar libros a Bogotá. Luego llevar planos a Quito.');
 assert.equal(run('phrase:imitar','Llevé planos.').status,'abstain')
});
test('Recalcula el plan al prohibir, habilitar y cambiar el precio de una acción',()=>{
 const {send}=context();assert.match(send('/ejemplo plan:mover'),/Coste total · 7/);
 assert.match(send('¿Y si bloqueo abrir?'),/Coste total · 10/);
 assert.match(send('¿Y si también bloqueo rodear?'),/Sin ruta/);
 assert.match(send('¿Y si desbloqueo abrir?'),/Coste total · 7/);
 assert.match(send('¿Y si abrir cuesta 5?'),/Coste total · 11/);
 assert.throws(()=>send('¿Y si bloqueo desconocida?'));
 assert.match(send('/volver'),/Coste total · 7/)
});
test('La composición original usa el coste real y se abstiene si no hay ruta',()=>{
 const k='compose:ruta-viajes',x=structuredClone(cards[k].example);
 assert.equal(run(k,x).value,'directo');x.escenario.bloqueadas.push('rodear');
 assert.equal(run(k,x).status,'abstain')
});
test('Elección y recorridos respetan la identidad y los nodos repetidos',()=>{
 const k='choice:sesgo',c=cards[k].example;assert.throws(()=>run(k,[c[0],c[0]]));
 const k2='paths:analogia',x=structuredClone(cards[k2].example);
 assert.deepEqual(run(k2,x).value,['B']);x.rasgo.push(...x.rasgo);
 assert.deepEqual(run(k2,x).value,['B']);assert.throws(()=>run(k2,{...x,rasgo:[[1,'B']]}))
});
test('Las secuencias se reinician. Las series verifican sus campos',()=>{
 const k='stream:anidacion';
 assert.equal(run(k,['(']).value[0],'anidado');
 assert.equal(run(k,['palabra']).value[0],'principal');
 assert.equal(run(k,['desconocido']).status,'abstain');
 assert.throws(()=>run('series:evidencia',[{tema:'X',minimo:2}]))
});
test('Lee texto estructurado y detecta anclas dobles',()=>{
 assert.equal(run('texto:fecha','14/12/2026').value,'2026-12-14');
 assert.equal(run('texto:funcion','def prueba2(a):').value,'prueba2');
 assert.equal(run('texto:equipo','equipo=Sol equipo=Luna').status,'abstain');
 assert.equal(run('texto:cambios','13 4 src/lector.mjs').value,'mjs +13 -4')
});
test('Modelos Q12, dimensiones de entrada, ceros y números no finitos',()=>{
 for(const k of Object.keys(cards).filter(k=>k.startsWith('q12:'))){
   assert.equal(run(k,Array(64).fill(0)).value,0);
   assert.throws(()=>run(k,Array(63).fill(0)));assert.throws(()=>run(k,Array(64).fill(Infinity)))
 }
});
test('Política de laboratorio, selector y generación solo con hechos conocidos',()=>{
 const k='policy:cell',x=cards[k].example;assert.equal(run(k,x).value.coste,1);
 assert.equal(run(k,{...x,inicio:x.meta}).value.pasos.length,0);
 assert.equal(run('focus:episode','Indica en qué paso fallaste').value,'rejection');
 assert.equal(run('language:english',{evento:'desconocido#0'}).status,'abstain');
 assert.equal(run('language:cursor',{pasos:4,previo:1,pregunta:'¿Y después?'}).value,2)
});
