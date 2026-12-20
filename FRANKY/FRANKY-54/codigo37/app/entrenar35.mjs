import {azar30} from './ejercicios30.mjs';

// Práctica en memoria. El orden de las alternativas cambia en cada ejercicio.
const letras = 'ABC';
function mezclar(lista, azar) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = azar(i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function tiempo(azar) {
  const menor = 80 + azar(36), mayor = menor + 8 + azar(34);
  const [sol, luna] = mezclar([menor, mayor], azar);
  const pocos = 25 + azar(15), muchos = 45 + azar(26);
  // A veces coinciden los indicadores. Tampoco sirve elegir siempre menos pasos.
  const masEnSol = (sol > luna) === (azar(4) !== 0);
  const hito = azar(2) ? 'abrir el instalador' : 'mostrar el escritorio';
  const gana = sol < luna ? 'Sol' : 'Luna';
  return {
    pregunta: [
      'Misma VM, misma ISO y mismo punto de partida. Cronometramos hasta ' + hito + '.',
      `Sol · ${sol} s · ${masEnSol ? muchos : pocos} millones de pasos resueltos directamente`,
      `Luna · ${luna} s · ${masEnSol ? pocos : muchos} millones de pasos resueltos directamente`,
      '¿Qué ejecución llegó antes a la meta?'
    ],
    opciones: ['Sol', 'Luna', 'Empataron'], correcta: gana,
    motivo: `${gana} llegó ${mayor - menor} s antes. Contar pasos directos deja fuera cuánto cuesta resolverlos y cuánto tiempo pasa la VM esperando.`
  };
}

function mediana(azar) {
  const base = 170 + azar(38);
  // El mejor tiempo aislado pertenece a la serie con peor mediana.
  const mejores = [base, base + 2 + azar(5), base + 8 + azar(5)];
  const otras = [base - 1 - azar(9), base + 14 + azar(8), base + 24 + azar(12)];
  const [sol, luna] = mezclar([mejores, otras], azar);
  const gana = sol[1] < luna[1] ? 'Sol' : 'Luna';
  const serie = valores => mezclar([...valores], azar).join(', ');
  return {
    pregunta: [
      'Tres arranques por versión bajo las mismas condiciones. Tiempos en segundos hasta el mismo punto.',
      'Sol · ' + serie(sol), 'Luna · ' + serie(luna),
      '¿Qué versión tardó menos según la mediana de estas pruebas?'
    ],
    opciones: ['Sol', 'Luna', 'Misma mediana'], correcta: gana,
    motivo: `Al ordenar cada serie, el valor central de Sol es ${sol[1]} s y el de Luna es ${luna[1]} s. Gana ${gana}, aunque la otra tuvo el arranque más rápido.`
  };
}

function atribucion(azar) {
  const despues = 265 + azar(70), antes = despues + 15 + azar(50);
  const [a, b, factor, control] = azar(2)
    ? ['caché fría', 'caché caliente', 'la caché', 'la caché en el mismo estado']
    : ['un hilo', 'cuatro hilos', 'el número de hilos', 'el mismo número de hilos'];
  const duda = 'Falta aislar la causa.';
  return {
    pregunta: [
      'Tiempo hasta la misma pantalla de la VM. Se probó una optimización.',
      `Antes · ${antes} s · sin optimización · ${a}`,
      `Después · ${despues} s · con optimización · ${b}`,
      '¿A qué puedes atribuir el ahorro con estas dos mediciones?'
    ],
    opciones: ['Solo a la optimización.', 'Solo al cambio en ' + factor + '.', duda],
    correcta: duda,
    motivo: `Se ahorraron ${antes - despues} s, pero también cambió ${factor}. La causa sigue abierta. Alterna varias pruebas con y sin la optimización y mantén ${control}.`
  };
}

const casos = [tiempo, mediana, atribucion];
const ejemplos = [
  'Simulación de una VM · Práctica de rendimiento',
  'Ejemplo · Si el mismo arranque pasa de 18 a 23 s, tardó 5 s más aunque se resolvieran más pasos directamente.',
  'Ejemplo · Con 12, 7 y 9 s, al ordenar queda 7, 9, 12. La mediana es 9 s.',
  'Para identificar una causa, cambia una sola condición por vez. La meta es acertar los tres casos.'
].join('\n');

export function iniciar35(semillaEntera) {
  if (!Number.isSafeInteger(semillaEntera)) throw new TypeError('Usa una semilla entera segura.');
  const azar = azar30(semillaEntera >>> 0);
  const total = casos.length;
  let indice = 0, aciertos = 0;

  // Genera el siguiente caso solo una vez que se calificó el anterior.
  function siguiente() {
    const caso = casos[indice](azar);
    const opciones = mezclar(caso.opciones, azar);
    return {
      letra: letras[opciones.indexOf(caso.correcta)],
      motivo: caso.motivo,
      texto: [
        `Simulación · Caso ${indice + 1}/${total}`, ...caso.pregunta,
        ...opciones.map((opcion, i) => letras[i] + ') ' + opcion),
        'Usa /responder A, B o C.'
      ].join('\n')
    };
  }
  let actual = siguiente();
  function resultado(texto) {
    const final = indice === total;
    return {texto, final, aciertos, total, superado: final && aciertos === total};
  }
  function responder(letra) {
    if (!actual) return resultado('La ronda ya terminó.');
    if (typeof letra !== 'string' || !/^[abc]$/i.test(letra.trim())) {
      return resultado('Elige una letra con /responder A, B o C.');
    }
    const acerto = letra.trim().toUpperCase() === actual.letra;
    if (acerto) aciertos++;
    const explicacion = (acerto ? 'Acertaste. ' : 'La respuesta era ' + actual.letra + '. ') + actual.motivo;
    indice++;
    if (indice === total) {
      actual = null;
      const cierre = aciertos === total ? 'Ronda superada.' : 'Puedes practicar de nuevo con otros datos.';
      return resultado(`${explicacion}\nSimulación · Aciertos ${aciertos}/${total}. ${cierre}`);
    }
    actual = siguiente();
    return resultado(explicacion + '\n\n' + actual.texto);
  }
  return {texto: ejemplos + '\n\n' + actual.texto, responder};
}
