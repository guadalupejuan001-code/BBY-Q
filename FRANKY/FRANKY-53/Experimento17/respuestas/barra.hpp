#pragma once
#include <cstdint>
#include <stdexcept>
namespace reverse17 {
struct barra {
  struct Paso { unsigned destino; std::int64_t valor; };
  static constexpr Paso tabla[19][10] = {
    {{1,0LL},{0,0LL},{2,0LL},{3,0LL},{4,0LL},{0,0LL},{0,0LL},{0,3758096384LL},{0,1LL},{0,0LL}},
    {{1,0LL},{5,0LL},{6,0LL},{7,0LL},{8,0LL},{9,0LL},{10,0LL},{1,4294963200LL},{1,0LL},{1,0LL}},
    {{1,0LL},{0,0LL},{2,0LL},{3,0LL},{11,0LL},{2,0LL},{2,0LL},{2,3774873600LL},{2,0LL},{2,0LL}},
    {{1,0LL},{0,0LL},{2,0LL},{3,0LL},{12,0LL},{3,0LL},{3,0LL},{3,0LL},{3,0LL},{3,0LL}},
    {{1,0LL},{4,0LL},{11,0LL},{12,0LL},{4,0LL},{0,0LL},{4,0LL},{4,3758133248LL},{4,0LL},{4,0LL}},
    {{1,0LL},{5,0LL},{6,0LL},{7,0LL},{13,0LL},{14,0LL},{15,0LL},{5,3774869504LL},{5,0LL},{5,0LL}},
    {{1,0LL},{5,0LL},{6,0LL},{7,0LL},{16,0LL},{17,0LL},{18,0LL},{6,3791646720LL},{6,0LL},{6,0LL}},
    {{1,0LL},{5,0LL},{6,0LL},{7,0LL},{8,0LL},{9,0LL},{10,0LL},{7,0LL},{7,0LL},{7,0LL}},
    {{1,0LL},{13,0LL},{16,0LL},{8,0LL},{8,0LL},{9,0LL},{12,0LL},{8,0LL},{8,0LL},{8,0LL}},
    {{1,0LL},{14,0LL},{17,0LL},{9,0LL},{8,0LL},{9,0LL},{3,0LL},{9,0LL},{9,0LL},{9,0LL}},
    {{1,0LL},{15,0LL},{18,0LL},{10,0LL},{12,0LL},{3,0LL},{10,0LL},{10,0LL},{10,0LL},{10,0LL}},
    {{1,0LL},{4,0LL},{11,0LL},{12,0LL},{11,0LL},{2,0LL},{11,0LL},{11,3774910464LL},{11,0LL},{11,1LL}},
    {{1,0LL},{4,0LL},{11,0LL},{12,0LL},{12,0LL},{3,0LL},{12,0LL},{12,0LL},{12,0LL},{12,0LL}},
    {{1,0LL},{13,0LL},{16,0LL},{8,0LL},{13,0LL},{14,0LL},{4,0LL},{13,3774844928LL},{13,0LL},{13,0LL}},
    {{1,0LL},{14,0LL},{17,0LL},{9,0LL},{13,0LL},{14,0LL},{0,0LL},{14,3774808064LL},{14,0LL},{14,0LL}},
    {{1,0LL},{15,0LL},{18,0LL},{10,0LL},{4,0LL},{0,0LL},{15,0LL},{15,3758157824LL},{15,0LL},{15,0LL}},
    {{1,0LL},{13,0LL},{16,0LL},{8,0LL},{16,0LL},{17,0LL},{11,0LL},{16,3791622144LL},{16,0LL},{16,0LL}},
    {{1,0LL},{14,0LL},{17,0LL},{9,0LL},{16,0LL},{17,0LL},{2,0LL},{17,3791585280LL},{17,0LL},{17,0LL}},
    {{1,0LL},{15,0LL},{18,0LL},{10,0LL},{11,0LL},{2,0LL},{18,0LL},{18,3774935040LL},{18,0LL},{18,0LL}}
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
