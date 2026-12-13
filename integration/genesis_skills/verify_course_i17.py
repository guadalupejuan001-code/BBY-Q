"""Synthetic instructor. Annotations stay outside the installed runtime."""
from dataclasses import dataclass
import re
from random import Random

@dataclass
class Task:
    code:str
    name:str
    domain:str
    forms:list
    response:str
    fields:dict
    derive:object
    demo:dict

def pool(s):return s.split('|')

def course():
    tasks=[]
    def add(code,name,domain,a,b,reply,data,demo,derive=None):
        items=[pool(z)+pool(extra)for z,extra in zip((a,b),MORE[name],strict=True)]
        assert all(len(c)==5 for c in items)
        fields={k:pool(v)if isinstance(v,str) and '|'in v else v for k,v in data.items()}
        tasks.append(Task(code,name,domain,items,reply,fields,derive or (lambda d:{}),dict(zip(fields,demo,strict=True))))

    add('IV-18','metafora','Interpretar cuatro expresiones figuradas dentro de un relato breve.',
        'Al hablar de {tema} usé una metáfora|Para describir {tema} elegí una imagen|Quise representar {tema} con una metáfora',
        'Dije que era {imagen}|Lo llamé {imagen}|Mi imagen fue {imagen}',
        'Al describir {tema} como {imagen} podrías referirte a {lectura}. ¿Va por ahí?',
        dict(tema='subject',imagen={'un laberinto':'una situación difícil de entender','un puente':'una conexión entre dos partes','una brújula':'una guía para decidir','una semilla':'algo que apenas empieza y puede crecer'}),
        ['el proyecto','un laberinto'])
    add('IV-19','analogia','Transferir una relación explícita entre dos pares de objetos y señalar qué se conserva.',
        'Una analogía compara {origen} con {destino}|En esta analogía {origen} representa {destino}|Compara por analogía {origen} con {destino}',
        'El rasgo compartido es {funcion}|Ambos sirven para {funcion}|Se parecen porque permiten {funcion}',
        'La analogía entre {origen} y {destino} se apoya en su capacidad para {funcion}. Otros rasgos podrían ser distintos.',
        dict(origen='object',destino='object2',funcion='action'),
        ['un mapa','un esquema','orientar a quien aprende'])
    add('IV-30','explicar','Explicar una noción mediante su función y un ejemplo concreto en el orden apropiado.',
        'Llamo {termino} a lo que permite {funcion}|En mi glosario {termino} sirve para {funcion}|La palabra {termino} designa algo que ayuda a {funcion}',
        'Un ejemplo cotidiano sería {ejemplo}|Lo ilustro con {ejemplo}|Como ejemplo uso {ejemplo}',
        'Piensa en {ejemplo}. Sirve para {funcion}. Esa es la idea de «{termino}» en tu glosario.',
        dict(termino='concept',funcion='action',ejemplo='object'),['filtro','separar elementos','un colador'])

    add('VIII-42','contexto','Recuperar el referente correcto entre dos asuntos según una referencia ordinal posterior.',
        'Primero hablamos de {asunto} y después de {otro}|Los temas fueron {asunto} y luego {otro}|Empezamos con {asunto} y terminamos con {otro}',
        'Volvamos al {orden} tema|Quiero retomar el {orden} asunto|Me refería al {orden} tema',
        'Retomemos {elegido}. ¿Qué quieres revisar de ese tema?',
        dict(asunto='subject',otro='subject2',orden='primer|segundo'),['el presupuesto','la entrega','primer'],
        lambda d:dict(elegido=d['asunto']if d['orden']=='primer'else d['otro']))

    add('XV-04','fuente','Distinguir observación, testimonio e inferencia y conservar el origen declarado.',
        'La afirmación es que {hecho}|Se sostiene que {hecho}|La idea que revisamos dice que {hecho}',
        'Mi base es {fuente}|La evidencia que tengo es {fuente}|Lo digo por {fuente}',
        'La afirmación «{hecho}» se basa en {clase}. {pregunta}',
        dict(hecho='event',fuente={'lo que vi':('una observación directa','¿En qué condiciones lo viste?'),'lo que me contaron':('un testimonio','¿Quién fue la fuente original?'),'una deducción':('una inferencia','¿De qué premisas partes?'),'una suposición':('una conjetura','¿Qué dato permitiría ponerla a prueba?')}),
        ['el tren llegó tarde','lo que me contaron'])
    add('XV-10','intencion','Interpretar la función de una frase según la intención que declara el hablante.',
        'La frase que dije fue {mensaje}|Mis palabras exactas fueron {mensaje}|Lo que dije en voz alta fue {mensaje}',
        'Mi intención era {intencion}|Con eso pretendía {intencion}|Lo dije para {intencion}',
        'En ese contexto «{mensaje}» funciona como {acto}. {respuesta}',
        dict(mensaje='utterance',intencion={'pedir ayuda':('una petición','Conviene preguntar qué ayuda hace falta.'),'informar':('un aviso','Puedes confirmar que recibiste el aviso.'),'hacer una broma':('una broma','Pregunta cómo se entendió si hay dudas.'),'protestar':('una queja','Pide detalles sobre lo que debería cambiar.')}),
        ['hace frío aquí','pedir ayuda'])
    add('XV-14','dialectica','Recoger una tesis y una objeción para formular una pregunta que relacione ambas.',
        'Mi tesis propone {propuesta}|Defiendo la propuesta de {propuesta}|La tesis es {propuesta}',
        'La objeción es que {objecion}|Me objetan que {objecion}|El reparo es que {objecion}',
        '¿Cómo podríamos {propuesta} teniendo en cuenta que {objecion}? Habría que comprobar si ambas condiciones son compatibles.',
        dict(propuesta='action',objecion='issue'),['abrir antes','falta personal'])
    add('XV-15','argumento','Separar la razón ofrecida de la conclusión sin dar por válida la inferencia.',
        'Mi conclusión es que {conclusion}|Por eso concluyo que {conclusion}|De ahí deduzco que {conclusion}',
        'Parto de que {premisa}|Mi razón es que {premisa}|Lo fundamento en que {premisa}',
        'Partes de «{premisa}» y concluyes «{conclusion}». ¿Qué paso conecta ambas ideas?',
        dict(conclusion='claim',premisa='event'),['debemos salir antes','el tren llegó tarde'])
    add('XV-17','valores','Comparar dos valores declarados y detectar prioridad o empate en una elección.',
        'Doy a {valor} una importancia de {puntos}|Para mí {valor} vale {puntos}|Puntúo {valor} con {puntos}',
        'En cambio doy a {alternativa} una importancia de {peso}|Mi otra prioridad es {alternativa} con {peso}|Al otro lado pongo {alternativa} con {peso}',
        'Al comparar {valor} con {alternativa}, {orden}. La diferencia es de {distancia} puntos.',
        dict(valor='value',puntos='#',alternativa='value2',peso='#'),['la autonomía','9','la estabilidad','6'],
        lambda d:compare(d,'puntos','peso',['pesa más la segunda','las dos pesan igual','pesa más la primera']))
    add('XV-18','dilema','Hacer visibles un beneficio y un coste atribuidos a una decisión ética.',
        'El dilema es si debo {accion}|Estoy ante la decisión ética de {accion}|La decisión difícil es {accion}',
        'Podría proteger {beneficio} pero poner en riesgo {coste}|Se protege {beneficio} a costa de {coste}|Ganaríamos en {beneficio} y perderíamos en {coste}',
        'Al {accion} entran en tensión {beneficio} y {coste}. ¿Qué alternativa protegería ambos intereses y quién resultaría afectado?',
        dict(accion='action',beneficio='value',coste='value2'),['publicar el informe','la transparencia','la privacidad'])
    add('XV-19','creencia','Separar lo que una persona cree de lo que otra reporta y detectar si sus versiones difieren.',
        '{persona} cree que la reunión es en {sitio}|Según {persona} nos reunimos en {sitio}|Para {persona} la sede es {sitio}',
        'El aviso indica {sede}|En la convocatoria figura {sede}|La nota de la reunión dice {sede}',
        '{persona} tiene en mente {sitio}. El aviso menciona {sede}. {comparacion}',
        dict(persona='person',sitio='place',sede='=sitio'),['Ana','Lima','Quito'],
        lambda d:dict(comparacion='Las dos versiones coinciden.'if d['sitio']==d['sede']else'Hay una discrepancia. Conviene confirmar la sede.'))

    add('XVI-02','peticion','Convertir una petición indirecta en una solicitud dirigida a la persona indicada.',
        'Quiero pedirle algo a {persona}|La petición es para {persona}|Tengo una solicitud para {persona}',
        'Necesito que me ayude a {tarea}|Quisiera su ayuda para {tarea}|Me vendría bien su ayuda para {tarea}',
        '{persona}, ¿podrías ayudarme a {tarea} cuando tengas un momento?',
        dict(persona='person',tarea='action'),['Ana','revisar el informe'])
    add('XVI-05','cooperar','Integrar dos compromisos en un reparto de responsabilidades sin intercambiar autores.',
        '{persona} se encarga de {tarea}|La parte de {persona} es {tarea}|En el reparto {persona} va a {tarea}',
        '{colega} se ofrece a {aporte}|Como apoyo {colega} va a {aporte}|El aporte de {colega} será {aporte}',
        'El reparto queda así. A {persona} le corresponde {tarea} y a {colega} le corresponde {aporte}. ¿Les funciona?',
        dict(persona='person',tarea='action',colega='peer',aporte='action2'),['Isa','preparar el borrador','Luis','revisar las cifras'])
    add('XVI-06','liderazgo','Formular una prioridad de equipo y ajustar el seguimiento al obstáculo declarado.',
        'El objetivo del equipo es {meta}|Nuestra prioridad de equipo es {meta}|Como equipo queremos {meta}',
        'Nos frena {obstaculo}|El bloqueo del equipo es {obstaculo}|Para avanzar nos falta resolver {obstaculo}',
        'Nuestra prioridad es {meta}. {paso} ¿Quién se hace cargo y cuándo revisamos el avance?',
        dict(meta='action',obstaculo={'la falta de tiempo':'Acordemos qué parte se puede aplazar.','la falta de información':'Identifiquemos el dato que falta y su fuente.','la falta de coordinación':'Aclaremos el orden de las entregas.','la falta de materiales':'Hagamos una lista de lo indispensable.'}),
        ['terminar la maqueta','la falta de coordinación'])
    add('XVI-08','mediar','Reformular dos intereses en un marco neutral y dar voz a ambas partes.',
        '{persona} pide que se respete {interes}|En la mediación {persona} defiende {interes}|Para llegar a un acuerdo {persona} pide {interes}',
        'La otra parte es {colega} y pide {necesidad}|Por su lado {colega} quiere preservar {necesidad}|Del otro lado {colega} propone cuidar {necesidad}',
        'Entiendo que {persona} quiere proteger {interes} y que {colega} quiere cuidar {necesidad}. ¿Qué opción atendería a ambos?',
        dict(persona='person',interes='value',colega='peer',necesidad='value2'),['Nora','la autonomía','Diego','la estabilidad'])
    add('XVI-09','conflicto','Comparar dos horarios propuestos y sugerir un ajuste concreto cuando hay desacuerdo.',
        '{persona} propone empezar a las {hora}|La hora propuesta por {persona} es {hora}|El horario de {persona} empieza a las {hora}',
        '{colega} prefiere empezar a las {otra_hora}|La preferencia de {colega} es a las {otra_hora}|Por su parte {colega} puede a las {otra_hora}',
        'Entre las propuestas de {persona} y {colega} hay una diferencia de {distancia} h. {orden}',
        dict(persona='person',hora='hour',colega='peer',otra_hora='hour'),['Inés','9','Omar','11'],
        lambda d:compare(d,'hora','otra_hora',['¿La primera persona podría empezar más tarde?','Ya coinciden en la hora. ¿La confirman?','¿La segunda persona podría empezar más tarde?']))
    add('XVI-10','negociar','Comprobar si dos límites de duración dejan margen para un acuerdo.',
        'Puedo dedicar como máximo {maximo} minutos a {actividad}|Mi límite es de {maximo} minutos para {actividad}|Tengo hasta {maximo} minutos para {actividad}',
        'La otra parte pide al menos {minimo} minutos|Necesitan un mínimo de {minimo} minutos|La duración mínima solicitada es de {minimo} minutos',
        'Para {actividad} hay un máximo de {maximo} min y un mínimo solicitado de {minimo} min. {orden} La diferencia es de {distancia} min.',
        dict(maximo='#',actividad='action',minimo='#'),['40','ensayar','25'],
        lambda d:compare(d,'maximo','minimo',['Haría falta renegociar el alcance.','Solo coincide una duración posible.','Hay margen para acordar una duración.']))
    add('XVI-11','emocion','Reconocer el sentimiento nombrado y distinguirlo del hecho que la persona relata.',
        'Cuando {situacion} sentí algo|Lo que pasó fue que {situacion}|Todo empezó cuando {situacion}',
        'Lo que sentí fue {emocion}|Sentí {emocion}|Mi emoción fue {emocion}',
        'Cuentas que {situacion} y nombras {emocion}. {pregunta}',
        dict(situacion='event',emocion={'miedo':'¿Qué te ayudaría a sentir más seguridad?','tristeza':'¿Quieres hablar de lo que más te dolió?','alegría':'¿Qué parte disfrutaste más?','frustración':'¿Qué esperabas que sucediera?','enojo':'¿Qué te habría gustado que fuera distinto?'}),
        ['cancelaron la cita','frustración'])
    add('XVI-12','necesidad','Distinguir la necesidad expresada de la solución que la persona considera.',
        'Lo que necesito de fondo es {necesidad}|Mi necesidad principal es {necesidad}|Lo más importante para mí ahora es {necesidad}',
        'He pensado en {solucion}|Una opción que veo es {solucion}|Para eso se me ocurre {solucion}',
        'Buscas {necesidad}. Has pensado en {solucion}. ¿Esa opción te daría lo que necesitas o exploramos otra?',
        dict(necesidad='value',solucion='action'),['más tiempo para descansar','repartir las tareas'])
    add('XVI-13','trato','Adaptar una invitación al trato formal o cercano que pidió la persona.',
        'Quiero invitar a {persona} a {actividad}|La invitación para {persona} consiste en {actividad}|Voy a proponerle a {persona} que venga a {actividad}',
        'Usa un trato {trato}|Prefiere un tono {trato}|Escribe la invitación en tono {trato}',
        '{persona}, {invitacion} {actividad}?',
        dict(persona='person',actividad='action',trato={'formal':'¿le gustaría','cercano':'¿te apetece','informal':'¿te animas a'}),
        ['Luz','visitar la exposición','formal'])
    add('XVI-14','costumbre','Adaptar un saludo a la costumbre que un grupo comunica sin atribuírsela a toda una cultura.',
        'Visitaré al grupo {grupo}|Me invitaron al grupo {grupo}|Voy a conocer al grupo {grupo}',
        'Allí prefieren {saludo}|La costumbre que me explicaron es {saludo}|Su preferencia para saludar es {saludo}',
        'Con el grupo {grupo}, {pauta} Si alguien prefiere otra forma, sigue su indicación.',
        dict(grupo='team',saludo={'saludar de lejos':'saluda a distancia.','usar los apellidos':'pregunta qué apellido usar.','esperar la presentación':'espera a que te presenten.','evitar el contacto físico':'elige un saludo sin contacto.'}),
        ['Horizonte','saludar de lejos'])
    add('XVI-15','ensenar','Adaptar una actividad al nivel inicial comunicado por quien aprende.',
        'Estoy aprendiendo a {tarea}|Quiero aprender a {tarea}|Me gustaría aprender a {tarea}',
        'Mi nivel es {nivel}|Estoy en el nivel {nivel}|Me considero de nivel {nivel}',
        'Para aprender a {tarea}, {actividad}',
        dict(tarea='action',nivel={'inicial':'empieza por observar un ejemplo y repetir el primer paso.','intermedio':'intenta un caso diferente y compara tu solución con el ejemplo.','avanzado':'explica el método a otra persona y busca un caso donde falle.'}),
        ['editar un video','inicial'])
    add('XVI-17','mentoria','Relacionar una meta individual con un bloqueo y sugerir una práctica de seguimiento.',
        'Mi meta personal es {meta}|En esta mentoría quiero {meta}|A largo plazo me gustaría {meta}',
        'Me cuesta {bloqueo}|El obstáculo que noto es {bloqueo}|Mi dificultad está en {bloqueo}',
        'Quieres {meta} y te cuesta {bloqueo}. {practica} ¿Cuándo te gustaría revisar cómo te fue?',
        dict(meta='action',bloqueo={'empezar':'Elige un primer paso que puedas probar hoy.','mantener el ritmo':'Prueba una rutina breve que puedas repetir.','pedir ayuda':'Prepara una pregunta concreta para alguien de confianza.','evaluar mi avance':'Anota un resultado observable antes y después de practicar.'}),
        ['tocar la guitarra','mantener el ritmo'])
    add('XVI-18','oratoria','Redactar la apertura de una intervención según su propósito y audiencia.',
        'Hablaré ante {publico} sobre {tema}|Mi discurso para {publico} trata de {tema}|Voy a dirigirme a {publico} para hablar de {tema}',
        'Quiero abrir con {recurso}|El recurso de apertura será {recurso}|Empezaré mi discurso con {recurso}',
        '{saludo} {publico}. {inicio} {tema}{cierre}',
        dict(publico='audience',tema='subject',recurso={'una pregunta':('Hola,','¿Qué cambiaría si miráramos de otra manera','?'),'un agradecimiento':('Gracias por venir,','Hoy conversaremos sobre','.'),'una invitación':('Bienvenidos,','Los invito a imaginar una mejora para','.')}),
        ['estudiantes','el transporte','una pregunta'])
    add('XVI-19','aviso','Redactar un aviso de cambio de sede con lugar anterior, nueva ubicación y acción concreta.',
        'La sede anunciada para {actividad} era {anterior}|Habíamos anunciado {actividad} con sede en {anterior}|El encuentro de {actividad} figuraba en {anterior}',
        'La sede nueva será {actual}|Ahora se hará en {actual}|La nueva ubicación es {actual}',
        'Aviso sobre {actividad}. {mensaje} La sede confirmada es {actual}.',
        dict(actividad='meeting',anterior='place',actual='=anterior'),['lectura','Lima','Quito'],
        lambda d:dict(mensaje='Se mantiene el lugar previsto.'if d['anterior']==d['actual']else'El lugar anunciado ha cambiado. Revisa la nueva ubicación antes de salir.'))
    add('XVI-20','presentar','Sintetizar dos resultados observados y distinguir subida, descenso y estabilidad.',
        'La primera medición de {tema} dio {inicio}|En la primera revisión de {tema} contamos {inicio}|El recuento inicial de {tema} fue {inicio}',
        'En la segunda medición contamos {final}|El recuento final fue {final}|La segunda cifra es {final}',
        'En {tema} pasamos de {inicio} a {final}. {orden} La variación absoluta es de {distancia} unidades.',
        dict(tema='subject',inicio='#',final='#'),['la biblioteca','25','35'],
        lambda d:compare(d,'inicio','final',['El recuento subió.','El recuento se mantuvo.','El recuento bajó.']))
    add('XVI-22','norma','Comparar una conducta prevista con una regla de convivencia explícita y detectar el incumplimiento.',
        'La norma de {grupo} exige {regla}|El acuerdo de {grupo} pide {regla}|En el grupo {grupo} es obligatorio {regla}',
        'Mi plan es {conducta}|Lo que pretendo hacer es {conducta}|He decidido {conducta}',
        'En {grupo} se pide {regla}. Tu plan es {conducta}. {juicio}',
        dict(grupo='team',regla='norm',conducta='=regla'),['Horizonte','pedir permiso','omitir el permiso'],
        lambda d:dict(juicio='El plan respeta la norma indicada.'if d['regla']==d['conducta']else'Hay una diferencia. ¿Cómo vas a cumplir la norma?'))
    add('XVI-23','diplomacia','Transformar una crítica en una pregunta negociable sin borrar el motivo de desacuerdo.',
        'No estoy de acuerdo con {tema}|Me opongo a {tema}|Tengo reservas sobre {tema}',
        'Mi preocupación es {riesgo}|Lo que me preocupa es {riesgo}|Me inquieta {riesgo}',
        '¿Podríamos revisar {tema} en conjunto? Me preocupa {riesgo} y quisiera escuchar cómo lo ven.',
        dict(tema='subject',riesgo='risk'),['el presupuesto','el coste del cambio'])
    add('XVI-24','miradas','Asignar a cada persona su propia interpretación y distinguir coincidencia de desacuerdo.',
        '{persona} interpreta el cambio como {idea}|Para {persona} el cambio es {idea}|Según {persona} el cambio representa {idea}',
        '{colega} lo ve como {lectura}|En cambio {colega} lo interpreta como {lectura}|Desde la mirada de {colega} es {lectura}',
        'Para {persona} significa {idea}. Para {colega} significa {lectura}. {relacion}',
        dict(persona='person',idea='view',colega='peer',lectura='=idea'),['Mara','una oportunidad','Noé','un riesgo'],
        lambda d:dict(relacion='Comparten esa interpretación.'if d['idea']==d['lectura']else'Las lecturas difieren. ¿Qué experiencias explican cada una?'))
    add('XVI-25','empatia','Reconocer la vivencia expresada y adaptar el apoyo a una petición explícita, incluso si se corrige.',
        'Me siento {vivencia}|Estoy {vivencia}|Hoy me siento {vivencia}',
        'Solo quiero {apoyo}|Quiero {apoyo}|Ahora necesito {apoyo}',
        'Gracias por contármelo. Dijiste «{vivencia}». {respuesta}',
        dict(vivencia='feeling',apoyo={'que me escuches':'Te escucho. ¿Qué quieres contarme?','un consejo':'Podrías empezar por separar lo que puedes cambiar de lo que está fuera de tu alcance. ¿Te serviría hacerlo juntos?','un poco de espacio':'Te doy espacio. Podemos seguir cuando tú quieras.','que me ayudes a decidir':'¿Qué opciones tienes y qué te importa más al elegir?','desahogarme':'Puedes desahogarte. Te leo sin interrumpirte.','que me oigas':'Te escucho. ¿Qué quieres contarme?','un rato a solas':'Te doy espacio. Podemos seguir cuando tú quieras.','que me des un consejo':'Podrías empezar por separar lo que puedes cambiar de lo que está fuera de tu alcance. ¿Te serviría hacerlo juntos?'}),
        ['frustrado por el proyecto','que me escuches'])
    return tasks


def compare(d,left,right,labels):
    a,b=int(d[left]),int(d[right])
    return dict(orden=labels[1+(a>b)-(a<b)],distancia=str(abs(a-b)))


def cross(a,b):return [x+' '+y for x in pool(a)for y in pool(b)]
POOLS=dict(
    person=pool('Inés|Isabel|Teresa|Vera|Alicia|Luz|Emma|Jade|Luna|Mara|Nora|Celia|Iris|Mar|Sol|Eva|Sara|Elena|Olga|Alba|Paz|Laura|Gabriela|Adriana|Marina|Lola|Rita|Maribel|Dana|Lina|Maya|Aria|Cleo|Lía|Clara|Sonia|Anabel|Alex|Mario|Ariel|Eli|Romina|Tania|Fátima|Aída|Rosa|Rocío|Elsa'),
    peer=pool('Tomás|Diego|Pablo|José|Emilio|Hugo|Jaime|Leo|Luis|Alan|Andrés|David|Marco|Félix|Dante|Mateo|Carlos|René|Jesús|Mario|Sebastián|Omar|Ricardo|Gael|Simón|Víctor|Darío|Héctor|Saúl|Ángel|Daniel|Elías|Juan|Marcos|Alejandro|Rafael|Bruno|Arturo|Nicolás|Pedro|Néstor|Iván|Ernesto|Sergio|Efraín|Germán|Rubén|Ramón'),
    subject=cross('el proyecto|el recorrido|el taller|el presupuesto|el curso|el archivo|el jardín|el programa|el plan|el festival|el seminario|el debate','local|regional|inicial|anual|escolar|comunitario|actual|final|nacional|municipal|alternativo|provisional'),
    subject2=cross('la feria|la propuesta|la ruta|la reunión|la campaña|la entrega|la muestra|la evaluación|la visita|la idea|la agenda|la jornada','general|cultural|especial|mensual|vecinal|universitaria|abierta|pendiente|semanal|nueva|principal|próxima'),
    action=cross('preparar|revisar|redactar|actualizar|organizar|mejorar|presentar|editar|resumir|compartir|explicar|completar','el proyecto|el programa|el acuerdo|el informe|el horario|el calendario|el temario|la agenda|la propuesta|la guía|el capítulo|la presentación'),
    action2=cross('comprobar|ordenar|seleccionar|recopilar|documentar|publicar|discutir|verificar|archivar|enumerar|recoger|comparar','los gastos|las citas|los ejemplos|las notas|los datos|los cambios|las ideas|las fuentes|los resultados|las preguntas|las referencias|los materiales'),
    object=cross('un mapa|un cuaderno|un dibujo|un reloj|un manual|un tablero|un esquema|un diario|un código|un gráfico|un plano|un calendario','digital|antiguo|local|escolar|familiar|de trabajo|de papel|de bolsillo|ilustrado|a color|de viaje|experimental'),
    object2=cross('una guía|una revista|una ficha|una tabla|una ruta|una red|una maqueta|una hoja|una lámina|una lista|una carpeta|una carta','nueva|antigua|de prueba|temática|impresa|de consulta|de ideas|regional|de investigación|de estudio|de referencia|alternativa'),
    concept=cross('esquema|índice|panel|sistema|método|patrón|archivo|modelo|registro|resumen|borrador|formato','básico|completo|visual|ordenado|cronológico|temporal|gráfico|numérico|central|de práctica|local|mensual'),
    event=cross('el equipo|el grupo|la comisión|la escuela|el instituto|el club|la biblioteca|la asociación|el comité|la editorial|el jurado|el consejo','aceptó la oferta|terminó el proyecto|retrasó la reunión|perdió el informe|cambió el horario|pidió una pausa|cerró la oficina|abrió la convocatoria|adelantó la entrega|publicó los resultados|suspendió el taller|anunció otra fecha'),
    utterance=cross('el patio|el salón|el comedor|el lugar|el espacio|el teatro|el pasillo|el estudio|el parque|el café|el hotel|el local','está vacío|tiene mucho ruido|está oscuro|queda lejos|está lleno|está abierto|sigue cerrado|está frío|está ocupado|necesita luz|tiene goteras|tiene eco'),
    claim=cross('conviene|hace falta|sería útil|deberíamos|podríamos|vale la pena|es mejor|propongo|sería sensato|sería preferible|es necesario|parece adecuado','esperar|salir antes|hacer una pausa|preguntar|confirmar la hora|regresar|cambiar de plan|revisar el informe|pedir otra fecha|buscar apoyo|intentar otra vía|probar otra cosa'),
    issue=cross('falta tiempo para|faltan recursos para|hay poco margen para|necesitamos apoyo para|nadie quiere|hay dudas al|existe un riesgo al|no alcanza el tiempo para|falta personal para|se necesita permiso para|es difícil|hay que coordinarse para','empezar|continuar|participar|abrir|revisar|practicar|leer|asistir|acordar el horario|tomar notas|escuchar propuestas|hacer cambios'),
    value=cross('la libertad|la autonomía|la confianza|la equidad|la transparencia|la justicia|la flexibilidad|la participación|la creatividad|la independencia|la tranquilidad|la colaboración','personal|del grupo|del equipo|en casa|en el barrio|en clase|en la comunidad|en el trabajo|en la escuela|en la familia|en el taller|en el proyecto'),
    value2=cross('la privacidad|la estabilidad|la solidaridad|la seguridad|la igualdad|la continuidad|la diversidad|la cohesión|la comodidad|la eficiencia|la calidad|la inclusión','de la comunidad|en la práctica|del colectivo|del centro|del comité|en la oficina|en el aula|en la ciudad|en el club|en el grupo|en el estudio|en la asociación'),
    place=cross('el aula|la sala|el pabellón|el edificio|el auditorio|el salón|la sede|el centro|el patio|la plaza|la biblioteca|el recinto','Norte|Horizonte|Sol|Alameda|Central|Luna|Prado|Aurora|Río|Sur|Oriente|Roble'),
    team=cross('Taller|Círculo|Equipo|Club|Foro|Aula|Comité|Proyecto|Red|Asociación|Colectivo|Espacio','Lago|Verde|Norte|Estrella|Bosque|Jardín|Río|Arena|Aurora|Sol|Luna|Futuro'),
    audience=cross('estudiantes|docentes|vecinos|artistas|deportistas|visitantes|lectores|investigadores|compañeros|integrantes|miembros|representantes','del barrio|del grupo|de la escuela|del equipo|del taller|del foro|del campus|de la región|de la ciudad|del centro|de la comunidad|del club'),
    meeting=cross('lectura|pintura|debate|música|arte|teatro|danza|historia|diseño|poesía|escritura|dibujo','para jóvenes|para principiantes|para docentes|para adultos|en grupo|con invitados|en familia|para estudiantes|con tutores|entre amigos|para visitantes|para vecinos'),
    risk=cross('el coste|la duración|el retraso|la organización|la fecha|el presupuesto|el alcance|el objetivo|la calidad|la preparación|el impacto|el resultado','del cambio|del proyecto|del viaje|del curso|del taller|del plan|del programa|del acuerdo|de la entrega|de la jornada|de la reunión|de la visita'),
    view=cross('una oportunidad|un riesgo|un avance|un problema|un reto|una ventaja|una dificultad|un obstáculo|una mejora|una pérdida|una ayuda|una sorpresa','para el equipo|para el club|para el barrio|para todos|para la ciudad|para la escuela|para la familia|para sus colegas|para el grupo|para los vecinos|para la organización|para la comunidad'),
    feeling=cross('triste|feliz|inquieto|frustrada|contento|agotada|emocionado|confundida|decepcionado|nerviosa|desanimado|aliviada','por el examen|por el cambio de planes|por la visita|por la reunión|por el resultado|por el viaje|por la mudanza|por el curso|por el anuncio|por el proyecto|por la entrevista|por la noticia'))
NORMS=[('pedir permiso','omitir el permiso'),('hablar en voz baja','hablar en voz alta'),
       ('respetar el turno','saltarse el turno'),('guardar silencio','hacer ruido'),
       ('esperar afuera','entrar sin esperar'),('comprar una entrada','pasar sin entrada'),
       ('apagar el móvil','mantener el móvil encendido'),('reservar un lugar','ir sin reserva'),
       ('avisar antes','llegar sin avisar'),('trabajar por parejas','trabajar a solas'),
       ('pedir la palabra','interrumpir'),('confirmar asistencia','omitir la confirmación')]

def labels(task,d):
    values=dict(d,**task.derive(d))
    for field,options in task.fields.items():
        if isinstance(options,dict):
            out=options[d[field]]
            keys=[k for k in re.findall(r'{(\w+)}',task.response)if k not in values]
            values.update(zip(keys,out if isinstance(out,tuple)else [out],strict=True))
    return [values.get(k[1:-1],k)if k.startswith('{')else k for k in re.split(r'({\w+})',task.response)if k]


def render(task,d,indices):
    out=[]
    for templates,i in zip(task.forms,indices,strict=True):
        pattern=templates[i]
        out.append([pattern.format(**d),{k:d[k]for k in re.findall(r'{(\w+)}',pattern)}])
    return out,labels(task,d)


def draw(task,rng,part,j):
    d={}
    numbers=[]
    for key,p in task.fields.items():
        if isinstance(p,dict)or isinstance(p,list):
            d[key]=list(p)[j%len(p)]if part==0 and key=='apoyo' else rng.choice(list(p))
        elif p in ('#','hour'):
            a,b=[(1,29),(30,59),(60,400),(401,9999)][part]if p=='#'else (0,23)
            i=rng.randint(a,b)
            if numbers:
                first=numbers[0]
                i=(first if j%3==1 else rng.randint(a,first-1)if j%3==0 else rng.randint(first+1,b))
            else:i=rng.randint(a+1,b-1)
            numbers.append(i)
            d[key]=str(i)
        elif p.startswith('='):
            other=d[p[1:]]
            if key=='conducta':
                d[key]=other if j%2 else dict(NORMS)[other]
            else:
                seq=POOLS[task.fields[p[1:]]]
                d[key]=other if j%2 else rng.choice([s for s in seq if s!=other])
        elif p=='norm':d[key]=rng.choice(NORMS)[0]
        else:
            seq=POOLS[p]
            lo,hi=[(0,44),(44,76),(76,124),(124,144)][part] if len(seq)>100 else [(0,18),(18,28),(28,39),(39,48)][part]
            d[key]=rng.choice(seq[lo:hi])
    return d

def samples(task,part,seed):
    rng=Random(seed)
    result=[]
    seen=set()
    attempts=0
    while len(result)<[36,24,48,36][part]:
        attempts+=1
        if attempts>5000:raise RuntimeError(task.name)
        j=len(result)
        d=draw(task,rng,part,j)
        i=j%5
        idx=[i,(i+part)%5]
        turns,chunks=render(task,d,idx)
        reply=''.join(chunks)
        if reply in seen:continue
        seen.add(reply)
        if part==0:
            result.append([turns,chunks])
        else:
            questions=[t[0]for t in turns]
            if part==2:
                questions.reverse()
                if j%2==0:
                    # Supply a different, stale fact first. Only an explicit correction replaces it.
                    pos=(j//2)%2
                    fresh=questions[pos]
                    stale=fresh
                    for retry in range(100):
                        if stale!=fresh:break
                        old=draw(task,rng,0,j+1+retry)
                        stale=render(task,old,idx)[0][1-pos][0]
                    if stale==fresh:raise ValueError('Se requiere un dato anterior diferente')
                    questions[pos]=stale
                    questions.append('Corrijo, '+fresh)
            if part==3:
                if j%2:questions.reverse()
                questions=['  '+s+'  .'for s in questions]
            result.append([questions,reply])
    return result

# Authored clarification questions. They do not participate in hypothesis selection.
PROMPTS={
'metafora':('¿Qué tema estabas describiendo?','¿Qué imagen usaste como metáfora?'),
'analogia':('¿Qué dos cosas estás comparando?','¿Qué función tienen en común?'),
'explicar':('¿Cómo se llama y para qué sirve?','¿Qué ejemplo cotidiano usarías?'),
'contexto':('¿Cuáles eran los dos temas, en orden?','¿Quieres retomar el primer tema o el segundo?'),
'fuente':('¿Qué afirmación quieres revisar?','¿En qué se basa esa afirmación?'),
'intencion':('¿Qué palabras usaste?','¿Qué querías lograr al decirlo?'),
'dialectica':('¿Cuál es tu propuesta?','¿Qué objeción te han planteado?'),
'argumento':('¿A qué conclusión llegaste?','¿Qué razón te llevó a esa conclusión?'),
'valores':('¿A qué valor le diste la primera puntuación y cuántos puntos recibió?','¿Qué otro valor quieres comparar y con cuántos puntos?'),
'dilema':('¿Qué decisión estás considerando?','¿Qué se protege y qué se pone en riesgo?'),
'creencia':('¿Quién esperaba la reunión y en qué lugar?','¿Qué lugar menciona el aviso?'),
'peticion':('¿A quién quieres pedirle ayuda?','¿Para qué necesitas ayuda?'),
'cooperar':('¿Quién asume la primera tarea y cuál es?','¿Quién más ayudará y de qué se encargará?'),
'liderazgo':('¿Qué quiere conseguir el equipo?','¿Qué les impide avanzar?'),
'mediar':('¿Quién pide el acuerdo y qué quiere proteger?','¿Quién es la otra parte y qué quiere cuidar?'),
'conflicto':('¿Quién hizo la propuesta y a qué hora quiere empezar?','¿Quién más participa y qué hora prefiere?'),
'negociar':('¿Qué actividad quieres acordar y de cuántos minutos dispones?','¿Cuántos minutos pide como mínimo la otra parte?'),
'emocion':('¿Qué pasó antes de que te sintieras así?','¿Cómo llamarías a lo que sentiste?'),
'necesidad':('¿Qué necesidad intentas atender?','¿Qué opción has pensado para cubrirla?'),
'trato':('¿A quién quieres invitar y para qué actividad?','¿Qué tono quieres usar en la invitación?'),
'costumbre':('¿A qué grupo vas a visitar?','¿Qué forma de saludo te han indicado?'),
'ensenar':('¿Qué quieres aprender a hacer?','¿Cuál dirías que es tu nivel actual?'),
'mentoria':('¿Cuál es tu meta personal?','¿Qué parte te cuesta más?'),
'oratoria':('¿Ante quién vas a hablar y sobre qué tema?','¿Cómo te gustaría abrir el discurso?'),
'aviso':('¿Qué actividad se anunció y dónde iba a realizarse?','¿Qué sede figura ahora?'),
'presentar':('¿Qué estás contando y cuál era la primera cifra?','¿Cuál es la segunda cifra?'),
'norma':('¿Qué regla acordó el grupo y cómo se llama el grupo?','¿Qué tienes pensado hacer?'),
'diplomacia':('¿Con qué estás en desacuerdo?','¿Qué te preocupa de esa propuesta?'),
'miradas':('¿Quién interpreta el cambio y qué significa para esa persona?','¿Quién más opina y cómo lo interpreta?'),
'empatia':('¿Cómo te sientes?','¿Qué necesitas ahora? Puedo escucharte, darte un consejo o dejarte espacio.')}

# Two additional ways to phrase each role. Like the initial forms, these are
# used to make annotated dialogues, never looked up by the installed runtime.
MORE={
'metafora':('Estaba hablando de {tema}|Mi metáfora va sobre {tema}',
            'Lo comparé con {imagen}|Usé la imagen de {imagen}'),
'analogia':('Veo un parecido entre {origen} y {destino}|Encuentro una semejanza entre {origen} y {destino}',
            'Los dos ayudan a {funcion}|En ambos casos puedo {funcion}'),
'explicar':('Uso la palabra {termino} para algo que sirve para {funcion}|Cuando digo {termino} hablo de algo que sirve para {funcion}',
            'Por ejemplo pienso en {ejemplo}|Se me ocurre el ejemplo de {ejemplo}'),
'contexto':('Hablamos primero de {asunto} y luego de {otro}|Salieron dos temas en este orden {asunto} y {otro}',
            'Me interesa el {orden} tema|Volvamos al {orden} asunto'),
'fuente':('Me dicen que {hecho}|Tengo entendido que {hecho}',
          'Me baso en {fuente}|Mi referencia es {fuente}'),
'intencion':('Yo dije {mensaje}|Estas fueron mis palabras {mensaje}',
             'Lo que buscaba era {intencion}|Lo que quería era {intencion}'),
'dialectica':('La propuesta que defiendo es {propuesta}|Mi propuesta es {propuesta}',
             'El problema que plantean es que {objecion}|Me responden que {objecion}'),
'argumento':('Así que pienso que {conclusion}|He llegado a la conclusión de que {conclusion}',
             'Lo pienso porque {premisa}|La razón es que {premisa}'),
'valores':('Le doy {puntos} puntos a {valor}|En mi escala {valor} tiene {puntos} puntos',
           'Por otro lado le doy {peso} puntos a {alternativa}|En segundo lugar valoro {alternativa} con {peso} puntos'),
'dilema':('No sé si debería {accion}|Estoy dudando si debo {accion}',
          'Ayudaría a cuidar {beneficio} pero afectaría {coste}|La ventaja sería {beneficio} y el riesgo sería perder {coste}'),
'creencia':('{persona} piensa que la cita es en {sitio}|A {persona} le dijeron que era en {sitio}',
            'El mensaje confirma {sede}|El lugar que aparece en el aviso es {sede}'),
'peticion':('Se lo quiero pedir a {persona}|Necesito un favor de {persona}',
            'Quiero ayuda para {tarea}|Necesito una mano para {tarea}'),
'cooperar':('{persona} se ocupará de {tarea}|De {tarea} se encargará {persona}',
            '{colega} puede ayudar a {aporte}|Para {aporte} contamos con {colega}'),
'liderazgo':('El equipo busca {meta}|La meta del grupo es {meta}',
             'Lo que nos detiene es {obstaculo}|Lo que nos complica es {obstaculo}'),
'mediar':('A {persona} le importa {interes}|Lo que quiere cuidar {persona} es {interes}',
          'La otra persona se llama {colega} y le importa {necesidad}|Mientras tanto {colega} quiere proteger {necesidad}'),
'conflicto':('{persona} quiere empezar a las {hora}|El plan de {persona} es empezar a las {hora}',
             '{colega} solo puede a las {otra_hora}|A {colega} le conviene empezar a las {otra_hora}'),
'negociar':('Para {actividad} tengo {maximo} minutos|Solo tengo {maximo} minutos para {actividad}',
            'Me piden al menos {minimo} minutos|Piden como mínimo {minimo} minutos'),
'emocion':('Resulta que {situacion}|Me pasó que {situacion}',
           'Eso me dio {emocion}|Eso me produjo {emocion}'),
'necesidad':('En el fondo necesito {necesidad}|Lo que me hace falta es {necesidad}',
             'Estoy pensando en {solucion}|Mi idea para lograrlo es {solucion}'),
'trato':('Me gustaría invitar a {persona} a {actividad}|Estoy pensando en invitar a {persona} a {actividad}',
         'Dale un tono {trato}|Que suene {trato}'),
'costumbre':('Voy a ver al grupo {grupo}|El grupo al que voy se llama {grupo}',
             'Me pidieron {saludo}|Al saludar prefieren {saludo}'),
'ensenar':('Quisiera aprender a {tarea}|Me interesa aprender a {tarea}',
           'Estoy en nivel {nivel}|Tengo un nivel {nivel}'),
'mentoria':('Mi objetivo personal es {meta}|Me he propuesto {meta}',
            'Lo que más me cuesta es {bloqueo}|Se me hace difícil {bloqueo}'),
'oratoria':('Voy a hablar ante {publico} acerca de {tema}|Quiero hablar a {publico} sobre {tema}',
            'Me gustaría arrancar con {recurso}|Quiero comenzar con {recurso}'),
'aviso':('Anunciamos {actividad} con sede en {anterior}|La sede prevista para {actividad} era {anterior}',
         'Lo pasaron a {actual}|Ahora será en {actual}'),
'presentar':('Al principio en {tema} había {inicio}|Antes en {tema} contamos {inicio}',
             'Ahora contamos {final}|Al final fueron {final}'),
'norma':('En {grupo} hay que {regla}|En {grupo} nos piden {regla}',
         'Tengo pensado {conducta}|Pienso {conducta}'),
'diplomacia':('No me convence {tema}|Tengo dudas sobre {tema}',
              'Me preocupa {riesgo}|Mi duda tiene que ver con {riesgo}'),
'miradas':('{persona} ve el cambio como {idea}|En opinión de {persona} el cambio es {idea}',
           '{colega} piensa que es {lectura}|Para la otra persona llamada {colega} es {lectura}'),
'empatia':('Ando {vivencia}|Últimamente me siento {vivencia}',
           'Nomás quiero {apoyo}|Solo necesito {apoyo}')}
