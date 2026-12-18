// Únicamente verifica la geometría. No lee archivos ni modifica el estado de la VM.
#include <algorithm>
#include <array>
#include <chrono>
#include <iostream>
#include <vector>
#include <string>
#include "guest_triangle_work.hpp"
using V=std::array<int,3>;
using Clock=std::chrono::steady_clock;
struct Tri { int p[3][4],vel[3]; };
int main(int argc,char** argv){
  const std::string modo=argc==2?argv[1]:"";
  int r,t,n;
  if(!(std::cin>>r>>t>>n)||r<0||r>128||n<1||n>32||t<1||t>90)return 2;
  std::vector<Tri> objetos(n);
  auto leer=[](int& a){return (std::cin>>a)&&a>=-1024&&a<=1024;};
  for(auto& o:objetos){
    for(auto& p:o.p){for(auto& k:p)if(!leer(k))return 2;if(p[3]<1)return 2;}
    for(auto& v:o.vel)if(!leer(v))return 2;
    for(auto& p:o.p)for(int j=0;j<3;j++)for(int tick:{0,t-1})
      if(std::abs(p[j]+tick*o.vel[j])+r>1024)return 2;
  }
  V d{};
  if(modo=="elegida"){
    for(int& k:d)if(!leer(k)||std::abs(k)>r)return 2;
  }else if((modo!="todas"&&modo!="poda")||r>32)return 2;
  const auto t0=Clock::now();
  std::uint64_t intentos=0,llamadas=0,huella=0;
  xgpu::GuestTriangleWork gpu;
  std::vector<xgpu::GuestVertex> entrada(n*3);
  auto verificar=[&](const V& a,bool trazar){
    ++intentos;
    for(int it=0;it<t;it++){
      int i=0;
      for(auto& o:objetos){
        for(auto& p:o.p){
          entrada[i++]={float(p[0]+a[0]+o.vel[0]*it),float(p[1]+a[1]+o.vel[1]*it),
                        float(p[2]+a[2]+o.vel[2]*it),float(p[3]),0xFF336699U};
        }
      }
      auto plan=gpu.plan(entrada);++llamadas;
      if(plan.vertices.size()!=entrada.size())return false;
      if(trazar)for(const auto& v:plan.vertices)for(float x:{v.x,v.y,v.z,v.w})
        huella=huella*257+std::uint64_t(int(x)+1024);
    }
    return true;
  };
  bool ok=false;int costo=100000000;
  if(modo=="elegida"){ok=verificar(d,true);}
  else for(int x=-r;x<=r;x++)for(int y=-r;y<=r;y++)for(int z=-r;z<=r;z++){
    int c=x*x+y*y+z*z;
    if(modo=="poda"&&c>=costo)continue;
    V v{x,y,z};
    if(verificar(v,false)&&c<costo){ok=true;costo=c;d=v;}
  }
  auto ns=std::chrono::duration_cast<std::chrono::nanoseconds>(Clock::now()-t0).count();
  std::cout<<"{\"valida\":"<<(ok?"true":"false")<<",\"desplazamiento\":";
  if(ok)std::cout<<"["<<d[0]<<","<<d[1]<<","<<d[2]<<"]";else std::cout<<"null";
  std::cout<<",\"intentos\":"<<intentos<<",\"llamadas\":"<<llamadas<<",\"control\":\""<<huella
           <<"\",\"ns_componente\":"<<ns<<"}\n";
}
