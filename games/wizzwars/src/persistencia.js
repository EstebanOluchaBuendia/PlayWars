// Guardado local de WizzWars: automático tras cada acción, tres ranuras manuales y
// exportación/importación en JSON. Todas las claves llevan el prefijo «playwars.wizzwars.».

const PREFIJO = 'playwars.wizzwars.';
const CLAVE_AUTO = PREFIJO + 'auto';
const clavaRanura = n => PREFIJO + 'ranura.' + n;
export const RANURAS = 3;
export const FORMATO = 'wizzwars';

function leer(clave) {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

const envoltorio = (estado, extra = {}) => ({ formato: FORMATO, version: estado.version, fecha: new Date().toISOString(), estado, ...extra });

export function guardarAuto(estado) {
  return escribir(CLAVE_AUTO, envoltorio(estado));
}

export function leerAuto(motor) {
  const g = leer(CLAVE_AUTO);
  if (!g || g.formato !== FORMATO || motor.validar(g.estado).length) return null;
  return g;
}

export function borrarAuto() {
  try { localStorage.removeItem(CLAVE_AUTO); } catch { /* sin almacenamiento */ }
}

export function guardarRanura(n, estado, resumen) {
  return escribir(clavaRanura(n), envoltorio(estado, { resumen }));
}

export function leerRanuras(motor) {
  return Array.from({ length: RANURAS }, (_, i) => {
    const g = leer(clavaRanura(i + 1));
    const valida = g && g.formato === FORMATO && !motor.validar(g.estado).length;
    return { n: i + 1, guardado: valida ? g : null };
  });
}

export function borrarRanura(n) {
  try { localStorage.removeItem(clavaRanura(n)); } catch { /* sin almacenamiento */ }
}

// Descarga un archivo .json con la partida
export function exportar(estado, nombre = 'wizzwars') {
  const blob = new Blob([JSON.stringify(envoltorio(estado), null, 1)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nombre}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportarTexto(texto, nombre) {
  const blob = new Blob([texto], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Lee y valida un archivo. Nunca toca los guardados: si falla, devuelve los errores.
export async function importar(archivo, motor) {
  let datos;
  try {
    datos = JSON.parse(await archivo.text());
  } catch {
    return { errores: ['El archivo no es un JSON válido'] };
  }
  if (!datos || datos.formato !== FORMATO) return { errores: ['No es una partida de WizzWars'] };
  const errores = motor.validar(datos.estado);
  if (errores.length) return { errores };
  return { estado: datos.estado };
}

// Consejos de la primera partida ya mostrados
export function consejosVistos() {
  return new Set(leer(PREFIJO + 'consejos') || []);
}

export function marcarConsejo(id) {
  const vistos = consejosVistos();
  vistos.add(id);
  escribir(PREFIJO + 'consejos', [...vistos]);
}
