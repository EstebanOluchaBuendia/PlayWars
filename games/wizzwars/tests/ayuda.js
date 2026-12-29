// Cargador de datos y utilidades para las pruebas en Node.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crearCatalogo, ARCHIVOS } from '../src/motor/catalogo.js';
import { crearMotor } from '../src/motor/motor.js';

const base = fileURLToPath(new URL('../data/', import.meta.url));
export const datos = Object.fromEntries(ARCHIVOS.map(n => [n, JSON.parse(readFileSync(base + n + '.json', 'utf8'))]));
export const cat = crearCatalogo(datos);
export const motor = crearMotor(cat);

export const jugadores = n => Array.from({ length: n }, () => ({ nombre: '', casa: 'roja' }));

export function partida(opciones = {}) {
  const { estado } = motor.nuevaPartida({ jugadores: jugadores(opciones.n || 1), semilla: 'prueba', prueba: true, ...opciones });
  return estado;
}

// Aplica y exige que no haya error
export function hacer(estado, accion) {
  const r = motor.aplicar(estado, accion);
  if (r.error) throw new Error(`${accion.tipo}: ${r.error}`);
  return r.estado;
}

// Modifica una copia del estado con una función (para preparar situaciones)
export function con(estado, fn) {
  const s = structuredClone(estado);
  fn(s);
  return s;
}
