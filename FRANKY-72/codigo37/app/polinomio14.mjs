// Álgebra de polinomios cortos sobre enteros de 32 bits.
// Sólo funciones escalares rectilíneas. Nunca se carga la clase ni el módulo.
function combine(l,r,op){
 const z=Array((op==='*'?l.length+r.length-1:Math.max(l.length,r.length))).fill(0);
 if(z.length>5)return null;
 if(op==='*')l.forEach((a,i)=>r.forEach((b,j)=>z[i+j]=(z[i+j]+Math.imul(a,b))|0));
 else z.forEach((_,i)=>z[i]=((l[i]||0)+(op==='+'?1:-1)*(r[i]||0))|0);
 while(z.length>1&&z.at(-1)===0)z.pop();
 return z
}
function render(a){
 let terms=[];
 for(let k=a.length-1;k>=0;k--){
   const n=a[k];if(!n)continue;
   terms.push((n<0?(terms.length?' − ':'−'):(terms.length?' + ':''))+(Math.abs(n)===1&&k?'':Math.abs(n))+['','x','x²','x³','x⁴'][k])
 }
 return terms.join('')||'0'
}
function arithmetic(code,jvm){
 if(!code.length||code.length>256)return null;
 const stack=[],ops=jvm?{96:'+',100:'-',104:'*'}:{106:'+',107:'-',108:'*'};
 let reads=0;
 for(let i=0;i<code.length;i++){
    const k=code[i];
    if(k===(jvm?172:11)){
       if(i!==code.length-1||stack.length!==1||!reads)return null;
       return {coeficientes:stack[0],formula:'y = '+render(stack[0]),bits:32}
    }
    if(Object.hasOwn(ops,k)){
       if(stack.length<2)return null;
       const r=stack.pop(),l=stack.pop(),v=combine(l,r,ops[k]);if(!v)return null;stack.push(v)
    }else if(jvm&&k===26||!jvm&&k===32&&code[++i]===0){stack.push([0,1]);reads++}
    else if(jvm&&k>=2&&k<=8)stack.push([k-3]);
    else if(jvm&&k===16&&i+1<code.length)stack.push([code[++i]<<24>>24]);
    else if(jvm&&k===17&&i+2<code.length)stack.push([((code[++i]<<8)|code[++i])<<16>>16]);
    else if(!jvm&&k===65&&i+1<code.length&&code[i+1]<128)stack.push([code[++i]<<25>>25]);
    else return null
 }
 return null
}
export function jvm14(b,p,tags){
 const d=new DataView(b.buffer,b.byteOffset,b.length);
 function u16(){const n=d.getUint16(p);p+=2;return n}
 function u32(){const n=d.getUint32(p);p+=4;return n}
 p+=6;p+=2*d.getUint16(p)+2;
 let found=[],count=0;
 function attrs(n,candidate){
   for(let t=0;t<n;t++){
     if(++count>32768)throw Error('Demasiados atributos JVM.');
     const code=tags.get(u16())==='Code',z=u32(),next=p+z;
     if(next>b.length)throw Error('Atributo de clase truncado.');
     if(candidate&&code&&z>=12){
       const len=d.getUint32(p+4);
       if(len+12<=z&&d.getUint16(p+8+len)===0){
         const val=arithmetic(b.subarray(p+8,p+8+len),true);if(val)found.push(val)
       }
     }
     p=next
   }
 }
 for(let f=0;f<2;f++){
   const n=u16();for(let i=0;i<n;i++){
     const flags=u16();u16();const desc=tags.get(u16());
     attrs(u16(),f===1&&desc==='(I)I'&&(flags&8)!==0)
   }
 }
 attrs(u16(),false);if(p!==b.length)throw Error('Fin de clase inconsistente.');
 return found.length===1?found[0]:null
}
export function wasm14(sections){
 // Tipo único (i32) -> i32, un cuerpo sin locales extra y longitudes cortas.
 const t=sections.get(1),f=sections.get(3),body=sections.get(10);
 if(t?.join()!=='1,96,1,127,1,127'||f?.join()!=='1,0'||!body||body.length>129||body[0]!==1||body[1]!==body.length-2||body[2]!==0)return null;
 return arithmetic(body.subarray(3),false)
}
export function valor32(c,x){return c.reduceRight((s,k)=>(Math.imul(s,x)+k)|0,0)}
export function contrastar32(a,b,ir){
 const l=a.coeficientes,r=b.coeficientes,same=l.join()===r.join();
 const probe=[0,1,-1,2,3,4,5,8,-12,97,255,32767,65535,2147483647,-2147483648];
 const v=probe.map(x=>valor32(l,x)),w=probe.map(x=>valor32(r,x));
 const ids=new Map();for(const n of [...v,...w])if(!ids.has(n))ids.set(n,ids.size);
 const gap=ir(156,v.map(x=>ids.get(x)),w.map(x=>ids.get(x)));
 const j=gap[0];
 return {estado:same?'coinciden los coeficientes':gap.length?'diferencia demostrada':'sin conclusión',testigo:gap.length?{x:probe[j],primera:v[j],segunda:w[j]}:undefined,ensayos:probe.length,resumen:same?'Ambos cálculos dan '+a.formula+' en aritmética de 32 bits.':gap.length?'Para x = '+probe[j]+' obtuve '+v[j]+' y '+w[j]+'.':'No encontré una diferencia en estas pruebas.',limite:'Sólo se comparan expresiones enteras reconocidas. No se concluye equivalencia del programa completo.'}
}
