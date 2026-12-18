// Operaciones de dos argumentos. Solo se reconocen expresiones completas.
import {normal36} from './criterio36.mjs';
const numero='([+-]?\\d{1,10}(?:[.,]\\d{1,6})?)';
const binaria=new RegExp('^'+numero+' *(\\+|-|\\*|×|÷|/|x|mas|menos|por|entre|dividido (?:por|entre)|multiplicado por) *'+numero+'$');
const porcentaje=new RegExp('^'+numero+' *(?:%|por ciento) (?:de|del|sobre) '+numero+'$');
const proporcion=new RegExp('^que (?:porcentaje|tanto por ciento) (?:es |son |representa[n]? |supone[n]? )?'+numero+' (?:de|del|sobre|respecto (?:de|a)) '+numero+'$');
const sumar=new RegExp('^(suma|multiplica|divide) '+numero+' (?:y|por|entre|con) '+numero+'$');
const esc=1000000n;
const entero=x=>{
 const [a,b='']=x.replace(',','.').replace(/^[-+]/,'').split('.');
 return (x.startsWith('-')?-1n:1n)*BigInt(a+b.padEnd(6,'0'))
};
function fraccion(num,den){
 let a=num<0n?-num:num,b=den<0n?-den:den;
 while(b)[a,b]=[b,a%b];
 const divisor=den<0n?-a:a;
 return den===divisor?String(num/divisor):num/divisor+' / '+den/divisor
}
const form=n=>n.toLocaleString('es-ES',{useGrouping:false,maximumSignificantDigits:13});
const falla=respuesta=>({estado:'conflicto',respuesta,datos:{},prueba:''});
function salida(a,b,op){
 const x=entero(a),y=entero(b);
 if(!y&&(op==='/'||op==='parte'))return falla('No se puede dividir entre cero. Necesito un divisor distinto de cero.');
 const [num,den]=({
  '+':[x+y,esc],'-':[x-y,esc],'×':[x*y,esc*esc],'/':[x,y],
  '%':[x*y,100n*esc*esc],parte:[x*100n,y]
 })[op];
 const izq=Number(x)/1e6,der=Number(y)/1e6,r=Number(num)/Number(den);
 const inversa={'+':r-der,'-':r+der,'×':der?r/der:0,'/':r*der,'%':der?r*100/der:0,parte:r*der/100}[op];
 const esperado=!der&&(op==='×'||op==='%')?0:izq;
 if(!Number.isFinite(r)||Math.abs(inversa-esperado)>1e-12*Math.max(1,Math.abs(esperado)))
  return falla('No pude confirmar el cálculo con la precisión disponible.');
 const valor=form(r)+(op==='parte'?' %':'');
 const cuenta=op==='%'?a+' × '+b+' / 100':op==='parte'?a+' / '+b+' × 100':a+' '+op+' '+b;
 const exacta=Number(form(r).replace(',','.'))===r&&BigInt(Math.round(r*1e6))*den===num*esc&&Math.abs(r)<1e9;
 return {estado:'verificada',respuesta:cuenta+(exacta?' = ':' ≈ ')+valor+'.',
  datos:{tipo:'cuenta',op,a,b,resultado:r},prueba:'Valor exacto · '+fraccion(num,den)+'. Comprobé la operación inversa.'}
}
const afirmacion=new RegExp('^(.+?)\\s*(?:=|es igual a|da como resultado|da|deberia dar)\\s*'+numero+'$');
function operar(n){
 let m=n.match(porcentaje);
 if(m)return salida(m[1],m[2],'%');
 m=n.match(proporcion);
 if(m)return salida(m[1],m[2],'parte');
 m=n.match(sumar);
 if(m)return salida(m[2],m[3],{suma:'+',multiplica:'×',divide:'/'}[m[1]]);
 m=n.match(binaria);
 if(!m)return null;
 return salida(m[1],m[3],/^(?:\+|mas)$/.test(m[2])?'+':/^(?:-|menos)$/.test(m[2])?'-':/^(?:÷|\/|entre|dividido)/.test(m[2])?'/':'×')
}
export function calcular39(texto){
 const n=normal36(texto).replace(/^(?:ahora|ya) (?:si[, ]+)?(?=puedes|calcula|dime|resuelve)/,'').replace(/[−–]/g,'-').replace(/^(?:es verdad que |es correcto que |comprueba si |verifica si |dime |puedes (?:decirme )?|me dices |por favor,? )+/,'')
 .replace(/^(?:cuanto (?:es|son|da|vale|seria|hace|sale)|calculame|calcula|resuelve|haz la cuenta de|dame) (?:el |la )?/,'')
 .replace(/^(?:el |la )/,'').replace(/,? por favor$/,'');
 const m=n.match(afirmacion);
 const r=operar(m?m[1]:n);
 if(!m||r?.estado!=='verificada')return r;
 const v=Number(m[2].replace(',','.'));
 if(r.datos.op==='parte')return null;
 const coincide=v===r.datos.resultado;
 return {...r,respuesta:(coincide?'Sí. ':'No. ')+r.respuesta,datos:{...r.datos,coincide}}
}
