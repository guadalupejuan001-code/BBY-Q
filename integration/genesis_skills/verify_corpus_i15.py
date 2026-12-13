"""Owned contrastive corpus for training only. All characters and readings are invented.
No input patterns, labels or routines from this module enter the installed executable.
"""
from dataclasses import dataclass
from random import Random


@dataclass(frozen=True)
class Lesson:
    code:str
    name:str
    domain:str
    a:str
    b:str
    target:str
    demo:str


def lessons():
    return [
    Lesson('III-06','imitar','Imitar dos traslados conservando el orden de ejecución aunque la demostración se narre al revés.',
           'Primero llevo {o} a {c} y después llevo {u} a {d}.',
           'Antes de llevar {u} a {d} llevé {o} a {c}.',
           'Llevar {o} a {c}. Luego llevar {u} a {d}.',
           'Antes de llevar planos a Quito llevé libros a Bogotá.'),
    Lesson('IV-01','lectura','Localizar a quien recibe un préstamo y recuperar el objeto y la cantidad pese a la presencia de un testigo.',
           '{p} prestó {n} cajas de {o} a {b} ante {c}. ¿Quién las recibió?',
           'Ante {c}, fue {b} quien recibió de {p} las {n} cajas de {o}. ¿A quién se las prestaron?',
           '{b} recibió {n} cajas de {o}.',
           'Luna prestó 7 cajas de papel a Marco Díaz ante Elena. ¿Quién las recibió?'),
    Lesson('IV-05','intencion','Interpretar una petición indirecta de envío, revisión o archivo y recuperar el destinatario.',
           '¿Te importaría {act} el documento de {p} para {b}?',
           'Para {b}, ¿serías tan amable de {act} el documento de {p}?',
           'Petición de {noun} para {b}. Documento de {p}.',
           '¿Te importaría revisar el documento de Vera para Tomás?'),
    Lesson('IV-08','derivar','Formar el gerundio regular de verbos en ar con un sujeto nuevo.',
           'Expresa en curso la acción de {p} al {verb}.',
           '¿Cómo describes lo que hace {p} ahora mismo al {verb}?',
           '{p} está {gerund}.',
           'Expresa en curso la acción de Sol al dibujar.'),
    Lesson('IV-13','pasado','Generar el pretérito de una oración con verbo regular y conservar el complemento de lugar.',
           'Hoy {p} va a {verb} en {c}. Ayer también.',
           'Pasa al pasado la frase siguiente. En {c}, {p} va a {verb}.',
           'Ayer {p} {past} en {c}.',
           'Hoy Leo va a cantar en San Juan. Ayer también.'),
    Lesson('IV-14','respuesta','Contestar una petición breve y retomar la acción, la cantidad y el objeto.',
           'Soy {p}. ¿Puedes {act} mis {n} documentos sobre {o}?',
           'Hola, me llamo {p} y necesito que me ayudes a {act} mis {n} documentos sobre {o}.',
           '{p}, ¿quieres que te ayude a {act} tus {n} documentos sobre {o}?',
           'Soy Mar. ¿Puedes archivar mis 8 documentos sobre música?'),
    Lesson('IV-20','ironia','Distinguir una felicitación literal de una lectura irónica en relatos que declaran si la meta se cumplió.',
           '{p} dijo «genial» tras un {result} en {c}.',
           'En la ciudad de {c} hubo un {result}. {p} comentó «genial».',
           'Lectura {reading} del comentario de {p} en {c}.',
           'Iris dijo «genial» tras un fracaso en Mendoza.'),
    Lesson('IV-26','resumir','Resumir una entrega omitiendo un incidente secundario y manteniendo sus cuatro datos centrales.',
           '{p} entregó {n} lotes de {o} en {c}. Luego llamó a {b}.',
           'Tras hablar por teléfono con {b}, en {c} se entregaron {n} lotes de {o} por parte de {p}.',
           '{p} entregó {n} lotes de {o} en {c}.',
           'Lucía entregó 18 lotes de fruta en San Pedro. Luego llamó a Julio.'),
    Lesson('IV-27','parafrasear','Cambiar una orden por una petición cortés aprendiendo la correspondencia entre imperativo e infinitivo.',
           '{p}, {order} el documento de {b}.',
           'El documento de {b} está listo. {p}, {order} el documento.',
           '¿Podrías {act} el documento de {b}, {p}?',
           'Alba, revisa el documento de Noé.'),
    Lesson('IV-28','argumentar','Justificar una recomendación comparando el resultado con un mínimo declarado.',
           'Para {p} el mínimo es {n} puntos. Su resultado fue {m}.',
           '{p} obtuvo {m} puntos en una prueba cuyo mínimo exigido era {n}.',
           'Recomiendo {advice} a {p} porque su resultado de {m} puntos {relation} el mínimo de {n}.',
           'Para Ariel el mínimo es 80 puntos. Su resultado fue 77.'),
    Lesson('IV-29','narrar','Reordenar tres paradas narradas con referencias temporales en una secuencia cronológica.',
           'Tras visitar {c}, {p} pasó por {d} antes de llegar a {b}.',
           '{p} llegó finalmente a {b}. Antes pasó por {d} y al principio visitó {c}.',
           '{p} visitó primero {c}, luego {d} y finalmente {b}.',
           'Luz llegó finalmente a Lima. Antes pasó por Trujillo y al principio visitó Piura.'),
    Lesson('IV-31','ortografia','Restaurar la tilde de sustantivos terminados en ión sin alterar una referencia externa.',
           'Corrige {typo} en la ficha de {p}.',
           'En el registro de {p} falta una tilde en {typo}.',
           'Ficha de {p}. Palabra corregida: {proper}.',
           'Corrige colaboracion en la ficha de Nerea.'),
    Lesson('IV-33','trato','Conjugar una instrucción y elegir el posesivo según el tratamiento explícito.',
           'Trato de {style} para {p} sobre el informe de {c}.',
           'Redacta para {p} un aviso sobre el informe de {c} usando {style}.',
           '{p}, {check} {your} informe de {c}.',
           'Trato de usted para Natalia sobre el informe de Rosario.'),
    Lesson('IV-34','traducir','Traducir acciones y objetos de frases breves en inglés conservando cantidades, nombres y lugares.',
           '{p} {en} {n} {box} of {eng} in {c}.',
           'In {c}, yesterday at noon, {p} {en} {n} {box} of {eng}.',
           '{p} {es} {n} {caja} de {esp} en {c}.',
           'Emma bought 13 boxes of pencils in New York.'),
    Lesson('IV-38','preguntar','Preguntar por el medio, la fecha o el lugar que falta en una entrega.',
           'Entrega de {o} para {p}. Falta {missing}.',
           'Falta el dato de {missing} en el envío de {o} destinado a {p}.',
           '¿{ask} se {action} la entrega de {o} para {p}?',
           'Entrega de cartón para Clara. Falta fecha.'),
    Lesson('IV-39','certeza','Comunicar el grado de respaldo declarado e identificar el dato que sigue siendo provisional.',
           'El recuento de {p} dio {n} unidades con respaldo {grade}.',
           'Con un respaldo {grade}, {p} anotó un total de {n} unidades en el recuento.',
           'El recuento de {p} es {degree}. La cifra de {n} unidades {caveat} confirmación.',
           'El recuento de Simón dio 18 unidades con respaldo débil.'),
    Lesson('IV-40','concluir','Deducir dirección y magnitud del cambio entre dos recuentos.',
           'En {c} había {n} solicitudes y ahora hay {m}.',
           'Ahora se registran {m} solicitudes en {c}. Al inicio se registraban {n}.',
           'En {c} hubo {trend}. Diferencia absoluta de {distance} solicitudes.',
           'En Panamá había 73 solicitudes y ahora hay 49.'),
    Lesson('X-02','investigar','Formular una pregunta empírica que relacione dos medidas y la intervención declarada.',
           'Estudia la {var} al {alter} la {cause} en {c}.',
           'En {c} interesa cómo cambia la {var} cuando se decide {alter} la {cause}.',
           '¿Cómo cambia la {var} en {c} si la {cause} se {change}?',
           'Estudia la humedad al aumentar la temperatura en Bogotá.'),
    Lesson('X-04','hipotesis','Expresar una predicción contrastable y un criterio numérico a partir de un cambio propuesto.',
           'La {var} de {c} parte de {n} y se espera una subida de {m} al {alter} la {cause}.',
           'Al {alter} la {cause} en {c}, se predice que la {var} subirá {m} desde {n}.',
           'Si la {cause} se {change} en {c}, la {var} debería llegar a {sum}.',
           'La velocidad de Quito parte de 21 y se espera una subida de 8 al aumentar la potencia.'),
    Lesson('X-07','registrar','Pasar una lectura narrativa a un registro ordenado con instrumento, muestra y valor.',
           'El equipo {p} midió {n} unidades en la muestra de {c} con el instrumento {b}.',
           'Con el instrumento {b} y la muestra de {c}, {p} obtuvo {n} unidades.',
           '{b} | {c} | {n} | {p}',
           'El equipo Aurora midió 17 unidades en la muestra de León con el instrumento Delta.'),
    Lesson('X-09','interpretar','Describir el sentido de un cambio tras una intervención sin concluir causalidad.',
           'La {var} en {c} pasó de {n} a {m} tras {alter} la {cause}.',
           'Tras {alter} la {cause} en {c}, el valor de la {var} cambió de {n} a {m}.',
           'En {c} la {var} {direction} tras {alter} la {cause}. La observación por sí sola no demuestra causalidad.',
           'La velocidad en Perú pasó de 10 a 15 tras aumentar la potencia.'),
    Lesson('X-18','metodo','Redactar el método de muestreo y calcular el total de observaciones previsto.',
           '{p} midió la {var} en {n} grupos con {m} observaciones por grupo.',
           'En cada uno de los {n} grupos, {p} obtuvo {m} lecturas de la {var}.',
           '{p} registró la {var} en {n} grupos de {m} observaciones, para un total de {product}.',
           'Nadia midió la altura en 4 grupos con 12 observaciones por grupo.'),
    Lesson('X-20','escala','Calcular el alcance de una escala uniforme que empieza en cero y explicar el dimensionado.',
           'La escala de {p} tiene {n} divisiones de {m} unidades desde cero.',
           'En el instrumento de {p}, cada una de las {n} divisiones vale {m} unidades y el origen es cero.',
           'Alcance de {p} de 0 a {product} unidades. Cada división vale {m}.',
           'La escala de Delta tiene 12 divisiones de 5 unidades desde cero.'),
    Lesson('X-21','calibrar','Obtener una medida corregida restando el desplazamiento del cero, incluidos resultados negativos.',
           'El sensor {p} indica {n} con desplazamiento de cero {m}.',
           'Con un desplazamiento de {m} unidades, el valor indicado por el sensor {p} es {n}.',
           'Medida corregida de {p}: {difference} unidades.',
           'El sensor Sigma indica 16 con desplazamiento de cero 23.'),
    Lesson('XVI-01','escuchar','Recuperar el contenido de un pedido y pedir confirmación con las dos personas en el orden correcto.',
           '{p} me pide {act} el expediente de {b} para {c}.',
           'Para {c} necesito que me ayudes a {act} el expediente de {b}, dice {p}.',
           '{p}, ¿entendí bien que quieres {act} el expediente de {b} para {c}?',
           'Roberto me pide enviar el expediente de Eva para Panamá.'),
    Lesson('XVI-03','limite','Comunicar una limitación de horario y proponer un horario alternativo explícito.',
           '{p} pide reunirse el {day} a las {hour} y puedo a las {later}.',
           'El {day} tengo libre el horario de las {later} pero {p} propuso las {hour}.',
           '{p}, el {day} a las {hour} {available} puedo. ¿{pronoun} {proposal} a las {later}?',
           'Aina pide reunirse el martes a las 10 y puedo a las 15.'),
    Lesson('XVI-21','sugerir','Transformar un defecto concreto en una petición de revisión indicando la sección correspondiente.',
           'En el texto de {p} falta {lack} en la sección de {o}.',
           'La sección de {o} del documento de {p} necesita {lack} para quedar completa.',
           '{p}, te sugiero {fix} en la sección de {o} para {benefit} la lectura.',
           'En el texto de Maia falta contexto en la sección de resultados.'),
    Lesson('XIX-01','objetivo','Separar entorno, estado, meta y bloqueo en una petición de planificación. Permite consultar los modelos de I.14.',
           'En {world} quiero pasar de {first} a {last} sin usar {ban}.',
           'Quiero alcanzar {last} desde {first} dentro de {world} sin recurrir a {ban}.',
           '{world} | {first} | {last} | {ban}',
           'En mover quiero pasar de inicio a depositada sin usar abrir.'),
    Lesson('XIX-02','dividir','Descomponer un objetivo de publicación en pasos ordenados manteniendo documento y responsable.',
           'Para publicar el informe de {p} en {c} primero debe revisarlo {b}.',
           'La revisión de {b} debe preceder a la publicación en {c} del informe de {p}.',
           'Primero pedir a {b} que revise el informe de {p}. Después publicar el informe de {p} en {c}.',
           'Para publicar el informe de Alma en Loja primero debe revisarlo Leo.'),
    Lesson('XIX-37','aclarar','Solicitar la información que falta para planificar una tarea conservando la referencia y el solicitante.',
           '{p} quiere preparar {o} pero falta {gap}.',
           'Falta el dato de {gap} para que {p} pueda completar la preparación de {o}.',
           '{p}, ¿qué {field} debemos {resolve} para preparar {o}?',
           'Renata quiere preparar muestras pero falta plazo.'),
    ]

PEOPLE = (
    'Ada Bruno Cora Diego Elena Fabián Greta Hugo Iria Jairo Katia Luis Mina Noel Olga Pablo Queta Raúl Sara Teo Uma Víctor Wanda Xavier',
    'Alda Bernal Carla Damián Emilia Fabio Gino Héctor Inés Joel Karina Lola Mario Nora Oriol Pedro Quique Rosa Samuel Toni Ulises Vera Walter Yolanda',
    'Alma Berta Camila Dalia Elisa Flora Gloria Helena Ilse Julia Kira Lidia Miriam Nadia Olivia Paula Raquel Silvia Teresa Úrsula Valeria Wendy Ximena Zoe Arturo Benito Claudio Emilio Felipe Gonzalo Ismael Julián')
CITIES = (
    'Altea Bilbao Cali Durango Estepa Florencia Génova Huelva Ica Jaén Kioto Laredo Mérida Niza Oviedo París Quito Roma Sevilla Tokio Utrecht Vigo Washington Xalapa',
    'Asunción Berlín Cartagena Denver Edmonton Faro Gijón Hanoi Ibiza Jakarta Kobe Lisboa Milán Nantes Oslo Puebla Querétaro Ronda Salta Toledo Valencia Viena York Zamora',
    'Atenas Bogotá Cuenca Dublín Elche Fez Gante Hamburgo Irún Jerez Lima Manila Nápoles Oporto Palermo Reus Santander Turín Verona Zaragoza Arequipa Burgos Cádiz Dallas Estocolmo Granada Houston Londres Montreal Piura Sabadell Tarragona')
THINGS=(
    'papel madera harina arena fruta tinta maíz algodón fieltro goma corcho lana arroz trigo cartón cobre sal azúcar seda cacao lino yeso caucho vidrio',
    'mármol pintura barro bronce cerámica cuerda arcilla cuero lana avena tiza piedra cebada café hierro acero plata oro soja té caucho grano carbón zumo',
    'semillas tela manteca fruta nogal nogalina cartulina moldes azulejos mosaicos harina cacao herramientas cereales alambre libros tornillos piezas guantes lana acuarelas espejos telas cartas cajas sobres lápices paquetes cintas hojas tubos vasos')
VERBS=(
    'cantar pintar saltar bailar mirar buscar llamar jugar montar caminar nadar estudiar dibujar escuchar viajar firmar',
    'tomar nadar comprar trabajar practicar cocinar lavar tocar archivar ensayar diseñar limpiar',
    'participar colaborar descansar calentar ensayar reparar ahorrar preparar visitar presentar negociar preguntar conversar revisar explorar ordenar')
SPELL=(
    'acción nación canción relación decisión dirección operación creación condición producción estación lección solución información selección edición',
    'colección convicción educación comunicación explicación protección emoción indicación habitación imitación organización celebración',
    'participación programación descripción navegación motivación observación presentación traducción colaboración conexión intención expresión ilustración investigación administración construcción')
LEX=[
    ('act noun order','revisar revisión revisa|enviar envío envía|archivar archivo archiva|copiar copia copia'),
    ('result reading','éxito literal|fracaso irónica|triunfo literal|fiasco irónica'),
    ('style check your','tú revisa tu|usted revise su|ustedes revisen su'),
    ('en es','bought compró|sold vendió|packed empacó|received recibió'),
    ('eng esp','pencils lápices|books libros|apples manzanas|oranges naranjas'),
    ('missing ask action','fecha Cuándo realizará|lugar Dónde hará|medio Cómo organizará'),
    ('grade degree caveat','débil provisional requiere|parcial tentativo necesita|sólido fiable admite'),
    ('alter change','aumentar incrementa|reducir reduce|duplicar duplica|triplicar triplica'),
    ('lack fix benefit','contexto contextualizar facilitar|claridad simplificar agilizar|evidencia fundamentar respaldar|estructura reorganizar orientar'),
    ('gap field resolve','plazo fecha fijar|responsable persona asignar|presupuesto importe reservar|destino lugar elegir')]
VARIABLES=('humedad velocidad densidad masa altura longitud intensidad distancia presión energía frecuencia potencia temperatura anchura conductividad amplitud',
           'luminosidad aceleración viscosidad acidez duración salinidad elasticidad profundidad claridad resistencia velocidad concentración',
           'humedad velocidad densidad luminosidad altura temperatura distancia conductividad presión latencia amplitud potencia energía acidez viscosidad claridad')
WORLDS=('recarga digitalizar discurso manual articulo reparto refactor depurar compilar concurrencia paralelo cobertura',
        'migracion paquetes versionado despliegue rescate entorno cruzada entrenamiento agente componer investigar variables',
        'replicar validar pedidos colaborar mover restaurar archivado edicion ensayo distribucion analisis practica')
DAYS='lunes martes miércoles jueves viernes sábado domingo'.split()


def samples(lesson,part,variant,seed=50315):
    size=(24,12,16)[part]
    rng=Random(seed+part*101+variant*17)
    def perm(source):
        xs=source.split()if isinstance(source,str)else source
        xs=(xs*((size-1)//len(xs)+1))[:size]
        rng.shuffle(xs)
        return xs
    def words(pool,extra=''):
        return [v+(extra if part==2 else '')for v in perm(pool[part])]
    fields=dict(p=words(PEOPLE,' Vidal'),b=words(PEOPLE,' Ríos'),c=words(CITIES,' Norte'),
                d=words(CITIES,' Sur'),o=words(THINGS,' de muestra'),u=words(THINGS,' de prueba'),
                verb=words(VERBS),proper=words(SPELL),var=words(VARIABLES,' local'),
                cause=words(VARIABLES,' inicial'),world=words(WORLDS),first=words(THINGS),
                last=words(VARIABLES),ban=words(VERBS),day=perm(DAYS))
    for a,b in [('b','p'),('d','c'),('u','o'),('cause','var')]:
        for j in range(64):
            if all(x!=y for x,y in zip(fields[a],fields[b])):break
            rng.shuffle(fields[a])
    for keys,values in LEX:
        rows=perm(values.split('|'))
        for col,key in enumerate(keys.split()):fields[key]=[s.split()[col]for s in rows]
    rows=[]
    for i in range(size):
        values={k:v[i] for k,v in fields.items()}
        low=(5,201,2001)[part]
        n=low+2*i+variant*60+rng.randint(0,1)
        m=n+(1,0,-1)[i%3]*rng.randint(1,low//2+2)
        if lesson.name in ('metodo','escala','hipotesis'):
            m=1+rng.randrange(8,100)
        if lesson.name=='traducir':
            if (i+variant+part)%4==0:n=1
            values.update(box='box'if n==1 else 'boxes',caja='caja'if n==1 else 'cajas')
        a=values['verb']
        old=values['proper']
        values.update(n=n,m=m,hour=8+i%6,later=14+rng.randrange(7),gerund=a[:-2]+'ando',
                      past=a[:-2]+'ó',typo=old.replace('ó','o'),
                      advice='admitir'if m>=n else 'reevaluar',
                      relation='supera'if m>n else 'alcanza'if m==n else 'incumple',
                      direction='aumentó'if m>n else 'disminuyó'if m<n else 'persistió',
                      trend='aumento'if m>n else 'descenso'if m<n else 'estabilidad',
                      distance=abs(n-m),sum=n+m,product=n*m,difference=n-m)
        if lesson.name=='limite':
            requested=values['hour']
            offered=values['later']
            case=(i+part+variant)%3
            if case==0:offered=requested
            elif case==1:requested,offered=offered,requested
            values.update(hour=requested,later=offered,available='sí'if case==0 else 'no',
                          pronoun='Lo'if case==0 else 'Te',proposal='confirmamos'if case==0 else 'sirve')
        prompt=lesson.b if variant else lesson.a
        rows.append([prompt.format_map(values),lesson.target.format_map(values)])
    return rows


def examples(lesson,part,seed=50315):
    return samples(lesson,part,0,seed)+samples(lesson,part,1,seed)
