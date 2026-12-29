// Tablero cenital en canvas: dibujo, zoom, desplazamiento táctil y toques.

import { sprite, texturaPlano, LADO, tono } from './sprites.js';

const EMOJI_LUGAR = { 1: '🌲', 2: '🌿', 3: '🌊', 4: '⚓', 5: '🌱', 6: '🌾', 7: '⛲', 8: '🦉', 9: '📚', 10: '🍽️', 11: '🏥', 12: '🔮', 13: '🗝️', 14: '🚪', 15: '🔭', 16: '🖼️' };
const MARCO_CRIATURA = { invasion: '#ff3b3b', oleada: '#b9d3ea', dragon: '#ffd23f' };

export function crearTablero(lienzo, { cat, consultas, colorCasa, alTocar }) {
  const ctx = lienzo.getContext('2d');
  const textura = texturaPlano(cat, consultas.sectorDe);
  const { ancho, alto, clave } = cat.mapa;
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
        const x = Math.floor((p.x - cam.ox) / cam.e), y = Math.floor((p.y - cam.oy) / cam.e);
        if (x >= 0 && y >= 0 && x < ancho && y < alto) alTocar(x, y);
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

  function dibujarPasos() {
    cat.mapa.pasos.forEach((p, i) => {
      const e = estado.pasos[i];
      const vertical = p.cruce === 'horizontal'; // paso en un muro vertical: se cruza en horizontal
      const abierto = consultas.pasoAbierto(estado, i);
      if (p.tipo === 'secreta' && !e.revelado) {
        copiarTextura(p.x, p.y - 1, p.x, p.y);
        if (capas.revelar) marco(p.x, p.y, '#ff80ff', 1);
      } else if (p.tipo === 'secreta') {
        ponerSprite(sprite('arco'), p.x, p.y, 1, vertical);
      } else if (p.tipo === 'agrietado') {
        if (abierto) ponerSprite(sprite('escombros'), p.x, p.y);
        else ponerSprite(sprite('grieta'), p.x, p.y);
      } else if (p.tipo === 'cerrada') {
        ponerSprite(sprite(e.abierto ? 'puertaAbierta' : 'puertaCerrada'), p.x, p.y, 1, vertical);
      } else if (p.tipo === 'nocturna') {
        ponerSprite(sprite(abierto ? 'nocturnaAbierta' : 'nocturnaCerrada'), p.x, p.y, 1, vertical);
      } else if (p.tipo === 'abierta') {
        ponerSprite(sprite('puertaAbierta'), p.x, p.y, 1, vertical);
      }
      if (e.maldito) ponerSprite(sprite('maldito'), p.x, p.y);
    });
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
    clave
  };
}
