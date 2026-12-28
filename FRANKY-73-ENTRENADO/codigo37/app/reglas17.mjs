// Gramática acotada. Los candidatos son independientes del nombre de la instrucción.
// Hasta 32 bits, los resultados completos y sus módulos son enteros exactos en JS.
export const banderas17=['CF','OF','AF','ZF','SF','PF'];
const nombres=['fuera del rango sin signo','fuera del rango con signo','acarreo o préstamo del bit 3','resultado cero','bit de signo','paridad par del byte bajo','constante 0','constante 1','acarreo de entrada','bit bajo','paridad impar del byte bajo','resultado distinto de cero','igual al operando A','igual al operando B'];
function derivar(h,n,a,b,c){
 const mod=2**n,half=mod/2,aux=h.entrada?c:0;
 const sa=a>=half?a-mod:a,sb=b>=half?b-mod:b;
 const total=a+h.signo*(b+aux),firmado=sa+h.signo*(sb+aux),low=(a&15)+h.signo*((b&15)+aux);
 const r=total<0?total+mod:total>=mod?total-mod:total;
 let p=r&255;p^=p>>4;p^=p>>2;p^=p>>1;
 const opciones=[+(total<0||total>=mod),+(firmado< -half||firmado>=half),+(low<0||low>15),+(r===0),+(r>=half),1-(p&1),0,1,c,r&1,p&1,+(r!==0),+(r===a),+(r===b)];
 return {n,a,b,c,aux,sa,sb,total,firmado,r,registro:h.escribe?r:a,interpretado:r>=half?r-mod:r,opciones};
}
export function aprenderAlu17(ejemplos){
 const val=[];
 for(const signo of [1,-1])for(const entrada of [false,true])for(const escribe of [true,false]){
  const h={signo,entrada,escribe},sets=banderas17.map(()=>nombres.map((_,i)=>i));
  let posible=true;
  for(const [n,a,b,c,reg,f]of ejemplos){
   const y=derivar(h,n,a,b,c);
   if(y.registro!==reg){posible=false;break}
   for(let j=0;j<sets.length;j++){
    sets[j]=sets[j].filter(i=>y.opciones[i]===((f>>j)&1));
    if(!sets[j].length){posible=false;break}
   }
   if(!posible)break;
  }
  if(posible)val.push({...h,sets});
 }
 const compatibles=val.reduce((sum,h)=>sum+h.sets.reduce((p,s)=>p*s.length,1),0);
 if(compatibles!==1)return {compatibles};
 const {signo,entrada,escribe,sets}=val[0],indices=sets.map(s=>s[0]);
 return {compatibles,signo,entrada,escribe,indices,predicados:indices.map(i=>nombres[i]),ejemplos:ejemplos.length};
}
export function evaluarAlu17(h,n,a,b,c=0){
 if(h?.compatibles!==1)throw Error('Falta un modelo inequívoco.');
 if(![8,16,32].includes(n)||![a,b].every(x=>Number.isInteger(x)&&x>=0&&x<2**n)||![0,1].includes(c))throw Error('Usa 8, 16 o 32 bits, dos enteros sin signo que quepan en ese ancho y CF de entrada 0 o 1.');
 const z=derivar(h,n,a,b,c);let flags=0;
 for(let j=0;j<6;j++)flags|=z.opciones[h.indices[j]]<<j;
 return {...z,flags};
}
export function emitirAlu17(modelos){
 const expr=['(t<0 || t>=m)','(s< -mid || s>=mid)','(l<0 || l>15)','(r==0)','(r>=mid)','!(p&1)','0','1','c','(r&1)','(p&1)','(r!=0)','(r==a)','(r==b)'];
 let src='#pragma once\n#include <cstdint>\n#include <stdexcept>\nnamespace reverse17 {\n// flags, desde el bit 0: CF OF AF ZF SF PF. No es la codificación de EFLAGS.\nstruct Alu { std::uint32_t valor; unsigned flags; };\n';
 for(const [name,h]of Object.entries(modelos)){
  if(!/^(ADD|ADC|SUB|SBB|CMP)$/.test(name)||h.compatibles!==1)throw Error('Modelo no válido.');
  const op=h.signo===1?'+':'-';
  src+='inline Alu op_'+name+'(unsigned n, std::int64_t a, std::int64_t b, unsigned c=0){\n'+
   ' if(n!=8 && n!=16 && n!=32) throw std::invalid_argument("ancho");\n'+
   ' const std::int64_t m=1LL<<n, mid=m/2;\n if(a<0 || a>=m || b<0 || b>=m || c>1) throw std::invalid_argument("operandos");\n'+
   ' const std::int64_t k='+(h.entrada?'c':'0')+', t=a'+op+'(b+k), r=(t+m)%m;\n'+
   ' const auto s=(a>=mid?a-m:a)'+op+'((b>=mid?b-m:b)+k), l=(a&15)'+op+'((b&15)+k);\n'+
   ' unsigned p=r&255; p^=p>>4; p^=p>>2; p^=p>>1;\n return {std::uint32_t('+(h.escribe?'r':'a')+'),\n  '+
   h.indices.map((i,j)=>'(unsigned('+expr[i]+')<<'+j+')').join(' | ')+'};\n}\n';
 }
 return src+'}\n';
}
