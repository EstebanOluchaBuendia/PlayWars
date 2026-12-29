// Actividades de los 16 lugares (LUG01…LUG16): un manejador por identificador.
// Cada manejador valida y devuelve la función que aplica la actividad.

import { registrar, tirar } from '../nucleo.js';
import { barajar } from '../azar.js';
import { sectorDe, centroDe } from '../mapa.js';
import { curar, recuperarMagia, viajar, robarCriatura } from '../combate.js';
import { prepararEnvio } from './magia.js';

const mirar = (n, ambito, origen, extra = {}) => (c, j) => () => {
  c.s.cola.push({ t: 'mirar', j: j.id, n, ambito, origen, ...extra });
};

const viaje = clave => (c, j) => () => viajar(c, j, c.cat.config[clave]);

export const LUGARES = {
  LUG01: mirar(2, 'bosque', 'Bosque Prohibido'),
  LUG02: (c, j) => () => {
    recuperarMagia(j, 1);
    registrar(c, `🌿 ${j.nombre} recupera 1 de magia`);
    c.s.cola.push({ t: 'mirar', j: j.id, n: 1, ambito: 'sala', sala: 2, origen: 'Claro del bosque' });
  },
  LUG03: (c, j) => () => {
    const r = tirar(c, 'Lago');
    c.s.cola.push({ t: 'mirar', j: j.id, n: r >= 4 ? 2 : 1, ambito: 'cualquiera', origen: 'Lago' });
  },
  LUG04: viaje('lago'),
  LUG05: (c, j) => () => {
    curar(j, 1); recuperarMagia(j, 1);
    registrar(c, `🌱 ${j.nombre} recupera 1 corazón y 1 magia`);
  },
  LUG06: mirar(1, 'exterior', 'Terrenos'),
  LUG07: viaje('embarcadero'),
  LUG08: (c, j, params) => prepararEnvio(c, j, params && params.carta, params && params.a, { adyacente: false }),
  LUG09: mirar(2, 'cualquiera', 'Biblioteca'),
  LUG10: (c, j) => () => {
    const presentes = c.s.jugadores.filter(a => a.activo && sectorDe(c.cat, a.x, a.y) === 10);
    for (const a of presentes) { curar(a, 1); recuperarMagia(a, 1); }
    registrar(c, `🍽️ Recuperan 1 corazón y 1 magia: ${presentes.map(a => a.nombre).join(', ')}`);
  },
  LUG11: (c, j) => () => {
    curar(j, j.vidaMax);
    registrar(c, `🏥 ${j.nombre} recupera toda su vida`);
  },
  LUG12: (c, j) => () => { c.s.cola.push({ t: 'encantamientos', j: j.id }); },
  LUG13: (c, j) => () => {
    const centro = centroDe(c.cat, c.cat.config.mazmorras);
    robarCriatura(c, { ...centro, sector: c.cat.config.mazmorras });
  },
  LUG14: (c, j) => () => { c.s.cola.push({ t: 'menesteres', j: j.id }); },
  LUG15: (c, j) => () => {
    const { s } = c;
    if (s.mazoEventos.length < 2 && s.descarteEventos.length) {
      s.mazoEventos.push(...barajar(s.rng, s.descarteEventos));
      s.descarteEventos = [];
    }
    s.eventosConocidos = Math.min(2, s.mazoEventos.length);
    const nombres = s.mazoEventos.slice(0, 2).map(id => c.cat.eventos[id].nombre);
    registrar(c, `🔭 ${j.nombre} ve los próximos acontecimientos: ${nombres.join(' y ') || 'ninguno'}`);
  },
  LUG16: viaje('biblioteca')
};
