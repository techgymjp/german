'use strict';
// es
(window.I18N_DICT = window.I18N_DICT || {}).es = {
  langName: 'Español',
  title: 'Oktoberfest',
  tagline: 'Faltan 3 minutos para cerrar. ¿Cuántos clientes vas a llevar hasta la cuenta?',
  start: 'Abrir el bar',
  howto: 'Cómo jugar',
  backToGame: 'Volver al juego',
  best: 'Mejor récord: {g} clientes / {s} €',
  todayBest: 'Mejor de hoy: {g} clientes / {s} €',
  dayLabel: 'Turno de hoy: {d}',
  sameDay: 'Hoy todos reciben los mismos clientes en el mismo orden. Mañana llega gente nueva.',
  hudTime: 'Tiempo para cerrar',
  hudGuests: 'Clientes que pagaron',
  hudSales: 'Ventas',
  hudQueue: 'Grupos esperando en la entrada',
  hudPop: 'Popularidad: atiende bien y vendrán más clientes',
  passBy: 'Lleno… mejor otro día',
  hudStaff: 'Meseras disponibles',
  unitGuests: '',
  queueLabel: 'Fila',
  unitGroups: '',
  pause: 'Pausa (P)',
  sound: 'Sonido',
  language: 'Idioma',
  beer: 'Cerveza', potato: 'Papas alemanas', sausage: 'Salchichas', check: 'Cobrar y limpiar',
  no3d: 'Este navegador no es compatible con 3D (WebGL).',
  hint: 'Manda una mesera: la cerveza va a quien tenga las manos vacías, la comida a mesas con espacio y el botón de la persona cobra y levanta los platos (máx. 6 a la vez).',
  opened: '¡Abierto! Faltan 3 minutos',
  allOut: '¡Todas las meseras están ocupadas!',
  paused: 'En pausa',
  tableNo: 'M{n}',
  enough: '¡Ya estoy lleno!',
  giveUp: '…ya qué',
  angry: '😠 ¡Me voy!',
  angryThirst: '🍺 ¡¿Y mi cerveza?!',
  warm: '🍺 Se calentó -2 €',
  angryQueue: '⏳ ¡Esperé demasiado!',
  whyThirst: 'Mesa {n}: se fueron enojados – nunca llegó la cerveza',
  whyQueue: '{n} clientes se cansaron de esperar en la entrada',
  whyDine: 'Mesa {n}: nadie les cobró – se fueron sin pagar',
  resWhy: 'Por qué se enojaron: sin cerveza {thirst} / espera en la entrada {queue} / nadie cobró {dine}',
  full: '😠 ¡¿No hay lugar?!',
  beerBoost: '¡Más cerveza!',
  checkPlease: '¡La cuenta, por favor!',
  tip: ' (propina {n})',
  dineDash: '💶 ¡Nadie cobró! Se fueron sin pagar -{n} €',
  closed: '🔔 ¡Hora de cerrar! Feierabend!',
  resGuests: 'Clientes que pagaron',
  resSales: 'Ventas',
  newBest: '🏆 ¡Nuevo récord!',
  resStats: 'Servidos {served} · Cuentas {paid} · Se fueron enojados {angry} · Sin pagar {dine} · Pérdidas {waste} €',
  waste: 'Pérdida -{n} €',
  resUnpaid: 'Sin cobrar al cerrar: {n} €',
  // web-only:start
  storeGet: 'DISPONIBLE EN', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Pantalla de inicio',
  resume: 'Continuar',
  privacy: 'Política de privacidad',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Configuración de anuncios',
  rescueTitle: '💶 ¡La mesa {n} se va sin pagar! ({b} €)',
  rescueWatch: '▶ Ve un anuncio para detenerlos',
  rescueNote: 'Volverán y pagarán (te quedan {n} en este turno)',
  rescueNext: 'Siguiente ({s})',
  rescueLoading: 'Cargando anuncio…',
  rescueFail: 'No se pudo cargar el anuncio',
  rescued: '💶 ¡Los alcanzaste! +{n} €',
  rescuedToast: 'La mesa {n} volvió y pagó',
  resRescued: 'Clientes sin pagar detenidos: {n}',
  shareRescued: ' ({n} detenidos sin pagar)',
  retry: 'Abrir otra vez',
  preparing: 'Preparando…',
  share: 'Compartir',
  shareX: 'Publicar',
  copied: 'Texto copiado para compartir',
  shareText: '🍺 Oktoberfest (turno {d}): ¡{g} clientes pagaron y vendí {s} €! 🥨 ¿A cuántos puedes atender tú?',
  closedBig: '¡Hora de cerrar!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Objetivo</h2>
<p>Atiendes una cervecería alemana. <b>Tienes 3 minutos.</b> Al cerrar compites por <b>cuántos clientes pagaron</b> y por tus <b>ventas</b>.</p>
<p>📅 <b>Turno del día</b>: durante todo el día, todos reciben los mismos clientes en el mismo orden y las rachas de comida cambian en el mismo momento. Gana la habilidad, no la suerte. Al día siguiente llega gente nueva.</p>

<h2>🏠 El local</h2>
<ul>
  <li><b>6 mesas grandes</b> de 4 lugares cada una.</li>
  <li>Los clientes llegan sin parar en grupos de <b>2, 3 o 4</b>. Si no hay mesa libre esperan en la entrada, y si esperan demasiado se van.</li>
  <li>Los clientes <b>nunca piden</b>. Toman y comen lo que les lleves.</li>
</ul>

<h2>🔥 Popularidad</h2>
<ul>
  <li>Cobrar rápido y recibir buenas propinas sube tu <b>popularidad</b>: llegan más clientes y se forma una <b>fila</b>.</li>
  <li>Los clientes enojados, los que se van sin pagar y las esperas largas en la entrada la bajan, y vienen menos clientes.</li>
  <li>Si la fila está llena, los que llegan siguen de largo (no cuentan como enojados).</li>
</ul>

<h2>🔘 Botones (hasta 6 meseras a la vez)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Cerveza ×8</b>Se entrega a quien tenga el tarro vacío. Las que sobran se quedan en la mesa y las toma quien termine primero.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Papas alemanas ×3</b>Un sartén por cada mesa con espacio.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Salchichas ×3</b>Una tabla por cada mesa con espacio.</div>
  <div><span class="ic">🧑‍🍳</span><b>Cobrar y limpiar</b>Primero cobra. Si está libre, levanta platos vacíos, platos sin tocar y tarros vacíos. Regresa después de 4 mesas. Búscala por su <b>delantal azul marino</b>.</div>
</div>

<p>💦 Las meseras se cansan al recorrer el local y se recuperan descansando en la barra. Cansadas son más lentas, así que no las mandes sin parar (puntos arriba: verde = descansada, amarillo/rojo = cansada).</p>

<h2>🍻 Tus clientes</h2>
<ul>
  <li>Al principio toman <b>mucha cerveza</b>. Con cada tarro van más lento, y ahí es momento de la comida.</li>
  <li>Con comida en la mesa se sirven solos y <b>toman más rápido</b> (las mesas se liberan antes). Las mesas que comieron mucho del platillo de moda <b>dejan más propina</b>.</li>
  <li>Hay <b>rachas de salchichas</b> y <b>rachas de papas alemanas</b>. 😋 significa que les encanta, 🤔 que no es el momento.</li>
  <li>Si dejas a alguien demasiado tiempo sin tarro, se va enojado. No pierdas de vista las mesas.</li>
  <li>😠 Hay tres formas de que se vayan enojados: <b>sin cerveza</b> (unos 22 s con las manos vacías, unos 30 s la primera vez) / <b>espera en la entrada</b> (60 s sin mesa) / <b>nadie cobró</b> (se van sin pagar 22 s después de que aparece 💶). La falta de comida nunca los enoja.</li>
  <li>Cuando toda la mesa ya terminó, aparece un 💶. Manda <b>Cobrar y limpiar</b>: pagan, se van y se sienta el siguiente grupo. Entre más rápido, más propina. Si tardas demasiado, se van sin pagar.</li>
</ul>

<h2>🧹 Limpieza</h2>
<ul>
  <li>Los tarros vacíos se acumulan en la mesa.</li>
  <li><b>Un platillo por mesa.</b> No se puede servir comida nueva hasta levantar el plato vacío o sin tocar (busca 🧹).</li>
</ul>

<h2>💸 Pérdidas</h2>
<ul>
  <li>Todo lo que una mesera regresa a la barra sin usar cuenta como <b>pérdida</b> y se resta de tus ventas (2 € por cerveza, 4 € por plato).</li>
  <li>Los platos que se levantan con comida también son pérdida (4 € cada uno): servir lo que nadie quiere te cuesta.</li>
  <li>La cerveza que se queda en la mesa <b>se calienta a los 20 s</b>: nadie la toma (2 € de pérdida) y ocupa espacio hasta que la levanten.</li>
</ul>

<div class="tip">💡 Consejos: que nunca falte cerveza · fíjate qué comida está de moda · primero cobrar, y de paso limpiar.</div>
`,
  // web-only:start
  howtoKeys: 'Teclas: <b>1</b> cerveza / <b>2</b> papas alemanas / <b>3</b> salchichas / <b>4</b> cobrar y limpiar / <b>P</b> pausa',
  // web-only:end
};
