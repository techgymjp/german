'use strict';
// de
(window.I18N_DICT = window.I18N_DICT || {}).de = {
  langName: 'Deutsch',
  title: 'Oktoberfest',
  tagline: 'Noch 3 Minuten bis Feierabend. Wie viele Gäste bringst du zum Zahlen?',
  start: 'Lokal öffnen',
  howto: 'Spielanleitung',
  backToGame: 'Zurück zum Spiel',
  best: 'Bester Rekord: {g} Gäste / {s} €',
  todayBest: 'Heute bester: {g} Gäste / {s} €',
  dayLabel: 'Heutige Schicht: {d}',
  sameDay: 'Heute kommen für alle dieselben Gäste in derselben Reihenfolge. Morgen kommt neue Kundschaft.',
  hudTime: 'Zeit bis Feierabend',
  hudGuests: 'Gäste, die bezahlt haben',
  hudSales: 'Umsatz',
  hudQueue: 'Wartende Gruppen am Eingang',
  hudPop: 'Beliebtheit: Gute Bedienung lockt mehr Gäste an',
  passBy: 'Voll… ein andermal',
  hudStaff: 'Freie Bedienungen',
  unitGuests: '',
  queueLabel: 'Warten',
  unitGroups: '',
  pause: 'Pause (P)',
  sound: 'Ton',
  language: 'Sprache',
  beer: 'Bier', potato: 'Bratkartoffeln', sausage: 'Würstl', check: 'Kassieren & Abräumen',
  no3d: 'Dieser Browser unterstützt kein 3D (WebGL).',
  hint: 'Schick eine Bedienung los: Bier an leere Hände, Essen auf freie Tische, der Personen-Knopf kassiert und räumt ab (max. 6 gleichzeitig).',
  opened: 'Geöffnet! Noch 3 Minuten',
  allOut: 'Alle Bedienungen sind unterwegs!',
  paused: 'Pause',
  tableNo: 'Tisch {n}',
  enough: 'Ich bin satt!',
  giveUp: '…egal',
  angry: '😠 Ich geh!',
  angryThirst: '🍺 Wo bleibt mein Bier?!',
  warm: '🍺 Warm geworden -2 €',
  angryQueue: '⏳ Zu lange gewartet!',
  whyThirst: 'Tisch {n}: verärgert gegangen – kein Bier kam',
  whyQueue: '{n} Gäste haben am Eingang aufgegeben',
  whyDine: 'Tisch {n}: Keiner hat kassiert – Zechprellerei',
  resWhy: 'Grund für Ärger: kein Bier {thirst} / zu lange am Eingang {queue} / keiner kassiert {dine}',
  full: '😠 Alles voll?!',
  beerBoost: 'Das Bier läuft!',
  checkPlease: 'Zahlen, bitte!',
  tip: ' (Trinkgeld {n})',
  dineDash: '💶 Keiner kassiert! Zechprellerei -{n} €',
  closed: '🔔 Feierabend!',
  resGuests: 'Gäste, die bezahlt haben',
  resSales: 'Umsatz',
  newBest: '🏆 Neuer Rekord!',
  resStats: 'Serviert {served} · Rechnungen {paid} · Verärgert gegangen {angry} · Zechpreller {dine} · Verlust {waste} €',
  waste: 'Verlust -{n} €',
  resUnpaid: 'Offen bei Feierabend: {n} €',
  // web-only:start
  storeGet: 'JETZT BEI', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Zum Titel',
  resume: 'Weiter',
  privacy: 'Datenschutz',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Werbeeinstellungen',
  rescueTitle: '💶 Tisch {n} haut ohne Zahlen ab! ({b} €)',
  rescueWatch: '▶ Werbung ansehen und aufhalten',
  rescueNote: 'Dann kommen sie zurück und zahlen (noch {n}× in dieser Schicht)',
  rescueNext: 'Weiter ({s})',
  rescueLoading: 'Werbung wird geladen…',
  rescueFail: 'Werbung konnte nicht geladen werden',
  rescued: '💶 Erwischt! +{n} €',
  rescuedToast: 'Tisch {n} kam zurück und hat bezahlt',
  resRescued: 'Zechprellerei {n}× verhindert',
  shareRescued: ' ({n}× Zechpreller gestoppt)',
  retry: 'Nochmal öffnen',
  preparing: 'Wird vorbereitet…',
  share: 'Teilen',
  shareX: 'Posten',
  copied: 'Text zum Teilen kopiert',
  shareText: '🍺 Oktoberfest (Schicht {d}): {g} Gäste haben bezahlt, {s} € Umsatz! 🥨 Wie viele schaffst du?',
  closedBig: 'Feierabend!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Ziel</h2>
<p>Du führst eine bayerische Bierstube. <b>Du hast 3 Minuten.</b> Bei Feierabend zählen <b>wie viele Gäste bezahlt haben</b> und dein <b>Umsatz</b>.</p>
<p>📅 <b>Tagesschicht</b>: Den ganzen Tag kommen für alle dieselben Gäste in derselben Reihenfolge, und die Essens-Phasen wechseln im selben Moment. Können statt Glück. Am nächsten Tag kommt neue Kundschaft.</p>

<h2>🏠 Das Lokal</h2>
<ul>
  <li><b>6 große Tische</b> mit je 4 Plätzen.</li>
  <li>Die Gäste kommen laufend in Gruppen zu <b>2, 3 oder 4</b>. Ist kein Tisch frei, warten sie am Eingang – und gehen, wenn es zu lange dauert.</li>
  <li>Die Gäste <b>bestellen nicht</b>. Sie trinken und essen, was kommt.</li>
</ul>

<h2>🔥 Beliebtheit</h2>
<ul>
  <li>Schnell kassieren und Trinkgeld bekommen steigert die <b>Beliebtheit</b>: Es kommen mehr Gäste und eine <b>Schlange</b> bildet sich.</li>
  <li>Verärgerte Gäste, Zechprellerei und zu langes Warten am Eingang senken sie – dann kommen weniger Gäste.</li>
  <li>Ist die Schlange voll, gehen Neuankömmlinge einfach weiter (das zählt nicht als verärgert).</li>
</ul>

<h2>🔘 Knöpfe (max. 6 Bedienungen gleichzeitig)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Bier ×8</b>Geht an Gäste mit leerem Krug. Übrige Maß bleiben auf dem Tisch – wer fertig ist, nimmt sich eine.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Bratkartoffeln ×3</b>Eine Pfanne pro Tisch mit freiem Platz.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Würstl ×3</b>Ein Brett pro Tisch mit freiem Platz.</div>
  <div><span class="ic">🧑‍🍳</span><b>Kassieren &amp; Abräumen</b>Kassieren hat Vorrang. Sonst werden leere Teller, unberührte Teller und leere Krüge abgeräumt. Kommt nach 4 Tischen zurück. Erkennbar an der <b>dunkelblauen Schürze</b>.</div>
</div>

<p>💦 Bedienungen werden beim Laufen müde und erholen sich an der Theke. Müde Bedienungen sind langsamer – also nicht pausenlos losschicken (Punkte oben: grün = frisch, gelb/rot = müde).</p>

<h2>🍻 Die Gäste</h2>
<ul>
  <li>Am Anfang wird <b>ordentlich Bier</b> getrunken. Mit jeder Maß wird es langsamer – dann ist Zeit fürs Essen.</li>
  <li>Steht Essen auf dem Tisch, greifen sie zu und <b>das Bier läuft schneller</b> (Tische werden schneller frei). Wer viel vom gefragten Gericht isst, <b>gibt mehr Trinkgeld</b>.</li>
  <li>Es gibt <b>Würstl-Phasen</b> und <b>Bratkartoffel-Phasen</b>. 😋 heißt: schmeckt! 🤔 heißt: gerade nicht so gefragt.</li>
  <li>Wer zu lange ohne Maß dasitzt, geht verärgert. Behalte die Tische im Blick.</li>
  <li>😠 Verärgert gehen Gäste aus drei Gründen: <b>kein Bier</b> (ca. 22 s ohne Maß, beim ersten ca. 30 s) / <b>zu lange am Eingang</b> (60 s ohne Tisch) / <b>keiner kassiert</b> (Zechprellerei 22 s nach 💶). Fehlendes Essen ärgert nie.</li>
  <li>Hat der ganze Tisch genug, erscheint 💶. Schick <b>Kassieren &amp; Abräumen</b>: Sie zahlen, gehen, und die nächste Gruppe setzt sich. Je schneller, desto mehr Trinkgeld. Zu langsam – Zechprellerei!</li>
</ul>

<h2>🧹 Abräumen</h2>
<ul>
  <li>Leere Krüge sammeln sich auf dem Tisch.</li>
  <li><b>Ein Gericht pro Tisch.</b> Neues Essen kommt erst, wenn der leere oder unberührte Teller abgeräumt ist (🧹).</li>
</ul>

<h2>💸 Verlust</h2>
<ul>
  <li>Was eine Bedienung ungenutzt zur Theke zurückbringt, ist <b>Verlust</b> und wird vom Umsatz abgezogen (2 € pro Bier, 4 € pro Teller).</li>
  <li>Auch Teller, die mit Resten abgeräumt werden, sind Verlust (4 € pro Teller) – das falsche Essen kostet Geld.</li>
  <li>Bier, das auf dem Tisch stehen bleibt, <b>wird nach 20 s warm</b>: Keiner trinkt es mehr (2 € Verlust), und es blockiert Platz bis zum Abräumen.</li>
</ul>

<div class="tip">💡 Tipps: Nie das Bier ausgehen lassen · erkennen, was gerade gefragt ist · Kassieren zuerst, Abräumen nebenbei.</div>
`,
  // web-only:start
  howtoKeys: 'Tasten: <b>1</b> Bier / <b>2</b> Bratkartoffeln / <b>3</b> Würstl / <b>4</b> Kassieren &amp; Abräumen / <b>P</b> Pause',
  // web-only:end
};
