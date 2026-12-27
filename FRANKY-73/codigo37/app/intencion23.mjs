// Únicamente clasificación del turno. Nunca transforma los datos originales del usuario.
const abrevia23={
 pz:'pues',ps:'pues',ke:'que',q:'que',k:'que',kiero:'quiero',tmb:'tambien',tbn:'tambien',
 bn:'bien',dnd:'donde',cm:'como',cmo:'como',pa:'para',esq:'es que',esk:'es que',pq:'por que',xq:'por que',
 xk:'por que',qiero:'quiero',queiro:'quiero',quiro:'quiero',antea:'antes',primro:'primero',
 kon:'con',tas:'estas',tns:'tienes',vdd:'verdad',plz:'por favor',ntp:'no te preocupes',
 cn:'con',tngo:'tengo',nc:'no se',nose:'no se',aver:'a ver',otravez:'otra vez',grx:'gracias',
 'xfa':'por favor',ora:'ahora',holi:'hola',sip:'si',nop:'no',grasias:'gracias',fluidezs:'fluidez',
 xfis:'por favor',porfis:'por favor',porfa:'por favor',we:'wey',weyy:'wey',weno:'bueno'
};
export function bajo23(t){
 return t.toLowerCase().normalize('NFC').replace(/[áéíóúü]/g,v=>'aeiouu'['áéíóúü'.indexOf(v)])
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}
export function normal23(t){
 const s=bajo23(t.replace(/[😂🤣]/gu,' jaja ').replace(/[😔😞😭]/gu,' triste ')).replace(/\b(?:ja){2,}\b/g,'jaja').replace(/([aeiou])\1{2,}/g,'$1').replace(/\bholaa+\b/g,'hola');
 const txt=s.split(' ').map(w=>Object.hasOwn(abrevia23,w)?abrevia23[w]:w).join(' ');
 return (txt.replace(/^(?:(?:pues|oye|reverse|a ver|bro|wey|mira|o sea|hey|por favor|bueno) )+/,'')
  .replace(/(?: (?:xd+|wey|reverse|jaja|bro|por favor|porfa|hermano))+$/,'').trim()||txt);
}
export function rasgos23(q,etapa){
 const s=normal23(q),ws=s.split(' ').filter(Boolean).slice(0,60),f=new Map();
 function poner(k,x){f.set(k,Math.max(f.get(k)||0,x))}
 for(let i=0;i<ws.length;i++){
  const w=ws[i];
  poner('w'+w,w.length<=2?.52:1);
  if(etapa>=2){
   if(i)poner('p'+ws[i-1]+' '+w,1.08);
   if(!i)poner('i'+w,.5);
   if(w.length>=3){
    const t='^'+w+'$';
    for(let j=0;j+2<t.length;j++)poner('c'+t.slice(j,j+3),.36);
    poner('b'+w.slice(0,4),.66)
   }
  }
 }
 return f
}
export function vector23(q,b){
 const bruto=rasgos23(q,b.etapa),valores=[];let n=0,c=0;
 for(const [r,w]of bruto){
  const ix=b.indices[r],v=w*(ix===undefined?1.5:b.idf[ix]);
  n+=v*v;
  if(ix!==undefined){valores.push([ix,v]);c+=v*v}
 }
 return {v:valores.map(([j,w])=>[j,w/(Math.sqrt(c)||1)]),cobertura:c/(n||1)}
}
export function inferir23(q,b){
 const {v,cobertura}=vector23(q,b),z=b.clases.map(()=>0);
 for(const [i,x]of v)for(const [j,p]of b.pesos[i])z[j]+=x*p/10000;
 const orden=z.map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0]);
 const [top,j]=orden[0],dif=top-orden[1][0];
 return {tipo:b.clases[j],margen:dif,nota:top,cobertura,segura:top>=.39&&dif>=.17&&cobertura>.37};
}
