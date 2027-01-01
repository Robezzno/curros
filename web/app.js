"use strict";
(() => {
  const $ = id => document.getElementById(id), M = MODELO, UI = T.ui, LANG = T.lang, raiz = document.documentElement;
  const VIDEO = raiz.classList.contains("video"), QS = new URLSearchParams(location.search);
  const BASE_URL = new URL(".", $("app").src).href, CASA = BASE_URL + (LANG === "es" ? "" : LANG + "/");
  const pon = (s, d) => s.replace(/\{(\w+)\}/g, (m, k) => k in d ? d[k] : m);
  const LOC = LANG === "ar" ? "ar-u-nu-latn" : LANG, nf = (d, o) => new Intl.NumberFormat(LOC, { minimumFractionDigits: d, maximumFractionDigits: d, ...o });
  const pct0 = nf(0, { style: "percent" }), pct1 = nf(1, { style: "percent" }), pct2 = nf(2, { style: "percent" }), n2 = nf(2, { signDisplay: "exceptZero" }), n0 = nf(0, { signDisplay: "exceptZero" }), n3 = nf(3), i2 = nf(2);
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const guarda = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

  /* ---------- idioma: lo que pide el navegador; si no, zona horaria y región; nunca la IP ---------- */
  const NOMBRES = { es: "Español", en: "English", pt: "Português", fr: "Français", de: "Deutsch", it: "Italiano", ru: "Русский", zh: "中文", ja: "日本語", ar: "العربية" };
  const VER = { es: "Ver en español", en: "View in English", pt: "Ver em português", fr: "Voir en français", de: "Auf Deutsch ansehen", it: "Vedi in italiano", ru: "Смотреть по-русски", zh: "查看中文版", ja: "日本語で見る", ar: "العرض بالعربية" };
  const REGION = {
    es: "ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GQ", pt: "BR PT AO MZ CV GW ST", fr: "FR SN CI ML BF NE TG BJ GA CG CD CM MG HT MC",
    de: "DE AT LI", it: "IT SM VA", ru: "RU BY KZ KG", zh: "CN TW HK MO SG", ja: "JP", ar: "SA AE EG MA DZ TN LY SD IQ JO LB SY YE OM KW QA BH PS MR",
  };
  const ZONA = {
    es: /^(Europe\/Madrid|Atlantic\/Canary|Africa\/(Ceuta|Malabo)|America\/(Mexico_City|Monterrey|Tijuana|Cancun|Merida|Chihuahua|Hermosillo|Mazatlan|Bogota|Lima|Santiago|Caracas|Guayaquil|Montevideo|Asuncion|La_Paz|Havana|Santo_Domingo|Guatemala|Tegucigalpa|El_Salvador|Managua|Costa_Rica|Panama|Puerto_Rico|Buenos_Aires|Argentina\/.+))$/,
    pt: /^(Europe\/Lisbon|Atlantic\/(Azores|Madeira|Cape_Verde)|Africa\/(Luanda|Maputo|Bissau|Sao_Tome)|America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Maceio|Araguaina|Boa_Vista|Noronha))$/,
    fr: /^(Europe\/(Paris|Monaco)|Africa\/(Dakar|Abidjan|Bamako|Ouagadougou|Niamey|Lome|Porto-Novo|Libreville|Brazzaville|Kinshasa|Douala)|Indian\/(Reunion|Antananarivo)|America\/(Port-au-Prince|Martinique|Guadeloupe|Cayenne))$/,
    de: /^Europe\/(Berlin|Busingen|Vienna|Vaduz)$/, it: /^Europe\/(Rome|San_Marino|Vatican)$/, ja: /^(Asia\/Tokyo|Japan)$/,
    ru: /^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Saratov|Minsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Almaty|Qyzylorda|Bishkek|Kamchatka))$/,
    zh: /^Asia\/(Shanghai|Urumqi|Taipei|Hong_Kong|Macau|Singapore|Chongqing)$/,
    ar: /^(Asia\/(Riyadh|Dubai|Baghdad|Amman|Beirut|Damascus|Aden|Muscat|Kuwait|Qatar|Bahrain|Gaza|Hebron)|Africa\/(Cairo|Casablanca|Algiers|Tunis|Tripoli|Khartoum|Nouakchott))$/,
  };
  function suIdioma() {
    const ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const l of ls) { const c = l.toLowerCase().split("-")[0]; if (NOMBRES[c]) return c; }
    let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
    for (const c in ZONA) if (ZONA[c].test(z)) return c;
    const reg = (ls[0].match(/-([A-Z]{2})\b/) || [])[1];
    for (const c in REGION) if (reg && REGION[c].split(" ").includes(reg)) return c;
    return "en";
  }
  const ALT = window.ALTERNAS || {}, elegido = guarda.get("curros-idioma"), suyo = NOMBRES[elegido] ? elegido : suIdioma();
  const portada = !document.body.dataset.oficio;
  if (!VIDEO && portada && LANG === "es" && suyo !== "es" && ALT[suyo] && !QS.has("yo")) { location.replace(ALT[suyo] + location.search + location.hash); return; }
  const irA = l => (ALT[l] || "#") + location.search + (sel && sel.c !== document.body.dataset.oficio ? "#" + sel.c : "");
  for (const l in NOMBRES) if (l === LANG || ALT[l]) $("idioma").add(new Option(NOMBRES[l], l, l === LANG, l === LANG));
  $("idioma").onchange = e => { guarda.set("curros-idioma", e.target.value); location.href = irA(e.target.value); };
  if (!elegido && suyo !== LANG && ALT[suyo] && guarda.get("curros-aviso") !== LANG + suyo) {
    $("aviso").hidden = false; $("aviso").lang = suyo; $("aviso-ir").textContent = VER[suyo];
    $("aviso-ir").onclick = e => { e.preventDefault(); guarda.set("curros-idioma", suyo); location.href = irA(suyo); };
    $("aviso-no").onclick = () => { guarda.set("curros-aviso", LANG + suyo); $("aviso").hidden = true; };
  }
  document.querySelectorAll("[data-quien]").forEach(s => {
    const a = document.createElement("a"); a.href = "https://x.com/" + s.dataset.quien; a.textContent = "@" + s.dataset.quien; a.dir = "ltr";
    const [x, y] = s.textContent.split("{quien}"); s.replaceChildren(x, a, y || "");
  });

  /* ---------- tiempo: la barra da un quinto a los datos (2023-2026) y el resto al escenario ---------- */
  const DATO = 2026, TROZO = .2, DURA = { rapido: 11000, medio: 14000, lento: 18000 };
  const fin = r => capa === "ia" ? M.RITMOS[r].ia : M.fin(r);      // sin robots no pasa nada más cuando la IA llega a su techo
  const aAnio = (u, r) => u <= TROZO ? M.INICIO + u / TROZO * (DATO - M.INICIO) : DATO + (u - TROZO) / (1 - TROZO) * (fin(r) - DATO);
  const aU = (a, r) => a <= DATO ? Math.max(0, (a - M.INICIO) / (DATO - M.INICIO) * TROZO) : Math.min(1, TROZO + (a - DATO) / (fin(r) - DATO) * (1 - TROZO));
  const entero = a => Math.floor(a + 1e-6);

  /* ---------- oficios: cada uno es una barra fija que va del centro a la corteza; cada campo, una porción separada ---------- */
  const ORDEN = ["calle", "manos", "salud", "tecnologia", "oficina", "dinero", "ventas", "cultura", "saber"];
  const OF = BASE.map(o => ({ ...o, t: T.of[o.c] })), POR = Object.fromEntries(OF.map(o => [o.c, o]));
  const CAMPOS = ORDEN.map(s => ({ s, os: OF.filter(o => o.sector === s).sort((a, b) => M.alcance(b, 2035).ia - M.alcance(a, 2035).ia) }));
  const caja = $("oficios");
  for (const { os } of CAMPOS) for (const o of os) {
    const b = o.el = document.createElement("button"); b.type = "button"; b.className = "of"; b.textContent = o.t.n; b.dir = "auto"; b.onclick = e => { e.stopPropagation(); abre(o); }; caja.append(b);
  }

  /* ---------- el gráfico ---------- */
  let W = 0, H = 0, rx, ry, cx, cy, sel = null, encima = null, ritmo = "medio", capa = document.querySelector("[name=capa]:checked").value, u = 0, gran, fondo = null, tintas = {}, conNombres = false;
  const CELDAS = 20, HUECO = .34, NS = "http://www.w3.org/2000/svg";          // cada celda, un 5 % del trabajo
  const forma = a => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)) / rx, 2.3) + Math.pow(Math.abs(Math.sin(a)) / ry, 2.3), 1 / 2.3);
  const en = (a, f, mas = 0) => { const r = forma(a) * f + mas; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const aF = v => HUECO + (1 - HUECO) * v;
  const camino = (f, mas, a0, a1, n = 80) => { let d = ""; for (let i = 0; i <= n; i++) { const [x, y] = en(a0 + (a1 - a0) * i / n, f, mas); d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); } return d; };
  function reparte() {
    const sep = conNombres ? 1.7 : 2.2, boca = conNombres ? 3.4 : 5.5, todo = OF.length + sep * (CAMPOS.length - 1) + boca, N = 1440, G = [0], A0 = Math.PI / 2;
    for (let i = 1; i <= N; i++) G.push(G[i - 1] + forma(A0 + Math.PI * 2 * (i - .5) / N));
    const ang = q => { const g = q / todo * G[N]; let i = 1; while (i < N && G[i] < g) i++; return A0 + Math.PI * 2 * (i - 1 + (g - G[i - 1]) / (G[i] - G[i - 1])) / N; };
    let q = boca / 2;
    for (const c of CAMPOS) { c.a0 = ang(q); for (const o of c.os) { o.ang = ang(q + .5); o.de = ang(q + .14); o.a = ang(q + .86); const r0 = forma(o.de), r1 = forma(o.a); o.g = [Math.cos(o.de) * r0, Math.sin(o.de) * r0, Math.cos(o.a) * r1, Math.sin(o.a) * r1]; q++; } c.a1 = ang(q); q += sep; }
  }
  const PC = v => LANG === "ar" ? " \u2066" + pct0.format(v).replace(/[\u200e\u200f\u061c]/g, "") + "\u2069" : pct0.format(v);      // en árabe, el número aislado para que no se le escape el %
  function pinta() {
    conNombres = VIDEO || (W >= 620 && H >= 540); const FS = VIDEO ? 15 : H > 760 ? 12 : 11, fl = VIDEO ? 17 : conNombres ? 12 : 10;
    caja.classList.toggle("listo", conNombres); caja.style.setProperty("--fs", FS + "px"); caja.style.setProperty("--tope", (VIDEO ? 150 : 124) + "px");
    for (const o of OF) o.w = conNombres ? o.el.offsetWidth : 0;
    const largo = Math.max(...OF.map(o => o.w)), borde = (conNombres ? largo + 12 : 4) + fl * 1.9;
    cx = W / 2; cy = H / 2; ry = H / 2 - borde; rx = Math.min(W / 2 - borde, ry * 1.3);
    reparte();
    let s = ""; const b0 = CAMPOS[0].a0, b1 = CAMPOS.at(-1).a1;
    for (const p of [.5, .8]) { s += `<path class="anillo" d="${camino(aF(p), 0, b0, b1, 240)}"/>`; const [x, y] = en(Math.PI / 2, aF(p)); s += `<text class="nivel" x="${x}" y="${y}" font-size="${VIDEO ? 14 : 10}">${p * 100}%</text>`; }
    s += `<text class="gran" x="${cx}" y="${cy}" font-size="${Math.min(rx, ry) * HUECO * .78}"></text>`;
    CAMPOS.forEach((c, i) => {
      const aire = conNombres ? .1 : c.a1 - c.a0 < .5 ? .13 : .035, m = (c.a0 + c.a1) / 2, abajo = Math.sin(m) > .25, [x, y] = abajo ? [c.a1 + aire, c.a0 - aire] : [c.a0 - aire, c.a1 + aire], mas = (conNombres ? Math.max(...c.os.map(o => o.w)) * 1.05 + 15 : 7) + (abajo ? fl * .8 : 0);
      s += `<path id="s${i}" d="${camino(1, mas, x, y)}" fill="none"/><text class="sector" font-size="${fl}"><textPath href="#s${i}" startOffset="50%" text-anchor="middle"><tspan>${UI.sectores[c.s].replace(/&/g, "&amp;")}</tspan><tspan class="pc"${LANG === "ar" ? "" : ` dx="${fl * .7}"`}></tspan></textPath></text>`;
    });
    $("carne").innerHTML = s; gran = $("carne").querySelector(".gran");
    $("carne").querySelectorAll(".sector").forEach((t, i) => {
      const L = $("s" + i).getTotalLength() * .97, [n, p] = t.querySelectorAll("tspan"); CAMPOS[i].pc = p; p.textContent = PC(1); CAMPOS[i].t = ""; const cabe = () => L / t.getComputedTextLength();
      while (cabe() < (conNombres ? .9 : 1) && /[\s、・，和と]/.test(n.textContent.trim())) { const v = n.textContent; n.textContent = v.trim().replace(/[\s,،]+\S+$/, "").replace(/\s+\S{1,3}$/, "").replace(/[,،]$/, ""); if (n.textContent === v) break; }
      if (cabe() < 1) t.setAttribute("font-size", fl * cabe());
    });
    for (const o of OF) { const izq = Math.cos(o.ang) < 0, [x, y] = en(o.ang, 1, 7); o.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(o.ang + (izq ? Math.PI : 0)).toFixed(4)}rad) translate(${izq ? "-100%" : "0"},-50%)`; }
    const cv = $("trama"), dpr = Math.min(3, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; colores();
  }
  // Un trozo de la barra de un oficio, entre dos partes de su trabajo
  function trozo(c, o, v0, v1) {
    const f0 = aF(v0), f1 = aF(v1), [a, b, d, e] = o.g;
    c.moveTo(cx + a * f0, cy + b * f0); c.lineTo(cx + d * f0, cy + e * f0); c.lineTo(cx + d * f1, cy + e * f1); c.lineTo(cx + a * f1, cy + b * f1); c.closePath();
  }
  function barra(c, o, v0, v1) { for (let i = Math.floor(v0 * CELDAS + 1e-6); i < CELDAS && i / CELDAS < v1 - 1e-6; i++) { const a = Math.max(v0, i / CELDAS), b = Math.min(v1, (i + .78) / CELDAS); if (b > a) trozo(c, o, a, b); } }
  function colores() {
    const e = getComputedStyle(raiz), v = k => e.getPropertyValue(k).trim(); tintas = { ia: v("--f-ia"), ro: v("--f-ro"), ink: v("--tinta") };
    if (!W) return; fondo = document.createElement("canvas"); const cv = $("trama"); fondo.width = cv.width; fondo.height = cv.height;
    const c = fondo.getContext("2d"), k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = tintas.ink; c.globalAlpha = .1; c.beginPath(); for (const o of OF) barra(c, o, 0, 1); c.fill();
  }
  function trama(vs) {
    const cv = $("trama"), c = cv.getContext("2d"), k = cv.width / W, foco = sel || encima;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(fondo, 0, 0); c.setTransform(k, 0, 0, k, 0, 0);
    for (const [parte, color] of [["ia", tintas.ia], ["ro", tintas.ro]]) for (const suyo of foco ? [false, true] : [false]) {
      c.fillStyle = color; c.globalAlpha = foco && !suyo ? .32 : 1; c.beginPath();
      OF.forEach((o, i) => { if (foco && (o === foco) !== suyo) return; const v = vs[i]; if (parte === "ia") barra(c, o, 0, v.ia); else if (v.ro > 0) barra(c, o, v.ia, Math.min(1, v.ia + v.ro)); }); c.fill();
    }
    c.globalAlpha = 1;
  }

  const ancho = (raizEl, ia, ro) => { const [a, b] = raizEl.querySelectorAll(".barra i"); a.style.width = ia * 100 + "%"; b.style.width = ro * 100 + "%"; };
  const capas = v => ({ ia: capa === "robot" ? 0 : v.ia, ro: capa === "ia" ? 0 : v.robot });
  function cifras(el, p, { ia, ro }) {
    ancho(el, ia, ro); $(p + "-ia").textContent = pct1.format(ia); $(p + "-ro").textContent = pct1.format(ro); $(p + "-qu").textContent = pct1.format(Math.max(0, 1 - ia - ro));
  }
  // Las medias y los recuentos de un año: para la cinta, que compara con el año anterior
  function resumen(a) {
    let ia = 0, ro = 0, mi = 0, fi = 0; for (const o of OF) { const v = capas(M.alcance(o, a, ritmo)), t = v.ia + v.ro; ia += v.ia; ro += v.ro; mi += t >= .5 - 1e-9; fi += t >= .8 - 1e-9; }
    return { ia: ia / OF.length, ro: ro / OF.length, to: (ia + ro) / OF.length, mi, fi };
  }
  function cinta(anio) {
    const v = resumen(anio), w = anio >= M.INICIO + 1 ? resumen(anio - 1) : null;
    for (const k of ["ia", "ro", "to", "mi", "fi"]) {
      const cuenta = k === "mi" || k === "fi", d = w ? (v[k] - w[k]) * (cuenta ? 1 : 100) : 0, r = cuenta ? d : Math.round(d * 100) / 100;
      $("t-" + k).innerHTML = `<b>${cuenta ? v[k] + "/" + OF.length : pct2.format(v[k])}</b> <span>${w ? (cuenta ? n0 : n2).format(r) + (r > 0 ? " ▲" : r < 0 ? " ▼" : "") : "—"}</span>`;
    }
    return v;
  }
  function dibuja() {
    const anio = aAnio(u, ritmo), vs = OF.map(o => capas(M.alcance(o, anio, ritmo))); OF.forEach((o, i) => { o.v = Math.min(1, vs[i].ia + vs[i].ro); });
    for (const o of OF) { const k = o.v >= .8 - 1e-9 ? 2 : o.v >= .5 - 1e-9 ? 1 : 0; if (o.k !== k) { o.k = k; o.el.classList.toggle("medio", k === 1); o.el.classList.toggle("hecho", k === 2); } }
    for (const c of CAMPOS) { const t = PC(c.os.reduce((s, o) => s + o.v, 0) / c.os.length); if (t !== c.t) c.pc.textContent = c.t = t; }
    const e = entero(anio); $("anio").textContent = gran.textContent = e;
    const b = $("barra"); b.value = Math.round(u * 1000); b.setAttribute("aria-valuetext", e + ", " + (e <= DATO ? UI.dato : UI.escenario));
    raiz.classList.toggle("es-dato", e <= DATO); raiz.classList.toggle("es-esc", e > DATO);
    trama(vs); cifras($("media"), "m", cinta(anio)); if (sel) fichaAnio(anio);
    const f = sel || encima; if (f) f.el.dataset.p = pct1.format(f.v);
  }
  // Señalar o tocar cualquier parte de la barra vale por el oficio entero
  function cual(e) {
    const q = $("filete").getBoundingClientRect(), x = e.clientX - q.left - cx, y = e.clientY - q.top - cy, d = Math.hypot(x, y); let a = Math.atan2(y, x); if (a < Math.PI / 2) a += Math.PI * 2;
    if (d < forma(a) * HUECO * .8 || d > forma(a) + 14) return null; let m = null, mejor = .06; for (const o of OF) { const t = Math.abs(o.ang - a); if (t < mejor) { mejor = t; m = o; } } return m;
  }
  function senala(o) { if (o === encima) return; encima?.el.classList.remove("on"); encima = o; o?.el.classList.add("on"); $("filete").style.cursor = o ? "pointer" : ""; dibuja(); }
  $("filete").addEventListener("pointermove", e => { if (e.pointerType === "mouse") senala(OF.find(o => o.el === e.target) || cual(e)); });
  $("filete").addEventListener("pointerleave", () => senala(null)); $("filete").addEventListener("click", e => { const o = cual(e); if (o) abre(o); });

  /* ---------- reproducir ---------- */
  let va = false, t0 = 0;
  const DIB = { play: "M6 3.5v17l15-8.5z", pausa: "M5 3.5h5v17H5zM14 3.5h5v17h-5z", otra_vez: "M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3.5L18 5.500 12 .5z" };
  function boton() { const k = va ? "pausa" : u >= 1 ? "otra_vez" : "play"; $("play-d").setAttribute("d", DIB[k]); $("play").setAttribute("aria-label", UI[k]); }
  function paso(t) { if (!va) return; const d = Math.max(0, Math.min(60, t - t0)); t0 = t; u = Math.min(1, u + d / DURA[ritmo]); if (u >= 1) va = false; dibuja(); boton(); if (va) requestAnimationFrame(paso); }
  function anda() { if (u >= 1) u = 0; va = true; t0 = performance.now(); boton(); requestAnimationFrame(paso); }
  const para = () => { va = false; boton(); };
  $("play").onclick = () => va ? para() : anda();
  $("barra").oninput = e => { para(); u = e.target.value / 1000; dibuja(); boton(); };
  $("barra").onkeydown = e => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]; if (!d) return;
    e.preventDefault(); para(); u = aU(Math.max(M.INICIO, entero(aAnio(u, ritmo)) + d), ritmo); dibuja(); boton();
  };
  document.querySelectorAll("[name=ritmo]").forEach(i => i.onchange = () => { const a = aAnio(u, ritmo), ya = u >= 1; ritmo = i.value; u = ya ? 1 : aU(a, ritmo); $("fin").textContent = fin(ritmo); dibuja(); boton(); if (sel) ficha(); });
  document.querySelectorAll("[name=capa]").forEach(i => i.onchange = () => { const a = aAnio(u, ritmo), ya = u >= 1; capa = i.value; u = ya ? 1 : aU(a, ritmo); marcaCapa(); dibuja(); boton(); if (sel) ficha(); });

  function marcaCapa() { raiz.dataset.capa = capa; $("fin").textContent = fin(ritmo); document.querySelector(`[name=capa][value=${capa}]`).checked = true; }

  /* ---------- ficha ---------- */
  let voto = null, manda = null, vuelve = null;
  const minus = s => LANG === "de" ? s : s.toLocaleLowerCase(LANG);
  const total = (o, a) => M.alcance(o, a, ritmo).total;
  const llega = (o, parte, r = ritmo) => { for (let a = M.INICIO; a <= M.fin(r); a++) if (M.alcance(o, a, r)[capa] >= parte - 1e-9) return a; return null; };
  function serie(o) {
    const N = 120, X = i => 320 * i / N, Y = t => 82 - 80 * t, V = Array.from({ length: N + 1 }, (_, i) => capas(M.alcance(o, aAnio(i / N, ritmo), ritmo)));
    const sube = f => V.map((v, i) => X(i).toFixed(1) + " " + Y(f(v)).toFixed(1)).join("L"), baja = f => V.map((v, i) => X(N - i).toFixed(1) + " " + Y(f(V[N - i])).toFixed(1)).join("L");
    $("f-serie").innerHTML = `<path class="s-ia" d="M${sube(v => v.ia)}L320 82L0 82Z"/><path class="s-ro" d="M${sube(v => v.ia + v.ro)}L${baja(v => v.ia)}Z"/><path class="s-l" d="M0 ${Y(.5)}H320M0 ${Y(.8)}H320M${320 * TROZO} 2V82"/><path class="s-t" d="M${sube(v => v.ia + v.ro)}"/><path class="s-y" id="s-y"/>`;
  }
  function ficha() {
    const o = sel; $("f-nombre").textContent = o.t.n;
    for (const [id, parte, txt] of [["f-mitad", .5, UI.mitad], ["f-fin", .8, UI.achicharrado_en]]) {
      const m = llega(o, parte), a = llega(o, parte, "rapido"), b = llega(o, parte, "lento");
      $(id).textContent = m === null ? "" : m === M.INICIO && parte === .5 ? UI.ya : pon(txt, { anio: m }); $(id + "-r").textContent = m === null || a === b || a === null || b === null ? "" : pon(UI.rango, { a, b });
    }
    $("d-cod").textContent = `ISCO ${o.c} · SOC ${o.soc}`; $("d-oit").textContent = `${i2.format(o.a23)} → ${i2.format(o.a25)}`;
    $("d-rob").textContent = `${n3.format(o.e[1] + 2 * o.e[2] + 3 * o.e[3])} / 3`; $("d-fis").innerHTML = o.e.map((x, i) => `<span>E${i} <b>${pct1.format(x)}</b></span>`).join("");
    serie(o);
    $("f-t-ia").textContent = o.t.ia; $("f-t-qu").textContent = o.t.queda;
    const sitio = { E1: UI.robot_celda, E2: UI.robot_sitio, E3: UI.robot_calle }[o.nr]; $("f-t-ro").textContent = o.t.robot ? o.t.robot + (sitio ? ` (${sitio})` : "") : UI.robot_nada;
    $("f-manda").hidden = !manda || manda.c !== o.c; if (manda) $("f-manda").textContent = pon(UI.te_lo_manda, { anio: manda.a, nivel: UI.niveles[manda.n] });
    fichaAnio(aAnio(u, ritmo));
  }
  let ultimo = "";
  function fichaAnio(anio) {
    const v = M.alcance(sel, anio, ritmo), n = M.nivel(v[capa]), e = entero(anio); cifras($("ficha"), "f", capas(v)); $("s-y")?.setAttribute("d", `M${(320 * u).toFixed(1)} 0V84`);
    const k = [sel.c, n, e, voto, ritmo, capa].join(); if (k === ultimo) return; ultimo = k;
    const b = $("f-nivel"); b.textContent = UI.niveles[n]; b.className = "punto-n n" + n; $("f-anio").textContent = e;
    $("f-voto").textContent = pon(UI.tu_donde, { anio: e });
    [...$("f-votos").children].forEach((x, i) => x.setAttribute("aria-pressed", i === voto));
    const d = { oficio: sel.t.n, anio: e, nivel: minus(UI.niveles[M.nivel(total(sel, e))]), voto: voto === null ? "" : minus(UI.niveles[voto]) };
    const url = CASA + SLUGS[sel.c] + "/" + (voto === null ? "" : `?yo=${voto}&a=${e}`); $("f-copiar").dataset.url = url;
    $("f-x").href = "https://x.com/intent/post?text=" + encodeURIComponent(pon(voto === null ? UI.post : UI.post_voto, d)) + "&url=" + encodeURIComponent(url);
  }
  UI.niveles.forEach((n, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.className = "punto-n n" + i; b.onclick = () => { para(); voto = voto === i ? null : i; fichaAnio(aAnio(u, ritmo)); }; $("f-votos").append(b); });
  function abre(o, foco = true) {
    vuelve = document.activeElement; if (sel) sel.el.classList.remove("sel"); sel = o; voto = null; ultimo = "";
    o.el.classList.add("sel"); raiz.classList.add("con-sel"); $("ficha").hidden = false; $("ficha").scrollTop = 0;
    dibuja(); ficha();
    if (matchMedia("(max-width: 820px)").matches) $("filete").scrollIntoView({ block: "start", behavior: quieto ? "auto" : "smooth" });
    if (foco) $("f-nombre").focus({ preventScroll: true });
  }
  function cierra() { if (!sel) return; const o = sel; o.el.classList.remove("sel"); sel = null; raiz.classList.remove("con-sel"); $("ficha").hidden = true; dibuja(); (vuelve && vuelve.isConnected && vuelve !== document.body ? vuelve : o.el).focus({ preventScroll: true }); }
  $("f-cerrar").onclick = cierra; addEventListener("keydown", e => { if (e.key === "Escape" && $("opciones").hidden) cierra(); });
  $("f-copiar").onclick = async e => {
    const b = e.currentTarget, url = b.dataset.url;
    try { await navigator.clipboard.writeText(url); } catch { const t = document.createElement("textarea"); t.value = url; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); b.focus(); }
    b.textContent = UI.copiado; setTimeout(() => b.textContent = UI.copiar, 1600);
  };

  /* ---------- buscador ---------- */
  const llano = s => s.toLocaleLowerCase(LANG).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").trim();
  const indice = OF.map(o => ({ o, n: llano(o.t.n), a: (o.t.a || []).map(llano) })); let ops = [], act = 0;
  const bus = $("busca"), lis = $("opciones");
  function busca() {
    const q = llano(bus.value); if (!q) return tapa();
    const nota = x => x.n.startsWith(q) ? 0 : x.a.some(a => a.startsWith(q)) ? 1 : x.n.includes(q) ? 2 : x.a.some(a => a.includes(q)) ? 3 : 9;
    ops = indice.map(x => [nota(x), x.o]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].t.n.localeCompare(b[1].t.n, LANG)).slice(0, 7).map(x => x[1]); act = 0;
    lis.replaceChildren(...(ops.length ? ops.map((o, i) => { const l = document.createElement("li"); l.role = "option"; l.id = "op" + i; l.textContent = o.t.n; l.onpointerdown = e => { e.preventDefault(); elige(o); }; return l; }) : [Object.assign(document.createElement("li"), { className: "nada", role: "option", ariaDisabled: "true", textContent: UI.sin_resultado })]));
    lis.hidden = false; bus.setAttribute("aria-expanded", "true"); marca();
  }
  function marca() { [...lis.children].forEach((l, i) => { const s = ops.length && i === act; l.setAttribute("aria-selected", !!s); if (s) l.scrollIntoView({ block: "nearest" }); }); ops.length ? bus.setAttribute("aria-activedescendant", "op" + act) : bus.removeAttribute("aria-activedescendant"); }
  function tapa() { lis.hidden = true; ops = []; bus.setAttribute("aria-expanded", "false"); bus.removeAttribute("aria-activedescendant"); }
  function elige(o) { bus.value = ""; tapa(); bus.blur(); abre(o); }
  bus.oninput = busca; bus.onblur = tapa; bus.onfocus = busca;
  bus.onkeydown = e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!ops.length) return busca(); act = (act + (e.key === "ArrowDown" ? 1 : -1) + ops.length) % ops.length; marca(); }
    else if (e.key === "Enter" && ops.length) { e.preventDefault(); elige(ops[act]); } else if (e.key === "Escape" && !lis.hidden) { e.stopPropagation(); tapa(); }
  };

  /* ---------- tema: el del visitante mientras no elija ---------- */
  const oscuro = matchMedia("(prefers-color-scheme: dark)");
  function tema(t, repinta) { raiz.dataset.tema = t; $("tema").setAttribute("aria-pressed", t === "oscuro"); document.querySelector("[name=theme-color]").content = t === "oscuro" ? "#0c0d0f" : "#f4f4f0"; if (repinta) { colores(); dibuja(); } }
  tema(raiz.dataset.tema);
  $("tema").onclick = () => { const t = raiz.dataset.tema === "oscuro" ? "claro" : "oscuro"; guarda.set("curros-tema", t); tema(t, true); };
  oscuro.addEventListener("change", e => { if (!VIDEO && !guarda.get("curros-tema")) tema(e.matches ? "oscuro" : "claro", true); });

  /* ---------- tabla ---------- */
  const tabla = $("tabla");
  if (tabla) {
    const cu = (o, p, r) => M.cuando(o, p, r) ?? 9999, CLAVE = [o => o.t.n, o => o.c, o => o.soc, o => o.a23, o => o.a25, o => o.e[1] + 2 * o.e[2] + 3 * o.e[3], o => cu(o, .5, "medio"), o => cu(o, .8, "medio"), o => cu(o, .8, "lento")];
    [...tabla.tHead.rows[0].cells].forEach((th, i) => {
      if (!CLAVE[i]) return; const b = document.createElement("button"); b.type = "button"; b.append(...th.childNodes); th.append(b);
      b.onclick = () => {
        const baja = th.getAttribute("aria-sort") === "ascending"; [...th.parentNode.cells].forEach(x => x.removeAttribute("aria-sort")); th.setAttribute("aria-sort", baja ? "descending" : "ascending");
        const f = [...tabla.tBodies[0].rows].map(r => [r, CLAVE[i](POR[r.dataset.c])]);
        f.sort((a, b) => (typeof a[1] === "string" ? a[1].localeCompare(b[1], LANG) : a[1] - b[1]) * (baja ? -1 : 1)); tabla.tBodies[0].append(...f.map(x => x[0]));
      };
    });
  }

  /* ---------- arranque ---------- */
  function mide() { const f = $("filete"), w = f.clientWidth, h = f.clientHeight; if (!w || !h || (w === W && h === H)) return false; W = w; H = h; pinta(); dibuja(); return true; }
  window.__pon = (a, r = "medio", c = "total") => { para(); ritmo = r; capa = { juntos: "total", robots: "robot", solo_ia: "ia", solo_robots: "robot" }[c] || c; marcaCapa(); mide(); u = aU(a, ritmo); dibuja(); boton(); };
  function arranca() {
    const c = document.body.dataset.oficio || location.hash.slice(1), o = POR[c], yo = QS.get("yo"), a = +QS.get("a"); let solo = !o && !quieto && !VIDEO;
    if (o) capa = "total"; marcaCapa();                   // la tarjeta de cada oficio cuenta con los robots: su página también
    if (o && /^[0-5]$/.test(yo || "")) manda = { c, n: +yo, a: a >= M.INICIO && a <= M.fin("lento") ? Math.round(a) : 2035 };
    if (o) { const an = manda ? manda.a : 2035; if (an > fin(ritmo)) { ritmo = "lento"; document.querySelector("[name=ritmo][value=lento]").checked = true; $("fin").textContent = fin(ritmo); } u = aU(an, ritmo); }
    else if (quieto && !VIDEO) u = aU(2035, ritmo);
    mide(); boton(); if (o) abre(o, false);
    new ResizeObserver(mide).observe($("filete"));
    window.__listo = true;
    if (solo) { const ya = () => { if (document.hidden) return; document.removeEventListener("visibilitychange", ya); setTimeout(() => { if (!sel && u === 0 && !va) anda(); }, 900); }; document.hidden ? document.addEventListener("visibilitychange", ya) : ya(); }
  }
  Promise.all(["500 14px Schibsted", "400 11px Martian"].map(f => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready).then(arranca);
})();
