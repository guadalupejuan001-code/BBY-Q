# Transferencia numérica con evidencia escasa

El módulo `codigo37/app/induccion72.mjs` contrasta una relación aprendida en origen con pares observados en destino. Las entradas son enteras y ambas series usan la misma coordenada. La API carece de información sobre unidades o significados. La interpretación de cada par corresponde a quien lo aporta.

## Una predicción revisable

Con dos mediciones de destino, la recta local y la curva de origen desplazada pueden discrepar. Esta prueba pide una tercera medición para separarlas.

```sh
node --input-type=module <<'JS'
import {inducir72, transferir72, predecir72, sugerir72, actualizar72} from './codigo37/app/induccion72.mjs'
const f = x => x*x + 5*x - 5
const origen = inducir72(Array.from({length:18}, (_,i) => [i-7, f(i-7)]))
const m = transferir72(origen, [[1,4],[2,12]])
console.log(m.transferencia, m.controles, predecir72(m,4))
const x = sugerir72(m,[1,2,3])
for (const y of [22,20]) {
  const actualizado = actualizar72(m,x,y)
  console.log(x,y,actualizado.transferencia,predecir72(actualizado,4).valor)
}
JS
```

El origen aporta 1 y 9 en las dos primeras entradas. Sumar 3 a sus salidas explicaría ambos datos y daría 34 para la entrada 4. La recta local daría 28. Con 22 en la entrada 3 se conserva la transferencia. Con 20 se refuta y se adopta la recta local. Las dos ramas del ejemplo parten del mismo modelo inmutable.

## Cuándo se pronostica

| Evidencia en destino | Decisión ante una consulta nueva |
|---|---|
| Una coincidencia exacta de valor distinto de cero | Hipótesis de identidad. Confianza máxima 0,12. |
| Un único desplazamiento, una coincidencia en cero o dos salidas de origen iguales | Se pide una medición con otra salida de origen. |
| Dos salidas de origen distintas con igual desplazamiento | Hipótesis de identidad o traslación. Confianza máxima 0,24. Se muestra también el ajuste local. |
| Dos datos que sólo ajustan una escala y un desplazamiento | El cálculo afín queda disponible en la evidencia. Se espera un control. |
| Tres o más entradas y variación en origen | Se puede validar la calibración afín si todas las demás mediciones coinciden. |

Con una o dos entradas, `estado` y `transferencia` siguen en `insuficiente` y `controles` queda vacío. Las repeticiones se cuentan una vez. Las hipótesis provisionales tienen `seleccionada:false` y no pueden fundar otra transferencia. El pronóstico exige un origen sin anomalías, con variación y al menos dos observaciones por encima del número de parámetros de cada regla elegida. Se evita extrapolar a fases sin cubrir. La confianza se reduce con la distancia al intervalo de origen y se limita por su propia predicción. Los topes son decisiones de prudencia sin calibración probabilística.

El selector usa las coordenadas disponibles y compara los pronósticos. Prefiere entradas evaluables que separen hipótesis y favorece salidas de origen nuevas. La recta provisional de dos puntos siempre interpola. Si una regla local exacta con respaldo adicional discrepa con la transferencia validada, se muestra el desacuerdo y se pide otra observación. Si empatan varias reglas locales y alguna coincide con la transferencia, ésta puede desempatar con confianza máxima de 0,30.

## Correcciones aprendidas

Cuando fallan la calibración global y el ajuste local exacto, con al menos ocho anclas puede ensayarse la diferencia entre el destino y el origen. Se reservan las dos entradas extremas. El interior permite ajustar una tendencia, un ciclo, una rampa modular, dos tramos o un valor absoluto. Se exige coincidencia exacta en el interior y en ambos extremos. Los extremos figuran en `controles` y la regla de corrección en `diferencia`. Son controles internos de esa regla. La decisión de probar otra familia sí ha tenido acceso al conjunto de anclas.

Una coincidencia puede ser accidental. Ninguna cantidad finita de ejemplos descarta un cambio futuro. Una predicción condicional puede fallar incluso si se ha validado la escala. `actualizar72` vuelve a contrastar el conjunto de observaciones y admite correcciones explícitas.

## Comprobación local

```sh
node --test Laboratorio72/{induccion,transferencias,integracion}.test.mjs
```

Las pruebas nuevas son de desarrollo. Cubren repetición, permutación, reconstrucción JSON, composición, retirada de una hipótesis, discrepancia con el ajuste local y alteración de cada extremo de control. La primera reserva de transferencia ya se usó para orientar el desarrollo. Sus resultados posteriores no miden generalización a familias inéditas.
