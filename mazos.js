(function () {
const module = { exports: {} };
'use strict';
// Mazos iniciales de la caja básica (reglamento, p. 6) y utilidades para armar y validar mazos.

const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i).padStart(3, '0'));
const INICIALES = {
  liderazgo: { nombre: 'Mazo de Liderazgo', heroes: ['001', '002', '003'], cartas: rango(13, 27) },
  tactica: { nombre: 'Mazo de Táctica', heroes: ['004', '005', '006'], cartas: rango(28, 42) },
  espiritu: { nombre: 'Mazo de Espíritu', heroes: ['007', '008', '009'], cartas: rango(43, 57) },
  saber: { nombre: 'Mazo de Saber', heroes: ['010', '011', '012'], cartas: rango(58, 72) },
};

// Mazos ya armados (los usan los bots en las pruebas y se ofrecen en el constructor).
const PREHECHOS = {
  btb: { nombre: 'Back to Basics', heroes: ['002', '007', '012'], cartas: { '013': 3, '014': 2, '016': 3, '031': 1, '045': 2, '059': 2, '060': 1, '061': 2, '062': 2, '073': 3,
    '026': 2, '057': 1, '069': 2, '022': 1, '023': 2, '046': 2, '048': 2, '049': 2, '050': 2, '051': 3, '053': 1, '063': 3 } },
};

// Lista de cartas (con repeticiones) de un mazo inicial: todas las copias de su rango y 1 Gandalf.
function mazoInicial(catalogo, clave) {
  if (PREHECHOS[clave]) { const p = PREHECHOS[clave]; return { nombre: p.nombre, heroes: p.heroes.slice(), mazo: Object.entries(p.cartas).flatMap(([id, n]) => Array(n).fill(id)) }; }
  const d = INICIALES[clave];
  const porId = Object.fromEntries(catalogo.jugador.map((c) => [c.id, c]));
  const mazo = [];
  for (const id of d.cartas) for (let i = 0; i < porId[id].cantidad; i++) mazo.push(id);
  mazo.push('073');
  return { nombre: d.nombre, heroes: d.heroes.slice(), mazo };
}

// Reglas de construcción: 1 a 3 Héroes, al menos 1 carta, máximo 3 copias por nombre (sin mínimo de 50).
function validarMazo(catalogo, m, { minimo = 1, coleccion = null } = {}) {
  const errores = [];
  const porId = Object.fromEntries(catalogo.jugador.map((c) => [c.id, c]));
  if (!m.heroes || m.heroes.length < 1 || m.heroes.length > 3) errores.push('El mazo lleva de 1 a 3 Héroes.');
  for (const h of m.heroes || []) if (!porId[h] || porId[h].tipo !== 'heroe') errores.push(`${h} no es un Héroe.`);
  if ((m.mazo || []).length < minimo) errores.push(minimo === 1 ? 'El mazo debe tener al menos 1 carta.' : `El mazo debe tener al menos ${minimo} cartas.`);
  const porNombre = {};
  for (const id of m.mazo || []) {
    const c = porId[id];
    if (!c || c.tipo === 'heroe') { errores.push(`${id} no se puede incluir en el mazo.`); continue; }
    porNombre[c.nombre] = (porNombre[c.nombre] || 0) + 1;
  }
  for (const [n, k] of Object.entries(porNombre)) if (k > 3) errores.push(`Más de 3 copias de ${n}.`);
  if (coleccion) {
    const cuenta = {};
    for (const id of m.mazo || []) cuenta[id] = (cuenta[id] || 0) + 1;
    for (const [id, k] of Object.entries(cuenta)) if (k > (coleccion[id] || 0)) errores.push(`No tienes ${k} copias de ${porId[id].nombre}.`);
  }
  return errores;
}

module.exports = { INICIALES, PREHECHOS, mazoInicial, validarMazo };

window.MOTOR = module.exports;
})();
