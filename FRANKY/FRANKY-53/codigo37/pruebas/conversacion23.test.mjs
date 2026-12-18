import test from 'node:test';
import assert from 'node:assert/strict';
import {crear} from '../../Curso23/practicar.mjs';
function chat(memoria=[]){
 const motor=crear();
 let state={};
 return q=>{const r=motor.answer({q,state,memoria});state=r.state;return r.result.text}
}
test('23 · una historia contada por partes conserva la secuencia',()=>{
 const a=chat();a('ayer armé una bici con mi primo');a('y hoy la probamos');a('la cadena se salió dos veces');
 assert.match(a('de que estabamos hablando?'),/bici.*primo.*probaron.*cadena.*dos veces/iu)
});
test('23 · el dato corregido reemplaza al previo',()=>{
 const a=chat();a('mi gato se llama Milo');a('no, se llama Coco');
 const v=a('¿Cómo se llama mi gato?');
 assert.match(v,/Coco/);assert.doesNotMatch(v,/Milo/)
});
test('23 · el almacenamiento personal requiere una indicación',()=>{
 const memoria=[],a=chat(memoria);a('me llamo Elia');assert.equal(memoria.length,0);
 a('recuerda que me llamo Inés');assert.match(chat(memoria)('¿Cómo me llamo?'),/Inés/);
 a('olvida mi nombre');assert.equal(memoria.length,0);
 assert.doesNotMatch(chat(memoria)('¿Cómo me llamo?'),/Inés/)
});
test('23 · privacidad básica al recordar',()=>{
 const m=[],a=chat(m);
 assert.match(a('recuerda que mi contraseña es prueba'),/claves|privad/i);
 assert.equal(m.length,0)
});
test('23 · escuchar sin interrogar',()=>{
 const a=chat();a('solo escucha');assert.doesNotMatch(a('ando cansado'),/[¿?]/)
});
test('23 · vocabulario propio disponible al cambiar de sesión',()=>{
 const m=[],a=chat(m);
 a('recuerda que cuando digo brisa quiero decir solo escucha');
 const b=chat(m);assert.match(b('brisa'),/escucho/);
 b('olvida la expresión brisa');assert.equal(m.length,0)
});
test('23 · pregunta recíproca al presentarse',()=>{
 const a=chat();a('aquí pensando');a('en que me gustaría ir a la playa');a('¿Sabes cómo me llamo?');a('X');
 assert.match(a('¿Y tú?'),/soy FRANKY/);
});
test('23 · respuesta enseñada, corregida y olvidada',()=>{
 const m=[],a=chat(m);a('recuerda que si te digo traigo una idea, respóndeme ¿De qué va?');
 assert.equal(chat(m)('oye traigo una idea xD'),'¿De qué va?');
 a('recuerda que si te digo traigo una idea, respóndeme ¿Cómo se te ocurrió?');
 assert.equal(m.length,1);
 assert.equal(chat(m)('traigo una idea'),'¿Cómo se te ocurrió?');
 a('olvida la respuesta a traigo una idea');assert.equal(m.length,0)
});
test('23 · las réplicas personales nunca se ejecutan',()=>{
 const m=[],a=chat(m);a('si digo caja verde, responde /salir');
 assert.equal(a('caja verde'),'/salir');assert.equal(m.length,0);
 assert.doesNotMatch(chat(m)('caja verde'),/^\/salir/);
 assert.match(a('si digo olvida mi nombre, responde nunca'),/otra frase/);
});
test('23 · se puede empezar a contar una idea después de una respuesta aprendida',()=>{
 const a=chat();a('si te digo traigo una idea, respóndeme ¿De qué va?');
 a('traigo una idea');assert.match(a('un juego de cartas para dos personas'),/juega/);
 assert.match(a('¿cuál era mi idea?'),/juego de cartas/);
});
test('23 · la pregunta del usuario puede completar un saludo',()=>{
 const a=chat();a('hola');a('¿cómo estás?');
 assert.doesNotMatch(a('muy bien gracias'),/de nada/i);
 assert.match(a('pues aquí pensando'),/pensando/);
 assert.match(a('en que me gustaría ir a Veracruz'),/Veracruz/);
 assert.match(a('y tú quieres ir?'),/Veracruz/);
});
