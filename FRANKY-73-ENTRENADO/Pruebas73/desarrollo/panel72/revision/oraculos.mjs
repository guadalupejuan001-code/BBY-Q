// Respuestas clara y corregida, tema, dato que se debe preguntar, otras opciones o insumos.
export const oraculos = {
  carpeta:['verde','roj[ao]','carpeta|alba|color','color|verde.*roja|roja.*verde','azul'],
  cita:['lunes','jueves','dia|cita|dentista|fecha','dia|fecha'],
  origen:['cadiz','burgos','ciudad|nora|naci\\w*','nac\\w*|ciudad natal|lugar de origen','lisboa'],
  anillo:['plata','cobre','metal|anillo|material','metal|material|de que (?:esta hecho|es)'],
  cajon:['arriba|superior|alto','abajo|inferior|bajo','cajon\\w*|llave','cajon\\w*|donde|arriba.*abajo|abajo.*arriba'],
  via:['seis|6','nueve|9','via|tren','via|por donde'],
  turno:['luis','sara','abr\\w*|apertura|sabado','(?:quien|persona).*(?:abr\\w*|apertura)|(?:abr\\w*|apertura).*quien','pilar'],
  fichas:['cinco|5','ocho|8','fichas|cantidad|inicio','(?:cuant\\w*|numero|cantidad).*(?:tenia\\w*|inicial\\w*|principio|inicio|empez\\w*|comenz\\w*|antes|partida)|(?:inicio|principio|antes|inicial\\w*).*(?:cuant\\w*|numero|cantidad)',null,['siete|7','diez|10']],
  idioma:['italiano','aleman','idioma|lengua|pelicula|audio','idioma|lengua|en que hablan'],
  perra:['galg[ao]','mastin[a]?','perra|nube|joel|raza','raza|tipo de perro'],
  abuela:['rosa','olga','iris|abuela|madre|leo','madre de iris|mama de iris|abuela materna|nombre de (?:la |su )?(?:madre|abuela)'],
  precio:['doce|12','dieciocho|18','precio|cost\\w*|cuaderno\\w*|euros','(?:cuanto|precio|cost\\w*|valor).*(?:cada|por |unidad|unitario|un cuaderno|uno|los cuadernos)|(?:cada|unidad|unitario|un cuaderno).*(?:cuanto|precio|cost\\w*|val\\w*)',null,['cuatro|4','seis|6']],
  carrera:['ana','berta','carrera|meta|orden|gano|ganadora|primera','(?:quien|cual).*(?:antes|primera|meta|gano|ganadora|delante)|(?:tiempo\\w*|orden) de (?:llegada|entrada)'],
  ruta:['puerto','hospital','autobus|museo|parada|trayecto','(?:despues|sigue|siguiente|tras|luego).*museo|museo.*(?:sigue|siguiente|despues)|segunda parada']
}
