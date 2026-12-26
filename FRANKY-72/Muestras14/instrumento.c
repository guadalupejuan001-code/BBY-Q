/* Instrumento didáctico de señales discretas. Usa sólo enteros pequeños del banco. */
#include <stdio.h>
int main(void){
  int t,a,b,c,x;
  while(scanf("%d%d%d%d%d",&t,&a,&b,&c,&x)==5){
    long long y=(long long)a*x+b;
    switch(t){
      case 0: break;
      case 1: y+=(long long)c*x*x;break;
      case 2: if(c<=0)return 2; y=(y%c+c)%c;break;
      case 3: if(y>c)y=c;break;
      case 4: y=((x&1)^((x>>1)&1))|((x>>2)&1);break;
      default:return 1;
    }
    printf("%lld\n",y);
  }
  return 0;
}
