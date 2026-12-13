# Genesis I.16 · Simulación con amplitudes complejas

El punto de partida es I.15. Cada uno de los 20 objetivos elegidos en la familia IX tenía únicamente ejercicios. Una regla en memoria con dos exámenes separados le aporta evidencia parcial a un objetivo. El resultado es 227 de 625, con 398 aún en ejercicios y 0 acreditados en su totalidad.

## Qué aprende XI

Se fija una clase de hipótesis común. Cada salida es una función entera de grado máximo dos de las entradas centradas en un punto. El instructor sintético entrega valores sobre el centro, desplazamientos de una y dos unidades y pares de ejes distintos. Para n entradas hay (n+1)(n+2)/2 sondeos. El anfitrión prepara las diferencias y XI calcula los coeficientes por diferencias finitas. Los valores del polinomio, sus términos activos y qué salidas dependen de qué entradas se deducen de las observaciones.

El ajuste recibe solo el centro y los pares de ejemplo. Otra sesión guarda en una instantánea limpia los tamaños, el centro y los términos no nulos. XI evalúa esas instantáneas en inferencia. El instructor queda fuera del ejecutable. Los nombres, las convenciones físicas, las conexiones del circuito, el orden de las puertas, la normalización y la elección de la corrección a partir del síndrome están programados.

Cada regla debe reproducir todos sus sondeos, acertar 40 entradas reservadas y otras 64 de mayor escala. Se excluyen entradas repetidas entre fases de la misma regla y al menos la mitad de cada prueba debe producir salidas distintas nuevas. Las dos evaluaciones se repiten al reabrir la memoria. Se comprueban los 3.481 registros heredados por su huella, incluidos los eventos y los datos compartidos.

## Uso

Con la semilla de I.16 disponible desde el código fuente se puede ejecutar lo siguiente. En la distribución Linux, sustituye `./bbyq` por `python3 -IB BBYQ.pyz`. Si tienes un perfil anterior, conserva una copia y ejecuta `actualizar` sobre el perfil. Mantén la semilla original separada.

```sh
./bbyq cuanticas
./bbyq cuantica medir '[3,0,0,4]'
./bbyq circuito '{"n":2,"puertas":[["H",0],["CX",0,1]]}'
./bbyq circuito '{"n":2,"puertas":[["H",0],["H",1]]}'
./bbyq circuito '{"n":2,"puertas":[["H",0],["CX",0,1],["H",1]]}'
./bbyq cuantica codificar '[1,0,0,1]'
./bbyq recuperar-cubit '[0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0]'
```

Los pares son parte real e imaginaria. El primer ejemplo de medida produce pesos 9 y 16, equivalentes a 36 % y 64 %. El primer circuito forma un par de Bell. Los dos siguientes dan cuatro resultados equiprobables. La última amplitud del tercero cambia de signo y su determinante pasa de cero a −2. Así se distingue el entrelazamiento de estados puros aunque coincidan las probabilidades en Z.

En el último ejemplo el segundo cable está invertido. El decodificador acepta los 16 enteros del estado dañado, identifica el cable 1 y devuelve el cúbit lógico salvo fase global y escala. El código supone como máximo una inversión X y ausencia de errores de fase. Dos inversiones pueden causar una corrección equivocada. Una mezcla de síndromes produce abstención.

## Operaciones y escalas

| Catálogo | Modelo | Resultado acotado |
|---|---|---|
| IX-01 | bloch | X, Y, Z y el divisor común de un cúbit puro |
| IX-02 | hadamard | Suma y diferencia complejas proporcionales a H |
| IX-03 | separar | Determinante complejo de un estado puro de dos cúbits |
| IX-04 | interferencia | Intensidades relativas con desfase de ±π/2 |
| IX-05 | medir | Pesos en Z, cada uno dividido por la suma al interpretar |
| IX-07 | unitaria | Acción de la matriz con columnas (u,v) y (−conj(v),conj(u)) a escala |
| IX-09 | control | Permutación CX con control en el primer cable |
| IX-11 | sindrome | Pesos para las cuatro combinaciones de paridad adyacente |
| IX-12 | difusion | Reflexión respecto a la media de cuatro amplitudes, multiplicada por dos |
| IX-13 | solape | Producto interno complejo y dos normas al cuadrado para un núcleo de fidelidad |
| IX-14 | lectura | Capa clásica afín de dos salidas sobre observables a escala común |
| IX-15 | giros | Composición de dos Ry mediante coseno y seno del semiángulo |
| IX-18 | codificar | Código de repetición sobre 000 y 111 |
| IX-19 | tensor | Producto tensorial de dos cúbits independientes |
| IX-21 | hibrido | Paso clásico de dos parámetros con mediciones desplazadas, salida doble |
| IX-22 | gradiente | Tres diferencias de lecturas suministradas, equivalentes al doble de la derivada para una aparición de cada rotación de Pauli con desplazamiento ±π/2 |
| IX-23 | tomografia | Diferencia y total de recuentos por eje, sin ajuste de positividad |
| IX-24 | correlacion | Medias Z y correlación ZZ con divisor común |
| IX-25 | energia | Numerador y divisor para dos espines con interacción Ising y campos Z |
| IX-26 | ruido | Canal de inversión de fase con probabilidad k/q, matriz hermítica a normalizar por su traza |

El argumento de `cuantica-archivo NOMBRE ARCHIVO` contiene de 1 a 512 vectores JSON. Las consultas públicas comprueban el tamaño, la naturaleza entera de las componentes y las condiciones específicas de validez. Las estimaciones de tomografía con datos finitos pueden quedar fuera de la esfera física. Los ejemplos de ajuste son sondeos algebraicos sintéticos. La validez de las escalas, la preparación experimental y la correspondencia de las lecturas desplazadas con un circuito dependen de quien aporta los datos.

## Circuitos y límites

El campo `n` admite de 1 a 6 cúbits puros. El primer cable se numera 0 y es el bit más significativo. El estado inicial es el vector de base de índice 0 salvo que se proporcione `estado` con dos enteros por amplitud. Las puertas se aplican en orden, con un máximo de 32.

- `["H",cable]` aplica Hadamard.
- `["U",cable,uR,uI,vR,vI]` admite componentes entre −100 y 100 de una columna no nula.
- `["CX",control,destino]` invierte el destino bajo control.
- `["D",primero,segundo]` aplica difusión a esos dos cables.

Tras cada puerta se elimina el máximo común divisor global. El campo `norma` es la suma de pesos, igual al cuadrado de la norma del vector a escala. El máximo absoluto por componente de entrada o estado reducido es 200.000. Si se supera, BBY Q se abstiene. El cálculo es una simulación clásica. Los resultados describen funciones concretas, sin acreditar dominio de las disciplinas, entrenamiento completo de redes cuánticas, ventaja cuántica ni acceso a hardware cuántico.

## Enseñanza privada

`aprender-cuantica ARCHIVO` recibe JSON con `name`, `domain`, `inputs`, `outputs`, `anchor`, `train`, `exam`, `transfer` y `rights`. El origen, la licencia y la aprobación se registran como `origin`, `license` y `approved`. Los nombres de entrada y de salida se indican en listas. Cada muestra es un par [vector de entrada, vector de salida]. El centro tiene de 1 a 16 enteros de valor absoluto máximo 1.000, y hay de 1 a 16 salidas. Usa la malla de `probes` para el ajuste y dos conjuntos disjuntos de 12 a 256 muestras para evaluar. Cada coeficiente centrado debe ser entero y estar entre −256 y 256. Las reglas constantes se rechazan.

La publicación solo se confirma después de ambas evaluaciones. El nombre debe estar libre. Una lección privada conserva su propia procedencia y carece de asignaciones al catálogo. Los datos de sesión y el perfil del usuario se mantienen fuera de la distribución.
