// Controles con alternativas explícitas, alusiones, falsa pista,
// desmentido y cambio de turno. Cada molde constituye una sola familia.
// Las sustituciones de nombres y los controles no crean familias nuevas.
export function variaciones(){
 const resultado=[]
 for(const [n,[a,b,x,y,z,w,u,v,p,q]] of [
  ['Dina','Berta','Jaral','Senda','púrpura','granate','farol','cuadro','garaje','desván'],
  ['Yolanda','Mina','Brial','Toril','ocre','celeste','bastón','telón','patio','granero'],
  ['Ítaca','Irene','Mural','Belén','carmesí','escarlata','frutero','violín','salón','comedor']
 ].entries()){
  let panel='variaciones'
  function grupo(nombre,opciones,inicio,pregunta,...variantes){
   const familia=panel+'/'+nombre
   for(const [k,[respuesta,...trozos]] of variantes.entries()){
    resultado.push({panel,familia,id:[familia,n,k].join('/'),
     turnos:[inicio,...trozos,pregunta].filter(Boolean),
     objetivo:opciones[respuesta]??null,rival:opciones[1-respuesta]??null})
   }
  }
  grupo('mudanza',[x,y],a+' vive en '+x+'.','¿Dónde vive ahora '+a+'?',
   [0,b+' vive en '+y+'.'],[1,'Ha dejado esa ciudad. Ahora reside en '+y+'.'],
   [0,b+' se acaba de trasladar a '+y+'.'],[-1,'Se acaba de mudar a otra ciudad.'],
   [1,'Me equivoqué, confundí a las dos. '+a+' vive en '+y+'.'])
  grupo('complemento',[x,y],a+' acaba de actuar.','¿En qué ciudad actuó '+a+'?',
   [0,a+' actuó en el auditorio de '+x+'.'],[1,a+' actuó en el auditorio de '+y+'.'],
   [0,b+' actuó en '+y+'.',a+' actuó en '+x+'.'],
   [-1,b+' actuó en '+x+'.',a+' actuó en el auditorio de otra ciudad.'])
  grupo('identidad',[a,b],'En el despacho están '+a+' y '+b+'.','¿Quién recibió el aviso?',
   [0,'La persona que recibió el aviso fue '+a+'.'],[1,'La persona que recibió el aviso fue '+b+'.'],
   [-1,'La persona que recibió el aviso no dio su nombre.'],
   [0,'Una sola persona recibió el aviso. Fue '+a+'.'])
  grupo('responsable',[a,b],'El '+u+' lo guarda '+a+'.','¿Quién guarda ahora el '+u+'?',
   [0,b+' guarda el '+v+'.'],[1,a+' se lo pasó a '+b+'.'],
   [-1,a+' se lo acaba de entregar a otra compañera.'],[-1,'Ahora lo guarda otra persona.'],
   [1,'Rectifico, '+b+' guarda el '+u+'.'])
  grupo('lugar',[p,q],'El '+u+' está en el '+p+'.','¿Dónde está el '+u+'?',
   [1,'Se lo llevaron al '+q+'.'],[0,'El '+v+' está en el '+q+'.'],
   [-1,'Me dicen que alguien lo cambió de sitio.'],[-1,'Lo he movido a otro sitio.'],
   [1,'Acabo de comprobarlo, el '+u+' está en el '+q+'.'])
  if(n===0)grupo('agenda',['lunes','viernes'],'La exhibición es el lunes.','¿Qué día es la exhibición?',
   [0,'El viernes solo hacemos los ensayos.'],[1,'Nos han avisado del cambio al viernes.'],
   [-1,'Al final la han aplazado, falta poner fecha.'],
   [1,'Había una errata. Será el viernes.'])
  grupo('desmentido',[z,w],'El '+u+' es '+z+'.','¿De qué color es el '+u+'?',
   [0,'El '+v+' es '+w+'.'],[1,'Perdona, he confundido los objetos. El '+u+' es '+w+'.'],
   [-1,'Ese era el '+v+'. No he visto el '+u+'.'],
   [0,'Mi error fue el del '+v+'. El '+u+' sí es '+z+'.'])
  grupo('desacuerdo',[x,y],'Solo se permite un destino.','¿Cuál es el destino?',
   [0,'El aviso indica '+x+'. La hoja de ruta también indica '+x+'.'],
   [1,'El aviso indica '+y+'. La hoja de ruta también indica '+y+'.'],
   [-1,'El aviso indica '+x+'. La hoja de ruta indica '+y+'.'],
   [1,'El aviso indica '+x+'. La hoja de ruta indica '+y+'.','El aviso es antiguo. Vale la hoja de ruta.'])
  grupo('secuencia',[a,b],a+' y '+b+' llegaron juntas.','¿Quién salió la última?',
   [0,b+' salió antes que '+a+'.'],[1,a+' salió antes que '+b+'.'],
   [-1,'Estaban hablando justo antes de salir.'],[1,'Las vi salir, primero '+a+' y luego '+b+'.'])
  grupo('posesivo',[u,v],a+' trajo el '+u+' y '+b+' trajo el '+v+'.','¿Qué guardé?',
   [0,'Guardé lo que trajo '+a+'.'],[1,'Guardé lo que trajo '+b+'.'],
   [-1,'Guardé uno de los dos objetos.'],[0,'Guardé el '+u+' en el '+p+'.'])
  grupo('fuente',[z,w],a+' dice que el '+u+' es '+z+'.','¿De qué color es el '+u+' según '+b+'?',
   [0,b+' dice que el '+u+' es '+z+'.'],[1,b+' dice que el '+u+' es '+w+'.'],
   [-1,b+' dice que el '+v+' es '+w+'.'],[0,b+' también cree que es '+z+'.'])
  grupo('recipiente',[p,q],'El '+u+' está en un baúl.','¿En qué parte de la casa está el '+u+'?',
   [0,'El baúl está en el '+p+'.'],[1,'El baúl está en el '+q+'.'],
   [1,'El baúl estaba en el '+p+'. Lo llevé al '+q+'.'])
  grupo('cadenas',[x,y],
   'Los zenales de tono '+z+' viajan a '+x+'. Los zenales de tono '+w+' van a '+y+'.',
   '¿A qué ciudad viaja el zenal de '+a+'?',
   [0,'El zenal de '+a+' es '+z+'.'],[1,'El zenal de '+a+' es '+w+'.'],
   [-1,'El zenal de '+b+' es '+z+'.'],
   [1,'El zenal de '+a+' es del mismo tono que el de '+b+'. El de '+b+' es '+w+'.'])
  grupo('inversa',[a,b],
   a+' vive en '+x+'. '+b+' vive en '+y+'.','¿Quién vive en la ciudad que visité?',
   [0,'Visité '+x+'.'],[1,'Visité '+y+'.'],[-1,'Visité una de las dos ciudades.'],
   [0,'Visité '+x+' y pasé la noche en '+y+'.'])
  grupo('condicion',[u,v],
   'Si la luz es '+z+', se ilumina el '+u+'. Si es '+w+', se ilumina el '+v+'.',
   '¿Qué se ilumina?',
   [0,'La luz es '+z+'.'],[1,'La luz es '+w+'.'],[-1,'El suelo es '+z+'.'],
   [1,'La luz es del mismo color que el techo. El techo es '+w+'.'])
  panel='composiciones'
  grupo('rutas',[p,q],
   'Quien visite '+x+' recibe un sello '+z+' y quien visite '+y+' recibe uno '+w+'.',
   '¿A qué lugar podrá entrar '+a+'?',
   [0,'El sello '+z+' da acceso al '+p+' y el '+w+' al '+q+'.',a+' visitó '+x+'.'],
   [1,'El sello '+z+' da acceso al '+p+' y el '+w+' al '+q+'.',a+' visitó '+y+'.'],
   [-1,'El sello '+z+' da acceso al '+p+' y el '+w+' al '+q+'.',b+' visitó '+y+'.'])
  grupo('taller',[u,v],
   'En el '+p+' todos montan el '+u+' y en el '+q+' todos montan el '+v+'.',
   '¿Qué objeto monta '+a+'?',
   [0,a+' trabaja en el '+p+'.'],[1,a+' trabaja en el '+q+'.'],
   [-1,b+' trabaja en el '+q+'.'])
  grupo('simbolos',[x,y],
   'Para el '+u+' se usa un símbolo '+z+' y para el '+v+' uno '+w+'. Un símbolo '+z+' señala '+x+' y uno '+w+' señala '+y+'.',
   '¿Qué ciudad señala el símbolo de mi objeto?',
   [0,'Mi objeto es el '+u+'.'],[1,'Mi objeto es el '+v+'.'],[-1,'Mi objeto es uno de los dos.'])
  grupo('ubicacion',[p,q],
   'El '+u+' está en el '+p+'. El '+v+' está en el '+q+'.',
   '¿Dónde está el objeto que busca '+a+'?',
   [0,a+' quiere encontrar el '+u+'.'],[1,a+' busca el '+v+'.'],
   [-1,b+' busca el '+u+'.'],[1,a+' busca el objeto de '+b+'.',b+' es la dueña del '+v+'.'])
  grupo('filtro',[a,b],
   a+' trabaja en '+x+' y '+b+' en '+y+'. En '+x+' se fabrican lápices y en '+y+' se fabrican jarras.',
   '¿Quién trabaja en la ciudad que fabrica el producto que compré?',
   [0,'Compré lápices.'],[1,'Compré jarras.'],[-1,'Compré uno de los dos productos.'])
  grupo('sustitucion',[a,b],
   a+' trae un '+u+' y '+b+' un '+v+'.',
   '¿Quién trae el objeto que dejé en el '+p+'?',
   [0,'Dejé el '+v+' en el '+q+' y el '+u+' en el '+p+'.'],
   [1,'Dejé el '+v+' en el '+p+' y el '+u+' en el '+q+'.'],
   [-1,'Dejé un objeto en el '+p+' y otro en el '+q+'.'])
  grupo('relevo',[x,y],
   a+' va a '+x+'. '+b+' va a '+y+'.',
   '¿Adónde va la responsable final del envío?',
   [0,'La responsable era '+b+'. La reemplazó '+a+'.'],
   [1,'La responsable era '+a+'. La reemplazó '+b+'.'],
   [-1,'La responsable era '+a+'. Todavía no conocemos a su sustituta.'])
  grupo('materia',[u,v],
   'En '+x+' sólo producen latón y en '+y+' sólo producen plata. El '+u+' es de latón y el '+v+' de plata.',
   '¿Qué objeto está hecho del metal que se produce en mi ciudad?',
   [0,'Vivo en '+x+'.'],[1,'Vivo en '+y+'.'],[-1,a+' vive en '+x+'.'])
 }
 return resultado
}
