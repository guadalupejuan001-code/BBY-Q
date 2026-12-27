/* Registro explícito de un bucle de calibración propio. */
#include <stddef.h>
#include <stdio.h>
struct Muestra { int x, y; };
static int escala(int x){return 3*x+7;}
int main(void){
 struct Muestra buffer[16]={0};
 puts("vuelta,desplazamiento,x,y,factor,sesgo");
 for(int i=0;i<16;i++){
   buffer[i].x=i; buffer[i].y=escala(buffer[i].x);
   printf("%d,%zu,%d,%d,%d,%d\n",i,i*sizeof(buffer[0]),i,buffer[i].y,3,7);
 }
 return 0;
}
