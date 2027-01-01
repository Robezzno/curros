# ¿Te quita el curro la IA?

112 oficios, año a año: qué parte del trabajo alcanza la IA y qué parte los robots. En diez idiomas.
**https://robezzno.github.io/curros/**

Hasta 2026 son datos. Desde 2027 es un **escenario**, no una predicción, y «alcanzar» una tarea no es despedir a nadie.

## De dónde salen los números
- **IA:** notas por oficio de la OIT, 2023 y 2025. Gmyrek y otros (2025), *Generative AI and Jobs: A Refined Global Index of Occupational Exposure*, ILO Working Paper 140, https://doi.org/10.54394/HETP0387 (CC BY 4.0).
- **Robots:** Legate-Yang y Massenkoff (2026), *What work can robots do?*, Anthropic, https://www.anthropic.com/research/what-work-can-robots-do (datos CC BY). Cada tarea física tiene un nivel: E0 ningún robot, E1 en una celda montada para él, E2 en un sitio de trabajo ordenado, E3 en la calle o una casa.
- **Ritmo:** Grace y otros, *Thousands of AI Authors on the Future of AI*, https://arxiv.org/abs/2401.02843, figura 1.

## El modelo (`web/modelo.js`)
- El trabajo de cada oficio se parte en físico y no físico, por tiempo. La IA va a lo no físico y los robots a lo físico: nada se cuenta dos veces.
- En 2026, E1 cuenta 1/3, E2 2/3 y E3 entero, la misma escala del índice. Antes no hay medida de robots.
- Después, cada parte llega al 100 % en línea recta. La web usa el ritmo lento, con el año al 75 % de probabilidad de la encuesta: lo no físico en 2083 (todas las tareas), E2 en 2048 (camionero), E1 en 2063 (cablear una casa), E0 en 2104 (cirujano). El rango de cada fecha empieza en el ritmo rápido, el del 25 %. Algunos de esos años están leídos del gráfico, así que pueden bailar un año o dos.
- Qué fecha le toca a cada nivel lo hemos decidido nosotros; la encuesta no habla de E0-E3.
- Los oficios de la OIT (ISCO-08) se emparejaron a mano con los de Estados Unidos (SOC): `datos/mapa_isco_soc.py`.

Es una adaptación y traducción de una obra de la OIT, que no la ha preparado, revisado ni aprobado y no responde de su contenido. Las traducciones son de IA y no las ha revisado ningún nativo.

## Montarla
`python3 construye.py --tarjetas` (Python con Pillow y Playwright, y Node) deja todo en `public/`. `./publica.sh` la prueba y la sube.

La idea de los cuadrados es de [@miguelrodrov](https://x.com/miguelrodrov). Hecho por [@Vidalogiaa](https://x.com/Vidalogiaa).
Letras: Schibsted Grotesk y Martian Mono (SIL OFL 1.1).
