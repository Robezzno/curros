import json, re, subprocess, sys
from collections import Counter
from pathlib import Path
import pytest
R = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R))
import construye as k

BASE, OIT, UI = k.leer(R / "datos/base.json"), k.leer(R / "datos/oit.json"), k.leer(k.TEX / "ui.es.json")
LANGS = [l for l in k.IDIOMAS if (k.TEX / f"{l}.json").exists() and (k.TEX / f"ui.{l}.json").exists()]
PUB = R / "public"
huecos = lambda t: sorted(re.findall(r"\{\w+\}", t))


def nodo(expr):
    r = subprocess.run(["node", "-e", f"require({json.dumps(str(k.WEB / 'modelo.js'))});const B=require({json.dumps(str(R / 'datos/base.json'))}),M=MODELO;console.log(JSON.stringify({expr}))"], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def test_las_notas_son_las_de_la_oit():
    assert len(BASE) == 112 == len({b["c"] for b in BASE})
    for b in BASE:
        assert (b["a23"], b["a25"]) == (OIT[b["c"]]["m23"], OIT[b["c"]]["m25"])       # la publicada, sin decimales inventados
        assert -1e-9 <= sum(b["e"]) <= 1.002


def test_el_modelo_nunca_baja_ni_se_pasa():
    for r in ("rapido", "medio", "lento"):
        s = nodo(f"B.map(o=>Array.from({{length:82}},(_,i)=>M.alcance(o,2025+i,'{r}')))")
        for v in s:
            t = [x["total"] for x in v]
            assert all(b >= a - 1e-9 for a, b in zip(t, t[1:])) and 0 <= t[0] and t[-1] == pytest.approx(1, abs=.003)


def test_2026_es_el_indice_de_robots():
    for b, v in zip(BASE, nodo("B.map(o=>M.alcance(o,2026).robot)")):
        assert v == pytest.approx(b["e"][1] / 3 + b["e"][2] * 2 / 3 + b["e"][3], abs=1e-6)
    assert all(x == 0 for x in nodo("B.map(o=>M.alcance(o,2024.5).robot)"))


def test_rapido_llega_antes_que_medio_y_medio_antes_que_lento():
    for a, b, c in nodo("B.map(o=>['rapido','medio','lento'].map(r=>M.cuando(o,.8,r)))"):
        assert a <= b <= c


def test_estan_los_diez_idiomas():
    assert LANGS == k.IDIOMAS


@pytest.mark.parametrize("l", LANGS)
def test_textos(l):
    t, u = k.textos_de(l), k.leer(k.TEX / f"ui.{l}.json")
    assert set(t) == {b["c"] for b in BASE}
    cjk = l in ("zh", "ja")
    for b in BASE:
        x = t[b["c"]]
        assert set(x) == {"n", "a", "ia", "robot", "queda"}, (l, b["c"])
        assert 0 < len(x["n"]) <= (10 if cjk else 24), (l, x["n"])
        assert x["ia"] and x["queda"] and bool(x["robot"]) == bool(b["tarea_robot"]), (l, b["c"])
        assert all(len(x[c]) <= (32 if cjk else 70) for c in ("ia", "robot", "queda")), (l, b["c"])
    assert not [n for n, v in Counter(x["n"] for x in t.values()).items() if v > 1]
    assert set(u) == set(UI) and len(u["niveles"]) == 6 and set(u["sectores"]) == set(UI["sectores"])
    for c, v in UI.items():
        if isinstance(v, str):
            assert u[c] and huecos(u[c]) == huecos(v), (l, c)
    if l in k.SIN_LATINO:
        rango = {"ru": r"[а-яё]", "zh": r"[\u4e00-\u9fff]", "ja": r"[\u3040-\u30ff\u4e00-\u9fff]", "ar": r"[\u0600-\u06ff]"}[l]
        assert all(re.search(rango, x[c].lower()) for x in t.values() for c in ("ia", "queda")), l


def test_direcciones_unicas():
    sl = k.slugs({l: k.textos_de(l) for l in LANGS})
    for l, d in sl.items():
        assert len(set(d.values())) == 112 and all(re.fullmatch(r"[a-z0-9-]+", s) and s not in k.IDIOMAS for s in d.values()), l


@pytest.mark.skipif(not (PUB / "index.html").exists(), reason="sin construir")
def test_lo_construido():
    pags = list(PUB.rglob("index.html"))
    assert len(pags) == 113 * len(LANGS)
    for p in pags:
        h = p.read_text()
        assert not re.search(r"__[A-Z]+__|\{\{|<!--(META|LISTA)", h), p
        for ref in re.findall(r'(?:src|href)="(?!https?:|#|mailto:)([^"]+)"', h):
            d = (p.parent / ref.split("?")[0].split("#")[0]) if not ref.startswith("/") else PUB / ref[len(k.RUTA):]
            assert d.exists(), (p, ref)
        assert not re.search(r'(?:<script|<img|<link rel="(?:stylesheet|preload|icon)")[^>]+(?:src|href)="https?:', h), p
    img = re.search(r'twitter:image" content="https://robezzno.github.io/curros/([^"]+)', (PUB / "index.html").read_text())[1]
    assert not (PUB / "t").exists() or (PUB / img).exists()
