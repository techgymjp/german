'use strict';
// fr
(window.I18N_DICT = window.I18N_DICT || {}).fr = {
  langName: 'Français',
  title: 'Oktoberfest',
  tagline: "Plus que 3 minutes avant la fermeture. Combien de clients ferez-vous passer à l'addition ?",
  start: 'Ouvrir la brasserie',
  howto: 'Comment jouer',
  backToGame: 'Retour au jeu',
  best: 'Record absolu : {g} clients / {s} €',
  todayBest: 'Record du jour : {g} clients / {s} €',
  dayLabel: 'Service du jour : {d}',
  sameDay: "Aujourd'hui, tout le monde reçoit les mêmes clients dans le même ordre. Demain, une nouvelle clientèle arrive.",
  hudTime: 'Temps avant la fermeture',
  hudGuests: 'Clients ayant payé',
  hudSales: "Chiffre d'affaires",
  hudQueue: "Groupes qui attendent à l'entrée",
  hudPop: 'Popularité : servez bien et plus de clients viendront',
  passBy: 'Complet… une autre fois',
  hudStaff: 'Serveuses disponibles',
  unitGuests: '',
  queueLabel: 'File',
  unitGroups: '',
  pause: 'Pause (P)',
  sound: 'Son',
  language: 'Langue',
  beer: 'Bière', potato: 'Pommes sautées', sausage: 'Saucisses', check: 'Addition',
  no3d: 'Ce navigateur ne prend pas en charge la 3D (WebGL).',
  hint: "Envoyez une serveuse : la bière va aux mains vides, les plats aux tables qui ont de la place, le bouton personnage encaisse et débarrasse (6 max. à la fois).",
  opened: 'Ouvert ! Plus que 3 minutes',
  allOut: 'Toutes les serveuses sont occupées !',
  paused: 'En pause',
  tableNo: 'T{n}',
  enough: "J'ai mon compte !",
  giveUp: '…tant pis',
  angry: "😠 Je m'en vais !",
  angryThirst: '🍺 Elle vient, ma bière ?!',
  warm: '🍺 Bière tiède -2 €',
  angryQueue: "⏳ J'ai trop attendu !",
  whyThirst: "Table {n} : partie fâchée – pas de bière",
  whyQueue: "{n} clients ont renoncé à attendre à l'entrée",
  whyDine: "Table {n} : personne n'a encaissé – partie sans payer",
  resWhy: "Clients fâchés : pas de bière {thirst} / attente à l'entrée {queue} / addition oubliée {dine}",
  full: '😠 Pas de place ?!',
  beerBoost: 'Encore de la bière !',
  checkPlease: "L'addition, s'il vous plaît !",
  tip: ' (pourboire {n})',
  dineDash: "💶 Personne n'a encaissé ! Partis sans payer -{n} €",
  closed: "🔔 C'est la fermeture ! Feierabend!",
  resGuests: 'Clients ayant payé',
  resSales: "Chiffre d'affaires",
  newBest: '🏆 Nouveau record !',
  resStats: 'Servis {served} · Additions {paid} · Partis fâchés {angry} · Partis sans payer {dine} · Pertes {waste} €',
  waste: 'Perte -{n} €',
  resUnpaid: 'Impayé à la fermeture : {n} €',
  // web-only:start
  storeGet: 'DISPONIBLE SUR', storeName: 'Google Play',
  // web-only:end
  toTitle: "Écran d'accueil",
  resume: 'Reprendre',
  privacy: 'Politique de confidentialité',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Paramètres des annonces',
  rescueTitle: '💶 La table {n} part sans payer ! ({b} €)',
  rescueWatch: '▶ Regarder une pub pour les arrêter',
  rescueNote: 'Ils reviendront payer (encore {n} possible(s) ce service)',
  rescueNext: 'Suivant ({s})',
  rescueLoading: 'Chargement de la pub…',
  rescueFail: "Impossible de charger la pub",
  rescued: '💶 Rattrapés ! +{n} €',
  rescuedToast: 'La table {n} est revenue payer',
  resRescued: 'Départs sans payer évités : {n}',
  shareRescued: ' ({n} départs sans payer évités)',
  retry: 'Rouvrir',
  preparing: 'Préparation…',
  share: 'Partager',
  shareX: 'Publier',
  copied: 'Texte de partage copié',
  shareText: "🍺 Oktoberfest (service du {d}) : {g} clients ont payé, {s} € de chiffre d'affaires ! 🥨 Et vous, combien pouvez-vous en servir ?",
  closedBig: 'Fermeture !',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Objectif</h2>
<p>Vous tenez une brasserie allemande. <b>Vous avez 3 minutes.</b> À la fermeture, on compare <b>le nombre de clients qui ont payé</b> et votre <b>chiffre d'affaires</b>.</p>
<p>📅 <b>Service du jour</b> : toute la journée, tout le monde reçoit les mêmes clients dans le même ordre, et les envies de plats changent au même moment. C'est l'habileté qui compte, pas la chance. Le lendemain, une nouvelle clientèle arrive.</p>

<h2>🏠 La brasserie</h2>
<ul>
  <li><b>6 grandes tables</b> de 4 places.</li>
  <li>Les clients arrivent sans arrêt par groupes de <b>2, 3 ou 4</b>. S'il n'y a pas de table libre, ils attendent à l'entrée — et repartent s'ils attendent trop longtemps.</li>
  <li>Les clients <b>ne commandent jamais</b>. Ils boivent et mangent ce que vous leur apportez.</li>
</ul>

<h2>🔥 Popularité</h2>
<ul>
  <li>Des additions rapides et de bons pourboires font grimper votre <b>popularité</b> : plus de clients viennent et une <b>file d'attente</b> se forme.</li>
  <li>Les clients fâchés, les départs sans payer et les longues attentes à l'entrée la font baisser, et moins de clients viennent.</li>
  <li>Si la file est pleine, les nouveaux venus passent leur chemin (ils ne comptent pas comme fâchés).</li>
</ul>

<h2>🔘 Boutons (jusqu'à 6 serveuses à la fois)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Bière ×8</b>Servie aux clients dont la chope est vide. Les chopes en trop restent sur la table pour le prochain qui a fini.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Pommes sautées ×3</b>Une poêle par table qui a de la place.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Saucisses ×3</b>Un plateau par table qui a de la place.</div>
  <div><span class="ic">🧑‍🍳</span><b>Addition</b>Encaisse en priorité. Une fois libre, débarrasse les assiettes vides, les assiettes intactes et les chopes vides. Revient après 4 tables. Reconnaissable à son <b>tablier bleu marine</b>.</div>
</div>

<p>💦 Les serveuses se fatiguent en parcourant la salle et récupèrent en se reposant au bar. Fatiguées, elles sont plus lentes : ne les envoyez pas sans arrêt (points en haut : vert = en forme, jaune/rouge = fatiguée).</p>

<h2>🍻 Vos clients</h2>
<ul>
  <li>Au début, ils boivent <b>beaucoup de bière</b>. À chaque chope, ils ralentissent — c'est le moment de servir à manger.</li>
  <li>Avec des plats sur la table, ils se servent et <b>boivent plus vite</b> (les tables se libèrent plus tôt). Les tables qui ont bien mangé le plat à la mode <b>laissent plus de pourboire</b>.</li>
  <li>Il y a des <b>périodes saucisses</b> et des <b>périodes pommes sautées</b>. 😋 veut dire qu'ils adorent, 🤔 que ce n'est pas le moment.</li>
  <li>Laissez quelqu'un trop longtemps sans chope devant lui et il part fâché. Gardez un œil sur les tables.</li>
  <li>😠 Trois raisons de partir fâché : <b>pas de bière</b> (environ 22 s les mains vides, environ 30 s pour la première) / <b>attente à l'entrée</b> (60 s sans table) / <b>addition oubliée</b> (départ sans payer 22 s après l'apparition de 💶). Le manque de nourriture ne fâche jamais personne.</li>
  <li>Quand toute la table en a assez, un 💶 apparaît. Envoyez <b>Addition</b> : ils paient, s'en vont et le groupe suivant s'installe. Plus vous êtes rapide, plus le pourboire est gros. Trop lent, et ils partent sans payer.</li>
</ul>

<h2>🧹 Débarrasser</h2>
<ul>
  <li>Les chopes vides s'accumulent sur la table.</li>
  <li><b>Un plat par table.</b> Impossible de servir un nouveau plat tant que l'assiette vide ou intacte n'a pas été débarrassée (repérez le 🧹).</li>
</ul>

<h2>💸 Pertes</h2>
<ul>
  <li>Tout ce qu'une serveuse rapporte au bar sans l'avoir servi compte comme <b>perte</b> et est déduit de votre chiffre d'affaires (2 € par bière, 4 € par assiette).</li>
  <li>Les assiettes débarrassées alors qu'il reste à manger sont aussi des pertes (4 € chacune) — servir un plat dont personne ne veut vous coûte cher.</li>
  <li>La bière qui reste sur une table <b>devient tiède après 20 s</b> : personne ne la boit (2 € de perte) et elle prend de la place jusqu'à ce qu'on débarrasse.</li>
</ul>

<div class="tip">💡 Astuces : ne jamais manquer de bière · repérer le plat qui a la cote · l'addition d'abord, le débarrassage en passant.</div>
`,
  // web-only:start
  howtoKeys: 'Touches : <b>1</b> bière / <b>2</b> pommes sautées / <b>3</b> saucisses / <b>4</b> addition / <b>P</b> pause',
  // web-only:end
};
