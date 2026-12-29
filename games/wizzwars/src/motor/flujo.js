// Flujo de la partida mediante una cola de tareas serializable.
// Rondas: apertura (amanecer/anochecer, secundaria, hitos, acontecimiento) → turnos → criaturas → cierre.
// Las decisiones (descartar, reaccionar, elegir fichas o cartas) suspenden la cola hasta que se resuelven.

import { barajar } from './azar.js';
import { registrar, emitir, tirar, efectoActivo, nombreFase, criaturaPorId, jugadorPorId } from './nucleo.js';
import { tieneEquipo, revisarCapacidad } from './cartas.js';
import { activarCriatura } from './criaturas.js';
import { perderVida, reintentarAplazadas } from './combate.js';
import { candidatosMirar, mirarPuntos, AMBITOS } from './exploracion.js';
import { ejecutarEvento } from './efectos/eventos.js';
import { centroDe, sueloLibreCercano } from './mapa.js';

const LIMITE_TAREAS = 20000;

export function procesar(c) {
  const { s } = c;
  let vueltas = 0;
  while (!s.resultado && !s.pendiente && s.cola.length) {
    if (++vueltas > LIMITE_TAREAS) throw new Error('La cola de tareas no termina');
    const tarea = s.cola.shift();
    TAREAS[tarea.t](c, tarea);
  }
}

function filtroAmbito(c, t) {
  if (t.puntos) return AMBITOS.lista(t.puntos);
  if (t.ambito === 'sala') return AMBITOS.sala(t.sala);
  return AMBITOS[t.ambito] || AMBITOS.cualquiera;
}

const TAREAS = {
  ronda: c => iniciarRonda(c),

  amanecer: c => {
    const { s, cat } = c;
    if (s.dia > 1) {
      for (const j of s.jugadores.filter(x => !x.activo)) {
        const centro = centroDe(cat, cat.config.enfermeria);
        const pos = sueloLibreCercano(s, cat, centro.x, centro.y);
        if (!pos) continue;
        Object.assign(j, { activo: true, x: pos.x, y: pos.y, vida: j.vidaMax });
        if (!j.visitados.includes(cat.config.enfermeria)) j.visitados.push(cat.config.enfermeria);
        registrar(c, `🏥 ${j.nombre} reaparece en la enfermería con toda su vida`);
        emitir(c, { tipo: 'reaparece', jugadorReaparece: j.id, x: pos.x, y: pos.y });
      }
    }
    for (const j of s.jugadores) j.magia = j.magiaMax;
    s.actividadesHoy = {};
    s.rastreosHoy = [];
    s.pasos.forEach(p => { p.maldito = false; });
    if (s.dia > 1 && s.secundaria && s.mazoSecundarias.length) s.cola.unshift({ t: 'ofrecerSecundaria' });
  },

  ofrecerSecundaria: c => { c.s.pendiente = { tipo: 'secundaria' }; },

  hitos: c => { if (c.mision.hito) c.mision.hito(c); },

  evento: c => {
    const { s } = c;
    if (!s.mazoEventos.length) {
      s.mazoEventos = barajar(s.rng, s.descarteEventos);
      s.descarteEventos = [];
      registrar(c, '🔀 Se barajan los acontecimientos');
    }
    if (!s.mazoEventos.length) return;
    const id = s.mazoEventos.shift();
    s.eventosConocidos = Math.max(0, s.eventosConocidos - 1);
    s.descarteEventos.push(id);
    emitir(c, { tipo: 'evento', evento: id });
    ejecutarEvento(c, id);
  },

  primerTurno: c => {
    const i = c.s.jugadores.findIndex(j => j.activo);
    if (i >= 0) iniciarTurno(c, i);
    else {
      registrar(c, 'No hay estudiantes en el tablero: actúan las criaturas', 'aviso');
      c.s.cola.push({ t: 'criaturas' }, { t: 'finRonda' });
    }
  },

  siguiente: c => {
    const { s } = c;
    const i = s.jugadores.findIndex((j, n) => n > s.asiento && j.activo);
    if (i >= 0) iniciarTurno(c, i);
    else s.cola.push({ t: 'criaturas' }, { t: 'finRonda' });
  },

  criaturas: (c, t) => {
    const { s } = c;
    if (!t.ids) {
      s.subfase = 'criaturas';
      s.asiento = -1;
      t.ids = s.criaturas.slice().sort((a, b) => a.orden - b.orden).map(k => k.id);
      if (t.ids.length) registrar(c, '👹 Actúan las criaturas', 'fase');
    }
    while (t.ids.length) {
      const k = criaturaPorId(s, t.ids.shift());
      if (!k) continue;
      if (activarCriatura(c, k) === 'pausa') {
        s.cola.unshift(t);
        return;
      }
    }
  },

  finRonda: c => {
    const { s } = c;
    // Plazos, efectos vencidos y reloj
    if (c.mision.plazo) c.mision.plazo(c);
    const vencidos = s.efectos.filter(e => e.vence <= s.ronda);
    s.efectos = s.efectos.filter(e => e.vence > s.ronda);
    for (const e of vencidos) registrar(c, `⌛ Termina: ${c.cat.eventos[e.id].nombre}`);
    s.fase++;
    if (s.fase >= c.cat.config.fases.length) { s.fase = 0; s.dia++; }
    s.ronda++;
    s.cola.push({ t: 'ronda' });
  },

  capacidad: (c, t) => revisarCapacidad(c, jugadorPorId(c.s, t.j)),

  mirar: (c, t) => {
    const { s } = c;
    const j = jugadorPorId(s, t.j);
    const lista = candidatosMirar(c, filtroAmbito(c, t));
    if (!lista.length) { registrar(c, `${t.origen}: no quedan fichas ocultas que mirar`); return; }
    // Si faltan objetivos se usan los disponibles
    if (lista.length <= t.n) { mirarPuntos(c, j, lista, t.origen); return; }
    s.pendiente = { tipo: 'mirar', jugador: j.id, n: t.n, candidatos: lista, origen: t.origen };
  },

  tinta: (c, t) => {
    const j = jugadorPorId(c.s, t.j);
    if (j.activo) perderVida(c, j, 1, 'Trampa de tinta');
  },

  encantamientos: (c, t) => {
    const { s } = c;
    if (s.mazoMagia.length < 3 && s.descarteMagia.length) {
      s.mazoMagia.push(...barajar(s.rng, s.descarteMagia));
      s.descarteMagia = [];
    }
    const cartas = s.mazoMagia.slice(0, 3);
    if (!cartas.length) { registrar(c, 'Encantamientos: no quedan cartas mágicas'); return; }
    if (cartas.length === 1) { s.conocidas.magiaArriba = [cartas[0]]; return; }
    s.pendiente = { tipo: 'carta', motivo: 'encantamientos', jugador: t.j, opciones: cartas };
  },

  menesteres: (c, t) => {
    const { s, cat } = c;
    const consumibles = s.descarteMagia.filter(k => cat.magia[s.cartas[k]].tipo === 'consumible');
    if (!consumibles.length) { registrar(c, 'Sala de los Menesteres: no hay consumibles en el descarte'); return; }
    // Una opción por tipo de carta
    const porTipo = [...new Map(consumibles.map(k => [s.cartas[k], k])).values()];
    s.pendiente = { tipo: 'carta', motivo: 'menesteres', jugador: t.j, opciones: porTipo };
  }
};

export function iniciarRonda(c) {
  const { s, cat } = c;
  s.subfase = 'apertura';
  s.turno = null;
  registrar(c, `☀️ Día ${s.dia} · ${nombreFase(cat, s.fase)}`, 'fase');
  emitir(c, { tipo: 'ronda', dia: s.dia, fase: s.fase });
  reintentarAplazadas(c);
  const tareas = [];
  if (s.fase === 0) tareas.push({ t: 'amanecer' });
  tareas.push({ t: 'hitos' });
  if (cat.config.eventos.includes(s.fase)) tareas.push({ t: 'evento' });
  tareas.push({ t: 'primerTurno' });
  s.cola.unshift(...tareas);
}

export function iniciarTurno(c, asiento) {
  const { s } = c;
  const j = s.jugadores[asiento];
  s.asiento = asiento;
  s.subfase = 'turno';
  if (j.magia < j.magiaMax) j.magia++;
  const dado = tirar(c, `Movimiento de ${j.nombre}`);
  let pasos = dado + 3;
  if (tieneEquipo(s, j, 'MAG16')) pasos += 2;
  if (efectoActivo(s, 'EVE03')) pasos += 2;
  if (efectoActivo(s, 'EVE04')) pasos -= 1;
  pasos = Math.max(0, pasos);
  s.turno = {
    jugador: j.id, dado, movimiento: pasos, inicial: pasos, interaccion: true,
    pasosGastados: 0, varita: false, llaveMaestra: false, hechizos: 0
  };
  registrar(c, `▶️ Turno de ${j.nombre}: ${pasos} pasos`, 'turno');
  emitir(c, { tipo: 'inicioTurno', jugadorTurno: j.id, dado, pasos });
}
