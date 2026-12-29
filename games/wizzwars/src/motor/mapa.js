// Geometría del plano: casillas, bordes (muros y pasos), sectores, ocupación, visión y caminos.
// Las paredes van entre casillas. Funciones puras sobre (estado, catálogo). No modifican nada.

import { BORDE } from './catalogo.js';

export const DIRECCIONES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // norte, este, sur, oeste

export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// Tipo de casilla: «.» suelo · «F» mueble con ficha · «m» mesa o cama · «~» agua · «#» macizo · «,» fuera
export function tipoCelda(cat, x, y) {
  const { filas, ancho, alto } = cat.mapa;
  if (x < 0 || y < 0 || x >= ancho || y >= alto) return ',';
  return filas[y][x];
}

// Tapan la vista: macizos, fuera del mapa y muebles con ficha. El agua, las mesas y las camas no.
export const celdaOpaca = t => t === '#' || t === ',' || t === 'F';

// Sector (1–16) de una casilla, o 0 si es maciza o está fuera del mapa.
export function sectorDe(cat, x, y) {
  const { ancho, alto, sectorPorCelda } = cat.mapa;
  if (x < 0 || y < 0 || x >= ancho || y >= alto) return 0;
  return sectorPorCelda[y * ancho + x];
}

export const esExterior = sector => sector >= 1 && sector <= 8;
export const esCastillo = sector => sector >= 9 && sector <= 16;
export const esBosque = sector => sector === 1 || sector === 2;

export function centroDe(cat, sector) {
  const [x, y] = cat.mapa.centros[sector - 1];
  return { x, y };
}

// ---------- Bordes ----------
// Código del borde entre (x, y) y (x+dx, y+dy): BORDE.* (negativo) o el índice del paso (≥ 0).
export function borde(cat, x, y, dx, dy) {
  const { ancho, alto, bordeE, bordeS } = cat.mapa;
  const nx = x + dx, ny = y + dy;
  if (x < 0 || y < 0 || x >= ancho || y >= alto || nx < 0 || ny < 0 || nx >= ancho || ny >= alto) return BORDE.MURO;
  if (dx === 1) return bordeE[y * ancho + x];
  if (dx === -1) return bordeE[y * ancho + nx];
  if (dy === 1) return bordeS[y * ancho + x];
  return bordeS[ny * ancho + x];
}

// Índice del paso entre dos casillas contiguas, o -1.
export function pasoEntre(cat, a, b) {
  if (manhattan(a, b) !== 1) return -1;
  const k = borde(cat, a.x, a.y, b.x - a.x, b.y - a.y);
  return k >= 0 ? k : -1;
}

// Pasos que tienen esta casilla a uno de sus lados.
export function pasosJunto(cat, x, y) {
  const lista = [];
  for (const [dx, dy] of DIRECCIONES) {
    const k = borde(cat, x, y, dx, dy);
    if (k >= 0) lista.push(k);
  }
  return lista;
}

// Nombre de un paso para los mensajes: «entre Biblioteca y Gran Comedor»
export function describirPaso(cat, i) {
  const [a, b] = cat.mapa.pasos[i].une;
  return `entre ${cat.lugarPorSector[a].lugar} y ${cat.lugarPorSector[b].lugar}`;
}

// Las dos casillas de un paso
export const ladosPaso = p => [{ x: p.x, y: p.y }, { x: p.x2, y: p.y2 }];

// Distancia a un paso: 1 desde cualquiera de sus dos casillas (como estar al lado de una puerta).
export function distanciaPaso(cat, desde, i) {
  const p = cat.mapa.pasos[i];
  return 1 + Math.min(...ladosPaso(p).map(l => manhattan(desde, l)));
}

export const puntoEn = (cat, x, y) => cat.mapa.puntoPorCelda.get(cat.mapa.clave(x, y)) || null;

// ---------- Ocupación ----------

export function jugadorEn(s, x, y) {
  return s.jugadores.find(j => j.activo && j.x === x && j.y === y) || null;
}

export function criaturaEn(s, x, y) {
  return s.criaturas.find(c => c.x === x && c.y === y) || null;
}

// Acompañantes: el compañero perdido de la aventura y las criaturas amigas.
export function aliadoEn(s, x, y) {
  return (s.aliados || []).find(a => a.x === x && a.y === y) || null;
}

export const hayPiezaEn = (s, x, y) => !!(jugadorEn(s, x, y) || criaturaEn(s, x, y) || aliadoEn(s, x, y));

// ---------- Oscuridad ----------
// De noche, los lugares de fuera quedan a oscuras; algunos (las mazmorras) lo están siempre.
export function aOscuras(s, cat, sector) {
  const o = cat.config.oscuridad;
  if (!o || !sector) return false;
  if (o.siempre.includes(sector)) return true;
  return o.fases.includes(s.fase) && o.sectoresNoche.includes(sector);
}

// ---------- Pasos ----------

export function pasoAbierto(s, cat, i) {
  const def = cat.mapa.pasos[i];
  const e = s.pasos[i];
  if (e.maldito || e.roto) return false;
  switch (def.tipo) {
    case 'camino':
    case 'abierta':
      return true;
    case 'cerrada':
    case 'agrietado':
      return !!e.abierto;
    case 'secreta':
      return !!e.revelado;
    case 'nocturna':
      return s.fase >= 2; // abierta en noche y medianoche
    default:
      return false;
  }
}

// Puertas que el espectro cruza sin abrir: cerraduras, la puerta nocturna, los pasos malditos y los derrumbados.
export function esPuertaCerrada(s, cat, i) {
  if (pasoAbierto(s, cat, i)) return false;
  const def = cat.mapa.pasos[i];
  return def.tipo === 'cerrada' || def.tipo === 'nocturna' || !!s.pasos[i].maldito || !!s.pasos[i].roto;
}

// ¿Está libre el borde entre (x, y) y su vecina en (dx, dy)? Los muros cortan; los pasos, si están cerrados.
export function cruzable(s, cat, x, y, dx, dy) {
  const k = borde(cat, x, y, dx, dy);
  if (k === BORDE.MURO) return false;
  if (k >= 0) return pasoAbierto(s, cat, k);
  return true;
}

// ¿Se puede pisar esta casilla (sin contar piezas)?
export function suelo(s, cat, x, y) {
  return tipoCelda(cat, x, y) === '.';
}

// Dos casillas contiguas sin muro ni paso cerrado entre ellas (explorar, entregar, golpear…).
export function junto(s, cat, a, b) {
  return manhattan(a, b) === 1 && cruzable(s, cat, a.x, a.y, b.x - a.x, b.y - a.y);
}

// Sector cuyo centro es esta casilla o está junto a ella (para activar actividades).
export function sectorDeActividad(s, cat, x, y) {
  for (let i = 0; i < 16; i++) {
    const [cx, cy] = cat.mapa.centros[i];
    if ((cx === x && cy === y) || junto(s, cat, { x, y }, { x: cx, y: cy })) return i + 1;
  }
  return 0;
}

// ---------- Visión ----------
// Recorre las casillas que cruza la línea entre centros. Tapan los macizos, los muebles con ficha,
// los muros y los pasos cerrados; las figuras, el agua y las mesas no. Al pasar justo por una
// esquina solo se corta si los dos rodeos están tapados. El destino puede ser opaco (un mueble).
function bordeOpaco(s, cat, x, y, dx, dy) {
  const k = borde(cat, x, y, dx, dy);
  if (k === BORDE.MURO) return true;
  return k >= 0 && !pasoAbierto(s, cat, k);
}

export function hayVision(s, cat, a, b) {
  let x = a.x, y = a.y;
  const nx = Math.abs(b.x - a.x), ny = Math.abs(b.y - a.y);
  const sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
  const esDestino = (cx, cy) => cx === b.x && cy === b.y;
  const opacaEn = (cx, cy) => !esDestino(cx, cy) && celdaOpaca(tipoCelda(cat, cx, cy));
  let ix = 0, iy = 0;
  while (ix < nx || iy < ny) {
    const cmp = (2 * ix + 1) * ny - (2 * iy + 1) * nx;
    if (cmp === 0) {
      // Por la esquina: rodeo por la casilla en x o por la casilla en y
      const porX = !bordeOpaco(s, cat, x, y, sx, 0) && !opacaEn(x + sx, y) && !bordeOpaco(s, cat, x + sx, y, 0, sy);
      const porY = !bordeOpaco(s, cat, x, y, 0, sy) && !opacaEn(x, y + sy) && !bordeOpaco(s, cat, x, y + sy, sx, 0);
      if (!porX && !porY) return false;
      x += sx; y += sy; ix++; iy++;
    } else if (cmp < 0) {
      if (bordeOpaco(s, cat, x, y, sx, 0)) return false;
      x += sx; ix++;
    } else {
      if (bordeOpaco(s, cat, x, y, 0, sy)) return false;
      y += sy; iy++;
    }
    if (esDestino(x, y)) return true;
    if (opacaEn(x, y)) return false;
  }
  return true;
}

// Se ve un paso si se ve alguna de sus dos casillas.
export function vePaso(s, cat, desde, i) {
  return ladosPaso(cat.mapa.pasos[i]).some(l => hayVision(s, cat, desde, l));
}

// ---------- Portales de los acontecimientos (solo estudiantes) ----------

export function portales(s, cat) {
  const lista = [];
  for (const e of s.efectos) {
    if (e.datos && e.datos.portal) {
      const [a, b] = e.datos.portal;
      lista.push([centroDe(cat, a), centroDe(cat, b)]);
    }
  }
  return lista;
}

// ---------- Caminos de estudiantes ----------
// Pueden atravesar compañeros pero no criaturas. Devuelve distancias y predecesores.
export function explorarEstudiante(s, cat, desde, limite = Infinity) {
  const { clave } = cat.mapa;
  const dist = new Map([[clave(desde.x, desde.y), 0]]);
  const prev = new Map();
  const cola = [desde];
  const enlaces = portales(s, cat);
  for (let i = 0; i < cola.length; i++) {
    const p = cola[i];
    const d = dist.get(clave(p.x, p.y));
    if (d >= limite) continue;
    const vecinos = [];
    for (const [dx, dy] of DIRECCIONES) if (cruzable(s, cat, p.x, p.y, dx, dy)) vecinos.push({ x: p.x + dx, y: p.y + dy });
    for (const [a, b] of enlaces) {
      // Un portal no se puede usar si el otro extremo está ocupado
      if (a.x === p.x && a.y === p.y && !hayPiezaEn(s, b.x, b.y)) vecinos.push({ ...b, portal: true });
      if (b.x === p.x && b.y === p.y && !hayPiezaEn(s, a.x, a.y)) vecinos.push({ ...a, portal: true });
    }
    for (const v of vecinos) {
      const k = clave(v.x, v.y);
      if (dist.has(k)) continue;
      if (!suelo(s, cat, v.x, v.y) || criaturaEn(s, v.x, v.y)) continue;
      dist.set(k, d + 1);
      prev.set(k, clave(p.x, p.y));
      cola.push({ x: v.x, y: v.y });
    }
  }
  return { dist, prev };
}

export function reconstruir(cat, prev, desde, hasta) {
  const { clave, ancho } = cat.mapa;
  const ruta = [];
  let k = clave(hasta.x, hasta.y);
  const inicio = clave(desde.x, desde.y);
  while (k !== inicio) {
    ruta.push({ x: k % ancho, y: Math.floor(k / ancho) });
    k = prev.get(k);
    if (k === undefined) return null;
  }
  return ruta.reverse();
}

const MOTIVO_CELDA = {
  '#': 'Ahí no se puede pasar',
  ',': 'Fuera del mapa',
  '~': 'Es agua: no se puede pisar',
  m: 'Hay un mueble en medio',
  F: 'Es un mueble: acércate para explorarlo'
};

// Ruta de un estudiante a una casilla, con el motivo si no se puede.
export function rutaEstudiante(s, cat, jugador, x, y, pasosDisponibles = Infinity) {
  const t = tipoCelda(cat, x, y);
  if (MOTIVO_CELDA[t]) return { motivo: MOTIVO_CELDA[t] };
  if (criaturaEn(s, x, y)) return { motivo: 'Hay una criatura en esa casilla' };
  const otro = jugadorEn(s, x, y);
  if (otro && otro.id !== jugador.id) return { motivo: 'Un compañero ocupa esa casilla: puedes atravesarla, pero no quedarte' };
  if (otro && otro.id === jugador.id) return { motivo: 'Ya estás aquí' };
  if (aliadoEn(s, x, y)) return { motivo: 'Hay un acompañante en esa casilla: puedes atravesarla, pero no quedarte' };
  const { dist, prev } = explorarEstudiante(s, cat, jugador);
  const d = dist.get(cat.mapa.clave(x, y));
  if (d === undefined) return { motivo: 'No hay camino libre hasta allí' };
  const ruta = reconstruir(cat, prev, jugador, { x, y });
  if (d > pasosDisponibles) return { ruta, coste: d, motivo: `Necesitas ${d} pasos y te quedan ${pasosDisponibles}` };
  return { ruta, coste: d };
}

// ---------- Caminos de criaturas ----------
// Las figuras bloquean. El espectro cruza puertas cerradas; el mago oscuro abre cerraduras al pasar.
// Una criatura empujada ({ tipo: 'empujada' }) no cruza nada cerrado.
export function criaturaPuedeIr(s, cat, criatura, desde, dx, dy) {
  const x = desde.x + dx, y = desde.y + dy;
  if (!suelo(s, cat, x, y)) return false;
  const k = borde(cat, desde.x, desde.y, dx, dy);
  if (k === BORDE.MURO) return false;
  if (k < 0 || pasoAbierto(s, cat, k)) return true;
  if (criatura.tipo === 'CRI09' && esPuertaCerrada(s, cat, k)) return true;
  if (criatura.tipo === 'CRI08' && cat.mapa.pasos[k].tipo === 'cerrada' && !s.pasos[k].maldito && !s.pasos[k].roto) return true;
  return false;
}

export function explorarCriatura(s, cat, criatura, { ignorarFiguras = false } = {}) {
  const { clave } = cat.mapa;
  const dist = new Map([[clave(criatura.x, criatura.y), 0]]);
  const prev = new Map();
  const cola = [{ x: criatura.x, y: criatura.y }];
  for (let i = 0; i < cola.length; i++) {
    const p = cola[i];
    const d = dist.get(clave(p.x, p.y));
    for (const [dx, dy] of DIRECCIONES) {
      const x = p.x + dx, y = p.y + dy, k = clave(x, y);
      if (dist.has(k)) continue;
      if (!criaturaPuedeIr(s, cat, criatura, p, dx, dy)) continue;
      if (!ignorarFiguras && hayPiezaEn(s, x, y)) continue;
      dist.set(k, d + 1);
      prev.set(k, clave(p.x, p.y));
      cola.push({ x, y });
    }
  }
  return { dist, prev };
}

// ---------- Colocación ----------
// Suelo libre más cercano (por recorrido) a una casilla; desempate por y y luego x.
export function sueloLibreCercano(s, cat, x0, y0, filtro = () => true) {
  const { clave } = cat.mapa;
  const vistos = new Set([clave(x0, y0)]);
  let capa = [{ x: x0, y: y0 }];
  while (capa.length) {
    const libres = capa.filter(p => suelo(s, cat, p.x, p.y) && !hayPiezaEn(s, p.x, p.y) && filtro(p));
    if (libres.length) {
      libres.sort((a, b) => a.y - b.y || a.x - b.x);
      return libres[0];
    }
    const siguiente = [];
    for (const p of capa) {
      for (const [dx, dy] of DIRECCIONES) {
        const x = p.x + dx, y = p.y + dy, k = clave(x, y);
        if (vistos.has(k) || !suelo(s, cat, x, y) || !cruzable(s, cat, p.x, p.y, dx, dy)) continue;
        vistos.add(k);
        siguiente.push({ x, y });
      }
    }
    capa = siguiente;
  }
  return null;
}

// Casillas alcanzables desde un punto sin contar piezas (para comprobar que un cierre no aísla zonas).
export function alcanzables(s, cat, desde) {
  const { clave } = cat.mapa;
  const vistos = new Set([clave(desde.x, desde.y)]);
  const cola = [desde];
  for (let i = 0; i < cola.length; i++) {
    const p = cola[i];
    for (const [dx, dy] of DIRECCIONES) {
      const x = p.x + dx, y = p.y + dy, k = clave(x, y);
      if (vistos.has(k) || !suelo(s, cat, x, y) || !cruzable(s, cat, p.x, p.y, dx, dy)) continue;
      vistos.add(k);
      cola.push({ x, y });
    }
  }
  return vistos;
}
