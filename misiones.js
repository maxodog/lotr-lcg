// Todas las misiones del juego, para el mapa y los logros. Archivo escrito a mano: se puede corregir libremente.
// Cada expansión: id, nombre, tipo (caja · ciclo · deluxe · saga), color del camino y sus misiones en el orden de la historia.
// Cada misión: id (el del escenario si ya es jugable), nombre, dificultad (1-10, la de la carta) y posición en el mapa [x, y]
// sobre un mapa de 1600 × 1100. Las dificultades fuera de la caja básica son aproximadas.
window.MISIONES = {
  // las expansiones van en el orden de la historia
  expansiones: [
    { id: 'hobbit1', nombre: 'El Hobbit: Por la colina y bajo la colina', tipo: 'saga', color: '#c98a2b', misiones: [
      { id: 'h-trolls', nombre: 'Debemos irnos antes del alba', dif: 4, en: [690, 352] },
      { id: 'h-montanas', nombre: 'Sobre las Montañas Nubladas', dif: 5, en: [826, 318] },
      { id: 'h-mazmorras', nombre: 'Mazmorras profundas y cavernas oscuras', dif: 5, en: [1108, 252] } ] },
    { id: 'hobbit2', nombre: 'El Hobbit: En el umbral', tipo: 'saga', color: '#c98a2b', misiones: [
      { id: 'h-aranas', nombre: 'Moscas y arañas', dif: 5, en: [1040, 330] },
      { id: 'h-montana', nombre: 'La Montaña Solitaria', dif: 6, en: [1240, 182] },
      { id: 'h-ejercitos', nombre: 'La Batalla de los Cinco Ejércitos', dif: 8, en: [1262, 214] } ] },
    { id: 'rhovanion', nombre: 'Las Tierras Salvajes de Rhovanion', tipo: 'deluxe', color: '#5f9e6e', misiones: [
      { id: 'r-remontar', nombre: 'Remontando el Anduin', dif: 5, en: [918, 250] },
      { id: 'r-perdidos', nombre: 'Perdidos en el Bosque Negro', dif: 6, en: [1050, 290] },
      { id: 'r-rey', nombre: 'La búsqueda del Rey', dif: 7, en: [1118, 232] } ] },
    { id: 'eredmithrin', nombre: 'Ered Mithrin', tipo: 'ciclo', color: '#7a8fa8', misiones: [
      { id: 'e-brezal', nombre: 'El Brezal Marchito', dif: 6, en: [1182, 104] },
      { id: 'e-recorrer', nombre: 'Recorriendo Rhovanion', dif: 6, en: [1290, 330] },
      { id: 'e-fuego', nombre: 'Fuego en la noche', dif: 7, en: [1040, 140] },
      { id: 'e-fantasma', nombre: 'El fantasma de Framsburg', dif: 6, en: [952, 162] },
      { id: 'e-gundabad', nombre: 'El Monte Gundabad', dif: 8, en: [880, 104] },
      { id: 'e-destino', nombre: 'El destino de las Tierras Ásperas', dif: 8, en: [1160, 300] } ] },
    { id: 'base', nombre: 'Caja básica', tipo: 'caja', color: '#e2b84a', misiones: [
      { id: 'bosque', nombre: 'A través del Bosque Negro', dif: 1, en: [1020, 360], jugable: true },
      { id: 'anduin', nombre: 'Travesía por el Anduin', dif: 4, en: [960, 470], jugable: true },
      { id: 'evasion', nombre: 'Evasión de Dol Guldur', dif: 7, en: [1012, 528], jugable: true } ] },
    { id: 'sombras', nombre: 'Sombras del Bosque Negro', tipo: 'ciclo', color: '#4e8a3e', misiones: [
      { id: 's-gollum', nombre: 'La caza de Gollum', dif: 4, en: [928, 384] },
      { id: 's-carroca', nombre: 'Conflicto en la Carroca', dif: 7, en: [906, 312] },
      { id: 's-rhosgobel', nombre: 'Viaje a Rhosgobel', dif: 6, en: [958, 400] },
      { id: 's-emynmuil', nombre: 'Las colinas de Emyn Muil', dif: 4, en: [1082, 628] },
      { id: 's-cienagas', nombre: 'Las Ciénagas de los Muertos', dif: 5, en: [1132, 668] },
      { id: 's-regreso', nombre: 'Regreso al Bosque Negro', dif: 7, en: [1080, 300] } ] },
    { id: 'khazad', nombre: 'Khazad-dûm', tipo: 'deluxe', color: '#8b6fb3', misiones: [
      { id: 'k-pozo', nombre: 'En el pozo', dif: 5, en: [816, 470] },
      { id: 'k-septimo', nombre: 'El séptimo nivel', dif: 4, en: [830, 476] },
      { id: 'k-huida', nombre: 'Huida de Moria', dif: 6, en: [842, 466] } ] },
    { id: 'enanos', nombre: 'El Reino de los Enanos (Dwarrowdelf)', tipo: 'ciclo', color: '#a07ad0', misiones: [
      { id: 'd-cuerno', nombre: 'El Paso del Cuerno Rojo', dif: 5, en: [808, 436] },
      { id: 'd-rivendel', nombre: 'Camino a Rivendel', dif: 4, en: [740, 400] },
      { id: 'd-guardian', nombre: 'El Guardián en el Agua', dif: 6, en: [796, 478] },
      { id: 'd-oscuridad', nombre: 'La larga oscuridad', dif: 6, en: [822, 492] },
      { id: 'd-cimientos', nombre: 'Los cimientos de piedra', dif: 7, en: [840, 494] },
      { id: 'd-llama', nombre: 'Sombra y llama', dif: 8, en: [856, 480] } ] },
    { id: 'herederos', nombre: 'Los Herederos de Númenor', tipo: 'deluxe', color: '#c25b4a', misiones: [
      { id: 'n-pelargir', nombre: 'Peligro en Pelargir', dif: 4, en: [1170, 880] },
      { id: 'n-ithilien', nombre: 'Hacia Ithilien', dif: 6, en: [1222, 760] },
      { id: 'n-cairandros', nombre: 'El asedio de Cair Andros', dif: 7, en: [1176, 738] } ] },
    { id: 'contra', nombre: 'Contra la Sombra', tipo: 'ciclo', color: '#d0704f', misiones: [
      { id: 'c-senescal', nombre: 'El temor del Senescal', dif: 7, en: [1138, 792] },
      { id: 'c-druadan', nombre: 'El Bosque de Drúadan', dif: 5, en: [1060, 775] },
      { id: 'c-amondin', nombre: 'Encuentro en Amon Dîn', dif: 6, en: [1090, 758] },
      { id: 'c-osgiliath', nombre: 'Asalto a Osgiliath', dif: 8, en: [1188, 790] },
      { id: 'c-sangre', nombre: 'La sangre de Gondor', dif: 7, en: [1226, 726] },
      { id: 'c-morgul', nombre: 'El Valle de Morgul', dif: 9, en: [1242, 806] } ] },
    { id: 'isengard', nombre: 'La Voz de Isengard', tipo: 'deluxe', color: '#5b8fb0', misiones: [
      { id: 'i-vados', nombre: 'Los Vados del Isen', dif: 6, en: [764, 700] },
      { id: 'i-orco', nombre: 'Atrapar a un orco', dif: 5, en: [900, 690] },
      { id: 'i-fangorn', nombre: 'Hacia Fangorn', dif: 6, en: [868, 640] } ] },
    { id: 'anillos', nombre: 'El Forjador de Anillos', tipo: 'ciclo', color: '#4f7fb8', misiones: [
      { id: 'a-trampa', nombre: 'La trampa de las Tierras Brunas', dif: 6, en: [700, 600] },
      { id: 'a-pruebas', nombre: 'Las tres pruebas', dif: 5, en: [672, 640] },
      { id: 'a-tharbad', nombre: 'Problemas en Tharbad', dif: 6, en: [650, 560] },
      { id: 'a-nin', nombre: 'El Nîn-in-Eilph', dif: 7, en: [598, 598] },
      { id: 'a-celebrimbor', nombre: 'El secreto de Celebrimbor', dif: 6, en: [760, 482] },
      { id: 'a-corona', nombre: 'La Corona Astada', dif: 7, en: [738, 620] } ] },
    { id: 'reinoperdido', nombre: 'El Reino Perdido', tipo: 'deluxe', color: '#8aa05a', misiones: [
      { id: 'p-chet', nombre: 'Intrusos en el Bosque de Chet', dif: 4, en: [505, 335] },
      { id: 'p-colinas', nombre: 'Las Colinas de los Vientos', dif: 5, en: [548, 312] },
      { id: 'p-dique', nombre: 'El Dique de los Muertos', dif: 6, en: [470, 264] } ] },
    { id: 'angmar', nombre: 'El Despertar de Angmar', tipo: 'ciclo', color: '#6f7d3c', misiones: [
      { id: 'g-yermos', nombre: 'Los yermos de Eriador', dif: 6, en: [590, 410] },
      { id: 'g-gram', nombre: 'Huida del Monte Gram', dif: 6, en: [730, 214] },
      { id: 'g-landas', nombre: 'A través de las Landas de Etten', dif: 6, en: [680, 270] },
      { id: 'g-rhudaur', nombre: 'La traición de Rhudaur', dif: 7, en: [648, 322] },
      { id: 'g-carndum', nombre: 'La batalla de Carn Dûm', dif: 8, en: [612, 152] },
      { id: 'g-reino', nombre: 'El reino del terror', dif: 9, en: [600, 124] } ] },
    { id: 'puertos', nombre: 'Los Puertos Grises', tipo: 'deluxe', color: '#4fa0a8', misiones: [
      { id: 'o-belegaer', nombre: 'Viaje a través de Belegaer', dif: 5, en: [140, 520] },
      { id: 'o-numenor', nombre: 'El destino de Númenor', dif: 6, en: [70, 840] },
      { id: 'o-asalto', nombre: 'Asalto a los Puertos Grises', dif: 7, en: [240, 320] } ] },
    { id: 'suenos', nombre: 'El Cazador de Sueños', tipo: 'ciclo', color: '#3f8f9e', misiones: [
      { id: 'q-tormenta', nombre: 'La huida del Llamatormentas', dif: 6, en: [330, 690] },
      { id: 'q-profundidades', nombre: 'La cosa de las profundidades', dif: 6, en: [270, 860] },
      { id: 'q-templo', nombre: 'El templo de los engañados', dif: 6, en: [520, 980] },
      { id: 'q-ruinas', nombre: 'Las ruinas sumergidas', dif: 7, en: [700, 1010] },
      { id: 'q-cobas', nombre: 'Tormenta en el Puerto de Cobas', dif: 7, en: [880, 1070] },
      { id: 'q-corsarios', nombre: 'La ciudad de los Corsarios', dif: 8, en: [992, 1046] } ] },
    { id: 'arenas', nombre: 'Las Arenas de Harad', tipo: 'deluxe', color: '#d4a24a', misiones: [
      { id: 'x-umbar', nombre: 'Huida de Umbar', dif: 6, en: [1012, 1030] },
      { id: 'x-desierto', nombre: 'La travesía del desierto', dif: 6, en: [1140, 1060] },
      { id: 'x-brazo', nombre: 'El largo brazo de Mordor', dif: 7, en: [1280, 980] } ] },
    { id: 'haradrim', nombre: 'Los Haradrim', tipo: 'ciclo', color: '#c7843a', misiones: [
      { id: 'y-mumakil', nombre: 'Los Mûmakil', dif: 6, en: [1220, 1032] },
      { id: 'y-carrera', nombre: 'Carrera a través de Harad', dif: 6, en: [1330, 1050] },
      { id: 'y-arenas', nombre: 'Bajo las arenas', dif: 6, en: [1420, 1040] },
      { id: 'y-serpiente', nombre: 'La Serpiente Negra', dif: 7, en: [1490, 996] },
      { id: 'y-gurat', nombre: 'Las mazmorras de Cirith Gurat', dif: 7, en: [1372, 958] },
      { id: 'y-poros', nombre: 'Los Vados del Poros', dif: 8, en: [1250, 918] } ] },
    // la Guerra del Anillo: la novela
    { id: 'jinetes', nombre: 'Los Jinetes Negros', tipo: 'saga', color: '#f0d27a', misiones: [
      { id: 'l-sombra', nombre: 'La sombra del pasado', dif: 5, en: [320, 340] },
      { id: 'l-cuchillo', nombre: 'Un cuchillo en la oscuridad', dif: 6, en: [562, 350] },
      { id: 'l-vado', nombre: 'Huida al Vado', dif: 7, en: [726, 366] } ] },
    { id: 'camino', nombre: 'El camino se oscurece', tipo: 'saga', color: '#f0d27a', misiones: [
      { id: 'l-sur', nombre: 'El Anillo va hacia el Sur', dif: 5, en: [770, 450] },
      { id: 'l-oscuridad', nombre: 'Un viaje en la oscuridad', dif: 7, en: [828, 456] },
      { id: 'l-ruptura', nombre: 'La disolución de la Comunidad', dif: 6, en: [1062, 650] } ] },
    { id: 'traicion', nombre: 'La traición de Saruman', tipo: 'saga', color: '#f0d27a', misiones: [
      { id: 'l-uruk', nombre: 'Los Uruk-hai', dif: 5, en: [990, 640] },
      { id: 'l-helm', nombre: 'El Abismo de Helm', dif: 8, en: [820, 712] },
      { id: 'l-isengard', nombre: 'El camino a Isengard', dif: 7, en: [790, 655] } ] },
    { id: 'tierrasombra', nombre: 'La tierra de la sombra', tipo: 'saga', color: '#f0d27a', misiones: [
      { id: 'l-pantanos', nombre: 'El paso de las Ciénagas', dif: 6, en: [1150, 690] },
      { id: 'l-encrucijada', nombre: 'Viaje a la Encrucijada', dif: 6, en: [1212, 790] },
      { id: 'l-ella', nombre: 'El antro de Ella-Laraña', dif: 8, en: [1276, 796] } ] },
    { id: 'llama', nombre: 'La llama del Oeste', tipo: 'saga', color: '#f0d27a', misiones: [
      { id: 'l-gris', nombre: 'El paso de la Compañía Gris', dif: 6, en: [976, 790] },
      { id: 'l-asedio', nombre: 'El asedio de Gondor', dif: 8, en: [1150, 808] },
      { id: 'l-pelennor', nombre: 'La batalla de los Campos del Pelennor', dif: 8, en: [1162, 776] } ] },
    { id: 'montefuego', nombre: 'El Monte del Destino', tipo: 'saga', color: '#f0d27a', misiones: [
      { id: 'l-torre', nombre: 'La torre de Cirith Ungol', dif: 7, en: [1290, 782] },
      { id: 'l-puerta', nombre: 'La Puerta Negra se abre', dif: 8, en: [1246, 680] },
      { id: 'l-destino', nombre: 'El Monte del Destino', dif: 9, en: [1360, 780] } ] },
    // después de la Guerra del Anillo
    { id: 'sombraeste', nombre: 'Una sombra en el Este', tipo: 'deluxe', color: '#b5606f', misiones: [
      { id: 'v-rio', nombre: 'El Río Rápido', dif: 6, en: [1320, 330] },
      { id: 'v-dorwinion', nombre: 'Peligro en Dorwinion', dif: 6, en: [1430, 520] },
      { id: 'v-templo', nombre: 'El templo de la perdición', dif: 7, en: [1520, 470] } ] },
    { id: 'venganza', nombre: 'La venganza de Mordor', tipo: 'ciclo', color: '#9e4a5a', misiones: [
      { id: 'w-ira', nombre: 'Ira y ruina', dif: 6, en: [1390, 420] },
      { id: 'w-ulfast', nombre: 'La ciudad de Ulfast', dif: 7, en: [1502, 560] },
      { id: 'w-carros', nombre: 'El desafío de los Aurigas', dif: 7, en: [1400, 610] },
      { id: 'w-ceniza', nombre: 'Bajo las Montañas de Ceniza', dif: 8, en: [1350, 676] },
      { id: 'w-pesar', nombre: 'La tierra del pesar', dif: 9, en: [1430, 830] },
      { id: 'w-nurn', nombre: 'La fortaleza de Nurn', dif: 9, en: [1440, 900] } ] },
  ],
  // regiones y lugares rotulados en el mapa: [texto, x, y, tamaño]
  rotulos: [
    ['ERIADOR', 480, 470, 30], ['RHOVANION', 1190, 420, 28], ['ROHAN', 960, 690, 26], ['GONDOR', 1040, 850, 26], ['MORDOR', 1420, 790, 30],
    ['HARAD', 1300, 1010, 28], ['RHÛN', 1500, 400, 26], ['ANGMAR', 580, 90, 22], ['LINDON', 190, 230, 20], ['BELEGAER', 150, 640, 30],
    ['Bosque Negro', 1080, 400, 18], ['Montañas Nubladas', 770, 260, 15], ['Comarca', 320, 372, 15], ['Rivendel', 766, 334, 13], ['Moria', 812, 512, 13],
    ['Minas Tirith', 1120, 820, 13], ['Erebor', 1242, 160, 13], ['Umbar', 960, 1072, 13], ['Isengard', 780, 640, 12], ['Lórien', 905, 542, 12], ['Bree', 470, 382, 12],
  ],
};
