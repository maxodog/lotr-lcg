// Texto de las cartas escrito desde el catálogo (castellano) y superpuesto sobre la imagen.
// Sirve para cartas cuya imagen está en otro idioma: se tapan el nombre, el tipo y la caja de texto
// y se escriben con los datos del catálogo. Las cartas con imagen en castellano no se tapan
// (salvo que se pida con { forzar: true }).
//
// Uso: CartaTexto.crear(carta, { lado: 'a'|'b', forzar, raiz }) -> elemento .carta-img listo para insertar.
(function () {
  'use strict';

  // Zonas en % del ancho/alto de la carta (medidas sobre las imágenes de la caja básica).
  // nombre: banda del título · tipo: rótulo inferior · caja: texto de reglas · vertical: nombre girado (Evento/Traición)
  const PLANTILLAS = {
    heroe:     { nombre: [22, 57.6, 80, 62.6], caja: [6.5, 63, 93.5, 90.8], tipo: [31, 91.6, 69, 95.2], recorte: 'esfera' },   // la esquina inferior izquierda queda libre para el icono de esfera
    aliado:    { nombre: [22, 57.6, 80, 62.6], caja: [6, 63, 94, 90.8], tipo: [31, 91.6, 69, 95.2] },
    vinculada: { nombre: [22, 2, 82, 7.4], caja: [6, 58, 94, 90.8], tipo: [31, 91.6, 69, 95.2] },
    evento:    { vertical: [7, 10.5, 18, 54], caja: [5.5, 57.5, 94.5, 90.8], tipo: [31, 91.6, 69, 95.2] },
    enemigo:   { nombre: [18, 58.8, 82, 63.4], caja: [6, 63.8, 94, 91.6], tipo: [31, 92.2, 69, 96] },
    lugar:     { nombre: [18, 2, 82, 7.2], caja: [6, 58.5, 94, 91.6], tipo: [31, 92.2, 69, 96] },
    traicion:  { vertical: [8.5, 5, 14.5, 50], caja: [7.5, 58, 92.5, 91.6], tipo: [31, 92.2, 69, 96] },
    objetivo:  { nombre: [11, 3.5, 89, 10], caja: [10, 59.5, 90, 91], tipo: [31, 91.6, 69, 95.6] },
    mision:    { nombre: [24, 2.5, 86, 11], caja: [3, 62, 97, 93] }
  };
  const NOMBRE_TIPO = { heroe: 'HÉROE', aliado: 'ALIADO', vinculada: 'VINCULADA', evento: 'EVENTO', enemigo: 'ENEMIGO', lugar: 'LUGAR', traicion: 'TRAICIÓN', objetivo: 'OBJETIVO' };
  // color de fondo de la caja de texto según esfera (cartas de jugador) o tipo (encuentro)
  const FONDO = { liderazgo: '#efe0f0', tactica: '#f6e2d2', espiritu: '#dfecf3', saber: '#e3eedc', neutral: '#e6e3dc', encuentro: '#efe6d2', objetivo: '#e4e3df', mision: '#dcdad3' };
  const ICONOS = { voluntad: 'icono-voluntad', ataque: 'icono-ataque', defensa: 'icono-defensa', amenaza: 'icono-amenaza' };
  const ESFERA_TXT = { liderazgo: '♆', saber: '📖', espiritu: '✵', tactica: '†' };
  const DISPARADORES = ['Acción de Combate', 'Acción de Misión', 'Acción de Viaje', 'Acción de Planificación', 'Acción', 'Respuesta', 'Obligado', 'Al ser revelada', 'Viaje', 'Inicio', 'Preparación'];

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Texto de reglas -> HTML: iconos, disparadores en negrita, *rasgos* en negrita cursiva
  function formatear(txt, raiz) {
    let h = esc(txt);
    h = h.replace(/\{(voluntad|ataque|defensa|amenaza)\}/g, (m, k) => `<img class="ct-ico" alt="${k}" src="${raiz}assets/ui/${ICONOS[k]}.webp">`);
    h = h.replace(/\{(liderazgo|saber|espiritu|tactica)\}/g, (m, k) => `<span class="ct-esf ct-${k}">${ESFERA_TXT[k]}</span>`);
    h = h.replace(/\*([^*]+)\*/g, '<b><i>$1</i></b>');
    const re = new RegExp('(^|\\n|\\. )(' + DISPARADORES.join('|') + '):', 'g');
    h = h.replace(re, '$1<b>$2:</b>');
    return h.split('\n').map((p) => `<p>${p}</p>`).join('');
  }

  function zona(cls, r) {
    const d = document.createElement('div');
    d.className = 'ct-zona ' + cls;
    d.style.left = r[0] + '%'; d.style.top = r[1] + '%';
    d.style.width = (r[2] - r[0]) + '%'; d.style.height = (r[3] - r[1]) + '%';
    return d;
  }

  // Reduce la letra hasta que el contenido quepa en su caja
  function ajustar(caja, base) {
    let t = base;
    caja.style.fontSize = t + 'cqw';
    for (let i = 0; i < 40 && caja.scrollHeight > caja.clientHeight + 1 && t > 2; i++) { t -= 0.15; caja.style.fontSize = t + 'cqw'; }
  }

  function cuerpo(c, lado) {
    if (c.tipo === 'mision') return lado === 'a' ? (c.textoA || '') : (c.textoB || '');
    return c.texto || '';
  }

  function crear(c, op) {
    op = op || {};
    const raiz = op.raiz != null ? op.raiz : '../';
    const lado = op.lado || 'b';
    const tipo = c.tipo || (c.etapa ? 'mision' : '');
    const cont = document.createElement('div');
    cont.className = 'carta-img ' + (tipo === 'mision' ? 'apaisada' : 'vertical');
    const img = document.createElement('img');
    img.src = raiz + 'assets/cartas/' + (c.conjunto || 'base') + '/' + c.id + (tipo === 'mision' ? lado : '') + '.webp';
    img.alt = c.nombre; img.draggable = false;
    cont.appendChild(img);
    const tapar = op.forzar || (c.idiomaImagen || op.idioma || 'es') !== 'es';
    const p = PLANTILLAS[tipo];
    if (!tapar || !p) return cont;
    if (tipo === 'mision' && lado === 'a' && !op.forzarA) { /* el lado A también se tapa */ }

    const fondo = FONDO[c.esfera] || (tipo === 'objetivo' ? FONDO.objetivo : tipo === 'mision' ? FONDO.mision : FONDO.encuentro);
    const nombre = tipo === 'mision' && lado === 'b' && c.nombreB ? c.nombreB : c.nombre;

    if (p.nombre) {
      const z = zona('ct-nombre', p.nombre);
      z.innerHTML = (c.unica ? '<span class="ct-unica">◈</span> ' : '') + esc(nombre);
      cont.appendChild(z);
    }
    if (p.vertical) {
      const z = zona('ct-vertical', p.vertical);
      const s = document.createElement('span'); s.textContent = nombre; z.appendChild(s);
      cont.appendChild(z);
    }
    if (p.tipo && NOMBRE_TIPO[tipo]) { const z = zona('ct-tipo', p.tipo); z.textContent = NOMBRE_TIPO[tipo]; cont.appendChild(z); }

    const caja = zona('ct-caja ct-' + tipo + (p.recorte ? ' ct-recorte-' + p.recorte : ''), p.caja);
    caja.style.setProperty('--ct-fondo', fondo);
    let h = '';
    if (c.rasgos && c.rasgos.length && tipo !== 'mision') h += `<p class="ct-rasgos">${c.rasgos.map(esc).join(' • ')}</p>`;
    const t = cuerpo(c, lado);
    const pal = (c.palabras || []).filter((k) => !t.includes(k));
    if (pal.length) h += `<p class="ct-palabras">${pal.map(esc).join('. ')}.</p>`;
    if (t) h += formatear(t, raiz);
    if (c.victoria) h += `<p class="ct-victoria">Victoria ${c.victoria}.</p>`;
    if (c.sombra) h += `<div class="ct-sep"></div><div class="ct-sombra">${formatear('Sombra: ' + c.sombra, raiz).replace('<b>', '<b>').replace(/^<p>Sombra:/, '<p><b>Sombra:</b>')}</div>`;
    caja.innerHTML = h;
    cont.appendChild(caja);
    // ajustar la letra cada vez que la carta cambia de tamaño (y solo cuando ya tiene tamaño)
    const fit = () => {
      if (caja.clientHeight <= 0) return;
      ajustar(caja, tipo === 'mision' ? 2.7 : 4.3);
      // nombres largos: achicar hasta que quepan en la banda
      for (const z of cont.querySelectorAll('.ct-nombre, .ct-vertical span')) {
        z.style.fontSize = ''; const vert = z.tagName === 'SPAN', lim = vert ? z.parentNode.clientHeight : z.clientWidth;
        let t = parseFloat(getComputedStyle(z).fontSize), n = 0;
        while ((vert ? z.offsetWidth > lim - 2 : z.scrollWidth > lim + 1) && n++ < 30) { t *= 0.95; z.style.fontSize = t + 'px'; }
      }
    };
    if (window.ResizeObserver) new ResizeObserver(fit).observe(cont);
    img.addEventListener('load', fit);
    return cont;
  }

  window.CartaTexto = { crear, PLANTILLAS, formatear };
})();
