// Cargador de datos y utilidades para las pruebas en Node.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crearCatalogo, ARCHIVOS, BORDE } from '../src/motor/catalogo.js';
import { crearMotor } from '../src/motor/motor.js';
import { sectorDe, borde } from '../src/motor/mapa.js';

const base = fileURLToPath(new URL('../data/', import.meta.url));
export const datos = Object.fromEntries(ARCHIVOS.map(n => [n, JSON.parse(readFileSync(base + n + '.json', 'utf8'))]));
export const cat = crearCatalogo(datos);
export const motor = crearMotor(cat);

// Casa Verde: su habilidad (2 pasos más) solo se activa a mano, así que no altera las pruebas
export const jugadores = n => Array.from({ length: n }, () => ({ nombre: '', casa: 'verde' }));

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

// ---------- Casillas del mapa ----------
// Las pruebas buscan sus casillas en los datos del mapa en lugar de llevar coordenadas fijas,
// para que sigan valiendo si se redibuja el castillo.
const V4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const libre = (x, y) => cat.mapa.filas[y]?.[x] === '.';
export const sector = (x, y) => sectorDe(cat, x, y);
export const centro = n => { const [x, y] = cat.mapa.centros[n - 1]; return { x, y }; };
// Borde sin muro ni paso: dentro de un mismo sector
const abierto = (x, y, dx, dy) => { const b = borde(cat, x, y, dx, dy); return b === BORDE.LIBRE || b === BORDE.INTERIOR; };
export const muro = (x, y, dx, dy) => borde(cat, x, y, dx, dy) === BORDE.MURO;
// Primer mueble de un tipo (con una condición opcional)
export const mueble = (tipo, filtro = () => true) => cat.mapa.puntos.find(p => p.tipo === tipo && filtro(p)).id;

// Casillas de suelo libre en orden de lectura
export function casillas(filtro = () => true) {
  const r = [];
  for (let y = 0; y < cat.mapa.alto; y++) for (let x = 0; x < cat.mapa.ancho; x++) if (libre(x, y) && filtro(x, y)) r.push({ x, y });
  return r;
}

// Casilla libre que comparte lado con el mueble de un punto
export function junto(id) {
  const p = cat.mapa.puntoPorId[id];
  for (const [dx, dy] of V4) if (libre(p.x + dx, p.y + dy) && !muro(p.x, p.y, dx, dy)) return { x: p.x + dx, y: p.y + dy };
  throw new Error(`El mueble ${id} no tiene ningún lado libre`);
}

// Distancia a pie desde una casilla, sin salir de su sector ni pisar muebles
export function distancias(desde) {
  const d = new Map([[cat.mapa.clave(desde.x, desde.y), 0]]);
  let frente = [desde];
  for (let n = 1; frente.length; n++) {
    const sig = [];
    for (const c of frente) for (const [dx, dy] of V4) {
      const x = c.x + dx, y = c.y + dy, k = cat.mapa.clave(x, y);
      if (libre(x, y) && !d.has(k) && abierto(c.x, c.y, dx, dy)) { d.set(k, n); sig.push({ x, y }); }
    }
    frente = sig;
  }
  return d;
}

export function aDistancia(desde, n, evitar = []) {
  const d = distancias(desde);
  const c = casillas((x, y) => d.get(cat.mapa.clave(x, y)) === n && !evitar.some(e => e.x === x && e.y === y))[0];
  if (!c) throw new Error(`No hay casillas a ${n} pasos de ${desde.x},${desde.y}`);
  return c;
}

// n casillas libres seguidas en línea recta y en el mismo sector (opcionalmente, uno concreto)
export function enLinea(n, enSector = null) {
  for (const c of casillas()) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const linea = Array.from({ length: n }, (_, i) => ({ x: c.x + dx * i, y: c.y + dy * i }));
    const s = sector(c.x, c.y);
    if ((enSector === null || s === enSector) && linea.every((q, i) => libre(q.x, q.y) && sector(q.x, q.y) === s && (i === 0 || abierto(q.x - dx, q.y - dy, dx, dy)))) return linea;
  }
  throw new Error(`No hay ${n} casillas libres en línea${enSector ? ' en el sector ' + enSector : ''}`);
}

// Las dos casillas que une un paso
export const ladosPaso = p => [{ x: p.x, y: p.y }, { x: p.x2, y: p.y2 }];

// Una entrada al castillo con n casillas libres en línea recta hacia dentro
export function entradaCastillo(n) {
  for (const p of cat.mapa.pasos.filter(x => x.entrada)) {
    const dx = p.dentro.x - p.fuera.x, dy = p.dentro.y - p.fuera.y;
    const dentro = Array.from({ length: n }, (_, i) => ({ x: p.dentro.x + dx * i, y: p.dentro.y + dy * i }));
    if (dentro.every((q, i) => libre(q.x, q.y) && (i === 0 || abierto(q.x - dx, q.y - dy, dx, dy)))) return { paso: p, fuera: p.fuera, dentro };
  }
  throw new Error(`Ninguna entrada al castillo tiene ${n} casillas libres en línea`);
}
