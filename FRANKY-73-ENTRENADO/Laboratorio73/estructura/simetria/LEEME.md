# Correspondencias con simetrías

La búsqueda empieza con dos clases, entidades y roles. Cada ronda subdivide las clases según la posición en las ternas, los colores de los otros dos argumentos, las repeticiones y los bucles. La misma firma recibe el mismo color en ambas redes. Si algún color tiene distinta cantidad de elementos, la rama es imposible. Una biyección que preserve las ternas y las asignaciones anteriores tendría que preservar también estas firmas.

Cuando las clases se estabilizan, se elige una imagen posible para el foco o para un rol solicitado. Se da un color exclusivo al par y se repite el refinamiento en esa rama. Una vez fijadas las imágenes solicitadas, basta encontrar un testigo. Se intenta emparejar por orden dentro de cada clase y se comprueban todas las ternas. Si falla, se ramifica sobre una de las clases más pequeñas que aún tenga varias opciones. Los tamaños iguales y la ausencia de ternas repetidas hacen suficiente comprobar la inclusión de todas las ternas traducidas en el destino.

El presupuesto de 90.000 unidades se cuenta por par de ternas procesado. Una ronda completa sobre dos grafos de *m* ternas cada uno consume *m* unidades. La comprobación del testigo reserva otras *m*. En la versión anterior se contaban comparaciones individuales de incidencias. Los dos contadores miden operaciones diferentes. Si se supera el presupuesto o se encuentran más de 128 proyecciones, se devuelve `presupuesto` sin divulgar un conjunto parcial de candidatos. La búsqueda puede seguir siendo exponencial.

## Reproducción desde la raíz

```sh
node --test Laboratorio73/estructura/{analogias/oraculo,induccion/red,simetria/simetria}.test.mjs
```

Para contrastar 8.192 casos de desarrollo con el oráculo exhaustivo, incluidos los dos bloques con incidencias históricas, se puede ejecutar lo siguiente sin escribir resultados en disco.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {bloque} from './Laboratorio73/estructura/analogias/generar.mjs'
import {oraculo,diferencia} from './Laboratorio73/estructura/analogias/oraculo.mjs'
import {analogiaRed73} from './codigo37/app/analogiaRed73.mjs'
let n=0
for(const b of [0,41,58,5])for(const {i,caso} of bloque(7310121,b)){
 assert.equal(diferencia(caso,oraculo(caso),analogiaRed73(caso)),null,String(i))
 n++
}
console.log(n,'casos comprobados')
JS
```
