'use strict';
// zh-TW
(window.I18N_DICT = window.I18N_DICT || {})['zh-TW'] = {
  langName: '繁體中文',
  title: '啤酒節',
  tagline: '距離打烊還有3分鐘。你能讓多少客人順利結帳？',
  start: '開店營業',
  howto: '玩法說明',
  backToGame: '回到遊戲',
  best: '歷史最佳：{g}人 / €{s}',
  todayBest: '今日最佳：{g}人 / €{s}',
  dayLabel: '本日營業：{d}',
  sameDay: '今天不論誰來玩，都是同樣的客人依同樣的順序上門。換日後就是新的一批客人。',
  hudTime: '距離打烊的剩餘時間',
  hudGuests: '已結帳客人數',
  hudSales: '營業額',
  hudQueue: '門口排隊的組數',
  hudPop: '人氣：服務越好越高，客人就越多',
  passBy: '客滿了…下次再來吧',
  hudStaff: '待命中的店員',
  unitGuests: '人',
  queueLabel: '排隊',
  unitGroups: '組',
  pause: '暫停 (P)',
  sound: '音效',
  language: '語言',
  beer: '啤酒', potato: '德式炒馬鈴薯', sausage: '香腸', check: '結帳・收拾',
  no3d: '此瀏覽器不支援3D顯示（WebGL）。',
  hint: '按按鈕派出店員：啤酒送給空手的客人，料理送到有空位的桌子，人像按鈕負責結帳與收拾（同時最多6人）',
  opened: '開店！距離打烊3分鐘',
  allOut: '店員全都出動了！',
  paused: '暫停中',
  tableNo: '{n}號桌',
  enough: '喝夠了！',
  giveUp: '…算了',
  angry: '😠 我要走了！',
  angryThirst: '🍺 我的啤酒咧？！',
  warm: '🍺 退冰了 -€2',
  angryQueue: '⏳ 等太久了！',
  whyThirst: '{n}號桌：等不到啤酒，氣得走了',
  whyQueue: '有{n}位客人在門口等到受不了離開',
  whyDine: '{n}號桌：沒人來結帳，被吃霸王餐',
  resWhy: '生氣原因：沒啤酒 {thirst}人 / 門口等太久 {queue}人 / 沒人結帳 {dine}人',
  full: '😠 沒位子？！',
  beerBoost: '啤酒喝不停！',
  checkPlease: '買單！',
  tip: '（小費 {n}）',
  dineDash: '💶 沒人來結帳！吃霸王餐 -€{n}',
  closed: '🔔 打烊！Feierabend!',
  resGuests: '已結帳客人數',
  resSales: '營業額',
  newBest: '🏆 刷新紀錄！',
  resStats: '上菜 {served} · 結帳 {paid}桌 · 生氣離開 {angry}人 · 吃霸王餐 {dine}桌 · 損耗 €{waste}',
  waste: '損耗 -€{n}',
  resUnpaid: '打烊時未結帳：€{n}',
  // web-only:start
  storeGet: '立即下載', storeName: 'Google Play',
  // web-only:end
  toTitle: '回到標題',
  resume: '繼續',
  privacy: '隱私權政策',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: '廣告設定',
  rescueTitle: '💶 {n}號桌想吃霸王餐！（€{b}）',
  rescueWatch: '▶ 看廣告攔住他們',
  rescueNote: '攔下後會乖乖結帳（本次營業還剩 {n} 次）',
  rescueNext: '下一步 ({s})',
  rescueLoading: '廣告載入中…',
  rescueFail: '無法載入廣告',
  rescued: '💶 攔住了！+€{n}',
  rescuedToast: '已攔下{n}號桌並完成結帳',
  resRescued: '攔下吃霸王餐 {n} 次',
  shareRescued: '（攔下霸王餐 {n} 次）',
  retry: '再營業一次',
  preparing: '準備中…',
  share: '分享',
  shareX: '發文',
  copied: '已複製分享文字',
  shareText: '🍺 啤酒節（{d}營業）讓{g}位客人結帳，營業額€{s}！🥨 你能招呼幾位？',
  closedBig: '打烊！',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 目標</h2>
<p>這裡是德國啤酒館。<b>限時3分鐘</b>。比的是打烊前<b>結帳的客人數</b>和<b>營業額</b>。</p>
<p>📅 <b>每日營業</b>：同一天裡不管誰玩幾次，都是同樣的客人依同樣順序上門，熱門料理也會在同樣時間切換。拼的是實力不是運氣。換日後就是新的一批客人。</p>

<h2>🏠 店內</h2>
<ul>
  <li>4人座大桌共<b>6張</b>。</li>
  <li>客人以<b>2人、3人、4人</b>一組陸續上門。沒有空桌就在門口等，等太久就會離開。</li>
  <li>客人<b>不會點餐</b>，送什麼就喝什麼、吃什麼。</li>
</ul>

<h2>🔥 人氣</h2>
<ul>
  <li>快速結帳、拿到小費會讓<b>人氣</b>上升，客人越來越多，門口開始<b>排隊</b>。</li>
  <li>惹客人生氣、被吃霸王餐、讓人在門口等太久，人氣就會下降，客人變少。</li>
  <li>排隊滿了時來的客人會直接路過（不算生氣）。</li>
</ul>

<h2>🔘 按鈕（店員同時最多6人）</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>啤酒 ×8</b>遞給杯子空了的客人。多的放在桌上，喝完的人會自己拿。</div>
  <div><img class="ic" src="potato.svg" alt=""><b>德式炒馬鈴薯 ×3</b>每張有空位的桌子放一盤。</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>香腸 ×3</b>每張有空位的桌子放一盤。</div>
  <div><span class="ic">🧑‍🍳</span><b>結帳・收拾</b>結帳最優先。有空時會收走空盤、沒動過的盤子和空杯。跑完4桌就回來。認明<b>深藍色圍裙</b>。</div>
</div>

<p>💦 店員在店裡走越多越累，回吧檯休息就會恢復。累了動作會變慢，別一直派出去，讓他們輪流休息（頂部圓點：綠＝有精神，黃・紅＝累了）。</p>

<h2>🍻 客人的狀況</h2>
<ul>
  <li>一開始會<b>大口灌啤酒</b>。每喝一杯速度就慢下來，這時就該上菜了。</li>
  <li>桌上有料理客人就會自己吃，<b>啤酒喝得更快</b>（翻桌也更快）。吃了很多熱門料理的桌子<b>小費會變多</b>。</li>
  <li>有<b>香腸熱賣時段</b>和<b>德式炒馬鈴薯熱賣時段</b>。😋代表吃得正開心，🤔代表現在沒什麼胃口。</li>
  <li>讓客人空著杯子等太久，他們會氣得離開。多注意客人手邊。</li>
  <li>😠 客人生氣離開有3種：<b>沒啤酒</b>（空手約22秒，第一杯約30秒）/ <b>門口等太久</b>（60秒沒位子）/ <b>沒人來結帳</b>（💶出現22秒後吃霸王餐）。沒上菜不會生氣。</li>
  <li>整桌都喝夠了就會出現 💶。派<b>結帳・收拾</b>過去：客人付錢離開，下一組就能入座。越快小費越多，太慢就會被吃霸王餐。</li>
</ul>

<h2>🧹 收拾</h2>
<ul>
  <li>空杯會在桌上越堆越多。</li>
  <li><b>每桌只能放一盤料理。</b>空盤或沒動過的盤子不收走，就放不了新料理（認明🧹）。</li>
</ul>

<h2>💸 損耗</h2>
<ul>
  <li>沒送完帶回吧檯的東西算<b>損耗</b>，會從營業額扣掉（啤酒每杯€2，料理每盤€4）。</li>
  <li>還有剩菜就收走的盤子也算損耗（每盤€4）——送沒人想吃的料理只會虧錢。</li>
  <li>放在桌上的啤酒<b>20秒後就會退冰</b>，沒人要喝（損耗€2），收走前還會佔位子。</li>
</ul>

<div class="tip">💡 訣竅：啤酒不能斷 · 看準熱門料理 · 結帳優先，順手收拾。</div>
`,
  // web-only:start
  howtoKeys: '鍵盤：<b>1</b> 啤酒 / <b>2</b> 德式炒馬鈴薯 / <b>3</b> 香腸 / <b>4</b> 結帳・收拾 / <b>P</b> 暫停',
  // web-only:end
};
