// Motor de WizzWars: reglas puras sobre un estado serializable.
//   const motor = crearMotor(catalogo)
//   motor.nuevaPartida({ jugadores, semilla, aventura?, prueba? }) → { estado, hechos }
//   motor.aplicar(estado, accion) → { estado, hechos } o { estado (intacto), hechos: [], error }
// El estado de entrada nunca se modifica.

import { crearContexto, ErrorRegla, FinPartida } from './nucleo.js';
import { estadoVacio, prepararMesa, validarEstado, completarEstado, VERSION } from './partida.js';
import { escucharCopa } from './efectos/copa.js';
import { aOscuras } from './mapa.js';
import { reglas } from './nucleo.js';
import { procesar } from './flujo.js';
import { ACCIONES } from './acciones.js';
import { AVENTURAS } from './efectos/aventuras.js';
import { escucharSecundaria, SECUNDARIAS } from './efectos/secundarias.js';
import { EVENTOS } from './efectos/eventos.js';
import { LUGARES } from './efectos/lugares.js';
import { CARTAS, alcanceDe } from './efectos/magia.js';
import { planCriatura, detectables, alcanceAtaque } from './criaturas.js';
import { rutaEstudiante, explorarEstudiante, hayVision, manhattan, sectorDe, sectorDeActividad, pasoAbierto, junto, distanciaPaso, vePaso, pasosJunto } from './mapa.js';
import { candidatosMirar } from './exploracion.js';

const copiar = typeof structuredClone === 'function' ? structuredClone : x => JSON.parse(JSON.stringify(x));

export function crearMotor(cat) {
  function contexto(s) {
    const mision = AVENTURAS[s.mision.id];
    return crearContexto(s, cat, {
      mision,
      escucharCopa,
      escucharSecundaria,
      escucharMision: (c, h) => { if (mision.escuchar) mision.escuchar(c, h); },
      candidatoMision: mision.candidato ? (c, p) => mision.candidato(c, p) : null
    });
  }

  function ejecutar(estado, fn) {
    const s = completarEstado(cat, copiar(estado));
    const c = contexto(s);
    try {
      fn(c);
      procesar(c);
    } catch (e) {
      if (e instanceof FinPartida) return { estado: s, hechos: c.hechos };
      if (e instanceof ErrorRegla) return { estado, hechos: [], error: e.message };
      throw e;
    }
    return { estado: s, hechos: c.hechos };
  }

  function nuevaPartida(opciones) {
    const s = estadoVacio(cat, opciones);
    const c = contexto(s);
    try {
      prepararMesa(c, opciones);
      procesar(c);
    } catch (e) {
      if (!(e instanceof FinPartida)) throw e;
    }
    return { estado: s, hechos: c.hechos };
  }

  function aplicar(estado, accion) {
    if (!accion || !ACCIONES[accion.tipo]) return { estado, hechos: [], error: 'Acción desconocida' };
    return ejecutar(estado, c => ACCIONES[accion.tipo](c, accion));
  }

  // ¿Es válida? (sin conservar el resultado). El registro no influye: se omite para ir más rápido.
  function probar(estado, accion) {
    const r = aplicar({ ...estado, registro: [] }, accion);
    return r.error ? { valida: false, motivo: r.error } : { valida: true };
  }

  // ---------- Consultas para la interfaz (no modifican nada) ----------
  const consultas = {
    ruta: (s, x, y) => {
      const j = s.turno && s.jugadores.find(k => k.id === s.turno.jugador);
      if (!j) return { motivo: 'No es el turno de nadie' };
      return rutaEstudiante(s, cat, j, x, y, s.turno.movimiento);
    },
    alcanzables: s => {
      const j = s.turno && s.jugadores.find(k => k.id === s.turno.jugador);
      if (!j || !s.turno.movimiento) return new Set();
      const { dist } = explorarEstudiante(s, cat, j, s.turno.movimiento);
      return new Set([...dist.keys()]);
    },
    planCriatura: (s, id) => {
      const k = s.criaturas.find(x => x.id === id);
      return k ? planCriatura(contexto(s), k) : null;
    },
    detectables: (s, id) => {
      const k = s.criaturas.find(x => x.id === id);
      return k ? detectables(contexto(s), k).map(j => j.id) : [];
    },
    alcanceAtaque: (s, id) => {
      const k = s.criaturas.find(x => x.id === id);
      return k ? alcanceAtaque(contexto(s), cat.criaturas[k.tipo]) : 0;
    },
    alcanceHechizo: (s, tipoCarta) => alcanceDe(contexto(s), cat.magia[tipoCarta]),
    vision: (s, a, b) => hayVision(s, cat, a, b),
    infoMision: s => AVENTURAS[s.mision.id].info(s, cat),
    candidatosMirar: (s, filtro) => candidatosMirar(contexto(s), filtro),
    candidatoMision: (s, punto) => !!(AVENTURAS[s.mision.id].candidato && AVENTURAS[s.mision.id].candidato(contexto(s), punto)),
    sectorDe: (x, y) => sectorDe(cat, x, y),
    sectorDeActividad: (s, x, y) => sectorDeActividad(s, cat, x, y),
    junto: (s, a, b) => junto(s, cat, a, b),
    distanciaPaso: (desde, i) => distanciaPaso(cat, desde, i),
    vePaso: (s, desde, i) => vePaso(s, cat, desde, i),
    pasosJunto: (x, y) => pasosJunto(cat, x, y),
    pasoAbierto: (s, i) => pasoAbierto(s, cat, i),
    aOscuras: (s, sector) => aOscuras(s, cat, sector),
    reglas: s => reglas(contexto(s)),
    manhattan
  };

  // Identificadores de catálogo sin manejador (debe estar vacío)
  function cobertura() {
    const falta = [];
    for (const d of cat.listaMagia) if (!CARTAS[d.id]) falta.push(d.id);
    for (const d of cat.listaEventos) if (!EVENTOS[d.id]) falta.push(d.id);
    for (const d of Object.values(cat.lugares)) if (!LUGARES[d.id]) falta.push(d.id);
    for (const d of cat.listaSecundarias) if (!SECUNDARIAS[d.id]) falta.push(d.id);
    for (const d of cat.listaAventuras) if (!AVENTURAS[d.id]) falta.push(d.id);
    return falta;
  }

  return {
    cat, VERSION, nuevaPartida, aplicar, probar, consultas, cobertura,
    validar: s => validarEstado(cat, s),
    completar: s => completarEstado(cat, s),
    _interno: { contexto, procesar, ejecutar }
  };
}
