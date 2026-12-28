import {revisarWindows36,medirRegistro36,explicarWindows36,explicarRegistro36} from '../app/estudio36.mjs';
import {writeFileSync} from 'node:fs';
const fuente='codigo36/app/datos/windows16.json';
const investigacion=revisarWindows36();
const medidas=medirRegistro36();
const texto={fuente,limite:'Sesiones archivadas de las ediciones 128 y 129. Los campos están identificados para extraer las columnas. La búsqueda de suma recibe solo matrices y exige el total en la primera columna. No se usó una ISO ni se midió un teléfono.',investigacion,medidas,dialogo:[explicarWindows36(investigacion),explicarRegistro36()]};
writeFileSync(new URL('../../Pruebas36/windows.json',import.meta.url),JSON.stringify(texto,null,2));
console.log(texto.dialogo.join('\n\n'))
