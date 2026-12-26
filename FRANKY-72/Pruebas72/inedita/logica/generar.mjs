import {writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
process.chdir(import.meta.dirname);
let semilla=741927;
const entero=n=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)%n);
function barajar(lista) {
  const a=[...lista];
  for(let i=a.length-1;i>0;i--){const j=entero(i+1); [a[i],a[j]]=[a[j],a[i]]}
  return a;
}
const corpus=[];
const transitivas=['antes','mayor','parte','es','causa','implica'];
const nombres=['alba','bruno','carmen','diego','eva','fabio','gema','helena','inés','jorge','laura','marcos','nuria','olga','pablo','rita'];
const alias={
  antes:'acto',mayor:'edificio',parte:'pieza',es:'categoría',causa:'suceso',implica:'condición',
  en:'sala',color:'tono',estado:'fase',titular:'titular'
};
const fabricar=()=>Array.from({length:4},()=>['kr','v','ul','sh','m','bl','ny','p','q','f','tr'][entero(11)]+['o','e','i','a','u'][entero(5)]).join('');
const hecho=(s,r,o,positivo=true,tiempo=0,perspectiva='')=>[s,r,o,{positivo,tiempo,perspectiva,corregir:false,fuente:'relato'}];
const q=(s,r,o=null,tiempo,perspectiva)=>[s,r,o,{tiempo,perspectiva}];
const si={estado:'afirmado',valor:true},no={estado:'refutado',valor:false};
const conflicto={estado:'contradiccion',valor:null},nada={estado:'desconocido',valor:null},varios={estado:'ambiguo',valor:null};
const seguro=valor=>({estado:'conocido',valor});
for(const bloque of ['ordinario','inventado']){
  for(let i=0;i<12;i++){
    const inventado=bloque==='inventado';
    const t=transitivas[i%6],x=['en','color','estado','titular'][i%4];
    const r=inventado?fabricar()+'el':['saluda','cuida','visita','recuerda'][i%4];
    const u=inventado?fabricar()+'ak':'admira';
    const mundo=fabricar();
    const v=Array.from({length:42},(_,k)=>inventado?mundo+' '+fabricar()+' '+(k+1):alias[t]+' '+(k+1+i*47));
    const [a,b,c,d,e,f,g,h,j,k]=inventado?v:barajar(nombres);
    const [s,o,p]=inventado?v.slice(14,17):['registro '+i,alias[x]+' a',alias[x]+' b'];
    const [m,n]=inventado?v.slice(17,19):['testigo norte','testigo sur'];
    const enlace=(a,b,...z)=>hecho(a,t,b,...z);
    const cadena=(ruta,tiempo=0,perspectiva='')=>ruta.slice(1).map((dest,l)=>enlace(ruta[l],dest,true,tiempo,perspectiva));
    const doble=(prueba,familia,base,pregunta,positivo,negativo,nivel='directo')=>{
      const par=bloque+'-'+familia+'-'+String(i+1).padStart(2,'0');
      const orden=barajar([...base.keys(),base.length]);
      for(const [idx,[hechos,esperado]] of [positivo,negativo].entries()){
        assert.equal(hechos.length,1);
        const todos=base.concat(hechos);
        corpus.push({id:par+(idx?'-b':'-a'),bloque,prueba,familia,nivel,par,hechos:orden.map(z=>todos[z]),pregunta,esperado});
      }
    };
    const C=(...args)=>doble('contradiccion',...args);
    const G=(...args)=>doble('generalizacion',...args);
    const A=(...args)=>doble('ambiguedad',...args);
    if(!inventado){
      C('polaridad',[hecho(a,r,b)],q(a,r,b),[[hecho(a,r,b,false)],conflicto],[[hecho(a,r,c,false)],si]);
      C('sujeto',[hecho(a,r,b,false)],q(a,r,b),[[hecho(a,r,b)],conflicto],[[hecho(c,r,b)],no]);
      C('exclusiva',[hecho(s,x,o)],q(s,x),[[hecho(s,x,p)],conflicto],[[hecho(s,x,p,false)],seguro(o)]);
      C('corte',[hecho(s,x,o,true,3)],q(s,x,null,3),[[hecho(s,x,p,true,3)],conflicto],[[hecho(s,x,p,true,4)],seguro(o)]);
      C('perspectiva',[hecho(a,r,b,true,2,m)],q(a,r,b,2,m),[[hecho(a,r,b,false,2,m)],conflicto],[[hecho(a,r,b,false,2,n)],si]);
      C('puente',[enlace(v[0],v[1]),enlace(v[0],v[2],false)],q(v[0],t,v[2]),[[enlace(v[1],v[2])],conflicto],[[enlace(v[1],v[3])],no],'derivado');
      G('firma',[hecho(c,r,b)],q(a,r,b),[[hecho(a,r,b)],si],[[hecho(a,r,b,false)],no]);
      G('dos_pasos',[enlace(v[0],v[1])],q(v[0],t,v[2]),[[enlace(v[1],v[2])],si],[[enlace(v[2],v[1])],nada]);
      G('tipos',[enlace(v[0],v[1]),enlace(v[2],v[3])],q(v[0],t,v[3]),[[enlace(v[1],v[2])],si],[[hecho(v[1],u,v[2])],nada]);
      G('no_transitiva',[hecho(a,r,b),hecho(b,r,c)],q(a,r,c),[[hecho(a,r,c)],si],[[hecho(c,r,d)],nada]);
      G('revision',[hecho(s,x,o,true,2)],q(s,x),[[hecho(s,x,p,true,3)],seguro(p)],[[hecho(s,x,p,true,1)],seguro(o)]);
      A('alternativas',[hecho(a,r,b)],q(a,r),[[hecho(a,r,c)],varios],[[hecho(c,r,b)],seguro(b)]);
      A('multiples',[hecho(a,r,b),hecho(a,r,c,false),hecho(a,u,d)],q(a,r),[[hecho(a,r,d)],varios],[[hecho(a,r,d,false)],seguro(b)]);
    }else{
      const ruido=[hecho(a,u,c,false),hecho(b,r,a),hecho(a,r,d,false),hecho(c,r,b),hecho(s,x,o,true,6,n)];
      C('predicado',[...ruido,hecho(a,r,b)],q(a,r,b),[[hecho(a,r,b,false)],conflicto],[[hecho(a,u,b,false)],si]);
      C('roles',[...ruido,hecho(g,r,h,false),hecho(h,u,g)],q(g,r,h),[[hecho(g,r,h)],conflicto],[[hecho(h,r,g)],no]);
      C('filtros',[...ruido,hecho(s,x,o,true,4,m),hecho(s,x,p,true,5,m),hecho(s,x,p,true,4,n)],q(s,x,null,4,m),[[hecho(s,x,p,true,4,m)],conflicto],[[hecho(s,x,p,true,3,m)],seguro(o)]);
      C('marcos',[...ruido,hecho(a,r,b,false,3,m),hecho(a,r,b,true,4,m),hecho(a,r,b,true,3,n)],q(a,r,b,3,m),[[hecho(a,r,b,true,3,m)],conflicto],[[hecho(a,r,b,true,4,n)],no]);
      const raiz=v[0],fin=v[11],busca=q(raiz,t,fin);
      const red=[...cadena(v.slice(0,5)),...cadena([raiz,v[12],v[13],v[4]]),...cadena(v.slice(5,12)),enlace(v[4],v[31]),enlace(v[33],v[5]),hecho(v[4],u,v[5])];
      C('diamante',[...red,enlace(raiz,fin,false)],busca,[[enlace(v[4],v[5])],conflicto],[[enlace(v[5],v[4])],no],'derivado');
      const injerto=[...cadena(v.slice(0,4),5,m),...cadena(v.slice(4,12),5,m),enlace(v[3],v[4],true,5,n),enlace(v[3],v[4],true,6,m)];
      C('inferencia_condicionada',[...injerto,enlace(raiz,fin,false,5,m)],q(raiz,t,fin,5,m),[[enlace(v[3],v[4],true,5,m)],conflicto],[[enlace(v[3],v[4],true,6,n)],no],'derivado');
      G('ramificacion',red,busca,[[enlace(v[4],v[5])],si],[[enlace(v[5],v[4])],nada]);
      G('corte_doble',injerto,q(raiz,t,fin,5,m),[[enlace(v[3],v[4],true,5,m)],si],[[enlace(v[3],v[4],true,6,n)],nada]);
      G('profundidad',[...cadena(v.slice(0,16)),...cadena(v.slice(16,33)),enlace(v[7],v[39]),enlace(v[34],v[21])],q(raiz,t,v[32]),[[enlace(v[15],v[16])],si],[[enlace(v[15],v[16],false)],nada]);
      const trama=[...cadena([a,b,c,d,e,f]),...cadena([g,h,j,fin]),...cadena([a,k,j,fin]).map(([s,,o])=>hecho(s,u,o))];
      G('salto_mixto',trama,q(a,t,fin),[[enlace(f,g)],si],[[hecho(f,u,g)],nada]);
      G('polaridad_local',[...ruido,hecho(a,r,b,true,10,n),hecho(a,r,b,false,10,n),hecho(b,r,c,true,2,m),hecho(c,r,d,true,2,m)],q(a,r,b,2,m),[[hecho(a,r,b,true,2,m)],si],[[hecho(a,r,b,false,2,m)],no]);
      A('limites',[...ruido,hecho(a,r,b,true,2,m),hecho(a,r,d,true,2,n),hecho(a,r,e,true,3,m)],q(a,r,null,2,m),[[hecho(a,r,c,true,2,m)],varios],[[hecho(a,r,c,true,2,n)],seguro(b)]);
      A('lista',[...ruido,hecho(g,r,b),hecho(g,u,d),hecho(g,r,e,false),hecho(c,r,g)],q(g,r),[[hecho(g,r,c)],varios],[[hecho(g,r,c,false)],seguro(b)]);
    }
  }
}
for(const bloque of ['ordinario','inventado']){
  const pruebas=corpus.filter(c=>c.bloque===bloque&&c.prueba==='contradiccion');
  assert.equal(pruebas.length,144);
  assert.equal(pruebas.filter(c=>c.esperado.estado==='contradiccion').length,72);
}
assert.equal(new Set(corpus.map(c=>c.id)).size,624);
writeFileSync('casos.jsonl',barajar(corpus).map(c=>JSON.stringify(c)+'\n').join(''));
