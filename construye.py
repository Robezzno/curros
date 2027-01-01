#!/usr/bin/env python3
"""Monta public/: una página por oficio e idioma, los datos y el sitemap. Con --tarjetas, además las imágenes para X.
  construye.py [--tarjetas] [--solo es,en] [--salida public]
Repetible: borra y rehace solo lo suyo; las tarjetas que no han cambiado no se vuelven a pintar (public/../.tarjetas.json)."""
import argparse, csv, hashlib, html, io, json, re, shutil, subprocess, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).resolve().parent
WEB, TEX = AQUI / "web", AQUI / "datos/textos"
IDIOMAS = ["es", "en", "pt", "fr", "de", "it", "ru", "zh", "ja", "ar"]
SIN_LATINO = {"ru", "zh", "ja", "ar"}          # sus direcciones usan el nombre en inglés
SITIO, RUTA = "https://robezzno.github.io", "/curros/"
LOCALES = dict(es="es_ES", en="en_US", pt="pt_BR", fr="fr_FR", de="de_DE", it="it_IT", ru="ru_RU", zh="zh_CN", ja="ja_JP", ar="ar_AR")
leer = lambda p: json.loads(Path(p).read_text())
BASE = {b["c"]: b for b in leer(AQUI / "datos/base.json")}
VERSION = hashlib.sha1(b"".join(f.read_bytes() for f in sorted([*WEB.glob("*.*"), *TEX.glob("*.json"), AQUI / "datos/base.json"]))).hexdigest()[:8]
indice = lambda b: b["e"][1] + 2 * b["e"][2] + 3 * b["e"][3]          # la escala de 0 a 3 de Anthropic
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def textos_de(l):
    """Los textos de un idioma con los arreglos de ajustes.json puestos encima."""
    t = leer(TEX / f"{l}.json")
    for c, x in leer(TEX / "ajustes.json").get(l, {}).items():
        t[c].update(x)
    return t


def slug(t):
    t = t.lower().replace("ß", "ss").replace("ä", "ae").replace("ö", "oe").replace("ü", "ue") if re.search("[äöüß]", t.lower()) else t.lower()
    return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()).strip("-")


def slugs(textos):
    out = {}
    for l, t in textos.items():
        de = textos["en"] if l in SIN_LATINO and "en" in textos else t
        vistos, out[l] = set(IDIOMAS) | {"t", "fonts"}, {}
        for c, x in de.items():
            s = slug(x["n"]) or c
            out[l][c] = s if s not in vistos else f"{s}-{c}"
            vistos.add(out[l][c])
    return out


def modelo():
    """Los números salen siempre de web/modelo.js, el mismo que usa la página."""
    r = subprocess.run(["node", "-e", """require(process.argv[1]);const b=require(process.argv[2]),M=MODELO,o={};
for(const x of b){o[x.c]={mitad:M.cuando(x,.5,M.RITMO),fin:M.cuando(x,.8,M.RITMO),de:M.cuando(x,.8,'rapido'),a:M.cuando(x,.8,'lento'),serie:[]};for(let a=2023;a<=M.fin(M.RITMO);a++){const v=M.alcance(x,a,M.RITMO);o[x.c].serie.push([v.ia,v.robot,M.nivel(v.total)])}}
console.log(JSON.stringify(o))""", str(WEB / "modelo.js"), str(AQUI / "datos/base.json")], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def direccion(l, s=""):
    return RUTA + ("" if l == "es" else l + "/") + (s + "/" if s else "")


def pagina(plantilla, l, c, textos, uis, sl, num, orden):
    u, t = uis[l], textos[l]
    s = sl[l][c] if c else ""
    raiz = "../" * ((l != "es") + bool(c)) or "./"
    titulo = f"{t[c]['n']}: {u['achicharrado_en'].format(anio=num[c]['fin'])}" if c else u["titulo"]
    alternas = {k: direccion(k, sl[k][c] if c else "") for k in textos}
    e = lambda x: html.escape(x, quote=True)
    yo = SITIO + direccion(l, s)
    img = f"{SITIO}{RUTA}t/{l}/{s or 'portada'}.png"
    meta = [f"<title>{e(titulo)}</title>", f'<meta name="description" content="{e(u["descripcion"])}">', f'<link rel="canonical" href="{yo}">']
    meta += [f'<link rel="alternate" hreflang="{k}" href="{SITIO}{v}">' for k, v in alternas.items()]
    meta += [f'<meta property="og:{k}" content="{e(v)}">' for k, v in dict(type="website", title=titulo, description=u["descripcion"], url=yo, image=img, locale=LOCALES[l]).items()]
    meta += ['<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', f'<meta property="og:image:alt" content="{e(titulo)}">',
             '<meta name="twitter:card" content="summary_large_image">', '<meta name="twitter:creator" content="@Vidalogiaa">', f'<meta name="twitter:title" content="{e(titulo)}">',
             f'<meta name="twitter:description" content="{e(u["descripcion"])}">', f'<meta name="twitter:image" content="{img}">', f"<script>window.ALTERNAS={js(alternas)}</script>"]
    dec = lambda v, n=3: f"{v:.{n}f}".replace(".", "." if l in ("en", "zh", "ja", "ar") else ",")
    cab = ["", "ISCO-08", "SOC", f"{u['nota_oit']} 2023", f"{u['nota_oit']} 2025", u["indice_robots"], "50 %", "80 %", u["rapido"] + "–" + u["lento"]]
    lista = '<table id="tabla"><thead><tr>' + "".join(f'<th scope="col">{e(x)}</th>' for x in cab) + "</tr></thead><tbody>" + "".join(
        f'<tr data-c="{k}"><th scope="row"><a href="{raiz}{"" if l == "es" else l + "/"}{sl[l][k]}/">{e(t[k]["n"])}</a></th><td>{k}</td><td>{b["soc"][:7]}</td><td>{dec(b["a23"], 2)}</td><td>{dec(b["a25"], 2)}</td>'
        f'<td>{dec(indice(b))}</td><td>{num[k]["mitad"]}</td><td><b>{num[k]["fin"]}</b></td><td>{num[k]["de"]}–{num[k]["a"]}</td></tr>' for k in orden for b in [BASE[k]]) + "</tbody></table>"
    # versión en cada recurso: nadie mezcla la página nueva con el programa viejo que guardó su navegador
    plantilla = re.sub(r'((?:href|src)="__RAIZ__[\w.]+\.(?:css|js))"', rf'\1?v={VERSION}"', plantilla)
    x = plantilla.replace("<!--META-->", "\n".join(meta)).replace("<!--LISTA-->", lista)
    for a, b in {"__LANG__": l, "__DIR__": "rtl" if l == "ar" else "ltr", "__RAIZ__": raiz, "__OFICIO__": c or ""}.items():
        x = x.replace(a, b)

    def hueco(m):
        v = u
        for k in m[1].split("."):
            v = v[int(k)] if isinstance(v, list) else v[k]
        return e(v)
    return re.sub(r"\{\{([\w.]+)\}\}", hueco, x)


TARJETA = """<!doctype html><html lang="%(l)s" dir="%(dir)s"><meta charset="utf-8"><style>
@font-face{font-family:S;src:url(%(f1)s);font-weight:400 900}@font-face{font-family:M;src:url(%(f2)s);font-weight:100 800;font-stretch:75%% 112.5%%}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0c0d0f;color:#f0f0ec;font-family:S,%(noto)s,sans-serif;position:relative;overflow:hidden}
.m{font-family:M,%(noto)s,monospace;font-size:22px;font-weight:400}
#q{position:absolute;inset:44px 56px auto;color:#7fa8ff}#k{position:absolute;inset-inline-end:56px;top:44px;display:flex;gap:28px}#k i{display:inline-block;width:20px;height:20px;margin-inline-end:10px;vertical-align:-3px}
h1{position:absolute;inset-inline:56px;top:86px;font-size:%(px)dpx;line-height:1.1;font-weight:600;letter-spacing:%(tr)s;white-space:nowrap}
#f{position:absolute;inset-inline:56px;top:214px;font-size:42px;font-weight:500;letter-spacing:%(tr2)s}#r{position:absolute;inset-inline:56px;top:280px;color:#8f9095}
svg{position:absolute;left:0;top:320px}#l{position:absolute;inset:auto 0 0;height:50px;direction:ltr;line-height:50px;border-top:1px solid #f0f0ec42;background:#0c0d0f}#l span{position:absolute;white-space:nowrap}</style>
<div id="q" class="m">%(q)s</div><div id="k" class="m"><span><i style="background:%(cia)s"></i>%(ia)s</span>%(kro)s</div>
<h1>%(n)s</h1><div id="f">%(f)s</div><div id="r" class="m">%(r)s</div>%(svg)s<div id="l" class="m">%(eje)s</div></html>"""
CIA, CRO = "#2f6bf0", "#e5484d"


def grafico(serie):
    """IA y robots apilados en trama de puntos, año a año. El tamaño del punto no cambia el dato: cada columna sube hasta su porcentaje."""
    paso, h = 12, 260
    cols, filas = 1200 // paso, h // paso
    o = []
    for x in range(cols):
        v = (x + .5) / cols * (len(serie) - 1)
        i, r = int(v), v % 1
        a, b = serie[i], serie[min(i + 1, len(serie) - 1)]
        ia, ro = (a[j] * (1 - r) + b[j] * r for j in (0, 1))
        for y in range(filas):
            p = (y + .5) / filas
            color, t = (CIA, 9) if p < ia else (CRO, 9) if p < ia + ro else ("#f0f0ec", 2)
            o.append(f'<rect x="{x * paso + (paso - t) / 2:g}" y="{h - y * paso - (paso + t) / 2:g}" width="{t}" height="{t}" fill="{color}"{'' if t == 9 else ' opacity=".35"'}/>')
    return f'<svg width="1200" height="{h}">' + "".join(o) + "</svg>"


def tarjeta(l, c, textos, uis, num):
    u = uis[l]
    if c:
        n, f, s = textos[l][c]["n"], u["achicharrado_en"].format(anio=num[c]["fin"]), num[c]["serie"]
        r = f"{u['rango'].format(a=num[c]['de'], b=num[c]['a'])} · ISCO {c}"
    else:
        n, f, r = u["titulo"], u["media"], "robezzno.github.io/curros"
        s = [[sum(num[k]["serie"][i][j] for k in num) / len(num) if j == 0 else 0 for j in (0, 1)] for i in range(82)]      # la portada entra solo con la IA
        s = [[a, b, sum(a + b >= k for k in (.15, .3, .45, .6, .8))] for a, b in s]
    eje = '<span style="left:14px">2023</span><span style="right:14px">2104</span>' + "".join(
        f'<span style="left:{(y - 2023) * 1200 / 81:.0f}px;transform:translateX(-50%)">{x}</span>' for y, x in ((2050, 2050), (2075, 2075))) + f'<span style="left:96px;color:#8f9095">2027+ <bdi>{html.escape(u["escenario"])}</bdi></span>'
    ancho = sum(1.9 if ord(ch) > 0x2E80 else 1 for ch in n)
    return TARJETA % dict(l=l, dir="rtl" if l == "ar" else "ltr", f1=(WEB / "fonts/schibsted.woff2").as_uri(), f2=(WEB / "fonts/martian.woff2").as_uri(), r=html.escape(r), noto={"zh": "'Noto Sans CJK SC'", "ja": "'Noto Sans CJK JP'", "ar": "'Noto Sans Arabic'"}.get(l, "'Noto Sans'"),
                          px=min(112, int(1060 / (ancho * .55))), tr="0" if l in ("ar", "zh", "ja") else "-.04em", tr2="0" if l in ("ar", "zh", "ja") else "-.02em", q="// " + html.escape(u["titulo"] if c else "2023–2104"),
                          cia=CIA, ia=html.escape(u["ia"]), kro=f'<span><i style="background:{CRO}"></i>{html.escape(u["robots"])}</span>' if c else "", n=html.escape(n), f=html.escape(f), svg=grafico(s), eje=eje)


def navegador():
    """El Chromium de Playwright más nuevo que haya en el equipo, aunque no sea el que pide esta versión."""
    c = sorted(Path.home().glob(".cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell"), key=lambda p: p.parts[-3])
    return str(c[-1]) if c else None


def pinta(trabajos):
    """trabajos: [(destino, html)]. Un navegador por hilo."""
    from PIL import Image
    from playwright.sync_api import sync_playwright
    tmp = AQUI / ".tmp"
    tmp.mkdir(exist_ok=True)

    def hilo(args):
        k, lote = args
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=navegador())
            pg = b.new_page(viewport={"width": 1200, "height": 630})
            f = tmp / f"{k}.html"
            for destino, h in lote:
                f.write_text(h)
                pg.goto(f.as_uri())
                pg.evaluate("document.fonts.ready")
                # si el nombre no cabe, se encoge: nunca se corta
                pg.evaluate("()=>{for(const q of ['h1','#f','#r']){const e=document.querySelector(q);let s=parseFloat(getComputedStyle(e).fontSize);e.style.whiteSpace='nowrap';while(e.scrollWidth>e.clientWidth&&s>24){s-=2;e.style.fontSize=s+'px'}}}")
                destino.parent.mkdir(parents=True, exist_ok=True)
                Image.open(io.BytesIO(pg.screenshot())).convert("RGB").quantize(160, dither=0).save(destino, optimize=True)
            b.close()
    n = 4
    with ThreadPoolExecutor(n) as ex:
        list(ex.map(hilo, [(k, trabajos[k::n]) for k in range(n)]))
    shutil.rmtree(tmp)


def tarjetas(sal, langs, textos, uis, sl, num):
    reg = AQUI / ".tarjetas.json"
    antes, ahora, falta = leer(reg) if reg.exists() else {}, {}, []
    for l in langs:
        for c in [None, *num]:
            d = sal / "t" / l / f"{sl[l][c] if c else 'portada'}.png"
            h = tarjeta(l, c, textos, uis, num)
            k = str(d.relative_to(sal))
            ahora[k] = hashlib.sha256(h.encode()).hexdigest()[:16]
            if antes.get(k) != ahora[k] or not d.exists():
                falta.append((d, h))
    pinta(falta)
    for f in (sal / "t").rglob("*.png"):
        if str(f.relative_to(sal)) not in ahora and f.parent.name in langs:
            f.unlink()
    reg.write_text(json.dumps({**antes, **ahora}))
    print(len(falta), "tarjetas pintadas")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tarjetas", action="store_true")
    ap.add_argument("--solo", default=",".join(IDIOMAS))
    ap.add_argument("--salida", default=str(AQUI / "public"))
    a = ap.parse_args()
    sal = Path(a.salida)
    langs = [l for l in IDIOMAS if l in a.solo.split(",")]
    base, num = leer(AQUI / "datos/base.json"), modelo()
    textos, uis = {l: textos_de(l) for l in langs}, {l: leer(TEX / f"ui.{l}.json") for l in langs}
    sl = slugs(textos)
    orden = sorted((b["c"] for b in base), key=lambda c: (num[c]["fin"], num[c]["mitad"], -sum(num[c]["serie"][0][:2])))
    sal.mkdir(exist_ok=True)
    for x in sal.iterdir():                       # todo public/ es generado, menos las tarjetas, que se reaprovechan
        if x.name != "t":
            shutil.rmtree(x) if x.is_dir() else x.unlink()
    for f in ("estilo.css", "modelo.js", "app.js"):
        shutil.copy2(WEB / f, sal / f)
    shutil.copytree(WEB / "fonts", sal / "fonts")
    (sal / ".nojekyll").touch()
    (sal / "datos.js").write_text("window.BASE=" + js([{"c": b["c"], "soc": b["soc"][:7], "sector": b["sector"], "a23": b["a23"], "a25": b["a25"], "e": b["e"], "nr": b["nivel_robot"]} for b in base]) + ";")
    plantilla, urls = (WEB / "index.html").read_text(), []
    for l in langs:
        (sal / f"textos.{l}.js").write_text(f"window.T={js({'ui': uis[l], 'of': textos[l], 'lang': l})};window.SLUGS={js(sl[l])};")
        for c in [None, *orden]:
            d = sal / direccion(l, sl[l][c] if c else "")[len(RUTA):]
            d.mkdir(parents=True, exist_ok=True)
            (d / "index.html").write_text(pagina(plantilla, l, c, textos, uis, sl, num, orden))
            urls.append(SITIO + direccion(l, sl[l][c] if c else ""))
    (sal / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{u}</loc></url>" for u in urls) + "</urlset>")
    with (sal / "datos.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow("isco08 soc ilo_title us_title ilo_score_2023 ilo_score_2025 share_E0 share_E1 share_E2 share_E3 robot_index_0_3 year_50pct year_80pct year_80pct_fast year_80pct_slow".split())
        for c in orden:
            b, n = BASE[c], num[c]
            w.writerow([c, b["soc"], b["oit"], b["eeuu"], b["a23"], b["a25"], *b["e"], round(indice(b), 4), n["mitad"], n["fin"], n["de"], n["a"]])
    print(len(urls), "páginas")
    if a.tarjetas:
        tarjetas(sal, langs, textos, uis, sl, num)


if __name__ == "__main__":
    main()
