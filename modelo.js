// El modelo del tiempo. Qué parte del trabajo de un oficio alcanzan la IA y los robots en un año dado.
// 2023 y 2025: nota de la OIT. 2026: índice de robots de Anthropic (E1 = 1/3, E2 = 2/3, E3 = 1, como en su escala de 0 a 3).
// Desde ahí, escenario: cada parte del trabajo llega al 100 % en línea recta, en el año que da la encuesta a 2.778 investigadores de IA
// (Grace y otros, 2023, figura 1): rápido = 25 % de probabilidad, medio = 50 %, lento = 75 %.
(function (g) {
  const RITMOS = {
    rapido: { ia: 2033, calle: 2029, celda: 2031, nada: 2037 },   // ia: todas las tareas · calle: camionero
    medio: { ia: 2047, calle: 2035, celda: 2040, nada: 2055 },    // celda: cablear una casa · nada: cirujano
    lento: { ia: 2083, calle: 2048, celda: 2063, nada: 2104 },
  };
  const RITMO = "lento";      // el que ve todo el mundo; los otros dos solo sirven para el rango
  const INICIO = 2023, CORTES = [0.15, 0.3, 0.45, 0.6, 0.8];
  const recta = (x, x0, y0, x1, y1) => x <= x0 ? y0 : x >= x1 ? y1 : y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  // o = {a23, a25, e: [E0, E1, E2, E3]} -> {ia, robot, total} de 0 a 1. No se cuenta dos veces: la IA va a lo que no es físico; los robots, a lo físico.
  function alcance(o, anio, ritmo) {
    const r = RITMOS[ritmo || RITMO], [e0, e1, e2, e3] = o.e, mental = Math.max(0, 1 - e0 - e1 - e2 - e3);
    const a23 = Math.min(o.a23, mental), a25 = Math.min(o.a25, mental);
    const ia = anio <= 2025 ? recta(anio, 2023, a23, 2025, a25) : recta(anio, 2025, a25, r.ia, mental);
    const robot = anio <= 2025 ? 0 : anio < 2026 ? (anio - 2025) * (e1 / 3 + e2 * 2 / 3 + e3)
      : e0 * recta(anio, 2026, 0, r.nada, 1) + e1 * recta(anio, 2026, 1 / 3, r.celda, 1) + e2 * recta(anio, 2026, 2 / 3, r.calle, 1) + e3;
    return { ia, robot, total: Math.min(1, ia + robot) };
  }
  const nivel = t => CORTES.filter(c => t >= c - 1e-9).length;     // 0 crudo … 5 achicharrado
  const fin = ritmo => RITMOS[ritmo].nada;
  // Primer año entero en que el oficio llega a `parte` (0,5 = la mitad; 0,8 = achicharrado)
  function cuando(o, parte, ritmo) { for (let a = INICIO; a <= fin(ritmo); a++) if (alcance(o, a, ritmo).total >= parte - 1e-9) return a; return null; }
  g.MODELO = { RITMOS, RITMO, INICIO, CORTES, alcance, nivel, fin, cuando };
})(typeof window === "undefined" ? globalThis : window);
