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

namespace reverse17 {
inline Alu caso_0(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_2(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_3(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_4(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_5(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_6(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_7(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_8(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_9(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_10(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_11(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_12(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_13(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_14(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_15(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_16(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_17(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_18(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_19(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_20(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_21(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_22(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_23(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_24(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_25(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_26(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_27(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_28(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_29(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_30(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_31(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_32(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_33(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_34(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_35(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_36(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_37(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_38(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_39(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_40(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_41(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_42(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_43(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_44(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_45(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_46(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_47(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_48(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_49(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_50(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_51(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_52(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_53(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_54(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_55(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_56(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_57(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_58(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_59(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_60(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_61(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_62(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_63(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_64(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_65(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_66(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_67(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_68(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_69(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_70(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_71(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_72(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_73(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_74(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_75(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_76(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_77(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_78(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_79(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_80(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_81(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_82(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_83(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_84(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_85(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_86(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_87(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_88(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_89(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_90(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_91(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_92(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_93(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_94(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_95(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_96(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_97(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_98(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_99(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_100(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_101(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_102(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_103(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_104(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_105(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_106(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_107(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_108(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_109(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_110(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_111(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_112(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_113(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_114(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_115(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_116(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_117(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_118(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_119(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_120(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_121(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_122(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_123(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_124(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_125(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_126(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_127(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_128(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_129(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_130(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_131(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_132(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_133(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_134(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_135(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_136(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_137(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_138(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_139(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_140(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_141(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_142(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_143(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_144(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_145(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_146(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_147(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_148(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_149(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_150(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_151(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_152(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_153(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_154(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_155(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_156(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_157(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_158(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_159(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_160(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_161(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_162(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_163(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_164(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_165(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_166(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_167(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_168(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_169(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_170(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_171(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_172(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_173(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_174(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_175(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_176(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_177(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_178(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_179(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_180(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_181(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_182(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_183(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_184(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_185(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_186(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_187(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_188(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_189(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_190(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_191(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_192(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_193(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_194(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_195(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_196(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_197(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_198(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_199(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_200(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_201(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_202(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_203(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_204(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_205(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_206(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_207(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_208(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_209(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_210(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_211(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_212(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_213(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_214(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_215(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_216(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_217(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_218(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_219(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_220(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_221(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_222(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_223(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_224(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_225(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_226(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_227(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_228(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_229(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_230(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_231(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_232(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_233(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_234(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_235(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_236(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_237(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_238(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_239(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_240(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_241(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_242(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_243(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_244(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_245(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_246(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_247(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_248(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_249(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_250(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_251(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_252(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_253(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_254(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_255(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_256(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_257(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_258(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_259(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_260(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_261(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_262(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_263(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_264(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_265(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_266(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_267(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_268(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_269(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_270(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_271(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_272(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_273(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_274(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_275(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_276(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_277(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_278(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_279(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_280(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_281(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_282(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_283(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_284(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_285(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_286(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_287(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_288(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_289(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_290(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_291(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_292(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_293(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_294(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_295(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_296(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_297(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_298(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_299(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_300(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_301(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_302(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_303(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_304(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_305(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_306(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_307(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_308(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_309(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_310(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_311(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_312(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_313(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_314(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_315(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_316(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_317(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_318(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_319(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_320(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_321(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_322(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_323(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_324(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_325(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_326(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_327(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_328(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_329(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_330(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_331(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_332(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_333(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_334(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_335(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_336(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_337(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_338(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_339(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_340(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_341(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_342(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_343(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_344(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_345(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_346(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_347(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_348(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_349(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_350(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_351(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_352(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_353(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_354(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_355(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_356(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_357(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_358(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_359(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_360(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_361(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_362(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_363(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_364(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_365(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_366(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_367(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_368(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_369(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_370(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_371(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_372(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_373(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_374(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_375(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_376(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_377(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_378(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_379(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_380(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_381(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_382(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_383(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_384(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_385(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_386(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_387(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_388(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_389(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_390(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_391(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_392(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_393(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_394(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_395(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_396(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_397(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_398(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_399(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_400(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_401(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_402(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_403(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_404(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_405(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_406(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_407(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_408(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_409(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_410(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_411(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_412(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_413(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_414(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_415(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_416(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_417(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_418(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_419(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_420(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_421(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_422(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_423(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_424(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_425(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_426(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_427(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_428(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_429(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_430(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_431(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_432(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_433(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_434(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_435(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_436(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_437(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_438(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_439(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_440(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_441(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_442(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_443(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_444(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_445(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_446(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_447(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_448(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_449(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_450(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_451(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_452(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_453(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_454(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_455(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_456(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_457(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_458(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_459(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_460(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_461(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_462(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_463(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_464(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_465(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_466(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_467(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_468(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_469(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_470(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_471(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_472(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_473(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_474(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_475(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_476(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_477(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_478(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_479(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_480(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_481(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_482(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_483(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_484(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_485(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_486(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_487(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_488(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_489(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_490(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_491(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_492(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_493(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_494(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_495(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_496(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_497(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_498(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_499(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_500(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_501(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_502(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_503(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_504(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_505(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_506(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_507(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_508(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_509(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_510(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_511(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_512(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_513(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_514(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_515(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_516(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_517(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_518(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_519(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_520(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_521(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_522(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_523(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_524(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_525(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_526(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_527(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_528(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_529(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_530(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_531(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_532(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_533(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_534(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_535(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_536(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_537(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_538(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_539(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_540(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_541(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_542(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_543(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_544(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_545(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_546(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_547(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_548(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_549(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_550(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_551(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_552(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_553(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_554(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_555(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_556(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_557(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_558(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_559(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_560(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_561(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_562(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_563(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_564(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_565(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_566(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_567(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_568(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_569(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_570(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_571(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_572(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_573(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_574(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_575(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_576(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_577(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_578(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_579(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_580(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_581(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_582(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_583(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_584(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_585(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_586(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_587(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_588(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_589(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_590(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_591(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_592(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_593(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_594(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_595(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_596(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_597(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_598(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_599(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_600(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_601(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_602(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_603(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_604(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_605(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_606(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_607(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_608(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_609(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_610(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_611(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_612(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_613(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_614(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_615(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_616(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_617(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_618(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_619(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_620(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_621(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_622(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_623(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_624(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_625(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_626(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_627(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_628(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_629(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_630(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_631(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_632(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_633(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_634(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_635(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_636(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_637(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_638(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_639(unsigned a, unsigned c){
 auto r0=op_ADC(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_640(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_641(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_642(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_643(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_644(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_645(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_646(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_647(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_648(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_649(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_650(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_651(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_652(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_653(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_654(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_655(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_656(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_657(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_658(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_659(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_660(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_661(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_662(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_663(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_664(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_665(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_666(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_667(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_668(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_669(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_670(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_671(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_672(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_673(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_674(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_675(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_676(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_677(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_678(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_679(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_680(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_681(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_682(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_683(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_684(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_685(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_686(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_687(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_688(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_689(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_690(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_691(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_692(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_693(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_694(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_695(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_696(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_697(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_698(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_699(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_700(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_701(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_702(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_703(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_704(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_705(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_706(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_707(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_708(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_709(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_710(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_711(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_712(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_713(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_714(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_715(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_716(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_717(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_718(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_719(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_720(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_721(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_722(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_723(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_724(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_725(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_726(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_727(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_728(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_729(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_730(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_731(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_732(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_733(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_734(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_735(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_736(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_737(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_738(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_739(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_740(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_741(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_742(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_743(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_744(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_745(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_746(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_747(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_748(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_749(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_750(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_751(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_752(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_753(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_754(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_755(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_756(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_757(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_758(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_759(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_760(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_761(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_762(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_763(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_764(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_765(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_766(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_767(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_768(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_769(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_770(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_771(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_772(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_773(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_774(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_775(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_776(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_777(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_778(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_779(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_780(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_781(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_782(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_783(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_784(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_785(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_786(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_787(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_788(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_789(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_790(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_791(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_792(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_793(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_794(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_795(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_796(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_797(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_798(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_799(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_800(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_801(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_802(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_803(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_804(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_805(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_806(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_807(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_808(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_809(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_810(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_811(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_812(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_813(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_814(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_815(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_816(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_817(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_818(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_819(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_820(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_821(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_822(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_823(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_824(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_825(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_826(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_827(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_828(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_829(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_830(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_831(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_832(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_833(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_834(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_835(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_836(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_837(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_838(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_839(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_840(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_841(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_842(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_843(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_844(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_845(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_846(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_847(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_848(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_849(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_850(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_851(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_852(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_853(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_854(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_855(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_856(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_857(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_858(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_859(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_860(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_861(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_862(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_863(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_864(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_865(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_866(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_867(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_868(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_869(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_870(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_871(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_872(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_873(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_874(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_875(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_876(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_877(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_878(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_879(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_880(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_881(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_882(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_883(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_884(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_885(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_886(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_887(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_888(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_889(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_890(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_891(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_892(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_893(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_894(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_895(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_896(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_897(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_898(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_899(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_900(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_901(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_902(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_903(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_904(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_905(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_906(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_907(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_908(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_909(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_910(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_911(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_912(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_913(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_914(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_915(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_916(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_917(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_918(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_919(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_920(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_921(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_922(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_923(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_924(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_925(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_926(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_927(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_928(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_929(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_930(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_931(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_932(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_933(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_934(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_935(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_936(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_937(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_938(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_939(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_940(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_941(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_942(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_943(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_944(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_945(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_946(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_947(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_948(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_949(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_950(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_951(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_952(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_953(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_954(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_955(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_956(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_957(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_958(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_959(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_960(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_961(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_962(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_963(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_964(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_965(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_966(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_967(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_968(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_969(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_970(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_971(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_972(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_973(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_974(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_975(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_976(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_977(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_978(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_979(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_980(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_981(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_982(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_983(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_984(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_985(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_986(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_987(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_988(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_989(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_990(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_991(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_992(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_993(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_994(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_995(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_996(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_997(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_998(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_999(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,0,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1000(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1001(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1002(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1003(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1004(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1005(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1006(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1007(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1008(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1009(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1010(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1011(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1012(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1013(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1014(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1015(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1016(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1017(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1018(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1019(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1020(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1021(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1022(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1023(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1024(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1025(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1026(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1027(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1028(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1029(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1030(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1031(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1032(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1033(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1034(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1035(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1036(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1037(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1038(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1039(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,1,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1040(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1041(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1042(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1043(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1044(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1045(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1046(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1047(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1048(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1049(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1050(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1051(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1052(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1053(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1054(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1055(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1056(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1057(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1058(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1059(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1060(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1061(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1062(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1063(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1064(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1065(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1066(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1067(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1068(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1069(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1070(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1071(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1072(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1073(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1074(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1075(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1076(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1077(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1078(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1079(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,2,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1080(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1081(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1082(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1083(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1084(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1085(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1086(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1087(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1088(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1089(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1090(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1091(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1092(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1093(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1094(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1095(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1096(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1097(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1098(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1099(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1100(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1101(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1102(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1103(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1104(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1105(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1106(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1107(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1108(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1109(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1110(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1111(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1112(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1113(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1114(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1115(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1116(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1117(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1118(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1119(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,3,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1120(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1121(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1122(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1123(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1124(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1125(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1126(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1127(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1128(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1129(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1130(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1131(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1132(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1133(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1134(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1135(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1136(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1137(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1138(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1139(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1140(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1141(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1142(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1143(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1144(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1145(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1146(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1147(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1148(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1149(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1150(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1151(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1152(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1153(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1154(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1155(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1156(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1157(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1158(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1159(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,7,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1160(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1161(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1162(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1163(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1164(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1165(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1166(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1167(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1168(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1169(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1170(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1171(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1172(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1173(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1174(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1175(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1176(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1177(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1178(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1179(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1180(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1181(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1182(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1183(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1184(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1185(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1186(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1187(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1188(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1189(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1190(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1191(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1192(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1193(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1194(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1195(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1196(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1197(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1198(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1199(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,15,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1200(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1201(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1202(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1203(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1204(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1205(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1206(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1207(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1208(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1209(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1210(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1211(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1212(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1213(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1214(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1215(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1216(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1217(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1218(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1219(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1220(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1221(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1222(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1223(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1224(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1225(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1226(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1227(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1228(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1229(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1230(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1231(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1232(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1233(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1234(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1235(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1236(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1237(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1238(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1239(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,31,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1240(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1241(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1242(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1243(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1244(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1245(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1246(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1247(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1248(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1249(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1250(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1251(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1252(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1253(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1254(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1255(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1256(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1257(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1258(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1259(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1260(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1261(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1262(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1263(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SUB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1264(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1265(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1266(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1267(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1268(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1269(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1270(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1271(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1272(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_ADD(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1273(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1274(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1275(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1276(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1277(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1278(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1279(unsigned a, unsigned c){
 auto r0=op_SBB(8,a,127,c);
 auto r1=op_CMP(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1280(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1281(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1282(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1283(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1284(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1285(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1286(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1287(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1288(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1289(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1290(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1291(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1292(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1293(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1294(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1295(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1296(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1297(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1298(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1299(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1300(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1301(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1302(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1303(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1304(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1305(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1306(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1307(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1308(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1309(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1310(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1311(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1312(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1313(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1314(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1315(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1316(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1317(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1318(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1319(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1320(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1321(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1322(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1323(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1324(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1325(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1326(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1327(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1328(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1329(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1330(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1331(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1332(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1333(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1334(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1335(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1336(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1337(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1338(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1339(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1340(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1341(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1342(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1343(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1344(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1345(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1346(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1347(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1348(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1349(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1350(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1351(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1352(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1353(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1354(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1355(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1356(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1357(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1358(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1359(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1360(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1361(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1362(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1363(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1364(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1365(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1366(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1367(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1368(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1369(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1370(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1371(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1372(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1373(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1374(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1375(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1376(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1377(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1378(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1379(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1380(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1381(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1382(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1383(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1384(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1385(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1386(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1387(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1388(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1389(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1390(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1391(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1392(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1393(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1394(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1395(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1396(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1397(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1398(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1399(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1400(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1401(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1402(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1403(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1404(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1405(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1406(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1407(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1408(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1409(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1410(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1411(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1412(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1413(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1414(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1415(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1416(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1417(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1418(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1419(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1420(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1421(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1422(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1423(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1424(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1425(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1426(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1427(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1428(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1429(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1430(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1431(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1432(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1433(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1434(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1435(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1436(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1437(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1438(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1439(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1440(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1441(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1442(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1443(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1444(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1445(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1446(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1447(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1448(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1449(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1450(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1451(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1452(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1453(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1454(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1455(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1456(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1457(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1458(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1459(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1460(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1461(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1462(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1463(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1464(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1465(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1466(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1467(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1468(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1469(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1470(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1471(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1472(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1473(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1474(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1475(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1476(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1477(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1478(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1479(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1480(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1481(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1482(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1483(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1484(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1485(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1486(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1487(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1488(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1489(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1490(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1491(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1492(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1493(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1494(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1495(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1496(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1497(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1498(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1499(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1500(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1501(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1502(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1503(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1504(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1505(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1506(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1507(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1508(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1509(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1510(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1511(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1512(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1513(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1514(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1515(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1516(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1517(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1518(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1519(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1520(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1521(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1522(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1523(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1524(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1525(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1526(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1527(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1528(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1529(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1530(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1531(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1532(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1533(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1534(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1535(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1536(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1537(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1538(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1539(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1540(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1541(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1542(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1543(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1544(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1545(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1546(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1547(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1548(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1549(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1550(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1551(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1552(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1553(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1554(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1555(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1556(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1557(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1558(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1559(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
inline Alu caso_1560(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1561(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,1,c);
 return r0;
}
inline Alu caso_1562(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,2,c);
 return r0;
}
inline Alu caso_1563(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,3,c);
 return r0;
}
inline Alu caso_1564(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,7,c);
 return r0;
}
inline Alu caso_1565(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,15,c);
 return r0;
}
inline Alu caso_1566(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,31,c);
 return r0;
}
inline Alu caso_1567(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,127,c);
 return r0;
}
inline Alu caso_1568(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1569(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1570(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1571(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1572(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1573(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1574(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1575(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_ADC(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1576(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1577(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,1,c);
 return r0;
}
inline Alu caso_1578(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,2,c);
 return r0;
}
inline Alu caso_1579(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,3,c);
 return r0;
}
inline Alu caso_1580(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,7,c);
 return r0;
}
inline Alu caso_1581(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,15,c);
 return r0;
}
inline Alu caso_1582(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,31,c);
 return r0;
}
inline Alu caso_1583(unsigned a, unsigned c){
 auto r0=op_SUB(8,a,127,c);
 return r0;
}
inline Alu caso_1584(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,0,r0.flags&1);
 return r1;
}
inline Alu caso_1585(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,1,r0.flags&1);
 return r1;
}
inline Alu caso_1586(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,2,r0.flags&1);
 return r1;
}
inline Alu caso_1587(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,3,r0.flags&1);
 return r1;
}
inline Alu caso_1588(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,7,r0.flags&1);
 return r1;
}
inline Alu caso_1589(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,15,r0.flags&1);
 return r1;
}
inline Alu caso_1590(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,31,r0.flags&1);
 return r1;
}
inline Alu caso_1591(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 auto r1=op_SBB(8,r0.valor,127,r0.flags&1);
 return r1;
}
inline Alu caso_1592(unsigned a, unsigned c){
 auto r0=op_ADD(8,a,0,c);
 return r0;
}
inline Alu caso_1593(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,1,c);
 return r0;
}
inline Alu caso_1594(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,2,c);
 return r0;
}
inline Alu caso_1595(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,3,c);
 return r0;
}
inline Alu caso_1596(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,7,c);
 return r0;
}
inline Alu caso_1597(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,15,c);
 return r0;
}
inline Alu caso_1598(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,31,c);
 return r0;
}
inline Alu caso_1599(unsigned a, unsigned c){
 auto r0=op_CMP(8,a,127,c);
 return r0;
}
}
