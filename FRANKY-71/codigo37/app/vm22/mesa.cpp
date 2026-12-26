// Adaptadores sobre objetos locales de la copia 129. Cada línea empieza desde cero.
#include "graphics_page_residency.hpp"
#include "ps2_mouse.hpp"
#include "ps2_keyboard.hpp"
#include "hpet_c06.hpp"
#include "pcie_endpoint.hpp"
#include <iostream>
#include <string>
#include <stdexcept>
#include <sstream>
using namespace reverse_windows;
struct Mesa {
  xgpu::GraphicsPageResidency atlas{2};
  Ps2Mouse mouse;
  Ps2Keyboard teclado;
  HpetC06 reloj;
  PcieEndpoint pcie;
  std::uint64_t ultima=0, completa=0, t=0;
  int i;
  explicit Mesa(int n):i(n){
    if(i==4){
      reloj.write(HpetC06::base+0x100,8,(16u<<9)|4|8|64);
      reloj.write(HpetC06::base+0x108,8,11);
      reloj.write(HpetC06::base+0x10,8,1);
    }
  }
  std::int64_t paso(int a){
    if(i==1){
      if(a==3){completa=ultima;return 2;}
      auto* p=atlas.prepare_frame({{0,{unsigned(a),1}}},completa,ultima+1);
      if(!p)return -1;
      auto n=p->uploads.size();atlas.submit_frame();++ultima;return n;
    }
    if(i==2){
      constexpr unsigned c[]={0xf4,0xf5,0xee,0xe7,0xf0,0xe9,0xec,0xf6};
      if(!mouse.command(c[a]))throw std::logic_error("mouse");
      int out=mouse.read();
      if(mouse.ready())out=mouse.read();
      while(mouse.ready())mouse.read();
      return out;
    }
    if(i==3||i==4){
      if(a==0||a==3)reloj.write(HpetC06::base+0x10,8,a==3);
      else t+=a==1?1:a==2?(i==3?7:2):(i==3?13:4);
      auto edges=reloj.sample(t);
      return i==3?reloj.ticks(t):edges;
    }
    if(i==5){
      if(a<=2)pcie.config_write(0x88,1,a<<5);
      else if(a<=4)pcie.config_write(0x89,1,a==3?0:32);
      else{
        auto p=a==5?pcie.plan_read(0,4096):pcie.plan_read(127,1026);
        if(!pcie.record_read(p))throw std::logic_error("plan");
      }
      return pcie.stats().read_completions;
    }
    constexpr unsigned c[]={0xf0,0xf5,0xf4,1,2,0xf6};
    if(a==6){
      if(!teclado.inject(0x1e,true))return -1;
    }else if(!teclado.command(c[a]))throw std::logic_error("teclado");
    auto valor=teclado.read_data();
    while(teclado.has_data())teclado.read_data();
    return valor;
  }
};
int main(int argc,char** argv){
  if(argc!=2)return 2;
  int id=std::stoi(argv[1]);if(id<1||id>6)return 2;
  constexpr int k[]{0,4,8,5,5,7,7};
  std::ios::sync_with_stdio(false);std::cin.tie(nullptr);
  std::string w;
  while(std::getline(std::cin,w)){
    if(w.empty()||w.size()>4096)return 3;
    Mesa m(id);std::ostringstream s;
    for(char c:w){
      int a=c-'0';if(a<0||a>=k[id])return 4;
      s<<m.paso(a)<<' ';
    }
    std::cout<<s.str()<<'\n'<<std::flush;
  }
}
