'use strict';
// id
(window.I18N_DICT = window.I18N_DICT || {}).id = {
  langName: 'Bahasa Indonesia',
  title: 'Oktoberfest',
  tagline: '3 menit lagi tutup. Berapa banyak tamu yang bisa kamu antar sampai bayar?',
  start: 'Buka kedai',
  howto: 'Cara bermain',
  backToGame: 'Kembali ke game',
  best: 'Rekor terbaik: {g} tamu / €{s}',
  todayBest: 'Terbaik hari ini: {g} tamu / €{s}',
  dayLabel: 'Shift hari ini: {d}',
  sameDay: 'Hari ini semua pemain mendapat tamu yang sama dengan urutan yang sama. Besok datang tamu baru.',
  hudTime: 'Sisa waktu sampai tutup',
  hudGuests: 'Tamu yang sudah bayar',
  hudSales: 'Penjualan',
  hudQueue: 'Rombongan yang menunggu di pintu',
  hudPop: 'Popularitas: layani dengan baik, tamu makin banyak',
  passBy: 'Penuh… lain kali saja',
  hudStaff: 'Staf yang siap',
  unitGuests: '',
  queueLabel: 'Antre',
  unitGroups: '',
  pause: 'Jeda (P)',
  sound: 'Suara',
  language: 'Bahasa',
  beer: 'Bir', potato: 'Kentang Jerman', sausage: 'Sosis', check: 'Tagih & beres',
  no3d: 'Browser ini tidak mendukung 3D (WebGL).',
  hint: 'Kirim pelayan: bir untuk yang tangannya kosong, makanan ke meja yang masih muat, tombol orang menagih dan membereskan piring (maks. 6 sekaligus).',
  opened: 'Buka! 3 menit sampai tutup',
  allOut: 'Semua pelayan sedang sibuk!',
  paused: 'Dijeda',
  tableNo: 'M{n}',
  enough: 'Sudah cukup!',
  giveUp: '…ya sudahlah',
  angry: '😠 Aku pergi!',
  angryThirst: '🍺 Mana birku?!',
  warm: '🍺 Jadi hangat -€2',
  angryQueue: '⏳ Kelamaan nunggu!',
  whyThirst: 'Meja {n}: pergi dengan kesal – bir tak kunjung datang',
  whyQueue: '{n} tamu menyerah menunggu di pintu',
  whyDine: 'Meja {n}: tak ada yang menagih – kabur tanpa bayar',
  resWhy: 'Alasan kesal: tak ada bir {thirst} / menunggu di pintu {queue} / tak ditagih {dine}',
  full: '😠 Nggak ada kursi?!',
  beerBoost: 'Birnya lancar!',
  checkPlease: 'Minta bonnya!',
  tip: ' (tip {n})',
  dineDash: '💶 Tak ada yang menagih! Kabur tanpa bayar -€{n}',
  closed: '🔔 Waktunya tutup! Feierabend!',
  resGuests: 'Tamu yang sudah bayar',
  resSales: 'Penjualan',
  newBest: '🏆 Rekor baru!',
  resStats: 'Disajikan {served} · Tagihan {paid} · Pergi kesal {angry} · Kabur {dine} · Terbuang €{waste}',
  waste: 'Terbuang -€{n}',
  resUnpaid: 'Belum dibayar saat tutup: €{n}',
  // web-only:start
  storeGet: 'TERSEDIA DI', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Layar judul',
  resume: 'Lanjutkan',
  privacy: 'Kebijakan Privasi',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Pengaturan iklan',
  rescueTitle: '💶 Meja {n} kabur tanpa bayar! (€{b})',
  rescueWatch: '▶ Tonton iklan untuk menahan mereka',
  rescueNote: 'Mereka akan kembali dan bayar (sisa {n} kali di shift ini)',
  rescueNext: 'Lanjut ({s})',
  rescueLoading: 'Memuat iklan…',
  rescueFail: 'Iklan gagal dimuat',
  rescued: '💶 Tertangkap! +€{n}',
  rescuedToast: 'Meja {n} kembali dan membayar',
  resRescued: 'Berhasil mencegah kabur {n} kali',
  shareRescued: ' ({n} kali mencegah kabur)',
  retry: 'Buka lagi',
  preparing: 'Menyiapkan…',
  share: 'Bagikan',
  shareX: 'Posting',
  copied: 'Teks untuk dibagikan sudah disalin',
  shareText: '🍺 Oktoberfest (shift {d}): {g} tamu sudah bayar, penjualan €{s}! 🥨 Kamu bisa layani berapa?',
  closedBig: 'Waktunya tutup!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Tujuan</h2>
<p>Kamu mengelola kedai bir Jerman. <b>Waktumu 3 menit.</b> Saat tutup, yang dihitung adalah <b>jumlah tamu yang sudah bayar</b> dan <b>penjualan</b>-mu.</p>
<p>📅 <b>Shift harian</b>: sepanjang hari, semua pemain mendapat tamu yang sama dengan urutan yang sama, dan fase makanan berganti di saat yang sama. Yang menentukan adalah keahlian, bukan keberuntungan. Keesokan harinya datang tamu baru.</p>

<h2>🏠 Kedai</h2>
<ul>
  <li><b>6 meja besar</b>, masing-masing 4 kursi.</li>
  <li>Tamu terus berdatangan dalam rombongan <b>2, 3, atau 4</b> orang. Kalau tidak ada meja kosong, mereka menunggu di pintu — dan pergi kalau terlalu lama.</li>
  <li>Tamu <b>tidak pernah memesan</b>. Mereka minum dan makan apa pun yang kamu bawa.</li>
</ul>

<h2>🔥 Popularitas</h2>
<ul>
  <li>Tagihan cepat dan tip besar menaikkan <b>popularitas</b>: tamu makin banyak dan terbentuk <b>antrean</b>.</li>
  <li>Tamu yang kesal, kabur tanpa bayar, dan menunggu lama di pintu menurunkannya, sehingga tamu jadi berkurang.</li>
  <li>Kalau antrean penuh, tamu baru langsung lewat saja (tidak dihitung kesal).</li>
</ul>

<h2>🔘 Tombol (maks. 6 pelayan sekaligus)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Bir ×8</b>Diberikan ke tamu yang gelasnya kosong. Sisanya ditaruh di meja dan diambil oleh yang selesai minum berikutnya.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Kentang Jerman ×3</b>Satu wajan untuk tiap meja yang masih muat.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Sosis ×3</b>Satu piring untuk tiap meja yang masih muat.</div>
  <div><span class="ic">🧑‍🍳</span><b>Tagih &amp; beres</b>Menagih dulu. Kalau senggang, membereskan piring kosong, piring yang tak disentuh, dan gelas kosong. Kembali setelah 4 meja. Cari yang memakai <b>celemek biru tua</b>.</div>
</div>

<p>💦 Pelayan jadi lelah saat berkeliling dan pulih saat istirahat di bar. Pelayan yang lelah bergerak lebih lambat, jadi jangan dikirim terus-menerus (titik di atas: hijau = segar, kuning/merah = lelah).</p>

<h2>🍻 Para tamu</h2>
<ul>
  <li>Awalnya mereka minum <b>banyak bir</b>. Tiap gelas membuat mereka melambat — saatnya makanan.</li>
  <li>Kalau ada makanan di meja, mereka langsung mengambilnya dan <b>minum lebih cepat</b> (meja lebih cepat kosong). Meja yang banyak makan hidangan favorit <b>memberi tip lebih besar</b>.</li>
  <li>Ada <b>fase sosis</b> dan <b>fase kentang Jerman</b>. 😋 artinya mereka suka, 🤔 artinya sedang tidak diminati.</li>
  <li>Kalau ada yang dibiarkan terlalu lama tanpa gelas, dia akan pergi dengan kesal. Awasi terus mejanya.</li>
  <li>😠 Tiga alasan tamu pergi dengan kesal: <b>tak ada bir</b> (tangan kosong sekitar 22 dtk, sekitar 30 dtk untuk gelas pertama) / <b>menunggu di pintu</b> (60 dtk tanpa meja) / <b>tak ditagih</b> (kabur tanpa bayar 22 dtk setelah 💶 muncul). Kurang makanan tidak pernah membuat mereka kesal.</li>
  <li>Kalau seluruh meja sudah cukup, muncul 💶. Kirim <b>Tagih &amp; beres</b>: mereka bayar, pergi, lalu rombongan berikutnya duduk. Makin cepat, makin besar tipnya. Terlalu lambat, mereka kabur tanpa bayar.</li>
</ul>

<h2>🧹 Membereskan</h2>
<ul>
  <li>Gelas kosong menumpuk di meja.</li>
  <li><b>Satu hidangan per meja.</b> Makanan baru tak bisa ditaruh sebelum piring kosong atau yang tak disentuh dibereskan (cari 🧹).</li>
</ul>

<h2>💸 Terbuang</h2>
<ul>
  <li>Apa pun yang dibawa kembali pelayan ke bar tanpa terpakai dihitung <b>terbuang</b> dan dipotong dari penjualan (€2 per bir, €4 per piring).</li>
  <li>Piring yang dibereskan saat makanannya masih ada juga terbuang (€4 per piring) — menyajikan makanan yang tak diminati itu merugikan.</li>
  <li>Bir yang dibiarkan di meja <b>jadi hangat setelah 20 dtk</b>: tak ada yang mau minum (terbuang €2) dan memakan tempat sampai dibereskan.</li>
</ul>

<div class="tip">💡 Tips: jangan sampai kehabisan bir · baca makanan yang sedang diminati · tagihan dulu, beres-beres sambil jalan.</div>
`,
  // web-only:start
  howtoKeys: 'Tombol: <b>1</b> bir / <b>2</b> kentang Jerman / <b>3</b> sosis / <b>4</b> tagih &amp; beres / <b>P</b> jeda',
  // web-only:end
};
