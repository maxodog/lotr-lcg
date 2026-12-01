// Constructor de mazos (celular y PC). Pantallas: lista de mazos -> editor (Cartas · Mi mazo · Resumen).
(function () {
  'use strict';
  const CAT = window.CATALOGO, M = window.MOTOR, RAIZ = window.LOTR_RAIZ || '';
  const U = window.LOTRDatos.crear();
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, txt) => { const d = document.createElement(tag); if (cls) d.className = cls; if (txt !== undefined) d.textContent = txt; return d; };
  const boton = (txt, cls, fn) => { const b = el('button', 'b ' + (cls || ''), txt); b.type = 'button'; b.onclick = fn; return b; };
  const DEF = Object.fromEntries(CAT.jugador.map((c) => [c.id, c]));
  const COLECCION = Object.fromEntries(CAT.jugador.map((c) => [c.id, c.cantidad]));   // una caja básica
  const ESFERAS = [['liderazgo', 'Liderazgo'], ['tactica', 'Táctica'], ['espiritu', 'Espíritu'], ['saber', 'Saber'], ['neutral', 'Neutral']];
  const TIPOS = [['heroe', 'Héroes'], ['aliado', 'Aliados'], ['vinculada', 'Vinculadas'], ['evento', 'Eventos']];
  const ORDEN_TIPO = { heroe: 0, aliado: 1, vinculada: 2, evento: 3 };

  // ---------------------------------------------------------------- estado
  let mazo = null;            // el que se edita (null = lista)
  let pestana = 'cartas';
  const filtro = { esferas: new Set(), tipo: 'heroe', texto: '' };

  const total = (m) => Object.values(m.cartas).reduce((a, b) => a + b, 0);
  const nombreHeroe = (h) => (DEF[h] ? DEF[h].nombre : h);
  const amenaza = (m) => m.heroes.reduce((s, h) => s + (DEF[h] ? DEF[h].amenaza : 0), 0);
  const errores = (m) => M.validarMazo(CAT, { heroes: m.heroes, mazo: window.LOTRDatos.aLista(m.cartas) }, { minimo: U.minimo, coleccion: COLECCION });
  const esferasDe = (m) => new Set(m.heroes.map((h) => DEF[h] && DEF[h].esfera).filter(Boolean));
  const sinEsfera = (m) => { const e = esferasDe(m); return Object.keys(m.cartas).filter((id) => DEF[id].esfera !== 'neutral' && !e.has(DEF[id].esfera)); };

  function imagen(c) {
    const n = window.CartaTexto.crear(Object.assign({ conjunto: 'base' }, c), { raiz: RAIZ });
    n.querySelector('img').loading = 'lazy';
    return n;
  }
  function verCarta(c) {
    const z = $('#zoom'); z.innerHTML = ''; z.hidden = false;
    const w = el('div', 'z-carta'); w.appendChild(imagen(c)); z.appendChild(w);
    z.onclick = () => { z.hidden = true; };
  }
  const miniHeroes = (ids) => {
    const f = el('div', 'mini-heroes');
    for (let i = 0; i < 3; i++) {
      if (ids[i]) { const im = el('img'); im.src = `${RAIZ}assets/cartas/base/${ids[i]}.webp`; im.alt = nombreHeroe(ids[i]); f.appendChild(im); } else f.appendChild(el('span', 'hueco', '+'));
    }
    return f;
  };

  // ---------------------------------------------------------------- lista de mazos
  function vistaLista() {
    $('#titulo').textContent = 'Mis mazos';
    $('#pie').hidden = true;
    flecha();
    const v = $('#vista'); v.innerHTML = ''; v.className = 'lista';
    const mios = U.mazos();
    if (!mios.length) v.appendChild(el('p', 'nota', 'Aún no tienes mazos. Crea uno vacío o parte de un mazo inicial.'));
    for (const m of mios) {
      const err = errores(m);
      const f = el('div', 'fila-mazo');
      f.appendChild(miniHeroes(m.heroes));
      const t = el('div', 'fm-texto'); t.appendChild(el('b', '', m.nombre));
      t.appendChild(el('span', err.length ? 'mal' : 'bien', `${total(m)} cartas · Amenaza ${amenaza(m)} · ${err.length ? 'incompleto' : 'listo para jugar'}`));
      f.appendChild(t);
      const borrar = boton('🗑', 'sec borrar-mazo', (e) => {
        e.stopPropagation();
        if (borrar.dataset.seguro) { U.borrarMazo(m.id); vistaLista(); return; }
        borrar.dataset.seguro = '1'; borrar.textContent = '¿Borrar?'; borrar.classList.add('peligro');
        setTimeout(() => { if (borrar.isConnected) { delete borrar.dataset.seguro; borrar.textContent = '🗑'; borrar.classList.remove('peligro'); } }, 3000);
      });
      borrar.setAttribute('aria-label', 'Borrar el mazo ' + m.nombre);
      f.appendChild(borrar);
      f.onclick = () => abrir(m);
      v.appendChild(f);
    }
    const nuevos = el('div', 'nuevos');
    nuevos.appendChild(boton('+ Mazo nuevo', '', () => abrir({ nombre: libre('Mi mazo'), heroes: [], cartas: {} }, true)));
    v.appendChild(nuevos);
    v.appendChild(el('h2', '', 'Partir de un mazo inicial'));
    const ini = el('div', 'nuevos');
    for (const [k, d] of Object.entries(M.INICIALES)) {
      ini.appendChild(boton(d.nombre.replace('Mazo de ', ''), 'sec e-' + k, () => {
        const x = M.mazoInicial(CAT, k);
        abrir({ nombre: libre(d.nombre.replace('Mazo de ', '')), heroes: x.heroes, cartas: window.LOTRDatos.aCartas(x.mazo) }, true);
      }));
    }
    v.appendChild(ini);
    const min = el('label', 'ajuste', 'Mínimo de cartas para jugar: ');
    const s = el('select');
    for (const [n, t] of [[50, '50 (reglamento)'], [30, '30 (como los iniciales)']]) { const o = el('option', '', t); o.value = n; s.appendChild(o); }
    s.value = String(U.minimo); s.onchange = () => { U.ponerMinimo(+s.value); vistaLista(); };
    min.appendChild(s); v.appendChild(min);
    const mapa = el('div', 'nuevos'); mapa.appendChild(boton('🗺 Mapa de misiones', 'sec', () => window.MapaLOTR.abrir({ logros: U.logros(), raiz: RAIZ, titulo: 'Mapa de misiones' }))); v.appendChild(mapa);
    const p = U.progreso();
    if (Object.keys(p).length) {
      v.appendChild(el('h2', '', 'Mi progreso'));
      for (const e of CAT.escenarios) if (p[e.id]) v.appendChild(el('p', 'nota', `${e.nombre}: ${p[e.id].victorias} victorias de ${p[e.id].jugadas}${p[e.id].mejor != null ? ` · mejor puntuación ${p[e.id].mejor}` : ''}`));
    }
  }
  function libre(base) { const n = new Set(U.mazos().map((m) => m.nombre)); if (!n.has(base)) return base; let i = 2; while (n.has(`${base} ${i}`)) i++; return `${base} ${i}`; }

  // ---------------------------------------------------------------- editor
  function abrir(m, nuevo = false) {
    mazo = { id: m.id, nombre: m.nombre, heroes: m.heroes.slice(), cartas: Object.assign({}, m.cartas) };
    if (nuevo) guardar();
    pestana = 'cartas'; filtro.texto = ''; filtro.esferas.clear(); filtro.tipo = mazo.heroes.length ? 'aliado' : 'heroe';
    history.pushState({ editor: true }, '');
    vistaEditor(); window.scrollTo(0, 0);
  }
  function guardar() { mazo.id = U.guardarMazo(mazo); }
  function cambiar(id, delta) {
    const c = DEF[id];
    if (c.tipo === 'heroe') {
      const i = mazo.heroes.indexOf(id);
      if (i >= 0) mazo.heroes.splice(i, 1); else if (delta > 0 && mazo.heroes.length < 3) mazo.heroes.push(id); else return;
    } else {
      const n = (mazo.cartas[id] || 0) + delta;
      if (n < 0 || n > maximo(id)) return;
      if (n) mazo.cartas[id] = n; else delete mazo.cartas[id];
    }
    guardar();
  }
  const maximo = (id) => Math.min(3, DEF[id].cantidad);

  function vistaEditor() {
    $('#titulo').textContent = mazo.nombre;
    flecha();
    const v = $('#vista'); v.innerHTML = ''; v.className = 'editor';
    const tabs = el('nav', 'tabs');
    for (const [k, t] of [['cartas', 'Cartas'], ['mazo', 'Mi mazo'], ['resumen', 'Resumen']]) tabs.appendChild(boton(t, pestana === k ? 'on' : 'sec', () => { pestana = k; vistaEditor(); window.scrollTo(0, 0); }));
    v.appendChild(tabs);
    const cuerpo = el('div'); v.appendChild(cuerpo);
    if (pestana === 'cartas') pintarCartas(cuerpo); else if (pestana === 'mazo') pintarMazo(cuerpo); else pintarResumen(cuerpo);
    pintarPie();
  }
  function chipsTipo() {
    const f = el('div', 'chips');
    for (const [k, t] of TIPOS) f.appendChild(boton(t, filtro.tipo === k ? 'on' : 'sec', () => { filtro.tipo = k; vistaEditor(); }));
    return f;
  }
  // se pueden marcar varias esferas; «Todas» las desmarca
  function chipsEsfera() {
    const f = el('div', 'chips esferas');
    f.appendChild(boton('Todas', filtro.esferas.size ? 'sec' : 'on', () => { filtro.esferas.clear(); vistaEditor(); }));
    for (const [k, t] of ESFERAS) {
      const puesta = filtro.esferas.has(k);
      const b = boton((puesta ? '✓ ' : '') + t, (puesta ? 'on' : 'sec') + ' e-' + k, () => { if (puesta) filtro.esferas.delete(k); else filtro.esferas.add(k); vistaEditor(); });
      b.setAttribute('aria-pressed', String(puesta));
      f.appendChild(b);
    }
    return f;
  }
  const ordenEsfera = (x) => ESFERAS.findIndex((e) => e[0] === x.esfera);
  function pintarCartas(c) {
    c.appendChild(chipsTipo());
    c.appendChild(chipsEsfera());
    const buscar = el('input', 'buscar'); buscar.type = 'search'; buscar.placeholder = 'Buscar por nombre, rasgo o texto'; buscar.value = filtro.texto;
    c.appendChild(buscar);
    const rej = el('div', 'rejilla'); c.appendChild(rej);
    const llenar = () => {
      rej.innerHTML = '';
      const q = filtro.texto.trim().toLowerCase();
      const cartas = CAT.jugador.filter((x) => x.tipo === filtro.tipo && (!filtro.esferas.size || filtro.esferas.has(x.esfera))
        && (!q || [x.nombre, x.texto, (x.rasgos || []).join(' ')].join(' ').toLowerCase().includes(q)))
        .sort((a, b) => ordenEsfera(a) - ordenEsfera(b) || (a.coste || a.amenaza || 0) - (b.coste || b.amenaza || 0) || a.nombre.localeCompare(b.nombre));
      if (!cartas.length) rej.appendChild(el('p', 'nota', 'Ninguna carta coincide.'));
      for (const x of cartas) rej.appendChild(celda(x));
    };
    buscar.oninput = () => { filtro.texto = buscar.value; llenar(); };
    llenar();
  }
  function celda(x) {
    const d = el('div', 'celda');
    const im = el('div', 'c-img'); im.appendChild(imagen(x)); im.onclick = () => verCarta(x); d.appendChild(im);
    const ctl = el('div', 'c-ctl');
    const pintar = () => {
      ctl.innerHTML = '';
      if (x.tipo === 'heroe') {
        const puesto = mazo.heroes.includes(x.id);
        const lleno = !puesto && mazo.heroes.length >= 3;
        // al elegir o quitar un Héroe se repintan todas las celdas: cambia cuáles se pueden elegir
        const b = boton(puesto ? '✓ Elegido' : lleno ? 'Ya tienes 3' : 'Elegir', puesto ? 'on ancho' : 'sec ancho', () => { cambiar(x.id, puesto ? -1 : 1); for (const o of d.parentNode.children) if (o.pintar) o.pintar(); pintarPie(); });
        b.disabled = lleno;
        d.classList.toggle('puesta', puesto);
        ctl.appendChild(b);
      } else {
        const n = mazo.cartas[x.id] || 0;
        const menos = boton('−', 'sec', () => { cambiar(x.id, -1); pintar(); pintarPie(); }); menos.disabled = !n;
        const mas = boton('+', 'sec', () => { cambiar(x.id, 1); pintar(); pintarPie(); }); mas.disabled = n >= maximo(x.id);
        ctl.append(menos, el('b', '', `${n}/${maximo(x.id)}`), mas);
        d.classList.toggle('puesta', n > 0);
      }
    };
    d.pintar = pintar; pintar(); d.appendChild(ctl);
    return d;
  }
  function pintarMazo(c) {
    const nom = el('input', 'nombre'); nom.value = mazo.nombre; nom.maxLength = 30; nom.setAttribute('aria-label', 'Nombre del mazo');
    nom.onchange = () => { mazo.nombre = nom.value.trim() || 'Mazo'; guardar(); $('#titulo').textContent = mazo.nombre; };
    c.appendChild(nom);
    c.appendChild(el('h2', '', `Héroes (${mazo.heroes.length}/3) · Amenaza inicial ${amenaza(mazo)}`));
    for (const h of mazo.heroes) c.appendChild(linea(DEF[h]));
    for (const [tipo, titulo] of TIPOS.slice(1)) {
      const ids = Object.keys(mazo.cartas).filter((id) => DEF[id].tipo === tipo).sort((a, b) => (DEF[a].coste || 0) - (DEF[b].coste || 0) || DEF[a].nombre.localeCompare(DEF[b].nombre));
      if (!ids.length) continue;
      c.appendChild(el('h2', '', `${titulo} (${ids.reduce((s, id) => s + mazo.cartas[id], 0)})`));
      for (const id of ids) c.appendChild(linea(DEF[id]));
    }
    const fila = el('div', 'nuevos');
    fila.appendChild(boton('Duplicar mazo', 'sec', () => { mazo.id = undefined; mazo.nombre = libre(mazo.nombre); guardar(); vistaEditor(); }));
    const borrar = boton('Borrar mazo', 'peligro', () => {
      if (borrar.dataset.seguro) { U.borrarMazo(mazo.id); history.back(); return; }
      borrar.dataset.seguro = '1'; borrar.textContent = 'Toca otra vez para borrarlo';
    });
    fila.appendChild(borrar); c.appendChild(fila);
  }
  function linea(x) {
    const f = el('div', 'linea e-' + x.esfera);
    f.appendChild(el('span', 'coste', String(x.tipo === 'heroe' ? x.amenaza : x.coste)));
    const n = el('span', 'l-nombre', x.nombre); n.onclick = () => verCarta(x); f.appendChild(n);
    if (x.tipo === 'heroe') f.appendChild(boton('Quitar', 'sec', () => { cambiar(x.id, -1); vistaEditor(); }));
    else {
      const menos = boton('−', 'sec', () => { cambiar(x.id, -1); vistaEditor(); });
      const mas = boton('+', 'sec', () => { cambiar(x.id, 1); vistaEditor(); }); mas.disabled = mazo.cartas[x.id] >= maximo(x.id);
      f.append(menos, el('b', '', String(mazo.cartas[x.id])), mas);
    }
    return f;
  }
  function barras(c, titulo, datos) {
    c.appendChild(el('h2', '', titulo));
    const max = Math.max(1, ...datos.map((d) => d[1]));
    for (const [t, n] of datos) {
      const f = el('div', 'barra'); f.appendChild(el('span', 'bt', t));
      const p = el('span', 'bp'); const r = el('i'); r.style.width = (100 * n / max) + '%'; p.appendChild(r); f.appendChild(p);
      f.appendChild(el('span', 'bn', String(n))); c.appendChild(f);
    }
  }
  function pintarResumen(c) {
    const err = errores(mazo);
    if (!err.length) c.appendChild(el('p', 'bien', 'El mazo está listo para jugar.'));
    for (const e of err) c.appendChild(el('p', 'mal', e));
    const fuera = sinEsfera(mazo);
    if (fuera.length) c.appendChild(el('p', 'aviso', `No podrás pagar estas cartas porque ningún Héroe tiene su esfera: ${fuera.map((id) => DEF[id].nombre).join(', ')}.`));
    const ids = Object.keys(mazo.cartas);
    const cuenta = (pred) => ids.filter((id) => pred(DEF[id])).reduce((s, id) => s + mazo.cartas[id], 0);
    barras(c, 'Coste', [0, 1, 2, 3, 4, 5, 6].map((n) => [n === 6 ? '6+' : String(n), cuenta((x) => typeof x.coste === 'number' && (n === 6 ? x.coste >= 6 : x.coste === n))]).concat([['X', cuenta((x) => x.coste === 'X')]]));
    barras(c, 'Tipo', TIPOS.slice(1).map(([k, t]) => [t, cuenta((x) => x.tipo === k)]));
    barras(c, 'Esfera', ESFERAS.map(([k, t]) => [t, cuenta((x) => x.esfera === k)]));
  }
  function pintarPie() {
    const p = $('#pie'); p.hidden = false; p.innerHTML = '';
    const err = errores(mazo);
    p.appendChild(miniHeroes(mazo.heroes));
    const t = el('div', 'p-texto');
    t.appendChild(el('b', err.length ? 'mal' : 'bien', `${total(mazo)} / ${U.minimo} cartas`));
    t.appendChild(el('span', '', `Amenaza ${amenaza(mazo)} · ${estadoTxt()}`));
    p.appendChild(t);
  }
  const estadoTxt = () => (U.actual ? window.CuentaUI.ESTADOS[U.estado] : 'Guardado en este dispositivo');

  // ---------------------------------------------------------------- cabecera y navegación
  // en la web no hay juego al que volver: la flecha solo aparece dentro del editor
  function flecha() { $('#atras').style.visibility = mazo || window.LOTR_JUEGO ? 'visible' : 'hidden'; }
  function cabecera() { $('#cuenta').textContent = U.nombre || 'Entrar'; }
  function volverALista() { mazo = null; vistaLista(); window.scrollTo(0, 0); }
  $('#atras').onclick = () => { if (mazo) history.back(); else if (window.LOTR_JUEGO) location.href = window.LOTR_JUEGO; };
  addEventListener('popstate', () => { $('#zoom').hidden = true; if (mazo) volverALista(); });
  $('#cuenta').onclick = () => window.CuentaUI.abrir(U, () => { cabecera(); volverALista(); });
  // al sincronizar solo se redibuja la lista; en el editor, solo el pie (para no perder la posición)
  let firma = '', estadoPrevio = U.estado, relojAviso = null;
  function aviso(txt, mal) {
    let a = $('#aviso');
    if (!a) { a = el('div'); a.id = 'aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
    a.textContent = txt; a.className = mal ? 'on mal' : 'on';
    clearTimeout(relojAviso); relojAviso = setTimeout(() => { a.className = mal ? 'mal' : ''; }, 2800);
  }
  U.alCambiar(() => {
    cabecera();
    if (U.estado !== estadoPrevio) {
      estadoPrevio = U.estado;
      if (U.estado === 'al-dia') aviso('✓ Sincronizado con la nube');
      else if (U.estado === 'sin-conexion') aviso('Sin conexión: guardado en este dispositivo', true);
      else if (U.estado === 'error') aviso('No se pudo sincronizar con la nube', true);
    }
    if (mazo) { pintarPie(); return; }
    const f = JSON.stringify([U.actual, U.mazos(), U.partidas().length]);
    if (f !== firma) { firma = f; vistaLista(); }
  });
  cabecera(); vistaLista();
  U.sincronizar();
  window.__LOTR_MAZOS = { U };
})();
