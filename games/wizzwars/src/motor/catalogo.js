// Catálogo: los datos de diseño (data/*.json) indexados para el motor.
// No contiene reglas: solo búsquedas rápidas por identificador y por casilla.

export const ARCHIVOS = ['configuracion', 'magia', 'criaturas', 'eventos', 'lugares', 'aventuras', 'secundarias', 'mapa'];

const porId = lista => Object.fromEntries(lista.map(x => [x.id, x]));

export function crearCatalogo(datos) {
  for (const nombre of ARCHIVOS) {
    if (!datos[nombre]) throw new Error('Falta el catálogo ' + nombre);
  }
  const config = datos.configuracion;
  const mapa = datos.mapa;
  const alto = mapa.filas.length;
  const ancho = mapa.filas[0].length;
  if (mapa.filas.some(f => f.length !== ancho)) throw new Error('El mapa no es rectangular');
  if (mapa.centros.length !== 16) throw new Error('El mapa necesita 16 centros');
  if (mapa.fichas.length !== config.fichas.length) throw new Error('Hay distinto número de puntos que de fichas');

  const clave = (x, y) => y * ancho + x;
  const geo = analizarMapa(mapa, ancho, alto, clave);
  const puntos = mapa.fichas.map(p => ({ ...p }));
  const puntoPorCelda = new Map(puntos.map(p => [clave(p.x, p.y), p.id]));
  const pasos = mapa.pasos.map((p, i) => ({ ...p, ...geo.pasos[i] }));
  const pasoPorCelda = new Map(pasos.map((p, i) => [clave(p.x, p.y), i]));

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
      filas: mapa.filas,
      ancho,
      alto,
      centros: mapa.centros,
      puntos,
      puntoPorId: porId(puntos),
      puntoPorCelda,
      pasos,
      pasoPorCelda,
      clave,
      sectorPorCelda: geo.sectorPorCelda,
      castilloPorCelda: geo.castilloPorCelda,
      etiquetas: geo.etiquetas,
      huella: geo.huella
    }
  };
}

// ---------- Geometría del mapa ----------
// Los sectores salen de las salas: cada sala (suelo «.» y muebles «F» unidos por lados) es el sector
// cuyo centro contiene. Los pasos «D» separan salas. Así el dibujo de `filas` se puede cambiar
// libremente mientras haya 16 salas con su centro, un mueble por ficha y un paso por cada «D».
const V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const EXTERIOR_MAX = 8; // sectores 1–8 fuera, 9–16 castillo

function analizarMapa(mapa, ancho, alto, clave) {
  const { filas, centros, fichas, pasos } = mapa;
  const celda = (x, y) => (x >= 0 && y >= 0 && x < ancho && y < alto ? filas[y][x] : '#');
  const esSala = (x, y) => celda(x, y) === '.' || celda(x, y) === 'F';
  const valida = new Set(['#', '.', 'F', 'D']);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    if (!valida.has(filas[y][x])) throw new Error(`Carácter «${filas[y][x]}» no válido en el mapa (${x},${y}): usa # . F D`);
  }

  // Sectores: relleno desde cada centro
  const sectorPorCelda = new Uint8Array(ancho * alto);
  centros.forEach(([cx, cy], i) => {
    if (celda(cx, cy) !== '.') throw new Error(`El centro del sector ${i + 1} (${cx},${cy}) debe estar en suelo libre`);
    const ya = sectorPorCelda[clave(cx, cy)];
    if (ya) throw new Error(`Los centros de los sectores ${ya} y ${i + 1} están en la misma sala`);
    const cola = [[cx, cy]];
    sectorPorCelda[clave(cx, cy)] = i + 1;
    while (cola.length) {
      const [x, y] = cola.pop();
      for (const [dx, dy] of V4) {
        const nx = x + dx, ny = y + dy;
        if (esSala(nx, ny) && !sectorPorCelda[clave(nx, ny)]) { sectorPorCelda[clave(nx, ny)] = i + 1; cola.push([nx, ny]); }
      }
    }
  });
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    if (esSala(x, y) && !sectorPorCelda[clave(x, y)]) throw new Error(`La casilla ${x},${y} está en una sala sin centro`);
  }

  // Fichas: una por mueble y en el sector que dicen
  const muebles = filas.join('').split('F').length - 1;
  if (muebles !== fichas.length) throw new Error(`El mapa tiene ${muebles} muebles y ${fichas.length} fichas`);
  for (const f of fichas) {
    if (celda(f.x, f.y) !== 'F') throw new Error(`La ficha ${f.id} (${f.x},${f.y}) no está sobre un mueble`);
    const sector = sectorPorCelda[clave(f.x, f.y)];
    if (sector !== f.sala) throw new Error(`La ficha ${f.id} está en el sector ${sector}, no en el ${f.sala}`);
  }

  // Pasos: uno por cada «D», uniendo dos sectores
  const puertas = filas.join('').split('D').length - 1;
  if (puertas !== pasos.length) throw new Error(`El mapa tiene ${puertas} pasos «D» y ${pasos.length} en la lista`);
  const infoPasos = pasos.map((p, i) => {
    if (celda(p.x, p.y) !== 'D') throw new Error(`El paso ${i + 1} (${p.x},${p.y}) no está sobre una «D»`);
    const lados = V4.map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy, sector: sectorPorCelda[clave(p.x + dx, p.y + dy)] || 0 }))
      .filter(l => esSala(l.x, l.y));
    const une = [...new Set(lados.map(l => l.sector))].sort((a, b) => a - b);
    if (une.length !== 2) throw new Error(`El paso ${i + 1} (${p.x},${p.y}) debe unir dos sectores`);
    const entrada = une[0] <= EXTERIOR_MAX && une[1] > EXTERIOR_MAX;
    // «horizontal»: se cruza de izquierda a derecha (está en un muro vertical)
    const cruce = esSala(p.x - 1, p.y) && esSala(p.x + 1, p.y) ? 'horizontal' : 'vertical';
    const dentro = entrada ? lados.find(l => l.sector > EXTERIOR_MAX) : null;
    const fuera = entrada ? lados.find(l => l.sector <= EXTERIOR_MAX) : null;
    return { une, entrada, cruce, dentro: dentro && { x: dentro.x, y: dentro.y }, fuera: fuera && { x: fuera.x, y: fuera.y } };
  });

  // Zona de cada casilla (muros y pasos incluidos): la de la sala más cercana. Sirve para dibujar
  // muros de castillo o setos.
  const castilloPorCelda = new Uint8Array(ancho * alto);
  const visto = new Uint8Array(ancho * alto);
  let frente = [];
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const s = sectorPorCelda[clave(x, y)];
    if (s) { visto[clave(x, y)] = 1; castilloPorCelda[clave(x, y)] = s > EXTERIOR_MAX ? 1 : 0; frente.push([x, y]); }
  }
  while (frente.length) {
    const siguiente = [];
    for (const [x, y] of frente) for (const [dx, dy] of [...V4, [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= ancho || ny >= alto || visto[clave(nx, ny)]) continue;
      visto[clave(nx, ny)] = 1;
      castilloPorCelda[clave(nx, ny)] = castilloPorCelda[clave(x, y)];
      siguiente.push([nx, ny]);
    }
    frente = siguiente;
  }

  // Dónde escribir el nombre de cada sector: la primera casilla de su sala en orden de lectura
  const etiquetas = centros.map(() => null);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const s = sectorPorCelda[clave(x, y)];
    if (s && !etiquetas[s - 1]) etiquetas[s - 1] = [x, y];
  }

  // Huella del mapa: una partida guardada solo vale con el mismo mapa
  const texto = JSON.stringify({ filas, centros, fichas, pasos });
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619) >>> 0;

  return { sectorPorCelda, castilloPorCelda, pasos: infoPasos, etiquetas, huella: h.toString(16) };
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
