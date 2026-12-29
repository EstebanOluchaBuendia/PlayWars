// Piezas comunes del motor: contexto de una acción, errores, registro, hechos y tiradas.

import { entero } from './azar.js';

// Una regla impide la acción: el estado vuelve intacto.
export class ErrorRegla extends Error {}

// La partida ha terminado: se conserva todo lo ocurrido hasta ese momento.
export class FinPartida extends Error {}

export const fallo = mensaje => { throw new ErrorRegla(mensaje); };

// Contexto de una acción: estado (copia de trabajo), catálogo, hechos públicos y oyentes.
// Los oyentes (misión y secundaria) se enganchan aquí para evitar dependencias circulares.
export function crearContexto(s, cat, ganchos) {
  return { s, cat, hechos: [], ...ganchos };
}

export const nombreFase = (cat, fase) => cat.config.fases[fase];

export function registrar(c, texto, tipo = 'info') {
  const { s } = c;
  s.registro.push({ n: s.registro.length + 1, dia: s.dia, fase: s.fase, texto, tipo });
}

// Reglas de esta partida: duración (días y plazos) y dificultad, elegidas al prepararla.
export function reglas(c) {
  const { s, cat } = c;
  const r = s.reglas || {};
  const duracion = cat.config.duraciones[r.duracion] ? r.duracion : 'normal';
  const dificultad = cat.config.dificultades[r.dificultad] ? r.dificultad : 'normal';
  const d = cat.config.duraciones[duracion], f = cat.config.dificultades[dificultad];
  return { ...d, ...f, duracion, dificultad, nombreDuracion: d.nombre, nombreDificultad: f.nombre };
}

// Hecho público: se guarda para la interfaz y lo escuchan copa, misión y secundaria una sola vez.
export function emitir(c, hecho) {
  c.hechos.push(hecho);
  if (c.s.resultado) return;
  if (c.escucharCopa) c.escucharCopa(c, hecho);
  if (c.escucharSecundaria) c.escucharSecundaria(c, hecho);
  if (c.escucharMision) c.escucharMision(c, hecho);
}

// Tirada de 1D6 registrada. En modo de prueba se pueden forzar los resultados.
export function tirar(c, motivo) {
  const { s } = c;
  let valor;
  if (s.prueba && s.prueba.dados && s.prueba.dados.length) valor = s.prueba.dados.shift();
  else valor = 1 + entero(s.rng, 6);
  s.estadisticas.tiradas++;
  registrar(c, `🎲 ${motivo}: ${valor}`, 'dado');
  emitir(c, { tipo: 'tirada', motivo, valor });
  return valor;
}

export const azarEntero = (c, n) => entero(c.s.rng, n);

export const jugadorPorId = (s, id) => s.jugadores.find(j => j.id === id) || null;
export const criaturaPorId = (s, id) => s.criaturas.find(k => k.id === id) || null;
export const jugadorActivo = s => (s.turno ? jugadorPorId(s, s.turno.jugador) : null);

// Efectos con duración (acontecimientos): duran hasta el final de la segunda ronda contando la actual.
export const efectoActivo = (s, id) => s.efectos.find(e => e.id === id) || null;

export function anadirEfecto(c, id, datos = {}, rondas = 2) {
  c.s.efectos.push({ id, vence: c.s.ronda + rondas - 1, datos });
}

export function terminar(c, victoria, motivo) {
  const { s } = c;
  if (s.resultado) throw new FinPartida();
  s.resultado = { victoria, motivo, dia: s.dia, fase: s.fase };
  s.pendiente = null;
  s.cola = [];
  registrar(c, (victoria ? '🏆 ¡Victoria! ' : '💀 Derrota. ') + motivo, victoria ? 'victoria' : 'derrota');
  c.hechos.push({ tipo: victoria ? 'victoria' : 'derrota', motivo });
  throw new FinPartida();
}

export const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor));
