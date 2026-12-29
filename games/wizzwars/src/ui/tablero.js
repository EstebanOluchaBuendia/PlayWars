// Tablero cenital en canvas: dibujo, zoom, desplazamiento táctil y toques.

import { sprite, texturaPlano, LADO, tono } from './sprites.js';

const EMOJI_LUGAR = { 1: '🌲', 2: '🌿', 3: '🌊', 4: '⚓', 5: '🌱', 6: '🌾', 7: '⛲', 8: '🦉', 9: '📚', 10: '🍽️', 11: '🏥', 12: '🔮', 13: '🗝️', 14: '🚪', 15: '🔭', 16: '🖼️' };
const MARCO_CRIATURA = { invasion: '#ff3b3b', oleada: '#b9d3ea', dragon: '#ffd23f' };

export function crearTablero(lienzo, { cat, consultas, colorCasa, alTocar }) {
  const ctx = lienzo.getContext('2d');
  let textura = texturaPlano(cat, consultas.sectorDe);
  let { ancho, alto, clave } = cat.mapa;
  let celdasSector = agruparCeldas();

  // Casillas de cada sector (para sombrear los lugares a oscuras)
  function agruparCeldas() {
    const grupos = Array.from({ length: 17 }, () => []);
    for (let y = 0; y < cat.mapa.alto; y++) for (let x = 0; x < cat.mapa.ancho; x++) {
      const n = consultas.sectorDe(x, y);
      if (n) grupos[n].push([x, y]);
    }
    return grupos;
  }

  // Otra partida con otro mapa: se cambia el plano sin crear otro lienzo
  function cambiarMapa(nuevo) {
    if (nuevo.cat === cat) return;
    cat = nuevo.cat;
    consultas = nuevo.consultas;
    textura = texturaPlano(cat, consultas.sectorDe);
    ({ ancho, alto, clave } = cat.mapa);
    celdasSector = agruparCeldas();
    verTodo();
  }
  const cam = { e: 28, ox: 0, oy: 0 };
  let vw = 1, vh = 1, dpr = 1;
  let estado = null;
  let capas = {};
  let animacion = null; // { posiciones: Map(id → {x,y}), ocultas: Set }
  let pedido = false;

  const pedirDibujo = () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => { pedido = false; dibujar(); });
  };

  function redimensionar() {
    const r = lienzo.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const primera = vw === 1;
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    vw = r.width;
    vh = r.height;
    lienzo.width = Math.round(vw * dpr);
    lienzo.height = Math.round(vh * dpr);
    if (primera) verTodo();
    limitar();
    pedirDibujo();
  }
  new ResizeObserver(redimensionar).observe(lienzo);

  function limitar() {
    const m = Math.min(60, vw / 4);
    const W = ancho * cam.e, H = alto * cam.e;
    const rango = (vista, tam) => [Math.min(vista - tam - m, m), Math.max(vista - tam - m, m)];
    const [x0, x1] = rango(vw, W);
    const [y0, y1] = rango(vh, H);
    cam.ox = Math.max(x0, Math.min(x1, cam.ox));
    cam.oy = Math.max(y0, Math.min(y1, cam.oy));
  }

  function zoomEn(px, py, escala) {
    const e = Math.max(9, Math.min(72, escala));
    const cx = (px - cam.ox) / cam.e, cy = (py - cam.oy) / cam.e;
    cam.e = e;
    cam.ox = px - cx * e;
    cam.oy = py - cy * e;
    limitar();
    pedirDibujo();
  }

  function centrarEn(x, y, escala = Math.max(cam.e, 30)) {
    cam.e = Math.max(9, Math.min(72, escala));
    cam.ox = vw / 2 - (x + 0.5) * cam.e;
    cam.oy = vh / 2 - (y + 0.5) * cam.e;
    limitar();
    pedirDibujo();
  }

  function verTodo() {
    cam.e = Math.min(vw / ancho, vh / alto) * 0.98;
    cam.ox = (vw - ancho * cam.e) / 2;
    cam.oy = (vh - alto * cam.e) / 2;
    pedirDibujo();
  }

  // ---------- Entrada: arrastrar, pellizcar, rueda y toque ----------
  const punteros = new Map();
  let arrastre = null;
  let pinza = null;

  const local = e => {
    const r = lienzo.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  lienzo.addEventListener('pointerdown', e => {
    lienzo.setPointerCapture(e.pointerId);
    punteros.set(e.pointerId, local(e));
    if (punteros.size === 1) {
      const p = local(e);
      arrastre = { x: p.x, y: p.y, ox: cam.ox, oy: cam.oy, movido: false };
      pinza = null;
    } else if (punteros.size === 2) {
      const [a, b] = [...punteros.values()];
      pinza = { d: Math.hypot(a.x - b.x, a.y - b.y), e: cam.e, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ox: cam.ox, oy: cam.oy };
      if (arrastre) arrastre.movido = true;
    }
  });

  lienzo.addEventListener('pointermove', e => {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, local(e));
    if (pinza && punteros.size >= 2) {
      const [a, b] = [...punteros.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      cam.ox = pinza.ox + (mx - pinza.mx);
      cam.oy = pinza.oy + (my - pinza.my);
      zoomEn(mx, my, pinza.e * d / Math.max(1, pinza.d));
    } else if (arrastre) {
      const p = local(e);
      const dx = p.x - arrastre.x, dy = p.y - arrastre.y;
      if (!arrastre.movido && Math.hypot(dx, dy) > 7) arrastre.movido = true;
      if (arrastre.movido) {
        cam.ox = arrastre.ox + dx;
        cam.oy = arrastre.oy + dy;
        limitar();
        pedirDibujo();
      }
    }
  });

  const soltar = e => {
    if (!punteros.has(e.pointerId)) return;
    const p = local(e);
    punteros.delete(e.pointerId);
    if (punteros.size === 0) {
      if (arrastre && !arrastre.movido && e.type === 'pointerup') {
        const fx = (p.x - cam.ox) / cam.e, fy = (p.y - cam.oy) / cam.e;
        const x = Math.floor(fx), y = Math.floor(fy);
        if (x >= 0 && y >= 0 && x < ancho && y < alto) alTocar(x, y, pasoCercano(fx, fy));
      }
      arrastre = null;
      pinza = null;
    } else if (punteros.size === 1) {
      const [q] = [...punteros.values()];
      arrastre = { x: q.x, y: q.y, ox: cam.ox, oy: cam.oy, movido: true };
      pinza = null;
    }
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);

  lienzo.addEventListener('wheel', e => {
    e.preventDefault();
    const p = local(e);
    zoomEn(p.x, p.y, cam.e * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  }, { passive: false });

  // Paso (puerta) cuyo centro está a menos de 0,3 casillas del toque, o -1
  function pasoCercano(fx, fy) {
    let mejor = -1, dMin = 0.3;
    cat.mapa.pasos.forEach((p, i) => {
      const [mx, my] = p.lado === 'E' ? [p.x + 1, p.y + 0.5] : [p.x + 0.5, p.y + 1];
      const d = Math.hypot(fx - mx, fy - my);
      if (d < dMin) { dMin = d; mejor = i; }
    });
    return mejor;
  }

  // ---------- Dibujo ----------
  function celda(x, y) {
    return [cam.ox + x * cam.e, cam.oy + y * cam.e];
  }

  function ponerSprite(img, x, y, escala = 1, rotar = false) {
    const [sx, sy] = celda(x, y);
    const t = cam.e * escala;
    const d = (cam.e - t) / 2;
    if (rotar) {
      ctx.save();
      ctx.translate(sx + cam.e / 2, sy + cam.e / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -t / 2, -t / 2, t, t);
      ctx.restore();
    } else {
      ctx.drawImage(img, sx + d, sy + d, t, t);
    }
  }

  function rellenar(x, y, color, margen = 0) {
    const [sx, sy] = celda(x, y);
    ctx.fillStyle = color;
    ctx.fillRect(sx + margen, sy + margen, cam.e - 2 * margen, cam.e - 2 * margen);
  }

  function marco(x, y, color, grosor = 2, margen = 1) {
    const [sx, sy] = celda(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = grosor;
    ctx.strokeRect(sx + margen + grosor / 2, sy + margen + grosor / 2, cam.e - 2 * margen - grosor, cam.e - 2 * margen - grosor);
  }

  function texto(t, x, y, { color = '#fff4d8', tam = 0.42, alinear = 'center', base = 'middle', sombra = true, dx = 0.5, dy = 0.5 } = {}) {
    const [sx, sy] = celda(x, y);
    ctx.font = `bold ${Math.max(8, Math.round(cam.e * tam))}px "Courier New", monospace`;
    ctx.textAlign = alinear;
    ctx.textBaseline = base;
    if (sombra) { ctx.fillStyle = '#000a'; ctx.fillText(t, sx + cam.e * dx + 1, sy + cam.e * dy + 1); }
    ctx.fillStyle = color;
    ctx.fillText(t, sx + cam.e * dx, sy + cam.e * dy);
  }

  function disco(x, y, relleno, borde, radio = 0.44) {
    const [sx, sy] = celda(x, y);
    ctx.beginPath();
    ctx.arc(sx + cam.e / 2, sy + cam.e / 2, cam.e * radio, 0, Math.PI * 2);
    ctx.fillStyle = relleno;
    ctx.fill();
    if (borde) { ctx.lineWidth = Math.max(1.5, cam.e * 0.07); ctx.strokeStyle = borde; ctx.stroke(); }
  }

  function copiarTextura(desdeX, desdeY, x, y) {
    const [sx, sy] = celda(x, y);
    ctx.drawImage(textura, desdeX * LADO, desdeY * LADO, LADO, LADO, sx, sy, cam.e, cam.e);
  }

  // Rectángulo a lo largo del borde de un paso: de «desde» a «hasta» (0–1) de su largo y «grosor» en casillas
  function barra(p, desde, hasta, grosor, color) {
    const [sx, sy] = celda(p.x, p.y);
    const g = Math.max(2, cam.e * grosor);
    ctx.fillStyle = color;
    if (p.lado === 'E') ctx.fillRect(sx + cam.e - g / 2, sy + cam.e * desde, g, cam.e * (hasta - desde));
    else ctx.fillRect(sx + cam.e * desde, sy + cam.e - g / 2, cam.e * (hasta - desde), g);
  }

  function centroPaso(p) {
    const [sx, sy] = celda(p.x, p.y);
    return p.lado === 'E' ? [sx + cam.e, sy + cam.e / 2] : [sx + cam.e / 2, sy + cam.e];
  }

  function dibujarPasos() {
    const G = 0.25; // grosor de las paredes
    cat.mapa.pasos.forEach((p, i) => {
      const e = estado.pasos[i];
      const abierto = consultas.pasoAbierto(estado, i);
      const piedra = cat.mapa.castilloPorCelda[cat.mapa.clave(p.x, p.y)] || cat.mapa.castilloPorCelda[cat.mapa.clave(p.x2, p.y2)] || p.une.includes(8);
      const jamba = piedra ? '#8d86a0' : '#24572a';
      const jambas = (color = jamba) => { barra(p, -0.05, 0.16, G, color); barra(p, 0.84, 1.05, G, color); };
      const [cx, cy] = centroPaso(p);
      if (p.tipo === 'camino') {
        barra(p, 0.12, 0.88, 0.6, '#a88a55b0');
      } else if (p.tipo === 'secreta' && !e.revelado) {
        barra(p, -0.05, 1.05, G, jamba);
        if (capas.revelar) { ctx.strokeStyle = '#ff80ff'; ctx.lineWidth = 2; ctx.strokeRect(cx - cam.e * 0.5, cy - cam.e * 0.5, cam.e, cam.e); }
      } else if (p.tipo === 'agrietado' && !abierto) {
        barra(p, -0.05, 1.05, G, jamba);
        ctx.strokeStyle = '#15121c';
        ctx.lineWidth = Math.max(1, cam.e * 0.05);
        ctx.beginPath();
        for (let n = 0; n <= 4; n++) {
          const a = -0.4 + n * 0.2, b = (n % 2 ? 1 : -1) * 0.07;
          const [x, y] = p.lado === 'E' ? [cx + b * cam.e, cy + a * cam.e] : [cx + a * cam.e, cy + b * cam.e];
          if (n === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if ((p.tipo === 'cerrada' || p.tipo === 'nocturna') && !abierto) {
        const [madera, hoja, adorno] = p.tipo === 'cerrada' ? ['#3e2614', '#8a5a32', '#ffd23f'] : ['#141030', '#2e3a7a', '#f3e48a'];
        barra(p, -0.05, 1.05, G * 1.3, madera);
        barra(p, 0.1, 0.9, G * 0.8, hoja);
        ctx.fillStyle = adorno;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1.5, cam.e * 0.08), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Abierta (o ya abierta): jambas y umbral
        jambas(p.tipo === 'nocturna' ? '#2e3a7a' : jamba);
        if (p.tipo === 'agrietado') {
          ctx.fillStyle = '#6d667c';
          for (const [a, b] of [[0.25, -0.2], [0.4, 0.15], [0.62, -0.1], [0.75, 0.2]]) {
            const [x, y] = p.lado === 'E' ? [cx + b * cam.e, cy + (a - 0.5) * cam.e] : [cx + (a - 0.5) * cam.e, cy + b * cam.e];
            ctx.fillRect(x - cam.e * 0.05, y - cam.e * 0.05, cam.e * 0.1, cam.e * 0.1);
          }
        } else {
          barra(p, 0.16, 0.84, G * 0.35, p.tipo === 'secreta' ? '#4d2a6e' : p.tipo === 'nocturna' ? '#3a4a9a' : '#6b4426');
        }
      }
      if (e.roto) {
        // Escombros que dejó el troll
        barra(p, -0.05, 1.05, G * 1.3, '#5a5160');
        ctx.fillStyle = '#9a909e';
        for (const [a, b] of [[0.2, -0.15], [0.38, 0.12], [0.55, -0.08], [0.72, 0.16], [0.86, -0.12]]) {
          const [x, y] = p.lado === 'E' ? [cx + b * cam.e, cy + (a - 0.5) * cam.e] : [cx + (a - 0.5) * cam.e, cy + b * cam.e];
          ctx.fillRect(x - cam.e * 0.07, y - cam.e * 0.07, cam.e * 0.14, cam.e * 0.14);
        }
      }
      if (e.maldito) {
        barra(p, -0.05, 1.05, G * 1.2, '#8a3cd0dd');
        ctx.fillStyle = '#e0a0ff';
        ctx.fillRect(cx - 1, cy - 1, 3, 3);
      }
    });
  }

  function marcoPaso(i, color, grosor) {
    const p = cat.mapa.pasos[i];
    const [cx, cy] = centroPaso(p);
    const [w, h] = p.lado === 'E' ? [cam.e * 0.6, cam.e * 1.1] : [cam.e * 1.1, cam.e * 0.6];
    ctx.strokeStyle = color;
    ctx.lineWidth = grosor;
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
  }

  function spriteMueble(p) {
    const exterior = p.sala <= 8;
    if (p.tipo === 'estantería') return exterior ? 'tronco' : 'estanteria';
    if (p.tipo === 'armario') return exterior ? 'roca' : 'armario';
    return exterior ? 'arbusto' : 'cofre';
  }

  function dibujarMuebles() {
    const mision = estado.mision;
    for (const p of cat.mapa.puntos) {
      const e = estado.puntos[p.id];
      const [sx, sy] = celda(p.x, p.y);
      if (e.ficha && !e.conocida) {
        // Halo de ficha pendiente
        const g = ctx.createRadialGradient(sx + cam.e / 2, sy + cam.e / 2, cam.e * 0.15, sx + cam.e / 2, sy + cam.e / 2, cam.e * 0.7);
        g.addColorStop(0, '#ffe68a88');
        g.addColorStop(1, '#ffe68a00');
        ctx.fillStyle = g;
        ctx.fillRect(sx - cam.e * 0.2, sy - cam.e * 0.2, cam.e * 1.4, cam.e * 1.4);
      }
      ponerSprite(sprite(spriteMueble(p)), p.x, p.y, 0.92);
      if (!e.ficha) {
        rellenar(p.x, p.y, '#0b0a18a0', 1);
        texto('×', p.x, p.y, { color: '#c9b9a0', tam: 0.55 });
      } else if (e.conocida || capas.revelar) {
        const v = estado.fichas[e.ficha];
        disco(p.x, p.y, v ? '#3a2a08ee' : '#222a', v ? '#ffd23f' : '#888', 0.27);
        texto(String(v), p.x, p.y, { color: v ? '#ffe68a' : '#bbb', tam: 0.38 });
      }
      if (e.cerrado) ponerSprite(sprite('candado'), p.x + 0.45, p.y + 0.45, 0.5);
      if (mision && mision.id === 'AVE04') {
        const g = mision.grupos.find(gr => gr.sectores.includes(p.sala));
        if (g && !g.encontrado && g.candidatos.includes(p.id)) {
          if (g.senalado) texto('🌙', p.x, p.y, { tam: 0.5, dx: 0.8, dy: 0.18, sombra: false });
          else if (capas.revelar && g.fragmento === p.id) texto('🌙', p.x, p.y, { tam: 0.4, dx: 0.8, dy: 0.18, sombra: false });
          else { const [cx, cy] = celda(p.x, p.y); ctx.fillStyle = '#e8e0a0'; ctx.fillRect(cx + cam.e * 0.78, cy + cam.e * 0.08, Math.max(2, cam.e * 0.1), Math.max(2, cam.e * 0.1)); }
        }
      }
    }
  }

  function dibujarCentros() {
    const usados = (estado.turno && estado.actividadesHoy[estado.turno.jugador]) || [];
    cat.mapa.centros.forEach(([x, y], i) => {
      const sector = i + 1;
      const usado = usados.includes(sector);
      ctx.globalAlpha = usado ? 0.4 : 0.95;
      disco(x, y, '#140f22cc', '#e0b860', 0.4);
      ctx.font = `${Math.round(cam.e * 0.5)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const [sx, sy] = celda(x, y);
      ctx.fillText(EMOJI_LUGAR[sector], sx + cam.e / 2, sy + cam.e / 2 + 1);
      ctx.globalAlpha = 1;
    });
  }

  function dibujarNombres() {
    if (cam.e < 18) return;
    cat.mapa.etiquetas.forEach(([x, y], i) => {
      const nombre = cat.lugarPorSector[i + 1].lugar;
      const [sx, sy] = celda(x, y);
      ctx.font = `bold ${Math.round(Math.min(14, cam.e * 0.42))}px Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#000b';
      ctx.fillText(nombre, sx + 2, sy + 2);
      ctx.fillStyle = '#fff4d8d0';
      ctx.fillText(nombre, sx + 1, sy + 1);
    });
  }

  function posicion(k) {
    if (animacion && animacion.posiciones.has(k.id)) return animacion.posiciones.get(k.id);
    return k;
  }

  function dibujarPiezas() {
    for (const k of estado.criaturas) {
      if (animacion && animacion.ocultas.has(k.id)) continue;
      const def = cat.criaturas[k.tipo];
      const { x, y } = posicion(k);
      disco(x, y, '#3a1420e6', MARCO_CRIATURA[k.marca] || '#c0505a', k.tipo === 'CRI10' ? 0.5 : 0.44);
      ponerSprite(sprite(k.tipo), x, y, k.tipo === 'CRI10' ? 0.9 : 0.72);
      // Vida
      const [sx, sy] = celda(x, y);
      const ancho = cam.e * 0.8, fr = Math.max(0, k.vida) / def.vida;
      ctx.fillStyle = '#000c';
      ctx.fillRect(sx + cam.e * 0.1, sy + cam.e * 0.86, ancho, Math.max(2, cam.e * 0.1));
      ctx.fillStyle = fr > 0.5 ? '#5ad16a' : fr > 0.25 ? '#e8c23f' : '#e0464e';
      ctx.fillRect(sx + cam.e * 0.1, sy + cam.e * 0.86, ancho * fr, Math.max(2, cam.e * 0.1));
      if (k.pierde) texto('z', x, y, { tam: 0.36, dx: 0.86, dy: 0.14, color: '#a8c8ff' });
    }
    for (const a of estado.aliados || []) {
      if (a.tipo === 'perdido') {
        disco(a.x, a.y, '#3b3326', '#fff4d8', 0.44);
        ponerSprite(sprite('estudiante', { h: '#b08a5a', d: '#6b5232' }), a.x, a.y, 0.7);
        if (cam.e >= 22) texto('N', a.x, a.y, { tam: 0.3, dx: 0.14, dy: 0.14 });
      } else {
        disco(a.x, a.y, '#1d3a2a', '#7cffb0', 0.44);
        ponerSprite(sprite(a.tipo), a.x, a.y, 0.76);
      }
    }
    const turno = estado.turno && estado.turno.jugador;
    for (const j of estado.jugadores) {
      if (!j.activo) continue;
      const color = colorCasa(j.casa);
      if (j.id === turno) disco(j.x, j.y, '#ffe68a33', '#ffe68a', 0.52);
      disco(j.x, j.y, tono(color, -0.55), color, 0.44);
      ponerSprite(sprite('estudiante', { h: color, d: tono(color, -0.4) }), j.x, j.y, 0.74);
      if (cam.e >= 22) texto(j.nombre.slice(0, 1).toUpperCase(), j.x, j.y, { tam: 0.3, dx: 0.14, dy: 0.14 });
    }
  }

  function dibujarCapas() {
    if (capas.alcanzables) {
      ctx.fillStyle = '#7cc8ff2e';
      for (const k of capas.alcanzables) {
        const x = k % ancho, y = Math.floor(k / ancho);
        const [sx, sy] = celda(x, y);
        ctx.fillRect(sx + 1, sy + 1, cam.e - 2, cam.e - 2);
      }
    }
    if (capas.planCriatura && capas.planCriatura.length) {
      ctx.setLineDash([cam.e * 0.2, cam.e * 0.15]);
      trazar(capas.planCriatura, '#ff5a5aee');
      ctx.setLineDash([]);
    }
    if (capas.ruta && capas.ruta.length) trazar(capas.ruta, capas.rutaValida === false ? '#ff8a8acc' : '#ffe68aee');
    if (capas.objetivos) for (const k of capas.objetivos) {
      const x = k % ancho, y = Math.floor(k / ancho);
      rellenar(x, y, '#ffe68a30');
      marco(x, y, '#ffe68a', Math.max(2, cam.e * 0.08), 0);
    }
    if (capas.objetivosPaso) for (const i of capas.objetivosPaso) {
      const p = cat.mapa.pasos[i];
      const [cx, cy] = centroPaso(p);
      ctx.fillStyle = '#ffe68a40';
      const [w, h] = p.lado === 'E' ? [cam.e * 0.6, cam.e * 1.1] : [cam.e * 1.1, cam.e * 0.6];
      ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
      marcoPaso(i, '#ffe68a', Math.max(2, cam.e * 0.08));
    }
    if (capas.seleccionPaso !== undefined) marcoPaso(capas.seleccionPaso, '#ffffff', Math.max(2, cam.e * 0.08));
    if (capas.marcados) for (const k of capas.marcados) {
      const x = k % ancho, y = Math.floor(k / ancho);
      rellenar(x, y, '#5ad16a55');
      marco(x, y, '#5ad16a', Math.max(2, cam.e * 0.1), 0);
    }
    if (capas.seleccion) {
      const { x, y } = capas.seleccion;
      const [sx, sy] = celda(x, y);
      const l = cam.e * 0.3;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, cam.e * 0.08);
      ctx.beginPath();
      for (const [cx, cy, dx, dy] of [[sx, sy, 1, 1], [sx + cam.e, sy, -1, 1], [sx, sy + cam.e, 1, -1], [sx + cam.e, sy + cam.e, -1, -1]]) {
        ctx.moveTo(cx + dx * l, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * l);
      }
      ctx.stroke();
      if (capas.coste !== undefined) texto(String(capas.coste), x, y, { tam: 0.45, color: capas.rutaValida === false ? '#ff9a9a' : '#ffe68a', dy: -0.25 });
    }
  }

  function trazar(ruta, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, cam.e * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ruta.forEach((p, i) => {
      const [sx, sy] = celda(p.x, p.y);
      const cx = sx + cam.e / 2, cy = sy + cam.e / 2;
      if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }

  // Lugares a oscuras (solo se explora con Lumos): sombra bajo las figuras
  function dibujarOscuridad() {
    ctx.fillStyle = '#00000059';
    for (let n = 1; n <= 16; n++) {
      if (!consultas.aOscuras(estado, n)) continue;
      for (const [x, y] of celdasSector[n]) ctx.fillRect(cam.ox + x * cam.e, cam.oy + y * cam.e, cam.e + 0.5, cam.e + 0.5);
    }
  }

  function dibujar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0b0718';
    ctx.fillRect(0, 0, vw, vh);
    if (!estado) return;
    ctx.drawImage(textura, cam.ox, cam.oy, ancho * cam.e, alto * cam.e);
    dibujarPasos();
    dibujarMuebles();
    dibujarCentros();
    dibujarOscuridad();
    dibujarCapas();
    dibujarPiezas();
    dibujarNombres();
    // Sombra de noche
    if (estado.fase >= 2) {
      ctx.fillStyle = estado.fase === 3 ? '#05031866' : '#0a083044';
      ctx.fillRect(cam.ox, cam.oy, ancho * cam.e, alto * cam.e);
    }
  }

  // Animación de los movimientos de criaturas a partir de los hechos
  function animarCriaturas(anterior, hechos, alTerminar) {
    const pasos = hechos.filter(h => h.tipo === 'mueveCriatura' || h.tipo === 'empuje');
    if (!pasos.length || !anterior) { alTerminar && alTerminar(); return; }
    const posiciones = new Map();
    for (const h of pasos) {
      if (posiciones.has(h.criatura)) continue;
      const antes = anterior.criaturas.find(k => k.id === h.criatura);
      if (antes) posiciones.set(h.criatura, { x: antes.x, y: antes.y });
    }
    animacion = { posiciones, ocultas: new Set() };
    let i = 0;
    const tic = () => {
      if (i >= pasos.length) { animacion = null; pedirDibujo(); alTerminar && alTerminar(); return; }
      const h = pasos[i++];
      posiciones.set(h.criatura, { x: h.x, y: h.y });
      pedirDibujo();
      setTimeout(tic, pasos.length > 24 ? 70 : 140);
    };
    tic();
  }

  return {
    actualizar(nuevo) { estado = nuevo; pedirDibujo(); },
    capas(nuevas) { capas = nuevas || {}; pedirDibujo(); },
    centrarEn,
    verTodo,
    zoom(f) { zoomEn(vw / 2, vh / 2, cam.e * f); },
    animarCriaturas,
    redibujar: pedirDibujo,
    cambiarMapa,
    clave: (x, y) => clave(x, y)
  };
}
