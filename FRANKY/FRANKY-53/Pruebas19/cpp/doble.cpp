#include <cstdint>
using U=std::uint64_t;
using W=__uint128_t;

static U factor(U n){return n>=64?~U(0):(U(1)<<n)-1;}
static U ubicar(U x,U d,U l,U q){
 if(x+d>=l || q==1)return 1;
 if(!d)return q;
 if(x<l){
   const U objetivo=(l-x-1)/d+1;
   const auto n=64u-unsigned(__builtin_clzll(objetivo));
   if(W(x)+W(d)*factor(n)<(W(1)<<64))return n<q?n:q;
 }
 // El multiplicador deja de cambiar al alcanzar el ancho del registro.
 for(U n=2;n<=64 && n<=q;n++)if(x+d*factor(n)>=l)return n;
 return q;
}

// out contiene los dos valores previos a la última vuelta y después los dos finales.
extern "C" U resolver(U x,U y,U limite,U cuota,U* out){
 if(!cuota || !out)return 0;
 const U dx=2ULL * y,dy=1ULL * y;
 const U n=ubicar(x,dx,limite,cuota);
 out[0]=x+dx*factor(n-1);out[1]=y+dy*factor(n-1);
 out[2]=x+dx*factor(n);out[3]=y+dy*factor(n);
 return n;
}
