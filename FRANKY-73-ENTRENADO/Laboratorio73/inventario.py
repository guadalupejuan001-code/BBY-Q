"""Combina los resultados literales de /usa con la comprobación opcional."""
import csv
import json
import sys
from pathlib import Path

base = Path(__file__).resolve().parents[1] / "Pruebas73"
filas = json.loads((base / "validacion/capturas.json").read_text(encoding="utf-8"))
por_id = {r["id"]: r for r in filas["registros"]}
extras = ["captura73", "filasCapturadas", "sinPerfilNoResuelve", "controlAciertos",
          "controlErrores", "controlAbstenciones", "cincoExactas", "salidasVariadas"]
with (base / "auditoria/habilidades.csv").open(encoding="utf-8", newline="") as src:
    lector = csv.DictReader(src)
    salida = csv.DictWriter(sys.stdout, fieldnames=lector.fieldnames + extras, lineterminator="\n")
    salida.writeheader()
    vistos = set()
    for fila in lector:
        k = fila["id"]
        assert k not in vistos
        vistos.add(k)
        r = por_id.get(k)
        if r and "exacta" in r:
            assert fila["registro"] == r["registro"]
            valores = ["completa" if r["exacta"] else "incompleta", r["filasGuardadas"],
                       r["controlLimpio"], r["aciertos"], r["errores"],
                       len(r["control"]) - r["aciertos"] - r["errores"], r["completa"], r["variada"]]
            fila.update(dict(zip(extras, valores)))
        else:
            fila["captura73"] = "datos_insuficientes" if r else "fuera_del_ensayo"
        salida.writerow(fila)
    assert len(vistos) == filas["resumen"]["ids"] and set(por_id) <= vistos
