"""Une la nota de IA de la OIT (oit.json) con las tareas de robots de Anthropic (robot_exposure_tasks.csv) -> base.json.
Uso: prepara.py RUTA/robot_exposure_tasks.csv"""
import csv, json, sys
from pathlib import Path
from mapa_isco_soc import MAPA
csv.field_size_limit(10**9)
AQUI = Path(__file__).parent
SECTOR = {"oficina": "4132 4131 4311 4313 4110 4416 4120 4226 4222 2423 2421 1120 2411", "dinero": "3311 2413 3312 4211 2412 3321 2631 2120 3334",
 "ventas": "5244 4221 2431 3322 3332 2432 5221 5230 5223 1411 5211 5113", "tecnologia": "2513 2514 2522 2512 3512 2166",
 "cultura": "2643 2622 2641 2642 4413 2621 2633 2656 3431 2654 2655 2163 2652 2651 3432", "saber": "2112 2131 2111 3411 2611 2310 2330 2341 2342 2612 1111 2161 2636 2635",
 "salud": "2634 2262 2264 2265 2211 2212 2221 2261 2250 5141 5142 5164 5163 3422", "calle": "4412 9621 8322 8332 8331 3154 3153 5414 5411 5412 9611 4212",
 "manos": "7411 7126 7231 7112 7115 7212 7131 7512 7511 6111 6222 6113 5120 3434 5131 5132 9111"}
SEC = {c: s for s, cs in SECTOR.items() for c in cs.split()}
T = {}
for r in csv.DictReader(open(sys.argv[1])):
    T.setdefault(r["onetsoc_code"], []).append(r)
oit, out = json.loads((AQUI / "oit.json").read_text()), []
for c, soc in MAPA.items():
    o, t = oit[c], T[soc]
    f = [x for x in t if x["physical"] == "Yes" and x["exposure_tier"]]
    e = [round(sum(float(x["time_share"]) for x in f if x["exposure_tier"] == k), 4) for k in ("E0", "E1", "E2", "E3")]
    puede = sorted((x for x in f if x["exposure_tier"] != "E0"), key=lambda x: -float(x["time_share"]) * int(x["exposure_tier"][1]))
    nada = sorted((x for x in f if x["exposure_tier"] == "E0"), key=lambda x: -float(x["time_share"]))
    k = sorted(o["k"])
    out.append({"c": c, "soc": soc, "oit": o["t"], "eeuu": t[0]["occupation_title"], "sector": SEC[c], "a23": o["m23"], "a25": o["m25"], "e": e,
                "tarea_ia": k[-1][1].strip(" ;."), "tarea_robot": puede[0]["task_statement"] if puede and float(puede[0]["time_share"]) >= .03 else "",
                "nivel_robot": puede[0]["exposure_tier"] if puede and float(puede[0]["time_share"]) >= .03 else "",
                "tarea_queda": nada[0]["task_statement"] if nada and float(nada[0]["time_share"]) >= .05 else k[0][1].strip(" ;.")})
assert len(out) == 112 == len({x["c"] for x in out})
(AQUI / "base.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
