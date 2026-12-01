// Ventana de cuenta (la usan el juego y el constructor de mazos). window.CuentaUI.abrir(U, alCerrar)
(function () {
  'use strict';
  const el = (tag, cls, txt) => { const d = document.createElement(tag); if (cls) d.className = cls; if (txt !== undefined) d.textContent = txt; return d; };
  const ESTADOS = { local: 'Solo en este dispositivo', sincronizando: 'Sincronizando…', 'al-dia': 'Sincronizado con la nube', 'sin-conexion': 'Sin conexión: se sube al reconectar', error: 'No se pudo sincronizar' };

  function abrir(U, alCerrar) {
    let resultado = null;
    const previo = document.getElementById('cu'); if (previo) previo.remove();
    const fondo = el('div'); fondo.id = 'cu';
    const caja = el('div', 'cu-caja'); fondo.appendChild(caja); document.body.appendChild(fondo);
    const cerrar = () => { fondo.remove(); if (alCerrar) alCerrar(); };
    const boton = (txt, cls, fn) => { const b = el('button', 'cu-btn ' + (cls || ''), txt); b.type = 'button'; b.onclick = fn; return b; };

    function dibujar() {
      caja.innerHTML = '';
      if (U.actual) {
        caja.appendChild(el('h3', '', U.nombre));
        caja.appendChild(el('p', 'cu-nota', ESTADOS[U.estado] || ''));
        if (resultado) caja.appendChild(el('p', resultado.ok ? 'cu-ok' : 'cu-error', resultado.txt));
        const fila = el('div', 'cu-fila');
        fila.appendChild(boton('Sincronizar', '', async (e) => {
          e.target.disabled = true; e.target.textContent = 'Sincronizando…';
          const bien = await U.sincronizar();
          const n = U.mazos().length, hora = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          resultado = bien ? { ok: true, txt: `✓ Listo a las ${hora}: ${n} mazo${n === 1 ? '' : 's'} en la nube` } : { ok: false, txt: ESTADOS[U.estado] || 'No se pudo sincronizar' };
          dibujar();
        }));
        fila.appendChild(boton('Cerrar sesión', 'sec', () => { U.salir(); dibujar(); }));
        fila.appendChild(boton('Volver', 'sec', cerrar));
        caja.appendChild(fila);
        return;
      }
      caja.appendChild(el('h3', '', 'Tu cuenta'));
      caja.appendChild(el('p', 'cu-nota', 'La misma cuenta de D6 Crawler sirve aquí. Con ella tus mazos y tu progreso se ven en el PC y en el celular.'));
      const form = el('form');
      const nombre = el('input'); nombre.placeholder = 'Nombre de usuario'; nombre.autocomplete = 'username'; nombre.maxLength = 16;
      const clave = el('input'); clave.placeholder = 'Contraseña (6 o más)'; clave.type = 'password'; clave.autocomplete = 'current-password';
      const error = el('div', 'cu-error');
      const ocupado = (si) => { for (const b of form.querySelectorAll('button')) b.disabled = si; };
      const probar = async (metodo) => {
        error.textContent = ''; ocupado(true);
        const m = await U[metodo](nombre.value, clave.value);
        ocupado(false);
        if (m) error.textContent = m; else cerrar();
      };
      form.onsubmit = (e) => { e.preventDefault(); probar('entrar'); };
      const fila = el('div', 'cu-fila');
      const entrar = el('button', 'cu-btn', 'Entrar'); entrar.type = 'submit'; fila.appendChild(entrar);
      fila.appendChild(boton('Crear usuario', 'sec', () => probar('crearUsuario')));
      fila.appendChild(boton('Sin cuenta', 'sec', cerrar));
      form.append(nombre, clave, error, fila);
      caja.appendChild(form);
      const guardados = U.lista();
      if (guardados.length) {
        caja.appendChild(el('p', 'cu-nota', 'En este dispositivo:'));
        const lista = el('div', 'cu-fila');
        for (const u of guardados) lista.appendChild(boton(u.nombre, 'sec', () => { nombre.value = u.nombre; clave.focus(); }));
        caja.appendChild(lista);
      }
    }
    fondo.addEventListener('pointerdown', (e) => { if (e.target === fondo) cerrar(); });
    fondo.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') cerrar(); });
    dibujar();
    const primero = caja.querySelector('input'); if (primero) primero.focus();
  }
  window.CuentaUI = { abrir, ESTADOS };
})();
