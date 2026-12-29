// Gráficos de píxeles dibujados en canvas (sin imágenes externas).
// Cada sprite es un mapa de 8×8 caracteres con su paleta. Se dibujan una vez y se guardan.

export const LADO = 8; // píxeles por casilla en las texturas

const SPRITES = {
  estudiante: {
    filas: ['...hh...', '..hhhh..', '.hhhhhhd', '..ssss..', '..seses.', '.dhhhhd.', '.dhhhhdw', '..k..k..'],
    paleta: { h: '#c0c0c0', d: '#606060', s: '#f1c79a', e: '#1a1424', k: '#1a1424', w: '#fff2a8' }
  },
  CRI01: { filas: ['........', '........', '.....gg.', '..gggglg', '.ggggggk', 'pgggggg.', 'p.g..g..', '........'], paleta: { g: '#9a93a3', l: '#d8d2de', k: '#1a1424', p: '#e59aa8' } },
  CRI02: { filas: ['g......g', '.g.kk.g.', '..kkkk..', 'gkkrrkkg', '..kkkk..', '.gkkkkg.', 'g..kk..g', '........'], paleta: { g: '#55505e', k: '#17131c', r: '#ff4040' } },
  CRI03: { filas: ['w......w', 'ww.bb.ww', '.wbbbbw.', '..bkbk..', '..bbbb..', '...bb...', '..b..b..', '........'], paleta: { w: '#e6f3ff', b: '#4fa3ff', k: '#14102a' } },
  CRI04: { filas: ['...rr...', '..ssss..', '..sdds..', '.lssssl.', '.ssssss.', '.s.ss.s.', '..s..s..', '..d..d..'], paleta: { s: '#a9b3c2', d: '#4b5363', l: '#e2e8f0', r: '#d0353f' } },
  CRI05: { filas: ['........', '......gg', '.....ggk', 'gggggggg', '.gggggd.', '.g.g.g..', '.d.d.d..', '........'], paleta: { g: '#8a7a68', d: '#4f4438', k: '#14102a' } },
  CRI06: { filas: ['..pppp..', '.pwpwpp.', '.pppppp.', '..pppp..', '...gg...', '.g.gg.g.', '..gggg..', '.dddddd.'], paleta: { p: '#e05a9a', w: '#ffffff', g: '#4bbf5a', d: '#6b4a2a' } },
  CRI07: { filas: ['..tttt..', '.tdttdt.', '.tttttt.', 'tttttttb', 'tttttttb', '.tttttb.', '.tt..tt.', '.dd..dd.'], paleta: { t: '#7d9466', d: '#3f4f32', b: '#8a5a2b' } },
  CRI08: { filas: ['...kk...', '..kkkk..', '..kepk..', '.kkkkkk.', '.kpkkpk.', 'kkkkkkkp', '.kkkkkk.', 'kk.kk.kk'], paleta: { k: '#1c1426', p: '#a35cff', e: '#7cffb0' } },
  CRI09: { filas: ['..wwww..', '.wwwwww.', '.wkwwkw.', '.wwwwww.', '.wwwwww.', 'wwwwwwww', 'w.ww.ww.', '........'], paleta: { w: '#cfe6ff', k: '#24304a' } },
  CRI10: { filas: ['d.....rr', 'dd...rry', '.dd.rrrr', '.drrrrr.', 'rrrrrrr.', '.rrrrr..', '.r.r.r..', 'r.......'], paleta: { r: '#e0402a', d: '#8a1f1f', y: '#ffd23f' } },
  CRI11: { filas: ['..kkkk..', '.kkkkkk.', '.kgkkgk.', '.kkkkkk.', 'kkkkkkkk', 'kkkkkkkk', 'k.kk.kk.', '.k..k..k'], paleta: { k: '#120f18', g: '#9fb4c8' } },
  estanteria: { filas: ['bbbbbbbb', 'brgyurgb', 'bbbbbbbb', 'bygrbyub', 'bbbbbbbb', 'burygrdb', 'bbbbbbbb', 'd......d'], paleta: { b: '#6b4426', d: '#3e2614', r: '#c0392b', g: '#2e8b57', y: '#e1b84a', u: '#3a6bc4' } },
  armario: { filas: ['dddddddd', 'dbbbdbbd', 'dbbbdbbd', 'dbbydybd', 'dbbbdbbd', 'dbbbdbbd', 'dddddddd', 'd......d'], paleta: { b: '#8a5a32', d: '#4a2e18', y: '#e8c24a' } },
  cofre: { filas: ['........', '........', '.dddddd.', '.bbbbbb.', 'dyyyyyyd', '.bbyybb.', '.bbbbbb.', '.dddddd.'], paleta: { b: '#9a6232', d: '#4a2e18', y: '#e8c24a' } },
  tronco: { filas: ['........', '........', '.bbbbbd.', 'bbbbbbll', 'bbbbbbld', '.bbbbbd.', '........', '........'], paleta: { b: '#7a4f2a', d: '#4a2e18', l: '#c49a62' } },
  roca: { filas: ['........', '..llgg..', '.lgggggd', 'lgggggdd', 'gggggddd', '.dddddd.', '........', '........'], paleta: { g: '#8b8a94', l: '#bdbcc6', d: '#5a5962' } },
  arbusto: { filas: ['..gllg..', '.glggrg.', 'gglgggdg', 'ggrggggd', 'gggggrgd', '.gggddd.', '..dddd..', '........'], paleta: { g: '#3f8f45', l: '#6cc070', d: '#24572a', r: '#e24a5a' } },
  hipogrifo: { filas: ['......w.', '....wwyk', '...wwww.', 'bbbwwwy.', 'bbbbbb..', '.bbbbb..', '.b.b.b..', '.b...b..'], paleta: { w: '#f0ead8', y: '#e8b03a', k: '#1a1424', b: '#8a6440' } },
  unicornio: { filas: ['.....y..', '....ww..', '...wwkw.', 'pwwwwww.', 'pwwwwww.', '.wwwww..', '.w.w.w..', '.w...w..'], paleta: { w: '#fbf7ff', y: '#ffd23f', k: '#1a1424', p: '#e98ad8' } },
  candado: { filas: ['..yyy...', '.y...y..', '.y...y..', 'yyyyyyy.', 'yyykyyy.', 'yyykyyy.', 'yyyyyyy.', '........'], paleta: { y: '#ffd23f', k: '#3a2a10' } },
};

const cache = new Map();

// Devuelve un canvas de 8×8 con el sprite (colores opcionales que sustituyen a la paleta)
export function sprite(nombre, cambios = null) {
  const clave = nombre + (cambios ? JSON.stringify(cambios) : '');
  if (cache.has(clave)) return cache.get(clave);
  const def = SPRITES[nombre];
  const lienzo = document.createElement('canvas');
  lienzo.width = LADO;
  lienzo.height = LADO;
  const c = lienzo.getContext('2d');
  const paleta = { ...def.paleta, ...(cambios || {}) };
  def.filas.forEach((fila, y) => [...fila].forEach((ch, x) => {
    if (ch === '.' && !paleta['.']) return;
    c.fillStyle = paleta[ch];
    c.fillRect(x, y, 1, 1);
  }));
  cache.set(clave, lienzo);
  return lienzo;
}

export const tieneSprite = nombre => !!SPRITES[nombre];

// Oscurece o aclara un color #rrggbb
export function tono(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ajusta = v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => ajusta(v).toString(16).padStart(2, '0')).join('');
}

// ---------- Textura del plano (suelos, agua, árboles, muebles fijos y paredes), 8 píxeles por casilla ----------
// Las paredes van entre casillas: se dibujan como líneas de 2 píxeles sobre el borde. Los pasos
// (puertas) no se pintan aquí: cambian durante la partida y los dibuja el tablero.

const SUELOS = {
  1: ['#1f4a2c', '#255634', '#173a22'], 2: ['#2f6a36', '#367a3e', '#e8d36a'], 3: ['#6f7a4a', '#788452', '#5a6238'],
  4: ['#b39459', '#bea064', '#8c7040'], 5: ['#3b6e35', '#437a3c', '#2c5428'], 6: ['#4a8a3c', '#529444', '#3d7432'],
  7: ['#7d7466', '#877d6e', '#635b50'], 8: ['#6e6a5e', '#787365', '#9a9a8a'], 9: ['#5e3f28', '#684630', '#4a3020'],
  10: ['#6e2a30', '#7a3036', '#c9a14a'], 11: ['#a9acbd', '#b4b7c7', '#8a8da0'], 12: ['#45336e', '#4e3a7a', '#8a6fd0'],
  13: ['#2c2833', '#332e3b', '#1e1b24'], 14: ['#2b5a5e', '#316569', '#1f4447'], 15: ['#202c58', '#263364', '#e8e0a0'],
  16: ['#6e5530', '#7a5f36', '#a3854d']
};

// Ruido determinista por píxel
const ruido = (x, y, k = 0) => {
  let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// Códigos de borde del catálogo (negativos) y su significado
const MURO = -2, INTERIOR = -3, LIMITE = -4;

export function texturaPlano(cat, sectorDe) {
  const { ancho, alto, filas, bordeE, bordeS, castilloPorCelda } = cat.mapa;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho * LADO;
  lienzo.height = alto * LADO;
  const c = lienzo.getContext('2d');
  const px = (x, y, color) => { c.fillStyle = color; c.fillRect(x, y, 1, 1); };
  const k = (x, y) => y * ancho + x;
  const dentro = (x, y) => x >= 0 && y >= 0 && x < ancho && y < alto;
  const castillo = (x, y) => castilloPorCelda[k(x, y)] === 1;
  const borde = (x, y, dx, dy) => {
    if (!dentro(x + dx, y + dy)) return MURO;
    if (dx === 1) return bordeE[k(x, y)];
    if (dx === -1) return bordeE[k(x - 1, y)];
    if (dy === 1) return bordeS[k(x, y)];
    return bordeS[k(x, y - 1)];
  };

  // Interiores con puerta propia (la cabaña del claro): la zona más pequeña a cada lado de una «d»
  const interior = new Uint8Array(ancho * alto);
  const zona = (x0, y0, bx, by) => {
    const vista = new Set([k(x0, y0)]);
    const cola = [[x0, y0]];
    for (let i = 0; i < cola.length && vista.size < 200; i++) {
      const [x, y] = cola[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!dentro(nx, ny) || vista.has(k(nx, ny)) || filas[ny][nx] === ',') continue;
        const b = borde(x, y, dx, dy);
        if (b !== -1) continue; // solo bordes libres: ni muros, ni límites, ni puertas
        vista.add(k(nx, ny));
        cola.push([nx, ny]);
      }
    }
    return vista;
  };
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    if (!dentro(x + dx, y + dy) || borde(x, y, dx, dy) !== INTERIOR) continue;
    const a = zona(x, y), b = zona(x + dx, y + dy);
    for (const z of a.size <= b.size ? a : b) interior[z] = 1;
  }

  // Casillas
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const t = filas[y][x];
      const bx = x * LADO, by = y * LADO;
      if (t === ',') {
        // Fuera del mapa: roca oscura
        for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
          const r = ruido(bx + i, by + j, 4);
          px(bx + i, by + j, r < 0.5 ? '#100c1c' : r < 0.9 ? '#141024' : '#1d182e');
        }
        continue;
      }
      const sector = sectorDe(x, y);
      const enCastillo = castillo(x, y);
      if (t === '#' && enCastillo) {
        for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
          const fila = Math.floor(j / 4);
          const junta = j % 4 === 3 || (i + (fila % 2) * 4) % 8 === 7;
          px(bx + i, by + j, junta ? '#2a2634' : j % 4 === 0 ? '#4d475c' : '#3b3648');
        }
        continue;
      }
      if (t === '~') {
        for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
          const r = ruido(bx + i, by + j, 3);
          const ola = (i + j * 3 + (y % 2) * 4) % 9 === 0;
          px(bx + i, by + j, ola ? '#4f8fc0' : r < 0.3 ? '#174a74' : r < 0.85 ? '#1b5684' : '#22679c');
        }
        continue;
      }
      // Suelo (también bajo muebles, mesas y árboles)
      const [a, b, detalle] = sector ? SUELOS[sector] : enCastillo ? ['#5c5566', '#655e70', '#4a4454'] : ['#1f4a2c', '#255634', '#173a22'];
      for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
        const r = ruido(bx + i, by + j, 1);
        let color = (x + y) % 2 ? a : b;
        if (interior[k(x, y)]) {
          color = (j % 3 === 2) ? '#5a3a1e' : (by + j) % 6 < 3 ? '#8a5a32' : '#7d5230';
        } else {
          if (r < 0.06) color = detalle;
          else if (r < 0.14) color = tono(color, -0.12);
          else if (r > 0.94) color = tono(color, 0.1);
          if (enCastillo && sector && (i === 0 || j === 0)) color = tono(color, -0.18);
        }
        px(bx + i, by + j, color);
      }
      if (t === '#') {
        // Árbol: copa redonda con sombra
        for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
          const d = Math.hypot(i - 3.5, j - 3.3);
          if (d > 4.1) continue;
          const r = ruido(bx + i, by + j, 2);
          px(bx + i, by + j, d > 3.4 ? '#0f2a17' : r < 0.25 ? '#2b6a36' : r < 0.8 ? '#1f5229' : '#3d8a46');
        }
      }
      if (t === 'm') {
        const izq = x > 0 && filas[y][x - 1] === 'm', der = x + 1 < ancho && filas[y][x + 1] === 'm';
        if (sector === cat.config.enfermeria) {
          // Cama: almohada arriba y sábana
          for (let j = 0; j < LADO; j++) for (let i = 1; i < LADO - 1; i++) {
            const marco = i === 1 || i === LADO - 2 || j === LADO - 1;
            px(bx + i, by + j, marco ? '#6a6d80' : j < 2 ? '#f4f4f4' : j === 2 ? '#c9cfdc' : '#dfe6f0');
          }
        } else {
          // Mesa larga: tablero de madera con platos
          for (let j = 1; j < LADO - 1; j++) for (let i = izq ? 0 : 1; i < (der ? LADO : LADO - 1); i++) {
            const plato = (j === 3 || j === 4) && (i === 2 || i === 5);
            px(bx + i, by + j, plato ? '#e8e0c8' : j === 1 || j === LADO - 2 ? '#4a2e18' : j === 2 ? '#8a5a32' : '#6b4426');
          }
        }
      }
    }
  }

  // Muelle en el centro del lago: tablones sobre el agua, encima del centro
  const [mx, my] = cat.mapa.centros[cat.config.lago - 1];
  if (dentro(mx, my - 1) && filas[my - 1][mx] === '~') {
    for (let j = 0; j < LADO; j++) for (let i = 2; i < 6; i++) px(mx * LADO + i, (my - 1) * LADO + j, j % 2 ? '#7a5530' : '#a3774a');
    px(mx * LADO + 2, (my - 1) * LADO, '#4a2e18');
    px(mx * LADO + 5, (my - 1) * LADO, '#4a2e18');
  }

  // Paredes: piedra si tocan el castillo o la lechucería, madera dentro de un mismo sector y seto en el exterior
  const estilo = (x, y, x2, y2) => {
    const s1 = dentro(x, y) ? sectorDe(x, y) : 0, s2 = dentro(x2, y2) ? sectorDe(x2, y2) : 0;
    const piedra = (dentro(x, y) && castillo(x, y)) || (dentro(x2, y2) && castillo(x2, y2)) || s1 === 8 || s2 === 8;
    if (piedra) return ['#8d86a0', '#4d475c', '#2a2634'];
    if (s1 && s1 === s2) return ['#4a2e18', '#2a180c', '#6b4426'];
    return ['#5aa85e', '#123018', '#0c2210'];
  };
  // Línea de dos píxeles sobre un borde; «vertical»: el borde separa casillas a izquierda y derecha
  const linea = (x, y, vertical, colores, discontinua = false) => {
    const [luz, sombra, junta] = colores || [];
    for (let n = -1; n <= LADO; n++) {
      if (discontinua && (n + 8) % 4 >= 2) continue;
      for (let g = 0; g < 2; g++) {
        const color = discontinua ? null : n % 3 === 2 ? junta : g === 0 ? luz : sombra;
        const X = vertical ? (x + 1) * LADO - 1 + g : x * LADO + n;
        const Y = vertical ? y * LADO + n : (y + 1) * LADO - 1 + g;
        if (color) px(X, Y, color);
        else { c.fillStyle = '#fff4d870'; c.fillRect(X, Y, 1, 1); }
      }
    }
  };
  // Marco de una puerta interior (siempre abierta)
  const marcoPuerta = (x, y, vertical) => {
    for (let n = -1; n <= LADO; n++) for (let g = 0; g < 2; g++) {
      const X = vertical ? (x + 1) * LADO - 1 + g : x * LADO + n;
      const Y = vertical ? y * LADO + n : (y + 1) * LADO - 1 + g;
      if (n <= 0 || n >= LADO - 1) px(X, Y, '#3e2614');
      else if (g === 0) px(X, Y, '#a3774a');
    }
  };
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      if (!dentro(x + dx, y + dy)) continue;
      const b = borde(x, y, dx, dy);
      const vertical = dx === 1;
      if (b === MURO) {
        if (filas[y][x] === ',' || filas[y + dy][x + dx] === ',') { if (!castillo(x, y) && !castillo(x + dx, y + dy)) continue; }
        linea(x, y, vertical, estilo(x, y, x + dx, y + dy));
      } else if (b === LIMITE) {
        linea(x, y, vertical, null, true);
      } else if (b === INTERIOR) {
        marcoPuerta(x, y, vertical);
      }
    }
    // El castillo se cierra en el borde del mapa
    if (filas[y][x] !== ',' && castillo(x, y)) {
      const piedra = ['#8d86a0', '#4d475c', '#2a2634'];
      if (x === 0) linea(-1, y, true, piedra);
      if (x === ancho - 1) linea(x, y, true, piedra);
      if (y === 0) linea(x, -1, false, piedra);
      if (y === alto - 1) linea(x, y, false, piedra);
    }
  }
  return lienzo;
}
