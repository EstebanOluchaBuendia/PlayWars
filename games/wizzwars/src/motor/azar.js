// Azar con semilla (sfc32). El estado del generador son cuatro enteros de 32 bits
// que se guardan dentro de la partida: con la misma semilla y las mismas acciones
// salen siempre las mismas tiradas, cartas y acontecimientos.

// Convierte cualquier semilla (texto o número) en el estado inicial del generador.
export function sembrar(semilla) {
  const texto = String(semilla);
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) {
    h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const mezcla = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
  const estado = [mezcla(), mezcla(), mezcla(), mezcla()];
  // Calentar el generador para separar semillas parecidas
  for (let i = 0; i < 12; i++) siguiente(estado);
  return estado;
}

// Devuelve un número en [0, 1) y avanza el estado (que se modifica en su sitio).
export function siguiente(estado) {
  let [a, b, c, d] = estado;
  a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
  const t = (a + b | 0) + d | 0;
  d = d + 1 | 0;
  a = b ^ (b >>> 9);
  b = c + (c << 3) | 0;
  c = (c << 21) | (c >>> 11);
  c = c + t | 0;
  estado[0] = a >>> 0; estado[1] = b >>> 0; estado[2] = c >>> 0; estado[3] = d >>> 0;
  return (t >>> 0) / 4294967296;
}

// Entero en [0, n)
export function entero(estado, n) {
  return Math.floor(siguiente(estado) * n);
}

// Fisher–Yates en su sitio. Devuelve el mismo array.
export function barajar(estado, lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = entero(estado, i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

// Elige n elementos distintos al azar (sin modificar la lista original).
export function elegir(estado, lista, n) {
  return barajar(estado, lista.slice()).slice(0, n);
}
