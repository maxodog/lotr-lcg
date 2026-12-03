// Usuarios, mazos y progreso. Mismo Firebase y mismas cuentas que D6 Crawler (REST, sin librerías):
// el documento users/{uid} es compartido y este juego escribe SOLO su campo `data_lotr` (updateMask).
// La nube es la fuente principal; el dispositivo guarda una copia para jugar sin internet.
// Sirve en el navegador (window.LOTRDatos) y en Node (pruebas, con fetch y almacenamiento simulados).
(function (raiz) {
  'use strict';
  const FB = { key: 'AIzaSyCls47aZSnrwdSZSxDDpaCEfFW6zJftGY4', project: 'dungeon-in-one-card' };
  const CAMPO = 'data_lotr';
  const K_USUARIOS = 'lotr-usuarios', K_ACTUAL = 'lotr-usuario', K_INVITADO = 'lotr-invitado';
  const MAX_HIST = 300;

  const ukey = (n) => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
  // nombre -> correo interno (idéntico al de D6 Crawler, para que la cuenta sea la misma)
  function correoDe(nombre) {
    const b = new TextEncoder().encode(ukey(nombre)); let s = '';
    for (const c of b) s += (c >= 97 && c <= 122) || (c >= 48 && c <= 57) ? String.fromCharCode(c) : '_' + c.toString(16).padStart(2, '0');
    return s + '@usuarios.dioc.juego';
  }

  const vacio = () => ({ v: 1, mazos: {}, partidas: [], ajustes: { minimo: 50, t: 0 }, logros: {} });
  // clave de logro: modo y efecto sombra ("normal-si" = Normal con efecto sombra; "-2j" = dos jugadores en línea); sin datos = "?"
  const claveLogro = (p) => (p.modo ? `${p.modo}-${p.sombras === 'no' ? 'no' : 'si'}${p.jugadores === 'online' ? '-2j' : ''}` : '?');
  // une dos registros de logro: la primera fecha y la mejor puntuación (menos es mejor)
  const unirLogro = (x, y) => (!x ? y : !y ? x : { d: Math.min(x.d || Infinity, y.d || Infinity), mejor: x.mejor == null ? y.mejor : y.mejor == null ? x.mejor : Math.min(x.mejor, y.mejor) });
  function sumarLogros(r, o) {
    for (const [e, ks] of Object.entries(o || {})) { const z = r[e] || (r[e] = {}); for (const [k, v] of Object.entries(ks || {})) z[k] = unirLogro(z[k], v); }
    return r;
  }
  function normalizar(d) {
    const r = vacio();
    if (!d || typeof d !== 'object') return r;
    if (d.mazos) r.mazos = Object.assign({}, d.mazos);
    if (Array.isArray(d.partidas)) r.partidas = d.partidas.slice();
    if (d.ajustes) r.ajustes = Object.assign(r.ajustes, d.ajustes);
    if (d.logros) sumarLogros(r.logros, d.logros);
    return r;
  }
  // Une dos historiales: por mazo gana el cambio más reciente (los borrados son marcas); las partidas se suman por id.
  function fusionar(a, b) {
    a = normalizar(a); b = normalizar(b);
    const r = vacio();
    for (const id of new Set([...Object.keys(a.mazos), ...Object.keys(b.mazos)])) {
      const x = a.mazos[id], y = b.mazos[id];
      r.mazos[id] = !x ? y : !y ? x : ((x.t || 0) >= (y.t || 0) ? x : y);
    }
    const vistas = new Set();
    r.partidas = [...a.partidas, ...b.partidas].filter((p) => !vistas.has(p.id) && vistas.add(p.id)).sort((p, q) => q.d - p.d).slice(0, MAX_HIST);
    r.ajustes = (a.ajustes.t || 0) >= (b.ajustes.t || 0) ? a.ajustes : b.ajustes;
    sumarLogros(sumarLogros(r.logros, a.logros), b.logros);
    return r;
  }
  const idNuevo = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function crear(env = {}) {
    const almacen = env.almacen || (typeof localStorage !== 'undefined' ? localStorage : null);
    const pedir = env.fetch || ((...a) => fetch(...a));
    const ahora = env.ahora || (() => Date.now());
    const oyentes = [];
    const avisar = () => { for (const f of oyentes) try { f(); } catch (e) { /* un oyente no debe romper al resto */ } };
    const leer = (k, d) => { try { const v = almacen.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    const escribir = (k, v) => { try { almacen.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

    // ---------------------------------------------------------- nube
    const ID = 'https://identitytoolkit.googleapis.com/v1/accounts:';
    const DOC = (uid) => `https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/users/${uid}`;
    const fichas = {};
    const MSG = {
      EMAIL_EXISTS: 'Ese nombre de usuario ya existe. Si es tuyo (por ejemplo, de D6 Crawler), usa «Entrar».',
      EMAIL_NOT_FOUND: 'Usuario o contraseña incorrectos.', INVALID_PASSWORD: 'Usuario o contraseña incorrectos.', INVALID_LOGIN_CREDENTIALS: 'Usuario o contraseña incorrectos.',
      INVALID_EMAIL: 'Ese nombre no se puede usar. Prueba con letras y números.', USER_DISABLED: 'Este usuario está deshabilitado.',
      TOO_MANY_ATTEMPTS_TRY_LATER: 'Demasiados intentos. Espera unos minutos.', PERMISSION_DENIED: 'La base de datos rechazó el acceso: revisa las reglas de Firestore.',
    };
    const mensaje = (c) => { c = String(c || ''); const k = Object.keys(MSG).find((x) => c.startsWith(x)); return k ? MSG[k] : c.startsWith('WEAK_PASSWORD') ? 'La contraseña debe tener al menos 6 caracteres.' : `No se pudo conectar con la nube (${c || 'error'}).`; };
    async function llamar(url, opc, puedeFaltar) {
      let r;
      try { r = await pedir(url, opc); } catch (e) { const er = new Error('Sin conexión a internet.'); er.sinRed = true; throw er; }
      if (puedeFaltar && r.status === 404) return null;
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(mensaje(j.error && (j.error.status === 'PERMISSION_DENIED' ? j.error.status : j.error.message || j.error.status)));
      return j;
    }
    const post = (url, cuerpo) => llamar(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
    const sesionDe = (j) => { fichas[j.localId] = { id: j.idToken, exp: ahora() + (+j.expiresIn || 3600) * 1000 - 60000 }; return { uid: j.localId, refresh: j.refreshToken }; };
    async function ficha(c) {
      const t = fichas[c.uid]; if (t && t.exp > ahora()) return t.id;
      const j = await llamar('https://securetoken.googleapis.com/v1/token?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(c.refresh) });
      fichas[c.uid] = { id: j.id_token, exp: ahora() + (+j.expires_in || 3600) * 1000 - 60000 }; c.refresh = j.refresh_token || c.refresh;
      return j.id_token;
    }
    const nube = {
      registrar: async (n, pw) => sesionDe(await post(ID + 'signUp?key=' + FB.key, { email: correoDe(n), password: pw, returnSecureToken: true })),
      entrar: async (n, pw) => sesionDe(await post(ID + 'signInWithPassword?key=' + FB.key, { email: correoDe(n), password: pw, returnSecureToken: true })),
      async bajar(c) {
        const j = await llamar(DOC(c.uid), { headers: { Authorization: 'Bearer ' + await ficha(c) } }, true);
        if (!j || !j.fields || !j.fields[CAMPO]) return null;
        try { return JSON.parse(j.fields[CAMPO].stringValue); } catch (e) { return null; }
      },
      async subir(c, nombre, datos) {
        await llamar(DOC(c.uid) + `?updateMask.fieldPaths=name&updateMask.fieldPaths=${CAMPO}&updateMask.fieldPaths=updated`, {
          method: 'PATCH', headers: { Authorization: 'Bearer ' + await ficha(c), 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { name: { stringValue: nombre }, [CAMPO]: { stringValue: JSON.stringify(datos) }, updated: { integerValue: String(ahora()) } } }),
        });
      },
    };

    // ---------------------------------------------------------- usuarios en este dispositivo
    const todos = () => leer(K_USUARIOS, {});
    let actual = leer(K_ACTUAL, null);
    if (actual && !todos()[actual]) actual = null;
    const elegir = (k) => { actual = k; if (k) escribir(K_ACTUAL, k); else try { almacen.removeItem(K_ACTUAL); } catch (e) { /* */ } sembrar(); avisar(); };
    const sal = () => Array.from({ length: 12 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    async function huella(pw, s) {
      const datos = new TextEncoder().encode(s + '|' + pw);
      try { const h = await crypto.subtle.digest('SHA-256', datos); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
      catch (e) { let a = 5381, b = 52711; for (const c of datos) { a = ((a * 33) ^ c) >>> 0; b = ((b * 31) + c) >>> 0; } return 'x' + a.toString(16) + b.toString(16); }
    }
    function revisarNombre(n) {
      n = String(n || '').trim().replace(/\s+/g, ' ');
      if (n.length < 2 || n.length > 16) return [null, 'El nombre debe tener entre 2 y 16 caracteres.'];
      if (!/^[\p{L}\p{N} ._-]+$/u.test(n)) return [null, 'Usa solo letras, números, espacios, puntos o guiones.'];
      return [n, null];
    }

    // ---------------------------------------------------------- datos del usuario actual (o del invitado)
    function datos() { return normalizar(actual ? (todos()[actual] || {}).datos : leer(K_INVITADO, null)); }
    // El mazo Back to Basics se crea una sola vez en la cuenta de Max (si lo borra, queda la marca y no vuelve).
    function sembrar() {
      if (actual !== 'max') return; const d = datos(); if (d.mazos['back-to-basics']) return;
      d.mazos['back-to-basics'] = { id: 'back-to-basics', nombre: 'Back to Basics', heroes: ['002', '007', '012'], t: 0,   // t 0: si existe una marca de borrado en la nube, gana la marca
        cartas: { '013': 3, '014': 2, '016': 3, '031': 1, '045': 2, '059': 2, '060': 1, '061': 2, '062': 2, '073': 3, '026': 2, '057': 1, '069': 2, '022': 1, '023': 2, '046': 2, '048': 2, '049': 2, '050': 2, '051': 3, '053': 1, '063': 3 } };
      guardar(d); programar();
    }
    function guardar(d) {
      if (actual) { const o = todos(); if (!o[actual]) return; o[actual].datos = d; if (o[actual].nube) o[actual].pendiente = true; escribir(K_USUARIOS, o); }
      else escribir(K_INVITADO, d);
    }

    // ---------------------------------------------------------- sincronización
    let estado = 'local', enCurso = null, otraVez = false;
    const ponerEstado = (e) => { estado = e; avisar(); };
    async function sincronizarUna(k) {
      const u = todos()[k]; if (!u || !u.nube) return;
      const sesion = Object.assign({}, u.nube);
      const remoto = await nube.bajar(sesion);
      const o = todos(); if (!o[k]) return;          // se quitó mientras tanto
      o[k].datos = fusionar(o[k].datos, remoto);     // se relee: puede haber cambios hechos durante la bajada
      o[k].nube = sesion; o[k].pendiente = false;
      escribir(K_USUARIOS, o);
      await nube.subir(sesion, o[k].nombre, o[k].datos);
    }
    function sincronizar() {
      const k = actual; if (!k || !(todos()[k] || {}).nube) { ponerEstado('local'); return Promise.resolve(false); }
      if (enCurso) { otraVez = true; return enCurso; }
      ponerEstado('sincronizando');
      enCurso = (async () => {
        try { do { otraVez = false; await sincronizarUna(k); } while (otraVez); ponerEstado('al-dia'); return true; }
        catch (e) {
          const o = todos(); if (o[k]) { o[k].pendiente = true; escribir(K_USUARIOS, o); }
          ponerEstado(e.sinRed ? 'sin-conexion' : 'error'); return false;
        } finally { enCurso = null; }
      })();
      return enCurso;
    }
    let espera = null;
    function programar() { if (!actual) return; clearTimeout(espera); espera = setTimeout(sincronizar, env.retardo == null ? 1500 : env.retardo); }

    sembrar();
    const api = {
      get actual() { return actual; },
      get nombre() { const u = actual && todos()[actual]; return u ? u.nombre : null; },
      get estado() { return estado; },
      alCambiar(f) { oyentes.push(f); },
      lista() { const o = todos(); return Object.keys(o).map((k) => ({ k, nombre: o[k].nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre)); },
      // cuenta nueva en la nube; hereda los mazos y partidas del invitado de este dispositivo
      async crearUsuario(nombre, pw) {
        const [n, error] = revisarNombre(nombre); if (error) return error;
        if ((pw || '').length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
        let sesion;
        try { sesion = await nube.registrar(n, pw); } catch (e) { return e.sinRed ? 'Necesitas internet para crear el usuario.' : e.message; }
        const o = todos(), s = sal(), k = ukey(n);
        o[k] = { nombre: n, sal: s, huella: await huella(pw, s), nube: sesion, datos: normalizar(leer(K_INVITADO, null)), pendiente: true };
        if (!escribir(K_USUARIOS, o)) return 'No se pudo guardar en este dispositivo.';
        try { almacen.removeItem(K_INVITADO); } catch (e) { /* */ }
        elegir(k); await sincronizar(); return null;
      },
      // con internet se comprueba en la nube; sin internet basta la copia de este dispositivo
      async entrar(nombre, pw) {
        const k = ukey(nombre), u = todos()[k];
        if (!k || !pw) return 'Escribe tu nombre y contraseña.';
        let sesion;
        try { sesion = await nube.entrar(u ? u.nombre : String(nombre).trim(), pw); }
        catch (e) {
          if (e.sinRed && u && await huella(pw, u.sal) === u.huella) { elegir(k); ponerEstado('sin-conexion'); return null; }
          return e.sinRed ? 'Necesitas internet para entrar con un usuario que no está en este dispositivo.' : e.message;
        }
        const o = todos(), s = sal();
        o[k] = Object.assign(o[k] || { nombre: String(nombre).trim().replace(/\s+/g, ' '), datos: vacio() }, { sal: s, huella: await huella(pw, s), nube: sesion });
        escribir(K_USUARIOS, o); elegir(k); await sincronizar(); return null;
      },
      salir() { clearTimeout(espera); estado = 'local'; elegir(null); },
      // quita la copia de este dispositivo (la cuenta y sus datos siguen en la nube)
      olvidar(k) { const o = todos(); delete o[k]; escribir(K_USUARIOS, o); if (actual === k) elegir(null); else avisar(); },
      sincronizar,

      mazos() { return Object.values(datos().mazos).filter((m) => !m.borrado).sort((a, b) => a.nombre.localeCompare(b.nombre)); },
      mazo(id) { const m = datos().mazos[id]; return m && !m.borrado ? m : null; },
      guardarMazo(m) {
        const d = datos(), id = m.id || idNuevo();
        d.mazos[id] = { id, nombre: String(m.nombre || 'Mazo').slice(0, 30), heroes: (m.heroes || []).slice(0, 3), cartas: Object.assign({}, m.cartas), t: ahora() };
        guardar(d); programar(); avisar(); return id;
      },
      borrarMazo(id) { const d = datos(); d.mazos[id] = { id, borrado: true, t: ahora() }; guardar(d); programar(); avisar(); },
      get minimo() { return datos().ajustes.minimo; },
      ponerMinimo(n) { const d = datos(); d.ajustes = { minimo: n, t: ahora() }; guardar(d); programar(); avisar(); },
      registrarPartida(p) {
        const d = datos(), reg = Object.assign({ id: idNuevo(), d: ahora() }, p);
        if (p.victoria && p.escenario) sumarLogros(d.logros, { [p.escenario]: { [claveLogro(p)]: { d: reg.d, mejor: p.puntuacion == null ? null : p.puntuacion } } });
        d.partidas.unshift(reg); d.partidas = d.partidas.slice(0, MAX_HIST); guardar(d); programar(); avisar(); },
      partidas() { return datos().partidas; },
      // misiones ganadas: {escenario: {"normal-si": {d, mejor}, ...}} (también las del historial anterior a los logros)
      logros() {
        const r = sumarLogros({}, datos().logros);
        for (const p of datos().partidas) if (p.victoria) sumarLogros(r, { [p.escenario]: { [claveLogro(p)]: { d: p.d, mejor: p.puntuacion == null ? null : p.puntuacion } } });
        return r;
      },
      // resumen por escenario
      progreso() {
        const r = {};
        for (const p of datos().partidas) {
          const e = r[p.escenario] || (r[p.escenario] = { jugadas: 0, victorias: 0, mejor: null });
          e.jugadas++;
          if (p.victoria) { e.victorias++; if (p.puntuacion != null && (e.mejor == null || p.puntuacion < e.mejor)) e.mejor = p.puntuacion; }
        }
        return r;
      },
    };
    if (typeof addEventListener === 'function') addEventListener('online', () => sincronizar());
    return api;
  }

  // {id: cantidad} <-> lista con repeticiones
  const aLista = (cartas) => Object.entries(cartas || {}).flatMap(([id, n]) => Array(n).fill(id)).sort();
  const aCartas = (lista) => lista.reduce((o, id) => { o[id] = (o[id] || 0) + 1; return o; }, {});

  const mod = { crear, fusionar, correoDe, ukey, aLista, aCartas, CAMPO };
  if (typeof module !== 'undefined' && module.exports) module.exports = mod; else raiz.LOTRDatos = mod;
})(typeof window !== 'undefined' ? window : this);
