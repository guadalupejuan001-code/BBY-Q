"""Unión exacta por identificador y registro. Los alias comparten contrato."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
base = root / "Pruebas73" / "entrenamiento"
def tabla(f):
    with f.open(newline="", encoding="utf8") as stream:
        return list(csv.DictReader(stream))

original = tabla(root / "Pruebas73/auditoria/habilidades73.csv")
selector = {f["id"]: f for f in tabla(base / "selector/inventario.csv")}
auditoria = [json.loads(l) for l in (base / "contratos/registros.jsonl").read_text().splitlines()]
contratos = {f["registro"]: f for f in auditoria}
pesos = json.loads((root / "codigo37/app/datos/contratos73.json").read_text())
assert len(original) == len(selector) == 1065 and len(contratos) == 1050
filas = []
for inventario in original:
    id_,registro = inventario["id"],inventario["registro"]
    elegido = selector[id_]
    assert elegido["registro"] == registro
    nuevo = {**inventario, **{k:v for k,v in elegido.items() if k not in inventario}}
    nuevo.update({"control_"+k:v for k,v in contratos[registro].items() if k not in ["entrada","salida","registro"]})
    nuevo.update({"observaciones":pesos[registro]["n"],"relacionesNumericas":len(pesos[registro]["relaciones"])})
    filas.append(nuevo)

with (base / "habilidades.csv").open("w",newline="",encoding="utf-8-sig") as f:
    salida = csv.DictWriter(f, fieldnames=list(filas[0]),lineterminator="\n")
    salida.writeheader()
    salida.writerows(filas)
print("Etiquetas",len(filas),"columnas",len(filas[0]),"registros",len(contratos))
