// Geometría del plano: casillas, sectores, pasos, ocupación, visión y caminos.
// Funciones puras sobre (estado, catálogo). No modifican nada.

export const DIRECCIONES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // norte, este, sur, oeste

export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function tipoCelda(cat, x, y) {
  const { filas, ancho, alto } = cat.mapa;
  if (x < 0 || y < 0 || x >= ancho || y >= alto) return '#';
  return filas[y][x];
}

// Sector (1–16) de una casilla, o 0 si está en un muro o un paso entre sectores.
// Lo calcula el catálogo a partir de las salas del mapa.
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

// Sector cuyo centro es esta casilla o comparte lado con ella (para activar actividades).
export function sectorDeActividad(cat, x, y) {
  for (let i = 0; i < 16; i++) {
    const [cx, cy] = cat.mapa.centros[i];
    if (Math.abs(cx - x) + Math.abs(cy - y) <= 1) return i + 1;
  }
  return 0;
}

export const indicePaso = (cat, x, y) => {
  const i = cat.mapa.pasoPorCelda.get(cat.mapa.clave(x, y));
  return i === undefined ? -1 : i;
};

export const puntoEn = (cat, x, y) => cat.mapa.puntoPorCelda.get(cat.mapa.clave(x, y)) || null;

// ---------- Ocupación ----------

export function jugadorEn(s, x, y) {
  return s.jugadores.find(j => j.activo && j.x === x && j.y === y) || null;
}

export function criaturaEn(s, x, y) {
  return s.criaturas.find(c => c.x === x && c.y === y) || null;
}

export const hayPiezaEn = (s, x, y) => !!(jugadorEn(s, x, y) || criaturaEn(s, x, y));

// ---------- Pasos ----------

export function pasoAbierto(s, cat, i) {
  const def = cat.mapa.pasos[i];
  const e = s.pasos[i];
  if (e.maldito) return false;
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
      // Abierta en noche y medianoche. Si al amanecer hay alguien encima, el cierre se aplaza.
      return s.fase >= 2 || hayPiezaEn(s, def.x, def.y);
    default:
      return false;
  }
}

// Puertas que el espectro cruza sin abrir: cerraduras, la puerta nocturna y los pasos malditos.
export function esPuertaCerrada(s, cat, i) {
  if (pasoAbierto(s, cat, i)) return false;
  const def = cat.mapa.pasos[i];
  return def.tipo === 'cerrada' || def.tipo === 'nocturna' || !!s.pasos[i].maldito;
}

// ¿Se puede pisar esta casilla (sin contar piezas)?
export function suelo(s, cat, x, y) {
  const t = tipoCelda(cat, x, y);
  if (t === '.') return true;
  if (t === 'D') return pasoAbierto(s, cat, indicePaso(cat, x, y));
  return false;
}

export function opaco(s, cat, x, y) {
  const t = tipoCelda(cat, x, y);
  if (t === '#' || t === 'F') return true;
  if (t === 'D') return !pasoAbierto(s, cat, indicePaso(cat, x, y));
  return false;
}

// ---------- Visión ----------
// Recorre las casillas que cruza la línea entre centros. Muros, muebles y pasos cerrados
// tapan; las figuras no. Al pasar justo por una esquina solo se corta si los dos flancos
// son sólidos. El destino puede ser sólido (apuntar a un mueble o un muro).
export function hayVision(s, cat, a, b) {
  let x = a.x, y = a.y;
  const nx = Math.abs(b.x - a.x), ny = Math.abs(b.y - a.y);
  const sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
  let ix = 0, iy = 0;
  while (ix < nx || iy < ny) {
    const cmp = (2 * ix + 1) * ny - (2 * iy + 1) * nx;
    if (cmp === 0) {
      if (opaco(s, cat, x + sx, y) && opaco(s, cat, x, y + sy)) return false;
      x += sx; y += sy; ix++; iy++;
    } else if (cmp < 0) {
      x += sx; ix++;
    } else {
      y += sy; iy++;
    }
    if (x === b.x && y === b.y) return true;
    if (opaco(s, cat, x, y)) return false;
  }
  return true;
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
    const vecinos = DIRECCIONES.map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }));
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

// Ruta de un estudiante a una casilla, con el motivo si no se puede.
export function rutaEstudiante(s, cat, jugador, x, y, pasosDisponibles = Infinity) {
  const t = tipoCelda(cat, x, y);
  if (t === '#') return { motivo: 'Es un muro' };
  if (t === 'F') return { motivo: 'Es un mueble: acércate para explorarlo' };
  if (t === 'D' && !suelo(s, cat, x, y)) return { motivo: 'El paso está cerrado' };
  if (criaturaEn(s, x, y)) return { motivo: 'Hay una criatura en esa casilla' };
  const otro = jugadorEn(s, x, y);
  if (otro && otro.id !== jugador.id) return { motivo: 'Un compañero ocupa esa casilla: puedes atravesarla, pero no quedarte' };
  if (otro && otro.id === jugador.id) return { motivo: 'Ya estás aquí' };
  const { dist, prev } = explorarEstudiante(s, cat, jugador);
  const d = dist.get(cat.mapa.clave(x, y));
  if (d === undefined) return { motivo: 'No hay camino libre hasta allí' };
  const ruta = reconstruir(cat, prev, jugador, { x, y });
  if (d > pasosDisponibles) return { ruta, coste: d, motivo: `Necesitas ${d} pasos y te quedan ${pasosDisponibles}` };
  return { ruta, coste: d };
}

// ---------- Caminos de criaturas ----------
// Las figuras bloquean. El espectro cruza puertas cerradas; el mago oscuro abre cerraduras al pasar.
export function criaturaPuedePisar(s, cat, criatura, x, y) {
  const t = tipoCelda(cat, x, y);
  if (t === '.') return true;
  if (t !== 'D') return false;
  const i = indicePaso(cat, x, y);
  if (pasoAbierto(s, cat, i)) return true;
  if (criatura.tipo === 'CRI09' && esPuertaCerrada(s, cat, i)) return true;
  if (criatura.tipo === 'CRI08' && cat.mapa.pasos[i].tipo === 'cerrada' && !s.pasos[i].maldito) return true;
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
      if (!criaturaPuedePisar(s, cat, criatura, x, y)) continue;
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
    const libres = capa.filter(p => tipoCelda(cat, p.x, p.y) === '.' && !hayPiezaEn(s, p.x, p.y) && filtro(p));
    if (libres.length) {
      libres.sort((a, b) => a.y - b.y || a.x - b.x);
      return libres[0];
    }
    const siguiente = [];
    for (const p of capa) {
      for (const [dx, dy] of DIRECCIONES) {
        const x = p.x + dx, y = p.y + dy, k = clave(x, y);
        if (vistos.has(k) || !suelo(s, cat, x, y)) continue;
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
      if (vistos.has(k) || !suelo(s, cat, x, y)) continue;
      vistos.add(k);
      cola.push({ x, y });
    }
  }
  return vistos;
}
