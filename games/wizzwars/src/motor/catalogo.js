// Catálogo: los datos de diseño (data/*.json) indexados para el motor.
// No contiene reglas: solo búsquedas rápidas por identificador, por casilla y por borde.

export const ARCHIVOS = ['configuracion', 'magia', 'criaturas', 'eventos', 'lugares', 'aventuras', 'secundarias', 'mapa', 'mapa-clasico'];

const porId = lista => Object.fromEntries(lista.map(x => [x.id, x]));

// archivoMapa: qué plano usar (data/mapa.json por defecto; los demás, en configuracion.mapas).
export function crearCatalogo(datos, archivoMapa = 'mapa') {
  for (const nombre of ARCHIVOS) {
    if (!datos[nombre]) throw new Error('Falta el catálogo ' + nombre);
  }
  const config = datos.configuracion;
  if (!datos[archivoMapa]) throw new Error('Falta el plano ' + archivoMapa);
  const geo = analizarPlano(datos[archivoMapa].plano);
  const infoMapa = (config.mapas || []).find(m => m.archivo === archivoMapa) || { id: archivoMapa, nombre: archivoMapa };
  if (geo.puntos.length !== config.fichas.length) {
    throw new Error(`El plano tiene ${geo.puntos.length} muebles con ficha y hay ${config.fichas.length} fichas`);
  }
  const { ancho } = geo;
  const clave = (x, y) => y * ancho + x;
  const puntoPorCelda = new Map(geo.puntos.map(p => [clave(p.x, p.y), p.id]));

  // Cada sector tiene su lugar (LUG01 es el sector 1, y así sucesivamente)
  const lugarPorSector = {};
  datos.lugares.forEach((l, i) => { lugarPorSector[i + 1] = l; });

  return {
    config,
    magia: porId(datos.magia),
    listaMagia: datos.magia,
    criaturas: porId(datos.criaturas),
    listaCriaturas: datos.criaturas,
    eventos: porId(datos.eventos),
    listaEventos: datos.eventos,
    lugares: porId(datos.lugares),
    lugarPorSector,
    aventuras: porId(datos.aventuras),
    listaAventuras: datos.aventuras,
    secundarias: porId(datos.secundarias),
    listaSecundarias: datos.secundarias,
    mapa: {
      ...geo,
      id: infoMapa.id,
      nombre: infoMapa.nombre,
      puntoPorId: porId(geo.puntos),
      puntoPorCelda,
      clave
    }
  };
}

// ---------- Geometría del plano ----------
// El plano va a doble resolución: la casilla (x, y) está en plano[2y+1][2x+1], su borde este en
// plano[2y+1][2x+2] y su borde sur en plano[2y+2][2x+1]. Las paredes van entre casillas y no
// ocupan sitio. Ver «leyenda» en data/mapa.json.
const V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const EXTERIOR_MAX = 8; // sectores 1–8 fuera, 9–16 castillo
const CENTROS = 'ABCDEFGHIJKLMNOP';
const MUEBLES = { e: 'estantería', a: 'armario', c: 'cofre', k: 'cofre cerrado' };
const PASOS = { o: 'abierta', x: 'cerrada', '?': 'secreta', '%': 'agrietado', n: 'nocturna', '=': 'camino' };
const MURO = new Set(['|', '-', '+', '#']);

// Códigos de borde
export const BORDE = { LIBRE: -1, MURO: -2, INTERIOR: -3, LIMITE: -4 };

function analizarPlano(plano) {
  if (!Array.isArray(plano) || plano.length < 3 || plano.length % 2 === 0) throw new Error('El plano debe tener un número impar de líneas');
  const anchoTexto = Math.max(...plano.map(l => l.length));
  if (anchoTexto % 2 === 0) throw new Error('Las líneas del plano deben tener un número impar de caracteres');
  const L = plano.map(l => l.padEnd(anchoTexto, ' '));
  const ancho = (anchoTexto - 1) / 2;
  const alto = (L.length - 1) / 2;
  const clave = (x, y) => y * ancho + x;
  const dentro = (x, y) => x >= 0 && y >= 0 && x < ancho && y < alto;
  const ch = (x, y) => L[2 * y + 1][2 * x + 1];

  // Casillas
  const filas = [];
  const centros = Array(16).fill(null);
  const puntos = [];
  for (let y = 0; y < alto; y++) {
    let fila = '';
    for (let x = 0; x < ancho; x++) {
      const c = ch(x, y);
      const n = CENTROS.indexOf(c);
      if (n >= 0) {
        if (centros[n]) throw new Error(`El centro «${c}» aparece dos veces en el plano`);
        centros[n] = [x, y];
        fila += '.';
      } else if (MUEBLES[c]) {
        puntos.push({ id: 'P' + String(puntos.length + 1).padStart(2, '0'), x, y, tipo: MUEBLES[c] });
        fila += 'F';
      } else if ('.~#,m'.includes(c)) {
        fila += c;
      } else {
        throw new Error(`Carácter «${c}» no válido en la casilla ${x},${y} del plano`);
      }
    }
    filas.push(fila);
  }
  centros.forEach((c, i) => { if (!c) throw new Error(`Falta el centro «${CENTROS[i]}» (sector ${i + 1}) en el plano`); });

  // Bordes: e[k] entre (x,y) y (x+1,y); s[k] entre (x,y) y (x,y+1)
  const bordeE = new Int16Array(ancho * alto).fill(BORDE.MURO);
  const bordeS = new Int16Array(ancho * alto).fill(BORDE.MURO);
  const pasos = [];
  const leerBorde = (c, x, y, lado) => {
    if (c === ' ') return BORDE.LIBRE;
    if (c === ':') return BORDE.LIMITE;
    if (c === 'd') return BORDE.INTERIOR;
    if (MURO.has(c)) return BORDE.MURO;
    if (PASOS[c]) {
      const [x2, y2] = lado === 'E' ? [x + 1, y] : [x, y + 1];
      pasos.push({ x, y, x2, y2, lado, tipo: PASOS[c], orden: lado === 'E' ? (2 * y + 1) * anchoTexto + 2 * x + 2 : (2 * y + 2) * anchoTexto + 2 * x + 1 });
      return -100; // se numera al final, en orden de lectura
    }
    throw new Error(`Carácter «${c}» no válido en un borde del plano (${x},${y} ${lado === 'E' ? 'este' : 'sur'})`);
  };
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    if (x + 1 < ancho) bordeE[clave(x, y)] = leerBorde(L[2 * y + 1][2 * x + 2], x, y, 'E');
    if (y + 1 < alto) bordeS[clave(x, y)] = leerBorde(L[2 * y + 2][2 * x + 1], x, y, 'S');
  }
  pasos.sort((a, b) => a.orden - b.orden);
  pasos.forEach((p, i) => {
    delete p.orden;
    (p.lado === 'E' ? bordeE : bordeS)[clave(p.x, p.y)] = i;
  });
  const borde = (x, y, dx, dy) => {
    if (!dentro(x, y) || !dentro(x + dx, y + dy)) return BORDE.MURO;
    if (dx === 1) return bordeE[clave(x, y)];
    if (dx === -1) return bordeE[clave(x - 1, y)];
    if (dy === 1) return bordeS[clave(x, y)];
    return bordeS[clave(x, y - 1)];
  };

  // Sectores: relleno desde cada centro sin cruzar muros, límites ni pasos
  const sectorPorCelda = new Uint8Array(ancho * alto);
  centros.forEach(([cx, cy], i) => {
    const ya = sectorPorCelda[clave(cx, cy)];
    if (ya) throw new Error(`Los centros de los sectores ${ya} y ${i + 1} están en la misma zona: sepáralos con un muro, un límite «:» o un paso`);
    sectorPorCelda[clave(cx, cy)] = i + 1;
    const cola = [[cx, cy]];
    while (cola.length) {
      const [x, y] = cola.pop();
      for (const [dx, dy] of V4) {
        const nx = x + dx, ny = y + dy;
        if (!dentro(nx, ny) || filas[ny][nx] === ',' || sectorPorCelda[clave(nx, ny)]) continue;
        const b = borde(x, y, dx, dy);
        if (b !== BORDE.LIBRE && b !== BORDE.INTERIOR) continue;
        sectorPorCelda[clave(nx, ny)] = i + 1;
        cola.push([nx, ny]);
      }
    }
  });
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const t = filas[y][x];
    if (t !== ',' && t !== '#' && !sectorPorCelda[clave(x, y)]) throw new Error(`La casilla ${x},${y} no pertenece a ningún sector`);
  }
  const sectorDe = (x, y) => sectorPorCelda[clave(x, y)];
  const pisable = (x, y) => filas[y][x] === '.';

  // Muebles: sector y acceso
  for (const p of puntos) {
    p.sala = sectorDe(p.x, p.y);
    if (!p.sala) throw new Error(`El mueble ${p.id} (${p.x},${p.y}) no está en ningún sector`);
    const acceso = V4.some(([dx, dy]) => dentro(p.x + dx, p.y + dy) && pisable(p.x + dx, p.y + dy) && borde(p.x, p.y, dx, dy) !== BORDE.MURO);
    if (!acceso) throw new Error(`El mueble ${p.id} (${p.x},${p.y}) no tiene ninguna casilla libre al lado`);
  }

  // Bordes que separan sectores: límites y pasos
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const b = borde(x, y, dx, dy);
    if (b === BORDE.MURO || !dentro(x + dx, y + dy)) continue;
    const a = sectorDe(x, y), c = sectorDe(x + dx, y + dy);
    if (b === BORDE.INTERIOR && (a !== c || !pisable(x, y) || !pisable(x + dx, y + dy))) throw new Error(`La puerta interior «d» de ${x},${y} debe unir dos casillas de suelo del mismo sector`);
    if (b === BORDE.LIMITE) {
      if (!a || !c || a === c) throw new Error(`El límite «:» de ${x},${y} debe separar dos sectores distintos`);
      if ((a > EXTERIOR_MAX) !== (c > EXTERIOR_MAX)) throw new Error(`El castillo y el exterior solo se unen por pasos (límite en ${x},${y})`);
    }
  }
  const infoPasos = pasos.map((p, i) => {
    const sa = sectorDe(p.x, p.y), sb = sectorDe(p.x2, p.y2);
    if (!pisable(p.x, p.y) || !pisable(p.x2, p.y2)) throw new Error(`El paso ${i + 1} (${p.x},${p.y}) debe tener suelo libre a los dos lados`);
    if (!sa || !sb || sa === sb) throw new Error(`El paso ${i + 1} (${p.x},${p.y}) debe unir dos sectores distintos`);
    const une = [sa, sb].sort((a, b) => a - b);
    const entrada = une[0] <= EXTERIOR_MAX && une[1] > EXTERIOR_MAX;
    const ladoA = { x: p.x, y: p.y }, ladoB = { x: p.x2, y: p.y2 };
    const dentroC = entrada ? (sa > EXTERIOR_MAX ? ladoA : ladoB) : null;
    const fueraC = entrada ? (sa > EXTERIOR_MAX ? ladoB : ladoA) : null;
    // «horizontal»: se cruza de izquierda a derecha (el paso está en un muro vertical)
    return { ...p, une, entrada, cruce: p.lado === 'E' ? 'horizontal' : 'vertical', dentro: dentroC, fuera: fueraC };
  });

  // Todo el suelo se comunica con todos los pasos abiertos
  const visto = new Uint8Array(ancho * alto);
  const [x0, y0] = centros[0];
  visto[clave(x0, y0)] = 1;
  const cola = [[x0, y0]];
  for (let i = 0; i < cola.length; i++) {
    const [x, y] = cola[i];
    for (const [dx, dy] of V4) {
      const nx = x + dx, ny = y + dy;
      if (!dentro(nx, ny) || visto[clave(nx, ny)] || !pisable(nx, ny) || borde(x, y, dx, dy) === BORDE.MURO) continue;
      visto[clave(nx, ny)] = 1;
      cola.push([nx, ny]);
    }
  }
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    if (pisable(x, y) && !visto[clave(x, y)]) throw new Error(`La casilla ${x},${y} queda aislada del resto del mapa`);
  }

  // Zona de cada casilla para dibujar: castillo (1) o exterior (0). Las casillas sin sector toman
  // la de la casilla con sector más cercana.
  const castilloPorCelda = new Uint8Array(ancho * alto);
  const zonaVista = new Uint8Array(ancho * alto);
  let frente = [];
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const s = sectorDe(x, y);
    if (s) { zonaVista[clave(x, y)] = 1; castilloPorCelda[clave(x, y)] = s > EXTERIOR_MAX ? 1 : 0; frente.push([x, y]); }
  }
  while (frente.length) {
    const siguiente = [];
    for (const [x, y] of frente) for (const [dx, dy] of [...V4, [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!dentro(nx, ny) || zonaVista[clave(nx, ny)]) continue;
      zonaVista[clave(nx, ny)] = 1;
      castilloPorCelda[clave(nx, ny)] = castilloPorCelda[clave(x, y)];
      siguiente.push([nx, ny]);
    }
    frente = siguiente;
  }

  // Dónde escribir el nombre de cada sector: la primera casilla de suelo del sector en orden de lectura
  const etiquetas = centros.map(() => null);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const s = sectorDe(x, y);
    if (s && pisable(x, y) && !etiquetas[s - 1]) etiquetas[s - 1] = [x, y];
  }

  // Huella del plano: una partida guardada solo vale con el mismo mapa
  const texto = L.join('\n');
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619) >>> 0;

  return {
    ancho, alto, filas, centros, puntos, pasos: infoPasos, bordeE, bordeS,
    sectorPorCelda, castilloPorCelda, etiquetas, huella: h.toString(16)
  };
}

// Carga los JSON en el navegador (rutas relativas a la página del juego).
export async function cargarDatos(base = 'data/') {
  const entradas = await Promise.all(ARCHIVOS.map(async nombre => {
    const r = await fetch(base + nombre + '.json');
    if (!r.ok) throw new Error('No se pudo cargar ' + nombre + '.json');
    return [nombre, await r.json()];
  }));
  return Object.fromEntries(entradas);
}
