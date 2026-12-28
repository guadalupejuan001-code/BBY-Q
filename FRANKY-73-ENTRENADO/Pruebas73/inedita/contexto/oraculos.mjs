// Expresiones sobre texto en minúsculas y sin tildes. Las alternativas se acotan a palabras completas.
// Respuesta requerida (todos), confusiones explícitas, indicios del dato faltante.
export const reglas = {
 salina: [['medusa'], '', 'caseta|nombre|llama\\w*|bautiza\\w*'],
 cetreria: [['dardo'], 'pipo', 'azor|nombre|llama\\w*'],
 tinte: [['indigo'], 'ambar', 'tinte|color|elegi\\w*|escog\\w*|quedaste|elegido'],
 apicultura: [['7|siete'], '', 'cuantas|cantidad|numero|colmenas'],
 organillo: [['afin\\w*','organillos?'], '', 'oficio|trabaj\\w*|profesion|dedic\\w*|ocupacion'],
 espeleologia: [['jueves'], 'domingo', 'dia|fecha|salida|sali\\w*|cuando'],
 tramoya: [['cora'], 'mauro', 'telon|quien|encarg\\w*'],
 ballenera: [['f|efe'], '', 'pantalan|letra|donde|chalupa'],
 barricas: [['castano'], '', 'madera|barricas|material'],
 herbario: [['malva'], 'ocre', 'color|liquen|tono'],
 planetario: [['18[.: ]40(?:h)?|(?:las )?(?:0?6|seis)(?: y |[.: ])(?:40|cuarenta)(?: de la tarde| ?p\\.? ?m)?'], '', 'hora|inicio|comienza|empieza|cuando|empieza\\w*'],
 titeres: [['tejon'], '', 'titere\\w*|favorit\\w*|gust\\w*|prefier\\w*'],
 queseria: [['arcon'], 'nevera', 'donde|lugar|sitio|cuajo|ubicacion'],
 marioneta: [['iria'], '', 'hermana|nombre|llama\\w*'],
 caligrafia: [['46|cuarenta y seis'], '', 'precio|tinta|cuesta|cost\\w*|cuanto|desglose|curso'],
 faro: [['camarinas'], '', 'pueblo|localidad|vives|vivis|resid\\w*|domicilio|donde'],
 trineo: [['nube','risco'], '', 'otro|segundo|restante|uno de|falta uno'],
 encuadernacion: [['lino'], 'seda|verde', 'hilo|material|primer\\w*|fibra'],
 romeria: [['zanfona|zanfonia|sinfonia de rueda'], '', 'instrumento|toc\\w*'],
 boveda: [['38|treinta y ocho'], '83|ochenta y tres', 'numero|cajon|cual|numeracion']
}
