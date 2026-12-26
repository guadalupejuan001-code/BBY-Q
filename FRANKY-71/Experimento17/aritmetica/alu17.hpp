#pragma once
#include <cstdint>
#include <stdexcept>
namespace reverse17 {
// flags, desde el bit 0: CF OF AF ZF SF PF. No es la codificación de EFLAGS.
struct Alu { std::uint32_t valor; unsigned flags; };
inline Alu op_ADD(unsigned n, std::int64_t a, std::int64_t b, unsigned c=0){
 if(n!=8 && n!=16 && n!=32) throw std::invalid_argument("ancho");
 const std::int64_t m=1LL<<n, mid=m/2;
 if(a<0 || a>=m || b<0 || b>=m || c>1) throw std::invalid_argument("operandos");
 const std::int64_t k=0, t=a+(b+k), r=(t+m)%m;
 const auto s=(a>=mid?a-m:a)+((b>=mid?b-m:b)+k), l=(a&15)+((b&15)+k);
 unsigned p=r&255; p^=p>>4; p^=p>>2; p^=p>>1;
 return {std::uint32_t(r),
  (unsigned((t<0 || t>=m))<<0) | (unsigned((s< -mid || s>=mid))<<1) | (unsigned((l<0 || l>15))<<2) | (unsigned((r==0))<<3) | (unsigned((r>=mid))<<4) | (unsigned(!(p&1))<<5)};
}
inline Alu op_ADC(unsigned n, std::int64_t a, std::int64_t b, unsigned c=0){
 if(n!=8 && n!=16 && n!=32) throw std::invalid_argument("ancho");
 const std::int64_t m=1LL<<n, mid=m/2;
 if(a<0 || a>=m || b<0 || b>=m || c>1) throw std::invalid_argument("operandos");
 const std::int64_t k=c, t=a+(b+k), r=(t+m)%m;
 const auto s=(a>=mid?a-m:a)+((b>=mid?b-m:b)+k), l=(a&15)+((b&15)+k);
 unsigned p=r&255; p^=p>>4; p^=p>>2; p^=p>>1;
 return {std::uint32_t(r),
  (unsigned((t<0 || t>=m))<<0) | (unsigned((s< -mid || s>=mid))<<1) | (unsigned((l<0 || l>15))<<2) | (unsigned((r==0))<<3) | (unsigned((r>=mid))<<4) | (unsigned(!(p&1))<<5)};
}
inline Alu op_SUB(unsigned n, std::int64_t a, std::int64_t b, unsigned c=0){
 if(n!=8 && n!=16 && n!=32) throw std::invalid_argument("ancho");
 const std::int64_t m=1LL<<n, mid=m/2;
 if(a<0 || a>=m || b<0 || b>=m || c>1) throw std::invalid_argument("operandos");
 const std::int64_t k=0, t=a-(b+k), r=(t+m)%m;
 const auto s=(a>=mid?a-m:a)-((b>=mid?b-m:b)+k), l=(a&15)-((b&15)+k);
 unsigned p=r&255; p^=p>>4; p^=p>>2; p^=p>>1;
 return {std::uint32_t(r),
  (unsigned((t<0 || t>=m))<<0) | (unsigned((s< -mid || s>=mid))<<1) | (unsigned((l<0 || l>15))<<2) | (unsigned((r==0))<<3) | (unsigned((r>=mid))<<4) | (unsigned(!(p&1))<<5)};
}
inline Alu op_SBB(unsigned n, std::int64_t a, std::int64_t b, unsigned c=0){
 if(n!=8 && n!=16 && n!=32) throw std::invalid_argument("ancho");
 const std::int64_t m=1LL<<n, mid=m/2;
 if(a<0 || a>=m || b<0 || b>=m || c>1) throw std::invalid_argument("operandos");
 const std::int64_t k=c, t=a-(b+k), r=(t+m)%m;
 const auto s=(a>=mid?a-m:a)-((b>=mid?b-m:b)+k), l=(a&15)-((b&15)+k);
 unsigned p=r&255; p^=p>>4; p^=p>>2; p^=p>>1;
 return {std::uint32_t(r),
  (unsigned((t<0 || t>=m))<<0) | (unsigned((s< -mid || s>=mid))<<1) | (unsigned((l<0 || l>15))<<2) | (unsigned((r==0))<<3) | (unsigned((r>=mid))<<4) | (unsigned(!(p&1))<<5)};
}
inline Alu op_CMP(unsigned n, std::int64_t a, std::int64_t b, unsigned c=0){
 if(n!=8 && n!=16 && n!=32) throw std::invalid_argument("ancho");
 const std::int64_t m=1LL<<n, mid=m/2;
 if(a<0 || a>=m || b<0 || b>=m || c>1) throw std::invalid_argument("operandos");
 const std::int64_t k=0, t=a-(b+k), r=(t+m)%m;
 const auto s=(a>=mid?a-m:a)-((b>=mid?b-m:b)+k), l=(a&15)-((b&15)+k);
 unsigned p=r&255; p^=p>>4; p^=p>>2; p^=p>>1;
 return {std::uint32_t(a),
  (unsigned((t<0 || t>=m))<<0) | (unsigned((s< -mid || s>=mid))<<1) | (unsigned((l<0 || l>15))<<2) | (unsigned((r==0))<<3) | (unsigned((r>=mid))<<4) | (unsigned(!(p&1))<<5)};
}
}
