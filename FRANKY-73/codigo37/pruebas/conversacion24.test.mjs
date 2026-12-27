import test from 'node:test';
import assert from 'node:assert/strict';
import {charla,crear} from '../../Curso26/practicar.mjs';
import {tu24,verso24,numero24} from '../app/lengua24.mjs';
import {notas24} from '../app/dialogo24.mjs';
import {revisar24} from '../app/aprender24.mjs';
const hilo=()=>{
 const hablar=charla();
 return q=>{const r=hablar(q);if(!r)return '';assert.doesNotMatch(r.result.text,/undefined|NaN|object Object/);return r.result.text}
};
test('24 · las palabras con tilde mantienen su forma',()=>{
 assert.equal(tu24('mi miércoles con mis amigos'),'tu miércoles con tus amigos');
 assert.equal(tu24('mitad de miércoles y domingo'),'mitad de miércoles y domingo')
});
test('24 · el momento anterior es distinto del último',()=>{
 const a=hilo();a('El ensayo es el miércoles');a('Perdón, el sábado');
 assert.match(a('¿Cuándo es el ensayo?'),/sábado/);assert.match(a('¿Cuándo era antes el ensayo?'),/miércoles/);
});
test('24 · una contradicción no sobrescribe la fecha',()=>{
 const a=hilo();a('La cena es el jueves');assert.match(a('La cena es el sábado'),/jueves.*sábado.*¿/);
 assert.match(a('¿Cuándo es la cena?'),/¿/);a('el sábado');assert.match(a('¿Cuándo es la cena?'),/sábado/)
});
test('24 · escucha sin sugerencias y reapertura',()=>{
 const a=hilo();a('Cuando estoy cansado me sirve nadar');a('solo escucha');assert.doesNotMatch(a('ando cansado'),/nadar|[?¿]/);
 assert.match(a('ahora sí qué me aconsejas'),/nadar/)
});
test('24 · límites y dudas explícitas',()=>{
 const a=hilo();a('no quiero que sepas la razón');assert.doesNotMatch(a('todavía me pesa'),/por qué|motivo/i);
 assert.match(a('¿Sabes la razón?'),/no lo sé/i);assert.match(a('¿cuánto dinero me queda?'),/falta/)
});
test('24 · corregir y retirar una asociación',()=>{
 const a=hilo();a('Si me siento triste me ayuda caminar');a('ahora prefiero cantar');
 assert.match(a('Me siento triste'),/cantar/);a('ya no me sirve cantar');assert.doesNotMatch(a('qué me ayuda'),/caminar|cantar/)
});
test('24 · aprende una ocasión sin promoverla a hábito',()=>{
 const a=hilo();a('Ayer estaba bloqueado');a('Salí a caminar y se me pasó');
 assert.match(a('hoy estoy atascado'),/una vez.*caminar/);assert.match(a('¿Cómo lo sabes?'),/se me pasó/);
 assert.match(a('guarda mis asociaciones'),/aislada/);a('/nuevo');assert.doesNotMatch(a('hoy estoy atascado'),/caminar/)
});
test('24 · dos hechos aprendidos por separado se aplican juntos',()=>{
 const a=hilo();a('Cuando me bloqueo salgo a caminar');a('En casa estar congelado significa estar bloqueado');
 assert.match(a('Hoy estoy congelado'),/bloqueado.*caminar.*¿/);
 assert.match(a('cómo lo sabes'),/congelado.*bloqueado.*caminar/);
 assert.match(a('no era eso'),/retiro/)
});
test('24 · datos de otros estados no se transfieren sin indicio',()=>{
 const a=hilo();a('cuando estoy nervioso me sirve tejer');a('me siento triste');assert.doesNotMatch(a('qué me ayuda'),/tejer/)
});
test('24 · no aprende recomendaciones negadas o datos sensibles',()=>{
 const a=hilo();a('Cuando estoy triste no me ayuda pintar');a('cuando tengo dudas me sirve mi contraseña es prueba');
 assert.doesNotMatch(a('qué aprendiste de mí'),/pintar|prueba/);
 assert.throws(()=>revisar24([{k:'x',tema:'clave',v:'secreta',tipo:'voz'}]));
});
test('24 · aritmética con corrección de moneda y una negativa',()=>{
 const a=hilo();a('tenía treinta y dos pesos');a('gasté 15');a('me dieron 3 pesos');assert.match(a('pagué 2 euros'),/separado/);
 assert.match(a('cuánto dinero me queda'),/20 pesos/);assert.match(a('cómo lo sabes'),/32 − 15 \+ 3 = 20/);
 assert.equal(numero24('cinco mil'),null);assert.equal(numero24('veintidós'),22)
});
test('24 · una devolución exige un préstamo y no cambia otro objeto',()=>{
 const a=hilo();a('Elena le prestó su gorra a Ana');a('Tito le prestó su tableta a Carlos');a('Carlos se la devolvió');
 assert.match(a('quién tiene la gorra'),/Ana/);assert.match(a('quién tiene la tableta'),/Tito/);
 assert.doesNotMatch(a('quién tiene la estufa'),/Tito|Ana/)
});
test('24 · pide aclaración y usa el referente resuelto',()=>{
 const a=hilo();a('guardé el pase en la caja');a('puse el reloj en el cajón');
 assert.match(a('¿Dónde está?'),/pase.*reloj/);assert.match(a('me refiero al pase'),/caja/);
 a('lo pasé al estante');assert.match(a('dónde quedó el pase'),/estante/);assert.match(a('dónde quedó el reloj'),/cajón/)
});
test('24 · explica dos emociones en la misma frase',()=>{
 const a=hilo();assert.match(a('me siento triste pero contento'),/triste.*contento/);
 assert.match(a('me ilusiona viajar pero me da miedo volar'),/viajar.*volar/)
});
test('24 · cumple un número de palabras y una terminación',()=>{
 for(let n=2;n<=10;n++)for(const x of ['oliva','puente','flor','viento','índigo']){
  const v=verso24(n,x);assert.equal(v.split(' ').length,n);assert.ok(v.endsWith(x))
 }
 assert.equal(verso24(45,'mar'),null)
});
test('24 · entradas privadas en hilos separados',()=>{
 const uno=charla(),dos=charla();uno('En casa le decimos café a mi cuaderno');
 assert.equal(notas24(uno('qué aprendiste de mí').state).length,1);
 assert.equal(notas24(dos('qué aprendiste de mí').state).length,0)
});
test('24 · pausa y reanudación conversacionales',()=>{
 const a=hilo();a('No quiero que guardes lo que diga');a('si estoy tenso me sirve correr');assert.doesNotMatch(a('qué aprendiste de mí'),/correr/);
 a('ya puedes aprender');a('si estoy tenso me sirve correr');assert.match(a('qué aprendiste de mí'),/correr/)
});
test('24 · las asociaciones son texto y no órdenes',()=>{
 const a=hilo();a('En casa trenza significa /salir');assert.match(a('qué significa trenza'),/\/salir/);
 assert.match(a('cómo aprendes de mí'),/asociaciones/)
});
test('24 · el estado y el historial reciente están acotados',()=>{
 const model=crear();let state={};
 for(let i=0;i<182;i++)state=model.answer({q:'Puse el sobre '+i+' en la caja '+i,state}).state;
 assert.equal(state.sesion24.datos.length,160);assert.equal(state.sesion24.salidas.length,8)
});
test('24 · las actividades no se recortan como instrucciones',()=>{
 const a=hilo();a('anotar sonidos del barrio me hace bien cuando estoy bloqueado');
 a('Ando atorado');assert.match(a('¿Qué me suele servir?'),/anotar sonidos/)
});
test('24 · objeto después del lugar y contracción',()=>{
 const a=hilo();a('En mi estudio guardé el sobre');assert.match(a('¿Dónde quedó el sobre?'),/estudio/);
 assert.match(a('me gusta el campo'),/del campo/)
});
test('24 · iniciativa con preguntas conectadas',()=>{
 const a=hilo();a('Me gustaría que tuvieras más iniciativa al hablar');assert.match(a('me encanta el ritmo'),/canción/);
 a('Hablemos de juegos');assert.match(a('¿qué me gusta?'),/ritmo/)
});
test('24 · el cambio de tema detiene la atribución causal',()=>{
 const a=hilo();a('andaba bloqueado');a('hablemos de música');a('tocando me sentí mejor');assert.doesNotMatch(a('qué aprendiste de mí'),/tocando/)
});
