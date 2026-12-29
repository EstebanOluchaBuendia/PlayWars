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
  const puntos = mapa.fichas.map(p => ({ ...p }));
  const puntoPorCelda = new Map(puntos.map(p => [clave(p.x, p.y), p.id]));
  const pasos = mapa.pasos.map(p => ({ ...p }));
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
      clave
    }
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
