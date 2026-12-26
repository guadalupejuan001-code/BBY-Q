import {referentes61} from './referentes61.mjs'
// El interlocutor pregunta por evidencias del último trabajo o de uno anterior.
// No invoca ninguna acción, ni convierte una frase leída en una orden.
import {normal59 as norm} from './indice59.mjs'
import {breve61,region61,inferencias61} from './metodo61.mjs'
import {predecir61} from './aprenderVista61.mjs'

export const ayuda61=[
'FRANKY 70 · Mis trabajos viven en ~/REVERSE/mesa. Las entradas de muestra vienen incluidas. Escribe una línea cada vez.',
'Mira panel.png · ¿Qué dice? · ¿Dónde está volumen? · ¿Qué entiendes de eso? · Calcula la densidad · ¿Cómo lo comprobaste?',
'Compara panel.png con cambio.png · Recorta la región 1 como zona.png · Pasa panel.png a gris como gris.png',
'Cuando te pregunte «¿Qué te consta?» me refiero a «¿Cómo lo comprobaste?» · /olvida61 pregunta qué te consta',
'Mira a.png · La región 1 es una chispa · Mira b.png · La región 1 es una chispa · Mira c.png · ¿Por qué? · /guardar61',
'Vincula panel.png con panel.html · ¿Dónde dice Ver datos? · Abre donde dice Ver datos',
'Abre panel.html · ¿Qué enlaces hay? · Abre el enlace 3 · Vuelve atrás · Busca aquí masa',
'Abre https://example.org/ · Busca en Google telescopio · Descarga el enlace 1 como datos.txt',
'Importa ~/storage/downloads/captura.png · Mira captura.png · ¿Qué colores ves?',
'Crea lista.txt con "pera\\nkiwi\\npera" · Lee lista.txt · Quita duplicados · Ordena las líneas · Guarda el resultado como limpia.txt',
'Aprende este trabajo como ordenar frutas · /guardar61 · Aplica ordenar frutas a otra.txt como otra2.txt',
'Guarda el cálculo como cuenta.txt · Aprende este trabajo como medir · Aplica lo aprendido a cambio.html como otra-cuenta.txt',
'En limpia.txt cambia "pera" por "lima" y guarda como editada.txt · Haz un informe de panel.png en informe.txt',
'/mesa61 · /trabajos61 · ¿Qué hiciste? · ¿Qué aprendiste? · ¿Qué falta? · ¿Qué hiciste en el trabajo 1?',
'/memoria61 · /guardar61 · /olvida61 etiqueta chispa · /olvida61 metodo ordenar frutas · /nuevo',
'Leer páginas usa GET público. Solo envío la dirección o la búsqueda que pidas. No envío archivos, no ejecuto HTML y no uso sesiones. Para letras en capturas uso Tesseract si está disponible.'
].join('\n')

const lecciones=[
 [/^(?:que es|como funciona) (?:el )?internet$/, 'Internet conecta redes de equipos. En la web uso una dirección para pedir un recurso a un servidor. Puedo leer HTML estático y seguir enlaces que tú elijas. Prueba «Abre panel.html» sin conexión.'],
 [/^(?:(?:que es|como funciona) google|como (?:buscas|usas|se usa) (?:en )?google)$/, 'Google es un buscador. Le puedo enviar las palabras que me indiques, separar los enlaces externos que aparezcan y leer el que elijas. Un resultado es una pista. Hay que revisar la página de origen.'],
 [/^(?:(?:que es|como funciona) (?:la )?(?:web|navegacion)|(?:sabes|puedes) navegar(?: por internet)?|como navegas)$/, 'Pido la página y separo el texto y los enlaces del HTML. Si me dices «abre el enlace 2», sigo esa dirección. Un sitio que exige pulsar botones, iniciar sesión o ejecutar JavaScript puede quedar fuera de mi alcance.'],
 [/^(?:como (?:haces para ver|ves|puedes ver|interpretas (?:las )?imagenes)|(?:sabes|puedes) ver(?: (?:imagenes|una imagen|mi pantalla|la pantalla|literalmente))?|ves mi pantalla)$/, 'Puedo estudiar una imagen que me des. Agrupo píxeles parecidos, comparo contornos y busco texto con OCR local si existe. Puedo equivocarme al interpretar una forma. No tengo acceso continuo a tu pantalla ni a la cámara. Prueba «Mira panel.png».'],
 [/^(?:que es (?:el )?ocr|como lees (?:el )?texto (?:de|en) (?:las |una )?(?:imagen|imagenes|captura))$/, 'El reconocimiento óptico de caracteres intenta identificar letras en los píxeles. Uso Tesseract local si está instalado. Puede juntar palabras o confundir un 8 con un 3. Cotejo las cifras con la imagen o con el documento de origen.'],
 [/^(?:que es (?:un )?enlace|como sigues (?:un )?enlace)$/, 'Un enlace asocia un texto o una imagen con un destino. Primero te muestro adónde lleva. Solo lo sigo cuando lo pides. Una palabra en una captura no me da la dirección del enlace.'],
 [/^(?:como (?:trabajas|sabes trabajar)|(?:sabes|puedes) trabajar|que trabajos (?:haces|puedes hacer))$/, 'Puedo leer una captura o página, buscar datos, calcular con ellos, preparar un archivo y comprobar la copia. Puedes preguntarme por cada paso o enseñarme a repetir una secuencia. Escribe /ayuda61 para probarlo.'],
 [/^(?:como (?:descargas|editas|guardas)(?: un archivo| archivos)?)$/, 'Cuando me pides una descarga, leo los bytes que devuelve el servidor. Al editar preparo una copia nueva, la vuelvo a leer y comparo su contenido. Si el nombre ya existe, paro para conservar el original.']
]
export const explicarConcepto61=n=>lecciones.find(([r])=>r.test(n))?.[1]??null

const normal=x=>norm(x).replace(/^(?:y |entonces |ahora |dime )/,'')
export function explicarTrabajo61(q,eventos){
 const n=normal(q)
 if(!eventos.length)return null
 const pedido=n.match(/(?:del|en el|en|el|de|sobre el) trabajo (\d+)$/)
 const t=pedido?eventos.find(e=>e.id===+pedido[1]):eventos.at(-1)
 if(!t)return 'No tengo ese trabajo en los últimos registros de esta conversación.'
 const s=(pedido?n.slice(0,pedido.index).trim():n)
   .replace(/^(que (?:hiciste|haces|cambiaste|has hecho)|como (?:lo )?hiciste) (?:con|en|a|de) (?:mi|la|el|tu|esa|ese|esta|este) .+$/,'$1')
 if(/^(?:pudiste|lograste|conseguiste|si pudiste|si lograste|fue posible|se pudo) (?:ver|leer|abrir|guardar|crear|editar|descargar|medir|interpretar|encontrar|calcular|procesar|entrar|comparar)\b/.test(s))return (t.fallo?'No. ':'El último trabajo registrado fue «'+t.nombre+'». ')+t.resumen
 if(t.fallo&&/\b(?:aclar|precis|especific|necesit|correg|arregl|como lo hago|que hago|que te digo|que falta)\w*/.test(s))return t.motivo+' '+(t.sigue||'')
 if(t.recibo&&/original|intacto|sobrescri|fuente.*cambio|cambiaste.*(primero|anterior)/.test(s))return t.prueba
 if(/^(?:como (?:llegaste|arribaste|llegas) (?:a|al) |como (?:sabes|verificaste|comprobaste) que |de donde (?:salen|sacaste) (?:esos|los) |en que te basas|como lo calculaste|pruebalo|justifica|como sacaste|como te diste cuenta|demuestra)/.test(s))return (t.prueba||t.resumen)+' '+(t.limite||'')
 const evidencia=t.prueba||'Aún no tengo evidencia suficiente para confirmar el resultado.'
 if(/^(?:como (?:lo )?(?:sabes|supiste|comprobaste|verificaste|confirmaste|validaste|demuestras)|que (?:evidencia|prueba)s? (?:tienes|hay|usaste)|que (?:verificaste|comprobaste)|(?:estas|es) segur[oa]|de donde (?:sacaste|sale|salio) (?:eso|ese dato|ese numero|esos numeros|esa cifra|ese valor|el dato|la respuesta|ese resultado)|muestra(?:me)? (?:la )?(?:evidencia|prueba))$/.test(s))return evidencia+(t.limite?' '+t.limite:'')
 if(/^(?:que (?:hiciste|acabas de hacer|estabas haciendo|paso|has hecho|haces|estas haciendo|cambiaste|hiciste con el archivo)(?: ahora| aqui| exactamente| con eso| en este trabajo| en el ultimo trabajo)?|explicame (?:que|lo que) (?:hiciste|haces)|como (?:lo )?hiciste|explicame(?: el proceso| los pasos|lo| paso a paso)?|que pasos seguiste|resume tu trabajo)$/.test(s)||pedido&&!s)return 'Trabajo '+t.id+' · '+t.nombre+'. '+(t.pasos.length?'Pasos que completé · '+t.pasos.join(' → ')+'. ':'')+t.resumen
 if(/^(?:que (?:aprendiste|has aprendido|te quedo)(?: de (?:esto|eso|aqui|este trabajo)| con (?:esto|este trabajo)| hoy)?|que (?:recordaras|vas a recordar))$/.test(s))return t.aprendi||'En este paso no incorporé una regla nueva. '+t.resumen
 if(/^(?:que (?:te )?(?:falta|limites tienes|no sabes|no puedes ver|no pudiste hacer)|que (?:pudo|puede) (?:fallar|salir mal)|puedes equivocarte|en que (?:dudas|puedes fallar))$/.test(s))return t.limite||'La prueba solo cubre esta entrada. '+evidencia
 if(/^(?:que (?:sigue|harias despues)|ahora que|cual es el siguiente paso|como seguimos)$/.test(s))return t.sigue||'Puedo volver a leer el resultado y compararlo con la fuente.'
 if(/^(?:por que(?: (?:lo hiciste|piensas eso|dices eso|crees eso|fallo|no pudiste|no funciono|no lo hiciste))?|cual (?:es|fue) el problema|que fallo|explicame por que)$/.test(s))return t.motivo||evidencia
 if(/^(?:lo lograste|funciono|terminaste|pudiste|ya quedo|lo hiciste)$/.test(s))return (t.fallo?'No. ':'Sí. ')+t.resumen
 if(/^(?:donde (?:lo |la )?(?:guardaste|quedo|dejaste)|que archivo (?:creaste|guardaste))$/.test(s))return t.recibo?'En ~/REVERSE/mesa/'+t.recibo.nombre+'. '+evidencia:'Este paso no generó ningún archivo.'
 return null
}
export function ubicacion61(v,busca){
 const t=norm(busca),p=t.replaceAll(' ','')
 if(!p)return null
 let candidatos=[]
 for(let i=0;i<v.palabras.length;i++){
   let z=''
   for(let j=i;j<Math.min(i+7,v.palabras.length);j++){
     const s=v.palabras[j];z+=norm(s.texto).replaceAll(' ','')
     if(z===p){
       const a=v.palabras.slice(i,j+1)
       const x=Math.min(...a.map(o=>o.x)),y=Math.min(...a.map(o=>o.y)),fin=Math.max(...a.map(o=>o.x+o.ancho)),abajo=Math.max(...a.map(o=>o.y+o.alto))
       if(a.every(o=>Math.abs(o.y-y)<=Math.max(o.alto,a[0].alto)))candidatos.push('«'+a.map(o=>o.texto).join(' ')+'» '+a[0].ubicacion+', desde ('+x+', '+y+'), caja '+(fin-x)+' × '+(abajo-y)+' px. Confianza mínima de OCR '+Math.floor(Math.min(...a.map(o=>o.confianza)))+'/100.')
       break
     }
     if(!p.startsWith(z))break
   }
 }
 if(candidatos.length)return candidatos.slice(0,4).join(' ')+' El origen es la esquina superior izquierda.'
 return null
}
function claveForma(s){return norm(s).replace(/(?:es|s)$/,'').replace(/(?:roj|negr|blanc|amarill|morad|cuadrad|redond)a$/,'$&').replace(/^(roj|negr|blanc|amarill|morad|cuadrad|redond)a$/,'$1o').replace('redondo','circulo')}
function seleccion(d,t){
 const a=norm(t).split(' ').filter(x=>!['el','la','las','los','un','una','zona','region','figura','forma','de','color','numero','que','hay','ves','son','en','imagen','cuantas','cuantos','con','cuadro','objeto'].includes(x))
 const pred=predecir61(d.vocabulario,d.vista.regiones)
 return d.vista.regiones.filter((r,i)=>{
   const rasgos=[String(i+1),norm(r.color),norm(r.forma),...pred.filter(x=>x.indice===i+1).flatMap(x=>norm(x.etiqueta).split(' '))]
   return a.length&&a.every(x=>rasgos.some(y=>x===y||x===y+'s'||x===y+'es'||claveForma(x)===y))
 })
}
export function preguntarVista61(d,q){
 const v=d.vista
 if(!v)return null
 const n=normal(q)
 if(/(?:que colores|de que color) (?:son|tienen) (?:las |los )?(?:figuras|zonas|regiones|objetos|formas)/.test(n))return v.regiones.slice(0,8).map(r=>region61(r,r.id)).join(' ')||'No distinguí regiones.'
 const seleccionada=referentes61(d,n)
 if(seleccionada)return seleccionada
 if(/^(?:que (?:ves|observas|formas ves|detectaste|notaste|viste)|describe(?:me)? (?:la |esta )?(?:imagen|captura)|que hay en (?:la |esta )?(?:imagen|captura)|vuelve a mirar)$/.test(n))return [v.resumen,inferencias61(d)].filter(Boolean).join(' ')
 if(/^(?:de que color es el fondo|que color (?:predomina|tiene el fondo))$/.test(n))return 'En el borde predomina el '+v.fondo+'. En la imagen completa el color más frecuente es '+(v.colores[0]?.color||'indeterminado')+'.'
 if(/(?:que colores|de que colores|cuantos colores|colores hay|dime los colores|^colores$)/.test(n))return 'Por proporción de píxeles · '+v.colores.map(c=>c.color+' '+c.porcentaje+' %').join(', ')+'. Son categorías aproximadas de color.'
 if(/^(?:que (?:forma|color) (?:tiene|es)|de que color es|describe(?:me)?|donde (?:esta|queda|estan|dice|pone|ves)|ubica|localiza|busca la palabra|en que parte esta|que dice(?: en)?|que hay en) /.test(n)){
   let t=n.replace(/^(?:que (?:forma|color) (?:tiene|es)|de que color es|describe(?:me)?|donde (?:esta|queda|estan|dice|pone|ves)|ubica|localiza|busca la palabra|en que parte esta|que dice(?: en)?|que hay en) /,'').replace(/^(?:(?:en )?la palabra|el texto|el boton|la etiqueta) /,'')
   const u=ubicacion61(v,t)
   if(u&&/^(?:donde|ubica|busca|localiza|en que)/.test(n)&&!/^((?:el|la) )?(?:region|zona) /.test(t))return u
   const a=seleccion(d,t)
   if(a.length)return a.slice(0,5).map(r=>{
     const dentro=v.palabras.filter(o=>o.region===r.id).map(o=>o.texto).join(' ')
     return region61(r,r.id)+(dentro?' El OCR sugiere «'+breve61(dentro)+'».':'')
   }).join(' ')
   if(/(?:region|zona|imagen|captura|palabra|boton|^donde (?:esta|dice|pone))/.test(n))return 'No pude localizar «'+t+'» con suficiente evidencia en esta imagen. '+v.ocr+'.'
 }
 if(/^(?:cuantas (?:formas|figuras|zonas|regiones)(?: (?:hay|ves|detectaste|son))?|muestrame las regiones|lista las regiones|que figuras hay)$/.test(n))return 'Separé '+v.candidatos+' zonas. '+v.regiones.slice(0,10).map((r,i)=>region61(r,i+1)).join(' ')
 if(/^cuant[ao]s /.test(n)&&/(?:\bves\b|circulos?|cuadrados?|rectangulos?|triangulos?|elipses?|regiones|figuras|zonas|en la imagen)/.test(n))return 'Entre las regiones medidas encuentro '+seleccion(d,n).length+' que coinciden.'
 if(/(?:izquierda|derecha|arriba|abajo|encima|debajo|posiciones|como (?:estan|se distribuyen)|relacion espacial)/.test(n)){
   if(/(?:izquierda|derecha|arriba|abajo)/.test(n)&&!/(?: de |respecto|que la )/.test(n)&&v.regiones.length){
     const eje=/izquierda|derecha/.test(n)?'x':'y',ord=/izquierda|arriba/.test(n)?1:-1
     const a=[...v.regiones].sort((r,s)=>ord*(r.centro[eje]-s.centro[eje]))
     if(a.length>1&&a[0].centro[eje]!==a[1].centro[eje])return 'Por la posición de los centros, la más extrema en esa dirección es la '+region61(a[0],a[0].id).replace('Región','región')
   }
   return v.relaciones.slice(0,5).join(' ')||'No tengo una separación clara entre esas zonas.'
 }
 if(/^(?:que (?:reconoces|etiquetas|nombres)|reconoces algo|como se llama|que crees que es|cual es|ves (?:un|una) )/.test(n))return inferencias61(d)||'No tengo ejemplos compatibles suficientes para proponer un nombre. Puedes decirme «La región 1 es una chispa».'
 if(/(?:persona|gato|perro|humano|retrato|paisaje|objeto real|cara de|marca es|quien aparece)/.test(n))return 'Las formas y el texto no bastan para identificar con fiabilidad personas, escenas u objetos naturales.'
 return null
}
