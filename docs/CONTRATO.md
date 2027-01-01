# curros — contrato entre piezas

Página estática en `https://robezzno.github.io/curros/`. Un filete cortado: fuera la corteza achicharrada, en el centro lo crudo. Se reproduce en el tiempo:
la IA y los robots van cocinando 112 oficios. Honestidad: «alcanzar» = poder hacer sus tareas, NO despidos. Hasta 2026 es dato; desde 2027, escenario.

## Ya hecho (no tocar)
- `datos/base.json`: 112 oficios `{c,soc,oit,eeuu,sector,a23,a25,e:[E0,E1,E2,E3],tarea_ia,tarea_robot,nivel_robot,tarea_queda}`.
- `web/modelo.js`: `MODELO.alcance(o,año,ritmo)->{ia,robot,total}`, `nivel(total)` 0-5, `cuando(o,parte,ritmo)`, `fin(ritmo)`, `INICIO`. El año puede ser decimal.
- `datos/textos/ui.es.json`: textos de la interfaz. `web/fonts/archivo.woff2`: Archivo variable (peso y ancho), solo latino.

## Textos: `datos/textos/XX.json` y `ui.XX.json`, XX = es en pt fr de it ru zh ja ar
`XX.json` = objeto por código: `"2513": {"n":"Desarrollador web","a":["frontend","maquetador web"],"ia":"…","robot":"…","queda":"…"}`. Los 112 códigos.
- `n`: nombre como lo dice la gente, máx. 24 caracteres (zh/ja 10). `a`: 2 a 5 palabras para buscar (femenino, sinónimos, variantes por país).
- `ia`, `robot`, `queda`: resumen fiel de `tarea_ia`, `tarea_robot`, `tarea_queda` de base.json, en lengua de la calle, minúscula inicial donde el idioma lo use, sin punto final, máx. 70 caracteres (zh/ja 32). `robot` vacío si `tarea_robot` está vacío.
- `ui.XX.json`: mismas claves que ui.es.json, mismos `{huecos}`, tono cercano y con gracia, no literal. Los niveles son puntos de la carne, de crudo a achicharrado.

## web/datos.js y web/datos.XX.js (los escribe construye.py)
- `window.BASE=[{c,slug,sector,a23,a25,e,nr}]` (`nr` = nivel_robot), `window.T={ui:{…},of:{c:{n,a,ia,robot,queda}},lang:"es"}` en `textos.XX.js`. `slug` es por idioma: `window.SLUGS={c:slug}` también en `textos.XX.js`.

## web/index.html (plantilla)
- Huecos: `<!--META-->` en head; `<!--LISTA-->` en cuerpo; `__LANG__`, `__DIR__` (ltr/rtl) en `<html>`; `__RAIZ__` delante de cada recurso; `__OFICIO__` (código o vacío) en `<body data-oficio>`; `{{clave}}` = texto de ui (escapado por construye.py).
- Recursos: `__RAIZ__estilo.css`, `__RAIZ__modelo.js`, `__RAIZ__datos.js`, `__RAIZ__textos.__LANG__.js`, `__RAIZ__app.js`.
- Direcciones: `/curros/` (español) y `/curros/en/…`; oficio: `/curros/fontanero/`, `/curros/en/plumber/`. `?yo=N&a=AÑO` = voto y año de quien lo manda.
- `window.ALTERNAS={"es":"/curros/…","en":"/curros/en/…"}` lo pone construye.py en cada página (misma página en los diez idiomas).
- Sin dependencias, cookies ni peticiones a terceros. Idioma: lo elige app.js.

## Salida: `public/`, se publica en la rama `gh-pages`. Tarjetas en `public/t/XX/SLUG.png` (1200x630).

## Estética (manda sobre lo de arriba)
Inspirada en una web de análisis de mercado: fondo #f4f4f0 o #0c0d0f según el tema del visitante, líneas de 1px, Schibsted Grotesk para el texto y Martian Mono para cifras y etiquetas. IA en azul, robots en rojo. El gráfico (desde el 1-ene-2027 ya no es un filete): cada oficio es una barra radial fija de 20 celdas que crece del centro al borde, en nueve campos separados, con su nombre fuera. Entra en «Solo IA»; las páginas de cada oficio, con las dos, porque su tarjeta cuenta los robots. Lenguaje de automatización, sin metáforas de cocina. Las tarjetas y el vídeo van siempre en oscuro.
Precisión: nota de la OIT con 2 decimales (los que publica), índice de robots con 3, años siempre con su rango entre ritmo rápido y lento.
