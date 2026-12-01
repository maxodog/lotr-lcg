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

// Lista de cartas (con repeticiones) de un mazo inicial: todas las copias de su rango y 1 Gandalf.
function mazoInicial(catalogo, clave) {
  const d = INICIALES[clave];
  const porId = Object.fromEntries(catalogo.jugador.map((c) => [c.id, c]));
  const mazo = [];
  for (const id of d.cartas) for (let i = 0; i < porId[id].cantidad; i++) mazo.push(id);
  mazo.push('073');
  return { nombre: d.nombre, heroes: d.heroes.slice(), mazo };
}

// Reglas de construcción: 1 a 3 Héroes, mínimo 50 cartas, máximo 3 copias por nombre.
// minimo: se puede bajar (los mazos iniciales tienen ~30 cartas).
function validarMazo(catalogo, m, { minimo = 50, coleccion = null } = {}) {
  const errores = [];
  const porId = Object.fromEntries(catalogo.jugador.map((c) => [c.id, c]));
  if (!m.heroes || m.heroes.length < 1 || m.heroes.length > 3) errores.push('El mazo lleva de 1 a 3 Héroes.');
  for (const h of m.heroes || []) if (!porId[h] || porId[h].tipo !== 'heroe') errores.push(`${h} no es un Héroe.`);
  if ((m.mazo || []).length < minimo) errores.push(`El mazo debe tener al menos ${minimo} cartas.`);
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

module.exports = { INICIALES, mazoInicial, validarMazo };

window.MOTOR = module.exports;
})();
