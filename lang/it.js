'use strict';
// it
(window.I18N_DICT = window.I18N_DICT || {}).it = {
  langName: 'Italiano',
  title: 'Oktoberfest',
  tagline: 'Mancano 3 minuti alla chiusura. Quanti clienti riesci a far arrivare al conto?',
  start: 'Apri il locale',
  howto: 'Come si gioca',
  backToGame: 'Torna al gioco',
  best: 'Record assoluto: {g} clienti / {s} €',
  todayBest: 'Record di oggi: {g} clienti / {s} €',
  dayLabel: 'Turno di oggi: {d}',
  sameDay: "Oggi arrivano per tutti gli stessi clienti nello stesso ordine. Domani arriva gente nuova.",
  hudTime: 'Tempo alla chiusura',
  hudGuests: 'Clienti che hanno pagato',
  hudSales: 'Incasso',
  hudQueue: "Gruppi in attesa all'ingresso",
  hudPop: 'Popolarità: servi bene e arriveranno più clienti',
  passBy: 'Pieno… sarà per un\'altra volta',
  hudStaff: 'Personale disponibile',
  unitGuests: '',
  queueLabel: 'Coda',
  unitGroups: '',
  pause: 'Pausa (P)',
  sound: 'Audio',
  language: 'Lingua',
  beer: 'Birra', potato: 'Patate alla tedesca', sausage: 'Würstel', check: 'Conto e sparecchia',
  no3d: 'Questo browser non supporta il 3D (WebGL).',
  hint: 'Manda una cameriera: la birra va a chi ha le mani vuote, il cibo ai tavoli con spazio, il pulsante persona incassa e sparecchia (max 6 alla volta).',
  opened: 'Aperto! 3 minuti alla chiusura',
  allOut: 'Tutto il personale è occupato!',
  paused: 'In pausa',
  tableNo: 'T{n}',
  enough: 'Basta così!',
  giveUp: '…lascia stare',
  angry: '😠 Me ne vado!',
  angryThirst: '🍺 E la mia birra?!',
  warm: '🍺 Diventata calda -2 €',
  angryQueue: '⏳ Troppa attesa!',
  whyThirst: 'Tavolo {n}: se ne sono andati arrabbiati – niente birra',
  whyQueue: "{n} clienti hanno rinunciato ad aspettare all'ingresso",
  whyDine: 'Tavolo {n}: nessuno ha portato il conto – fuga senza pagare',
  resWhy: "Motivi: niente birra {thirst} / attesa all'ingresso {queue} / nessun conto {dine}",
  full: '😠 Niente posto?!',
  beerBoost: 'La birra scorre!',
  checkPlease: 'Il conto, per favore!',
  tip: ' (mancia {n})',
  dineDash: '💶 Nessuno ha portato il conto! Scappati senza pagare -{n} €',
  closed: '🔔 Si chiude! Feierabend!',
  resGuests: 'Clienti che hanno pagato',
  resSales: 'Incasso',
  newBest: '🏆 Nuovo record!',
  resStats: 'Serviti {served} · Conti {paid} · Andati via arrabbiati {angry} · Fughe {dine} · Sprechi {waste} €',
  waste: 'Spreco -{n} €',
  resUnpaid: 'Non pagato alla chiusura: {n} €',
  // web-only:start
  storeGet: 'DISPONIBILE SU', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Schermata iniziale',
  resume: 'Riprendi',
  privacy: 'Privacy',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Impostazioni annunci',
  rescueTitle: '💶 Il tavolo {n} sta scappando senza pagare! ({b} €)',
  rescueWatch: '▶ Guarda un annuncio per fermarli',
  rescueNote: 'Torneranno a pagare (ancora {n} in questo turno)',
  rescueNext: 'Avanti ({s})',
  rescueLoading: 'Caricamento annuncio…',
  rescueFail: "Impossibile caricare l'annuncio",
  rescued: '💶 Presi! +{n} €',
  rescuedToast: 'Il tavolo {n} è tornato a pagare',
  resRescued: 'Fughe sventate: {n}',
  shareRescued: ' ({n} fughe sventate)',
  retry: 'Riapri',
  preparing: 'Preparazione…',
  share: 'Condividi',
  shareX: 'Posta',
  copied: 'Testo da condividere copiato',
  shareText: '🍺 Oktoberfest (turno {d}): {g} clienti hanno pagato, {s} € di incasso! 🥨 Tu quanti ne servi?',
  closedBig: 'Si chiude!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Obiettivo</h2>
<p>Gestisci una birreria tedesca. <b>Hai 3 minuti.</b> Alla chiusura conta <b>quanti clienti hanno pagato</b> e il tuo <b>incasso</b>.</p>
<p>📅 <b>Turno del giorno</b>: per tutta la giornata arrivano per tutti gli stessi clienti nello stesso ordine, e le fasi dei piatti cambiano negli stessi momenti. Conta l'abilità, non la fortuna. Il giorno dopo arriva gente nuova.</p>

<h2>🏠 Il locale</h2>
<ul>
  <li><b>6 tavoli grandi</b> da 4 posti.</li>
  <li>I clienti arrivano di continuo in gruppi da <b>2, 3 o 4</b>. Se non c'è un tavolo libero aspettano all'ingresso, e se aspettano troppo se ne vanno.</li>
  <li>I clienti <b>non ordinano mai</b>. Bevono e mangiano quello che porti.</li>
</ul>

<h2>🔥 Popolarità</h2>
<ul>
  <li>Conti rapidi e buone mance aumentano la <b>popolarità</b>: arrivano più clienti e si forma una <b>coda</b>.</li>
  <li>Clienti arrabbiati, fughe senza pagare e lunghe attese all'ingresso la fanno calare, e arrivano meno clienti.</li>
  <li>Se la coda è piena, i nuovi arrivati tirano dritto (non contano come arrabbiati).</li>
</ul>

<h2>🔘 Pulsanti (fino a 6 cameriere insieme)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Birra ×8</b>Consegnata a chi ha il boccale vuoto. Quelle in più restano sul tavolo e le prende chi finisce per primo.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Patate alla tedesca ×3</b>Una padella per ogni tavolo con spazio.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Würstel ×3</b>Un piatto per ogni tavolo con spazio.</div>
  <div><span class="ic">🧑‍🍳</span><b>Conto e sparecchia</b>Prima incassa. Quando è libera, porta via piatti vuoti, piatti intatti e boccali vuoti. Torna dopo 4 tavoli. Si riconosce dal <b>grembiule blu scuro</b>.</div>
</div>

<p>💦 Le cameriere si stancano girando per la sala e recuperano riposando al bancone. Se sono stanche vanno più piano, quindi non mandarle fuori senza sosta (pallini in alto: verde = in forma, giallo/rosso = stanca).</p>

<h2>🍻 I tuoi clienti</h2>
<ul>
  <li>All'inizio bevono <b>tanta birra</b>. Ogni boccale li rallenta: allora è il momento del cibo.</li>
  <li>Con il cibo in tavola si servono da soli e <b>bevono più in fretta</b> (i tavoli si liberano prima). I tavoli che mangiano molto del piatto del momento <b>lasciano più mancia</b>.</li>
  <li>Ci sono <b>fasi da würstel</b> e <b>fasi da patate</b>. 😋 vuol dire che gradiscono, 🤔 che non è il momento.</li>
  <li>Se lasci qualcuno troppo a lungo senza boccale, se ne va arrabbiato. Tieni d'occhio i tavoli.</li>
  <li>😠 Tre motivi per andarsene arrabbiati: <b>niente birra</b> (mani vuote per circa 22 s, circa 30 s la prima volta) / <b>attesa all'ingresso</b> (60 s senza tavolo) / <b>nessun conto</b> (fuga senza pagare 22 s dopo la comparsa di 💶). Il cibo che manca non li fa mai arrabbiare.</li>
  <li>Quando tutto il tavolo è sazio compare 💶. Manda <b>Conto e sparecchia</b>: pagano, se ne vanno e si siede il gruppo successivo. Più sei veloce, più alta la mancia. Se sei troppo lento, scappano senza pagare.</li>
</ul>

<h2>🧹 Sparecchiare</h2>
<ul>
  <li>I boccali vuoti si accumulano sul tavolo.</li>
  <li><b>Un piatto per tavolo.</b> Non si può servire altro cibo finché il piatto vuoto o intatto non viene portato via (cerca 🧹).</li>
</ul>

<h2>💸 Sprechi</h2>
<ul>
  <li>Tutto ciò che una cameriera riporta al bancone senza usarlo è uno <b>spreco</b> e viene tolto dall'incasso (2 € a birra, 4 € a piatto).</li>
  <li>Anche i piatti portati via con il cibo ancora sopra sono uno spreco (4 € l'uno): servire il piatto che nessuno vuole costa caro.</li>
  <li>La birra lasciata sul tavolo <b>diventa calda dopo 20 s</b>: nessuno la beve (2 € di spreco) e occupa spazio finché non viene portata via.</li>
</ul>

<div class="tip">💡 Consigli: non far mai mancare la birra · capisci quale piatto va di moda · prima i conti, sparecchia strada facendo.</div>
`,
  // web-only:start
  howtoKeys: 'Tasti: <b>1</b> birra / <b>2</b> patate alla tedesca / <b>3</b> würstel / <b>4</b> conto e sparecchia / <b>P</b> pausa',
  // web-only:end
};
