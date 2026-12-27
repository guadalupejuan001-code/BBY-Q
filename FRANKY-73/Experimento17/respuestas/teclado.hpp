#pragma once
#include <cstdint>
#include <stdexcept>
namespace reverse17 {
struct teclado {
  struct Paso { unsigned destino; std::int64_t valor; };
  static constexpr Paso tabla[16][10] = {
    {{0,250LL},{1,250LL},{2,250LL},{0,254LL},{0,254LL},{0,254LL},{0,28LL},{0,61468LL},{3,0LL},{0,0LL}},
    {{0,250LL},{1,250LL},{4,250LL},{1,254LL},{1,254LL},{1,254LL},{1,0LL},{1,0LL},{5,0LL},{1,0LL}},
    {{0,254LL},{0,254LL},{0,254LL},{6,250LL},{0,250LL},{0,64002LL},{2,28LL},{2,61468LL},{7,0LL},{2,0LL}},
    {{3,250LL},{5,250LL},{7,250LL},{3,254LL},{3,254LL},{3,254LL},{3,0LL},{3,0LL},{3,0LL},{0,0LL}},
    {{1,254LL},{1,254LL},{1,254LL},{8,250LL},{1,250LL},{1,64002LL},{4,0LL},{4,0LL},{9,0LL},{4,0LL}},
    {{3,250LL},{5,250LL},{9,250LL},{5,254LL},{5,254LL},{5,254LL},{5,0LL},{5,0LL},{5,0LL},{1,0LL}},
    {{6,250LL},{1,250LL},{10,250LL},{6,254LL},{6,254LL},{6,254LL},{6,30LL},{6,158LL},{11,0LL},{6,0LL}},
    {{3,254LL},{3,254LL},{3,254LL},{11,250LL},{3,250LL},{3,64002LL},{7,0LL},{7,0LL},{7,0LL},{2,0LL}},
    {{6,250LL},{1,250LL},{12,250LL},{8,254LL},{8,254LL},{8,254LL},{8,0LL},{8,0LL},{13,0LL},{8,0LL}},
    {{5,254LL},{5,254LL},{5,254LL},{13,250LL},{5,250LL},{5,64002LL},{9,0LL},{9,0LL},{9,0LL},{4,0LL}},
    {{6,254LL},{6,254LL},{6,254LL},{6,250LL},{0,250LL},{6,64001LL},{10,30LL},{10,158LL},{14,0LL},{10,0LL}},
    {{11,250LL},{5,250LL},{14,250LL},{11,254LL},{11,254LL},{11,254LL},{11,0LL},{11,0LL},{11,0LL},{6,0LL}},
    {{8,254LL},{8,254LL},{8,254LL},{8,250LL},{1,250LL},{8,64001LL},{12,0LL},{12,0LL},{15,0LL},{12,0LL}},
    {{11,250LL},{5,250LL},{15,250LL},{13,254LL},{13,254LL},{13,254LL},{13,0LL},{13,0LL},{13,0LL},{8,0LL}},
    {{11,254LL},{11,254LL},{11,254LL},{11,250LL},{3,250LL},{11,64001LL},{14,0LL},{14,0LL},{14,0LL},{10,0LL}},
    {{13,254LL},{13,254LL},{13,254LL},{13,250LL},{5,250LL},{13,64001LL},{15,0LL},{15,0LL},{15,0LL},{12,0LL}}
  };
  unsigned estado = 0;
  void reset() { estado = 0; }
  std::int64_t paso(unsigned simbolo) {
    if(simbolo >= 10) throw std::invalid_argument("accion fuera del alfabeto");
    auto p = tabla[estado][simbolo];
    estado = p.destino;
    return p.valor;
  }
};
}
