// Las cinco aventuras (AVE01…AVE05): preparación, hitos, escucha de hechos, plazos e información.
// Los días y plazos dependen de la duración elegida; la dificultad (fácil o normal) cambia la preparación.
// La misión escucha los hechos generales y solo aplica reglas propias a sus marcadores.

import { registrar, terminar, azarEntero, reglas, jugadorPorId } from '../nucleo.js';
import { crearAliado } from '../aliados.js';
import { barajar, elegir } from '../azar.js';
import { sectorDe, esCastillo, centroDe, sueloLibreCercano, alcanzables, describirPaso } from '../mapa.js';
import { aparecerReserva, anotarEntrada } from '../combate.js';

const quedan = (s, marca) =>
  s.criaturas.filter(k => k.marca === marca).length + s.aplazadas.filter(a => a.marca === marca).length;

// ---------- AVE01 · El despertar del dragón ----------
const dragon = {
  preparar(c, opciones) {
    const { s, cat } = c;
    // Fácil: el dragón no está en el mazo; llega solo la tarde del penúltimo día
    if (reglas(c).dragonFijo) {
      s.mision = { id: 'AVE01', fijo: true, posicion: 0, aparecido: false, derrotado: false };
      return;
    }
    const max = Math.min(cat.config.posicionesDragon, s.mazoCriaturas.length + 1);
    const posicion = opciones.posicionDragon ? Math.min(opciones.posicionDragon, max) : 1 + azarEntero(c, max);
    s.tiposCriatura.KD = 'CRI10';
    s.mazoCriaturas.splice(posicion - 1, 0, 'KD');
    s.mision = { id: 'AVE01', posicion, aparecido: false, derrotado: false };
  },
  hito(c) {
    const { s, cat } = c;
    const m = s.mision;
    if (!m.fijo || m.aparecido || s.dia !== reglas(c).diaLimiteDragon - 1 || s.fase !== cat.config.faseDragonFijo) return;
    registrar(c, '🐉 Cae la tarde y el dragón aterriza en los terrenos', 'mision');
    aparecerReserva(c, 'CRI10', cat.config.terrenos);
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
    const limite = reglas(c).diaLimiteDragon;
    if (s.dia >= limite && s.fase === 3 && !s.mision.derrotado) {
      terminar(c, false, `El dragón sigue vivo al terminar el día ${limite}.`);
    }
  },
  info(s, cat) {
    const m = s.mision;
    const r = reglas({ s, cat });
    return [
      m.aparecido ? '🐉 El dragón está en el tablero'
        : m.fijo ? `🐉 El dragón llegará a los terrenos la tarde del día ${r.diaLimiteDragon - 1}: preparaos`
          : '🐾 El dragón aún no ha aparecido: rastread muebles vacíos y usad las mazmorras para encontrarlo',
      `⏳ Plazo: hasta la medianoche del día ${r.diaLimiteDragon}`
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
    s.mision = { id: 'AVE02', oleada: s.jugadores.length + reglas(c).dementoresExtra, desplegada: false };
  },
  hito(c) {
    const { s, cat } = c;
    const m = s.mision;
    if (m.desplegada || s.dia !== reglas(c).diaDementores || s.fase !== 2) return;
    registrar(c, `🌫️ Cae la noche y llega el frío: ${m.oleada} dementores surgen del lago`, 'mision');
    for (let i = 0; i < m.oleada; i++) aparecerReserva(c, 'CRI11', cat.config.lago, 'oleada');
    m.desplegada = true;
    this.comprobar(c);
  },
  escuchar(c, h) {
    if ((h.tipo === 'derrotar' || h.tipo === 'expulsar') && h.marca === 'oleada') this.comprobar(c);
  },
  plazo(c) {
    const { s, cat } = c;
    const limite = reglas(c).diaLimiteDementores;
    if (s.dia >= limite && s.fase === 3) {
      terminar(c, false, `Los dementores siguen en el castillo al terminar el día ${limite}.`);
    }
  },
  comprobar(c) {
    const m = c.s.mision;
    if (m.desplegada && quedan(c.s, 'oleada') === 0) terminar(c, true, 'Toda la oleada de dementores ha sido eliminada o expulsada.');
  },
  info(s, cat) {
    const m = s.mision;
    const r = reglas({ s, cat });
    const plazo = `⏳ Plazo: hasta la medianoche del día ${r.diaLimiteDementores}`;
    if (!m.desplegada) return [`🌫️ La oleada (${m.oleada} dementores) llegará la noche del día ${r.diaDementores}`, '✨ Buscad Expecto Patronum, aunque no es imprescindible', plazo];
    return [`🌫️ Quedan ${quedan(s, 'oleada')} de ${m.oleada} dementores`, plazo];
  }
};

// ---------- AVE03 · La invasión de las arañas ----------
const aranas = {
  preparar(c) {
    const { s } = c;
    s.mision = { id: 'AVE03', oleada: 2 * s.jugadores.length + reglas(c).aranasExtra, desplegada: false };
  },
  hito(c) {
    const { s, cat } = c;
    const m = s.mision;
    if (m.desplegada || s.dia !== reglas(c).diaInvasion || s.fase !== 0) return;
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
    if (!m.desplegada) return [`🕷️ ${m.oleada} arañas saldrán del bosque la mañana del día ${reglas({ s, cat }).diaInvasion}`, '🏰 Si una sola entra en el castillo, perdéis'];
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
      const fragmento = candidatos[azarEntero(c, candidatos.length)];
      // Fácil: se descarta de entrada la mitad de los lugares sin fragmento
      if (reglas(c).castilloPistas) {
        const otros = candidatos.filter(p => p !== fragmento);
        const quitar = new Set(elegir(s.rng, otros, Math.floor(otros.length / 2)));
        return { sectores, candidatos: candidatos.filter(p => !quitar.has(p)), fragmento, encontrado: false, senalado: false };
      }
      return { sectores, candidatos, fragmento, encontrado: false, senalado: false };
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
      .filter(({ p, i }) => p.tipo === 'abierta' && esCastillo(p.une[0]) && !s.pasos[i].maldito);
    for (const { i } of elegir(s.rng, candidatos, candidatos.length)) {
      s.pasos[i].maldito = true;
      const despues = alcanzables(s, cat, torre);
      const aisla = [...antes].some(x => !despues.has(x));
      if (!aisla) {
        registrar(c, `🕯️ La maldición borra el paso ${describirPaso(cat, i)} hasta el amanecer`, 'mision');
        return;
      }
      s.pasos[i].maldito = false;
    }
    registrar(c, 'La maldición no encuentra ningún paso que borrar esta noche', 'mision');
  },
  plazo(c) {
    const { s, cat } = c;
    const limite = reglas(c).diaLimiteCastillo;
    if (s.dia >= limite && s.fase === 3) {
      terminar(c, false, `La maldición se queda en el castillo: el espejo sigue roto al terminar el día ${limite}.`);
    }
  },
  restaurar(c, j) {
    c.s.mision.restaurado = true;
    terminar(c, true, `${j.nombre} une los tres fragmentos y restaura el espejo de la torre.`);
  },
  info(s, cat) {
    const m = s.mision;
    return [
      `🌙 Fragmentos: ${m.fragmentos}/3`,
      `⏳ Plazo: hasta la medianoche del día ${reglas({ s, cat }).diaLimiteCastillo}`,
      ...m.grupos.map((g, i) => `${['Norte (1–4)', 'Jardines (5–8)', 'Castillo (9–14)'][i]}: ${g.encontrado ? 'encontrado' : g.senalado ? 'localizado' : g.candidatos.length + ' lugares posibles'}`),
      m.fragmentos === 3 ? '🔭 ¡Id a la Torre de Astronomía a restaurar el espejo!' : '🔭 Con los tres, restaurad el espejo en la torre'
    ];
  }
};

// ---------- AVE05 · El compañero perdido ----------
// Nico está escondido en un mueble del Bosque o del Claro. Al explorar el bueno aparece junto a quien lo
// encuentra y lo sigue de la mano; con él salen lobos. Cada exploración fallida descarta otro escondite.
// Se gana cuando Nico pisa el castillo.
const rescate = {
  preparar(c) {
    const { s, cat } = c;
    const sectores = cat.config.rescate.sectores;
    const candidatos = cat.mapa.puntos.filter(p => sectores.includes(p.sala) && p.tipo !== 'cofre cerrado').map(p => p.id);
    s.mision = { id: 'AVE05', candidatos, escondite: candidatos[azarEntero(c, candidatos.length)], encontrado: false, senalado: false, nico: null };
  },
  candidato(c, punto) {
    const m = c.s.mision;
    return !m.encontrado && m.candidatos.includes(punto);
  },
  limite(c) {
    const r = reglas(c);
    return r.diaLimiteRescate + r.rescateDiasExtra;
  },
  encontrar(c, j) {
    const { s, cat } = c;
    const m = s.mision;
    const p = cat.mapa.puntoPorId[m.escondite];
    const a = crearAliado(c, 'perdido', j, p);
    m.encontrado = true;
    m.candidatos = [];
    m.nico = a ? a.id : null;
    registrar(c, `🧒 ¡${j.nombre} encuentra a Nico! Llevadlo de la mano hasta el castillo`, 'mision');
    const lobos = Math.ceil(s.jugadores.length / 2) * cat.config.rescate.lobos;
    for (let i = 0; i < lobos; i++) aparecerReserva(c, 'CRI05', cat.config.rescate.sectores[i % cat.config.rescate.sectores.length]);
  },
  escuchar(c, h) {
    const { s, cat } = c;
    const m = s.mision;
    if (h.tipo === 'explorar' && !m.encontrado && m.candidatos.includes(h.punto)) {
      if (h.punto === m.escondite) { this.encontrar(c, jugadorPorId(s, h.jugador)); return; }
      m.candidatos = m.candidatos.filter(p => p !== h.punto);
      const otros = m.candidatos.filter(p => p !== m.escondite);
      if (otros.length) {
        const quitar = otros[azarEntero(c, otros.length)];
        m.candidatos = m.candidatos.filter(p => p !== quitar);
      }
      this.senalar(c);
    }
    if ((h.tipo === 'mirar' || h.tipo === 'mostrar') && !m.encontrado && m.candidatos.includes(h.punto)) {
      if (h.punto === m.escondite) m.candidatos = [m.escondite];
      else m.candidatos = m.candidatos.filter(p => p !== h.punto);
      this.senalar(c);
    }
    if (h.tipo === 'mueveAliado' && h.tipoAliado === 'perdido' && esCastillo(sectorDe(cat, h.x, h.y))) {
      terminar(c, true, 'Nico ya está a salvo en el castillo.');
    }
  },
  senalar(c) {
    const m = c.s.mision;
    if (m.candidatos.length === 1 && !m.senalado) {
      m.senalado = true;
      registrar(c, '🧒 Ya sabéis dónde está escondido Nico: explorad ese mueble', 'mision');
    }
  },
  plazo(c) {
    const limite = this.limite(c);
    if (c.s.dia >= limite && c.s.fase === 3) terminar(c, false, `Nico sigue fuera del castillo al terminar el día ${limite}.`);
  },
  info(s, cat) {
    const m = s.mision;
    const plazo = `⏳ Plazo: hasta la medianoche del día ${this.limite({ s, cat })}`;
    if (!m.encontrado) {
      return [m.senalado ? '🧒 Ya sabéis en qué mueble está Nico: exploradlo' : `🧒 Nico está escondido en un mueble del Bosque o del Claro (${m.candidatos.length} lugares posibles)`, plazo];
    }
    const nico = (s.aliados || []).find(a => a.tipo === 'perdido');
    const guia = nico && nico.guia && s.jugadores.find(j => j.id === nico.guia);
    return [guia ? `🤝 ${guia.nombre} lleva a Nico de la mano` : '🧒 Nico está solo: poneos a su lado y llevadlo de la mano', '🏰 Llevadlo hasta el castillo', plazo];
  }
};

export const AVENTURAS = { AVE01: dragon, AVE02: dementores, AVE03: aranas, AVE04: castillo, AVE05: rescate };

export { anotarEntrada };
