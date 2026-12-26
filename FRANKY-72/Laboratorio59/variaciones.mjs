// Banco independiente. La semilla determina los datos sin modificar Math.random.
// Se devuelve una lista plana, con las versiones a y b de cada pareja juntas.
function dados(semilla) {
  let estado = 2166136261;
  for (const c of String(semilla)) {
    estado = Math.imul(estado ^ c.codePointAt(0), 16777619);
  }
  const entero = (min, max) => {
    estado = (Math.imul(1664525, estado) + 1013904223) >>> 0;
    return min + Math.floor(estado * (max - min + 1) / 4294967296);
  };
  const toma = lista => lista[entero(0, lista.length - 1)];
  function distintos(min, max, cantidad = 2, excluir = []) {
    const bolsa = [];
    for (let x = min; x <= max; x++) if (!excluir.includes(x)) bolsa.push(x);
    if (cantidad > bolsa.length) throw new RangeError('Faltan valores distintos');
    return Array.from({length: cantidad}, () => bolsa.splice(entero(0, bolsa.length - 1), 1)[0]);
  }
  return {entero, toma, distintos};
}

export function generar59(semilla = 1234) {
  const {entero: n, toma, distintos} = dados(semilla);
  const casos = [];
  let grupo = 'fisica';
  const orden = 'Se invierte el orden de los datos.';
  function par(cambio, construir) {
    const pareja = 'M' + String(casos.length / 2 + 1).padStart(2, '0');
    for (const i of [0, 1]) {
      const [pregunta, valor, unidad, criterio] = construir(i);
      if (!Number.isSafeInteger(valor)) throw new Error('Resultado inexacto en ' + pareja);
      casos.push({id: pareja + 'ab'[i], pareja, grupo, turnos: [pregunta], valor, unidad, criterio, cambio});
    }
  }
  const dos = (i, a, b) => i ? b + ' y ' + a : a + ' y ' + b;

  // Física · 16 parejas
  {
    const m = n(4, 25), acel = distintos(2, 9);
    par('Cambia la aceleración.', i => [
      `Un carrito de ${m} kg acelera a ${acel[i]} m/s². ¿Qué fuerza neta recibe en N?`,
      m * acel[i], 'N', `Masa por aceleración, ${m} × ${acel[i]}`]);
    const masa = n(3, 12), a = n(2, 8);
    par(orden, i => [
      `Un cuerpo tiene ${dos(i, 'una masa de ' + masa + ' kg', 'una aceleración de ' + a + ' m/s²')}. ¿Cuál es la fuerza neta en N?`,
      masa * a, 'N', `F = ${masa} × ${a}`]);
    const carga = n(3, 14), acc = distintos(2, 10, 2, [carga]);
    par('Cambia la fuerza neta.', i => [
      `Sobre una caja de ${carga} kg actúa una fuerza neta de ${carga * acc[i]} N. ¿Cuál es su aceleración en m/s²?`,
      acc[i], 'm/s²', `Fuerza neta entre masa, ${carga * acc[i]} ÷ ${carga}`]);
    const [kg, rapidez] = distintos(3, 12), fuerza = kg * rapidez;
    par('La misma masa se expresa en kg y en g.', i => [
      `Una fuerza neta de ${fuerza} N mueve un bloque de ${i ? kg * 1000 + ' g' : kg + ' kg'}. ¿A qué aceleración en m/s² corresponde?`,
      rapidez, 'm/s²', `Con la masa en kg, a = ${fuerza} ÷ ${kg}`]);
  }
  {
    const t = n(8, 25), v = distintos(3, 12, 2, [t]);
    par('Cambia la distancia recorrida.', i => [
      `Una ciclista recorre ${t * v[i]} m en ${t} s. ¿Cuál es su velocidad media en m/s si va en línea recta sin volver atrás?`,
      v[i], 'm/s', `Distancia entre tiempo, ${t * v[i]} ÷ ${t}`]);
    const h = n(2, 8), kmh = n(45, 105);
    par(orden, i => [
      `En un viaje en tren, ${dos(i, 'la distancia fue de ' + h * kmh + ' km', 'el tiempo fue de ' + h + ' h')}. ¿Cuál fue la rapidez media en km/h?`,
      kmh, 'km/h', `Rapidez media = ${h * kmh} ÷ ${h}`]);
    const km = n(3, 9), segundos = toma([100, 125, 200, 250, 500]);
    par('La distancia se da en km y en m.', i => [
      `Un vehículo recorre ${i ? km * 1000 + ' m' : km + ' km'} en ${segundos} s. ¿Qué rapidez media lleva en m/s?`,
      km * 1000 / segundos, 'm/s', `Pasar a metros y dividir, ${km * 1000} ÷ ${segundos}`]);
  }
  {
    const m = 2 * n(2, 10), v = distintos(3, 14);
    par('Cambia la rapidez.', i => [
      `Un objeto de ${m} kg se mueve a ${v[i]} m/s. ¿Cuánta energía cinética tiene en J?`,
      m * v[i] ** 2 / 2, 'J', `Energía cinética = ${m} × ${v[i]}² ÷ 2`]);
    const masa = n(2, 15), h = distintos(2, 18);
    par('Cambia la altura.', i => [
      `Una carga de ${masa} kg está a ${h[i]} m del suelo. Con g = 10 m/s², ¿cuál es su energía potencial gravitatoria respecto al suelo en J?`,
      masa * 10 * h[i], 'J', `Energía potencial = ${masa} × 10 × ${h[i]}`]);
    const kg = n(6, 20), velocidad = 2 * n(2, 8);
    par(orden, i => [
      `Un patinete tiene ${dos(i, 'una rapidez de ' + velocidad + ' m/s', 'una masa de ' + kg + ' kg')}. ¿Cuál es su energía cinética en julios?`,
      kg * velocidad ** 2 / 2, 'J', `Energía cinética = ${kg} × ${velocidad}² ÷ 2`]);
  }
  {
    const r = n(4, 35), a = distintos(2, 10);
    par('Cambia la corriente.', i => [
      `Por una resistencia de ${r} Ω circulan ${a[i]} A. ¿Qué voltaje hay entre sus extremos en V?`,
      r * a[i], 'V', `Ley de Ohm, V = ${r} × ${a[i]}`]);
    const ohm = n(4, 20), corriente = distintos(2, 9, 2, [ohm]);
    par('Cambia la tensión.', i => [
      `Una resistencia de ${ohm} Ω tiene una tensión de ${ohm * corriente[i]} V. ¿Qué intensidad de corriente la atraviesa en A?`,
      corriente[i], 'A', `Ley de Ohm, I = ${ohm * corriente[i]} ÷ ${ohm}`]);
    const amp = n(2, 7), resistencia = n(8, 24), voltios = amp * resistencia;
    par(orden, i => [
      `En un circuito óhmico, ${dos(i, 'la corriente es de ' + amp + ' A', 'la tensión es de ' + voltios + ' V')}. ¿Cuánto vale la resistencia en Ω?`,
      resistencia, 'Ω', `Ley de Ohm, R = ${voltios} ÷ ${amp}`]);
  }
  {
    const longitud = n(2, 12), f = distintos(3, 40);
    par('Cambia la frecuencia.', i => [
      `Una onda tiene una longitud de onda de ${longitud} m y una frecuencia de ${f[i]} Hz. ¿A qué velocidad se propaga en m/s?`,
      longitud * f[i], 'm/s', `Velocidad = ${longitud} × ${f[i]}`]);
    const hz = n(12, 42), metros = distintos(2, 10);
    par('Cambia la velocidad de propagación.', i => [
      `Una onda de ${hz} Hz viaja a ${metros[i] * hz} m/s. ¿Cuál es su longitud de onda en metros?`,
      metros[i], 'm', `Longitud de onda = ${metros[i] * hz} ÷ ${hz}`]);
    const lambda = n(2, 8), frecuencia = n(10, 45), v = lambda * frecuencia;
    par(orden, i => [
      `Para una onda se miden ${dos(i, 'una velocidad de ' + v + ' m/s', 'una longitud de onda de ' + lambda + ' m')}. ¿Cuál es su frecuencia en Hz?`,
      frecuencia, 'Hz', `Frecuencia = ${v} ÷ ${lambda}`]);
  }

  // Matemáticas · 16 parejas
  grupo = 'matematicas';
  {
    const a = n(2, 9), b = n(3, 15), x = distintos(4, 25, 2, [a, b]);
    par('Cambia el segundo miembro.', i => [
      `¿Cuánto vale x si ${a}x + ${b} = ${a * x[i] + b}?`,
      x[i], '', `Restar y dividir, (${a * x[i] + b} − ${b}) ÷ ${a}`]);
    const c = n(3, 9), d = n(2, 10), y = n(11, 25), total = c * y - d;
    par('Se intercambian los miembros de la igualdad.', i => [
      `Despeja x en ${i ? total + ' = ' + c + 'x - ' + d : c + 'x - ' + d + ' = ' + total}.`,
      y, '', `Sumar y dividir, (${total} + ${d}) ÷ ${c}`]);
    const veces = n(2, 9), extra = n(2, 8), z = distintos(10, 30);
    par('Cambia el total.', i => [
      `Multiplico un número por ${veces}, le sumo ${extra} y obtengo ${veces * z[i] + extra}. ¿Qué número era?`,
      z[i], '', `Deshacer las operaciones, (${veces * z[i] + extra} − ${extra}) ÷ ${veces}`]);
    const coef = n(2, 7), suma = distintos(2, 8), base = n(20, 36);
    par('Cambia el sumando dentro del paréntesis.', i => [
      `Resuelve la ecuación ${coef}(x + ${suma[i]}) = ${coef * base}.`,
      base - suma[i], '', `Dividir y restar, ${coef * base} ÷ ${coef} − ${suma[i]}`]);
  }
  {
    const porcentaje = 5 * n(2, 17), bases = distintos(7, 40).map(x => x * 20);
    par('Cambia la cantidad de partida.', i => [
      `¿Cuánto es el ${porcentaje}% de ${bases[i]}?`, porcentaje * bases[i] / 100, '',
      `Porcentaje = ${bases[i]} × ${porcentaje} ÷ 100`]);
    const precio = 20 * n(8, 52), tasas = distintos(2, 12).map(x => x * 5);
    par('Cambia el porcentaje de descuento.', i => [
      `Una bici cuesta ${precio} euros y tiene un descuento del ${tasas[i]}%. ¿Cuántos euros ahorras?`,
      precio * tasas[i] / 100, '€', `Ahorro = ${precio} × ${tasas[i]} ÷ 100`]);
    const total = n(6, 18) * 20, tasa = 5 * n(3, 16);
    par(orden, i => [
      `En una escuela, ${dos(i, 'hay ' + total + ' estudiantes', 'el ' + tasa + '% va a pie')}. ¿Cuántos estudiantes van a pie?`,
      total * tasa / 100, '', `Estudiantes a pie = ${total} × ${tasa} ÷ 100`]);
  }
  {
    // Dos ternas pitagóricas comparten el cateto 4p y permiten variar solo el otro.
    const p = n(3, 8), factor = n(1, 4), a = 4 * p * factor;
    const b = [(4 * p * p - 1) * factor, (p * p - 4) * factor];
    par('Cambia un cateto.', i => [
      `Los catetos de un triángulo rectángulo miden ${a} cm y ${b[i]} cm. ¿Cuánto mide la hipotenusa en cm?`,
      Math.sqrt(a * a + b[i] ** 2), 'cm', `Pitágoras, √(${a}² + ${b[i]}²)`]);
    const m = n(3, 7), k = n(1, m - 1), lado = m * m - k * k, alto = 2 * m * k;
    par(orden, i => [
      `Un triángulo rectángulo tiene catetos de ${dos(i, lado + ' m', alto + ' m')}. ¿Cuál es la longitud de su hipotenusa en m?`,
      m * m + k * k, 'm', `Pitágoras, √(${lado}² + ${alto}²)`]);
    const escala = n(2, 12), x = 3 * escala, y = 4 * escala;
    par('Un cateto se expresa en metros y en centímetros.', i => [
      `Una rampa forma un triángulo rectángulo con base de ${y} m y altura de ${i ? x * 100 + ' cm' : x + ' m'}. ¿Cuánto mide la rampa en metros?`,
      5 * escala, 'm', `Convertir la altura a metros y calcular √(${y}² + ${x}²)`]);
  }
  {
    const media = n(20, 85), x = n(3, 6), y = n(7, 11), delta = n(1, 5);
    const a = media - x, b = media - y, c = [media + x + y, media + x + y + 3 * delta];
    par('Cambia el último dato.', i => [
      `¿Cuál es el promedio de ${a}, ${b} y ${c[i]}?`,
      (a + b + c[i]) / 3, '', `Media = (${a} + ${b} + ${c[i]}) ÷ 3`]);
    const centro = n(25, 90), u = n(1, 6), v = n(7, 10);
    const puntos = [centro - u, centro + v, centro + u, centro - v];
    par(orden, i => {
      const [p, q, r, s] = i ? puntos.slice().reverse() : puntos;
      return [`En cuatro partidas sumé ${p}, ${q}, ${r} y ${s} puntos. ¿Cuál fue mi media de puntos por partida?`,
        centro, '', `Media = (${p} + ${q} + ${r} + ${s}) ÷ 4`];
    });
    const baja = n(9, 18), saltos = distintos(2, 8);
    par('Cambia la segunda temperatura.', i => [
      `Dos lecturas del termómetro son ${baja} °C y ${baja + 2 * saltos[i]} °C. ¿Cuál es la temperatura media en °C?`,
      baja + saltos[i], '°C', `Media = (${baja} + ${baja + 2 * saltos[i]}) ÷ 2`]);
  }
  {
    const ancho = n(2, 9), largo = distintos(10, 28);
    par('Cambia el largo.', i => [
      `Un jardín rectangular mide ${ancho} m de ancho y ${largo[i]} m de largo. ¿Cuál es su área en m²?`,
      ancho * largo[i], 'm²', `Área = ${ancho} × ${largo[i]}`]);
    const [a, b] = distintos(4, 25);
    par(orden, i => [
      `¿Qué área en cm² tiene un rectángulo de lados ${dos(i, a + ' cm', b + ' cm')}?`,
      a * b, 'cm²', `Área = ${a} × ${b}`]);
    const h = n(2, 7), base = n(8, 15);
    par('La altura se da en m y en cm.', i => [
      `Una pared rectangular tiene una base de ${base} m y una altura de ${i ? h * 100 + ' cm' : h + ' m'}. ¿Cuántos m² ocupa?`,
      base * h, 'm²', `Pasar la altura a metros y multiplicar, ${base} × ${h}`]);
  }

  // Biología · 10 parejas de recuentos de fauna
  grupo = 'biologia';
  {
    const especie = toma(['conejos', 'ciervos', 'zorros', 'castores']);
    const inicial = n(65, 190), nacen = distintos(12, 35), mueren = n(2, 10);
    par('Cambia el número de nacimientos.', i => [
      `En una reserva había ${inicial} ${especie}. Nacieron ${nacen[i]} y murieron ${mueren}. Sin migraciones, ¿cuántos quedan?`,
      inicial + nacen[i] - mueren, '', `Población final = ${inicial} + ${nacen[i]} − ${mueren}`]);
    const aves = n(75, 240), altas = n(18, 30), bajas = n(4, 15);
    par(orden, i => [
      `Una isla tenía ${aves} pingüinos. Este año ${dos(i, 'nacieron ' + altas, 'murieron ' + bajas)}. Sin otros cambios, ¿cuántos hay ahora?`,
      aves + altas - bajas, '', `Población final = ${aves} + ${altas} − ${bajas}`]);
    const patos = n(80, 150), llegan = distintos(5, 18), salen = n(20, 29);
    par('Cambia la inmigración.', i => [
      `Había ${patos} patos en una laguna. Llegaron ${llegan[i]} y se fueron ${salen}. No hubo nacimientos ni muertes. ¿Cuántos patos quedan?`,
      patos + llegan[i] - salen, '', `Población final = ${patos} + ${llegan[i]} − ${salen}`]);
    const focas = n(120, 350), crías = n(25, 48), muertes = n(4, 10), entran = n(4, 12), seVan = distintos(5, 16);
    par('Cambia la emigración.', i => [
      `Una colonia empezó con ${focas} focas. Nacieron ${crías}, murieron ${muertes}, llegaron ${entran} y emigraron ${seVan[i]}. ¿Cuántas focas hay al final?`,
      focas + crías - muertes + entran - seVan[i], '', `Balance = ${focas} + ${crías} − ${muertes} + ${entran} − ${seVan[i]}`]);
    const final = n(100, 250), nacimientos = n(21, 35), bajasAnuales = distintos(3, 14);
    par('Cambia el número de muertes.', i => [
      `Al terminar el año había ${final} cabras en la isla. Nacieron ${nacimientos} y murieron ${bajasAnuales[i]}, sin migraciones. ¿Cuántas había al empezar?`,
      final - nacimientos + bajasAnuales[i], '', `Población inicial = ${final} − ${nacimientos} + ${bajasAnuales[i]}`]);
  }
  {
    const area = n(4, 18), dens = distintos(8, 35, 2, [area]);
    par('Cambia el número de animales censados.', i => [
      `En un bosque de ${area} km² se cuentan ${area * dens[i]} ardillas. ¿Cuál es la densidad de población en individuos por km²?`,
      dens[i], 'ind/km²', `Densidad = ${area * dens[i]} ÷ ${area}`]);
    const km = n(15, 50), d = n(2, 12);
    par(orden, i => [
      `En un parque, ${dos(i, 'el censo es de ' + km * d + ' ciervos', 'la superficie es de ' + km + ' km²')}. ¿Cuántos ciervos hay de media por km²?`,
      d, 'ind/km²', `Densidad = ${km * d} ÷ ${km}`]);
    const zona = n(3, 10), media = n(12, 30), total = zona * media;
    par('Se expresa la misma superficie en km² y en hectáreas.', i => [
      `Hay ${total} liebres en ${i ? zona * 100 + ' hectáreas' : zona + ' km²'}. Si 100 hectáreas equivalen a 1 km², ¿cuál es la densidad en individuos por km²?`,
      media, 'ind/km²', `Pasar la superficie a km² y dividir, ${total} ÷ ${zona}`]);
    const espacio = distintos(4, 20), densidad = n(3, 14);
    par('Cambia la superficie.', i => [
      `En una reserva de ${espacio[i]} km² hay una media de ${densidad} corzos por km². ¿Cuántos corzos hay en total?`,
      espacio[i] * densidad, '', `Población = ${espacio[i]} × ${densidad}`]);
    const porKm = n(3, 11), superficie = distintos(14, 39);
    par('Cambia la población total.', i => [
      `Una zona alberga ${porKm * superficie[i]} marmotas con una densidad media de ${porKm} marmotas por km². ¿Qué superficie tiene en km²?`,
      superficie[i], 'km²', `Superficie = ${porKm * superficie[i]} ÷ ${porKm}`]);
  }

  // Química · 10 parejas de cálculos en papel
  grupo = 'quimica';
  {
    const [formula, elemento, sub] = toma([['H2O', 'hidrógeno', 2], ['NH3', 'hidrógeno', 3],
      ['CH4', 'hidrógeno', 4], ['CO2', 'oxígeno', 2], ['SO3', 'oxígeno', 3]]);
    const cantidad = distintos(5, 26);
    par('Cambia el número de moléculas.', i => [
      `¿Cuántos átomos de ${elemento} hay en ${cantidad[i]} moléculas de ${formula}?`,
      cantidad[i] * sub, '', `Moléculas por átomos de ${elemento} en cada una, ${cantidad[i]} × ${sub}`]);
    const [mol, indices] = toma([['C2H6', [2, 6]], ['C3H8', [3, 8]], ['H2O2', [2, 2]],
      ['C6H12O6', [6, 12, 6]], ['C2H4O2', [2, 4, 2]]]);
    const veces = distintos(4, 22);
    par('Cambia el número de moléculas.', i => [
      `En un dibujo aparecen ${veces[i]} moléculas de ${mol}. ¿Cuántos átomos hay en total?`,
      veces[i] * indices.reduce((s, x) => s + x, 0), '', `Sumar los subíndices y multiplicar, ${veces[i]} × (${indices.join(' + ')})`]);
    const agua = n(6, 18), carbono = n(4, 17);
    par(orden, i => [
      `En una hoja se representan ${dos(i, agua + ' moléculas de H2O', carbono + ' moléculas de CO2')}. ¿Cuántos átomos de oxígeno hay en total?`,
      agua + 2 * carbono, '', `Oxígenos de ambas fórmulas, ${agua} + 2 × ${carbono}`]);
    const [sal, numO, grupos] = toma([['Al2(SO4)3', 4, 3], ['Ca3(PO4)2', 4, 2],
      ['Mg(NO3)2', 3, 2], ['Fe(NO3)3', 3, 3]]);
    const unidades = distintos(3, 18);
    par('Cambia el número de unidades de fórmula.', i => [
      `¿Cuántos átomos de oxígeno corresponden a ${unidades[i]} unidades de fórmula de ${sal}?`,
      unidades[i] * numO * grupos, '', `Contar el oxígeno de cada grupo, ${unidades[i]} × ${numO} × ${grupos}`]);
    const [hidroxido, gruposOH] = toma([['Ca(OH)2', 2], ['Mg(OH)2', 2], ['Al(OH)3', 3], ['Fe(OH)3', 3]]);
    const rep = distintos(4, 14);
    par('Cambia el número de unidades de fórmula.', i => [
      `La fórmula es ${hidroxido}. Si la escribo ${rep[i]} veces, ¿cuántos átomos de todos los elementos quedan representados?`,
      rep[i] * (1 + 2 * gruposOH), '', `Un metal y dos átomos por grupo OH, ${rep[i]} × (1 + 2 × ${gruposOH})`]);
  }
  {
    // Datos (Z, A) con diferente número de protones y neutrones.
    const [z, a] = toma([[13, 27], [17, 35], [23, 51], [26, 56], [29, 63], [47, 107], [53, 127]]);
    par(orden, i => [
      `Un átomo tiene ${dos(i, 'número másico ' + a, (a - z) + ' neutrones')}. ¿Cuál es su número atómico?`,
      z, '', `Z = número másico menos neutrones, ${a} − ${a - z}`]);
    const [protones, a1, a2] = toma([[14, 29, 30], [17, 35, 37], [26, 54, 56], [28, 58, 60],
      [29, 63, 65], [30, 64, 66], [47, 107, 109]]);
    const masas = [a1, a2];
    par('Cambia el número másico.', i => [
      `El número atómico de un elemento es ${protones}. ¿Cuántos neutrones tiene un isótopo de número másico ${masas[i]}?`,
      masas[i] - protones, '', `Neutrones = ${masas[i]} − ${protones}`]);
    const M = n(16, 130), mol = distintos(2, 12);
    par('Cambia la cantidad en moles.', i => [
      `Si la masa molar es ${M} g/mol, ¿qué masa en gramos tienen ${mol[i]} mol de esa sustancia?`,
      M * mol[i], 'g', `m = n × M = ${mol[i]} × ${M}`]);
    const masaMolar = n(20, 160), cantidad = n(3, 15), gramos = cantidad * masaMolar;
    par(orden, i => [
      `En un ejercicio, ${dos(i, 'la masa es de ' + gramos + ' g', 'la masa molar es de ' + masaMolar + ' g/mol')}. ¿Cuántos moles son?`,
      cantidad, 'mol', `n = m ÷ M = ${gramos} ÷ ${masaMolar}`]);
    const moles = n(3, 12), molares = distintos(15, 112);
    par('Cambia la masa molar dada.', i => [
      `Tengo que pasar ${moles} mol a gramos usando una masa molar de ${molares[i]} g/mol. ¿Cuántos gramos resultan?`,
      moles * molares[i], 'g', `m = n × M = ${moles} × ${molares[i]}`]);
  }

  // Ciencias · 8 parejas de astronomía y mediciones
  grupo = 'ciencias';
  {
    const luz = 300000, segundos = distintos(3, 70);
    par('Cambia la distancia.', i => [
      `Si la luz viaja a ${luz} km/s, ¿cuántos segundos tarda en recorrer ${luz * segundos[i]} km?`,
      segundos[i], 's', `Tiempo = ${luz * segundos[i]} ÷ ${luz}`]);
    const duracion = n(4, 120);
    par(orden, i => [
      `En un trayecto de la luz, ${dos(i, 'la duración es de ' + duracion + ' s', 'la velocidad es de ' + luz + ' km/s')}. ¿Qué distancia recorre en km?`,
      duracion * luz, 'km', `Distancia = ${duracion} × ${luz}`]);
    const minutos = n(2, 18);
    par('La duración se expresa en minutos y en segundos.', i => [
      `La luz de una estrella tarda ${i ? minutos * 60 + ' s' : minutos + ' minutos'} en llegar a un planeta. A ${luz} km/s, ¿qué distancia recorre en km?`,
      minutos * 60 * luz, 'km', `Pasar a segundos y multiplicar, ${minutos * 60} × ${luz}`]);
    const kmPorAL = 9460000000000, al = distintos(2, 25);
    par('Cambia la distancia en años luz.', i => [
      `Para este cálculo, un año luz equivale a ${kmPorAL} km. ¿Cuántos km son ${al[i]} años luz?`,
      al[i] * kmPorAL, 'km', `Kilómetros = ${al[i]} × ${kmPorAL}`]);
    const distancia = n(3, 45) * kmPorAL, distanciaB = distancia + n(2, 11) * kmPorAL;
    const distancias = [distancia, distanciaB];
    par('Cambia la distancia en kilómetros.', i => [
      `Una estrella está a ${distancias[i]} km. Si tomamos ${kmPorAL} km por año luz, ¿a cuántos años luz está?`,
      distancias[i] / kmPorAL, 'a.l.', `Años luz = ${distancias[i]} ÷ ${kmPorAL}`]);
  }
  {
    const temprano = n(3, 12), sube = distintos(4, 16, 2, [temprano]);
    par('Cambia la lectura del mediodía.', i => [
      `Al amanecer había ${temprano} °C y al mediodía ${temprano + sube[i]} °C. ¿Cuántos grados Celsius subió la temperatura?`,
      sube[i], '°C', `Aumento = ${temprano + sube[i]} − ${temprano}`]);
    const [lunes, martes] = distintos(3, 40);
    par(orden, i => [
      `El pluviómetro registró ${dos(i, lunes + ' mm el lunes', martes + ' mm el martes')}. ¿Cuántos mm de lluvia se acumularon en esos dos días?`,
      lunes + martes, 'mm', `Lluvia acumulada = ${lunes} + ${martes}`]);
    const tramo = n(2, 8), resto = n(120, 850);
    par('El primer tramo se expresa en km y en m.', i => [
      `Una ruta tiene dos tramos. El primero mide ${i ? tramo * 1000 + ' m' : tramo + ' km'} y el segundo ${resto} m. ¿Cuánto mide la ruta en metros?`,
      tramo * 1000 + resto, 'm', `Pasar a metros y sumar, ${tramo * 1000} + ${resto}`]);
  }
  return casos;
}
