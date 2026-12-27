import {normal23,bajo23} from './intencion23.mjs';
import {limpio23,cap23,clave23} from './hilo23.mjs';

// Formas canónicas solo para buscar. Nombres propios y tildes se conservan al contestar.
export const limpia24=s=>limpio23(String(s||'')).replace(/\s+/gu,' ');
export const clave24=s=>clave23(s).replace(/^(?:su|sus|mis|nuestro|nuestra|ese|esa) /,'');
export const tu24=s=>s.replace(/\b([\p{L}]{1,28}(?:ar|ir|er))me(?![\p{L}\p{M}])/giu,(w,v)=>/^(?:informe|enorme|firme|duerme|alarme)$/i.test(w)?w:v+'te').replace(/(?<![\p{L}\p{M}])mi(s?)(?![\p{L}\p{M}])/giu,'tu$1').replace(/\bconmigo\b/gi,'contigo').replace(/(?<![\p{L}\p{M}])me(?![\p{L}\p{M}])/gu,'te');
export const tema24=x=>tu24(x.replace(/^(El|La|Los|Las|Tu|Su|Mi) /,s=>s.toLowerCase()).replace(/^(?:un |una |unos |unas )/i,w=>({'un ':'el ','una ':'la ','unos ':'los ','unas ':'las '})[w.toLowerCase()]));
export function numero24(x){
 const t=bajo23(x),p=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciseis','diecisiete','dieciocho','diecinueve','veinte'];
 if(/^\d{1,7}$/.test(t))return Number(t);
 if(t==='cien')return 100;
 if(t==='un'||t==='una')return 1;
 if(p.includes(t))return p.indexOf(t);
 const [d,u]=t.replace(/^veinti(.+)$/,'veinte y $1').split(' y '),i=['veinte','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'].indexOf(d);
 if(i<0||(u&&(!p.includes(u)||p.indexOf(u)>9)))return null;
 return (i+2)*10+(u?p.indexOf(u):0)
}
export function estado24(s){
 const t=normal23(s).replace(/^(?:(?:me siento|yo|estoy|tengo|ando|con|de|del|el|la|hoy|otra vez|algo|super|muy|un poco|mas bien|medio|otra vez|mucho|mucha|tan|ahora|bien) )+/,'');
 const clases={
  estres:'estres|estresado|estresada|tension|tenso|tensa',
  bloqueo:'atorado|atorada|atascado|atascada|bloqueado|bloqueada|bloqueo|sin ideas|en blanco|me trabo|me bloqueo',
  agobio:'saturado|saturada|saturacion|abrumado|abrumada|agobiado|agobiada|agobio|sobrepasado|sobrepasada',
  cansancio:'agotado|agotada|cansado|cansada|cansancio|agotamiento|sin energia|sin pilas|fundido|fundida',
  tristeza:'triste|tristeza|bajoneado|bajoneada|desanimado|desanimada|de bajon|sin animo',
  nervios:'nervios|nervioso|nerviosa|nerviosismo|inquieto|inquieta|intranquilo|intranquila',
  alegria:'feliz|contento|contenta|alegre|alegria|felicidad|de buenas',
  enojo:'enojado|enojada|enfadado|enfadada|molesto|molesta|furioso|furiosa|coraje|enojo',
  aburrimiento:'aburrido|aburrida|aburrimiento|sin nada que hacer',
  preocupacion:'preocupado|preocupada|preocupacion',frustracion:'frustrado|frustrada|frustracion',
  miedo:'miedo|asustado|asustada|temor',duda:'dudas|duda|indeciso|indecisa|indecision'
 };
 for(const [k,formas]of Object.entries(clases))if(formas.split('|').includes(t))return k;
 return t
}
export function verso24(n,palabra){
 if(!Number.isInteger(n)||n<2||n>10||!/^[\p{L}]+$/u.test(palabra))return null;
 const cadencia=['Canta','Respira','Vibra','Despierta','Brilla','Florece'];
 const ver=cadencia[[...palabra].reduce((s,c)=>s+c.charCodeAt(0),0)%cadencia.length];

 const frase={2:ver+',',3:'Vuelve la',4:'El río murmura',5:'Mi ventana sueña con',6:'Todo el valle sueña con',7:'El silencio también pronuncia tu nombre,',8:'La noche escribe tu nombre sobre el',9:'Hasta las piedras recuerdan cómo sonaba tu nombre,',10:'En el jardín dormido aún resuena tu antiguo nombre,'};
 const femenino=/a$|^(?:luz|flor|paz|voz|noche|piel|sal|cancion|raiz|nube|mariposa)$/i.test(bajo23(palabra));
 if(n===3)frase[3]='Vuelve '+(femenino?'la':'el');
 if(n===8)frase[8]='La noche escribe tu nombre sobre '+(femenino?'la':'el');
 const v=frase[n]+' '+palabra;
 return v.trim().split(/\s+/).length===n?v:null
}
// Se realiza un plan de contenido después de comprobar sus referencias.
export function decir24(p,h){
 const elige=arr=>arr.find(x=>!h.salidas.includes(x))||arr[0],x=p.dato||{};
 const tema=tema24(x.tema||''),plural=/^(?:los|las|tus|mis|sus|unos|unas) /i.test(tema);
 const loc=typeof x.v==='string'?tu24(x.v).replace(/^([A-ZÁÉÍÓÚÑ][\p{L}]*(?:ar|er|ir))\b/u,w=>w.toLowerCase()):'',es=plural?'son':'es',esta=plural?'están':'está',queda=plural?'quedaron':'quedó';
 let text=p.texto||'';
 switch(p.plan){
 case 'lugar':
  text=elige([cap23(tema)+' '+esta+' '+loc+'.',cap23(loc)+' '+queda+' '+tema+'.']);break;
 case 'destino':
  text=elige([cap23(tema)+' '+queda+' '+loc+'.',cap23(loc)+'. Lo tengo en cuenta.']);break;
 case 'agenda':
  text=cap23(tema)+' '+es+' '+loc+'.';break;
 case 'fecha':
  text=elige([cap23(tema)+' '+queda+' para '+loc+'.',cap23(loc)+'.']);break;
 case 'resolver':
  text=x.costumbre?'Me dijiste que sueles '+loc+'.':elige(['Según lo que me contaste, te ayuda '+loc+'.','Mencionaste que te sirve '+loc+'.']);break;
 case 'indicio':
  text='La otra vez te sirvió '+loc+'.'+(x.veces>1?' Ya te ha servido en más de una ocasión.':' Puede que hoy sea distinto.');break;
 case 'mezcla':
  if(!text)text=elige(['Te ilusiona '+p.ilusion+' y a la vez te inquieta '+p.temor+'.','Tiene sentido que convivan la ilusión por '+p.ilusion+' y el miedo a '+p.temor+'.']);break;
 case 'duda':
  if(!text)text='Me falta un dato para poder contestarte.';break;
 case 'tenencia':
  text=(x.actual==='tú'?'Tú tienes ':x.actual+' tiene ')+tema+'.';break;
 case 'saldo':
  text=(x.v<0?(x.v===-1?'Te falta ':'Te faltan '):x.v===1?'Te queda ':'Te quedan ')+Math.abs(x.v)+' '+(Math.abs(x.v)===1?(x.moneda==='dólares'?'dólar':x.moneda.slice(0,-1)):x.moneda)+'.';break
 }
 if(p.pregunta&&h.preguntas&&!h.escucha&&!h.corto)text+=' '+p.pregunta;
 return text.trim().replace(/\ba el /g,'al ').replace(/\bde el /g,'del ').replace(/\s+([,?.!])/gu,'$1').replace(/\.{2,}$/u,'.')
}
