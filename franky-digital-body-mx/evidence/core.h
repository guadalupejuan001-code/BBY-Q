#pragma once
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
uint64_t mx_valid(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0);
uint64_t mx_propagate(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0);
uint64_t mx_claim(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1);
uint64_t mx_finish(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3);
uint64_t mx_elapsed_ns(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1);
uint64_t mx_equal_at(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1, uint64_t a2);
uint64_t mx_count_pattern(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3);
uint64_t mx_difference(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3);
uint64_t mx_replace_equal(uint8_t *mem, uint64_t size, uint64_t *err, uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3, uint64_t a4);
#ifdef __cplusplus
}
#endif
