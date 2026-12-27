// Filtros de igualdad. Recuerda el atributo que se compara y su valor,
// independientemente del nombre de los candidatos o del dominio de origen.
import {normal59 as n} from './indice59.mjs'
const tipo='(?:sello|marca|insignia|etiqueta|figura|simbolo|dibujo|emblema|estampa|icono|bandera|distintivo|medalla|pinza|parche|logotipo)'
const marca=new RegExp('\\b('+tipo+') (?:de|con|en forma de|con forma de) (?:un |una |la |el )?([a-zñ]+)\\b','gu')
const solo=/\b(?:solo|unicamente|solamente|exclusivamente|nada mas)\b/
const accion=/\b(?:entra\w*|admit\w*|conserv\w*|acept\w*|pasan?|guard\w*|elige\w*|seleccion\w*|escog\w*|qued\w*|sirve\w*|clasific\w*)\b/
const nueva=/\b(?:filtro|criterio|seleccion|condicion|regla)\b/
const negar=/\b(?:no|excepto|sin|nunca|ni|salvo|pero|invertid\w*|igual que antes pero|otra condicion|excluy\w*|rechaz\w*|descart\w*|quitan?|fals[ao]s?|elimin\w*)\b/
const predicado=/^(?:la |el |los |las |la de |el de )?([\p{L}]{2,25}) (?:(?:lleva|presenta|exhibe|muestra|porta|tiene|trae|usa|con|luce) )?(?:(?:una?|el|la) )?([\p{L}]+?)? ?(?:de|con|en forma de|con forma de) (?:un |una |la |el )?([\p{L}]+)$/iu
const limite='La comparación exige conocer la marca de cada candidato. Si cambia la condición, hay que volver a seleccionarlos.'
const duda=texto=>({texto,prueba:texto,patron:'Filtro pendiente',limite,duda:true})
function elementos(q){
 const partes=q.split(/[¿?]/u)[0].replace(/[.?! ]+$/,'').split(/[.:;]/u).at(-1)?.trim()
 if(!partes)return
 const registros=[]
 let atributo
 for(const p of partes.split(/\s*(?:,| y | e | mientras que )\s*/iu)){
  const m=p.match(predicado)
  if(!m||registros.some(z=>n(z.nombre)===n(m[1])))return
  if(m[2]&&!/^un[ao]$/i.test(m[2])){
   const a=n(m[2])
   if(!new RegExp('^'+tipo+'$').test(a)||atributo&&a!==atributo)return
   atributo=a
  }
  if(!atributo)return
  registros.push({nombre:m[1],valor:m[3]})
 }
 if(registros.length>1&&registros.length<=12)return {atributo,registros}
}
function aplicar(h,d){
 if(d.atributo!==h.atributo)return duda('El atributo ha cambiado. ¿Qué condición debo comprobar ahora?')
 const pasan=d.registros.filter(x=>n(x.valor)===h.valor).map(x=>x.nombre)
 const texto=(pasan.length?(pasan.length===1?'Pasa ':'Pasan ')+pasan.join(' y ')+'.':'Ninguno cumple la condición.')+' '+h.patron
 return {...h,texto,prueba:d.registros.map(x=>x.nombre+' lleva '+x.valor).join('. ')+'. '+h.patron}
}
export function crearAtributo70(){
 let actual
 const borrar=()=>{actual=null}
 function turno(q){
  const previo=actual
  borrar()
  const t=n(q)
  if(!t||q.length>650||/\d/.test(q)||negar.test(t))return null
  const marcas=[...t.matchAll(marca)]
  if(!/[?¿]/.test(q)&&marcas.length===1&&(solo.test(t)&&accion.test(t)||previo?.d)&&!/\b(?:o|y|tambien|ademas|siempre que|que no)\b/.test(t)){
   const [,atributo,valor]=marcas[0]
   const patron='Solo se admite la marca «'+atributo+' de '+valor+'».'
   const h={atributo,valor,patron,prueba:patron,fuente:q,limite}
   actual={h}
   if(previo?.d)return aplicar(h,previo.d)
   return {...h,texto:'Entendido. '+patron}
  }
  if(!/[¿?]/.test(q)||!accion.test(t)||(!previo?.h&&!nueva.test(t))||!marcas.length)return null
  const d=elementos(q)
  if(!d)return duda('Necesito identificar la marca de cada candidato por separado.')
  if(!previo?.h){
   actual={d}
   return duda('Falta el criterio de selección. ¿Qué '+d.atributo+' se admite?')
  }
  actual=previo
  return aplicar(previo.h,d)
 }
 return {turno,borrar}
}
// Preguntas conceptuales de filtrado con vocabulario cerrado. Sin datos
// libres, sin lectura del perfil, sin persistencia ni nombres concretos.
export function filtroConceptual70(q){
 if(!/^[\p{L} ¿?,.]+$/u.test(q))return null
 const m=n(q).match(/^(?:que (?:hace de|funciona como|sirve de|actua como|equivale a un) (?:colador|filtro|tamiz|criba)|como se filtran (?:las llamadas|los mensajes|los avisos)) (?:cuando|si|en) (?:mi|un|el|la|una) (?:telefono|celular|movil|aplicacion|equipo|buzon|sistema) (?:solo )?(acepta|admite|deja pasar|permite|bloquea|silencia) (?:las |los )?(llamadas|mensajes|avisos|notificaciones) de (?:mis |los |sus )?(contactos|favoritos|desconocidos|amigos) y (silencia|bloquea|descarta|permite|acepta|admite|deja pasar) (?:las|los) (?:demas|otros|otras|restantes)$/)
 if(!m)return null
 const permite=x=>/^(acepta|admite|permite|deja pasar)$/.test(x)
 if(permite(m[1])===permite(m[4]))return null
 const articulo=/as$|ciones$/.test(m[2])?'las':'los'
 return 'El filtro de '+m[2]+' hace de colador. El criterio es quién envía o llama. '+m[1][0].toUpperCase()+m[1].slice(1)+' '+articulo+' '+m[2]+' de '+m[3]+' y '+m[4]+' '+articulo+' demás.'
}
