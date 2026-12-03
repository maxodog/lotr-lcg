// Mapa de misiones sobre el mapa de la Tierra Media (assets/ui/mapa-tierra-media.webp).
// A la derecha se eligen expansiones y dificultades; solo se muestran esas misiones, unidas en el orden de la historia.
// Las misiones cercanas se agrupan en un solo ícono con su número; al acercarse se separan.
// Estrellas: ★ Normal sin efecto sombra · ★★ Normal con efecto sombra · ★★★ Dos jugadores con efecto sombra. 
// Uso: MapaLOTR.abrir({ logros: U.logros(), raiz: '../', alJugar: (id) => ... (opcional), textoCerrar, alCerrar })
window.MapaLOTR = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1600, H = 900, PX = W / 1080;            // los lugares están en píxeles del mapa de 1080 × 607
  const svgEl = (tag, at, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
  const el = (tag, cls, txt) => { const d = document.createElement(tag); if (cls) d.className = cls; if (txt !== undefined) d.textContent = txt; return d; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TIPO = { caja: 'Caja básica', ciclo: 'Ciclo', deluxe: 'Expansión de lujo', saga: 'Saga' };
  // las sagas que forman un solo viaje
  const VIAJES = [['hobbit1', 'hobbit2'], ['jinetes', 'camino', 'traicion', 'tierrasombra', 'llama', 'montefuego']];
  const K_FILTRO = 'lotr-mapa-filtro';

  const estrellas = (l) => (l['normal-si-2j'] ? 3 : l['normal-si'] ? 2 : l['normal-no'] ? 1 : 0);
  const cumplida = (l) => Object.keys(l).length > 0;
  function estrellaPath(cx, cy, r) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1); }
    return d + 'Z';
  }
  const curva = (pts) => {
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
      d += ` Q${(mx - dy * 0.15).toFixed(1)},${(my + dx * 0.15).toFixed(1)} ${b.x},${b.y}`;
    }
    return d;
  };
  const fecha = (t) => { try { return new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } };
  const leerFiltro = () => { try { return JSON.parse(localStorage.getItem(K_FILTRO)); } catch (e) { return null; } };
  const guardarFiltro = (f) => { try { localStorage.setItem(K_FILTRO, JSON.stringify({ exps: [...f.exps], difs: [...f.difs] })); } catch (e) { /* sin almacenamiento */ } };

  // Desbloqueo por dificultad: el nivel más bajo está abierto; cada nivel siguiente (de los que existen entre
  // las misiones jugables) se abre al ganar una misión del nivel anterior en Normal con efecto sombra.
  function niveles() { return [...new Set(window.MISIONES.expansiones.flatMap((e) => e.misiones.filter((m) => m.jugable).map((m) => m.dif)))].sort((a, b) => a - b); }
  function bloqueo(id, logros) {
    const todas = window.MISIONES.expansiones.flatMap((e) => e.misiones);
    const m = todas.find((x) => x.id === id); if (!m || !m.jugable) return null;
    const L = niveles(), k = L.indexOf(m.dif); if (k <= 0) return null;
    const previo = L[k - 1];
    const gano = todas.some((x) => x.jugable && x.dif === previo && logros[x.id] && (logros[x.id]['normal-si'] || logros[x.id]['normal-si-2j']));
    return gano ? null : `Gana una misión de dificultad ${previo} en Normal con efecto sombra para desbloquearla.`;
  }

  function abrir(op = {}) {
    cerrar();
    const DATOS = window.MISIONES, logros = op.logros || {}, RAIZ = op.raiz || '';
    const misiones = [];
    for (const e of DATOS.expansiones) e.misiones.forEach((m, i) => {
      const p = DATOS.lugares[m.lugar] || [540, 300];
      const bloq = bloqueo(m.id, logros);
      misiones.push({ m, e, i, x: +(p[0] * PX).toFixed(1), y: +(p[1] * PX).toFixed(1), l: logros[m.id] || {}, bloq, abierta: !!m.jugable && !bloq });
    });
    const guardado = leerFiltro();
    const filtro = {
      exps: new Set(guardado ? guardado.exps : DATOS.expansiones.filter((e) => e.misiones.some((m) => m.jugable)).map((e) => e.id)),
      difs: new Set(guardado ? guardado.difs : []),
    };
    const visible = (n) => filtro.exps.has(n.e.id) && (!filtro.difs.size || filtro.difs.has(n.m.dif));

    // ---------------- estructura
    const raiz = el('div'); raiz.id = 'mapa';
    const cab = el('header', 'mp-cab');
    cab.appendChild(el('h2', '', op.titulo || 'Elige tu misión'));
    const zoom = el('div', 'mp-zoom');
    const bMenos = el('button', 'mp-b', '−'), bMas = el('button', 'mp-b', '+'), bTodo = el('button', 'mp-b mp-todo', 'Ver todo');
    bMenos.setAttribute('aria-label', 'Alejar'); bMas.setAttribute('aria-label', 'Acercar');
    zoom.append(bMenos, bMas, bTodo); cab.appendChild(zoom);
    const bCerrar = el('button', 'mp-b mp-cerrar', op.textoCerrar || 'Cerrar'); cab.appendChild(bCerrar);
    raiz.appendChild(cab);
    const cuerpo = el('div', 'mp-cuerpo'); raiz.appendChild(cuerpo);
    const marco = el('div', 'mp-marco'); cuerpo.appendChild(marco);
    const panel = el('aside', 'mp-panel'); cuerpo.appendChild(panel);
    const svg = svgEl('svg', { class: 'mp-svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet' });
    marco.appendChild(svg);
    const defs = svgEl('defs', {}, svg);
    const sombra = svgEl('filter', { id: 'mp-sombra', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    svgEl('feDropShadow', { dx: '0', dy: '1.5', stdDeviation: '1.6', 'flood-color': '#000', 'flood-opacity': '.6' }, sombra);
    const fondo = svgEl('image', { x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }, svg);
    fondo.setAttribute('href', RAIZ + 'assets/ui/mapa-tierra-media.webp');
    const gCaminos = svgEl('g', { class: 'mp-caminos' }, svg);
    const gNodos = svgEl('g', {}, svg);

    // ---------------- mover y acercar
    const vb = { x: 0, y: 0, w: W, h: H };
    const ancho = () => marco.clientWidth || W;
    const unidadesPorPx = () => vb.w / ancho();
    let escalaDibujada = null;
    function aplicar() {
      const ar = marco.clientHeight ? marco.clientWidth / marco.clientHeight : W / H;
      const maxW = ar > W / H ? H * ar : W;
      vb.w = Math.max(180, Math.min(maxW, vb.w)); vb.h = vb.w / ar;
      vb.x = vb.w >= W ? (W - vb.w) / 2 : Math.max(0, Math.min(W - vb.w, vb.x));
      vb.y = vb.h >= H ? (H - vb.h) / 2 : Math.max(0, Math.min(H - vb.h, vb.y));
      svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      const k = unidadesPorPx();
      // los íconos mantienen su tamaño en pantalla; se vuelven a agrupar al cambiar el acercamiento
      if (escalaDibujada == null || Math.abs(k / escalaDibujada - 1) > 0.04) dibujar();
    }
    const todo = () => { vb.w = 99999; aplicar(); };
    function centrar(x, y, w) { vb.w = w; const ar = marco.clientWidth / marco.clientHeight || W / H; vb.h = w / ar; vb.x = x - vb.w / 2; vb.y = y - vb.h / 2; aplicar(); }
    function zoomEn(f, px, py) {
      const r = svg.getBoundingClientRect();
      const fx = px == null ? 0.5 : (px - r.left) / r.width, fy = py == null ? 0.5 : (py - r.top) / r.height;
      const x = vb.x + vb.w * fx, y = vb.y + vb.h * fy;
      vb.w *= f; vb.h = vb.w / (r.width / r.height);
      vb.x = x - vb.w * fx; vb.y = y - vb.h * fy; aplicar();
    }
    bMas.onclick = () => zoomEn(0.7); bMenos.onclick = () => zoomEn(1 / 0.7); bTodo.onclick = todo;
    marco.addEventListener('wheel', (e) => { e.preventDefault(); zoomEn(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
    const punteros = new Map(); let arrastro = false, inicio = null, pinza = null;
    marco.addEventListener('pointerdown', (e) => {
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      arrastro = false; inicio = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y };
      if (punteros.size === 2) { const [a, b] = [...punteros.values()]; pinza = { d: Math.hypot(a.x - b.x, a.y - b.y), w: vb.w }; }
    });
    marco.addEventListener('pointermove', (e) => {
      if (!punteros.has(e.pointerId)) return;
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (punteros.size === 2 && pinza) {
        const [a, b] = [...punteros.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomEn((pinza.w * (pinza.d / Math.max(d, 1))) / vb.w, (a.x + b.x) / 2, (a.y + b.y) / 2); arrastro = true; return;
      }
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      if (!arrastro && Math.hypot(dx, dy) < 6) return;
      if (!arrastro) { arrastro = true; try { marco.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } }
      const k = unidadesPorPx();
      vb.x = inicio.vx - dx * k; vb.y = inicio.vy - dy * k; aplicar();
    });
    const soltar = (e) => {
      punteros.delete(e.pointerId); if (punteros.size < 2) pinza = null;
      if (punteros.size === 1) { const [p] = [...punteros.values()]; inicio = { x: p.x, y: p.y, vx: vb.x, vy: vb.y }; }
      setTimeout(() => { if (!punteros.size) arrastro = false; }, 0);
    };
    marco.addEventListener('pointerup', soltar); marco.addEventListener('pointercancel', soltar);

    // ---------------- dibujo de caminos e íconos
    let elegida = null;
    function dibujar() {
      const k = unidadesPorPx(); escalaDibujada = k;
      gCaminos.innerHTML = ''; gNodos.innerHTML = '';
      const vis = misiones.filter(visible);
      // caminos: las misiones visibles de cada expansión (o de cada saga completa) en orden
      const enViaje = new Set(VIAJES.flat());
      const rutas = VIAJES.map((v) => ({ ids: v, saga: true })).concat(DATOS.expansiones.filter((e) => !enViaje.has(e.id)).map((e) => ({ ids: [e.id] })));
      for (const r of rutas) {
        const pts = vis.filter((n) => r.ids.includes(n.e.id)).sort((a, b) => r.ids.indexOf(a.e.id) - r.ids.indexOf(b.e.id) || a.i - b.i);
        if (pts.length < 2) continue;
        const d = curva(pts);
        svgEl('path', { d, class: 'mp-camino-fondo', 'stroke-width': (r.saga ? 9 : 7) * k }, gCaminos);
        svgEl('path', { d, class: 'mp-camino', stroke: pts[0].e.color, 'stroke-width': (r.saga ? 5 : 3.5) * k, 'stroke-dasharray': r.saga ? 'none' : `${9 * k} ${6 * k}` }, gCaminos);
      }
      // grupos: misiones a menos de ~34 px en pantalla comparten ícono
      const umbral = 34 * k, grupos = [];
      for (const n of vis) {
        const g = grupos.find((x) => Math.hypot(x.x - n.x, x.y - n.y) < umbral);
        if (g) g.ns.push(n); else grupos.push({ x: n.x, y: n.y, ns: [n] });
      }
      for (const g of grupos) {
        if (g.ns.length > 1) { g.x = g.ns.reduce((s, n) => s + n.x, 0) / g.ns.length; g.y = g.ns.reduce((s, n) => s + n.y, 0) / g.ns.length; }
        const t = `translate(${g.x.toFixed(1)},${g.y.toFixed(1)}) scale(${k.toFixed(3)})`;
        if (g.ns.length === 1) nodo(g.ns[0], t); else grupo(g, t);
      }
    }
    function nodo(n, transform) {
      const est = estrellas(n.l);
      const g = svgEl('g', { class: 'mp-nodo' + (n.abierta ? ' jugable' : ' bloqueada') + (n.bloq ? ' por-ganar' : '') + (cumplida(n.l) ? ' cumplida' : '') + (elegida === n ? ' sel' : ''), transform, tabindex: 0, role: 'button', 'aria-label': `${n.m.nombre}, dificultad ${n.m.dif}` }, gNodos);
      svgEl('circle', { r: 19, class: 'mp-halo', fill: n.e.color }, g);
      svgEl('circle', { r: 13, class: 'mp-disco', stroke: n.e.color }, g);
      svgEl('text', { y: 5, 'text-anchor': 'middle', class: 'mp-dif' }, g).textContent = n.m.dif;
      if (n.abierta) {
        for (let i = 0; i < 3; i++) svgEl('path', { d: estrellaPath(-14 + i * 14, -21, 6.5), class: 'mp-estrella' + (i < est ? ' on' : '') }, g);
      } else svgEl('path', { d: 'M-4,-1 v-3 a4,4 0 0 1 8,0 v3 M-6,-1 h12 v8 h-12 z', class: 'mp-candado', transform: 'translate(11,-14) scale(.8)' }, g);
      svgEl('text', { y: 30, 'text-anchor': 'middle', class: 'mp-nombre' }, g).textContent = n.m.nombre;
      const ir = () => { if (!arrastro) elegir(n); };
      g.addEventListener('click', ir);
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegir(n); } });
    }
    function grupo(gr, transform) {
      const algunaJugable = gr.ns.some((n) => n.abierta);
      const g = svgEl('g', { class: 'mp-grupo' + (algunaJugable ? ' jugable' : ''), transform, tabindex: 0, role: 'button', 'aria-label': `${gr.ns.length} misiones` }, gNodos);
      const colores = [...new Set(gr.ns.map((n) => n.e.color))];
      // anillo con los colores de las expansiones del grupo
      colores.forEach((c, i) => {
        const a0 = (i / colores.length) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / colores.length) * Math.PI * 2 - Math.PI / 2, r = 17;
        if (colores.length === 1) svgEl('circle', { r, fill: 'none', stroke: c, 'stroke-width': 5 }, g);
        else svgEl('path', { d: `M${(Math.cos(a0) * r).toFixed(2)},${(Math.sin(a0) * r).toFixed(2)} A${r},${r} 0 0 1 ${(Math.cos(a1) * r).toFixed(2)},${(Math.sin(a1) * r).toFixed(2)}`, fill: 'none', stroke: c, 'stroke-width': 5 }, g);
      });
      svgEl('circle', { r: 14.5, class: 'mp-grupo-disco' }, g);
      svgEl('text', { y: 5.5, 'text-anchor': 'middle', class: 'mp-grupo-n' }, g).textContent = gr.ns.length;
      const hechas = gr.ns.filter((n) => cumplida(n.l)).length;
      if (hechas) { svgEl('circle', { cx: 14, cy: -13, r: 7, class: 'mp-facil' }, g); svgEl('text', { x: 14, y: -10, 'text-anchor': 'middle', class: 'mp-facil-t' }, g).textContent = '✓'; }
      const abrirGrupo = () => {
        if (arrastro) return;
        const lejos = Math.max(...gr.ns.map((n) => Math.hypot(n.x - gr.x, n.y - gr.y)));
        if (lejos > 1) centrar(gr.x, gr.y, Math.max(180, vb.w / 2.5));   // lugares distintos: se acerca para separarlos
        mostrarGrupo(gr.ns);
      };
      g.addEventListener('click', abrirGrupo);
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrirGrupo(); } });
    }

    // ---------------- panel: filtros, grupo y ficha de misión
    const resumen = (ns) => ({ hechas: ns.filter((n) => cumplida(n.l)).length, est: ns.reduce((s, n) => s + estrellas(n.l), 0), total: ns.length });
    function cambiarFiltro() { guardarFiltro(filtro); dibujar(); pintarFiltros(); }
    function pintarFiltros() {
      const arriba = panel.scrollTop;
      panel.innerHTML = '';
      const tot = resumen(misiones);
      panel.appendChild(el('p', 'mp-nota', `${tot.hechas} de ${tot.total} misiones cumplidas · ${tot.est} de ${tot.total * 3} ★`));
      const cabE = el('div', 'mp-cab-sec'); cabE.appendChild(el('h3', '', 'Expansiones'));
      const bt = el('div', 'mp-mini');
      const bTodas = el('button', 'mp-b chico', 'Todas'); bTodas.onclick = () => { DATOS.expansiones.forEach((e) => filtro.exps.add(e.id)); cambiarFiltro(); };
      const bNinguna = el('button', 'mp-b chico', 'Ninguna'); bNinguna.onclick = () => { filtro.exps.clear(); cambiarFiltro(); };
      bt.append(bTodas, bNinguna); cabE.appendChild(bt); panel.appendChild(cabE);
      const lista = el('div', 'mp-lista');
      for (const e of DATOS.expansiones) {
        const r = resumen(misiones.filter((n) => n.e === e)), on = filtro.exps.has(e.id), jugables = e.misiones.some((m) => m.jugable);
        const b = el('button', 'mp-exp' + (on ? ' on' : '') + (jugables ? '' : ' bloq'));
        b.style.setProperty('--c', e.color); b.setAttribute('aria-pressed', String(on));
        b.innerHTML = `<span class="mp-check">${on ? '✓' : ''}</span><span class="mp-exp-n">${esc(e.nombre)}</span><span class="mp-exp-d">${TIPO[e.tipo] || ''}${jugables ? '' : ' · bloqueada'}</span><span class="mp-exp-r">${r.hechas}/${r.total}${r.est ? ` · ${r.est}★` : ''}</span>`;
        b.onclick = () => { if (on) filtro.exps.delete(e.id); else filtro.exps.add(e.id); cambiarFiltro(); };
        lista.appendChild(b);
      }
      panel.appendChild(lista);
      const cabD = el('div', 'mp-cab-sec'); cabD.appendChild(el('h3', '', 'Dificultad'));
      panel.appendChild(cabD);
      const difs = el('div', 'mp-difs');
      const t = el('button', 'mp-dchip ancho' + (filtro.difs.size ? '' : ' on'), 'Todas'); t.onclick = () => { filtro.difs.clear(); cambiarFiltro(); };
      difs.appendChild(t);
      for (let d = 1; d <= 10; d++) {
        const on = filtro.difs.has(d), b = el('button', 'mp-dchip' + (on ? ' on' : ''), String(d));
        b.setAttribute('aria-pressed', String(on));
        b.onclick = () => { if (on) filtro.difs.delete(d); else filtro.difs.add(d); cambiarFiltro(); };
        difs.appendChild(b);
      }
      panel.appendChild(difs);
      const vis = misiones.filter(visible).length;
      panel.appendChild(el('p', 'mp-nota', vis ? `${vis} misiones en el mapa.` : 'Elige al menos una expansión para ver sus misiones.'));
      panel.appendChild(leyenda());
      panel.scrollTop = arriba;
    }
    function leyenda() {
      const l = el('div', 'mp-leyenda');
      l.innerHTML = '<div><b class="st">★</b> Normal sin efecto sombra</div><div><b class="st">★★</b> Normal con efecto sombra</div><div><b class="st">★★★</b> Dos jugadores con efecto sombra</div><div><b class="gr">3</b> Varias misiones juntas: tócalas</div><div><b class="cd">🔒</b> Aún no está en el juego</div>';
      return l;
    }
    function volverFiltros() { const b = el('button', 'mp-b mp-volver', '‹ Filtros'); b.onclick = () => { elegida = null; dibujar(); pintarFiltros(); }; return b; }
    function mostrarGrupo(ns) {
      panel.innerHTML = ''; panel.scrollTop = 0;
      panel.appendChild(volverFiltros());
      panel.appendChild(el('h3', '', `${ns.length} misiones aquí`));
      const lista = el('div', 'mp-lista');
      for (const n of ns.slice().sort((a, b) => DATOS.expansiones.indexOf(a.e) - DATOS.expansiones.indexOf(b.e) || a.i - b.i)) {
        const b = el('button', 'mp-exp mp-mision' + (n.abierta ? '' : ' bloq'));
        b.style.setProperty('--c', n.e.color);
        const est = estrellas(n.l);
        b.innerHTML = `<span class="mp-difbola">${n.m.dif}</span><span class="mp-exp-n">${esc(n.m.nombre)}</span><span class="mp-exp-d">${esc(n.e.nombre)}${n.abierta ? '' : ' · 🔒'}</span><span class="mp-exp-r">${n.abierta ? '★'.repeat(est) + '☆'.repeat(3 - est) : ''}</span>`;
        b.onclick = () => elegir(n, ns);
        lista.appendChild(b);
      }
      panel.appendChild(lista);
    }
    function filaLogro(txt, x, nota) {
      const f = el('div', 'mp-logro' + (x ? ' si' : ''));
      f.innerHTML = `<span>${txt}</span><span>${x ? `✓ ${x.d ? fecha(x.d) : ''}${x.mejor != null ? ` · ${x.mejor} pts` : ''}` : nota || '—'}</span>`;
      return f;
    }
    function elegir(n, grupoDe) {
      elegida = n; dibujar();
      panel.innerHTML = ''; panel.scrollTop = 0;
      if (grupoDe) { const b = el('button', 'mp-b mp-volver', `‹ ${grupoDe.length} misiones aquí`); b.onclick = () => { elegida = null; dibujar(); mostrarGrupo(grupoDe); }; panel.appendChild(b); } else panel.appendChild(volverFiltros());
      panel.appendChild(el('h3', '', n.m.nombre));
      const s = el('p', 'mp-sub'); s.innerHTML = `<i style="background:${n.e.color}"></i>${esc(n.e.nombre)}`; panel.appendChild(s);
      const d = el('div', 'mp-difgrande'); d.innerHTML = `Dificultad <b>${n.m.dif}</b><span>/10</span>`; panel.appendChild(d);
      if (n.abierta) {
        panel.appendChild(filaLogro('★★★ Dos jugadores con efecto sombra', n.l['normal-si-2j'], 'próximamente'));
        panel.appendChild(filaLogro('★★ Normal con efecto sombra', n.l['normal-si']));
        panel.appendChild(filaLogro('★ Normal sin efecto sombra', n.l['normal-no']));
        if (n.l['?']) panel.appendChild(filaLogro('Ganada (modo sin registrar)', n.l['?']));
        if (op.alJugar) { const j = el('button', 'mp-b mp-jugar', 'Elegir esta misión ▶'); j.onclick = () => { const id = n.m.id; cerrar(true); op.alJugar(id); }; panel.appendChild(j); }
      } else panel.appendChild(el('p', 'mp-nota', n.bloq ? '🔒 ' + n.bloq : '🔒 Esta misión todavía no está en el juego.'));
    }

    // ---------------- abrir y cerrar
    const alTamano = () => aplicar();
    addEventListener('resize', alTamano);
    const teclas = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', teclas, true);
    bCerrar.onclick = () => cerrar();
    raiz._quitar = (eligio) => { removeEventListener('resize', alTamano); removeEventListener('keydown', teclas, true); if (!eligio && op.alCerrar) op.alCerrar(); };
    document.body.appendChild(raiz);
    pintarFiltros();
    // al abrir, se acerca a las misiones elegidas en los filtros
    setTimeout(() => {
      const vis = misiones.filter(visible);
      if (!vis.length) return todo();
      const x0 = Math.min(...vis.map((n) => n.x)), x1 = Math.max(...vis.map((n) => n.x)), y0 = Math.min(...vis.map((n) => n.y)), y1 = Math.max(...vis.map((n) => n.y));
      const ar = marco.clientWidth / marco.clientHeight || W / H;
      centrar((x0 + x1) / 2, (y0 + y1) / 2, Math.max(560, (x1 - x0) + 260, ((y1 - y0) + 220) * ar));
    }, 60);
    return raiz;
  }
  function cerrar(eligio) { const r = document.getElementById('mapa'); if (r) { r.remove(); if (r._quitar) r._quitar(eligio); } }
  return { bloqueo,  abrir, cerrar: () => cerrar(false) };
})();
