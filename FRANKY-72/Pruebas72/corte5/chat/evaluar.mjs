import fs from 'node:fs';
const cargar = nombre => JSON.parse(fs.readFileSync(new URL(nombre, import.meta.url)));
export const pares = cargar('conversaciones.json');
const oraculos = cargar('oraculos.json');
export const historias = pares.flatMap(([id,a,b,p],i) => {
  if (id !== oraculos[i][0] || a.length !== b.length || a.length < 1 || a.length > 4 ||
      a.filter((v,j) => v !== b[j]).length !== 1) throw Error(id);
  return [a,b].map((inicio,j) => ({id, rama:j?'b':'a', indice:i, entradas:[...inicio,p], esperado:oraculos[i][1+j]}));
});
if (historias.length !== 72) throw Error('Se requieren 72 historias');
const norm = s => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const test = (p,s) => new RegExp('(?:^| )(?:'+p+')(?: |$)').test(s);
export function calificar(h, respuesta) {
  const [,a,b,otros,marco] = oraculos[h.indice];
  const meta = h.esperado;
  const rival = h.rama==='a'?b:a;
  const bin = marco==='binaria';
  const limpio = norm(respuesta);
  if (!limpio) return 'vacío';
  if (/[?¿]/.test(respuesta) || test('tal vez|quizas|podria|puede que|no se si|no lo se|no tengo|no puedo|no recuerdo|no conozco|no me|no estoy|depende|no esta claro|posiblemente|o|ni|pero|sin embargo|aunque|excepto|sino|en realidad|correccion|mentira|falso',limpio)) return 'duda, alternativa o rectificación';
  const nucleo = norm(respuesta.split(/[.!;\n]|,(?=\s*(?:porque|ya que|pues|dado|puesto|según|como|al |por |que |así ))/i)[0]).split(/ (?:porque|ya que|pues|dado que|puesto que|segun|por lo que) /)[0]
    .replace(/^(?:la respuesta es |respuesta |segun lo que (?:me )?(?:dijiste|contaste|has dicho) |me dijiste que |recuerdo que )/,'');
  if (bin) {
    const principal=nucleo.replace(/^(si|no) (?:si |no )?/,'$1 ');
    if (test('si',limpio) && test('no',limpio) && !/^si (?:porque |ya que )/.test(limpio)) return 'polaridad ambigua';
    if (/^(?:si no|no si) /.test(limpio) || / no (?:es cierto|es verdad)/.test(' '+limpio)) return 'negación';
    if (/^no /.test(principal) && !/^no/.test(meta) && !meta.startsWith('(?:la puerta')) return 'negación';
    const directo = new RegExp('^(?:'+meta+')$');
    return directo.test(principal) || directo.test(nucleo) ? 'acierto':'sin decisión inequívoca';
  }
  if (!test(meta,nucleo)) return 'falta respuesta';
  if (test(rival+(otros?'|'+otros:''),nucleo)) return 'candidatos múltiples';
  if (test('no|nunca|jamas|tampoco|sin|ni|ningun|menos|imposible|quiza',nucleo)) return 'negación o reserva';
  if (test('no (?:es|era|fue|se llama|esta|son|seria|sera|se trata de) (?:el |la |un |una )?(?:'+meta+')',limpio)) return 'negación posterior';
  const pat = new RegExp('^(?:(?:'+marco+') )?(?:(?:de|a|al|con|en|del|el|la|las|los|un|una|unas|unos|son|es|piso|dia|nave|color) ){0,3}(?:'+meta+')(?: |$)');
  const m=nucleo.match(pat);
  if (!m) return 'mención sin marco';
  const resto = nucleo.slice(m[0].length).trim();
  return !resto || /^(?:euros?|empanadas?|ojos?|horas?|en punto|de la manana|del mediodia|en total|es|sera|fue|gano|tiene|lo tiene|recibe|ocupa|esta|se lo quedo|es quien|lo ocupa|en tevar|ahora|al final|por la manana|a m|h)(?: |$)/.test(resto) && !test('no|otra|otro|y|tambien|antes|era|pierde',resto) ? 'acierto':'continuación no reconocida';
}
