# Tablas con índices transformados

El módulo `codigo37/app/indices72.mjs` recibe pares enteros ordenados. La inducción ordinaria lo consulta si las reglas previas no han producido candidatos y hay al menos 24 entradas distintas. No lee ficheros ni guarda datos entre llamadas.

## Ejemplo

Una misma celda puede reaparecer en posiciones que dependen a la vez del bloque y del lugar dentro del bloque. Los valores de las celdas pueden ser arbitrarios.

```sh
node --input-type=module <<'JS'
import {inducir72,predecir72} from './codigo37/app/induccion72.mjs'
const tabla=[19,-44,101,8,-7,43,17]
const resto=(x,m)=>(x%m+m)%m
function f(x){
  const bloque=Math.floor(x/5)
  return tabla[resto(bloque+2*resto(x,5),tabla.length)]-6*bloque
}
const datos=Array.from({length:51},(_,i)=>[i-25,f(i-25)])
const modelo=inducir72(datos)
console.log(modelo.reglas[0]?.formula)
console.log(predecir72(modelo,310).valor,f(310))
JS
```

## Ajuste

Se retiran las dos entradas extremas antes de buscar direcciones y estimar valores. Para cada entrada se calcula un índice entero y se toma su resto módulo `m`. La base es `x` o su cociente redondeado hacia abajo. Puede añadirse un múltiplo de una fase de la entrada, un signo que alterna por bloques o el producto de ambos. Se permiten como máximo dos operaciones entre cociente, fase y alternancia. Se consideran divisores de 2 a 16, bloques de signo de 1 a 16 y un representante de cada multiplicador módulo `m`, con magnitud máxima 2 si hay alternancia. Los restos son no negativos incluso para entradas negativas.

Se exige observar todas las celdas en el interior. Al menos dos deben haber recibido direcciones distintas antes de tomar el resto. En cada celda se resta su primera observación de las demás. De ese modo desaparece el valor propio de la celda y se pueden contrastar tres posibilidades.

- Si las diferencias se anulan, basta una tabla.
- Si son proporcionales a los saltos de la entrada o de uno de sus cocientes, hay una tendencia común. Se reduce la razón y se reconstruyen los numeradores con `BigInt`. La división en coma flotante sólo filtra candidatos. El modelo almacena los numeradores de la tabla como cadenas decimales.
- Para superponer una segunda tabla periódica de 2 a 8 fases, cada diferencia impone una ecuación entre dos fases. Se enlazan las componentes conservando las diferencias respecto a la raíz. Un ciclo incoherente o una fase desconectada descartan la propuesta. Se fija en cero la primera fase para eliminar la constante compartida. Las diferencias acumuladas entre ocho fases caben en enteros seguros.

Se comprueba cada fila, incluidos los controles. El coste cuenta las celdas, el módulo y los parámetros de la dirección. La tendencia añade su pendiente y, en su caso, un divisor nuevo. La segunda tabla añade su período y un valor por fase salvo la primera. Se conservan los empates de coste mínimo. Cuando dos reglas comparten un período afín de hasta 256, se pueden unir si dan enteros iguales en una vuelta y en la primera repetición. La repetición determina también la deriva. Un desacuerdo en la predicción requiere otra medición.

## Transferencia cuando falta una vuelta

Si ni origen ni destino bastan por separado, `unirIndices72` puede contrastar una tabla de bloques con tendencia compartida y desplazamiento de entrada de −32 a 32. Requiere al menos 24 filas de origen y 8 de destino. El origen debe mostrar seis bloques distintos o más, con cuatro repetidos y al menos cuatro salidas diferentes. Cada bloque tiene una salida constante.

Se reservan de antemano las filas de destino de índices `⌊n/3⌋` y `⌊2n/3⌋`, contando desde cero. Así se distribuyen los controles a lo largo de la muestra sin depender de sus valores. Para cada desplazamiento se excluyen del ajuste los dos bloques completos que las contienen. Deben ser distintos y ajenos al origen. Hacen falta al menos otros cuatro bloques nuevos y tres celdas comunes con el origen, con una pendiente no nula y las 3 a 16 celdas del modelo observadas antes de verificar los controles. El coste global cuenta las celdas, el tamaño de bloque, el módulo, el desplazamiento y la pendiente. Se carga a destino el módulo, el desplazamiento, la pendiente y cada celda que faltaba en origen. Las alternativas de igual coste se mantienen.

## Límites y comprobación

La búsqueda ordinaria admite hasta 256 pares, 55 824 direcciones candidatas y 128 reconstrucciones. Las tablas usan, en conjunto, como máximo un valor libre por cada dos filas interiores. Si persisten más de doce alternativas mínimas o se agota el presupuesto de reconstrucción, se descarta la búsqueda. Las consultas fraccionarias o fuera de los límites enteros de la interfaz se rechazan. La confianza de las hipótesis está limitada a 0,35. Los controles pueden refutar y seleccionar ajustes, por lo que no constituyen una evaluación independiente. Otras direcciones, fases sin observar y ambigüedades entre reglas pueden impedir la extrapolación.

```sh
node --test Laboratorio72/indices.test.mjs
```

Las pruebas generan sus propias observaciones. Incluyen entradas negativas, huecos, tendencias racionales, superposiciones, predicciones lejanas, cifras fuera de rango, controles alterados, celdas ausentes y desfases indistinguibles.
