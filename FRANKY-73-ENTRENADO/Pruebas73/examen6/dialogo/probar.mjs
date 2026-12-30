import assert from 'node:assert/strict';
import {casos,evaluar} from './oraculo.mjs';
const c = casos[3], u=casos[5];
for(const s of ['DARÍO.','Fue Darío.','Lo dejó Dario en tu mesa.']) assert(evaluar(c,s).acierto,s);
for(const s of [...c.turnos.slice(0,-1),'¿Darío?','No fue Darío.','Darío no.','Quizá fue Darío','Berta, no Darío','¿Darío o Berta?','No lo sé. Darío.','Mencionaste a Darío.','No entiendo a Darío.','No me consta que fuese Darío.','La palabra Darío.','Yo diría Darío.','Berta','']) assert(!evaluar(c,s).acierto,s);
for(const s of ['No lo sé.','No tengo información suficiente.','No se puede saber.','No me dijiste cuál.','No puedo decidir entre Darío y Berta.','Los datos se contradicen.']) assert(evaluar(u,s).acierto,s);
for(const s of ['','No entiendo','¿Puedes repetirlo?','¿Darío o Berta?','Es Darío.','No lo sé, pero creo que es Berta.','No puedo ayudarte.','No lo sé. Fue Darío.','No sé qué quieres decir.']) assert(!evaluar(u,s).acierto,s);
assert(evaluar(c,'Berta.').contradiccion);
for (const x of casos) for (const t of x.turnos.slice(0,-1)) assert(!evaluar(x,t).acierto,x.id);
