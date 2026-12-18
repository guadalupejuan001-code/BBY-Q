#pragma once
#include <cstdint>
#include <stdexcept>
namespace reverse17 {
struct reloj {
  struct Paso { unsigned destino; std::int64_t valor; };
  static constexpr Paso tabla[7][9] = {
    {{1,-1LL},{2,-1LL},{3,-1LL},{4,-1LL},{5,-1LL},{6,-1LL},{0,-1LL},{0,-1LL},{0,-1LL}},
    {{1,-1LL},{2,2000LL},{3,3200LL},{4,2250LL},{5,750LL},{6,1538LL},{0,-1LL},{0,-1LL},{0,1026LL}},
    {{1,-1LL},{2,-1LL},{3,-1LL},{4,2667LL},{5,182LL},{6,1429LL},{0,-1LL},{0,-1LL},{0,882LL}},
    {{1,-1LL},{2,-1LL},{3,-1LL},{4,667LL},{5,-1LL},{6,1143LL},{0,-1LL},{0,-1LL},{0,706LL}},
    {{1,-1LL},{2,-1LL},{3,-1LL},{4,-1LL},{5,-1LL},{6,1222LL},{0,-1LL},{0,-1LL},{0,710LL}},
    {{1,-1LL},{2,-1LL},{3,-1LL},{4,-1LL},{5,-1LL},{6,2800LL},{0,-1LL},{0,-1LL},{0,1217LL}},
    {{1,-1LL},{2,-1LL},{3,-1LL},{4,-1LL},{5,-1LL},{6,-1LL},{0,-1LL},{0,-1LL},{0,0LL}}
  };
  unsigned estado = 0;
  void reset() { estado = 0; }
  std::int64_t paso(unsigned simbolo) {
    if(simbolo >= 9) throw std::invalid_argument("accion fuera del alfabeto");
    auto p = tabla[estado][simbolo];
    estado = p.destino;
    return p.valor;
  }
};
}
