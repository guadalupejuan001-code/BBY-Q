// Un cambio medido, su estabilidad y su causa son tres afirmaciones distintas.
const causa=/\b(?:caus(?:a|as|o|ante|alidad)|se deb(?:e|io)|fue porque|gracias (?:a|al)|fue por|por culpa|responsable|atribu\w*|culpable|provoc\w*|debido (?:a|al)|por que (?:mejor\w*|baj\w*|sub\w*)|aislar|por (?:el |la )?(?:flow|flujo|actualizacion|parche))\b/;
const estabilidad=/\b(?:estable\w*|estabilidad|reproducible|concluyente|en todos los casos|siempre (?:es|sera|funciona)|una sola (?:vez|prueba|medicion|corrida)|solo una (?:vez|prueba|medicion|corrida)|una (?:vez|medicion|prueba) basta)\b/;
const evidencia=/\b(?:prueba|demuestra|confirma\w*|comprob\w*|probar\w*|garantiza\w*|demostrar\w*|asegura\w*|concluir|concluy\w*|confio|certeza)\b/;
const algo=/\b(?:cambio\w*|mejor\w*|empeor\w*|rapido|rendimiento|tiempo|funcion\w*|parche|optimiz\w*|aceler\w*|velocidad|flow|algoritmo|resultado\w*|regresion|medicion\w*)\b/;
const nada=/\b(?:sin (?:hacer |haber hecho |ejecutar |correr )?(?:una |ninguna )?(?:prueba\w*|dato\w*|medicion\w*|medir|probar|evidencia)|(?:aun |todavia )?no (?:lo |la |he |hemos )?(?:(?:corri\w*|ejecut\w*|hic\w*|hago|hecho|tengo|haya?|tuv\w*) (?:ni |una |ningun\w* |las |los )*(?:pruebas?|dato\w*|medicion\w*|control\w*)|prob\w*|medi\w*))\b/;
const varios=/\b(?:dos|tres|varios|varias|ambos|ambas|multiples|2|3) (?:cambios|ajustes|variables|cosas|factores|modificaciones)|\b(?:al mismo tiempo|a la vez|simultaneamente)\b/;
export function limites39(n,hayMedidas=false){
 const atribuye=causa.test(n),estable=estabilidad.test(n),multiples=varios.test(n);
 if(!hayMedidas&&!algo.test(n)&&!multiples&&!/\d\s*(?:s|ms|min|h|segundos?|minutos?|horas?)\b/.test(n))return '';
 if(!evidencia.test(n)&&!atribuye&&!estable)return '';
 if(nada.test(n))return 'Sin pruebas no puedo confirmar que el cambio funcione. Define el resultado esperado y compara el caso original con el modificado usando las mismas entradas.';
 if(atribuye&&multiples)return 'No puedo aislar la causa porque cambiaron varios factores a la vez. Repite la misma tarea con la versión original, cada cambio por separado y ambos juntos. Comprueba también que la salida siga siendo correcta.';
 if(estable)return 'Una sola medición no demuestra una mejora estable. Repite ambas versiones con la misma carga, alterna el orden y compara las medianas y la dispersión.'+(atribuye?' Para estudiar la causa, cambia un solo factor cada vez.':'');
 if(atribuye)return 'Esa comparación no demuestra la causa. Para aislarla, repite la misma tarea con y sin el cambio, manteniendo iguales las demás condiciones.';
 if(evidencia.test(n)&&algo.test(n)&&/\b(?:funcion\w*|confirm\w*|mejor\w*|demuestr\w*|asegura\w*)\b/.test(n))
  return 'Para confirmar una mejora necesito una referencia, varias mediciones comparables y una comprobación de que ambas versiones dan la salida esperada.';
 return ''
}

// Solo verifica una afirmación sobre la comparación anterior. Un nuevo dato
// introducido como corrección siempre vuelve al analizador de medidas.
export function contrastar39(n,c){
 if(!c||!/(?:seguro|eso (?:significa|quiere decir|seria|es)|entonces|o sea|verdad|correcto|creo que|no (?:era|es|seria|fue)|te equivocas|dijiste|en serio|(?:subio|bajo|aumento|cambio|se redujo) (?:la |el )?(?:velocidad|rendimiento|tiempo|tasa))/.test(n))return '';
 if(/\b(?:corrijo|corrige|rectifico|perdon|antes|ahora|final|inicial|y si|supong\w*)\b/.test(n))return '';
 const nums=n.match(/[+-]?\d+(?:[.,]\d+)?/g);
 if(nums?.length!==1||!/\d\s*(?:%|por ciento|puntos porcentuales)/.test(n))return '';
 const rapidez=/\b(?:velocidad|rapido|rendimiento|productividad)\b/.test(n);
 const puntos=/puntos porcentuales/.test(n);
 const valor=puntos?c.puntos:rapidez?c.porcentajeRendimiento:c.porcentaje;
 if(!Number.isFinite(valor))return 'Esa medida no está definida con estos datos.';
 const cifra=Number(nums[0].replace(',','.'));
 const direccion=/(?:baj|reduj|reduc|menos|ahorr|disminu|cayo)/.test(n)?-1:/(?:sub|aument|creci|mayor|mas|increment)/.test(n)?1:0;
 const comparado=direccion?direccion*Math.abs(cifra):cifra;
 const esperado=direccion||/^[+-]/.test(nums[0])?valor:Math.abs(valor);
 if(Math.abs(comparado-esperado)<=.005)return 'Sí, coincide con el cálculo.';
 return 'No coincide con los datos anteriores.'
}
