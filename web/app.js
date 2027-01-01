"use strict";
(() => {
  const $ = id => document.getElementById(id), M = MODELO, UI = T.ui, LANG = T.lang, raiz = document.documentElement;
  const VIDEO = raiz.classList.contains("video"), QS = new URLSearchParams(location.search);
  const BASE_URL = new URL(".", $("app").src).href, CASA = BASE_URL + (LANG === "es" ? "" : LANG + "/");
  const pon = (s, d) => s.replace(/\{(\w+)\}/g, (m, k) => k in d ? d[k] : m);
  const LOC = LANG === "ar" ? "ar-u-nu-latn" : LANG, nf = (d, o) => new Intl.NumberFormat(LOC, { minimumFractionDigits: d, maximumFractionDigits: d, ...o });
  const pct1 = nf(1, { style: "percent" }), pct2 = nf(2, { style: "percent" }), n2 = nf(2, { signDisplay: "exceptZero" }), n0 = nf(0, { signDisplay: "exceptZero" }), n3 = nf(3), i2 = nf(2);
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
  const aAnio = (u, r) => u <= TROZO ? M.INICIO + u / TROZO * (DATO - M.INICIO) : DATO + (u - TROZO) / (1 - TROZO) * (M.fin(r) - DATO);
  const aU = (a, r) => a <= DATO ? Math.max(0, (a - M.INICIO) / (DATO - M.INICIO) * TROZO) : Math.min(1, TROZO + (a - DATO) / (M.fin(r) - DATO) * (1 - TROZO));
  const entero = a => Math.floor(a + 1e-6);

  /* ---------- oficios: ángulo fijo por sector ---------- */
  const ORDEN = ["calle", "manos", "salud", "tecnologia", "oficina", "dinero", "ventas", "cultura", "saber"];
  const ETIQUETAS = "2513 7126 2643 8322 2611 2221 7112 2341 4132 5131 2642 5141 8332 2166 5230 7411 2411 2212 4120 5411 2634 4222 3431 2655 7231 9621 5120 2514 4211 5412 2310 1111 5244 2652 9111 2161 3334 2262 4221 6111 2250 2431 4412 1120".split(" ");
  const OF = BASE.map(o => ({ ...o, t: T.of[o.c] })), POR = Object.fromEntries(OF.map(o => [o.c, o]));
  const FILA = [];                         // orden fijo alrededor del filete, con los que llevan etiqueta repartidos entre los que no
  for (const s of ORDEN) {
    const os = OF.filter(o => o.sector === s), con = os.filter(o => ETIQUETAS.includes(o.c)), sin = os.filter(o => !ETIQUETAS.includes(o.c));
    con.sort((a, b) => ETIQUETAS.indexOf(a.c) - ETIQUETAS.indexOf(b.c));
    while (con.length || sin.length) { const r = con.length / (con.length + sin.length); FILA.push((r >= .5 || !sin.length) && con.length ? con.shift() : sin.shift()); }
  }
  let SECTORES = [];
  // Una pastilla es ancha y baja: arriba y abajo caben menos que a los lados. Cada una recibe el ángulo que necesita.
  function reparte() {
    const hueco = Math.min(.4, (VIDEO ? 130 : W < 560 ? 62 : 105) / ry), A0 = Math.PI / 2 + hueco, A1 = Math.PI * 2.5 - hueco, N = 900, G = [0];
    const pw = FS * 7.5, ph = FS * 2.2;
    for (let i = 1; i <= N; i++) { const a = A0 + (A1 - A0) * (i - .5) / N; G.push(G[i - 1] + forma(a) * (A1 - A0) / N / (pw * Math.abs(Math.sin(a)) + ph * Math.abs(Math.cos(a)))); }
    const pide = o => o.pil ? 1 : .5, sep = .6, todo = FILA.reduce((s, o) => s + pide(o), 0) + sep * ORDEN.length;
    const ang = q => { const g = q / todo * G[N]; let i = 1; while (i < N && G[i] < g) i++; return A0 + (A1 - A0) * (i - 1 + (g - G[i - 1]) / (G[i] - G[i - 1])) / N; };
    let q = 0; SECTORES = ORDEN.map(s => { const a0 = ang(q); q += sep / 2; for (const o of FILA) if (o.sector === s) { o.ang = ang(q + pide(o) / 2); q += pide(o); } q += sep / 2; return { s, a0, a1: ang(q) }; });
  }
  const caja = $("oficios");
  for (const o of OF) {
    const b = o.el = document.createElement("button"); b.type = "button"; b.className = "of pto"; b.setAttribute("aria-label", o.t.n);
    const s = document.createElement("span"); s.textContent = o.t.n; s.dir = "auto"; b.append(s); b.onclick = () => abre(o); caja.append(b);
  }

  /* ---------- el filete ---------- */
  let W = 0, H = 0, rx, ry, cx, cy, tinta, acento, rojo, celdas = null, sel = null, ritmo = "medio", capa = "total", u = 0, trazas = {}, GRASA, FS, gran, obst = [];
  const CORTE_R = [0, .29, .44, .58, .71, .855, 1], CORTE_T = [0, ...M.CORTES, 1.0001];
  const radio = t => { let i = 0; while (i < 5 && t >= CORTE_T[i + 1]) i++; return CORTE_R[i] + (CORTE_R[i + 1] - CORTE_R[i]) * (t - CORTE_T[i]) / (CORTE_T[i + 1] - CORTE_T[i]); };
  function forma(a, fase = 0) {           // superelipse con el borde a mano
    const n = 2.7, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    return 1 / Math.pow(Math.pow(c / rx, n) + Math.pow(s / ry, n), 1 / n) * (.968 + .018 * Math.sin(2 * a + 1 + fase) + .012 * Math.sin(3 * a + 2 - fase) + .006 * Math.sin(7 * a + fase * 3));
  }
  const camino = (f, fase, mas = 0, a0 = 0, a1 = Math.PI * 2, n = 160) => {
    let d = ""; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = forma(a, fase) * f + mas; d += (i ? "L" : "M") + (cx + Math.cos(a) * r).toFixed(1) + " " + (cy + Math.sin(a) * r).toFixed(1); } return d;
  };
  function pinta() {
    const f = $("filete"), chico = W < 560; GRASA = VIDEO ? 42 : chico ? 21 : 30; FS = VIDEO ? 21 : chico ? 12.5 : W > 900 ? 14 : 13;
    cx = W / 2; cy = H / 2; rx = W / 2 - GRASA + 2; ry = H / 2 - GRASA + 2;
    const cuantas = VIDEO ? 32 : chico ? 14 : W > 900 ? 36 : W > 700 ? 32 : 24, con = new Set(ETIQUETAS.slice(0, cuantas)); if (sel) con.add(sel.c);
    for (const o of OF) o.pil = con.has(o.c);
    reparte();
    const fl = VIDEO ? 18 : chico ? 9.5 : 11; let s = "";
    for (let i = 5; i >= 0; i--) s += `<path class="anillo" d="${camino(CORTE_R[i + 1], i === 5 ? 0 : i * .7, i === 5 ? 5 : 0)}Z"/>`;
    s += `<text class="gran" x="${cx}" y="${cy}" font-size="${Math.min(rx * .46, ry * .5)}"></text>`;
    obst = [];
    SECTORES.forEach(({ s: k, a0, a1 }, i) => {
      const m = (a0 + a1) / 2, abajo = Math.sin(m) > .25, [x, y] = abajo ? [a1, a0] : [a0, a1], d = (abajo ? .68 : .32) * GRASA;
      s += `<path id="s${i}" d="${camino(1, 0, d, x, y, 60)}" fill="none"/><text class="sector" font-size="${fl}"><textPath href="#s${i}" startOffset="50%" text-anchor="middle">${UI.sectores[k].replace(/&/g, "&amp;")}</textPath></text>`;
      const r = forma(a0) + 5; s += `<path class="corte" d="M${cx + Math.cos(a0) * (r + 3)} ${cy + Math.sin(a0) * (r + 3)}L${cx + Math.cos(a0) * (r + GRASA - 3)} ${cy + Math.sin(a0) * (r + GRASA - 3)}"/>`;
    });
    UI.niveles.forEach((n, i) => {
      const r = forma(Math.PI / 2, 0), y = cy + r * (i ? (CORTE_R[i] + CORTE_R[i + 1]) / 2 : .215), fs = VIDEO ? 18 : chico ? 9.5 : 11;
      s += `<text class="nivel" x="${cx}" y="${y}" font-size="${fs}">${n}</text>`;
      obst.push({ x: cx, y, w: n.length * fs * (/[\u3000-\u9fff]/.test(n) ? 1.05 : .74) + 12, h: fs * 1.8 });
    });
    $("carne").innerHTML = s; gran = $("carne").querySelector(".gran");
    $("carne").querySelectorAll(".sector").forEach((t, i) => { const L = $("s" + i).getTotalLength() * .92, tp = t.querySelector("textPath") || t, cabe = () => L / t.getComputedTextLength();
      while (cabe() < .85 && / /.test(tp.textContent.trim())) tp.textContent = tp.textContent.trim().replace(/[\s,،]+\S+$/, "").replace(/\s+\S{1,3}$/, "").replace(/[,،]$/, "");
      if (cabe() < 1) t.setAttribute("font-size", fl * cabe()); });
    caja.style.setProperty("--fs", FS + "px"); caja.style.setProperty("--alto", Math.round(FS * 1.8) + "px");
    for (const o of OF) { o.el.classList.toggle("pil", o.pil); o.el.classList.toggle("pto", !o.pil); o.el.style.transform = ""; }
    for (const o of OF) { o.w = o.pil ? o.el.offsetWidth : 24; o.h = o.pil ? o.el.offsetHeight : 24; }
    trazas = {}; teje();
  }

  // La carne es una trama: cada punto sabe en qué anillo cae; cuanto más hecho, más tinta. La veta cambia con el año y cada oficio tiñe lo que pisa.
  function teje() {
    const cv = $("trama"), dpr = Math.min(2, devicePixelRatio || 1), P = VIDEO ? 7 : W < 560 ? 5 : 6; cv.width = W * dpr; cv.height = H * dpr;
    const cols = Math.ceil(W / P), filas = Math.ceil(H / P), niv = new Int8Array(cols * filas).fill(-1), ru = new Float32Array(cols * filas * 3);
    const azar = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
      const px = (x + .5) * P, py = (y + .5) * P, dx = px - cx, dy = py - cy, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), i = y * cols + x;
      if (obst.some(b => Math.abs(px - b.x) < b.w / 2 && Math.abs(py - b.y) < b.h / 2)) continue;
      let n = 0; while (n < 6 && d > forma(a, n === 5 ? 0 : n * .7) * CORTE_R[n + 1]) n++;
      if (n > 5) continue; niv[i] = n;
      const g = Math.floor(x / 9), h = Math.floor(y / 5); ru[3 * i] = azar(g, h, 1); ru[3 * i + 1] = azar(Math.floor(x / 3), Math.floor(y / 13), 2); ru[3 * i + 2] = azar(x, y, 3);
    }
    colores(); celdas = { cv, dpr, P, cols, filas, niv, ru, tinte: new Uint8Array(cols * filas) };
  }
  function colores() { const e = getComputedStyle(raiz), v = k => e.getPropertyValue(k).trim(); tinta = v("--tinta"); acento = v("--f-ia"); rojo = v("--f-ro"); }
  const cubos = Array.from({ length: 8 }, () => []); let turno = 0;
  const GROSOR = [.17, .29, .43, .57, .71, .9], FUERZA = [.16, .2, .25, .32, .42, .62];
  function trama(puntos) {
    const { cv, dpr, P, cols, niv, filas, ru, tinte } = celdas, c = cv.getContext("2d"), R = Math.round(22 / P) + 1; tinte.fill(0);
    for (const [x, y, ia, ro, hw] of puntos) {
      const gx = Math.floor(x / P), gy = Math.floor(y / P), rx2 = Math.round(hw / P) + R, parte = ia + ro ? ia / (ia + ro) : 1;
      for (let j = Math.max(0, gy - R); j <= Math.min(filas - 1, gy + R); j++) for (let i = Math.max(0, gx - rx2); i <= Math.min(cols - 1, gx + rx2); i++) {
        const k = j * cols + i; if (niv[k] < 0) continue;
        const d = Math.hypot(Math.max(0, Math.abs(i - gx) - hw / P) / R, (j - gy) / R); if (d + ru[3 * k + 2] * .55 < .35 + .75 * (ia + ro)) tinte[k] = ru[3 * k + 2] * 7 % 1 < parte ? 1 : 2;
      }
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); const fase = u * 5;
    for (let n = 0; n < 8; n++) cubos[n].length = 0;
    for (let k = 0; k < niv.length; k++) if (niv[k] >= 0) cubos[tinte[k] ? tinte[k] + 5 : niv[k]].push(k);
    for (let n = 0; n < 8; n++) {                       // un pase por color: seis tintas, azul y rojo
      c.fillStyle = n < 6 ? tinta : n === 6 ? acento : rojo; c.globalAlpha = n < 6 ? FUERZA[n] : .85;
      for (const k of cubos[n]) {
        const veta = .5 + .5 * Math.sin(6.283 * (ru[3 * k] + fase * (.2 + ru[3 * k + 1] * .5))), l = P * Math.min(.94, GROSOR[niv[k]] * (.72 + .5 * veta) + (n > 5 ? .12 : 0));
        c.fillRect((k % cols + .5) * P - l / 2, ((k / cols | 0) + .5) * P - l / 2, l, l);
      }
    }
    c.globalAlpha = 1;
  }

  // Recorrido de todos los oficios para un ritmo y una capa, calculado entero de antemano: sin temblores y siempre igual.
  const PASOS = 220;
  function traza() {
    const TF = Float64Array.from({ length: 1025 }, (_, i) => forma(i / 1024 * 6.283185307)), rapida = a => { a = (a / 6.283185307 % 1 + 1) % 1 * 1024; const i = a | 0; return TF[i] + (TF[i + 1] - TF[i]) * (a - i); };
    const k = ritmo + capa, PT = W < 560 ? 6.5 : 8.5; if (trazas[k]) return trazas[k];
    const n = OF.length, X = [], off = new Float64Array(n * 2), hw = OF.map(o => o.pil ? o.w / 2 + 2.5 : PT), hh = OF.map(o => o.pil ? o.h / 2 + 2 : PT);
    const todo = OF.map((_, i) => i).concat();
    for (let p = -1; p <= PASOS; p++) {
      const anio = aAnio(Math.max(0, p) / PASOS, ritmo), x = new Float64Array(n * 2);
      OF.forEach((o, i) => {
        const r = radio(M.alcance(o, anio, ritmo)[capa]), R = rapida(o.ang) * r, c = Math.cos(o.ang), s = Math.sin(o.ang), q = Math.min(1, r * 1.15);
        x[2 * i] = cx + c * (R - (hw[i] + 3) * Math.abs(c) * q); x[2 * i + 1] = cy + s * (R - (hh[i] + 3) * Math.abs(s) * q);
      });
      const z = x.slice(); for (let j = 0; j < n * 2; j++) x[j] += off[j] * .9;
      const meta = OF.map((o, i) => Math.hypot(z[2 * i] - cx, z[2 * i + 1] - cy) / rapida(o.ang));
      let cerca = []; 
      for (let it = p < 0 ? 300 : 46; it--;) {
        if (it % 12 === 9 || !cerca.length) { cerca = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(x[2 * j] - x[2 * i]) < hw[i] + hw[j] + 16 && Math.abs(x[2 * j + 1] - x[2 * i + 1]) < hh[i] + hh[j] + 16) cerca.push(i, j); }
        const fu = it < 24 ? .9 : .6;
        for (let v = 0; v < cerca.length; v += 2) {
          const i = cerca[v], j = cerca[v + 1];
          const dx = x[2 * j] - x[2 * i], ox = hw[i] + hw[j] - Math.abs(dx); if (ox <= 0) continue;
          const dy = x[2 * j + 1] - x[2 * i + 1], oy = hh[i] + hh[j] - Math.abs(dy); if (oy <= 0) continue;
          const pi = OF[i].pil ? OF[j].pil ? .5 : it < 24 ? 0 : .15 : OF[j].pil ? it < 24 ? 1 : .85 : .5;
          if (ox < oy * 1.1) { const d = (dx < 0 ? -ox : ox) * fu; x[2 * i] -= d * pi; x[2 * j] += d * (1 - pi); }
          else { const d = (dy < 0 ? -oy : oy) * fu; x[2 * i + 1] -= d * pi; x[2 * j + 1] += d * (1 - pi); }
        }
        for (const i of todo) {
          // si hay que apartarse, de lado: el anillo en el que está es el dato
          const px = x[2 * i] - cx, py = x[2 * i + 1] - cy, l = Math.hypot(px, py) || 1, g = (meta[i] * rapida(Math.atan2(py, px)) / l - 1) * (it > 24 ? .12 : it > 12 ? .03 : 0); x[2 * i] += px * g; x[2 * i + 1] += py * g;
          // y sin salirse de su porción
          let dv = Math.atan2(py, px) - OF[i].ang; dv -= 6.283185 * Math.round(dv / 6.283185); const so = Math.abs(dv) - Math.min(1, Math.max(.3, .2 * rapida(OF[i].ang) / l));
          if (so > 0 && it > 20) { const t = -Math.sign(dv) * so * .5; x[2 * i] -= py * t; x[2 * i + 1] += px * t; }
          for (const b of obst) {
            const dx = x[2 * i] - b.x, ox = hw[i] + b.w / 2 - Math.abs(dx), dy = x[2 * i + 1] - b.y, oy = hh[i] + b.h / 2 - Math.abs(dy);
            if (ox > 0 && oy > 0) x[2 * i] += (Math.cos(OF[i].ang) < 0 ? -1 : 1) * (Math.cos(OF[i].ang) < 0 === dx < 0 ? ox : ox + 2 * Math.abs(dx)) * .5;
          }
          // dentro de la carne: la esquina de fuera no pasa del borde
          const ex = Math.abs(x[2 * i] - cx) + hw[i] - 2, ey = Math.abs(x[2 * i + 1] - cy) + hh[i] - 2, a = Math.atan2(ey * Math.sign(x[2 * i + 1] - cy || 1), ex * Math.sign(x[2 * i] - cx || 1)), R = rapida(a) * .992, d = Math.hypot(ex, ey);
          if (d > R) { const q = 1 - R / d; x[2 * i] -= Math.sign(x[2 * i] - cx) * ex * q; x[2 * i + 1] -= Math.sign(x[2 * i + 1] - cy) * ey * q; }
        }
      }
      for (let j = 0; j < n * 2; j++) off[j] = x[j] - z[j];
      if (p >= 0) X.push(x);
    }
    let Y = X; for (let v = 0; v < 2; v++) { const Z = Y; Y = Z.map((_, p) => { const s = new Float64Array(n * 2), q = Math.min(3, p, PASOS - p); for (let d = -q; d <= q; d++) for (let j = 0; j < n * 2; j++) s[j] += Z[p + d][j] / (2 * q + 1); return s; }); }
    return trazas[k] = Y;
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
    const anio = aAnio(u, ritmo), X = traza(), p = u * PASOS, p0 = Math.min(PASOS - 1, Math.floor(p)), f = p - p0, A = X[p0], B = X[p0 + 1], pts = [];
    OF.forEach((o, i) => {
      const v = capas(M.alcance(o, anio, ritmo)), x = A[2 * i] + (B[2 * i] - A[2 * i]) * f, y = A[2 * i + 1] + (B[2 * i + 1] - A[2 * i + 1]) * f; pts.push([x, y, v.ia, v.ro, o.pil ? o.w / 2 : 0]);
      o.el.style.transform = `translate3d(${(x - o.w / 2).toFixed(2)}px,${(y - o.h / 2).toFixed(2)}px,0)`;
      o.el.style.setProperty("--a", (v.ia * 100).toFixed(1) + "%"); o.el.style.setProperty("--b", (Math.min(1, v.ia + v.ro) * 100).toFixed(1) + "%");
      if (!o.pil) { o.el.classList.toggle("izq", x < 90); o.el.classList.toggle("der", x > W - 90); }
    });
    const e = entero(anio); $("anio").textContent = gran.textContent = e;
    const b = $("barra"); b.value = Math.round(u * 1000); b.setAttribute("aria-valuetext", e + ", " + (e <= DATO ? UI.dato : UI.escenario));
    raiz.classList.toggle("es-dato", e <= DATO); raiz.classList.toggle("es-esc", e > DATO);
    if (!va || turno++ % 2 === 0) trama(pts); cifras($("media"), "m", cinta(anio)); if (sel) fichaAnio(anio);
  }

  /* ---------- reproducir ---------- */
  let va = false, t0 = 0;
  const DIB = { play: "M6 3.5v17l15-8.5z", pausa: "M5 3.5h5v17H5zM14 3.5h5v17h-5z", otra_vez: "M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3.5L18 5.500 12 .5z" };
  function boton() { const k = va ? "pausa" : u >= 1 ? "otra_vez" : "play"; $("play-d").setAttribute("d", DIB[k]); $("play").setAttribute("aria-label", UI[k]); }
  function paso(t) { if (!va) return; const d = Math.max(0, Math.min(60, t - t0)); t0 = t; u = Math.min(1, u + d / DURA[ritmo]); if (u >= 1) va = false; dibuja(); boton(); if (va) requestAnimationFrame(paso); }
  function anda() { if (u >= 1) u = 0; traza(); va = true; t0 = performance.now(); boton(); requestAnimationFrame(paso); }
  const para = () => { va = false; boton(); };
  $("play").onclick = () => va ? para() : anda();
  $("barra").oninput = e => { para(); u = e.target.value / 1000; dibuja(); boton(); };
  $("barra").onkeydown = e => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]; if (!d) return;
    e.preventDefault(); para(); u = aU(Math.max(M.INICIO, entero(aAnio(u, ritmo)) + d), ritmo); dibuja(); boton();
  };
  document.querySelectorAll("[name=ritmo]").forEach(i => i.onchange = () => { const a = aAnio(u, ritmo), fin = u >= 1; ritmo = i.value; u = fin ? 1 : aU(a, ritmo); $("fin").textContent = M.fin(ritmo); dibuja(); boton(); if (sel) ficha(); });
  document.querySelectorAll("[name=capa]").forEach(i => i.onchange = () => { capa = i.value; dibuja(); if (sel) ficha(); });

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
    vuelve = document.activeElement; if (sel) sel.el.classList.remove("sel"); const nueva = !o.pil; sel = o; voto = null; ultimo = "";
    o.el.classList.add("sel"); raiz.classList.add("con-sel"); $("ficha").hidden = false; $("ficha").scrollTop = 0;
    if (nueva) pinta(); dibuja(); ficha();
    if (matchMedia("(max-width: 820px)").matches) $("filete").scrollIntoView({ block: "start", behavior: quieto ? "auto" : "smooth" });
    if (foco) $("f-nombre").focus({ preventScroll: true });
  }
  function cierra() { if (!sel) return; const o = sel; o.el.classList.remove("sel"); sel = null; raiz.classList.remove("con-sel"); $("ficha").hidden = true; pinta(); dibuja(); (vuelve && vuelve.isConnected && vuelve !== document.body ? vuelve : o.el).focus({ preventScroll: true }); }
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
  window.__pon = (a, r = "medio", c = "total") => { para(); ritmo = r; capa = { juntos: "total", robots: "robot", solo_ia: "ia", solo_robots: "robot" }[c] || c; mide(); u = aU(a, ritmo); dibuja(); boton(); };
  function arranca() {
    $("fin").textContent = M.fin(ritmo);
    const c = document.body.dataset.oficio || location.hash.slice(1), o = POR[c], yo = QS.get("yo"), a = +QS.get("a"); let solo = !o && !quieto && !VIDEO;
    if (o && /^[0-5]$/.test(yo || "")) manda = { c, n: +yo, a: a >= M.INICIO && a <= M.fin("lento") ? Math.round(a) : 2035 };
    if (o) { const an = manda ? manda.a : 2035; if (an > M.fin(ritmo)) { ritmo = "lento"; document.querySelector("[name=ritmo][value=lento]").checked = true; $("fin").textContent = M.fin(ritmo); } u = aU(an, ritmo); }
    else if (quieto && !VIDEO) u = aU(2035, ritmo);
    mide(); caja.classList.add("listo"); boton(); if (o) abre(o, false);
    new ResizeObserver(mide).observe($("filete"));
    window.__listo = true;
    if (solo) { const ya = () => { if (document.hidden) return; document.removeEventListener("visibilitychange", ya); setTimeout(() => { if (!sel && u === 0 && !va) anda(); }, 900); }; document.hidden ? document.addEventListener("visibilitychange", ya) : ya(); }
  }
  Promise.all(["500 14px Schibsted", "400 11px Martian"].map(f => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready).then(arranca);
})();
