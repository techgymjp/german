'use strict';
// tr
(window.I18N_DICT = window.I18N_DICT || {}).tr = {
  langName: 'Türkçe',
  title: 'Oktoberfest',
  tagline: 'Kapanışa 3 dakika var. Kaç misafirin hesabını alabilirsin?',
  start: 'Mekânı aç',
  howto: 'Nasıl oynanır',
  backToGame: 'Oyuna dön',
  best: 'En iyi rekor: {g} misafir / €{s}',
  todayBest: 'Bugünün en iyisi: {g} misafir / €{s}',
  dayLabel: 'Bugünün vardiyası: {d}',
  sameDay: 'Bugün herkese aynı misafirler aynı sırayla gelir. Yarın yeni bir kalabalık gelir.',
  hudTime: 'Kapanışa kalan süre',
  hudGuests: 'Ödeme yapan misafir',
  hudSales: 'Ciro',
  hudQueue: 'Kapıda bekleyen gruplar',
  hudPop: 'Popülerlik: iyi servis yaparsan daha çok misafir gelir',
  passBy: 'Dolu… sonra geliriz',
  hudStaff: 'Boştaki personel',
  unitGuests: '',
  queueLabel: 'Sıra',
  unitGroups: '',
  pause: 'Duraklat (P)',
  sound: 'Ses',
  language: 'Dil',
  beer: 'Bira', potato: 'Alman patatesi', sausage: 'Sosis', check: 'Hesap & toplama',
  no3d: 'Bu tarayıcı 3D (WebGL) desteklemiyor.',
  hint: 'Garson gönder: bira eli boş olanlara, yemek yeri olan masalara gider; kişi düğmesi hesabı alır ve masayı toplar (aynı anda en fazla 6).',
  opened: 'Açıldı! Kapanışa 3 dakika',
  allOut: 'Bütün garsonlar meşgul!',
  paused: 'Duraklatıldı',
  tableNo: 'M{n}',
  enough: 'Doydum!',
  giveUp: '…boş ver',
  angry: '😠 Ben gidiyorum!',
  angryThirst: '🍺 Biram nerede?!',
  warm: '🍺 Isındı -€2',
  angryQueue: '⏳ Çok bekledik!',
  whyThirst: 'Masa {n}: bira gelmedi, kızıp gittiler',
  whyQueue: '{n} misafir kapıda beklemekten vazgeçti',
  whyDine: 'Masa {n}: hesabı alan olmadı, ödemeden kaçtılar',
  resWhy: 'Kızgınlık nedeni: bira yok {thirst} / kapıda bekleme {queue} / hesabı alan yok {dine}',
  full: '😠 Yer yok mu?!',
  beerBoost: 'Bira akıyor!',
  checkPlease: 'Hesap lütfen!',
  tip: ' (bahşiş {n})',
  dineDash: '💶 Hesabı alan yok! Ödemeden kaçtılar -€{n}',
  closed: '🔔 Kapanış! Feierabend!',
  resGuests: 'Ödeme yapan misafir',
  resSales: 'Ciro',
  newBest: '🏆 Yeni rekor!',
  resStats: 'Servis {served} · Hesap {paid} · Kızıp giden {angry} · Ödemeden kaçan {dine} · Fire €{waste}',
  waste: 'Fire -€{n}',
  resUnpaid: 'Kapanışta ödenmemiş: €{n}',
  // web-only:start
  storeGet: 'HEMEN İNDİRİN', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Ana ekran',
  resume: 'Devam et',
  privacy: 'Gizlilik Politikası',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Reklam ayarları',
  rescueTitle: '💶 Masa {n} ödemeden kaçıyor! (€{b})',
  rescueWatch: '▶ Reklam izle ve durdur',
  rescueNote: 'Geri dönüp ödeyecekler (bu vardiyada {n} hak kaldı)',
  rescueNext: 'Sonraki ({s})',
  rescueLoading: 'Reklam yükleniyor…',
  rescueFail: 'Reklam yüklenemedi',
  rescued: '💶 Yakalandılar! +€{n}',
  rescuedToast: 'Masa {n} geri döndü ve ödedi',
  resRescued: 'Ödemeden kaçma {n} kez önlendi',
  shareRescued: ' ({n} kaçak durduruldu)',
  retry: 'Tekrar aç',
  preparing: 'Hazırlanıyor…',
  share: 'Paylaş',
  shareX: 'Gönder',
  copied: 'Paylaşım metni kopyalandı',
  shareText: '🍺 Oktoberfest ({d} vardiyası): {g} misafir ödedi, €{s} ciro! 🥨 Sen kaç kişiye servis yapabilirsin?',
  closedBig: 'Kapanış!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Amaç</h2>
<p>Bir Alman birahanesi işletiyorsun. <b>3 dakikan var.</b> Kapanışta <b>kaç misafirin ödeme yaptığı</b> ve <b>ciron</b> yarışır.</p>
<p>📅 <b>Günlük vardiya</b>: gün boyunca herkese aynı misafirler aynı sırayla gelir ve yemek dönemleri aynı anda değişir. Şans değil, beceri işi. Ertesi gün yeni bir kalabalık gelir.</p>

<h2>🏠 Mekân</h2>
<ul>
  <li>Her biri 4 kişilik <b>6 büyük masa</b>.</li>
  <li>Misafirler <b>2, 3 veya 4</b> kişilik gruplar hâlinde gelmeye devam eder. Boş masa yoksa kapıda beklerler — çok beklerlerse giderler.</li>
  <li>Misafirler <b>sipariş vermez</b>. Ne getirirsen onu içer ve yerler.</li>
</ul>

<h2>🔥 Popülerlik</h2>
<ul>
  <li>Hızlı hesap ve iyi bahşiş <b>popülerliği</b> artırır: daha çok misafir gelir ve <b>sıra</b> oluşur.</li>
  <li>Kızgın misafirler, ödemeden kaçanlar ve kapıda uzun beklemeler onu düşürür; daha az misafir gelir.</li>
  <li>Sıra doluysa yeni gelenler yoluna devam eder (bu kızgınlık sayılmaz).</li>
</ul>

<h2>🔘 Düğmeler (aynı anda en fazla 6 garson)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Bira ×8</b>Bardağı boş olan misafirlere verilir. Artanlar masada kalır, ilk bitiren alır.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Alman patatesi ×3</b>Yeri olan her masaya bir tava.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Sosis ×3</b>Yeri olan her masaya bir tabak.</div>
  <div><span class="ic">🧑‍🍳</span><b>Hesap &amp; toplama</b>Önce hesabı alır. Boşta kalınca boş ve dokunulmamış tabakları, boş bardakları toplar. 4 masadan sonra döner. <b>Lacivert önlüğünden</b> tanırsın.</div>
</div>

<p>💦 Garsonlar salonda dolaştıkça yorulur, barda dinlenince toparlanır. Yorgun garsonlar yavaşlar, o yüzden onları durmadan gönderme (üstteki noktalar: yeşil = dinç, sarı/kırmızı = yorgun).</p>

<h2>🍻 Misafirlerin</h2>
<ul>
  <li>Başta <b>bol bol bira</b> içerler. Her bardakta yavaşlarlar — o zaman yemek vakti.</li>
  <li>Masada yemek varken kendileri alır ve <b>daha hızlı içerler</b> (masalar daha çabuk boşalır). Revaçtaki yemekten bolca yiyen masalar <b>daha çok bahşiş verir</b>.</li>
  <li><b>Sosis dönemleri</b> ve <b>Alman patatesi dönemleri</b> vardır. 😋 bayıldıklarını, 🤔 şu an istemediklerini gösterir.</li>
  <li>Birini önünde bardak olmadan çok bekletirsen kızıp gider. Masalara göz kulak ol.</li>
  <li>😠 Misafirler üç nedenle kızıp gider: <b>bira yok</b> (yaklaşık 22 sn eli boş, ilkinde yaklaşık 30 sn) / <b>kapıda bekleme</b> (60 sn masa yok) / <b>hesabı alan yok</b> (💶 çıktıktan 22 sn sonra ödemeden kaçarlar). Yemek eksikliği asla kızdırmaz.</li>
  <li>Bütün masa doyunca 💶 çıkar. <b>Hesap &amp; toplama</b> gönder: öderler, çıkarlar ve sıradaki grup oturur. Ne kadar hızlı, o kadar çok bahşiş. Çok geç kalırsan ödemeden kaçarlar.</li>
</ul>

<h2>🧹 Toplama</h2>
<ul>
  <li>Boş bardaklar masada birikir.</li>
  <li><b>Masa başına tek yemek.</b> Boş ya da dokunulmamış tabak toplanmadan masaya yeni yemek konamaz (🧹 işaretine bak).</li>
</ul>

<h2>💸 Fire</h2>
<ul>
  <li>Garsonun bara kullanılmadan geri getirdiği her şey <b>fire</b> sayılır ve cirodan düşülür (bira başına €2, tabak başına €4).</li>
  <li>İçinde yemek varken toplanan tabaklar da firedir (tanesi €4) — kimsenin istemediği yemeği getirmek sana pahalıya patlar.</li>
  <li>Masada bekleyen bira <b>20 sn sonra ısınır</b>: kimse içmez (€2 fire) ve toplanana kadar yer kaplar.</li>
</ul>

<div class="tip">💡 İpuçları: biranın bitmesine izin verme · hangi yemeğin revaçta olduğunu oku · önce hesap, toplama yol üstünde.</div>
`,
  // web-only:start
  howtoKeys: 'Tuşlar: <b>1</b> bira / <b>2</b> Alman patatesi / <b>3</b> sosis / <b>4</b> hesap &amp; toplama / <b>P</b> duraklat',
  // web-only:end
};
