// Mapa de misiones: la Tierra Media dibujada a mano (SVG), con cada misión en su lugar, unidas en el orden de la historia.
// Estrellas: ★ Normal sin efecto sombra · ★★ Normal con efecto sombra. «F»: ganada en Fácil.
// Uso: MapaLOTR.abrir({ logros: U.logros(), alJugar: (id) => ... (opcional) })
window.MapaLOTR = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1600, H = 1100;
  const svgEl = (tag, at, padre) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; };
  const el = (tag, cls, txt) => { const d = document.createElement(tag); if (cls) d.className = cls; if (txt !== undefined) d.textContent = txt; return d; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TIPO = { caja: 'Caja básica', ciclo: 'Ciclo', deluxe: 'Expansión de lujo', saga: 'Saga' };
  // las sagas que forman un solo viaje
  const VIAJES = [['hobbit1', 'hobbit2'], ['jinetes', 'camino', 'traicion', 'tierrasombra', 'llama', 'montefuego']];

  // ---------------------------------------------------------------- geografía
  const COSTA = 'M180,-400 L180,0 L196,90 L214,190 L178,262 L150,300 L262,322 L176,356 L196,430 L232,520 L300,600 L380,680 L470,752 L560,820 L640,872 L612,928 L700,912 L790,892 L872,902 L924,884 L960,930 L1012,962 L1060,936 L1098,926 L1076,966 L1030,1010 L1000,1040 L968,1062 L940,1100 L900,1500 L2000,1500 L2000,-400 Z';
  const MONTANAS = [
    [[812, 80], [826, 170], [818, 260], [828, 350], [816, 440], [826, 530], [800, 620]],              // Nubladas
    [[880, 120], [980, 112], [1080, 116], [1180, 128], [1240, 134]],                                 // Grises
    [[880, 800], [940, 790], [1000, 784], [1060, 772], [1110, 760]],                                 // Blancas
    [[1258, 690], [1320, 680], [1400, 676], [1480, 672], [1560, 680]],                               // Ceniza
    [[1256, 700], [1262, 760], [1270, 830], [1280, 900], [1300, 940], [1380, 950], [1470, 940]],     // Sombra
    [[210, 90], [222, 170], [230, 250]], [[212, 380], [228, 450]],                                    // Azules
    [[1370, 190], [1430, 196], [1470, 206]],                                                           // Colinas de Hierro
    [[560, 120], [620, 108], [680, 124]],                                                              // Angmar
  ];
  const BOSQUES = [
    [1070, 380, 120, 190, 0.1, '#3f5a2c'],   // Bosque Negro
    [872, 642, 36, 34, 0, '#4d6a32'],        // Fangorn
    [905, 515, 26, 22, 0, '#6f8a3a'],        // Lórien
    [410, 372, 22, 14, 0, '#4d6a32'],        // Bosque Viejo
    [508, 334, 18, 12, 0, '#4d6a32'],        // Chet
    [1060, 776, 22, 12, 0, '#4d6a32'],       // Drúadan
    [1222, 780, 14, 60, 0, '#5d7a38'],       // Ithilien
  ];
  const RIOS = [
    'M900,110 C910,200 902,300 912,380 C922,450 950,520 990,580 C1030,620 1060,640 1080,670 C1120,720 1170,750 1184,790 C1192,830 1176,860 1170,890 C1150,910 1120,920 1098,926',
    'M1240,212 C1270,280 1300,340 1350,400 C1390,440 1420,460 1450,470',
    'M760,350 C730,360 700,380 680,400 C640,440 600,470 560,500',
    'M760,430 C720,480 680,520 650,560 C600,620 540,670 480,740',
    'M410,200 C400,260 396,320 392,380 C390,440 380,520 370,600',
    'M792,660 C780,690 762,710 740,740 C700,780 660,810 620,850',
    'M1230,880 C1260,900 1300,910 1340,915',
  ];
  const LAGOS = [[1452, 470, 46, 30], [1246, 236, 10, 7], [1374, 880, 26, 14]];

  function dibujarFondo(svg) {
    const defs = svgEl('defs', {}, svg);
    const g1 = svgEl('radialGradient', { id: 'mp-perg', cx: '50%', cy: '45%', r: '75%' }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#e9d9b0' }, g1); svgEl('stop', { offset: '1', 'stop-color': '#bfa576' }, g1);
    const g2 = svgEl('linearGradient', { id: 'mp-mar', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#9fb4b0' }, g2); svgEl('stop', { offset: '1', 'stop-color': '#7d9895' }, g2);
    const f = svgEl('filter', { id: 'mp-papel', x: '0', y: '0', width: '100%', height: '100%' }, defs);
    svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9', numOctaves: '2', seed: '3', result: 'r' }, f);
    svgEl('feColorMatrix', { in: 'r', type: 'matrix', values: '0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.18 0' }, f);
    const sombra = svgEl('filter', { id: 'mp-sombra', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    svgEl('feDropShadow', { dx: '0', dy: '2', stdDeviation: '2', 'flood-color': '#000', 'flood-opacity': '.55' }, sombra);

    svgEl('rect', { x: -400, y: -400, width: W + 800, height: H + 800, fill: 'url(#mp-mar)' }, svg);
    // olas
    const olas = svgEl('g', { stroke: '#5f7b78', 'stroke-width': 1.4, fill: 'none', opacity: '.5' }, svg);
    for (let i = 0; i < 46; i++) {
      const x = 30 + ((i * 137) % 700), y = 380 + ((i * 89) % 700);
      if (x > 100 + (y - 300) * 0.75) continue;
      svgEl('path', { d: `M${x},${y} q8,-6 16,0 q8,6 16,0` }, olas);
    }
    svgEl('path', { d: COSTA, fill: 'url(#mp-perg)', stroke: '#6b5434', 'stroke-width': 3 }, svg);
    // Mordor y Harad
    svgEl('path', { d: 'M1256,690 L2000,672 L2000,960 L1300,950 L1270,860 Z', fill: '#5b3a2e', opacity: '.42' }, svg);
    svgEl('path', { d: 'M960,960 L2000,950 L2000,1500 L900,1500 L940,1100 Z', fill: '#d8b36a', opacity: '.38' }, svg);
    // bosques: manchas con árboles
    const gb = svgEl('g', {}, svg);
    for (const [cx, cy, rx, ry, , color] of BOSQUES) {
      svgEl('ellipse', { cx, cy, rx, ry, fill: color, opacity: '.33' }, gb);
      const n = Math.max(4, Math.round((rx * ry) / 260));
      for (let i = 0; i < n; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / n);
        const x = cx + Math.cos(a) * r * rx * 0.9, y = cy + Math.sin(a) * r * ry * 0.9;
        svgEl('path', { d: `M${x},${y - 7} l5,9 h-10 z`, fill: color, opacity: '.75' }, gb);
      }
    }
    // ríos y lagos
    const gr = svgEl('g', { fill: 'none', stroke: '#5d8aa0', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '.85' }, svg);
    for (const d of RIOS) svgEl('path', { d }, gr);
    for (const [cx, cy, rx, ry] of LAGOS) svgEl('ellipse', { cx, cy, rx, ry, fill: '#8fb0b8', stroke: '#5d8aa0', 'stroke-width': 2 }, svg);
    // montañas: picos a lo largo de cada cordillera
    const gm = svgEl('g', { stroke: '#5a4630', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, svg);
    for (const linea of MONTANAS) {
      for (let i = 0; i < linea.length - 1; i++) {
        const [x1, y1] = linea[i], [x2, y2] = linea[i + 1];
        const pasos = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 16));
        for (let s = 0; s < pasos; s++) {
          const x = x1 + ((x2 - x1) * s) / pasos, y = y1 + ((y2 - y1) * s) / pasos, h = 13 + ((s * 7 + i * 3) % 6);
          svgEl('path', { d: `M${x - 9},${y + 6} L${x},${y + 6 - h} L${x + 9},${y + 6}`, fill: '#a88d64' }, gm);
          svgEl('path', { d: `M${x},${y + 6 - h} L${x + 3},${y + 6}`, fill: 'none', opacity: '.6' }, gm);
        }
      }
    }
    // el Monte del Destino
    svgEl('path', { d: 'M1340,790 L1360,758 L1380,790 Z', fill: '#7a2a1a', stroke: '#3a140c', 'stroke-width': 1.6 }, svg);
    // textura de papel
    svgEl('rect', { x: -400, y: -400, width: W + 800, height: H + 800, filter: 'url(#mp-papel)', 'pointer-events': 'none' }, svg);
    // rosa de los vientos
    const rosa = svgEl('g', { transform: 'translate(120,1000)', opacity: '.7' }, svg);
    svgEl('circle', { r: 38, fill: 'none', stroke: '#4c3b24', 'stroke-width': 1.5 }, rosa);
    svgEl('path', { d: 'M0,-46 L8,0 L0,46 L-8,0 Z M-46,0 L0,-8 L46,0 L0,8 Z', fill: '#6b5434' }, rosa);
    const n = svgEl('text', { y: -52, 'text-anchor': 'middle', class: 'mp-rot', 'font-size': 16 }, rosa); n.textContent = 'N';
  }
  function rotulos(svg, lista) {
    const g = svgEl('g', { 'pointer-events': 'none' }, svg);
    for (const [t, x, y, tam] of lista) {
      const e = svgEl('text', { x, y, 'text-anchor': 'middle', class: 'mp-rot' + (tam >= 20 ? ' region' : ''), 'font-size': tam }, g);
      e.textContent = t;
    }
  }

  // separa los puntos que quedarían encimados
  function separar(nodos) {
    for (let it = 0; it < 60; it++) {
      let movido = false;
      for (let i = 0; i < nodos.length; i++) for (let j = i + 1; j < nodos.length; j++) {
        const a = nodos[i], b = nodos[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = 27;
        if (d < min) { const m = (min - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * m; a.y -= uy * m; b.x += ux * m; b.y += uy * m; movido = true; }
      }
      if (!movido) break;
    }
  }
  const curva = (pts) => {
    if (pts.length < 2) return '';
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
      d += ` Q${mx - dy * 0.18},${my + dx * 0.18} ${b.x},${b.y}`;
    }
    return d;
  };
  function estrellas(l) { return l['normal-si'] ? 2 : l['normal-no'] ? 1 : 0; }
  function estrellaPath(cx, cy, r) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1); }
    return d + 'Z';
  }
  const fecha = (t) => { try { return new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } };

  // ---------------------------------------------------------------- pantalla
  function abrir(op = {}) {
    cerrar();
    const DATOS = window.MISIONES, logros = op.logros || {};
    const raiz = el('div'); raiz.id = 'mapa';
    const cab = el('header', 'mp-cab');
    cab.appendChild(el('h2', '', 'Mapa de la Tierra Media'));
    const zoom = el('div', 'mp-zoom');
    const bMas = el('button', 'mp-b', '+'), bMenos = el('button', 'mp-b', '−'), bTodo = el('button', 'mp-b', 'Todo');
    zoom.append(bMenos, bMas, bTodo); cab.appendChild(zoom);
    const bCerrar = el('button', 'mp-b mp-cerrar', 'Cerrar'); cab.appendChild(bCerrar);
    raiz.appendChild(cab);
    const cuerpo = el('div', 'mp-cuerpo'); raiz.appendChild(cuerpo);
    const marco = el('div', 'mp-marco'); cuerpo.appendChild(marco);
    const panel = el('aside', 'mp-panel'); cuerpo.appendChild(panel);
    const svg = svgEl('svg', { class: 'mp-svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet' });
    marco.appendChild(svg);
    dibujarFondo(svg);
    rotulos(svg, DATOS.rotulos || []);

    // nodos
    const nodos = [];
    for (const e of DATOS.expansiones) for (const m of e.misiones) nodos.push({ m, e, x: m.en[0], y: m.en[1], l: logros[m.id] || {} });
    separar(nodos);
    const porId = Object.fromEntries(nodos.map((n) => [n.m.id, n]));
    const gCaminos = svgEl('g', { class: 'mp-caminos' }, svg);
    const rutas = [];
    const enViaje = new Set(VIAJES.flat());
    for (const v of VIAJES) {
      const exps = v.map((id) => DATOS.expansiones.find((e) => e.id === id)).filter(Boolean);
      rutas.push({ exps: exps.map((e) => e.id), color: exps[0] && exps[0].color, pts: exps.flatMap((e) => e.misiones.map((m) => porId[m.id])), saga: true });
    }
    for (const e of DATOS.expansiones) if (!enViaje.has(e.id)) rutas.push({ exps: [e.id], color: e.color, pts: e.misiones.map((m) => porId[m.id]) });
    for (const r of rutas) {
      const d = curva(r.pts);
      r.fondo = svgEl('path', { d, class: 'mp-camino-fondo' + (r.saga ? ' saga' : '') }, gCaminos);
      r.el = svgEl('path', { d, class: 'mp-camino' + (r.saga ? ' saga' : ''), stroke: r.color }, gCaminos);
    }
    const gNodos = svgEl('g', {}, svg);
    for (const n of nodos) {
      const est = estrellas(n.l), facil = n.l['facil-si'] || n.l['facil-no'], cumplida = Object.keys(n.l).length > 0;
      const g = svgEl('g', { class: 'mp-nodo' + (n.m.jugable ? ' jugable' : ' bloqueada') + (cumplida ? ' cumplida' : ''), transform: `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`, tabindex: 0, role: 'button', 'aria-label': `${n.m.nombre}, dificultad ${n.m.dif}` }, gNodos);
      svgEl('circle', { r: 17, class: 'mp-halo', fill: n.e.color }, g);
      svgEl('circle', { r: 12, class: 'mp-disco', stroke: n.e.color }, g);
      const t = svgEl('text', { y: 4.5, 'text-anchor': 'middle', class: 'mp-dif' }, g); t.textContent = n.m.dif;
      if (n.m.jugable) {
        for (let i = 0; i < 2; i++) svgEl('path', { d: estrellaPath(-7 + i * 14, -20, 6.5), class: 'mp-estrella' + (i < est ? ' on' : '') }, g);
        if (facil) { svgEl('circle', { cx: 13, cy: 10, r: 6.5, class: 'mp-facil' }, g); const f = svgEl('text', { x: 13, y: 13, 'text-anchor': 'middle', class: 'mp-facil-t' }, g); f.textContent = 'F'; }
      } else {
        svgEl('path', { d: 'M-4,-1 v-3 a4,4 0 0 1 8,0 v3 M-6,-1 h12 v8 h-12 z', class: 'mp-candado', transform: 'translate(10,-22) scale(.8)' }, g);
      }
      const nom = svgEl('text', { y: 30, 'text-anchor': 'middle', class: 'mp-nombre' }, g); nom.textContent = n.m.nombre;
      n.el = g;
      g.addEventListener('click', () => { if (!arrastro) elegir(n); });
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegir(n); } });
    }

    // ---------------- panel
    let foco = null, elegido = null;
    function resumen(e) {
      const ns = e.misiones.map((m) => porId[m.id]);
      return { hechas: ns.filter((n) => Object.keys(n.l).length).length, est: ns.reduce((s, n) => s + estrellas(n.l), 0), total: ns.length, jugables: ns.filter((n) => n.m.jugable).length };
    }
    function pintarLista() {
      panel.innerHTML = '';
      const tot = DATOS.expansiones.map(resumen).reduce((a, r) => ({ hechas: a.hechas + r.hechas, est: a.est + r.est, total: a.total + r.total }), { hechas: 0, est: 0, total: 0 });
      panel.appendChild(el('h3', '', 'Expansiones'));
      panel.appendChild(el('p', 'mp-nota', `${tot.hechas} de ${tot.total} misiones cumplidas · ${tot.est} ★ de ${tot.total * 2}`));
      const lista = el('div', 'mp-lista');
      for (const e of DATOS.expansiones) {
        const r = resumen(e);
        const b = el('button', 'mp-exp' + (foco === e.id ? ' on' : '') + (r.jugables ? '' : ' bloq'));
        b.style.setProperty('--c', e.color);
        b.innerHTML = `<span class="mp-exp-n">${esc(e.nombre)}</span><span class="mp-exp-d">${TIPO[e.tipo] || ''}${r.jugables ? '' : ' · bloqueada'}</span><span class="mp-exp-r">${r.hechas}/${r.total}${r.est ? ` · ${r.est}★` : ''}</span>`;
        b.onclick = () => enfocar(foco === e.id ? null : e.id);
        lista.appendChild(b);
      }
      panel.appendChild(lista);
      panel.appendChild(leyenda());
    }
    function leyenda() {
      const l = el('div', 'mp-leyenda');
      l.innerHTML = '<div><b class="st">★</b> Normal sin efecto sombra</div><div><b class="st">★★</b> Normal con efecto sombra</div><div><b class="fa">F</b> Ganada en Fácil</div><div><b class="nu">7</b> Dificultad de la misión</div><div><b class="cd">🔒</b> Aún no está en el juego</div>';
      return l;
    }
    function filaLogro(txt, x) {
      const f = el('div', 'mp-logro' + (x ? ' si' : ''));
      f.innerHTML = `<span>${txt}</span><span>${x ? `✓ ${x.d ? fecha(x.d) : ''}${x.mejor != null ? ` · ${x.mejor} pts` : ''}` : '—'}</span>`;
      return f;
    }
    function elegir(n) {
      elegido = n;
      for (const x of nodos) x.el.classList.toggle('sel', x === n);
      panel.innerHTML = '';
      const volver = el('button', 'mp-b mp-volver', '‹ Expansiones'); volver.onclick = () => { elegido = null; n.el.classList.remove('sel'); pintarLista(); };
      panel.appendChild(volver);
      const h = el('h3', '', n.m.nombre); panel.appendChild(h);
      const s = el('p', 'mp-sub'); s.innerHTML = `<i style="background:${n.e.color}"></i>${esc(n.e.nombre)}`; panel.appendChild(s);
      const d = el('div', 'mp-difgrande'); d.innerHTML = `Dificultad <b>${n.m.dif}</b><span>/10</span>`; panel.appendChild(d);
      if (n.m.jugable) {
        panel.appendChild(filaLogro('★★ Normal con efecto sombra', n.l['normal-si']));
        panel.appendChild(filaLogro('★ Normal sin efecto sombra', n.l['normal-no']));
        panel.appendChild(filaLogro('Fácil con efecto sombra', n.l['facil-si']));
        panel.appendChild(filaLogro('Fácil sin efecto sombra', n.l['facil-no']));
        if (n.l['?']) panel.appendChild(filaLogro('Ganada (modo sin registrar)', n.l['?']));
        if (op.alJugar) { const j = el('button', 'mp-b mp-jugar', 'Jugar esta misión ▶'); j.onclick = () => { const id = n.m.id; cerrar(); op.alJugar(id); }; panel.appendChild(j); }
      } else panel.appendChild(el('p', 'mp-nota', '🔒 Esta misión todavía no está en el juego.'));
      if (estrecho()) centrar(n.x, n.y, Math.min(vb.w, 520));
    }
    function enfocar(id) {
      foco = id;
      for (const n of nodos) n.el.classList.toggle('apagado', !!id && n.e.id !== id);
      for (const r of rutas) for (const x of [r.el, r.fondo]) x.classList.toggle('apagado', !!id && !r.exps.includes(id));
      svg.classList.toggle('con-foco', !!id);
      for (const n of nodos) n.el.classList.toggle('foco', !!id && n.e.id === id);
      if (id) {
        const ps = nodos.filter((n) => n.e.id === id);
        const x0 = Math.min(...ps.map((n) => n.x)), x1 = Math.max(...ps.map((n) => n.x)), y0 = Math.min(...ps.map((n) => n.y)), y1 = Math.max(...ps.map((n) => n.y));
        const w = Math.max(720, (x1 - x0) * 1.6 + 200, ((y1 - y0) * 1.6 + 200) * (marco.clientWidth / marco.clientHeight || 1));
        centrar((x0 + x1) / 2, (y0 + y1) / 2, w);
      }
      pintarLista();
    }

    // ---------------- mover y acercar
    const vb = { x: 0, y: 0, w: W, h: H }; let escala = 1;
    const aplicar = () => {
      const ar = marco.clientHeight ? marco.clientWidth / marco.clientHeight : W / H;
      vb.w = Math.max(220, Math.min(W * 1.5, vb.w)); vb.h = vb.w / ar;
      vb.x = Math.max(-200, Math.min(W + 200 - vb.w, vb.x)); vb.y = Math.max(-200, Math.min(H + 200 - vb.h, vb.y));
      svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      svg.classList.toggle('cerca', vb.w / (marco.clientWidth || W) < 0.85);   // nombres a la vista solo de cerca
      // de lejos los puntos se agrandan un poco para que se sigan leyendo
      const s = Math.min(1.4, Math.max(1, (vb.w / (marco.clientWidth || W)) * 0.75));
      if (s !== escala) { escala = s; for (const n of nodos) n.el.setAttribute('transform', `translate(${n.x.toFixed(1)},${n.y.toFixed(1)}) scale(${s.toFixed(2)})`); }
    };
    const todo = () => {
      const ar = marco.clientWidth / marco.clientHeight || W / H;
      vb.w = ar > W / H ? H * ar : W; vb.h = vb.w / ar; vb.x = (W - vb.w) / 2; vb.y = (H - vb.h) / 2; aplicar();
    };
    function centrar(x, y, w) { vb.w = w; const ar = marco.clientWidth / marco.clientHeight || W / H; vb.h = w / ar; vb.x = x - vb.w / 2; vb.y = y - vb.h / 2; aplicar(); }
    function zoomEn(f, px, py) {
      const r = svg.getBoundingClientRect();
      const fx = px == null ? 0.5 : (px - r.left) / r.width, fy = py == null ? 0.5 : (py - r.top) / r.height;
      const x = vb.x + vb.w * fx, y = vb.y + vb.h * fy;
      vb.w *= f; const ar = r.width / r.height; vb.h = vb.w / ar;
      vb.x = x - vb.w * fx; vb.y = y - vb.h * fy; aplicar();
    }
    bMas.onclick = () => zoomEn(0.7); bMenos.onclick = () => zoomEn(1 / 0.7); bTodo.onclick = () => { enfocar(null); todo(); };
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
      const r = svg.getBoundingClientRect(), k = vb.w / r.width;
      if (punteros.size === 2 && pinza) {
        const [a, b] = [...punteros.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        const objetivo = pinza.w * (pinza.d / Math.max(d, 1)); zoomEn(objetivo / vb.w, (a.x + b.x) / 2, (a.y + b.y) / 2); arrastro = true; return;
      }
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      if (!arrastro && Math.hypot(dx, dy) < 6) return;
      if (!arrastro) { arrastro = true; try { marco.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } }
      vb.x = inicio.vx - dx * k; vb.y = inicio.vy - dy * k; aplicar();
    });
    const soltar = (e) => { punteros.delete(e.pointerId); if (punteros.size < 2) pinza = null; if (punteros.size === 1) { const [p] = [...punteros.values()]; inicio = { x: p.x, y: p.y, vx: vb.x, vy: vb.y }; } setTimeout(() => { if (!punteros.size) arrastro = false; }, 0); };
    marco.addEventListener('pointerup', soltar); marco.addEventListener('pointercancel', soltar);
    const estrecho = () => innerWidth < 760;
    const alTamano = () => aplicar();
    addEventListener('resize', alTamano);

    const teclas = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', teclas, true);
    bCerrar.onclick = () => cerrar();
    raiz._quitar = () => { removeEventListener('resize', alTamano); removeEventListener('keydown', teclas, true); if (op.alCerrar) op.alCerrar(); };

    document.body.appendChild(raiz);
    pintarLista();
    requestAnimationFrame(todo);
    return raiz;
  }
  function cerrar() { const r = document.getElementById('mapa'); if (r) { r.remove(); if (r._quitar) r._quitar(); } }
  return { abrir, cerrar };
})();
