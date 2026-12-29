// Las cuatro aventuras (AVE01…AVE04): preparación, hitos, escucha de hechos, plazos e información.
// La misión escucha los hechos generales y solo aplica reglas propias a sus marcadores.

import { registrar, terminar, azarEntero } from '../nucleo.js';
import { barajar, elegir } from '../azar.js';
import { sectorDe, esCastillo, centroDe, sueloLibreCercano, alcanzables, hayPiezaEn } from '../mapa.js';
import { aparecerReserva, anotarEntrada } from '../combate.js';

const quedan = (s, marca) =>
  s.criaturas.filter(k => k.marca === marca).length + s.aplazadas.filter(a => a.marca === marca).length;

// ---------- AVE01 · El despertar del dragón ----------
const dragon = {
  preparar(c, opciones) {
    const { s, cat } = c;
    const max = Math.min(cat.config.posicionesDragon, s.mazoCriaturas.length + 1);
    const posicion = opciones.posicionDragon ? Math.min(opciones.posicionDragon, max) : 1 + azarEntero(c, max);
    s.tiposCriatura.KD = 'CRI10';
    s.mazoCriaturas.splice(posicion - 1, 0, 'KD');
    s.mision = { id: 'AVE01', posicion, aparecido: false, derrotado: false };
  },
  escuchar(c, h) {
    const m = c.s.mision;
    if (h.tipo === 'aparece' && h.tipoCriatura === 'CRI10') {
      m.aparecido = true;
      registrar(c, '🐉 ¡El dragón ha despertado!', 'mision');
    }
    if (h.tipo === 'derrotar' && h.tipoCriatura === 'CRI10') {
      m.derrotado = true;
      terminar(c, true, 'Habéis derrotado al dragón.');
    }
  },
  plazo(c) {
    const { s, cat } = c;
    if (s.dia >= cat.config.diaLimiteDragon && s.fase === 3 && !s.mision.derrotado) {
      terminar(c, false, `El dragón sigue vivo al terminar el día ${cat.config.diaLimiteDragon}.`);
    }
  },
  info(s, cat) {
    const m = s.mision;
    return [
      m.aparecido ? '🐉 El dragón está en el tablero' : '🐾 El dragón aún no ha aparecido: rastread y visitad las mazmorras',
      `⏳ Plazo: hasta la medianoche del día ${cat.config.diaLimiteDragon}`
    ];
  }
};

// ---------- AVE02 · La llegada de los dementores ----------
const dementores = {
  preparar(c) {
    const { s, cat } = c;
    for (let i = 0; i < cat.config.patronum; i++) {
      const id = 'P' + (i + 1);
      s.cartas[id] = 'MAG10';
      s.mazoMagia.push(id);
    }
    barajar(s.rng, s.mazoMagia);
    s.mision = { id: 'AVE02', oleada: s.jugadores.length + 1, desplegada: false };
  },
  hito(c) {
    const { s, cat } = c;
    const m = s.mision;
    if (m.desplegada || s.dia !== cat.config.diaDementores || s.fase !== 2) return;
    registrar(c, `🌫️ Cae la noche y llega el frío: ${m.oleada} dementores surgen del lago`, 'mision');
    for (let i = 0; i < m.oleada; i++) aparecerReserva(c, 'CRI11', cat.config.lago, 'oleada');
    m.desplegada = true;
    this.comprobar(c);
  },
  escuchar(c, h) {
    if ((h.tipo === 'derrotar' || h.tipo === 'expulsar') && h.marca === 'oleada') this.comprobar(c);
  },
  comprobar(c) {
    const m = c.s.mision;
    if (m.desplegada && quedan(c.s, 'oleada') === 0) terminar(c, true, 'Toda la oleada de dementores ha sido eliminada o expulsada.');
  },
  info(s, cat) {
    const m = s.mision;
    if (!m.desplegada) return [`🌫️ La oleada (${m.oleada} dementores) llegará la noche del día ${cat.config.diaDementores}`, '✨ Buscad Expecto Patronum, aunque no es imprescindible'];
    return [`🌫️ Quedan ${quedan(s, 'oleada')} de ${m.oleada} dementores`];
  }
};

// ---------- AVE03 · La invasión de las arañas ----------
const aranas = {
  preparar(c) {
    const { s } = c;
    s.mision = { id: 'AVE03', oleada: 2 * s.jugadores.length + 2, desplegada: false };
  },
  hito(c) {
    const { s, cat } = c;
    const m = s.mision;
    if (m.desplegada || s.dia !== cat.config.diaInvasion || s.fase !== 0) return;
    registrar(c, '🕷️ ¡Las arañas salen del bosque! Todo el mundo a los terrenos', 'mision');
    // Reunir fuera: quien ya esté en un sector exterior junto al castillo (las filas 9–15 del diseño)
    // se queda; el resto va a los terrenos. Es movimiento de preparación: no puntúa.
    const terrenos = centroDe(cat, cat.config.terrenos);
    const junto = new Set(cat.mapa.pasos.filter(p => p.entrada).map(p => p.une[0]));
    const fuera = (x, y) => junto.has(sectorDe(cat, x, y));
    for (const j of s.jugadores.filter(x => x.activo)) {
      if (fuera(j.x, j.y)) continue;
      const pos = sueloLibreCercano(s, cat, terrenos.x, terrenos.y, p => fuera(p.x, p.y));
      if (pos) { j.x = pos.x; j.y = pos.y; if (!j.visitados.includes(cat.config.terrenos)) j.visitados.push(cat.config.terrenos); }
    }
    for (let i = 0; i < m.oleada; i++) aparecerReserva(c, 'CRI02', i % 2 === 0 ? 1 : 2, 'invasion');
    m.desplegada = true;
    this.comprobar(c);
  },
  escuchar(c, h) {
    if (h.tipo === 'derrotar' && h.marca === 'invasion') this.comprobar(c);
    if ((h.tipo === 'mueveCriatura' || h.tipo === 'empuje') && h.marca === 'invasion' && esCastillo(sectorDe(c.cat, h.x, h.y))) {
      terminar(c, false, 'Una araña de la invasión ha entrado en el castillo.');
    }
  },
  comprobar(c) {
    const m = c.s.mision;
    if (m.desplegada && quedan(c.s, 'invasion') === 0) terminar(c, true, 'Habéis derrotado a la última araña de la invasión.');
  },
  info(s, cat) {
    const m = s.mision;
    if (!m.desplegada) return [`🕷️ ${m.oleada} arañas saldrán del bosque la mañana del día ${cat.config.diaInvasion}`, '🏰 Si una sola cruza el umbral del castillo (y = 17), perdéis'];
    return [`🕷️ Quedan ${quedan(s, 'invasion')} de ${m.oleada} arañas de la invasión`, '🏰 Que ninguna cruce el umbral del castillo'];
  }
};

// ---------- AVE04 · El castillo maldito ----------
const GRUPOS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12, 13, 14]];

const castillo = {
  preparar(c) {
    const { s, cat } = c;
    const grupos = GRUPOS.map(sectores => {
      const candidatos = cat.mapa.puntos.filter(p => sectores.includes(p.sala) && p.tipo !== 'cofre cerrado').map(p => p.id);
      return { sectores, candidatos, fragmento: candidatos[azarEntero(c, candidatos.length)], encontrado: false, senalado: false };
    });
    s.mision = { id: 'AVE04', grupos, fragmentos: 0, restaurado: false };
  },
  candidato(c, punto) {
    return c.s.mision.grupos.some(g => !g.encontrado && g.candidatos.includes(punto));
  },
  grupoDe(c, punto) {
    const sala = c.cat.mapa.puntoPorId[punto].sala;
    return c.s.mision.grupos.find(g => g.sectores.includes(sala)) || null;
  },
  descartar(c, g, punto, extra) {
    g.candidatos = g.candidatos.filter(p => p !== punto);
    if (extra) {
      const otros = g.candidatos.filter(p => p !== g.fragmento);
      if (otros.length) {
        const quitar = otros[azarEntero(c, otros.length)];
        g.candidatos = g.candidatos.filter(p => p !== quitar);
      }
    }
    if (g.candidatos.length === 1 && !g.senalado) {
      g.senalado = true;
      registrar(c, `🌙 Solo queda un lugar posible para el fragmento de ${this.nombreGrupo(c, g)}`, 'mision');
    }
  },
  nombreGrupo(c, g) {
    return g.sectores.length === 6 ? 'el castillo' : g.sectores[0] === 1 ? 'el norte' : 'los jardines';
  },
  escuchar(c, h) {
    const m = c.s.mision;
    if (h.tipo === 'explorar') {
      // Cada exploración del grupo sin hallazgo descarta ese punto y otro candidato al azar
      const g = this.grupoDe(c, h.punto);
      if (!g || g.encontrado) return;
      if (h.punto === g.fragmento) {
        g.encontrado = true;
        m.fragmentos++;
        registrar(c, `🌙 ¡Fragmento del espejo encontrado! (${m.fragmentos}/3)`, 'mision');
      } else {
        this.descartar(c, g, h.punto, true);
      }
    }
    if (h.tipo === 'mirar' || h.tipo === 'mostrar') {
      const g = this.grupoDe(c, h.punto);
      if (!g || g.encontrado || !g.candidatos.includes(h.punto)) return;
      if (h.punto === g.fragmento) {
        if (!g.senalado) registrar(c, `🌙 Se ve brillar un fragmento del espejo en ${this.nombreGrupo(c, g)}: hay que explorar ese mueble`, 'mision');
        g.senalado = true;
        g.candidatos = [g.fragmento];
      } else {
        this.descartar(c, g, h.punto, false);
      }
    }
  },
  // Al anochecer, la maldición cierra un paso convencional del castillo hasta el amanecer.
  hito(c) {
    const { s, cat } = c;
    if (s.fase !== 2) return;
    const torre = centroDe(cat, cat.config.torre);
    const antes = alcanzables(s, cat, torre);
    const candidatos = cat.mapa.pasos
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => p.tipo === 'abierta' && esCastillo(p.une[0]) && !s.pasos[i].maldito && !hayPiezaEn(s, p.x, p.y));
    for (const { p, i } of elegir(s.rng, candidatos, candidatos.length)) {
      s.pasos[i].maldito = true;
      const despues = alcanzables(s, cat, torre);
      const k = cat.mapa.clave(p.x, p.y);
      const aisla = [...antes].some(x => x !== k && !despues.has(x));
      if (!aisla) {
        registrar(c, `🕯️ La maldición borra el paso de (${p.x}, ${p.y}) hasta el amanecer`, 'mision');
        return;
      }
      s.pasos[i].maldito = false;
    }
    registrar(c, 'La maldición no encuentra ningún paso que borrar esta noche', 'mision');
  },
  restaurar(c, j) {
    c.s.mision.restaurado = true;
    terminar(c, true, `${j.nombre} une los tres fragmentos y restaura el espejo de la torre.`);
  },
  info(s) {
    const m = s.mision;
    return [
      `🌙 Fragmentos: ${m.fragmentos}/3`,
      ...m.grupos.map((g, i) => `${['Norte (1–4)', 'Jardines (5–8)', 'Castillo (9–14)'][i]}: ${g.encontrado ? 'encontrado' : g.senalado ? 'localizado' : g.candidatos.length + ' lugares posibles'}`),
      m.fragmentos === 3 ? '🔭 ¡Id a la Torre de Astronomía a restaurar el espejo!' : '🔭 Con los tres, restaurad el espejo en la torre'
    ];
  }
};

export const AVENTURAS = { AVE01: dragon, AVE02: dementores, AVE03: aranas, AVE04: castillo };

export { anotarEntrada };
