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
  candado: { filas: ['..yyy...', '.y...y..', '.y...y..', 'yyyyyyy.', 'yyykyyy.', 'yyykyyy.', 'yyyyyyy.', '........'], paleta: { y: '#ffd23f', k: '#3a2a10' } },
  puertaCerrada: { filas: ['kddddddk', 'kdbbbbdk', 'kdbbbbdk', 'kdbbyydk', 'kdbbyydk', 'kdbbbbdk', 'kdbbbbdk', 'kddddddk'], paleta: { k: '#2a1e14', d: '#5a3a1e', b: '#8a5a32', y: '#ffd23f' } },
  puertaAbierta: { filas: ['kd....dk', 'kd....dk', 'kd....dk', 'kd....dk', 'kd....dk', 'kd....dk', 'kd....dk', 'kd....dk'], paleta: { k: '#2a1e14', d: '#8a5a32' } },
  nocturnaCerrada: { filas: ['kuuuuuuk', 'kuuuuuuk', 'kuuyyuuk', 'kuyyuuuk', 'kuyyuuuk', 'kuuyyuuk', 'kuuuuuuk', 'kuuuuuuk'], paleta: { k: '#141030', u: '#2e3a7a', y: '#f3e48a' } },
  nocturnaAbierta: { filas: ['ku....uk', 'ku....uk', 'ku....uk', 'ku..y.uk', 'ku....uk', 'ku....uk', 'ku....uk', 'ku....uk'], paleta: { k: '#141030', u: '#2e3a7a', y: '#f3e48a' } },
  grieta: { filas: ['ssssssss', 'sssksss.', 'ssskkss.', 'sskssss.', 'skkssks.', 'ssskkks.', 'ssssskss', 'ssssssss'], paleta: { s: '#4d475c', k: '#15121c', '.': '#4d475c' } },
  escombros: { filas: ['........', '.s......', '....s...', '..ss....', '......s.', '.s..ss..', '....s...', '........'], paleta: { s: '#6d667c' } },
  arco: { filas: ['ssssssss', 'ss....ss', 's......s', 's......s', 's......s', 's......s', 's......s', 's......s'], paleta: { s: '#4d475c' } },
  maldito: { filas: ['p.p.p.p.', '.p.p.p.p', 'p.ppp.p.', '.ppPpp.p', 'p.pPPp..', '.p.ppp.p', 'p.p.p.p.', '.p.p.p.p'], paleta: { p: '#8a3cd0', P: '#e0a0ff' } }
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

// ---------- Textura del plano (suelos y muros), 8 píxeles por casilla ----------

const SUELOS = {
  1: ['#1f4a2c', '#255634', '#173a22'], 2: ['#2f6a36', '#367a3e', '#e8d36a'], 3: ['#1d5a8a', '#22679c', '#5fa8d8'],
  4: ['#b39459', '#bea064', '#8c7040'], 5: ['#3b6e35', '#437a3c', '#2c5428'], 6: ['#4a8a3c', '#529444', '#3d7432'],
  7: ['#7d7466', '#877d6e', '#635b50'], 8: ['#5f6e45', '#68784c', '#9a9a8a'], 9: ['#5e3f28', '#684630', '#4a3020'],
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

export function texturaPlano(cat, sectorDe) {
  const { ancho, alto, filas } = cat.mapa;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho * LADO;
  lienzo.height = alto * LADO;
  const c = lienzo.getContext('2d');
  const px = (x, y, color) => { c.fillStyle = color; c.fillRect(x, y, 1, 1); };

  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const t = filas[y][x];
      const bx = x * LADO, by = y * LADO;
      const castillo = cat.mapa.castilloPorCelda[y * ancho + x] === 1;
      if (t === '#') {
        for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
          if (castillo) {
            const fila = Math.floor(j / 4);
            const junta = j % 4 === 3 || (i + (fila % 2) * 4) % 8 === 7;
            px(bx + i, by + j, junta ? '#2a2634' : j % 4 === 0 ? '#4d475c' : '#3b3648');
          } else {
            const r = ruido(bx + i, by + j);
            px(bx + i, by + j, r < 0.15 ? '#0c1c12' : r < 0.55 ? '#163020' : r < 0.85 ? '#1f4429' : '#2b5a35');
          }
        }
        continue;
      }
      const sector = sectorDe(x, y);
      const [a, b, detalle] = sector ? SUELOS[sector] : castillo ? ['#5c5566', '#655e70', '#4a4454'] : ['#8a6a3a', '#946f3e', '#6e5230'];
      for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) {
        const r = ruido(bx + i, by + j, 1);
        let color = (x + y) % 2 ? a : b;
        if (r < 0.06) color = detalle;
        else if (r < 0.14) color = tono(color, -0.12);
        else if (r > 0.94) color = tono(color, 0.1);
        // Baldosas en el castillo
        if (castillo && sector && (i === 0 || j === 0)) color = tono(color, -0.18);
        px(bx + i, by + j, color);
      }
    }
  }

  // Muelle en el centro del lago
  const [mx, my] = cat.mapa.centros[2];
  c.fillStyle = '#7a5530';
  c.fillRect(mx * LADO - 8, my * LADO + 1, 24, 6);
  c.fillStyle = '#a3774a';
  for (let i = 0; i < 24; i += 3) c.fillRect(mx * LADO - 8 + i, my * LADO + 1, 2, 6);
  return lienzo;
}
