// Inventario de infinitivos, no de frases. La consulta inversa usa las mismas
// reglas que la generación. Así, ampliar el repertorio no cambia la gramática
// ni convierte una terminación casual de un nombre propio en un verbo.
const lista = s => s.trim().split(/\s+/u)
const serie = s => new Set(lista(s))
const verbos = serie(`
 abandonar abrazar abrir absorber acabar acampar acariciar acceder acelerar aceptar acercar
 acertar aclarar acomodar acompañar aconsejar acordar acostar acostumbrar activar actualizar
 actuar acudir acusar adaptar adelantar adivinar administrar admirar admitir adoptar adquirir
 advertir afectar afirmar agarrar agitar agradecer ahorrar ajustar albergar alcanzar alegrar
 alejar alimentar alistar almacenar alojar alquilar amanecer amar analizar andar anotar
 anunciar apagar aparecer apartar aplicar aportar apoyar aprender apresurar apretar aprobar
 aprovechar apuntar archivar arder armar arrancar arrastrar arreglar arrestar arriesgar
 arrojar ascender asear asegurar asistir asociar asomar asumir asustar atacar atender atraer
 atrapar atravesar atrever aumentar autorizar avanzar averiguar avisar ayudar añadir bailar
 bajar balancear barrer batir bañar beber besar bloquear borrar brillar brincar brindar
 bromear buscar cabalgar caber caer calcular calentar callar calmar cambiar caminar cancelar
 cansar cantar captar capturar carecer cargar casar castigar cazar ceder celebrar cenar
 cepillar cerrar charlar chocar citar clavar cobrar cocinar coger coincidir colaborar colgar
 colocar comenzar comer comparar compartir compensar competir completar componer comprar
 comprender comprobar comunicar concentrar concluir conducir conectar confiar confirmar
 confundir congelar conocer conseguir consentir conservar considerar construir consultar
 contagiar contar contener contestar continuar contratar contribuir controlar convencer
 convenir conversar convertir coordinar copiar corregir correr cortar coser costar crear
 crecer creer cruzar cubrir cuidar cultivar cumplir curar danzar dar debatir deber decidir
 decir dedicar deducir defender dejar demostrar depender depositar desaparecer desarmar
 desarrollar desayunar descansar descargar descender desconectar desconocer describir
 descubrir desear deshacer despedir despertar destacar destruir desviar detener determinar
 devolver dibujar diferenciar dirigir disculpar discutir diseñar disfrutar disponer
 distinguir distraer distribuir divertir dividir doblar doler dormir duchar dudar durar echar
 editar ejecutar elaborar elegir eliminar emocionar empacar empezar emplear empujar encantar
 encargar encender encerrar encontrar ensayar enseñar entender enterar enterrar entrar
 entregar entrenar enviar envolver equivocar escalar escanear escapar escoger esconder
 escribir escuchar esperar estar estudiar evaluar evitar exigir existir experimentar explicar
 explorar exportar expresar extender extraer extrañar fabricar fallar faltar felicitar
 finalizar fingir firmar florecer fluir formar formular fotografiar freír funcionar ganar
 gastar girar golpear gozar grabar gritar guardar gustar haber hablar hacer hallar hervir
 hornear huir hurtar imaginar imitar impedir importar imprimir incluir indicar inflar
 informar iniciar inscribir instalar intentar interesar interpretar inventar investigar invitar ir
 jugar juntar ladrar lanzar lavar leer levantar liberar limar limitar limpiar llamar llegar
 llenar llevar llorar llover luchar mandar manejar mantener marcar matar maullar medir
 mejorar merendar meter mezclar mirar molestar montar morder morir mostrar mover mudar
 multiplicar nacer nadar narrar navegar necesitar negar nevar notar obedecer obligar observar
 obtener ocultar ocupar ocurrir odiar ofrecer olvidar operar opinar ordenar organizar oír
 pagar parar participar partir pasar pasear patinar pedir pegar pellizcar pensar perder
 perdonar permanecer permitir pesar pescar pintar pitar planchar planear planificar plantar
 poder poner practicar preferir preguntar preparar presenciar presentar prestar presupuestar
 prevenir probar proceder procurar producir programar progresar prometer proponer proteger
 proveer publicar quedar querer quitar raspar reaccionar realizar recibir recoger recolectar
 recomendar reconocer recordar recorrer recortar recuperar redactar reflexionar regalar regar
 regresar renovar renunciar reparar repartir repasar repetir reservar resolver respetar
 responder restar resultar retirar retocar reunir revisar rezar reír robar rodar romper rugir
 saber sacar salir saltar saludar salvar satisfacer secar seguir seleccionar sembrar sentar
 sentir separar ser servir señalar sonar sonreír soplar soportar sorprender soñar subir
 suceder sufrir sujetar sumar superar suponer suscribir sustituir talar tardar tejer temblar temer
 tener terminar tirar tocar tomar trabajar traducir traer transformar transmitir transportar
 trasmitir tratar trepar unir usar utilizar vaciar valer vencer vender venir ver verificar
 vestir viajar visitar vivir volar volver votar zarpar
`)

// Cada familia hereda únicamente las excepciones que comparte con su modelo.
const familias = new Map()
for (const [modelo, derivados] of Object.entries({
 abrir:'reabrir entreabrir', cubrir:'descubrir recubrir', hacer:'deshacer rehacer',
 escribir:'describir reescribir', poner:'proponer componer suponer disponer reponer imponer exponer oponer posponer',
 tener:'mantener obtener detener contener sostener retener entretener', venir:'convenir intervenir prevenir',
 volver:'devolver envolver revolver', traer:'atraer extraer distraer contraer', ver:'prever',
 andar:'desandar', decir:'predecir contradecir', seguir:'conseguir perseguir',
 leer:'releer', oír:'desoír', reír:'sonreír', caer:'recaer'
})) {
 verbos.add(modelo)
 for (const v of lista(derivados)) {
  verbos.add(v)
  familias.set(v,modelo)
 }
}
// Alternancia en sílabas tónicas y, en los verbos en -ir, en el gerundio
// y las terceras personas del pretérito. La raíz tónica se indica una vez.
const cambios = new Map()
for (const [vocal, palabras] of Object.entries({
 ie:'fregar acertar ascender atravesar consentir descender merendar sembrar temblar advertir apretar atender calentar cerrar comenzar convertir defender despertar divertir empezar encender encerrar entender enterrar extender hervir mentir negar nevar pensar perder preferir querer regar recomendar sentir sentar tender tropezar',
 ue:'tostar disolver acordar acostar almorzar aprobar colgar comprobar contar costar demostrar devolver doler dormir encontrar llover morder morir mostrar mover poder probar recordar renovar resolver rodar sonar soñar volver volar',
 i:'impedir competir corregir despedir elegir medir pedir repetir seguir servir vestir',
 í:'confiar desviar enviar fotografiar vaciar',
 ú:'actuar continuar evaluar reunir'
})) {
 for (const v of lista(palabras)) {
  verbos.add(v)
  const raiz=v.slice(0,-2)
  const vocalBase=({ie:'e',ue:'o',i:'e',í:'i',ú:'u'})[vocal]
  const pos=raiz.lastIndexOf(vocalBase)
  cambios.set(v,raiz.slice(0,pos)+vocal+raiz.slice(pos+1))
 }
}
for (const [v,raiz] of Object.entries({jugar:'jueg',adquirir:'adquier',oler:'huel'})) {
 verbos.add(v)
 cambios.set(v,raiz)
}
const presenteEspecial = {
 ser:'soy eres es somos sois son', ir:'voy vas va vamos vais van',
 haber:'he has ha hemos habéis han', estar:'estoy estás está estamos estáis están',
 dar:'doy das da damos dais dan', ver:'veo ves ve vemos veis ven',
 prever:'preveo prevés prevé prevemos prevéis prevén',
 tener:'tengo tienes tiene tenemos tenéis tienen', venir:'vengo vienes viene venimos venís vienen',
 decir:'digo dices dice decimos decís dicen', oír:'oigo oyes oye oímos oís oyen',
 reír:'río ríes ríe reímos reís ríen', freír:'frío fríes fríe freímos freís fríen',
 huir:'huyo huyes huye huimos huis huyen', fluir:'fluyo fluyes fluye fluimos fluis fluyen'
}
const yo = {
 satisfacer:'satisfago', saber:'sé', caber:'quepo', hacer:'hago', traer:'traigo', caer:'caigo', poner:'pongo',
 salir:'salgo', valer:'valgo'
}
const perfectoEspecial = {
 ser:'fui fuiste fue fuimos fuisteis fueron', ir:'fui fuiste fue fuimos fuisteis fueron',
 dar:'di diste dio dimos disteis dieron', ver:'vi viste vio vimos visteis vieron',
 satisfacer:'satisfice satisficiste satisfizo satisficimos satisficisteis satisficieron',
 hacer:'hice hiciste hizo hicimos hicisteis hicieron',
 reír:'reí reíste rio reímos reísteis rieron', freír:'freí freíste frio freímos freísteis frieron',
 huir:'hui huiste huyó huimos huisteis huyeron', fluir:'flui fluiste fluyó fluimos fluisteis fluyeron'
}
const fuertes = {
 estar:'estuv', andar:'anduv', tener:'tuv', haber:'hub', poner:'pus', poder:'pud',
 querer:'quis', saber:'sup', venir:'vin', caber:'cup', traer:'traj', decir:'dij'
}
const imperfectoEspecial = {
 ser:'era eras era éramos erais eran', ir:'iba ibas iba íbamos ibais iban',
 ver:'veía veías veía veíamos veíais veían'
}
const futuroEspecial = {
 satisfacer:'satisfar', tener:'tendr', decir:'dir', hacer:'har', haber:'habr', saber:'sabr', salir:'saldr',
 venir:'vendr', caber:'cabr', querer:'querr', poner:'pondr', poder:'podr', valer:'valdr'
}
const participios = {
 inscribir:'inscrito', suscribir:'suscrito', disolver:'disuelto', satisfacer:'satisfecho', proveer:'provisto', abrir:'abierto', cubrir:'cubierto', decir:'dicho', escribir:'escrito', hacer:'hecho',
 morir:'muerto', poner:'puesto', resolver:'resuelto', romper:'roto', ver:'visto',
 volver:'vuelto', imprimir:'impreso', freír:'frito'
}
const gerundios = {
 ir:'yendo', poder:'pudiendo', decir:'diciendo', venir:'viniendo', reír:'riendo', freír:'friendo'
}

// Orden común de las seis columnas: yo, tú, él/ella/usted, nosotros,
// vosotros, ellos/ellas/ustedes.
const finales = {
 ar:lista('o as a amos áis an'), er:lista('o es e emos éis en'),
 ir:lista('o es e imos ís en'), pasadoAR:lista('é aste ó amos asteis aron'),
 pasado:lista('í iste ió imos isteis ieron'), hiato:lista('í íste yó ímos ísteis yeron'),
 fuerte:lista('e iste o imos isteis ieron'), futuro:lista('é ás á emos éis án'),
 imperfectoAR:lista('aba abas aba ábamos abais aban'),
 imperfecto:lista('ía ías ía íamos íais ían')
}
const vocal = r => /[aeo]$/.test(r)
const conY = r => /u$/.test(r) && !/[gq]u$/.test(r)
const modelo = v => familias.get(v)??v
const prefijo = v => v.slice(0,v.length-modelo(v).length)
function raizDebil(v) {
 const base=cambios.get(v)
 if (!base||!v.endsWith('ir')||v==='reunir') return v.slice(0,-2)
 return base.replace(/ie(?=[^aeiou]*$)/,'i').replace(/ue(?=[^aeiou]*$)/,'u')
}
function presente(v,i) {
 if (presenteEspecial[v]) return lista(presenteEspecial[v])[i]
 if (i===0&&yo[v]) return yo[v]
 const tipo=v.slice(-2)
 let r=v.slice(0,-2)
 if (i!==3&&i!==4) {
  r=cambios.get(v)??r
  if (conY(r)&&tipo==='ir') r+='y'
 }
 if (i===0&&tipo!=='ar') {
  if (/[aeiou]c$/.test(r)) r=r.slice(0,-1)+'zc'
  else r=r.replace(/c$/,'z').replace(/g$/,'j').replace(/gu$/,'g')
 }
 return r+finales[tipo][i]
}
function pasado(v,i) {
 if (perfectoEspecial[v]) return lista(perfectoEspecial[v])[i]
 const fuerte=fuertes[v]??(v.endsWith('ducir')?v.slice(0,-3)+'j':null)
 if (fuerte) return fuerte+(i===5&&fuerte.endsWith('j')?'eron':finales.fuerte[i])
 const tercera=i===2||i===5
 let r=v.slice(0,-2)
 if (v.endsWith('ar')) {
  if (i===0) r=r.replace(/gu$/,'gü').replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c')
  return r+finales.pasadoAR[i]
 }
 if (vocal(r)) return r+finales.hiato[i]
 if (tercera&&conY(r)) return r+finales.hiato[i]
 return (tercera?raizDebil(v):r)+finales.pasado[i]
}
function forma(v,t,i) {
 const base=modelo(v), pre=prefijo(v)
 if (t==='presente') return v==='prever'?presente(v,i):pre+presente(base,i)
 if (t==='pasado') {
  if (v==='prever'&&(i===0||i===2)) return i===0?'preví':'previó'
  if (v==='sonreír'&&i===2) return 'sonrió'
  return pre+pasado(base,i)
 }
 if (t==='imperfecto') {
  if (imperfectoEspecial[base]) return pre+lista(imperfectoEspecial[base])[i]
  return v.slice(0,-2)+(v.endsWith('ar')?finales.imperfectoAR:finales.imperfecto)[i]
 }
 const raiz=base==='decir'&&pre?v:pre+(futuroEspecial[base]??base)
 return raiz.replace(/ír$/,'ir')+finales.futuro[i]
}

const normal = s => typeof s==='string'&&s.length<=80?s.trim().normalize('NFC').toLowerCase():''
const sinTildes = s => s.replace(/[áéíóú]/g,c=>'aeiou'['áéíóú'.indexOf(c)])
const lemas = new Map([...verbos].map(v=>[sinTildes(v),v]))
function infinitivo(s) {
 const v=normal(s)
 return verbos.has(v)?v:lemas.get(v)
}
export function lemas56() {
 return [...verbos]
}
export function conjugar56(lema,tiempo,persona,numero,modo='simple') {
 const v=infinitivo(lema)
 if (!v||![1,2,3].includes(persona)||!['singular','plural'].includes(numero)) return null
 if (!['pasado','presente','futuro'].includes(tiempo)) return null
 if (modo!=='simple'&&!(modo==='imperfecto'&&tiempo==='pasado')) return null
 return forma(v,modo==='imperfecto'?modo:tiempo,persona-1+(numero==='plural'?3:0))
}
export function participio56(lema) {
 const v=infinitivo(lema)
 if (!v) return null
 const especial=participios[modelo(v)]
 if (especial) return prefijo(v)+especial
 const r=v.slice(0,-2)
 return r+(v.endsWith('ar')?'ado':vocal(r)?'ído':'ido')
}
export function gerundio56(lema) {
 const v=infinitivo(lema)
 if (!v) return null
 const base=modelo(v)
 if (gerundios[base]) return prefijo(v)+gerundios[base]
 const r=prefijo(v)+raizDebil(base)
 return r+(v.endsWith('ar')?'ando':vocal(r)||conY(r)?'yendo':'iendo')
}

// Índice perezoso. Una grafía puede tener distintas personas, tiempos o lemas.
// Nunca se quitan tildes explícitas ni se confunden la ñ y la n.
let indice
function generarIndice() {
 const exactas=new Map(), aproximadas=new Map()
 function guardar(ficha) {
  const insertar=(mapa,k,f)=>{
   if (!mapa.has(k)) mapa.set(k,[])
   mapa.get(k).push(f)
  }
  insertar(exactas,ficha.forma,ficha)
  const clave=sinTildes(ficha.forma)
  if (clave!==ficha.forma) insertar(aproximadas,clave,{...ficha,sinTilde:true})
 }
 for (const lema of verbos) {
  for (const t of ['presente','pasado','imperfecto','futuro']) {
   for (let i=0;i<6;i++) {
    guardar({lema,tiempo:t==='imperfecto'?'pasado':t,persona:i%3+1,
     numero:i<3?'singular':'plural',forma:forma(lema,t,i),
     modo:t==='imperfecto'?'imperfecto':'simple'})
   }
  }
 }
 guardar({lema:'haber',tiempo:'presente',persona:3,numero:'singular',forma:'hay',modo:'simple',impersonal:true})
 return {exactas,aproximadas}
}
export function analizarVerbo56(token) {
 const s=normal(token)
 if (!/^[a-záéíóúñü]+$/u.test(s)) return []
 indice??=generarIndice()
 return [...(indice.exactas.get(s)??[]),...(indice.aproximadas.get(s)??[])].map(f=>({...f}))
}

// Las etiquetas enseñadas en el hilo tienen flexión independiente.
// Solo se llama tras una equivalencia expresa con un verbo conocido.
export function flexionNueva59(lema,tiempo,persona,numero,modo='simple') {
 if(typeof lema!=='string'||!/^[a-zñáéíóú]{2,24}(?:ar|er|ir)$/u.test(lema)||
    !['presente','pasado','futuro'].includes(tiempo)||![1,2,3].includes(persona)||
    !['singular','plural'].includes(numero))return null
 if(modo!=='simple'&&!(modo==='imperfecto'&&tiempo==='pasado'))return null
 return forma(lema,modo==='imperfecto'?modo:tiempo,persona-1+(numero==='plural'?3:0))
}
