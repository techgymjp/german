'use strict';
/*
 * オクトーバーフェスト — ドイツのビアパブを舞台にした接客ゲーム（3D）
 * - 4人掛けの大テーブルが6卓。客は2〜4人組で次々にやってくる
 * - ボタン（ビール/ジャーマンポテト/ソーセージ/人）でスタッフを送り出す（同時に6人まで）
 * - 客は注文しない。来たものを飲み食いする。ジョッキが空いた客にビールを出せば飲む
 * - 空いたジョッキはテーブルに溜まり、空いた皿は下げないと新しい料理を置けない
 * - 「人」ボタンのスタッフは会計が最優先。手が空いたら空き皿・進まない皿・空きジョッキを下げる
 * - 持ち時間3分で閉店。会計した客数と売上を競う
 */
(() => {
  // ===== 設定（バランス調整用） =====
  const MAX_STAFF = 6;
  const GAME_TIME = 180;        // 秒：持ち時間3分で閉店
  const TREND_MIN = 25, TREND_MAX = 45; // 秒：ソーセージ/ポテトの流行が切り替わる間隔
  const ITEMS = {
    beer:    { price: 6,  carry: 8 },         // 1杯ごと
    potato:  { price: 8,  carry: 3 },         // 1皿ごと（ジャーマンポテト）
    sausage: { price: 10, carry: 3 },         // 1皿ごと（ソーセージ盛り）
    check:   { price: 0,  carry: 4 },         // 人：会計＋片付け（1回の出動で4卓分の仕事をしたらバーに戻る）
  };
  const STAFF_SPEED = 160;      // px/s
  const CUST_SPEED = 120;
  const BEER_TIME = 4;          // 秒：ペース1.0でジョッキ1杯を飲み干す時間
  const THIRST_PATIENCE = 22;   // 秒：ジョッキが空のまま待てる時間（過ぎると怒って帰る）
  const CHECK_PATIENCE = 22;    // 秒：会計を待てる時間（過ぎると食い逃げ）
  const QUEUE_PATIENCE = 60;    // 秒：入口で席を待てる時間（行列店の客は辛抱強い）
  const ROAM_IDLE = 3;          // 秒：届け先がないときに店内を回ってから戻るまで
  const SERVE_TIME = 0.3;       // 秒：1つ置く時間
  const WASTE = { beer: 2, potato: 4, sausage: 4 };
  const WARM_TIME = 20;         // 秒：テーブルに置いたビールがぬるくなるまで // €：持ち帰り・食べ残しのロス（無駄に出すと損）
  const PREP_TIME = { beer: 1.4, potato: 0.9, sausage: 0.9 }; // 秒：カウンターに出してから持っていくまで
  const PACE_DECAY = 0.8;       // 1杯飲むごとにペースが落ちる
  const PACE_DONE = 0.45;       // これを下回ると「もう頼まない」
  const PACE_MAX = 1.15;
  const PLATE_BITES = 5;        // 1皿を何口で食べきるか
  const STALE_TIME = 12;        // 秒：この間だれも手をつけない皿は「進んでいない皿」
  const TABLE_CAP = 8;          // テーブルに置けるジョッキの数（料理は別に1皿まで）
  const BITE_GOOD = { pace: 0.12, beers: 0, every: [2, 3] };   // 流行中の料理：よく食べ、ビールが捗る（長居はしない）
  const BITE_MEH  = { pace: 0.03, beers: 0, every: [7, 9] };   // 流行外の料理：あまり手が伸びない
  const TIP_PER_GOOD_BITE = 0.02, TIP_FOOD_MAX = 0.25; // 流行の料理を食べたテーブルはチップが増える
  const SPAWN_FIRST = 1.0;      // 秒：開店直後の来店間隔
  const SPAWN_MIN = 7.5, SPAWN_MAX = 11.5; // 秒：人気100%のときの来店間隔（席の回転とほぼ釣り合う）
  // 人気：裁きが上手いほど上がり、客がどんどん来て行列ができる。下手だと客足が遠のく
  const POP_MIN = 0.5, POP_MAX = 1.8;
  // 店員の疲れ：出ている間は減り、バーで休むと回復。疲れるほど歩くのも注ぐのも遅くなる（連打すると全員へとへと）
  const STAMINA = { drainPerSec: 0.012, perTrip: 0.05, restPerSec: 0.1, minSpeed: 0.6 };
  const POP = { paid: 0.04, fastTip: 0.08, angry: -0.1, dine: -0.3, queueGiveUp: -0.05 };
  const DINE_COST = 0.4;        // 食い逃げ：出した飲み物・料理の材料費（代金の4割）もロスになる

  const SHIRTS = ['#e9573f', '#3bafda', '#8cc152', '#f6bb42', '#967adc', '#d770ad', '#37bc9b', '#ffffff', '#434a54'];
  const SKINS = ['#f6d1ad', '#eab98d', '#c98e5f', '#8d5a3b', '#fbe0c8'];
  const HAIRS = ['#3b2314', '#7a4a21', '#d9a441', '#1c1c1c', '#b0472a', '#9a9a9a'];

  const cv = document.getElementById('game');
  const ov = document.getElementById('hud2d');
  const octx = ov.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const t = (k, v) => I18N.t(k, v);
  // Android アプリ（Capacitor）で動いているか。Web 版では Capacitor がないので、アプリ用の処理は何もしない
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const plugin = (name) => (NATIVE && window.Capacitor.Plugins ? window.Capacitor.Plugins[name] : null);
  const ADS = window.Ads || {
    available: false, canReward: false, showing: false, privacyOptionsRequired: false, initDone: Promise.resolve(),
    showInterstitial: async () => {}, showRewarded: async () => 'unavailable', setBanner() {}, showPrivacyOptions: async () => {},
  };
  const has3D = !!(window.THREE && Scene3D.init(cv));

  // ===== レイアウト（横長：PC・横持ち／縦長：スマホ縦持ち） =====
  let W = 960, H = 640, PORTRAIT = false, L = null;
  let TABLES = [], STAFF_HOME = [], QUEUE_SPOTS = [], DOOR = { x: 0, y: 0 };
  // size: テーブルの幅・奥行きと座席の位置（縦長画面ではテーブルを大きくして料理を見やすく）
  function makeTable(id, x, y, service, size = { w: 160, h: 90, sx: 42, sy: 78 }) {
    const { w, h, sx, sy } = size;
    return {
      id, x, y, w, h,
      seats: [
        { x: x - sx, y: y - sy, cust: null }, { x: x + sx, y: y - sy, cust: null },
        { x: x - sx, y: y + sy, cust: null }, { x: x + sx, y: y + sy, cust: null },
      ],
      service, group: null, wantsCheck: false, checkPat: 0, checkMax: CHECK_PATIENCE, bill: 0, preBill: 0,
      checkBy: null, clearBy: null,
      beerStock: 0, stockAt: [], warmMugs: 0, emptyMugs: 0, plates: [], incoming: { beer: 0, potato: 0, sausage: 0 },
    };
  }
  // 横長：テーブル 3列×2段（密集）、横方向の通路、左にバー
  function landscapeLayout() {
    const AY = 322, door = { x: 900, y: 30 };
    const tables = [];
    [190, 455].forEach((y, r) => [355, 550, 745].forEach((x, c) => tables.push(makeTable(r * 3 + c + 1, x, y, { x: x - 98, y }))));
    return {
      W: 960, H: 640, tables, door, bar: 'left',
      view: { x0: 135, x1: 935, y0: 70, y1: 530 }, // カメラに映す範囲
      staffHome: [160, 232, 304, 376, 448, 520].map((y) => ({ x: 165, y })),
      queue: [0, 1, 2, 3].map((i) => ({ x: 900, y: 110 + i * 62 })),
      route: (f, to) => [{ x: f.x, y: AY }, { x: to.x, y: AY }, { x: to.x, y: to.y }],
      dist: (f, to) => Math.abs(to.x - f.x) + Math.abs(AY - f.y) + Math.abs(to.y - AY),
      enter: (c, seat, tb) => {
        const side = tb.x + 98;
        return [{ x: c.x, y: AY }, { x: side, y: AY }, { x: side, y: seat.y }, { x: seat.x, y: seat.y }];
      },
      exit: (c, tb) => {
        const side = tb.x + 98;
        return [{ x: side, y: c.y }, { x: side, y: AY }, { x: door.x, y: AY }, { x: door.x, y: door.y - 50 }];
      },
    };
  }
  // 縦長：テーブル 2列×3段、縦方向の通路、下にバー
  function portraitLayout() {
    const AX = 300, QX = 555, door = { x: QX, y: 30 };
    const tables = [];
    const size = { w: 180, h: 104, sx: 50, sy: 86 };
    [190, 440, 690].forEach((y, r) => [175, 425].forEach((x, c) => tables.push(makeTable(r * 2 + c + 1, x, y, { x: c ? AX + 22 : AX - 22, y }, size))));
    const gapY = (p, tb) => (p.y < tb.y ? tb.y - size.sy - 40 : tb.y + size.sy + 40);
    return {
      W: 600, H: 900, tables, door, bar: 'bottom',
      view: { x0: 88, x1: 528, y0: 80, y1: 812 },
      staffHome: [125, 180, 235, 365, 420, 475].map((x) => ({ x, y: 820 })),
      queue: [0, 1, 2, 3].map((i) => ({ x: QX, y: 110 + i * 62 })),
      route: (f, to) => [{ x: AX, y: f.y }, { x: AX, y: to.y }, { x: to.x, y: to.y }],
      dist: (f, to) => Math.abs(AX - f.x) + Math.abs(to.y - f.y) + Math.abs(to.x - AX),
      enter: (c, seat, tb) => {
        const gy = gapY(seat, tb);
        return [{ x: c.x, y: gy }, { x: seat.x, y: gy }, { x: seat.x, y: seat.y }];
      },
      exit: (c, tb) => {
        const gy = gapY(c, tb);
        return [{ x: c.x, y: gy }, { x: QX, y: gy }, { x: QX, y: door.y - 50 }];
      },
    };
  }
  // 画面の向きでレイアウトの距離が違っても、移動にかかる時間は同じにする（縦横で有利不利が出ないように）
  const pathLen = (start, pts) => pts.reduce((a, p) => { const d = Math.hypot(p.x - a.p.x, p.y - a.p.y); return { p, d: a.d + d }; }, { p: start, d: 0 }).d;
  function travelStats(Lx) {
    let st = 0, sn = 0, cu = 0, cn = 0;
    // スタッフ：バー→テーブルと、テーブル→テーブル（配って回る）の経路の長さを同じ重みで平均
    Lx.staffHome.forEach((h) => Lx.tables.forEach((tb) => { st += Lx.dist(h, tb.service); sn++; }));
    let tt = 0, tn = 0;
    Lx.tables.forEach((a) => Lx.tables.forEach((b) => { if (a !== b) { tt += Lx.dist(a.service, b.service); tn++; } }));
    st = (st / sn + tt / tn) / 2; sn = 1;
    const q = Lx.queue[0];
    Lx.tables.forEach((tb) => tb.seats.forEach((seat) => { cu += pathLen(q, Lx.enter({ x: q.x, y: q.y }, seat, tb)); cn++; }));
    return { staff: st / sn, cust: cu / cn };
  }
  let SPD = { staff: 1, cust: 1 }, REF_TRAVEL = null;
  const wantPortrait = () => window.innerHeight > window.innerWidth * 1.05;
  function applyLayout(force) {
    const p = wantPortrait();
    if (L && p === PORTRAIT && !force) return false;
    PORTRAIT = p;
    L = p ? portraitLayout() : landscapeLayout();
    if (!REF_TRAVEL) REF_TRAVEL = travelStats(landscapeLayout());
    const tv = travelStats(L);
    SPD = { staff: tv.staff / REF_TRAVEL.staff, cust: tv.cust / REF_TRAVEL.cust };
    W = L.W; H = L.H; TABLES = L.tables; STAFF_HOME = L.staffHome; QUEUE_SPOTS = L.queue; DOOR = L.door;
    document.documentElement.style.setProperty('--ar', String(W / H));
    document.body.classList.toggle('portrait', p);
    if (has3D) { Scene3D.build(L); Scene3D.setView(L.view); warmed = false; }
    resizeCanvases();
    return true;
  }
  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr);
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (has3D) Scene3D.fitCamera();
  }

  // ===== 状態 =====
  let S;
  let plateSeq = 1;
  function newState() {
    return {
      timeLeft: GAME_TIME, sales: 0, guests: 0,
      time: 0, paused: false, running: false,
      customers: [], queue: [], staff: [], effects: [],
      countdown: 0, closingT: 0, result: null, rescued: 0, adPause: false,
      groupsCome: 0, trend: 'sausage', dayKey: '', plan: null, nextGroup: 0, trendIdx: 0, pop: 1, clock: 0,
      stats: { served: 0, angry: 0, paid: 0, dine: 0, waste: 0, passed: 0, why: { thirst: 0, queue: 0, dine: 0 } }, flash: 0,
      stamina: Array(MAX_STAFF).fill(1),
    };
  }

  const rand = (a, b, r = Math.random) => a + r() * (b - a);
  const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
  function pickWeighted(items, weights, rf = Math.random) {
    let r = rf() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  }

  // ===== 日替わりの来店パターン =====
  // 同じ日なら誰が遊んでも同じ「台本」：来店時刻・組の人数・見た目・飲む量・流行の切り替わり
  function mulberry32(a) {
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function buildDay(key) {
    const r = mulberry32(hashStr('oktoberfest/' + key));
    // 来店の順番と顔ぶれは台本どおり。来るペースは人気で変わる（at は人気100%のときの時刻）
    const groups = [];
    let tm = 0.3;
    while (tm < GAME_TIME * POP_MAX + 10) {
      const late = Math.min(1, tm / GAME_TIME);
      const size = pickWeighted([2, 3, 4], [0.4 - 0.15 * late, 0.32, 0.28 + 0.15 * late], r);
      const members = [];
      for (let i = 0; i < size; i++) members.push({ look: makeLook(r), maxBeers: rand(3, 4.5, r), seed: Math.floor(r() * 4294967296) });
      groups.push({ at: tm, members });
      tm += groups.length < 4 ? SPAWN_FIRST : rand(SPAWN_MIN, SPAWN_MAX, r);
    }
    const trends = [];
    let cur = r() < 0.5 ? 'sausage' : 'potato', at = 0;
    while (at < GAME_TIME) { trends.push({ t: at, item: cur }); at += rand(TREND_MIN, TREND_MAX, r); cur = cur === 'sausage' ? 'potato' : 'sausage'; }
    return { key, groups, trends };
  }

  function stepPath(e, dt, speed) {
    let rem = speed * dt;
    while (rem > 0 && e.path.length) {
      const p = e.path[0];
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
      if (d <= rem) { e.x = p.x; e.y = p.y; e.path.shift(); rem -= d; }
      else { e.x += dx / d * rem; e.y += dy / d * rem; rem = 0; }
    }
    e.moving = e.path.length > 0;
    return !e.moving;
  }

  // 客の歩行：出発をずらし、同じ向きに歩く前の人に近づきすぎたら待つ（重なって歩かない）
  const WALK_GAP = 0.45;   // 秒：連れ同士の出発間隔
  const PERSONAL = 26;     // px：前の人との間隔
  function walk(c, dt, speed) {
    if (c.delay > 0) { c.delay -= dt; c.moving = false; return false; }
    if (!c.path.length) { c.moving = false; return true; }
    const p = c.path[0];
    const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    let block = false;
    if (c.push > 0) c.push -= dt; // 詰まったときは少しの間すり抜ける（立ち往生しない）
    else {
      for (const o of S.customers) {
        if (o === c || o.state === 'seated' || o.state === 'done' || o.state === 'gone') continue;
        if (o.state === 'queue' && !o.path.length) continue; // 行列で立ち止まっている人は避けない
        const ox = o.x - c.x, oy = o.y - c.y, od = Math.hypot(ox, oy);
        if (od > PERSONAL || od < 0.01) continue;
        if ((ox * ux + oy * uy) / od > 0.55) { block = true; break; } // 進行方向の前にいる
      }
    }
    if (block) {
      c.blocked += dt; c.moving = false;
      if (c.blocked > 1.2) { c.blocked = 0; c.push = 0.6; }
      return false;
    }
    c.blocked = 0;
    return stepPath(c, dt, speed);
  }

  // ===== 演出 =====
  function floatText(x, y, text, color = '#fff', size = 18, h = 4.2, shake = false) {
    S.effects.push({ x, y, h, text, color, size, shake, life: shake ? 2 : 1.5, max: shake ? 2 : 1.5 });
  }
  let toastTimer = 0;
  function toast(msg) {
    const el = $('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }

  // ===== サウンド（効果音） =====
  const Sound = {
    ac: null, on: true,
    ctx() {
      if (!this.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ac = new AC();
      }
      if (this.ac.state === 'suspended') this.ac.resume();
      return this.ac;
    },
    tone(freq, dur = 0.12, type = 'square', vol = 0.06, delay = 0) {
      if (!this.on) return;
      try {
        const ac = this.ctx(); if (!ac) return;
        const t0 = ac.currentTime + delay;
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur);
      } catch (_) { /* 音が出なくてもゲームは続ける */ }
    },
    send() { this.tone(523, 0.08); this.tone(784, 0.1, 'square', 0.05, 0.07); },
    serve() { this.tone(880, 0.07, 'triangle', 0.08); },
    // ノイズ（木に当たる音・ジュージュー音の素材）
    noise(dur, type, freq, vol, delay = 0, q = 1) {
      if (!this.on) return;
      try {
        const ac = this.ctx(); if (!ac) return;
        if (!this.nbuf) {
          this.nbuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
          const d = this.nbuf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        const t0 = ac.currentTime + delay;
        const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = this.nbuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
        g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f).connect(g).connect(ac.destination);
        src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.02);
      } catch (_) { /* ignore */ }
    },
    // カウンターで注ぐ（ビール）／皿を出す（料理）
    counter(item) {
      if (item === 'beer') { this.noise(0.12, 'bandpass', 1800, 0.05, 0, 1.5); this.tone(2600, 0.06, 'triangle', 0.012, 0.08); }
      else { this.tone(260, 0.06, 'sine', 0.1); this.noise(0.05, 'bandpass', 900, 0.1, 0, 2); }
    },
    pickup() { this.tone(660, 0.05, 'triangle', 0.04); this.tone(990, 0.07, 'triangle', 0.035, 0.05); },
    // ジョッキを置く「ゴトン」＋ガラスの響き（置いた数だけ少しずつずらして鳴らす）
    mugDown(n) {
      for (let i = 0; i < Math.min(n, 6); i++) {
        const d = i * 0.11 + Math.random() * 0.02;
        this.tone(95 + Math.random() * 15, 0.12, 'sine', 0.22, d);         // 重いガラスが木に当たる低音
        this.noise(0.06, 'lowpass', 900, 0.18, d);                          // 当たった瞬間の衝撃
        this.tone(2350 + Math.random() * 120, 0.18, 'triangle', 0.025, d + 0.005); // ガラスの響き
        this.tone(3520 + Math.random() * 160, 0.12, 'sine', 0.015, d + 0.005);
      }
    },
    // 料理を置く音：ソーセージ＝木の板「コトッ」、ジャーマンポテト＝鉄鍋「ガチャ」＋ジュー
    plateDown(item) {
      if (item === 'potato') {
        this.tone(180, 0.1, 'sine', 0.18);
        this.tone(640, 0.16, 'square', 0.03); this.tone(1530, 0.22, 'triangle', 0.025);
        this.noise(0.05, 'bandpass', 2500, 0.12, 0, 3);
        this.noise(0.9, 'highpass', 4500, 0.05, 0.04);                     // ジュージュー
      } else {
        this.tone(210, 0.08, 'sine', 0.2);
        this.noise(0.07, 'bandpass', 700, 0.22, 0, 2);                     // 木の板の「コトッ」
        this.tone(430, 0.06, 'triangle', 0.05, 0.005);
        this.noise(0.5, 'highpass', 5000, 0.025, 0.05);                    // 焼きたての小さなジュー
      }
    },
    clink() { this.tone(1760, 0.05, 'triangle', 0.05); this.tone(2093, 0.08, 'triangle', 0.04, 0.05); },
    coin() { this.tone(988, 0.08, 'square', 0.05); this.tone(1319, 0.15, 'square', 0.05, 0.08); },
    // 会計のレジ：キーを打つ「カチャカチャ」→ドロワーが開く「ガシャン」→ベル「チーン」→硬貨「ジャラジャラ」
    register(total = 50) {
      [0, 0.07, 0.14].forEach((d) => { this.noise(0.03, 'bandpass', 3200, 0.16, d, 4); this.tone(1200, 0.02, 'square', 0.015, d); });
      this.tone(90, 0.18, 'sine', 0.25, 0.24);                 // ドロワーが当たる低い音
      this.noise(0.16, 'lowpass', 1400, 0.2, 0.22);            // ガシャン
      this.noise(0.05, 'bandpass', 5200, 0.1, 0.3, 3);
      // ベル（基音＋倍音、長めの余韻）
      this.tone(2093, 1.3, 'sine', 0.12, 0.3);
      this.tone(4186, 0.9, 'sine', 0.04, 0.3);
      this.tone(6280, 0.5, 'sine', 0.018, 0.3);
      // 硬貨（金額が大きいほど多め）
      const n = Math.min(10, 3 + Math.floor(total / 40));
      for (let i = 0; i < n; i++) {
        const d = 0.5 + i * 0.045 + Math.random() * 0.03;
        this.tone(3400 + Math.random() * 2200, 0.09, 'triangle', 0.035, d);
        this.tone(5400 + Math.random() * 2400, 0.05, 'sine', 0.018, d + 0.004);
      }
    },
    angry() { this.tone(180, 0.25, 'sawtooth', 0.06); },
    // 怒って帰る：テーブルを「ドン！」＋怒ったうなり「ブーッ」
    angryLeave() {
      this.tone(65, 0.25, 'sine', 0.4);                       // ドン！
      this.noise(0.12, 'lowpass', 600, 0.3);
      if (!this.on) return;
      try {
        const ac = this.ctx(); if (!ac) return;
        const t0 = ac.currentTime + 0.12;
        const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(230, t0); o.frequency.exponentialRampToValueAtTime(95, t0 + 0.6);
        lfo.frequency.value = 22; lg.gain.value = 14; lfo.connect(lg).connect(o.frequency); // ガラガラ声のふるえ
        f.type = 'lowpass'; f.frequency.value = 1100;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.13, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
        o.connect(f).connect(g).connect(ac.destination);
        o.start(t0); lfo.start(t0); o.stop(t0 + 0.7); lfo.stop(t0 + 0.7);
      } catch (_) { /* ignore */ }
    },
    // 出口のドアを「バタン！」
    doorSlam() {
      this.tone(55, 0.3, 'sine', 0.35);
      this.noise(0.22, 'lowpass', 900, 0.28);
      this.noise(0.06, 'bandpass', 2500, 0.1, 0.02, 2);
    },
    open() { [262, 330, 392, 523].forEach((f, i) => this.tone(f, 0.15, 'square', 0.05, i * 0.12)); },
    // 開店前に音の準備（音声の初期化・ノイズ素材の作成・無音を鳴らして再生を許可させる）
    prepare() {
      try {
        const ac = this.ctx(); if (!ac) return Promise.resolve();
        if (!this.nbuf) {
          this.nbuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
          const d = this.nbuf.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        const src = ac.createBufferSource(); src.buffer = ac.createBuffer(1, 1, ac.sampleRate); src.connect(ac.destination); src.start(0);
        BGM.prepare(ac);
        return ac.state === 'suspended' ? ac.resume() : Promise.resolve();
      } catch (_) { return Promise.resolve(); }
    },
    // カウントダウンの時計の音（最後の3秒は高く）
    tick(n) { this.tone(n <= 3 ? 1320 : 880, 0.07, 'square', n <= 3 ? 0.07 : 0.05); this.noise(0.02, 'highpass', 6000, 0.05); },
    // 閉店の鐘「ゴーン」＋締めの和音
    closingBell() {
      [0, 0.9].forEach((d) => { this.tone(392, 2.2, 'sine', 0.22, d); this.tone(784, 1.6, 'sine', 0.08, d); this.tone(1176, 1.0, 'sine', 0.04, d); });
      [[349, 440, 523], [523, 659, 784]].forEach((ch, i) => ch.forEach((f) => this.tone(f, 0.9, 'square', 0.035, 1.8 + i * 0.35)));
    },
  };

  // 広告の表示中・裏に回ったときに音を止める（ads.js から呼ぶ）
  window.AppAudio = {
    suspend() { try { if (Sound.ac) Sound.ac.suspend(); } catch (_) { /* ignore */ } },
    resume() { try { if (Sound.ac && !document.hidden) Sound.ac.resume(); } catch (_) { /* ignore */ } },
  };

  // ===== BGM：ブラスバンド風ポルカ（オリジナル曲・WebAudioで生成） =====
  const BGM = (() => {
    const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
    // ヘ長調、2/4拍子、8分音符単位。1小節 = 4ステップ
    const CH = { F: [53, 57, 60], C: [48, 52, 55], Bb: [46, 50, 53] };
    const ROOT = { F: [41, 48], C: [36, 43], Bb: [46, 41] }; // ウンパの「ウン」：根音と5度
    const PROG = ['F', 'F', 'C', 'C', 'F', 'F', 'C', 'F', 'Bb', 'Bb', 'F', 'F', 'C', 'C', 'F', 'F'];
    const _ = null;
    const MEL = [
      72, 69, 65, 69, 72, _, 74, 72, 70, 67, 64, 67, 70, _, 72, 70,
      69, 72, 77, 76, 74, 72, 69, 72, 70, 69, 67, 64, 65, _, 65, _,
      74, _, 74, 72, 70, 74, 77, 74, 72, _, 72, 70, 69, 72, 77, 72,
      70, _, 72, 74, 76, 74, 72, 70, 69, 72, 69, 67, 65, _, _, _,
    ];
    let master = null, noise = null, timer = null, step = 0, next = 0, playing = false, tempo = 138;

    function env(ac, out, type, freq, t0, dur, vol, filt) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = o;
      if (filt) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filt; node.connect(f); node = f; }
      node.connect(g).connect(out);
      o.start(t0); o.stop(t0 + dur + 0.02);
    }
    function hat(ac, t0) {
      if (!noise) {
        noise = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6000;
      g.gain.setValueAtTime(0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
      s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.06);
    }
    function schedule(ac) {
      const eighth = 60 / tempo / 2;
      while (next < ac.currentTime + 0.15) {
        const bar = Math.floor(step / 4) % PROG.length, beat = step % 4, chord = PROG[bar];
        // チューバ（ウン）
        if (beat === 0 || beat === 2) {
          const n = ROOT[chord][beat === 0 ? 0 : 1];
          env(ac, master, 'triangle', midi(n), next, eighth * 1.6, 0.34);
          env(ac, master, 'sawtooth', midi(n), next, eighth * 0.9, 0.05, 500);
        }
        // アコーディオン（パ）
        if (beat === 1 || beat === 3) {
          CH[chord].forEach((n) => {
            env(ac, master, 'sawtooth', midi(n + 12) * 1.003, next, eighth * 0.7, 0.03, 1800);
            env(ac, master, 'square', midi(n + 12) * 0.997, next, eighth * 0.7, 0.018, 1400);
          });
          hat(ac, next);
        }
        // メロディ（クラリネット/トランペット風）
        const m = MEL[step % MEL.length];
        if (m) {
          env(ac, master, 'square', midi(m), next, eighth * 0.85, 0.045, 2600);
          env(ac, master, 'sawtooth', midi(m) * 1.004, next, eighth * 0.85, 0.02, 3200);
        }
        next += eighth;
        step++;
      }
    }
    return {
      start() {
        if (playing || !Sound.on) return;
        const ac = Sound.ctx(); if (!ac) return;
        if (!master) { master = ac.createGain(); master.connect(ac.destination); }
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(0.5, ac.currentTime);
        playing = true; step = 0; next = ac.currentTime + 0.1;
        timer = setInterval(() => schedule(ac), 50);
      },
      prepare(ac) {
        if (!noise) {
          noise = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
          const d = noise.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
      },
      stop() {
        if (!playing) return;
        playing = false; clearInterval(timer); timer = null;
        if (master && Sound.ac) master.gain.setTargetAtTime(0.0001, Sound.ac.currentTime, 0.05);
      },
      setTempo(bpm) { tempo = bpm; },
      get playing() { return playing; },
    };
  })();

  // ===== 人物の見た目 =====
  const OUTFITS = ['dirndl', 'trachten', 'tshirt', 'tshirt', 'jacket', 'trachten', 'dirndl'];
  const DIRNDL_COLORS = ['#2f6d4f', '#2a4f8f', '#5b4a8c', '#c0682a', '#1f2a44', '#3d7f8c']; // 店員の赤と区別するため赤系は使わない
  const APRON_COLORS = ['#f3d9e4', '#e8eef9', '#fff3c9', '#e3f1e3', '#f6e1d0'];
  const CHECKS = ['#c0392b', '#2a6fb5', '#2e8b57', '#7d3c98', '#d35400'];
  function makeLook(r = Math.random) {
    const outfit = pick(OUTFITS, r);
    const fem = outfit === 'dirndl' || (outfit !== 'trachten' && r() < 0.4);
    const hairStyles = fem ? ['long', 'braids', 'bun', 'long', 'curly'] : ['short', 'short', 'bald', 'curly', 'short'];
    return {
      outfit, fem,
      skin: pick(SKINS, r), hair: pick(HAIRS, r), hairStyle: pick(hairStyles, r),
      shirt: pick(SHIRTS, r), check: pick(CHECKS, r),
      dirndl: pick(DIRNDL_COLORS, r), apron: pick(APRON_COLORS, r),
      beard: !fem && r() < 0.35 ? pick(['full', 'mustache'], r) : null,
      glasses: r() < 0.18,
      hat: outfit === 'trachten' && r() < 0.45 ? 'tyrol' : (outfit === 'dirndl' && r() < 0.35 ? 'flowers' : null),
      blinkSeed: r() * 10,
    };
  }
  // 店員：全員女の子。ワインレッドのディアンドル（赤白ギンガムのエプロン・赤いリボン）でお揃い
  const STAFF_UNIFORM = { outfit: 'dirndl', fem: true, staff: true, dirndl: '#7a1a2c', apron: 'gingham' };
  const STAFF_LOOKS = [
    { skin: '#f6d1ad', hair: '#d9a441', hairStyle: 'braids', blinkSeed: 1 },
    { skin: '#fbe0c8', hair: '#5a3417', hairStyle: 'ponytail', blinkSeed: 2 },
    { skin: '#eab98d', hair: '#1c1c1c', hairStyle: 'bun', blinkSeed: 3 },
    { skin: '#fbe0c8', hair: '#b0472a', hairStyle: 'braids', blinkSeed: 4 },
    { skin: '#c98e5f', hair: '#3b2314', hairStyle: 'long', blinkSeed: 5 },
    { skin: '#f6d1ad', hair: '#7a4a21', hairStyle: 'ponytail', blinkSeed: 6 },
  ].map((l) => ({ ...STAFF_UNIFORM, ...l }));

  // ===== テーブルの状態 =====
  const isStale = (p) => p.bites <= 0 || S.time - p.lastBite > STALE_TIME;
  const used = (tb) => tb.emptyMugs + tb.beerStock + tb.warmMugs;
  // 置きビール：置いた時刻を記録。お客さんは古い順に取る。WARM_TIME 秒置きっぱなしだとぬるくなる
  function addStock(tb) { tb.beerStock++; tb.stockAt.push(S.time); }
  function takeStock(tb) { tb.beerStock--; tb.stockAt.shift(); }
  const freeSpace = (tb) => TABLE_CAP - used(tb);
  const clearables = (tb) => tb.emptyMugs + tb.warmMugs + tb.plates.filter(isStale).length;
  const activeAt = (tb) => tb.seats.filter((s) => s.cust && s.cust.state === 'seated').map((s) => s.cust);
  // ときどきジョッキを口に運ぶ
  const isSipping = (c) => c.state === 'seated' && c.hasBeer && ((S.time * 0.45 + c.bob) % 1) < 0.16;
  function addBill(tb, amount) { if (tb.group) tb.bill += amount; else tb.preBill += amount; }

  // ===== 客 =====
  function makeGroup(plan) {
    const g = { members: [], table: null, queuePat: QUEUE_PATIENCE, queueMax: QUEUE_PATIENCE, done: false };
    for (let i = 0; i < plan.members.length; i++) {
      const m = plan.members[i];
      const r = mulberry32(m.seed); // 客ごとの乱数（ほかの客やプレイの影響を受けない）
      const c = {
        group: g, x: DOOR.x + rand(-8, 8, r), y: DOOR.y - 20, path: [], moving: false,
        state: 'queue', seat: null, table: null, bob: r() * 6, rng: r,
        // ジョッキ：hasBeer/level(1→0)。最初は勢いよく飲み、1杯ごとにペースが落ちる
        hasBeer: false, level: 0, pace: 1, drunk: 0, maxBeers: m.maxBeers,
        thirst: 0, thirstMax: 1, biteTimer: rand(1, 2, r), spent: 0, angry: false,
        look: m.look, delay: i * WALK_GAP * 0.8, blocked: 0, push: 0,
      };
      g.members.push(c); S.customers.push(c);
    }
    S.queue.push(g);
    layoutQueue();
  }
  function layoutQueue() {
    S.queue.forEach((g, i) => {
      const spot = QUEUE_SPOTS[Math.min(i, QUEUE_SPOTS.length - 1)];
      g.members.forEach((c, k) => {
        c.path = [{ x: spot.x + (k % 2 ? 17 : -17), y: spot.y + (k > 1 ? 18 : -8) }];
      });
    });
  }
  function seatGroup(g, tb) {
    // 先に置いてあった料理はそのまま。料金はこの客の伝票へ
    tb.group = g; g.table = tb; tb.wantsCheck = false; tb.checkBy = null;
    tb.bill = tb.preBill; tb.preBill = 0; tb.goodBites = 0;
    g.members.forEach((c, i) => {
      const seat = tb.seats[i];
      seat.cust = c; c.seat = seat; c.table = tb; c.state = 'walkIn';
      c.path = L.enter(c, seat, tb);
      c.delay = i * WALK_GAP; // 一列になって歩く
    });
  }
  function clearDishes(tb) {
    tb.beerStock = 0; tb.stockAt = []; tb.warmMugs = 0; tb.emptyMugs = 0; tb.plates = [];
    tb.incoming = { beer: 0, potato: 0, sausage: 0 };
  }
  function freeTable(tb) {
    if (tb.group) tb.group.done = true;
    tb.group = null; tb.wantsCheck = false; tb.bill = 0; tb.checkBy = null;
    tb.seats.forEach((s) => { s.cust = null; });
  }
  function leave(c, order = 0) {
    if (c.seat) c.seat.cust = null;
    c.state = 'leaving';
    c.delay = (order || 0) * WALK_GAP; // 連れ同士は少しずつずらして席を立つ
    c.path = c.table ? L.exit(c, c.table) : [{ x: DOOR.x, y: DOOR.y - 50 }];
  }
  function waitForBeer(c, first) {
    c.hasBeer = false;
    c.thirstMax = THIRST_PATIENCE * (first ? 1.4 : 1) * rand(0.9, 1.1, c.rng);
    c.thirst = c.thirstMax;
  }
  function giveBeer(c) {
    const price = ITEMS.beer.price;
    c.hasBeer = true; c.level = 1;
    c.spent += price; c.table.bill += price;
    S.stats.served++;
  }
  function finish(c) {
    c.state = 'done'; c.hasBeer = false;
    floatText(c.x, c.y, t('enough'), '#cfe8ff', 13, 3.6);
  }
  let lastSlam = -9;
  const vigor = (s) => STAMINA.minSpeed + (1 - STAMINA.minSpeed) * S.stamina[s.slot];
  function addPop(d) { S.pop = Math.max(POP_MIN, Math.min(POP_MAX, S.pop + d)); }
  // 怒って帰るときの演出：音＋画面のふちを赤く光らせる＋スマホを振動
  function angryFx() {
    Sound.angryLeave();
    S.flash = 0.9;
    if (navigator.vibrate) { try { navigator.vibrate([40, 40, 60]); } catch (_) { /* ignore */ } }
  }
  function angryLeave(c) {
    const tb = c.table;
    if (tb) tb.bill -= c.spent;
    S.stats.angry++; S.stats.why.thirst++; c.angry = true;
    addPop(POP.angry);
    floatText(c.x, c.y, t('angryThirst'), '#ff5040', 22, 3.8, true);
    if (tb) toast(t('whyThirst', { n: tb.id }));
    angryFx();
    leave(c);
    if (tb && !tb.seats.some((s) => s.cust)) freeTable(tb);
  }

  function updateSeated(c, dt) {
    const tb = c.table;
    if (c.hasBeer) {
      c.level -= dt * c.pace / BEER_TIME;
      if (c.level <= 0) {
        // 空いたジョッキはテーブルに溜まっていく
        c.hasBeer = false; c.drunk++; c.pace *= PACE_DECAY;
        tb.emptyMugs++;
        if (c.drunk >= c.maxBeers || c.pace < PACE_DONE) { finish(c); return; }
        // テーブルに置いてあるビールがあれば勝手に取る
        if (tb.beerStock > 0) { takeStock(tb); giveBeer(c); }
        else waitForBeer(c, false);
      }
    } else {
      c.thirst -= dt;
      if (c.thirst <= 0) { angryLeave(c); return; }
    }
    // テーブルの料理を勝手に食べる（流行中の料理ほどよく食べる）
    c.biteTimer -= dt;
    if (c.biteTimer <= 0) {
      const live = tb.plates.filter((p) => p.bites > 0);
      const plate = live.find((p) => p.item === S.trend) || live[0];
      if (!plate) { c.biteTimer = 1; return; }
      const good = plate.item === S.trend;
      if (good) tb.goodBites = (tb.goodBites || 0) + 1;
      const b = good ? BITE_GOOD : BITE_MEH;
      plate.bites--; plate.lastBite = S.time;
      const bite = ITEMS[plate.item].price / plate.max;
      tb.bill += bite; c.spent += bite;
      c.pace = Math.min(PACE_MAX, c.pace + b.pace);
      c.maxBeers += b.beers;
      if (!plate.reacted || c.rng() < 0.25) {
        plate.reacted = true;
        floatText(c.x, c.y, good ? '😋' : '🤔', '#fff', 20, 3.5);
      }
      c.biteTimer = rand(b.every[0], b.every[1], c.rng);
    }
  }

  // ===== スタッフ =====
  function dispatch(item) {
    if (!S.running || S.paused) return;
    if (S.staff.length >= MAX_STAFF) { toast(t('allOut')); return; }
    // 休めている（元気な）店員から出発する
    const busy = new Set(S.staff.map((s) => s.slot));
    let slot = -1;
    for (let i = 0; i < MAX_STAFF; i++) if (!busy.has(i) && (slot < 0 || S.stamina[i] > S.stamina[slot])) slot = i;
    S.stamina[slot] = Math.max(0, S.stamina[slot] - STAMINA.perTrip);
    const home = STAFF_HOME[slot];
    S.staff.push({
      slot, item, count: ITEMS[item].carry, x: home.x, y: home.y, home, path: [], moving: false,
      state: item === 'check' ? 'seek' : 'prep', target: null, planned: 0, job: null, idle: 0, timer: 0, roamIdx: slot % TABLES.length, bob: slot,
      prep: PREP_TIME[item] || 0, prepMax: PREP_TIME[item] || 1, shown: 0,
    });
    Sound.send();
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (_) { /* ignore */ } }
    updateHUD();
  }
  function beerNeed(tb) {
    const act = activeAt(tb);
    if (!act.length) return 0;
    const empty = act.filter((c) => !c.hasBeer).length;
    const low = act.filter((c) => c.hasBeer && c.level < 0.35).length;
    const stockRoom = Math.max(0, Math.min(low - tb.beerStock, freeSpace(tb)));
    return empty + stockRoom - tb.incoming.beer;
  }
  // 料理を置けるか：料理は1テーブルに1皿まで。皿（空いた皿・進まない皿も）を下げないと次を置けない（空席のテーブルにも置ける）
  function canPlaceFood(tb) {
    if (tb.wantsCheck) return false;
    return tb.plates.length === 0;
  }
  function needOf(tb, item) {
    if (item === 'check') {
      if (tb.wantsCheck && !tb.checkBy) return 1000; // 会計が最優先
      if (!tb.clearBy && !tb.checkBy && !tb.wantsCheck && clearables(tb) > 0) return clearables(tb);
      return 0;
    }
    if (item === 'beer') return beerNeed(tb);
    return canPlaceFood(tb) && tb.incoming.potato === 0 && tb.incoming.sausage === 0 ? 1 : 0;
  }
  function findTarget(s) {
    let best = null, bestScore = -Infinity;
    for (const tb of TABLES) {
      const need = needOf(tb, s.item);
      if (need <= 0) continue;
      // 料理は「客がいる卓」を優先し、空席の卓にも置いていく
      let bonus;
      if (s.item === 'check') bonus = need >= 1000 ? 10000 : need * 150;
      else if (s.item === 'beer') bonus = Math.min(need, s.count) * 200;
      else bonus = activeAt(tb).length ? 400 : 100;
      const score = bonus - L.dist(s, tb.service);
      if (score > bestScore) { bestScore = score; best = tb; }
    }
    return best;
  }
  function reserve(s, tb) {
    s.target = tb;
    if (s.item === 'check') {
      s.job = tb.wantsCheck ? 'check' : 'clear';
      if (s.job === 'check') tb.checkBy = s; else tb.clearBy = s;
      s.planned = 0;
    } else {
      s.planned = Math.min(s.count, needOf(tb, s.item));
      tb.incoming[s.item] += s.planned;
    }
    s.path = L.route(s, tb.service);
    s.state = 'go';
  }
  function release(s) {
    const tb = s.target;
    if (tb) {
      if (s.item === 'check') { if (tb.checkBy === s) tb.checkBy = null; if (tb.clearBy === s) tb.clearBy = null; }
      else tb.incoming[s.item] = Math.max(0, tb.incoming[s.item] - s.planned);
    }
    s.target = null; s.planned = 0;
  }
  function goHome(s) {
    release(s); s.job = null;
    s.state = 'return';
    s.path = L.route(s, s.home);
  }
  // ロス（売上から差し引く）
  function addWaste(amount, x, y) {
    if (amount <= 0) return;
    S.sales -= amount; S.stats.waste += amount;
    floatText(x, y, t('waste', { n: amount }), '#ff9f8a', 15, 3.4);
  }
  // 食べかけのまま下げる皿はロス
  const leftoverLoss = (plates) => plates.filter((p) => p.bites > 0).reduce((a, p) => a + WASTE[p.item], 0);
  function clearTable(tb) {
    const stale = tb.plates.filter(isStale);
    const n = tb.emptyMugs + tb.warmMugs + stale.length;
    if (!n) return 0;
    addWaste(leftoverLoss(stale), tb.x + 40, tb.y);
    tb.plates = tb.plates.filter((p) => !isStale(p));
    tb.emptyMugs = 0; tb.warmMugs = 0;
    floatText(tb.x, tb.y, `🧹 ×${n}`, '#e8f4ff', 15, 2.8);
    Sound.clink();
    return n;
  }
  function deliver(s, tb) {
    let n = 0;
    if (s.item === 'check') {
      if (s.job === 'check' && tb.wantsCheck) { collectCheck(tb); s.count--; return 2; }
      const n = clearTable(tb);
      if (n) s.count--;
      return n;
    }
    if (s.item === 'beer') {
      // まずジョッキが空の客に手渡し、残りはテーブルに置いておく
      for (const c of activeAt(tb)) {
        if (s.count <= 0) break;
        if (!c.hasBeer) { giveBeer(c); s.count--; n++; }
      }
      const low = activeAt(tb).filter((c) => c.hasBeer && c.level < 0.35).length;
      while (s.count > 0 && tb.beerStock < low && freeSpace(tb) > 0) { addStock(tb); s.count--; n++; }
      if (n) floatText(tb.x, tb.y, '🍺 Prost!', '#fff6c2', 15, 3.2);
    } else if (canPlaceFood(tb)) {
      tb.plates.push({ id: plateSeq++, item: s.item, bites: PLATE_BITES, max: PLATE_BITES, lastBite: S.time, reacted: false });
      // 料理の代金は置いた時ではなく、食べた分だけ伝票に載る（流行らない料理を出しても儲からない）
      s.count--; n = 1; S.stats.served++;
    }
    if (n) {
      if (s.item === 'beer') Sound.mugDown(n);
      else Sound.plateDown(s.item);
    }
    return n;
  }
  function updateStaff(s, dt) {
    switch (s.state) {
      // カウンターにビールを注ぐ／料理を出す → 取って出発
      case 'prep': {
        s.prep -= dt * vigor(s);
        const p = 1 - Math.max(0, s.prep) / s.prepMax;
        const shown = Math.min(s.count, Math.ceil(p / 0.85 * s.count));
        if (shown > s.shown) { s.shown = shown; Sound.counter(s.item); }
        if (s.prep <= 0) { s.state = 'seek'; Sound.pickup(); }
        break;
      }
      case 'seek': {
        if (s.count <= 0) { goHome(s); break; }
        const tb = findTarget(s);
        if (tb) { s.idle = 0; reserve(s, tb); break; }
        s.job = null;
        s.idle += dt;
        if (s.idle > ROAM_IDLE) { goHome(s); break; }
        s.roamIdx = (s.roamIdx + 1) % TABLES.length;
        s.path = L.route(s, TABLES[s.roamIdx].service);
        s.state = 'roam';
        break;
      }
      case 'roam':
        s.idle += dt;
        if (findTarget(s)) { s.path = []; s.state = 'seek'; break; }
        if (stepPath(s, dt, STAFF_SPEED * SPD.staff * vigor(s))) s.state = 'seek';
        break;
      case 'go': {
        const tb = s.target;
        const invalid = !tb || (s.job === 'check' && !tb.wantsCheck) || (s.item === 'beer' && !tb.group);
        if (invalid) { release(s); s.state = 'seek'; break; }
        // 片付けに向かう途中で会計待ちが出たら、そちらを優先
        if (s.job === 'clear' && TABLES.some((x) => x.wantsCheck && !x.checkBy)) { release(s); s.state = 'seek'; break; }
        if (stepPath(s, dt, STAFF_SPEED * SPD.staff * vigor(s))) {
          const n = deliver(s, tb);
          release(s);
          s.state = 'serve'; s.timer = SERVE_TIME * Math.max(1, Math.min(n, 4));
        }
        break;
      }
      case 'serve':
        s.timer -= dt;
        if (s.timer <= 0) s.state = 'seek';
        break;
      case 'return':
        if (s.count > 0 && findTarget(s)) { s.state = 'seek'; s.idle = 0; break; }
        if (stepPath(s, dt, STAFF_SPEED * SPD.staff * vigor(s))) {
          s.state = 'gone';
          // 配りきれずに持ち帰った分はロス
          if (s.item !== 'check' && s.count > 0) addWaste(s.count * WASTE[s.item], s.x, s.y);
        }
        break;
    }
  }
  function collectCheck(tb) {
    if (!tb.group || !tb.wantsCheck) return;
    const tipRate = Math.max(0, tb.checkPat / tb.checkMax);
    const tip = Math.round(tb.bill * (0.25 + Math.min(TIP_FOOD_MAX, (tb.goodBites || 0) * TIP_PER_GOOD_BITE)) * tipRate);
    tb.bill = Math.round(tb.bill);
    const total = tb.bill + tip;
    const guests = tb.seats.filter((seat) => seat.cust).length;
    S.sales += total; S.guests += guests; S.stats.paid++;
    addPop(POP.paid + POP.fastTip * tipRate);
    floatText(tb.x, tb.y, `+${total}€` + (tip ? t('tip', { n: tip }) : ''), '#ffe066', 22, 3.4);
    Sound.register(total);
    let order = 0;
    tb.seats.forEach((seat) => { if (seat.cust) leave(seat.cust, order++); });
    freeTable(tb);
    addWaste(leftoverLoss(tb.plates), tb.x + 40, tb.y);
    clearDishes(tb); // 会計のついでにテーブルを片付ける
  }

  // ===== 全画面広告（アプリのみ） =====
  // AdMob のポリシー（広告がコンテンツより多い）に配慮し、3分の営業を終えたあと（結果画面の「もう一度」「タイトルへ」）だけに出す。
  // 開店・一時停止からの再開・一時停止からタイトルへ・遊び方から戻るときは出さない。さらに前回から INTERSTITIAL_GAP 秒はあける
  const INTERSTITIAL_GAP = 180;
  let adBusy = false;
  let lastInterstitial = -Infinity;
  async function withInterstitial(next, afterShift) {
    if (adBusy) return;
    const now = performance.now() / 1000;
    if (afterShift && ADS.available && now - lastInterstitial >= INTERSTITIAL_GAP) {
      adBusy = true; updatePauseMenu(); updateBanner();
      await ADS.showInterstitial(3000);
      adBusy = false;
      lastInterstitial = performance.now() / 1000;
    }
    next();
  }
  let preparing = false;
  function startFromButton(afterShift) {
    preparing = true; updateBanner();
    Sound.prepare(); // 押した瞬間に音の準備（ブラウザの制限で、操作の中でないと音が出せないため）
    const btn = $('ov-start') || $('ov-retry');
    if (btn) { btn.disabled = true; btn.textContent = t('preparing'); }
    withInterstitial(prepareAndStart, afterShift === true);
  }
  function backToTitle(afterShift) {
    withInterstitial(() => {
      closeRescue();
      S.running = false; S.paused = false; S.closingT = 0;
      BGM.stop();
      if (has3D) Scene3D.setDim(false);
      $('btn-pause').textContent = '⏸';
      updatePauseMenu();
      showTitle();
    }, afterShift === true);
  }

  // ===== リワード広告のチート：食い逃げを呼び止める（アプリのみ・1営業3回まで） =====
  // 食い逃げされたら、少し待ってから「広告を見て呼び止める」を出す。最後まで見ると、そのテーブルは会計して帰る
  // （代金・客数・材料費ロス・人気を食い逃げの前に戻す）。数秒で自動的に消え、営業はそのまま続く
  const RESCUE_MAX = 3, RESCUE_DELAY = 2.5, RESCUE_WAIT = 6;
  const rescue = { pending: 0, active: false, busy: false, t: 0, info: null };
  function offerRescue(info) {
    if (!ADS.canReward || S.rescued >= RESCUE_MAX || rescue.active || rescue.pending > 0) return;
    rescue.info = info; rescue.pending = RESCUE_DELAY;
  }
  function showRescue() {
    Object.assign(rescue, { active: true, busy: false, t: RESCUE_WAIT, pending: 0 });
    $('rescue-title').textContent = t('rescueTitle', { n: rescue.info.id, b: rescue.info.bill });
    $('rescue-watch').disabled = false;
    $('rescue-watch').textContent = t('rescueWatch');
    $('rescue-note').textContent = t('rescueNote', { n: RESCUE_MAX - S.rescued });
    $('rescue').hidden = false;
  }
  function closeRescue() {
    rescue.active = false; rescue.pending = 0; rescue.busy = false;
    $('rescue').hidden = true;
  }
  function updateRescue(dt) {
    if (rescue.pending > 0) { rescue.pending -= dt; if (rescue.pending <= 0) showRescue(); return; }
    if (!rescue.active || rescue.busy) return;
    rescue.t -= dt;
    $('rescue-next').textContent = t('rescueNext', { s: Math.max(0, Math.ceil(rescue.t)) });
    if (rescue.t <= 0) closeRescue();
  }
  $('rescue-next').onclick = closeRescue;
  $('rescue-watch').onclick = async () => {
    if (!rescue.active || rescue.busy) return;
    rescue.busy = true;
    $('rescue-watch').disabled = true;
    $('rescue-watch').textContent = t('rescueLoading');
    S.paused = true; S.adPause = true; BGM.stop(); // 広告の間は営業を止める
    const result = await ADS.showRewarded();
    S.adPause = false;
    if (S.running) { S.paused = false; BGM.start(); }
    if (result === 'unavailable') {
      $('rescue-note').textContent = t('rescueFail');
      setTimeout(closeRescue, 2000);
      return;
    }
    const info = rescue.info;
    closeRescue();
    if (result !== 'rewarded' || !S.running) return;
    // 食い逃げをなかったことにして、代金を受け取る
    S.sales += info.bill + info.waste; S.stats.waste -= info.waste;
    S.guests += info.guests; S.stats.paid++;
    S.stats.dine--; S.stats.angry -= info.guests; S.stats.why.dine -= info.guests;
    addPop(-POP.dine);
    S.rescued++;
    const tb = TABLES.find((x) => x.id === info.id);
    if (tb) floatText(tb.x, tb.y, t('rescued', { n: info.bill }), '#ffe066', 22, 3.6);
    toast(t('rescuedToast', { n: info.id }));
    Sound.register(info.bill);
  };

  // ===== 開店前の準備（音と3D描画の準備を済ませてから開始） =====
  let warmed = false;
  async function prepareAndStart() {
    const btn = $('ov-start') || $('ov-retry');
    if (btn) { btn.disabled = true; btn.textContent = t('preparing'); }
    await Sound.prepare();
    if (has3D && !warmed) {
      await new Promise((r) => requestAnimationFrame(r));
      Scene3D.warmup([...STAFF_LOOKS, ...OUTFITS.map((o, i) => ({ ...makeLook(mulberry32(i + 7)), outfit: o }))]);
      warmed = true;
    }
    startGame();
    preparing = false;
  }

  // ===== 営業（3分間） =====
  function startGame() {
    applyLayout(true);
    closeRescue();
    S = newState();
    $('pauseMenu').hidden = true;
    TABLES.forEach((tb) => { freeTable(tb); clearDishes(tb); tb.preBill = 0; tb.clearBy = null; });
    S.running = true;
    S.dayKey = forcedDay || todayKey();
    S.plan = buildDay(S.dayKey);
    S.nextGroup = 0;
    S.trend = S.plan.trends[0].item; S.trendIdx = 0;
    hideOverlay();
    $('btn-pause').textContent = '⏸';
    Sound.open();
    BGM.setTempo(138);
    setTimeout(() => { if (S.running) BGM.start(); }, 600);
    toast(t('opened'));
    updateHUD();
  }
  let forcedDay = null; // テスト用：日付を固定する

  function update(dt) {
    S.time += dt;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; closeShop(); return; }
    // 閉店10秒前からカウントダウン
    const cd = Math.ceil(S.timeLeft);
    if (cd <= 10 && cd !== S.countdown) { S.countdown = cd; Sound.tick(cd); }
    if (S.timeLeft < 30) BGM.setTempo(160);
    // ソーセージがよく出る時間帯／ポテトがよく出る時間帯（その日の台本どおりに切り替わる）
    const tr = S.plan.trends;
    while (S.trendIdx + 1 < tr.length && S.time >= tr[S.trendIdx + 1].t) { S.trendIdx++; S.trend = tr[S.trendIdx].item; }
    // 来店（台本の時刻になったら次の組。入口の行列が満杯のときは空くまで待つ）
    const gs = S.plan.groups;
    S.clock += dt * S.pop;
    if (S.nextGroup < gs.length && S.clock >= gs[S.nextGroup].at) {
      const plan = gs[S.nextGroup]; S.nextGroup++;
      if (S.queue.length < QUEUE_SPOTS.length) { makeGroup(plan); S.groupsCome++; }
      else { // 行列が満員：通り過ぎる（怒りには数えない）
        S.stats.passed += plan.members.length;
        floatText(DOOR.x - 60, DOOR.y + 40, t('passBy'), '#e8d8b8', 14, 4.4);
      }
    }
    // 空いたテーブルへ案内
    while (S.queue.length) {
      const tb = TABLES.find((x) => !x.group);
      if (!tb) break;
      seatGroup(S.queue.shift(), tb);
      layoutQueue();
    }
    // 入口で待ちくたびれる
    for (let i = S.queue.length - 1; i >= 0; i--) {
      const g = S.queue[i];
      g.queuePat -= dt;
      if (g.queuePat <= 0) {
        S.queue.splice(i, 1); g.done = true;
        S.stats.angry += g.members.length; S.stats.why.queue += g.members.length;
        addPop(POP.queueGiveUp);
        g.members.forEach((c) => { c.angry = true; });
        floatText(g.members[0].x - 40, g.members[0].y, t('angryQueue'), '#ff5040', 22, 4.2, true);
        toast(t('whyQueue', { n: g.members.length }));
        angryFx();
        g.members.forEach(leave);
        layoutQueue();
      }
    }
    // 客
    for (const c of S.customers) {
      switch (c.state) {
        case 'queue': walk(c, dt, CUST_SPEED * SPD.cust); break;
        case 'walkIn':
          if (walk(c, dt, CUST_SPEED * SPD.cust)) {
            c.state = 'seated';
            if (c.table.beerStock > 0) { takeStock(c.table); giveBeer(c); } else waitForBeer(c, true);
          }
          break;
        case 'seated': updateSeated(c, dt); break;
        case 'leaving':
          // 怒った客はずかずかと早足で帰り、出口でドアをバタン！
          if (walk(c, dt, CUST_SPEED * SPD.cust * (c.angry ? 1.6 : 1.2))) {
            c.state = 'gone';
            if (c.angry && S.time - lastSlam > 0.6) { lastSlam = S.time; Sound.doorSlam(); S.flash = Math.max(S.flash, 0.25); }
          }
          break;
      }
    }
    S.customers = S.customers.filter((c) => c.state !== 'gone');
    // テーブル：全員「もう頼まない」になったら会計待ち
    for (const tb of TABLES) {
      if (!tb.group) continue;
      const seated = tb.seats.filter((s) => s.cust).map((s) => s.cust);
      if (!tb.wantsCheck && seated.length && seated.every((c) => c.state === 'done')) {
        if (tb.bill <= 0) { seated.forEach(leave); freeTable(tb); continue; }
        tb.wantsCheck = true; tb.checkMax = CHECK_PATIENCE; tb.checkPat = tb.checkMax;
        floatText(tb.x, tb.y, t('checkPlease'), '#bdf7b7', 16, 3.4);
      }
      if (tb.wantsCheck) {
        tb.checkPat -= dt;
        if (tb.checkPat <= 0) {
          S.stats.angry += seated.length; S.stats.dine++; S.stats.why.dine += seated.length;
          addPop(POP.dine);
          const lost = Math.round(tb.bill), cost = Math.round(tb.bill * DINE_COST);
          addWaste(cost, tb.x + 40, tb.y);
          offerRescue({ id: tb.id, bill: lost, waste: cost, guests: seated.length });
          floatText(tb.x, tb.y, t('dineDash', { n: Math.round(tb.bill) }), '#ff5040', 22, 3.6, true);
          toast(t('whyDine', { n: tb.id }));
          angryFx();
          if (tb.checkBy) release(tb.checkBy);
          seated.forEach((c, i) => { c.angry = true; leave(c, i); });
          freeTable(tb);
        }
      }
    }
    // スタッフ
    // 置きっぱなしのビールはぬるくなる（飲まれずロス。片付けるまでテーブルに残る）
    for (const tb of TABLES) {
      while (tb.stockAt.length && S.time - tb.stockAt[0] > WARM_TIME) {
        tb.stockAt.shift(); tb.beerStock--; tb.warmMugs++;
        addWaste(WASTE.beer, tb.x - 50, tb.y);
        floatText(tb.x - 50, tb.y, t('warm'), '#ffd9a0', 14, 3.0);
      }
    }
    for (const s of S.staff) updateStaff(s, dt);
    // 疲れ：出ている店員は減り、バーで休んでいる店員は回復
    for (let i = 0; i < MAX_STAFF; i++) {
      const s = S.staff.find((x) => x.slot === i);
      const d = !s ? STAMINA.restPerSec : s.moving ? -STAMINA.drainPerSec : 0; // 歩いている間だけ疲れる
      S.stamina[i] = Math.max(0, Math.min(1, S.stamina[i] + d * dt));
    }
    S.staff = S.staff.filter((s) => s.state !== 'gone');
    // 演出
    for (const e of S.effects) e.life -= dt;
    S.flash = Math.max(0, S.flash - dt);
    S.effects = S.effects.filter((e) => e.life > 0);
  }

  function closeShop() {
    S.running = false;
    closeRescue();
    BGM.stop();
    const unpaid = Math.round(TABLES.reduce((a, tb) => a + (tb.group ? tb.bill : 0), 0));
    const best = loadBest();
    const day = loadBest(S.dayKey);
    const res = {
      guests: S.guests, sales: S.sales, stats: { ...S.stats }, unpaid, dayKey: S.dayKey, rescued: S.rescued,
      newSales: S.sales > day.sales && S.sales > 0, newGuests: S.guests > day.guests && S.guests > 0,
    };
    saveBest({ sales: Math.max(best.sales, S.sales), guests: Math.max(best.guests, S.guests) });
    saveBest({ sales: Math.max(day.sales, S.sales), guests: Math.max(day.guests, S.guests) }, S.dayKey);
    // 閉店の演出：鐘を鳴らして照明を落とし、少し間を置いてから結果を出す
    Sound.closingBell();
    if (has3D) Scene3D.setDim(true);
    S.closingT = CLOSING_TIME; S.result = res;
    updateHUD();
  }
  const CLOSING_TIME = 3.2;
  const SHARE_URL = 'https://techgymjp.github.io/german/'; // シェアで紹介するページ（Web 版のゲーム。GitHub Pages）
  const SHARE_TAG = '#techgym'; // シェアの文面に必ず付けるハッシュタグ（全言語）

  // ===== 画面 =====
  let overlayView = null; // 言語切替時に描き直す
  function showOverlay(html, view) { overlayView = view || null; const o = $('overlay'); o.innerHTML = html; o.classList.add('show'); }
  function hideOverlay() { overlayView = null; $('overlay').classList.remove('show'); }
  // ベスト記録：全期間と、日ごと（日替わりの台本ごと）
  const bestKey = (day) => (day ? `oktoberfest-best-${day}` : 'oktoberfest-best');
  function loadBest(day) {
    try {
      const b = JSON.parse(localStorage.getItem(bestKey(day)) || '{}');
      // ベストの初期値は0€（ロスで売上がマイナスでも、ベストはマイナスにしない）
      return { sales: Math.max(0, +b.sales || 0), guests: +b.guests || 0, played: b.sales !== undefined };
    } catch (_) { return { sales: 0, guests: 0, played: false }; }
  }
  function saveBest(b, day) { try { localStorage.setItem(bestKey(day), JSON.stringify(b)); } catch (_) { /* ignore */ } }
  // 日付は各言語の書き方で（数字は 0-9、暦は西暦）
  const fmtDay = (k) => {
    const [y, m, d] = k.split('-');
    if (I18N.lang === 'ja') return `${+m}月${+d}日`;
    try { return new Intl.DateTimeFormat(I18N.lang + '-u-nu-latn-ca-gregory', { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date(+y, +m - 1, +d)); } catch (_) { return `${y}-${m}-${d}`; }
  };

  function showResult(r) {
    const best = loadBest();
    showOverlay(`<div class="card">
      <div class="lang-switch"></div>
      <h2>${t('closed')}</h2>
      <p class="small">📅 ${t('dayLabel', { d: fmtDay(r.dayKey) })}</p>
      <div class="result">
        <div><span>${t('resGuests')}</span><b>${r.guests}</b>${r.newGuests ? `<em>${t('newBest')}</em>` : ''}</div>
        <div><span>${t('resSales')}</span><b>${r.sales}€</b>${r.newSales ? `<em>${t('newBest')}</em>` : ''}</div>
      </div>
      <p class="small">${t('resStats', r.stats)}<br>${t('resWhy', r.stats.why)}<br>${t('resUnpaid', { n: r.unpaid })}${r.rescued ? `<br>${t('resRescued', { n: r.rescued })}` : ''}</p>
      <p class="small">${t('todayBest', { g: loadBest(r.dayKey).guests, s: loadBest(r.dayKey).sales })} ／ ${t('best', { g: best.guests, s: best.sales })}</p>
      <p class="small">${t('sameDay')}</p>
      <div class="share-row">
        <button class="share" id="ov-share">📣 ${t('share')}</button>
        ${xLinkHtml()}
      </div>
      <button class="primary" id="ov-retry">${t('retry')}</button>
      <button class="secondary" id="ov-title">🏠 ${t('toTitle')}</button>
    </div>`, () => showResult(r));
    mountOverlaySwitch();
    $('ov-retry').onclick = () => startFromButton(true); // 営業を終えたあと：全画面広告を出してよい場面
    $('ov-title').onclick = () => backToTitle(true);
    // シェア：アプリは Android の共有メニュー、Web はスマホの共有メニューか文面のコピー
    const url = SHARE_URL;
    const text = t('shareText', { d: fmtDay(r.dayKey), g: r.guests, s: r.sales }) + (r.rescued ? t('shareRescued', { n: r.rescued }) : '') + ' ' + SHARE_TAG;
    // web-only:start
    const xa = $('ov-x');
    if (xa) xa.href = `https://x.com/intent/post?text=${encodeURIComponent(text + ' #OktoberfestGame')}&url=${encodeURIComponent(url)}`;
    // web-only:end
    $('ov-share').onclick = async () => {
      try {
        const nativeShare = plugin('Share');
        if (nativeShare) { await nativeShare.share({ title: t('title'), text, url, dialogTitle: t('share') }); return; }
        if (navigator.share) { await navigator.share({ title: t('title'), text, url }); return; }
        await navigator.clipboard.writeText(`${text} ${url}`);
        toast(t('copied'));
      } catch (_) { /* キャンセル等 */ }
    };
  }
  // Google Play へのリンク（Web 版のタイトル画面だけ。アプリ用のビルドではこの範囲ごと取り除く）
  function storeLinksHtml() {
    let html = '';
    // web-only:start
    if (!NATIVE) html = `<div class="store-links"><a class="storeBtn" href="https://play.google.com/store/apps/details?id=jp.techgym.german" target="_blank" rel="noopener"><span class="ic gp">▶</span><span><small>${t('storeGet')}</small><b>${t('storeName')}</b></span></a></div>`;
    // web-only:end
    return html;
  }
  // X に投稿するボタン（Web 版だけ。アプリでは共有メニューから X も選べる）
  function xLinkHtml() {
    let html = '';
    // web-only:start
    html = `<a class="share-x" id="ov-x" target="_blank" rel="noopener">𝕏 ${t('shareX')}</a>`;
    // web-only:end
    return html;
  }
  function showTitle() {
    const best = loadBest();
    const today = loadBest(todayKey());
    showOverlay(`<div class="card title-card">
      <div class="lang-switch"></div>
      <div class="logo">🍺<img src="potato.svg" alt=""><img src="sausage.svg" alt=""></div>
      <h2>${t('title')}</h2>
      <p class="tagline">${t('tagline')}</p>
      <p class="day-badge">📅 ${t('dayLabel', { d: fmtDay(todayKey()) })}</p>
      <button class="primary" id="ov-start">${t('start')}</button>
      <a class="secondary" href="howto.html">📖 ${t('howto')}</a>
      ${storeLinksHtml()}
      ${today.played ? `<p class="small">${t('todayBest', { g: today.guests, s: today.sales })}</p>` : ''}
      ${best.guests || best.sales ? `<p class="small">${t('best', { g: best.guests, s: best.sales })}</p>` : ''}
      <p class="small">${t('sameDay')}</p>
      ${has3D ? '' : `<p class="small">⚠️ ${t('no3d')}</p>`}
      <p class="legal">${window.APP_VERSION && window.APP_VERSION !== 'dev' ? `<span>${window.APP_VERSION}</span> ・ ` : ''}<a href="${t('privacyUrl')}" target="_blank" rel="noopener">${t('privacy')}</a>${ADS.privacyOptionsRequired ? ` ・ <a href="#" id="ov-adset">${t('adSettings')}</a>` : ''}</p>
    </div>`, showTitle);
    mountOverlaySwitch();
    $('ov-start').onclick = () => startFromButton(false);
    if ($('ov-adset')) $('ov-adset').onclick = (e) => { e.preventDefault(); ADS.showPrivacyOptions(); };
    if (!has3D) $('ov-start').disabled = true;
  }
  function mountOverlaySwitch() {
    I18N.mountSwitch(document.getElementById('overlay'));
  }
  I18N.onChange(() => { if (overlayView) overlayView(); });

  // ===== HUD =====
  function updateHUD() {
    const tl = Math.ceil(S.timeLeft);
    $('hud-time').textContent = `${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}`;
    $('hud-time').parentElement.classList.toggle('hurry', S.running && tl <= 30);
    $('hud-guests').textContent = S.guests;
    $('hud-money').textContent = S.sales;
    $('hud-queue').textContent = S.queue.length;
    const pop = Math.round(S.pop * 100);
    $('hud-pop').textContent = pop;
    $('hud-pop').parentElement.classList.toggle('hot', pop >= 130);
    $('hud-pop').parentElement.classList.toggle('cold', pop <= 80);
    const free = MAX_STAFF - S.staff.length;
    // 店員ごとの状態：出動中は○、待機中は疲れ具合で色分け（緑＝元気／黄／赤＝へとへと）
    $('hud-staff').innerHTML = Array.from({ length: MAX_STAFF }, (_, i) => {
      if (S.staff.some((x) => x.slot === i)) return '<i class="st out">○</i>';
      const v = S.stamina ? S.stamina[i] : 1;
      return `<i class="st ${v > 0.6 ? 'ok' : v > 0.3 ? 'mid' : 'low'}">●</i>`;
    }).join('');
    document.querySelectorAll('.act').forEach((b) => { b.disabled = free <= 0 || !S.running; });
  }

  // ===== 描画（3D＋2Dオーバーレイ） =====
  const idleStaff = [];
  function sync3D() {
    Scene3D.beginFrame();
    for (const tb of TABLES) Scene3D.syncTable(tb, isSipping);
    for (const c of S.customers) {
      const seated = c.state === 'seated' || c.state === 'done';
      const thirsty = c.state === 'seated' && !c.hasBeer;
      const angry = c.angry || (thirsty && c.thirst / c.thirstMax < 0.3);
      Scene3D.syncPerson(c, c.look, {
        seated, faceZ: seated ? (c.seat.y < c.table.y ? 1 : -1) : undefined,
        sip: isSipping(c), level: c.level,
        mood: angry ? 'angry' : thirsty ? 'meh' : (c.state === 'done' || c.hasBeer) ? 'happy' : null,
        flush: c.angry ? 0.95 : c.drunk * 0.12 + (c.hasBeer ? 0.05 : 0),
      }, S.time);
    }
    for (let i = 0; i < MAX_STAFF; i++) {
      const s = S.staff.find((x) => x.slot === i);
      if (s) {
        let tray = null;
        if (s.item === 'check') tray = s.job === 'check' ? { item: 'check', count: 1 } : null;
        else if (s.count > 0 && s.state !== 'prep') tray = { item: s.item, count: s.count };
        Scene3D.syncPerson(s, STAFF_LOOKS[i], { tray, mood: 'happy', faceCounter: s.state === 'prep', navy: s.item === 'check' }, S.time);
      } else {
        const h = STAFF_HOME[i];
        const idle = idleStaff[i] || (idleStaff[i] = { x: h.x, y: h.y, moving: false, bob: i });
        idle.x = h.x; idle.y = h.y;
        Scene3D.syncPerson(idle, STAFF_LOOKS[i], { faceZ: 1, mood: null }, S.time);
      }
    }
    Scene3D.syncCounter(S.staff.filter((s) => s.state === 'prep').map((s) => ({ x: s.home.x, y: s.home.y, item: s.item, shown: s.shown })));
    Scene3D.endFrame();
    Scene3D.render();
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function bar(x, y, w, h, ratio) {
    ratio = Math.max(0, Math.min(1, ratio));
    octx.fillStyle = 'rgba(0,0,0,.6)'; roundRect(octx, x - 1.5, y - 1.5, w + 3, h + 3, 3); octx.fill();
    octx.fillStyle = ratio > 0.5 ? '#5fd35f' : ratio > 0.25 ? '#f4c13f' : '#e94a3a';
    roundRect(octx, x, y, Math.max(1, w * ratio), h, 2); octx.fill();
  }
  function emoji(ch, x, y, size) {
    octx.font = `${size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
    octx.textAlign = 'center'; octx.textBaseline = 'middle';
    octx.fillText(ch, x, y);
  }
  function renderOverlay() {
    const w = cv.clientWidth, h = cv.clientHeight;
    octx.clearRect(0, 0, w, h);
    if (!has3D) return;
    const k = Math.max(0.75, Math.min(1.3, w / 900)); // 表示サイズに合わせた文字の大きさ
    const P = (x, y, hh) => Scene3D.project(x, y, hh);
    // 客の頭上にはオーダーもゲージも出さない（様子は3Dの表情・ジョッキで読み取る）
    // テーブル：会計待ち・片付けが必要
    for (const tb of TABLES) {
      if (tb.wantsCheck) {
        const p = P(tb.x, tb.y, 2.9);
        const pulse = 1 + Math.sin(S.time * 6) * 0.06;
        octx.save(); octx.translate(p.x, p.y); octx.scale(pulse * k, pulse * k);
        octx.fillStyle = 'rgba(255,255,255,.95)'; roundRect(octx, -42, -18, 84, 34, 12); octx.fill();
        octx.strokeStyle = tb.checkBy ? '#2a7fd4' : '#3a9a3a'; octx.lineWidth = 3; octx.stroke();
        emoji('💶', -20, -1, 20);
        octx.fillStyle = '#333'; octx.font = 'bold 15px sans-serif'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        octx.fillText(`${Math.round(tb.bill)}€`, 14, 0);
        octx.restore();
      } else if (clearables(tb) && (freeSpace(tb) < 3 || tb.plates.some(isStale))) {
        const p = P(tb.x + 70, tb.y, 2.4);
        emoji('🧹', p.x, p.y, 16 * k);
      }
    }
    // 疲れている店員に💦
    for (let i = 0; i < MAX_STAFF; i++) {
      if (S.stamina[i] > 0.4) continue;
      const s = S.staff.find((x) => x.slot === i) || { x: STAFF_HOME[i].x, y: STAFF_HOME[i].y };
      const p = P(s.x, s.y, 4.0);
      emoji('💦', p.x + 20 * k, p.y - 6 * k + Math.sin(S.time * 8 + i) * 2, (S.stamina[i] < 0.2 ? 18 : 14) * k);
    }
    // スタッフの持ち数
    for (const s of S.staff) {
      if (s.item === 'check' || s.count <= 0 || s.state === 'prep') continue;
      const p = P(s.x, s.y, 4.4);
      octx.fillStyle = 'rgba(0,0,0,.75)'; roundRect(octx, p.x - 16 * k, p.y - 10 * k, 32 * k, 20 * k, 9 * k); octx.fill();
      octx.fillStyle = '#fff'; octx.font = `bold ${13 * k}px sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
      octx.direction = 'ltr'; // アラビア語（右から左）でも「×3」の向きのまま
      octx.fillText(`×${s.count}`, p.x, p.y + 1);
      octx.direction = 'inherit';
    }
    // 怒って帰るお客さんの頭上に💢
    for (const c of S.customers) {
      if (!c.angry || c.state !== 'leaving') continue;
      const p = P(c.x, c.y, 4.0);
      const s2 = 1 + Math.abs(Math.sin(S.time * 10 + c.bob)) * 0.25;
      emoji('💢', p.x + 10 * k, p.y - 4 * k, 22 * k * s2);
    }
    // 浮かぶ文字（重ならないよう、ぶつかるものは上へずらす）
    const placed = [];
    for (const tb of TABLES) if (tb.wantsCheck) { const p = P(tb.x, tb.y, 2.9); placed.push({ x0: p.x - 46 * k, x1: p.x + 46 * k, y0: p.y - 20 * k, y1: p.y + 18 * k }); }
    const order = [...S.effects].sort((a, b) => b.life - a.life); // 新しい文字ほど元の位置を優先
    for (const e of order) {
      const p = P(e.x, e.y, e.h);
      const age = 1 - e.life / e.max;
      octx.globalAlpha = Math.min(1, e.life / e.max * 1.8);
      octx.font = `bold ${e.size * k}px sans-serif, "Noto Color Emoji"`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
      const tw = octx.measureText(e.text).width, th = e.size * k * 1.15;
      let y = p.y - age * 40 * k;
      for (let tries = 0; tries < 8; tries++) {
        const hit = placed.find((r) => p.x - tw / 2 < r.x1 && p.x + tw / 2 > r.x0 && y - th / 2 < r.y1 && y + th / 2 > r.y0);
        if (!hit) break;
        y = hit.y0 - th / 2 - 2;
      }
      placed.push({ x0: p.x - tw / 2, x1: p.x + tw / 2, y0: y - th / 2, y1: y + th / 2 });
      const x = p.x + (e.shake ? Math.sin(S.time * 55) * 3 * k * (1 - age) : 0);
      octx.lineWidth = 4; octx.strokeStyle = 'rgba(0,0,0,.7)'; octx.strokeText(e.text, x, y);
      octx.fillStyle = e.color; octx.fillText(e.text, x, y);
      octx.globalAlpha = 1;
    }
    // 怒って帰ったときに画面のふちを赤く光らせる
    if (S.flash > 0) {
      const a = Math.min(1, S.flash / 0.5);
      const g = octx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.22, w / 2, h / 2, Math.max(w, h) * 0.62);
      g.addColorStop(0, 'rgba(230,25,15,0)'); g.addColorStop(1, `rgba(230,25,15,${0.75 * a})`);
      octx.fillStyle = g; octx.fillRect(0, 0, w, h);
    }
    // 閉店10秒前のカウントダウン（大きな数字）
    if (S.running && S.timeLeft <= 10 && S.timeLeft > 0) {
      const n = Math.ceil(S.timeLeft), f = S.timeLeft - Math.floor(S.timeLeft);
      const sc = 1 + f * 0.45, a = 0.7 + (1 - f) * 0.3;
      octx.save(); octx.globalAlpha = a; octx.translate(w / 2, h * 0.42); octx.scale(sc, sc);
      octx.font = `900 ${Math.round(Math.min(w, h) * 0.22)}px sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
      octx.lineWidth = 10; octx.strokeStyle = 'rgba(0,0,0,.55)'; octx.strokeText(String(n), 0, 0);
      octx.fillStyle = n <= 3 ? '#ff5a4a' : '#ffe08a'; octx.fillText(String(n), 0, 0);
      octx.restore();
    }
    // 閉店の演出：店内を暗くして大きく「閉店！」
    if (S.closingT > 0) {
      const p = 1 - S.closingT / CLOSING_TIME;
      octx.fillStyle = `rgba(10,5,0,${Math.min(0.55, p * 1.6)})`; octx.fillRect(0, 0, w, h);
      const sc = Math.min(1, p * 4) * (1 + Math.sin(Math.min(1, p * 4) * Math.PI) * 0.15);
      octx.save(); octx.translate(w / 2, h * 0.45); octx.scale(sc, sc);
      const msg = /feierabend/i.test(t('closedBig')) || I18N.lang === 'ar' ? `🔔 ${t('closedBig')}` : `🔔 ${t('closedBig')} Feierabend!`;
      const fs = Math.round(Math.min(w * 0.08, h * 0.12));
      octx.font = `900 ${fs}px sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
      const bw = octx.measureText(msg).width + fs;
      octx.fillStyle = 'rgba(122,26,44,.92)'; roundRect(octx, -bw / 2, -fs * 0.9, bw, fs * 1.8, fs * 0.4); octx.fill();
      octx.lineWidth = 4; octx.strokeStyle = '#f4b63f'; octx.stroke();
      octx.fillStyle = '#fff6dc'; octx.fillText(msg, 0, 4);
      octx.restore();
    }
    if (S.paused && S.running) {
      octx.fillStyle = 'rgba(0,0,0,.45)'; octx.fillRect(0, 0, w, h);
      octx.fillStyle = '#fff'; octx.font = 'bold 36px sans-serif'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
      octx.fillText(t('paused'), w / 2, h / 2);
    }
  }

  // ===== ループ =====
  let last = performance.now(), hudTimer = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S.running && !S.paused) { update(dt); updateRescue(dt); }
    updateBanner();
    if (S.closingT > 0) {
      S.closingT -= dt; S.time += dt;
      if (S.closingT <= 0) { if (has3D) Scene3D.setDim(false); showResult(S.result); }
    }
    hudTimer -= dt;
    if (hudTimer <= 0) { updateHUD(); hudTimer = 0.1; }
    if (has3D) sync3D();
    renderOverlay();
    requestAnimationFrame(frame);
  }

  // ===== 入力 =====
  document.querySelectorAll('.act').forEach((b) => b.addEventListener('click', () => dispatch(b.dataset.item)));
  const KEYMAP = { '1': 'beer', '2': 'potato', '3': 'sausage', '4': 'check' };
  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.key]) { dispatch(KEYMAP[e.key]); return; }
    if (e.key === 'p' || e.key === 'P') togglePause();
  });
  // 一時停止：メニュー（再開／タイトルへ）を出す。再開とタイトルへは全画面広告のあと（アプリのみ）
  function pauseGame() {
    if (!S.running || S.paused) return;
    S.paused = true;
    $('btn-pause').textContent = '▶';
    BGM.stop();
    updatePauseMenu();
  }
  function resumeGame() {
    if (!S.running || !S.paused || S.adPause || adBusy) return;
    S.paused = false;
    $('btn-pause').textContent = '⏸';
    BGM.start();
    updatePauseMenu();
  }
  function togglePause() { if (S.paused) resumeGame(); else pauseGame(); }
  function updatePauseMenu() {
    const show = S.running && S.paused && !S.adPause && !adBusy;
    $('pauseMenu').hidden = !show;
  }
  $('btn-pause').onclick = togglePause;
  $('pause-resume').onclick = resumeGame;
  $('pause-title').onclick = () => backToTitle(false);
  // Android の戻るボタン：プレイ中は一時停止（一時停止中なら再開）、タイトル・結果画面ではアプリを閉じる
  if (plugin('App')) {
    plugin('App').addListener('backButton', () => {
      if (adBusy || ADS.showing) return;
      if (!S.running) { if (S.closingT <= 0) plugin('App').exitApp(); }
      else if (S.paused) resumeGame();
      else pauseGame();
    });
  }
  // バナー広告：タイトル・結果の画面だけ（中身の少ない一時停止メニュー・プレイ中・閉店の演出中は出さない）
  function updateBanner() {
    if (adBusy || preparing) { ADS.setBanner(false); return; } // 全画面広告の前後と開店準備中はバナーを出さない（ちらつき防止）
    const overlayOpen = $('overlay').classList.contains('show');
    ADS.setBanner(overlayOpen);
  }
  ADS.initDone.then(() => { if (overlayView === showTitle) showTitle(); }); // 「広告の設定」が必要な地域ならタイトルに出す
  $('btn-sound').onclick = () => {
    Sound.on = !Sound.on;
    $('btn-sound').textContent = Sound.on ? '🔊' : '🔇';
    if (!Sound.on) BGM.stop(); else if (S.running && !S.paused) BGM.start();
  };
  // 別のアプリに切り替えたら一時停止して音も止める（広告の表示中は広告側が音を止めている）
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (S.running && !S.paused) pauseGame(); window.AppAudio.suspend(); }
    else if (!ADS.showing) window.AppAudio.resume();
  });
  // 画面サイズ・向きの変化
  if (window.ResizeObserver) new ResizeObserver(() => resizeCanvases()).observe(cv);
  window.addEventListener('resize', () => { if (!S.running) applyLayout(); else resizeCanvases(); });

  // web-only:start
  // テスト用フック（Web 版だけ。アプリ用のビルドでは取り除く）
  window.__game = {
    get state() { return S; }, get TABLES() { return TABLES; }, get portrait() { return PORTRAIT; }, get spd() { return SPD; },
    dispatch, ITEMS, step: (dt) => update(dt),
    setDay: (k) => { forcedDay = k; }, buildDay, start: () => startGame(),
  };
  // web-only:end

  S = newState();
  applyLayout(true);
  updateHUD();
  showTitle();
  requestAnimationFrame(frame);
})();
