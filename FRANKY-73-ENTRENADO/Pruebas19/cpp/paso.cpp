#include <cstdint>
using U=std::uint64_t;
using W=__uint128_t;

// Suma de cocientes por el algoritmo de Euclides. Los argumentos proceden de una progresión de 64 bits.
static W suma(W n, W a, W b){
 W mod=W(1)<<64, r=0;
 for(;;){
   r+=(n*(n-1)/2)*(a/mod)+n*(b/mod);
   a%=mod;b%=mod;
   W h=a*n+b;
   if(h<mod)return r;
   n=h/mod;b=h%mod;
   W aux=a;a=mod;mod=aux;
 }
}
static U factor(U n){return n;}
static U ubicar(U x,U d,U l,U q){
 const U p=x+d;
 if(p>=l || q==1)return 1;
 if(!d)return q;
 U t=(l-p-1)/d+1;
 if(W(p)+W(t)*d<(W(1)<<64))return t>=q?q:t+1;
 auto cruce=[=](U n){return suma(n,d,W(x)+d+(W(1)<<64)-l)>suma(n,d,W(x)+d);};
 if(!cruce(q))return q;
 U a=1,b=q;
 while(a<b){U m=a+(b-a)/2;if(cruce(m))b=m;else a=m+1;}
 return a;
}

// out contiene los dos valores previos a la última vuelta y después los dos finales.
extern "C" U resolver(U x,U y,U limite,U cuota,U* out){
 if(!cuota || !out)return 0;
 const U dx=1ULL * y,dy=0ULL;
 const U n=ubicar(x,dx,limite,cuota);
 out[0]=x+dx*factor(n-1);out[1]=y+dy*factor(n-1);
 out[2]=x+dx*factor(n);out[3]=y+dy*factor(n);
 return n;
}
