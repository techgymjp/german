'use strict';
// en
(window.I18N_DICT = window.I18N_DICT || {}).en = {
  langName: 'English',
  title: 'Oktoberfest',
  tagline: '3 minutes until closing. How many guests can you get to the bill?',
  start: 'Open the pub',
  howto: 'How to play',
  backToGame: 'Back to the game',
  best: 'All-time best: {g} guests / €{s}',
  todayBest: "Today's best: {g} guests / €{s}",
  dayLabel: "Today's shift: {d}",
  sameDay: 'Everyone gets the same guests in the same order today. A new crowd comes tomorrow.',
  hudTime: 'Time until closing',
  hudGuests: 'Guests who paid',
  hudSales: 'Sales',
  hudQueue: 'Groups waiting at the door',
  hudPop: 'Popularity: serve well and more guests come',
  passBy: 'Full… maybe later',
  hudStaff: 'Staff available',
  unitGuests: '',
  queueLabel: 'Queue',
  unitGroups: '',
  pause: 'Pause (P)',
  sound: 'Sound',
  language: 'Language',
  beer: 'Beer', potato: 'German potatoes', sausage: 'Sausages', check: 'Bill & clear',
  no3d: 'This browser does not support 3D (WebGL).',
  hint: 'Send a server: beer goes to empty hands, food to tables with room, the person button takes bills and clears dishes (max 6 at once).',
  opened: 'Open! 3 minutes until closing',
  allOut: 'All servers are busy!',
  paused: 'Paused',
  tableNo: 'T{n}',
  enough: "I'm done!",
  giveUp: '…never mind',
  angry: "😠 I'm leaving!",
  angryThirst: "🍺 Where's my beer?!",
  warm: '🍺 Gone warm -€2',
  angryQueue: '⏳ Waited too long!',
  whyThirst: 'Table {n}: left angry – no beer came',
  whyQueue: '{n} guests gave up waiting at the door',
  whyDine: 'Table {n}: nobody took the bill – dine & dash',
  resWhy: 'Why angry: no beer {thirst} / waited at the door {queue} / no one took the bill {dine}',
  full: '😠 No seats?!',
  beerBoost: 'More beer!',
  checkPlease: 'Bill, please!',
  tip: ' (tip {n})',
  dineDash: '💶 No one took the bill! Dine & dash -€{n}',
  closed: '🔔 Closing time! Feierabend!',
  resGuests: 'Guests who paid',
  resSales: 'Sales',
  newBest: '🏆 New best!',
  resStats: 'Served {served} · Bills {paid} · Left angry {angry} · Dine & dash {dine} · Waste €{waste}',
  waste: 'Waste -€{n}',
  resUnpaid: 'Unpaid at closing: €{n}',
  // web-only:start
  storeGet: 'GET IT ON', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Title screen',
  resume: 'Resume',
  privacy: 'Privacy Policy',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Ad settings',
  rescueTitle: '💶 Table {n} is running off without paying! (€{b})',
  rescueWatch: '▶ Watch an ad to stop them',
  rescueNote: 'They will come back and pay ({n} left this shift)',
  rescueNext: 'Next ({s})',
  rescueLoading: 'Loading ad…',
  rescueFail: 'Could not load an ad',
  rescued: '💶 Caught them! +€{n}',
  rescuedToast: 'Table {n} came back and paid',
  resRescued: 'Dine & dash stopped {n} times',
  shareRescued: ' ({n} dine & dash stopped)',
  retry: 'Open again',
  preparing: 'Getting ready…',
  share: 'Share',
  shareX: 'Post',
  copied: 'Share text copied',
  shareText: "🍺 Oktoberfest ({d} shift): {g} guests paid, €{s} in sales! 🥨 How many can you serve?",
  closedBig: 'Closing time!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Goal</h2>
<p>You run a German beer pub. <b>You have 3 minutes.</b> At closing time you compete on <b>how many guests paid</b> and your <b>sales</b>.</p>
<p>📅 <b>Daily shift</b>: all day long, everyone gets the same guests in the same order, and the food phases switch at the same moments. It's skill, not luck. A new crowd arrives the next day.</p>

<h2>🏠 The pub</h2>
<ul>
  <li><b>6 big tables</b> with 4 seats each.</li>
  <li>Guests keep arriving in groups of <b>2, 3 or 4</b>. If there is no free table they wait at the door — and leave if they wait too long.</li>
  <li>Guests <b>never order</b>. They drink and eat whatever you bring.</li>
</ul>

<h2>🔥 Popularity</h2>
<ul>
  <li>Quick bills and good tips raise your <b>popularity</b>: more guests come and a <b>queue</b> forms.</li>
  <li>Angry guests, dine &amp; dash and long waits at the door lower it, and fewer guests come.</li>
  <li>If the queue is full, new arrivals simply walk on (they don't count as angry).</li>
</ul>

<h2>🔘 Buttons (up to 6 servers at once)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Beer ×8</b>Handed to guests with an empty mug. Extras are left on the table and taken by whoever finishes next.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>German potatoes ×3</b>One pan per table that has room.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Sausages ×3</b>One platter per table that has room.</div>
  <div><span class="ic">🧑‍🍳</span><b>Bill &amp; clear</b>Takes payment first. When free, clears empty plates, untouched plates and empty mugs. Returns after 4 tables. Look for the <b>navy apron</b>.</div>
</div>

<p>💦 Servers get tired as they walk the floor and recover while resting at the bar. Tired servers are slower, so don't send them out non-stop (header dots: green = fresh, yellow/red = tired).</p>

<h2>🍻 Your guests</h2>
<ul>
  <li>They start by drinking <b>lots of beer</b>. Each mug slows them down — then it's time for food.</li>
  <li>With food on the table they help themselves and <b>drink faster</b> (tables turn over sooner). Tables that ate plenty of the popular dish <b>tip more</b>.</li>
  <li>There are <b>sausage phases</b> and <b>German-potato phases</b>. 😋 means they love it, 🤔 means it's not the moment.</li>
  <li>Leave someone without a mug in front of them too long and they leave angry. Keep an eye on the tables.</li>
  <li>😠 Three ways guests leave angry: <b>no beer</b> (empty-handed for about 22 s, about 30 s for the first one) / <b>waited at the door</b> (no table for 60 s) / <b>no one took the bill</b> (dine &amp; dash 22 s after 💶 appears). Missing food never makes them angry.</li>
  <li>When the whole table has had enough, a 💶 appears. Send <b>Bill &amp; clear</b>: they pay, leave, and the next group sits down. The faster, the bigger the tip. Too slow and they dine &amp; dash.</li>
</ul>

<h2>🧹 Clearing</h2>
<ul>
  <li>Empty mugs pile up on the table.</li>
  <li><b>One dish per table.</b> New food can't go on a table until its empty or untouched plate is cleared (look for 🧹).</li>
</ul>

<h2>💸 Waste</h2>
<ul>
  <li>Anything a server brings back to the bar unused counts as <b>waste</b> and is taken off your sales (€2 per beer, €4 per plate).</li>
  <li>Plates cleared while food is still on them are waste too (€4 each) — serving the food nobody wants costs you.</li>
  <li>Beer left standing on a table <b>goes warm after 20 s</b>: nobody drinks it (€2 waste) and it takes up space until cleared.</li>
</ul>

<div class="tip">💡 Tips: never run out of beer · read which food is in demand · bills first, clearing on the way.</div>
`,
  // web-only:start
  howtoKeys: 'Keys: <b>1</b> beer / <b>2</b> German potatoes / <b>3</b> sausages / <b>4</b> bill &amp; clear / <b>P</b> pause',
  // web-only:end
};
