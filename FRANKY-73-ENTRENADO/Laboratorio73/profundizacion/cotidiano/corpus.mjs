// Las etiquetas se construyen desde los roles antes de verbalizar los turnos.
// Una consulta negativa puede compartir el verbo y el sujeto con una afirmativa.
export function* corpus(n=220,semilla=730161){
 let x=semilla
 const azar=k=>((x=(Math.imul(x,1664525)+1013904223)>>>0)%k)
 function par(s){
  const xs=s.split('|'),a=xs.splice(azar(xs.length),1)[0]
  return [a,xs[azar(xs.length)]]
 }
 for(let i=0;i<n;i++){
  const [a,b]=par('Olga|Claudia|Lidia|Silvia|Belén|Nora|Lucía|Sandra|Laura|Blanca|Isabel')
  const [c,d]=par('Óscar|Hugo|Nicolás|Bruno|Paco|Lucas|Jaime|Andrés|Pedro|Aldo|Javier')
  const [t,u]=par('sofá|jardín|túnel|taller|almacén|ático|cobertizo|maletero|salón|estudio|sótano')
  const [m,l]=par('libro|periódico|paquete|plato|sobre|cepillo|disco|lápiz|abrigo|retrato')
  const [p,q]=par('rosa|azul|negro|verde|blanco|amarillo|rojo|gris|morado')
  const [h,j]=par('lunes|martes|miércoles|jueves|viernes|sábado|domingo')
  const [r,s]=par('abril|junio|enero|marzo|agosto|octubre')
  const [z,w]=par('Coria|Coímbra|Burdeos|Milán|Dénia|Torino|Pontevedra|Viena|Galdar|Marsella')
  const [v,g]=par('ocho|diez|doce|siete|once|tres|cuatro')
  const [k,y]=par('hierro|plástico|cristal|bronce|papel|yeso|acero')
  const [o,f]=par('escribe|dibuja|limpia|lava|compra|coge|prepara|lleva|pinta|vende')
  const parHistoria=(x,y)=>azar(2)?[x,y]:[y,x]
  function* casos(turnos,...preguntas){
   for(const [pregunta,valor,previa] of preguntas)yield {turnos,pregunta,valor,previa}
  }
  yield* casos(parHistoria(a+' '+o+' el '+m,c+' '+o+' el '+l),['¿Quién '+o+' el '+m+'?',a],['¿Qué '+o+' '+c+'?',l],
    ['¿Qué '+o+' '+b+'?',null],['¿Quién '+f+' el '+m+'?',null],['¿Y '+a+'?',m,'¿Qué '+o+' '+c+'?'])
  yield* casos([a+' le entregó el '+m+' a '+c+' y '+b+' le entregó el '+l+' a '+d],
   ['¿A quién dio '+a+' el '+m+'?',c],['¿Quién entregó el '+l+'?',b],['¿Qué le dio '+a+' a '+c+'?',m],
   ['¿Quién recibió el '+l+'?',d],['¿Quién recibió el '+m+' de '+b+'?',null],['¿A quién dio '+b+' el '+m+'?',null])
  yield* casos(parHistoria('El '+h+' cené con '+a+' en el '+t,'El '+j+' cené con '+b+' en el '+u),
   ['¿En qué sitio cené con '+a+'?',t],['¿Con quién cené el '+j+'?',b],['¿Qué día cené con '+a+'?',h],
   ['¿Dónde cené con '+b+' el '+h+'?',null],['¿Cuándo cené en el '+u+'?',j])
  yield* casos(['Guardé el '+m+' en el '+t+' y el '+l+' en el '+u],['¿Dónde está el '+m+'?',t],
   ['¿Qué guardé en el '+u+'?',l],['¿Qué hay en el '+t+'?',m],['¿Quién guardó el '+m+'?',null],
   ['¿Y en el '+t+'?',m,'¿Qué guardé en el '+u+'?'])
  yield* casos(['Dejé el '+m+' en el '+t,'Lo llevé al '+u],['¿Dónde está el '+m+'?',u],['¿Qué llevé al '+u+'?',m])
  yield* casos(['El '+m+' está en el '+t,'Saqué el '+m],['¿Dónde está el '+m+'?',null])
  yield* casos([a+' vive en '+z+' y '+c+' vive en '+w],['¿En qué ciudad vive '+c+'?',w],
   ['¿Quién vive en '+z+'?',a],['¿Dónde vive '+b+'?',null],['¿Y ella?',z,'¿Dónde vive '+c+'?'])
  yield* casos(parHistoria('Mi '+m+' es '+p,'Mi '+l+' es '+q),['¿De qué color es mi '+m+'?',p],['¿De qué material es el '+l+'?',null])
  yield* casos(['Mi '+m+' es de '+k+' y el '+l+' es de '+y],['¿De qué material es el '+m+'?',k],
   ['¿De qué está hecho el '+l+'?',y],['¿De qué color es mi '+l+'?',null])
  yield* casos(['El '+m+' se llama '+z+' y el '+l+' se llama '+w],['¿Cómo se llama el '+l+'?',w],['¿Cuál es el nombre del '+m+'?',z])
  yield* casos(parHistoria(a+' viaja desde '+z+' a '+w,c+' viaja desde '+w+' a '+z),
   ['¿De dónde viaja '+a+'?',z],['¿Adónde viaja '+c+'?',z],['¿Cuál es el destino de '+a+'?',w])
  yield* casos([a+' trabaja en el '+t+' en '+r,c+' trabaja en el '+u+' en '+s],['¿En qué mes trabaja '+a+'?',r],['¿En qué lugar trabaja '+c+'?',u])
  yield* casos([a+' llega a las '+v,c+' llega a las '+g],['¿A qué hora llega '+a+'?',v],['¿Quién llega a las '+g+'?',c],['¿Cuándo llega '+c+'?',g])
  yield* casos(['Mi asiento es el '+(i+100),'La fila es la '+(i+10)],['¿Cuál es el número de mi asiento?',String(i+100)],['¿Qué número tiene la fila?',String(i+10)] )
  yield* casos(['El '+h+' llegó el técnico','El '+j+' llegó la supervisora'],['¿Quién llegó el '+h+'?','técnico'],['¿Cuándo llegó la supervisora?',j])
  yield* casos([a+' vive en '+z,'Ella '+o+' el '+m,c+' '+o+' el '+l],['¿Qué '+o+' '+a+'?',m])
  yield* casos(['El '+h+' viene '+b,'El '+j+' viene '+a],['¿Quién viene el '+h+'?',b],['¿Y el '+j+'?',a,'¿Quién viene el '+h+'?'])
  yield* casos(['A '+a+' le encanta el '+m+' y a '+c+' el '+l],['¿Qué le gusta a '+c+'?',l],['¿A quién le gusta el '+m+'?',a])
  yield* casos(['Voy a pasear con '+a,c+' pasea con '+b],['¿Con quién paseo?',a],['¿Con quién pasea '+c+'?',b])
  yield* casos(['Tengo el '+m+' en el '+t],['¿Dónde he dejado el '+m+'?',t],['¿Dónde he dejado el '+l+'?',null])
  const [fruta,otra]=par('albaricoques|moras|fresas|nueces|aceitunas|cerezas|higos|manzanas')
  yield* casos(['Hay una cesta grande con '+fruta+' y otra chica con '+otra,'Elijo la chica'],
   ['¿Qué voy a comer?',otra])
  yield* casos(['Hay una cesta grande con '+fruta+' y otra chica con '+otra,'Elijo la grande'],
   ['¿Qué voy a comer?',fruta])
  yield* casos([a+' le prestó el '+m+' a '+c,c+' le prestó el '+l+' a '+a],['¿Qué prestó '+c+'?',l],['¿Qué prestó '+a+'?',m],
   ['¿A quién le prestó '+c+' el '+l+'?',a],['¿Quién prestó el '+m+' a '+c+'?',a])
  yield* casos(['El '+m+' está en el '+t,'El '+l+' está en el '+u,'Intercambiaron sus lugares'],
   ['¿Dónde está el '+m+'?',u],['¿Dónde está el '+l+'?',t])
  yield* casos([a+' '+o+' el '+m,c+' '+f+' el '+l],['¿Qué '+o+' '+c+'?',null],['¿Qué '+f+' '+a+'?',null])
 }
}
export function preparar({turnos}){
 return turnos.flatMap((t,i)=>t.split(/[.!;]/u).map(x=>x.trim()).filter(Boolean).map((s,j)=>({s,i:i+1,j:j+1})))
}
