"""Casos públicos de desarrollo. La rúbrica se aplica fuera del proceso del chat."""
import json
from pathlib import Path
filas=[]
def serie(grupo,*items):
 for turnos,criterio,esperado in items:
  mensajes=turnos.split('|')
  filas.append(dict(id='P%02d'%(len(filas)+1),grupo=grupo,turnos=mensajes,criterio=criterio,esperado=esperado.split('|'),excluir=[]))
serie('fisica',
('¿Qué es la inercia?', 'tendencia a mantener el estado de movimiento','mantener|movimiento|velocidad'),
('¿Para qué sirve el teorema de Noether?', 'simetría continua y conservación','conservacion|conservada|conserva'),
('¿Cuánta fuerza neta necesito para acelerar 5 kg a 3 m/s²?', '15 N','15 N|15 newtons'),
('¿Qué energía cinética tiene un objeto de 4 kg a 5 m/s?', '50 J','50 J|50 julios|50 joules'),
('¿Qué es la energía cinética?|¿Y si triplico la velocidad?', 'se multiplica por nueve a masa constante en régimen clásico','9|nueve'),
('Una resistencia de 4 ohmios tiene 12 V. ¿Cuál es la corriente?', '3 amperios','3 A|3 amperios'),
('¿Qué es la dilatación del tiempo?|Dame un ejemplo.', 'ejemplo físico de tiempo propio frente al de otro marco','reloj|muones|gps|nave|viajero'),
('Explícame el principio de incertidumbre sin palabras difíciles.', 'dispersión de posición y momento','posición|momento|cantidad de movimiento'))
serie('matematicas',
('Resuelve 2x + 3 = 17.', 'x=7','7'),
('¿Para qué sirve la derivada?', 'cambio local o pendiente de la tangente','cambio|pendiente|variación'),
('Deriva 3x^2 + 2x + 5', '6x+2','6x|6 x'),
('¿Cuánto es el 15% de 240?', '36','36'),
('Calcula la mediana de 5, 1, 6, 4, 8.', '5 como mediana','mediana es 5|mediana 5|mediana vale 5|resultado 5|centro 5'),
('¿Cuál es la integral de 2x?', 'x² más constante','x²|x^2|x al cuadrado'),
('¿Hay diferencia entre media y mediana?', 'explicar ambas medidas','promedio|suma|central'),
('Si un cateto mide 6 cm y otro 8 cm, ¿cuánto mide la hipotenusa?', '10 cm','10 cm|10 centímetros'))
serie('biologia',
('¿Para qué sirven las mitocondrias?', 'uso de nutrientes, respiración y ATP','ATP|respiración celular'),
('¿En qué se distinguen mitosis y meiosis?', 'divisiones, número de células o juegos cromosómicos','cromosomas|haploides|gametos|cuatro'),
('¿Qué es la selección natural?', 'variación heredable y éxito reproductivo diferencial','heredables|reproducción|heredable|descendencia'),
('¿Qué hace un ribosoma?', 'formación de proteínas','proteínas|traducción|polipéptidos'),
('¿Cómo producen su alimento las plantas con la luz?', 'fotosíntesis','fotosíntesis'),
('¿Qué es el ADN?|¿Y qué relación tiene con el ARN?', 'transcripción o transmisión de información','transcripción|información genética|copia'),
('En una isla había 40 tortugas. Nacieron 8 y murieron 3. ¿Cuántas tortugas hay ahora?', '45 tortugas sin migraciones','45'),
('¿Qué función tiene la membrana celular?', 'regular intercambio a través del límite de la célula','intercambio|entrada|paso|transporte|selectiva'))
serie('quimica',
('¿Por qué el agua es polar?', 'enlaces y geometría angular','angular|dipolos|doblada|geometría'),
('¿Qué diferencia hay entre un átomo y un ion?', 'carga debida al desequilibrio de electrones y protones','carga|electrones'),
('¿Cuál es la masa molar de H2O?', 'aprox. 18,015 g/mol','18.015|18.02|18.01528|18.016'),
('¿Cuántos átomos de oxígeno hay en Ca3(PO4)2?', 'ocho átomos de oxígeno','8|ocho'),
('¿Qué es el número atómico?', 'cantidad de protones','protones'),
('¿Qué significa un mol en química?', 'cantidad de sustancia y número fijo de entidades','entidades|6.02214076|avogadro'),
('¿Qué es un enlace covalente?|Ponme un ejemplo.', 'ejemplo de enlace covalente','agua|H2O|H₂O|metano|oxígeno|H₂|hidrógeno'),
('¿Qué elemento tiene el número atómico 26?', 'hierro','hierro'))
serie('ciencias',
('¿La correlación demuestra causalidad?', 'no prueba causalidad','no demuestra|no basta|no implica|no prueba|no permite|no establece'),
('¿En qué se diferencia una hipótesis de una teoría científica?', 'distinguir explicación contrastable de marco amplio','evidencia|pruebas|observaciones'),
('¿Por qué tenemos estaciones del año?', 'inclinación axial y recorrido orbital','inclinación|inclinado|inclinada'),
('¿Qué es una variable de control?', 'mantener constante o ajustar','constante|mantiene|igual'),
('¿Qué es un año luz?', 'distancia recorrida por luz en un año','distancia|longitud'),
('¿Qué provoca los terremotos?', 'liberación de energía por fallas o placas','energía|falla|placas'),
('¿Cuál es la diferencia entre clima y tiempo atmosférico?', 'escalas temporales diferentes','años|décadas|largo plazo|periodos largos'),
('¿Qué significa que una prueba sea reproducible?', 'obtener resultados compatibles con métodos y datos','datos|resultados|reproducibilidad'))
Path(__file__).with_name('practica.json').write_text(json.dumps(filas,indent=2,ensure_ascii=False))
