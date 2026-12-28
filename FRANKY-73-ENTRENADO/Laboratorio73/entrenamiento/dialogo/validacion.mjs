// Conversaciones escritas aparte, no importadas en el ajuste. Los casos
// que comparten premisas tienen consultas distintas, no son muestras iid.
const maletin='El maletín negro pertenece a Silvana.'
const taller='Bernabé es el propietario del taller.'
const optica='La óptica es propiedad de Noé.'
const rueda='La rueda de repuesto es de Ángela Mar.'
const nota='El parte indica que la linterna pertenece a Marisa.'
const listado='Según el registro, Jacinto posee la linterna.'
const rectifica='El registro rectifica: la dueña de la linterna es Marisa.'
const sonda='Según Zita, la sonda está en el hangar.'
const otra='Orestes afirma que la sonda está en el observatorio.'
const lacre='El lacre es amarillo.'
const cine='Paz dirige el cortometraje.'
const patron='¿A quién pertenece la linterna?'
const q='¿De quién es el maletín negro?'
const casos=[]
function agregar(grupo,valor,turnos,opciones={}){
 casos.push({grupo,turnos,valor,...opciones})
}
agregar('pertenencia','Silvana',[maletin,taller,q])
agregar('pertenencia','maletín negro',[taller,maletin,'¿Qué posee Silvana?'])
agregar('pertenencia','Bernabé',[taller,optica,'¿De quién es el taller?'])
agregar('pertenencia','Noé',[optica,taller,'¿Quién es el dueño de la óptica?'])
agregar('pertenencia','Ángela Mar',[rueda,'¿A quién le pertenece la rueda de repuesto?'])
agregar('pertenencia','camafeo',[maletin,'Leila posee el camafeo.','¿Qué pertenece a Leila?'])
agregar('pertenencia','Max',['Max posee el trípode. ¿De quién es el trípode?'])
agregar('pertenencia','Noé',[maletin,optica,q,'¿Y la óptica?'])
agregar('relación','Katia',['Higinio es el socio de Natán.','Katia es la compañera de Natán.','¿Quién es la compañera de Natán?'])
agregar('relación','Natán',['Katia es compañera de Natán.','¿De quién es compañera Katia?'])
agregar('relación','Pilar',['La madrina de Zenón se llama Pilar.','¿Quién es la madrina de Zenón?'])
agregar('relación','Yago',['El capitán del velero es Yago.','¿Cómo se llama el capitán del velero?'])
agregar('relación','Pradera',['El destino del tranvía es Pradera.','¿Cuál es el destino del tranvía?'])
agregar('relación','Marino',['El seudónimo de Gabriel es Marino.','¿Cuál es el seudónimo de Gabriel?'])
agregar('acción','Paz',[cine,'Amaro dirige el documental.','¿Quién dirige el cortometraje?'])
agregar('acción','cortometraje',[cine,'¿Qué dirige Paz?'])
agregar('acción','Zaira',['Zaira pule la piedra caliza.','¿Quién pule la piedra caliza?'])
agregar('acción','campana azul',['Lázaro forja la campana azul.','¿Qué forja Lázaro?'])
agregar('acción','Benito',['Milena patrocina a Benito.','¿A quién patrocina Milena?'])
agregar('acción','Milena',['Milena patrocina a Benito.','¿Quién patrocina a Benito?'])
agregar('acción','Román',['Gala trabaja con Román.','¿Con quién trabaja Gala?'])
agregar('atribución','Marisa',[nota,patron],{fuente:'parte'})
agregar('atribución','Jacinto',[nota,listado,'¿Según el registro, quién posee la linterna?'],{fuente:'registro'})
agregar('atribución','Marisa',[nota,listado,'¿De quién es la linterna según el parte?'],{fuente:'parte'})
agregar('atribución','el registro',[nota,listado,'¿Quién dice que la linterna es de Jacinto?'])
agregar('atribución','hangar',[sonda,otra,'¿Dónde está la sonda según Zita?'],{fuente:'Zita'})
agregar('atribución','Orestes',[sonda,otra,'¿Quién afirma que la sonda está en el observatorio?'])
agregar('atribución','Hernán',['Ariadna asegura que Hernán arregla el molino.','¿Quién arregla el molino?'],{fuente:'Ariadna'})
agregar('atribución','arcilla',['La vasija es de arcilla según Fiorella.','¿De qué material es la vasija?'],{fuente:'Fiorella'})
agregar('conflicto',null,[nota,listado,patron],{conflicto:['Marisa','Jacinto']})
agregar('conflicto',null,[listado,nota,nota,patron],{conflicto:['Marisa','Jacinto']})
agregar('conflicto',null,[sonda,otra,'¿Dónde está la sonda?'],{conflicto:['hangar','observatorio']})
agregar('conflicto',null,[lacre,'Félix señala que el lacre es violeta.','¿De qué color es el lacre?'],{conflicto:['amarillo','violeta']})
agregar('conflicto',null,[maletin,'El maletín negro no pertenece a Silvana.',q],{conflicto:['Silvana']})
agregar('conflicto',null,[nota,listado,'El registro rectifica: la linterna es de Azucena.',patron],{conflicto:['Marisa','Azucena']})
agregar('conflicto',null,['Según Gala, la portavoz del consejo es Olga.','Según Ramiro, Adela es la portavoz del consejo.','¿Quién es la portavoz del consejo?'],{conflicto:['Olga','Adela']})
agregar('revisión','Marisa',[nota,listado,rectifica,patron],{fuente:'parte'})
agregar('revisión','Marisa',[nota,listado,rectifica,'¿Según el registro, quién posee la linterna?'],{fuente:'registro'})
agregar('revisión','Leonor',[nota,listado,'Me equivoqué. Leonor es la propietaria de la linterna.',patron])
agregar('revisión','Teo',[maletin,'Rectifico, el maletín negro es de Teo.',q])
agregar('revisión','Cris',[rueda,'Perdón, de Cris.','¿Quién posee la rueda de repuesto?'])
agregar('revisión','Silvana',[maletin,'El maletín blanco pertenece a Rosario.','Corrijo, el maletín blanco pertenece a Willy.',q])
agregar('revisión','Nadia',['La traductora de Mara es Julia.','Rectifico, Nadia es la traductora de Mara.','¿Quién es la traductora de Mara?'])
agregar('revisión','mapa antiguo',['Ester examina la escultura.','Corrección: Ester examina el mapa antiguo.','¿Qué examina Ester?'])
agregar('ausencia',null,['El maletín negro no pertenece a Silvana.',q])
agregar('ausencia',null,[nota,listado,'¿De quién es la linterna según Eloísa?'])
agregar('ausencia',null,[maletin,'Corrijo, el maletín negro no pertenece a Silvana.',q])
agregar('ausencia',null,['El maletín negro es de lona.',q])
agregar('ausencia',null,['El maletín negro es naranja.',q])
agregar('ausencia',null,[maletin,'El maletín rojo pertenece a Matías.','¿Quién posee el maletín verde?'])
agregar('ausencia',null,[maletin,'Rectifico, el maletín negro es de Berta.','¿Qué posee Silvana?'])
agregar('ausencia',null,['Puede que el maletín negro pertenezca a Rita.',q])
export {casos}
