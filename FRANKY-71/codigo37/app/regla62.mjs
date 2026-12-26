// Una oración se separa en condición, propiedad esperada y observación.
// Se admite vocabulario nuevo. Compartir una categoría no implica compartir
// otras propiedades, y la falta de una afirmación no equivale a una negación.
import {estadoPrevisto63} from './historias63.mjs'
import {sustantivo56} from './numero56.mjs'
import {normal59 as n} from './indice59.mjs'
const colores=new Set('azul rojo verde amarillo morado blanco negro marron anaranjado naranja rosa violeta magenta lila gris dorado plateado turquesa celeste purpura cafe beige cian violeta granate escarlata'.split(' '))
const femenino='roja amarilla morada blanca negra anaranjada dorada plateada alta baja abierta cerrada encendida apagada redonda cuadrada triangular vacia llena seca mojada nueva vieja fria caliente dura blanda lisa rugosa larga corta gruesa delgada opaca transparente pequeña pesada ligera rapida lenta clara oscura rota sana limpia sucia solida hueca recta curva'.split(' ')
const opuestos=['abierto cerrado','encendido apagado','lleno vacio','seco mojado','redondo cuadrado','arriba abajo','opaco transparente','limpio sucio','dentro fuera','par impar','vivo muerto','frio caliente','liso rugoso','ligero pesado','recto curvo','presente ausente','activo inactivo','duro blando']
export const lema62=t=>n(sustantivo56(n(t))?.baseSingular||t)
const base=t=>n(t).replace(/^(?:del? |de la |de los |de las |de un |de una )?(?:(?:un|una|unos|unas|el|la|sus|su|mi|los|las|ninguna|ningun|algun|alguna) )?/,'')
function forma(s){
 let v=lema62(s)
 if(femenino.includes(v)&&v.endsWith('a'))v=v.slice(0,-1)+'o'
 return v
}
export function propiedad62(s){
 return base(s.replace(/^(?:de color|del color|color|completamente|totalmente|exclusivamente|solamente|solo|puramente|muy|unicamente) /,'')).split(' ').map(forma).join(' ')
}
export const color62=x=>colores.has(x)
const multiples=s=>/\b(?:y|o|varios|multicolor|bicolor|rayas|manchas|salvo|excepto|parcialmente|mezcla|puntos)\b/.test(s)
export function opuesta62(x,y){
 if(x===y||multiples(x+' '+y))return false
 return colores.has(x)&&colores.has(y)||opuestos.includes(x+' '+y)||opuestos.includes(y+' '+x)
}
const formas={es:'ser',son:'ser',era:'ser',eran:'ser',sera:'ser',seran:'ser',fue:'ser',fueron:'ser',sea:'ser',fuera:'ser',seria:'ser',
 esta:'estar',estan:'estar',estaba:'estar',estaban:'estar',estuvo:'estar',estuviera:'estar',tiene:'tener',tienen:'tener',tenia:'tener',tenian:'tener',tuviera:'tener',tendra:'tener',tuvo:'tener',tenga:'tener',posee:'tener',poseen:'tener',incluye:'tener',incluyen:'tener',carece:'sin',carecen:'sin',sin:'sin',con:'tener',lleva:'llevar',llevan:'llevar',llevaba:'llevar',llevaban:'llevar',llevara:'llevar',llevase:'llevar',trae:'llevar',traen:'llevar',traia:'llevar',puede:'poder',pueden:'poder',podia:'poder',podian:'poder',debe:'deber',deben:'deber',usa:'usar',usan:'usar',usaba:'usar',necesita:'necesitar',necesitan:'necesitar',resulto:'ser',parece:'ser',parecen:'ser'}
const verbos=Object.keys(formas).filter(k=>!['con','sin'].includes(k)).join('|')
export const predicado62=new RegExp('^(?:(no|nunca|jamas) )?('+verbos+'|con|sin) (.+)$')
const fecha=/\b(ayer|hoy|mañana|ahora|antes|anoche|entonces|despues|al principio|al final|esta mañana|esta noche|en el pasado|en el futuro|durante el dia|de noche|de dia)\b/g
function fechaDe(s){const m=s.match(fecha);return m?.[0]||''}
export const dudoso62=s=>/\b(?:quizas?|creo que vi|tal vez|parece|parecia|a lo mejor|me dijeron|imagine|sin confirmar|podria|es posible|probablemente|suena a|no se si|puede que|si acaso|no estoy segur[oa]|no logre ver|dudo que|no se ve|no distingo|dicen que|segun un rumor)\b/.test(s)
const acotar=t=>t.replace(fecha,' ').replace(/\s+/g,' ').trim()
const sujeto=t=>t.replace(/^(?:(?:el|los|las|la|un|una|unos|unas|a|este|esta|ese|esa|aquel|aquella|mi|tu|su|cada|otro|otra|ningun|ninguna) )+/,'')
export const retirar62=s=>s.replace(/^(?:(?:aunque|pero|pues|ayer|hoy|ahora|despues|sin embargo|aun asi|y|resulta que|resulto que|tambien|en cambio|entonces|en realidad|al final|al observar|por ejemplo|en concreto|en mi historia|en ese caso|de hecho|ojo|si|ademas|ahora bien|aqui|luego|justo|esta vez) )+/,'')
function tiempo(v){
 return /^(?:era|eran|fue|fueron|estaba|estaban|estuvo|tenia|tenian|tuvo|llevaba|llevaban|traia|podia|podian|usaba)$/.test(v)?'pasado':/^(?:sera|seran|tendra)$/.test(v)?'futuro':''
}
function verbo(x){return x.replace(/n$/,'')}
function prueba(v,valor,no=false){
 const op=formas[v]||v
 const x=valor.replace(/^(?:si |si que |siempre |de un solo color |tambien |siempre de color )+/,'').replace(/^(?:de )?ningun[oa]? /,'')
 return {modo:op==='sin'?'tener':op,valor:propiedad62(x),negativo:Boolean(no)!==(op==='sin'),tiempo:tiempo(v),texto:x}
}
const limite=/^(?:cada|ningun[ao]?|tod[ao]s?|cualquier|ni un[ao]?|nunca|ninguno de|casi tod[ao]s|algun[ao]?s?|much[ao]s|no tod[ao]s|la mayoria de|una parte de|solo algun[oa]s) (.+)$/
const predicadoRegla=new RegExp('^(.{1,90}?) (?:(no|nunca|jamas|siempre) )?('+verbos+') (.+)$')
const verboLibre=/^([\p{L}]+) (?:(?:siempre) )?(?:(no|nunca|jamas) )?([\p{L}]{3,})(?: (.{1,40}))?$/u
export function interpretarRegla62(bruto){
 let t=n(bruto)
 if(/\b(?:cada (?:uno|una)|cuantos?|cuantas?|\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|veinte|treinta|cien|mil)\b/.test(t)||/^(?:todos|todas) (?:estaban|eran|son|estamos|tienen|estan|habian) /.test(t))return null
 if(t.length>330||!/\b(?:tod[ao]s?|algun[ao]?s?|ningun[ao]?|cada|cualquier|ni un|siempre|nunca|la mayoria|muchos|muchas)\b/.test(t))return null
 const inicial=t
 const escenario=t.match(/^en (?:el |la |los |las |mi |esta |este )([\p{L}\d_-]+) (?=(?:(?:ayer|hoy|ahora|anoche) )?(?:cada|todos?|todas?|ningun[oa]?|cualquier|algun[ao]s?|casi|la mayoria) )/u)
 if(escenario)t=t.slice(escenario[0].length)
 t=t.replace(/^(?:.+? )?(?:cree que|creia que|sospecha que|piensa que|afirmo que|afirma que|afirmas que|afirmaste que|dije que|digo que|digamos que|dicen que|sostiene que|sostengo que|dice que|asegura que|aseguro que|propongo que|segun la regla|la regla dice|la regla es|en mi cuento|si te digo que|imagina que|supongamos que|segun yo|en este ejemplo|regla|premisa|en mi relato|en mi historia|mi teoria es que|hipotesis|aseguran que|pienso que|segun x|si digo que|alguien dijo que|si decimos que|dice|dijo|sostengo|te digo que) +/,'').replace(/^que /,'')
 const tiempoExplicito=fechaDe(t)
 t=retirar62(acotar(t))
 const siempre=/^(?:los|las) [\p{L}]+ (?:siempre|nunca) /u.test(t)
 if(siempre)t='todos '+t
 const r=t.match(limite)
 if(!r)return null
 const cuant=t.slice(0,-r[1].length).trim()
 const parcial=/^(?:casi|algun|much|la mayoria|una parte|solo|no tod)/.test(cuant)
 const sin=/^(?:ning|ni un|nunca)/.test(cuant)
 let p=sujeto(r[1]).replace(/^de (?:los|las) /,'').replace(/\b(?:todos|todas) /g,'')
 const excepcion=/\b(?:excepto|salvo|a menos que|menos el|menos la|a excepcion de|siempre que)\b/.test(p)
 if(excepcion)p=p.split(/\b(?:excepto|salvo|a menos que|menos el|menos la|a excepcion de|siempre que)\b/)[0].trim()
 let m=p.match(predicadoRegla),espera,grupo
 const estado=estadoPrevisto63(p)
 if(estado){
  grupo=estado.grupo
  espera=prueba('esta',estado.valor,sin!==estado.negativo)
 }else if(m){
  grupo=m[1]
  espera=prueba(m[3],m[4],sin!==!!(m[2]&&m[2]!=='siempre'))
 }else{
  m=p.match(verboLibre)
  if(!m||/^(?:con|sin|de|del|los|las|que|las|uno|una|hasta|por|mis|pero|sus|esos|para|entre|dos|son|tiene|cada)$/.test(m[3]))return null
  grupo=m[1]
  espera=prueba('accion',verbo(m[3])+(m[4]?' '+m[4]:''),sin!==!!m[2])
 }
 const [clase,...resto]=grupo.split(' ')
 if(!clase||clase.length<2||!espera.valor||/^(?:esos|ellos|ellas|las|los|nosotros|nosotras|veces|dias|uno|una|que|esto|hoy|ayer|ahora|si|no|son|en|mis)$/.test(clase))return null
 if(/^(?:\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/.test(espera.texto))return null
 if(/\b(?:segun|porque|asi que|entonces|mientras|excepto|salvo|aunque|cuando|cada vez que)\b/.test(inicial)&&!excepcion&&/\b(?:cuando|mientras|siempre que)\b/.test(p))return null
 return {escenario:escenario?.[1],estado:!!estado,grupo,clase:lema62(clase),alcance:resto.join(' '),espera,parcial,excepcion,fecha:tiempoExplicito,cita:bruto.trim(),cuant}
}

const ver=/^(?:(?:yo|ella|el|nosotros|nosotras|alguien) )?(?:vi|veo|vimos|vemos|mire|miro|miramos|observe|observamos|descubri|descubrimos|conoci|encontre|encontramos|hallamos|halle|tenemos|tengo|hay|habia|aparecio|aparece|aparecen|vieron|se ve|se vio|se encontro|he visto|hemos visto|he encontrado|me encontre con|nos encontramos con|se ha visto|notamos|mostraron|acabo de ver|acabo de encontrar|me tope con|llego|salio|trajeron|compre|compramos|traje|trajimos|me dieron|resulta que hay|resulto ser|aqui hay|mira|tienes|se presento|se registro|detectamos|detecte|fotografie|fotografiamos|recibi|te muestro|paso|ver|veremos) (?:a )?/
const relato=/^(.+?) (?:(no|nunca|jamas) )?(es|esta|estaba|era|fue|sera|estuvo|resulto|seria|parece) (.+)$/
const nom=/^(?:llamad[ao]|que se llama|de nombre|al que llamamos|bautizad[oa] como) ([\p{L}\d_-]+)\b ?/u
function inicial(x){return x.replace(/^\p{L}/u,l=>l.toUpperCase())}
const describe=t=>t.replace(/^(?:que |si |tambien |aun |resulto |efectivamente |solo |completamente |realmente )+/,'')
function quitaAlcance(texto,r){
 const z=r.alcance
 if(!z)return {texto,grupo:true}
 // Reconocer la misma localización antes o después de la propiedad.
 // No basta encontrar el topónimo suelto en una parte cualquiera del texto.
 const sitio=z.match(/^(?:en (?:el |la |los |las )?|de (?:la |los |las )?|del )([\p{L}\d_-]+)$/u)
 if(sitio){
  const lugar='(?:del|de la|de los|de las|de|en(?: el| la| los| las| ese| esa| este| esta)?) '+sitio[1]+'(?= |$)'
  const loc=new RegExp('(?:^| )'+lugar)
  if(new RegExp('(?:^| )(?:fuera|lejos|no es|no esta) '+lugar).test(texto))return {texto,grupo:false,excluido:true,contrario:true}
  if(loc.test(texto))return {texto:texto.replace(loc,' ').replace(/\s+/g,' ').trim(),grupo:true}
  return {texto,grupo:false}
 }
 // «cerrado» y «sin cerrar» describen condiciones incompatibles. No
 // trasladamos esta inferencia a verbos irregulares ni a dobles negaciones.
 const raiz=forma(z).match(/^(\p{L}+)(ado|ido)$/u)
 if(raiz){
  const verbos=raiz[2]==='ado'?'ar':'er|ir'
  if(new RegExp('(?:^| )sin '+raiz[1]+'(?:'+verbos+')(?: |$)').test(texto))
   return {texto,grupo:false,excluido:true,contrario:true}
 }
 if(/^(?:no |que no )/.test(texto)&&forma(texto.split(' ').at(-1))===forma(z))return {texto,grupo:false,excluido:true,contrario:true}
 if(/\b(?:fuera de|fuera del|no es de|que no es|de otra|de otro|lejos de)\b/.test(texto))return {texto,grupo:false,excluido:true}
 const ad=texto.split(' ')[0]
 // Un adjetivo condiciona al objeto, no a lo que lleva. «Con una
 // etiqueta azul» no basta para incluir una caja en el grupo azul.
 if(!z.includes(' ')&&opuesta62(forma(z),forma(ad))&&!multiples(texto))return {texto,grupo:false,contrario:true,excluido:true}
 if(color62(forma(z))){
  const color=texto.replace(/^(?:de color |que es |que es de color )/,'').split(' ')
  const v=forma(color.shift()||'')
  if(!color62(v)||/^(?:y|o)$/.test(color[0]))return {texto,grupo:false}
  if(opuesta62(v,forma(z)))return {texto,grupo:false,contrario:true,excluido:true}
  return {texto:color.join(' '),grupo:true}
 }
 if((' '+texto+' ').includes(' '+z+' '))return {texto:(' '+texto+' ').replace(' '+z+' ',' ').trim(),grupo:true}
 if(ad&&z.split(' ').length===1&&forma(ad)===forma(z))return {texto:texto.slice(ad.length).trim(),grupo:true}
 return {texto,grupo:false}
}
export function observar62(bruto,r,prev,correccion=false){
 let t=n(bruto)
 if(!t||t.length>350)return null
 const fecha=fechaDe(t), duda=dudoso62(t)
 t=retirar62(acotar(t)).replace(/^(?:(?:me dicen que|puede que|segun dicen|tal vez|me dijeron que|podria haber|no se si|quizas?|creo que|parece que|al parecer|imagine que|alguien dice que|alguien me dijo que) )+/,'')
 t=t.replace(/^(?!no |nunca |jamas )(?:[\p{L}]+ )?(?:saco|extrajo|retire|saque|extraje|retiro|vio|observo|encontro|descubrio|identifico|detecto|registro|apareciera|hubiera|vieramos|vieras|apareciese|encontrara|encontraramos) (?:a )?/u,'vi ')
 const lugarInicial=t.match(/^en (?:el |la |los |las |mi |tu |su )?[\p{L}\d_-]+ (?=hay |habia |vi |vemos |vimos |aparecio |encontre |encontramos )/u)
 if(lugarInicial)t=t.slice(lugarInicial[0].length)
 if(r.escenario){
  const alFinal=t.match(/ en (?:el |la |los |las |mi |tu |su )?([\p{L}\d_-]+)$/u)
  const sitio=lugarInicial?.[0].trim().split(' ').at(-1)||alFinal?.[1]
  if(sitio&&sitio!==r.escenario)return {miembro:false,ajeno:true,fecha,cita:bruto}
  if(alFinal&&alFinal[1]===r.escenario)t=t.slice(0,-alFinal[0].length)
 }
 const esVista=ver.test(t)
 if(/^no (?:vi|vimos|encontre|encontramos|observe|observamos|hemos visto|he visto) /.test(t))return null
 t=t.replace(ver,'').replace(/^(?:ayer|hoy|ahora|un dia|en el camino) /,'')
 const vista=t
 t=t.replace(/^(?:un[oa]|otr[oa]) de (?:es[oa]s|l[oa]s|est[oa]s) /,'')
 // Una suposición sobre la pertenencia no confirma la clase. Si el
 // narrador se corrige, retiramos únicamente su propia atribución.
 const genero=x=>x.replace(/[ao]$/,'')
 const supuesto=t.match(/^(\p{L}+) (con|sin) (.+?) y (?:pense|crei|supuse|imagine) que era (?:un(?:a)? )?(\p{L}+)$/u)
 if(esVista&&supuesto&&genero(supuesto[4])===genero(r.clase)){
  return {nombre:inicial(supuesto[1]),miembro:false,presunta:true,cita:bruto,fecha,dato:prueba(supuesto[2],supuesto[3])}
 }
 if(correccion&&prev?.presunta){
  const m=t.match(/^(\p{L}+) (no )?(?:era|es|fue) (?:un(?:a)? )?(\p{L}+)$/u)
  if(m&&n(prev.nombre)===m[1]){
   const mismo=genero(m[3])===genero(r.clase)
   if(mismo&&!m[2])return {...prev,cita:bruto,miembro:true,grupo:!r.alcance,presunta:false}
   if(mismo||!m[2])return {...prev,cita:bruto,presunta:false,retirada:true}
  }
 }
 const dep=prev?.nombre
 const omitir=/^(?:ell[ao]|est[ea]|es[ea]|est[ea] mism[oa]|aquel|aquella|el mism[oa]|la misma|un[ao]|lo|la|resulto|el primero|la primera|otro|otra) /
 const antes=t
 const indef=/^(?:un[oa]|otr[oa]|un[oa] de (?:ellos|ellas)) (?:es|era|esta|no|tiene|lleva|puede|de color|que|con|sin) /.test(t)||
  esVista&&/^(?:un[oa]|otr[oa]) \p{L}+$/u.test(t)&&(color62(propiedad62(t.split(' ')[1]))||propiedad62(t.split(' ')[1])===r.espera.valor)
 t=indef?r.clase+' '+t.replace(/^(?:un[oa]|otr[oa]) (?:de (?:ellos|ellas) )?/,''):sujeto(t)
 let conocido=lema62(t.split(' ')[0])===r.clase
 let entidad='', miembro=conocido, resto=t, nueva=esVista||/^(?:un|una|otro|otra|algun|alguna|unos|unas) /.test(antes)
 if(conocido){
  resto=t.split(' ').slice(1).join(' ')
  // Delimitar el sujeto identificado por pertenencia o lugar antes de
  // extraer la propiedad. Conservar ese sujeto en explicaciones y correcciones.
  const detalle=resto.match(/^((?:de|del|en) (?:la |el |los |las )?[\p{L}\d_-]+) ((?:(?:no|nunca|si|que) )*[\p{L}]+(?: .+)?)$/u)
  if(detalle&&!r.alcance&&!/^(?:de (?:un(?:a)? |color )|del color )/.test(resto)){
   const m=bruto.match(/(?:el|la|un|una|ese|esa|este|esta) [\p{L}\d_-]+ (?:de|del|en) (?:la |el |los |las )?[\p{L}\d_-]+/iu)
   entidad=inicial(m?.[0]||r.clase+' '+detalle[1])
   resto=detalle[2]
  }
  let k=resto.match(nom)
  if(k){entidad=inicial(k[1]);resto=resto.slice(k[0].length)}
  else if(!color62(forma(resto.split(' ')[0]))&&resto.match(/^[\p{L}]+ (?:es|esta|tiene|no|lleva|puede) /u)&&!/^(?:que|no|si|nunca|jamas|tambien) /.test(resto)){
   entidad=inicial(resto.split(' ')[0]);resto=resto.split(' ').slice(1).join(' ')
  }
  if(!entidad&&dep&&!nueva)entidad=dep
 }else{
  // La pertenencia y el rasgo pueden venir en turnos diferentes.
  const z=t.match(relato)
  if(z&&lema62(sujeto(z[4]).split(' ')[0])===r.clase){
   entidad=inicial(sujeto(z[1]));miembro=!z[2];resto=sujeto(z[4]).split(' ').slice(1).join(' ')
   if(z[2])return {nombre:entidad,miembro:false,ajeno:true,objeto:r.clase,cita:bruto,fecha}
  }else if(nueva&&/^(?:una?|otro|otra|este|esta|ese|esa|el|la|unos|unas) /.test(antes)&&!omitir.test(antes)){
   return {miembro:false,ajeno:true,objeto:t.split(' ')[0],cita:bruto,fecha}
  }else if(/^(?:el|la|una?|ese|esa|este|esta|aquel|aquella|mi) \p{L}+ (?:es|esta|era|tiene|lleva|de color|no |sin |con )/u.test(antes)&&!omitir.test(antes)){
   return {miembro:false,ajeno:true,objeto:t.split(' ')[0],cita:bruto,fecha}
  }else{
   const p=t.match(/^([\p{L}\d_-]+) (.+)$/u)
   if(p&&(!/^(?:no|es|esta|tiene|son|estaba|era|fue|de|con|sin|seria|ser|sea|lleva|esos|que|si|fuera|puede|no|resulto|siempre|antes|ahora|tendria)$/.test(p[1]))&&
      (predicado62.test(p[2])||omitir.test(t)||dep&&n(dep)===p[1]||r.espera.modo==='accion'&&p[2].includes(r.espera.valor))){
    entidad=omitir.test(t)?(dep||''):inicial(p[1]);resto=p[2]
    miembro=!!prev?.miembro&&(!entidad||n(entidad)===n(dep))
   }else if(prev&&(predicado62.test(t)||/^no |^fuera |^de color /.test(t)||correccion||color62(propiedad62(t))||t.includes(r.espera.valor))){
    entidad=dep||'';miembro=prev.miembro;resto=t
   }else if(nueva||esVista){
    if(omitir.test(vista)&&prev){miembro=prev.miembro;entidad=prev.nombre;resto=vista.replace(omitir,'')}
    else return {miembro:false,ajeno:true,objeto:t.split(' ')[0],cita:bruto,fecha}
   }else return null
  }
 }
 const situar=lugarInicial&&/^(?:en |del |de )/.test(r.alcance)?lugarInicial[0]:''
 let alcance=quitaAlcance(situar+resto,r)
 resto=describe(alcance.texto).replace(/^(?:y |que |pero |tambien |si )+/,'')
 const mismo=prev&&n(prev.nombre)===n(entidad)&&(!nueva||correccion)
 if(!alcance.grupo&&mismo&&prev.grupo&&!alcance.excluido&&!lugarInicial&&!/\b(?:de|del|en) /.test(resto))alcance.grupo=true
 let dato=null
 const m=resto.match(predicado62)
 if(m)dato=prueba(m[2],m[3],m[1])
 else if(resto){
  const neg=/^(?:nunca|no|jamas) /.test(resto)
  const val=resto.replace(/^(?:nunca|no|jamas) /,'')
  if(r.espera.modo==='accion')dato=prueba('accion',verbo(val.split(' ')[0])+val.slice(val.split(' ')[0].length),neg)
  else if(/^(?:lo es|lo era|lo fue|lo esta|lo tiene|las tiene|los tiene|la tiene)$/.test(val))dato={...r.espera,negativo:neg}
  else if(/^(?:vuela|corre|salta|nada|brilla|canta|funciona|rueda|gira)$/.test(val)&&r.espera.modo==='poder')dato=prueba('poder',val+'r',neg)
  else dato=prueba('es',val,neg)
 }
 if(!dato&&mismo&&!correccion&&!prev.miembro&&miembro)dato=prev.dato
 return {nombre:entidad,miembro,grupo:alcance.grupo,excluido:alcance.contrario,dato,duda,cita:bruto.trim(),fecha:fecha||mismo&&prev.fecha||'',multiple:multiples(resto)}
}
