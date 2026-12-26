// Aprendizaje supervisado a partir de regiones ya medidas. El color, la forma
// o la conjunción de ambos son las únicas familias de hipótesis. Una predicción
// nunca se usa como ejemplo. El tamaño y la ubicación quedan fuera del perfil.
const FORMAS = new Set(['cuadrado','rectángulo','círculo','elipse','triángulo'])
const COLORES = new Set(['blanco','negro','gris','rojo','naranja','amarillo','verde','cian','azul','morado','magenta','rosa','marrón'])
const MAX_NOMBRES = 48, MAX_EJEMPLOS = 256
const hash = h => typeof h === 'string' && /^[0-9a-f]{64}$/.test(h)
const clave = nombre => nombre.toLowerCase()
function nombreLimpio(s) {
 if (typeof s !== 'string' || s.length > 160 || /[\p{C}\p{Zl}\p{Zp}]/u.test(s)) return null
 const n = s.normalize('NFC').trim().replace(/ +/gu,' ')
 return n.length <= 48 && /^\p{L}[\p{L}\p{N}]*(?:[ -][\p{L}\p{N}]+)*$/u.test(n) ? n : null
}
function nombre(s) {
 const n = nombreLimpio(s)
 if (!n) throw Error('Dame una etiqueta de hasta 48 caracteres. Empieza con una letra y usa letras, números, espacios o guiones interiores.')
 return n
}
const llano = x => !!x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype
const solo = (x, ...campos) => llano(x) && Object.keys(x).length === campos.length && campos.every(k => Object.hasOwn(x,k))
const idCaso = e => [clave(e.etiqueta),e.huella,e.forma,e.color,e.positivo].join('|')
const rasgos = r => r && FORMAS.has(r.forma) && COLORES.has(r.color)
const util = r => rasgos(r) && [r.ancho,r.alto].every(n => Number.isSafeInteger(n) && n >= 6)
function incompatible() {
 throw Error('Memoria visual incompatible o incompleta. Se conserva sin cambios.')
}
export function validarVista61(memoria = {}) {
 if (solo(memoria)) return true
 if (!solo(memoria,'version','ejemplos') || memoria.version !== 1 ||
  !Array.isArray(memoria.ejemplos) || memoria.ejemplos.length > MAX_EJEMPLOS) incompatible()
 const casos = new Set(), etiquetas = new Map()
 for (const e of memoria.ejemplos) {
  if (!solo(e,'forma','color','huella','etiqueta','positivo') || !rasgos(e) || !hash(e.huella) ||
    typeof e.positivo !== 'boolean' || !e.etiqueta || nombreLimpio(e.etiqueta) !== e.etiqueta) incompatible()
  const k = clave(e.etiqueta), id = idCaso(e)
  if (casos.has(id) || (etiquetas.has(k) && etiquetas.get(k) !== e.etiqueta)) incompatible()
  casos.add(id)
  etiquetas.set(k,e.etiqueta)
 }
 if (etiquetas.size > MAX_NOMBRES) incompatible()
 return true
}
function grupos(memoria) {
 validarVista61(memoria)
 const tabla = new Map()
 for (const e of memoria.ejemplos || []) {
  const k = clave(e.etiqueta)
  if (!tabla.has(k)) tabla.set(k,[])
  tabla.get(k).push(e)
 }
 return tabla
}
function copia(ejemplos) {
 return ejemplos.length ? {version:1,ejemplos:ejemplos.map(e => ({...e}))} : {}
}
const cantidad = (n,uno,varios) => n+' '+(n === 1 ? uno : varios)
const cumple = (r,base,campos) => campos.every(k => r[k] === base[k])
const describir = (base,campos) => campos.map(k => (k === 'color' ? 'color ' : 'forma de ')+base[k]).join(' y ')
function inferir(ejemplos) {
 const si = ejemplos.filter(e => e.positivo), no = ejemplos.filter(e => !e.positivo)
 const n = new Set(si.map(e => e.huella)).size
 const balance = cantidad(si.length,'ejemplo positivo','ejemplos positivos')+
  ' de '+cantidad(n,'archivo','archivos')+' y '+cantidad(no.length,'contraejemplo','contraejemplos')
 const datos = 'Tengo '+balance+'. '
 if (!si.length) return {texto:datos+'Muéstrame una región que sí lleve esa etiqueta.'}
 const base = si[0]
 const candidatas = [['forma'],['color'],['forma','color']].filter(c =>
  si.every(e => cumple(e,base,c)) && !no.some(e => cumple(e,base,c)))
 if (!candidatas.length) {
  const conflicto = si.find(p => no.some(e => cumple(e,p,['forma','color'])))
  const causa = conflicto ? 'Marcaste a favor y en contra regiones con '+describir(conflicto,['forma','color'])+'. ' :
   'Ninguna regla de forma, color o ambos explica todos los ejemplos. '
  return {texto:datos+causa+'Suspendo la predicción. Si fue un error de etiqueta, olvídala y vuelve a enseñármela. Si importa otro rasgo, aún no sé usarlo.'}
 }
 if (n < 2) return {texto:datos+'Necesito otro archivo con un ejemplo positivo. ¿Se conserva la etiqueta si cambia el color o la forma?'}
 // Se permite transferir únicamente cuando TODAS las hipótesis aún compatibles
 // predicen lo mismo. Para conjunciones esto equivale a exigir la unión de rasgos.
 const campos = [...new Set(candidatas.flat())]
 const criterio = describir(base,campos)
 let sugerencia
 if (candidatas.length === 1) {
  sugerencia = campos.length === 2 ? 'Cada rasgo por separado aceptaría algún contraejemplo.' :
   'Prueba con otro tamaño o posición y dime si acerté.'
 } else {
  const aclarar = []
  if (candidatas.some(c => c.length === 1 && c[0] === 'forma')) aclarar.push('la misma forma de otro color')
  if (candidatas.some(c => c.length === 1 && c[0] === 'color')) aclarar.push('el mismo color en otra forma')
  sugerencia = 'Quedan '+candidatas.length+' reglas posibles. Para distinguirlas, dime si la etiqueta vale con '+aclarar.join(' o ')+'.'
 }
 return {base,campos,n,alternativas:candidatas.length,
  texto:datos+'Por ahora propongo la etiqueta solo si veo '+criterio+'. '+sugerencia,
  motivo:'Coincide en '+criterio+'. Contrasté '+balance+'. '+
   (candidatas.length === 1 ? 'Es una hipótesis basada en esos rasgos.' :
    'Las '+candidatas.length+' reglas compatibles coinciden aquí. Aún falta distinguirlas.')}
}

export function ensenar61(memoria = {}, etiqueta, region, huella, positivo = true) {
 const tabla = grupos(memoria)
 if (!util(region)) throw Error('Para aprender necesito una región de al menos 6 × 6 píxeles con color y forma reconocibles.')
 if (typeof positivo !== 'boolean') throw Error('Indica si el ejemplo es positivo o negativo.')
 if (typeof huella !== 'string' || !hash(huella.toLowerCase())) throw Error('Necesito la huella SHA-256 completa de la imagen.')
 const pedido = nombre(etiqueta), anteriores = tabla.get(clave(pedido)) || []
 const rotulo = anteriores[0]?.etiqueta ?? pedido
 const e = {etiqueta:rotulo,forma:region.forma,color:region.color,huella:huella.toLowerCase(),positivo}
 const repetido = anteriores.some(a => idCaso(a) === idCaso(e))
 const filas = memoria.ejemplos || []
 if (!repetido && (filas.length >= MAX_EJEMPLOS || (!anteriores.length && tabla.size >= MAX_NOMBRES))) {
  throw Error('Mi memoria visual admite 48 etiquetas y 256 ejemplos en total. Olvida una etiqueta antes de ampliar el conjunto.')
 }
 const nueva = copia(repetido ? filas : [...filas,e])
 const resumen = (repetido ? 'Ya conté esos rasgos en este archivo para ' : positivo ? 'Anoté un ejemplo de ' : 'Anoté un contraejemplo de ')+
  '«'+rotulo+'». '+inferir(repetido ? anteriores : [...anteriores,e]).texto
 return {memoria:nueva,resumen}
}

export function predecir61(memoria = {}, regiones = []) {
 const tabla = grupos(memoria)
 if (!Array.isArray(regiones)) throw Error('Necesito una lista de regiones medidas.')
 const salida = []
 for (const filas of tabla.values()) {
  const modelo = inferir(filas)
  if (!modelo.campos) continue
  regiones.forEach((r,i) => {
   if (util(r) && cumple(r,modelo.base,modelo.campos)) {
    salida.push({etiqueta:filas[0].etiqueta,indice:i+1,motivo:modelo.motivo,
      rasgos:[...modelo.campos],archivos:modelo.n,alternativas:modelo.alternativas})
   }
  })
 }
 return salida.sort((a,b) => a.indice-b.indice)
}
export function explicarVista61(memoria = {}, etiqueta) {
 const tabla = grupos(memoria)
 const detalle = e => '«'+e[0].etiqueta+'» · '+inferir(e).texto
 if (etiqueta !== undefined) {
  const n = nombre(etiqueta), conjunto = tabla.get(clave(n))
  return conjunto ? detalle(conjunto) : 'Todavía no tengo ejemplos de «'+n+'».'
 }
 if (!tabla.size) return 'Aún no me has enseñado etiquetas visuales. Puedo aprender por forma, color o ambos.'
 return [...tabla.values()].map(detalle).join('\n')
}
export function olvidarVista61(memoria = {}, etiqueta) {
 validarVista61(memoria)
 const k = clave(nombre(etiqueta))
 return copia((memoria.ejemplos || []).filter(e => clave(e.etiqueta) !== k))
}
