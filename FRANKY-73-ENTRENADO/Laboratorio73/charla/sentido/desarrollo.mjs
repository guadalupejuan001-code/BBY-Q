// Medida diagnóstica reproducible y abierta. Cada serie usa un hilo nuevo.
// Se incluyen construcciones fuera del alcance para dejar visible la frontera.
import {crearSentido73} from '../../../codigo37/app/sentidoCharla73.mjs'
const pruebas=[]
function caso(grupo,turnos,campo,esperado,perfil={}){
 const c=crearSentido73(perfil,()=>{})
 let ultimo,previo=''
 for(const q of turnos){
  ultimo=c.turno(q,previo)
  previo=q
 }
 const observado=ultimo?.[campo]??null
 pruebas.push({grupo,turnos,campo,esperado,observado,acierto:observado===esperado})
}
for(const [verbo,glosa,parafrasis] of [
 ['zunear','volverlo muy ligero','volver las cajas muy ligeras'],
 ['blifar','mover algo con cuidado','mover las cajas con cuidado'],
 ['cunear','darle brillo','darles brillo a las cajas'],
 ['solmir','abrirlo por la mitad','abrir las cajas por la mitad']
]){
 for(const enunciado of ['Cuando digo '+verbo+', quiero decir '+glosa,'«'+verbo+'» significa «'+glosa+'»'])
  caso('transferencia',[enunciado,'¿Cómo dirías '+verbo+' las cajas?'],'parafrasis',parafrasis)
 caso('aclaración',['Vamos a '+verbo+' mi baúl','Lo de '+verbo+' lo digo como en la feria','Me refiero a '+glosa,'¿Y '+verbo+' las cajas?'],'parafrasis',parafrasis)
 caso('rectificación',[verbo+' significa pintarlo','Rectifico, '+verbo+' significa '+glosa,'¿Qué significa '+verbo+'?'],'significado',glosa)
}
for(const termino of ['nulear','grumear']){
 const tej='reparar una prenda',lug='explorar una calle'
 const perfil={lengua67:[{termino,significado:tej,contexto:termino+' la camisa con el hilo de coser'},
                         {termino,significado:lug,contexto:termino+' la avenida mirando el mapa'}]}
 for(const [turnos,esperado] of [
  [['Quiero '+termino+' mi camisa'],tej],
  [['Consulté el mapa del viajero','Vamos a '+termino+'lo'],lug],
  [['Tengo un mapa','¿Puedo '+termino+' la camisa?'],tej],
  [['¿Puedo '+termino+'lo?','La segunda'],lug],
  [['Estoy en la avenida','Todo esto es privado','Necesito '+termino+'lo'],''],
  [['Vamos a '+termino+' el mapa y la camisa'],''],
  [['Necesito '+termino+'lo'],'']
 ])caso('contraste',turnos,'significado',esperado,perfil)
}
for(const q of ['Quiero cantar una canción','2+2','¿Cuánto mide la plaza?','No aprendas que niso significa regalo','Me dijeron que nula significa río','¿Plumar significa pintar?'])
 caso('cesión',[q],'tipo',null)
// Estas construcciones contrastan coincidencias de léxico y comprensión.
caso('límite',['Pelar la luna, así llamamos al acto de esperar','¿Qué significa pelar la luna?'],'significado','esperar')
caso('límite',['Tiflar significa hacer que algo crezca','¿Y si ayer tiflé el árbol?'],'parafrasis','hice que el árbol creciera')
caso('límite',['Mirar al río significa descansar','¿Qué significa miré al río?'],'significado','descansar')
const grupos=[...new Set(pruebas.map(p=>p.grupo))].map(grupo=>{
 const lista=pruebas.filter(p=>p.grupo===grupo)
 return {grupo,casos:lista.length,aciertos:lista.filter(p=>p.acierto).length}
})
console.log(JSON.stringify({uso:'Desarrollo del módulo por separado. Los casos comparten estructuras y se usaron al desarrollarlo. No miden la conversación general ni son un examen independiente.',grupos,pruebas},null,1))
