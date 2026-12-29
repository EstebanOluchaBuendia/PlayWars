// Diálogos modales y avisos breves. Construidos con DOM (sin innerHTML con datos de jugadores).

export function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'clase') nodo.className = v;
    else if (k === 'texto') nodo.textContent = v;
    else if (/^al[A-Z]/.test(k)) nodo.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'estilo') for (const [p, x] of Object.entries(v)) nodo.style.setProperty(p.startsWith('--') ? p : p.replace(/[A-Z]/g, m => '-' + m.toLowerCase()), x);
    else if (v === true) nodo.setAttribute(k, '');
    else nodo.setAttribute(k, v);
  }
  for (const h of hijos.flat()) if (h !== null && h !== undefined && h !== false) nodo.append(h instanceof Node ? h : String(h));
  return nodo;
}

const dialogo = () => document.getElementById('dialogo');
let cola = Promise.resolve();

// Abre un diálogo y resuelve con el valor del botón pulsado.
// opciones: { titulo, cuerpo (nodos), botones: [{ texto, valor, clase, desactivado }], obligatorio, clase }
export function preguntar(opciones) {
  const paso = cola.then(() => new Promise(resolver => {
    const d = dialogo();
    const caja = document.getElementById('dialogo-cuerpo');
    caja.replaceChildren();
    d.className = 'dialogo ' + (opciones.clase || '');
    if (opciones.titulo) caja.append(el('h2', { texto: opciones.titulo }));
    const cuerpo = el('div', { clase: 'dialogo-texto' }, opciones.cuerpo || []);
    caja.append(cuerpo);
    const fila = el('div', { clase: 'dialogo-botones' });
    let resuelto = false;
    const cerrar = valor => {
      if (resuelto) return;
      resuelto = true;
      d.close();
      resolver(valor);
    };
    for (const b of opciones.botones || [{ texto: 'Aceptar', valor: true }]) {
      const boton = el('button', { type: 'button', clase: 'boton ' + (b.clase || ''), texto: b.texto, disabled: b.desactivado });
      boton.addEventListener('click', () => {
        const valor = typeof b.valor === 'function' ? b.valor() : b.valor;
        if (valor === undefined) return; // la validación del botón impide cerrar
        cerrar(valor);
      });
      fila.append(boton);
    }
    caja.append(fila);
    d.oncancel = e => {
      if (opciones.obligatorio) e.preventDefault();
      else cerrar(null);
    };
    // Por si el navegador lo cierra por su cuenta. Un «close» atrasado del diálogo anterior
    // llega con este ya abierto y se ignora.
    d.onclose = () => { if (!d.open) cerrar(null); };
    d.showModal();
    const primero = fila.querySelector('button.principal:not([disabled])') || fila.querySelector('button:not([disabled])');
    if (primero && !opciones.sinFoco) primero.focus();
  }));
  cola = paso.catch(() => {});
  return paso;
}

export const confirmar = (titulo, texto, si = 'Sí', no = 'Cancelar') =>
  preguntar({ titulo, cuerpo: [el('p', { texto })], botones: [{ texto: no, valor: false }, { texto: si, valor: true, clase: 'principal' }] });

// Elección múltiple con casillas: devuelve la lista elegida (exactamente n si se indica)
export function elegirVarios({ titulo, explicacion, opciones, n, obligatorio = true, textoBoton = 'Confirmar' }) {
  const marcadas = new Set();
  const aviso = el('p', { clase: 'dialogo-aviso' });
  const lista = el('div', { clase: 'lista-opciones' }, opciones.map(o => {
    const caja = el('input', { type: 'checkbox', value: o.valor });
    caja.addEventListener('change', () => {
      if (caja.checked) marcadas.add(o.valor); else marcadas.delete(o.valor);
      aviso.textContent = `${marcadas.size} de ${n}`;
    });
    return el('label', { clase: 'opcion' }, caja, el('span', {}, el('b', { texto: o.titulo }), o.detalle ? el('small', { texto: o.detalle }) : null));
  }));
  aviso.textContent = `0 de ${n}`;
  return preguntar({
    titulo,
    obligatorio,
    cuerpo: [explicacion ? el('p', { texto: explicacion }) : null, lista, aviso],
    botones: [{
      texto: textoBoton, clase: 'principal',
      valor: () => {
        if (marcadas.size !== n) { aviso.textContent = `Elige exactamente ${n} (llevas ${marcadas.size})`; return undefined; }
        return [...marcadas];
      }
    }]
  });
}

// Elección de una opción con botones grandes
export function elegirUno({ titulo, explicacion, opciones, cancelable = true }) {
  return preguntar({
    titulo,
    obligatorio: !cancelable,
    clase: 'dialogo-lista',
    cuerpo: [explicacion ? el('p', { texto: explicacion }) : null],
    botones: [
      ...opciones.map(o => ({ texto: o.titulo, valor: o.valor, clase: 'opcion-boton ' + (o.clase || ''), desactivado: o.desactivado })),
      ...(cancelable ? [{ texto: 'Cancelar', valor: null }] : [])
    ]
  });
}

// ---------- Avisos breves (no bloquean) ----------
export function avisar(texto, tipo = 'info', duracion = 3800) {
  const zona = document.getElementById('avisos');
  if (!zona) return;
  const aviso = el('div', { clase: 'aviso aviso-' + tipo, texto, role: 'status' });
  zona.append(aviso);
  while (zona.children.length > 5) zona.firstChild.remove();
  setTimeout(() => aviso.classList.add('saliendo'), duracion);
  setTimeout(() => aviso.remove(), duracion + 400);
  aviso.addEventListener('click', () => aviso.remove());
}
