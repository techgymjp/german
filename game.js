'use strict';
/*
 * オクトーバーフェスト — ドイツのビアパブを舞台にした接客タワーディフェンス
 * - 4人席のテーブルが6卓
 * - ボタン（ビール/ポテト/ソーセージ/会計）でスタッフを送り出す
 * - スタッフは同時に4人まで。持てる数だけ持って店内を回り、欲しがっている客に配る
 */
(() => {
  // ===== 設定 =====
  const W = 960, H = 640;
  const MAX_STAFF = 4;
  const GAME_TIME = 180;        // 秒：持ち時間3分で閉店
  const TREND_MIN = 25, TREND_MAX = 45; // 秒：ソーセージ/ポテトの流行が切り替わる間隔
  const TREND_BIAS = 0.8;       // 流行中の料理が頼まれる確率
  const ITEMS = {
    beer:    { name: 'ビール',     icon: '🍺', price: 6, carry: 8 },
    potato:  { name: 'ポテト',     icon: '🍟', price: 4, carry: 3 },
    sausage: { name: 'ソーセージ', icon: '🌭', price: 5, carry: 3 },
    check:   { name: '会計',       icon: '💶', price: 0, carry: Infinity },
  };
  const STAFF_SPEED = 150;      // px/s
  const CUST_SPEED = 110;
  const ITEM_PATIENCE = 26;     // 秒：注文を待てる時間
  const CHECK_PATIENCE = 22;    // 秒：会計を待てる時間
  const QUEUE_PATIENCE = 40;    // 秒：入口で席を待てる時間
  const ROAM_IDLE = 4;          // 秒：配る相手がいないときに店内を回ってから戻るまで
  const SERVE_TIME = 0.35;      // 秒：1人に渡す時間
  const FOOD_PATIENCE = 18;     // 秒：食べ物を待つ時間（過ぎると諦める）
  const PACE_DECAY = 0.78;      // ジョッキ1杯ごとに飲むペースが落ちる
  const PACE_FOOD = 0.6;        // これを下回ると食べ物を欲しがる
  const PACE_DONE = 0.32;       // これを下回るともう頼まない
  const PACE_FOOD_BOOST = 0.45; // 食べ物でペースが回復
  const PACE_MAX = 1.1;

  const AISLE_Y = 320;
  const DOOR = { x: 905, y: 30 };
  const BAR_FRONT_X = 160;
  const SHIRTS = ['#e9573f', '#3bafda', '#8cc152', '#f6bb42', '#967adc', '#d770ad', '#37bc9b', '#ffffff', '#434a54'];
  const SKINS = ['#f6d1ad', '#eab98d', '#c98e5f', '#8d5a3b', '#fbe0c8'];
  const HAIRS = ['#3b2314', '#7a4a21', '#d9a441', '#1c1c1c', '#b0472a', '#9a9a9a'];


  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  const $ = (id) => document.getElementById(id);

  // ===== レイアウト =====
  const TABLES = [];
  [185, 455].forEach((y, r) => {
    [330, 530, 730].forEach((x, c) => {
      TABLES.push({
        id: r * 3 + c + 1, x, y, w: 130, h: 62,
        seats: [
          { x: x - 35, y: y - 58, cust: null }, { x: x + 35, y: y - 58, cust: null },
          { x: x - 35, y: y + 58, cust: null }, { x: x + 35, y: y + 58, cust: null },
        ],
        group: null, wantsCheck: false, checkPat: 0, checkMax: CHECK_PATIENCE, bill: 0,
        service: { x: x - 100, y },
      });
    });
  });
  const STAFF_HOME = [210, 280, 360, 430].map((y) => ({ x: BAR_FRONT_X, y }));
  const QUEUE_SPOTS = [0, 1, 2, 3].map((i) => ({ x: 900, y: 100 + i * 55 }));

  // ===== 状態 =====
  let S;
  function newState() {
    return {
      timeLeft: GAME_TIME, sales: 0, guests: 0,
      time: 0, paused: false, running: false,
      customers: [], groups: [], queue: [], staff: [], effects: [],
      spawnTimer: 0, groupsCome: 0, trend: 'sausage', trendTimer: 0,
      stats: { served: 0, angry: 0, paid: 0, dine: 0 },
    };
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function pickWeighted(items, weights) {
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  }
  const staffSpeed = () => STAFF_SPEED;
  const patienceMul = () => 1;
  const priceOf = (item) => ITEMS[item].price;

  // 通路を経由する経路
  function routeTo(from, to) {
    return [{ x: from.x, y: AISLE_Y }, { x: to.x, y: AISLE_Y }, { x: to.x, y: to.y }];
  }
  function stepPath(e, dt, speed) {
    let rem = speed * dt;
    while (rem > 0 && e.path.length) {
      const p = e.path[0];
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.5) e.face = dx < 0 ? -1 : 1;
      if (d <= rem) { e.x = p.x; e.y = p.y; e.path.shift(); rem -= d; }
      else { e.x += dx / d * rem; e.y += dy / d * rem; rem = 0; }
    }
    e.moving = e.path.length > 0;
    return !e.moving;
  }

  // ===== 演出 =====
  function floatText(x, y, text, color = '#fff', size = 18) {
    S.effects.push({ x, y, text, color, size, life: 1.4, max: 1.4 });
  }
  let toastTimer = 0;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
  }

  // ===== サウンド =====
  const Sound = {
    ac: null, on: true,
    tone(freq, dur = 0.12, type = 'square', vol = 0.06, delay = 0) {
      if (!this.on) return;
      try {
        this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
        const t = this.ac.currentTime + delay;
        const o = this.ac.createOscillator(), g = this.ac.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(this.ac.destination); o.start(t); o.stop(t + dur);
      } catch (_) { /* 音が出なくてもゲームは続ける */ }
    },
    send() { this.tone(523, 0.08); this.tone(784, 0.1, 'square', 0.05, 0.07); },
    serve() { this.tone(880, 0.07, 'triangle', 0.08); },
    coin() { this.tone(988, 0.08, 'square', 0.05); this.tone(1319, 0.15, 'square', 0.05, 0.08); },
    angry() { this.tone(180, 0.25, 'sawtooth', 0.06); },
    open() { [262, 330, 392, 523].forEach((f, i) => this.tone(f, 0.15, 'square', 0.05, i * 0.12)); },
  };

  // ===== 客 =====
  function makeGroup() {
    const late = Math.min(1, S.time / GAME_TIME);
    const size = pickWeighted([2, 3, 4], [0.45 - 0.2 * late, 0.3, 0.25 + 0.2 * late]);
    const g = { members: [], table: null, queuePat: QUEUE_PATIENCE, queueMax: QUEUE_PATIENCE, done: false };
    for (let i = 0; i < size; i++) {
      const c = {
        group: g, x: DOOR.x + rand(-8, 8), y: DOOR.y, path: [], face: -1, moving: false,
        state: 'queue', want: null, patience: 0, patMax: 1, spent: 0,
        // ビールの進み具合：最初は勢いよく飲み、だんだん鈍る。食べ物で回復
        beersLeft: randi(3, 5), foodLeft: randi(1, 2), pace: 1, drinkTimer: 0, drinkMax: 1,
        food: null, foodTimer: 0, firstBeer: true,
        seat: null, table: null, reservedBy: null, bob: Math.random() * 6,
        shirt: pick(SHIRTS), skin: pick(SKINS), hair: pick(HAIRS), hat: Math.random() < 0.3,
      };
      g.members.push(c); S.customers.push(c);
    }
    S.groups.push(g);
    S.queue.push(g);
    layoutQueue();
  }
  function layoutQueue() {
    S.queue.forEach((g, i) => {
      const spot = QUEUE_SPOTS[Math.min(i, QUEUE_SPOTS.length - 1)];
      g.members.forEach((c, k) => {
        c.path = [{ x: spot.x + (k % 2 ? 14 : -14), y: spot.y + (k > 1 ? 16 : -6) }];
      });
    });
  }
  function seatGroup(g, t) {
    t.group = g; t.bill = 0; t.wantsCheck = false; g.table = t;
    g.members.forEach((c, i) => {
      const seat = t.seats[i];
      seat.cust = c; c.seat = seat; c.table = t; c.state = 'walkIn';
      const side = t.x + 100;
      c.path = [{ x: c.x, y: AISLE_Y }, { x: side, y: AISLE_Y }, { x: side, y: seat.y }, { x: seat.x, y: seat.y }];
    });
  }
  function leave(c) {
    if (c.seat) c.seat.cust = null;
    const t = c.table;
    c.state = 'leaving'; c.want = null; c.reservedBy = null;
    const from = { x: c.x, y: c.y };
    if (t) {
      const side = t.x + 100;
      c.path = [{ x: side, y: from.y }, { x: side, y: AISLE_Y }, { x: DOOR.x, y: AISLE_Y }, { x: DOOR.x, y: DOOR.y - 40 }];
    } else {
      c.path = [{ x: DOOR.x, y: DOOR.y - 40 }];
    }
  }
  // 次に何を頼むか（ジョッキが空いたタイミングで呼ばれる）
  function nextOrder(c) {
    if (c.beersLeft <= 0 || c.pace < PACE_DONE) { finish(c); return; }
    // ビールが進まなくなってきたら食べ物を欲しがる
    if (c.pace < PACE_FOOD && c.foodLeft > 0 && !c.food) {
      const other = S.trend === 'sausage' ? 'potato' : 'sausage';
      c.want = Math.random() < TREND_BIAS ? S.trend : other;
    } else {
      c.want = 'beer';
    }
    c.patMax = (c.want === 'beer' ? ITEM_PATIENCE : FOOD_PATIENCE) * patienceMul() * rand(0.9, 1.15);
    if (c.firstBeer) c.patMax *= 1.3;
    c.patience = c.patMax;
    c.state = 'waiting';
  }
  function finish(c) {
    c.want = null; c.state = 'done';
    floatText(c.x, c.y - 34, 'もう十分！', '#cfe8ff', 13);
  }
  function startDrinking(c) {
    c.state = 'drinking';
    c.drinkMax = rand(3.5, 5) / c.pace;
    c.drinkTimer = c.drinkMax;
  }
  // 食べ物を待ちきれなかった：怒りはしないがビールの勢いは戻らない
  function giveUpFood(c) {
    c.foodLeft -= 1; c.reservedBy = null;
    floatText(c.x, c.y - 34, '…まあいいか', '#e0d0b0', 13);
    c.want = null;
    if (c.beersLeft > 0) { c.want = 'beer'; c.patMax = ITEM_PATIENCE * patienceMul(); c.patience = c.patMax; }
    else finish(c);
  }
  function angryLeave(c) {
    const t = c.table;
    if (t) t.bill -= c.spent;
    S.stats.angry++;
    floatText(c.x, c.y - 30, '😠 もう帰る！', '#ff6b5b', 16);
    Sound.angry();
    leave(c);
    if (t) checkTableAfterLeave(t);
  }
  function checkTableAfterLeave(t) {
    const seated = t.seats.filter((s) => s.cust);
    if (!seated.length) freeTable(t);
  }
  function freeTable(t) {
    if (t.group) t.group.done = true;
    t.group = null; t.wantsCheck = false; t.bill = 0;
    t.seats.forEach((s) => { s.cust = null; });
  }

  // ===== スタッフ =====
  function dispatch(item) {
    if (!S.running || S.paused) return;
    if (S.staff.length >= MAX_STAFF) { toast('スタッフが全員出払っています！'); return; }
    const used = new Set(S.staff.map((s) => s.slot));
    let slot = 0; while (used.has(slot)) slot++;
    const home = STAFF_HOME[slot];
    S.staff.push({
      slot, item, count: ITEMS[item].carry, x: home.x, y: home.y, home, path: [], face: 1, moving: false,
      state: 'seek', target: null, reserved: [], idle: 0, timer: 0, roamIdx: randi(0, 5),
      look: slot % 2 === 0 ? 'dirndl' : 'lederhosen',
    });
    Sound.send();
    updateHUD();
  }
  // その品を待っている（まだ誰も担当していない）客
  function wantsItem(c, item) {
    return c.state === 'waiting' && c.want === item && !c.reservedBy;
  }
  function findTarget(s) {
    let best = null, bestD = Infinity;
    for (const t of TABLES) {
      if (!t.group) continue;
      let ok = false;
      if (s.item === 'check') ok = t.wantsCheck && !t.checkBy;
      else ok = t.seats.some((seat) => seat.cust && wantsItem(seat.cust, s.item));
      if (!ok) continue;
      const d = Math.abs(t.service.x - s.x) + Math.abs(AISLE_Y - s.y) + Math.abs(t.service.y - AISLE_Y);
      if (d < bestD) { bestD = d; best = t; }
    }
    return best;
  }
  function reserve(s, t) {
    s.target = t; s.reserved = [];
    if (s.item === 'check') { t.checkBy = s; }
    else {
      for (const seat of t.seats) {
        if (s.reserved.length >= s.count) break;
        if (seat.cust && wantsItem(seat.cust, s.item)) { seat.cust.reservedBy = s; s.reserved.push(seat.cust); }
      }
    }
    s.path = routeTo(s, t.service);
    s.state = 'go';
  }
  function releaseReservations(s) {
    s.reserved.forEach((c) => { if (c.reservedBy === s) c.reservedBy = null; });
    s.reserved = [];
    if (s.target && s.target.checkBy === s) s.target.checkBy = null;
    s.target = null;
  }
  function goHome(s) {
    releaseReservations(s);
    s.state = 'return';
    s.path = routeTo(s, s.home);
  }
  function updateStaff(s, dt) {
    switch (s.state) {
      case 'seek': {
        if (s.count <= 0) { goHome(s); break; }
        const t = findTarget(s);
        if (t) { s.idle = 0; reserve(s, t); break; }
        // 配る相手がいない → 店内を回って待つ
        s.idle += dt;
        if (s.idle > ROAM_IDLE) { goHome(s); break; }
        s.roamIdx = (s.roamIdx + 1) % TABLES.length;
        s.path = routeTo(s, TABLES[s.roamIdx].service);
        s.state = 'roam';
        break;
      }
      case 'roam': {
        s.idle += dt;
        if (findTarget(s)) { s.path = []; s.state = 'seek'; break; }
        if (stepPath(s, dt, staffSpeed())) s.state = 'seek';
        break;
      }
      case 'go': {
        if (!s.target) { releaseReservations(s); s.state = 'seek'; break; }
        // 担当客がいなくなったら探し直す
        if (s.item !== 'check') s.reserved = s.reserved.filter((c) => c.state === 'waiting' && c.reservedBy === s);
        else if (!s.target.wantsCheck) { releaseReservations(s); s.state = 'seek'; break; }
        if (s.item !== 'check' && !s.reserved.length) { releaseReservations(s); s.state = 'seek'; break; }
        if (stepPath(s, dt, staffSpeed())) { s.state = 'serve'; s.timer = SERVE_TIME; }
        break;
      }
      case 'serve': {
        if (!s.target) { releaseReservations(s); s.state = 'seek'; break; }
        s.timer -= dt;
        if (s.timer > 0) break;
        if (s.item === 'check') {
          collectCheck(s.target);
          releaseReservations(s);
          s.state = 'seek';
          break;
        }
        const c = s.reserved.shift();
        if (c && c.state === 'waiting' && c.want === s.item) serveCustomer(c, s);
        else if (c) c.reservedBy = null;
        if (s.reserved.length && s.count > 0) { s.timer = SERVE_TIME; break; }
        releaseReservations(s);
        s.state = 'seek';
        break;
      }
      case 'return': {
        if (s.count > 0 && findTarget(s)) { s.state = 'seek'; s.idle = 0; break; }
        if (stepPath(s, dt, staffSpeed())) s.state = 'gone';
        break;
      }
    }
  }
  function serveCustomer(c, s) {
    const price = priceOf(c.want);
    c.spent += price; c.table.bill += price;
    s.count -= 1;
    c.reservedBy = null;
    const item = c.want;
    c.want = null;
    S.stats.served++;
    if (item === 'beer') {
      c.beersLeft -= 1; c.firstBeer = false;
      startDrinking(c);
      floatText(c.x, c.y - 34, '🍺 Prost!', '#fff6c2', 14);
    } else {
      // 食べ物を置くとビールが捗る
      c.food = item; c.foodTimer = rand(14, 20); c.foodLeft -= 1;
      c.pace = Math.min(PACE_MAX, c.pace + PACE_FOOD_BOOST);
      c.beersLeft += 1;
      floatText(c.x, c.y - 34, ITEMS[item].icon + ' ビールが進む！', '#fff6c2', 14);
      nextOrder(c);
    }
    Sound.serve();
  }
  function collectCheck(t) {
    if (!t.group || !t.wantsCheck) return;
    const tipRate = Math.max(0, t.checkPat / t.checkMax);
    const tip = Math.round(t.bill * 0.25 * tipRate);
    const total = t.bill + tip;
    const guests = t.seats.filter((seat) => seat.cust).length;
    S.sales += total; S.guests += guests; S.stats.paid++;
    floatText(t.x, t.y - 10, `+${total}€` + (tip ? ` (チップ${tip})` : ''), '#ffe066', 20);
    Sound.coin();
    t.seats.forEach((seat) => { if (seat.cust) leave(seat.cust); });
    freeTable(t);
  }

  // ===== 営業（3分間） =====
  function startGame() {
    S = newState();
    TABLES.forEach((t) => { freeTable(t); t.checkBy = null; });
    S.running = true;
    S.spawnTimer = 0.3;
    newTrend(true);
    hideOverlay();
    Sound.open();
    toast('開店！ 閉店まで3分');
    updateHUD();
  }
  // 時間が経つほど来店ペースが上がる
  function spawnInterval() {
    const p = 1 - S.timeLeft / GAME_TIME;
    if (S.groupsCome < 3) return 1.5;
    return (11 - 4 * p) * rand(0.75, 1.25);
  }
  // ソーセージが出る時間帯／ポテトが出る時間帯
  function newTrend(first) {
    S.trend = first ? pick(['sausage', 'potato']) : (S.trend === 'sausage' ? 'potato' : 'sausage');
    S.trendTimer = rand(TREND_MIN, TREND_MAX);
  }

  function update(dt) {
    S.time += dt;
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) { S.timeLeft = 0; closeShop(); return; }
    S.trendTimer -= dt;
    if (S.trendTimer <= 0) newTrend(false);
    // 来店（入口の行列が長すぎるときは様子見）
    S.spawnTimer -= dt;
    if (S.spawnTimer <= 0) {
      if (S.queue.length < QUEUE_SPOTS.length) { makeGroup(); S.groupsCome++; }
      S.spawnTimer = spawnInterval();
    }
    // 空いたテーブルへ案内
    while (S.queue.length) {
      const t = TABLES.find((tb) => !tb.group);
      if (!t) break;
      seatGroup(S.queue.shift(), t);
      layoutQueue();
    }
    // 入口で待ちくたびれる
    for (let i = S.queue.length - 1; i >= 0; i--) {
      const g = S.queue[i];
      g.queuePat -= dt;
      if (g.queuePat <= 0) {
        S.queue.splice(i, 1); g.done = true;
        S.stats.angry += g.members.length;
        floatText(g.members[0].x - 40, g.members[0].y, '😠 満席かよ！', '#ff6b5b', 16);
        Sound.angry();
        g.members.forEach((c) => leave(c));
        layoutQueue();
      }
    }
    // 客
    for (const c of S.customers) {
      if (c.food) { c.foodTimer -= dt; if (c.foodTimer <= 0) c.food = null; }
      switch (c.state) {
        case 'queue': stepPath(c, dt, CUST_SPEED); break;
        case 'walkIn':
          if (stepPath(c, dt, CUST_SPEED)) { c.face = c.seat.y < c.table.y ? 1 : -1; nextOrder(c); }
          break;
        case 'waiting':
          c.patience -= dt;
          if (c.patience <= 0) { if (c.want === 'beer') angryLeave(c); else giveUpFood(c); }
          break;
        case 'drinking':
          c.drinkTimer -= dt * (c.food ? 1.25 : 1);
          if (c.drinkTimer <= 0) { c.pace *= PACE_DECAY; nextOrder(c); }
          break;
        case 'leaving':
          if (stepPath(c, dt, CUST_SPEED * 1.2)) c.state = 'gone';
          break;
      }
    }
    S.customers = S.customers.filter((c) => c.state !== 'gone');
    // テーブル：全員もう頼まなくなったら会計待ち
    for (const t of TABLES) {
      if (!t.group) continue;
      const seated = t.seats.filter((s) => s.cust).map((s) => s.cust);
      if (!t.wantsCheck && seated.length && seated.every((c) => c.state === 'done')) {
        if (t.bill <= 0) { seated.forEach(leave); freeTable(t); continue; }
        t.wantsCheck = true; t.checkMax = CHECK_PATIENCE; t.checkPat = t.checkMax;
        floatText(t.x, t.y - 20, 'お会計！', '#bdf7b7', 16);
      }
      if (t.wantsCheck) {
        t.checkPat -= dt;
        if (t.checkPat <= 0) {
          S.stats.angry += seated.length; S.stats.dine++;
          floatText(t.x, t.y - 10, `食い逃げ！ -${t.bill}€`, '#ff6b5b', 18);
          Sound.angry();
          if (t.checkBy) releaseReservations(t.checkBy);
          seated.forEach(leave);
          freeTable(t);
        }
      }
    }
    // スタッフ
    for (const s of S.staff) updateStaff(s, dt);
    S.staff = S.staff.filter((s) => s.state !== 'gone');
    // 演出
    for (const e of S.effects) { e.life -= dt; e.y -= 26 * dt; }
    S.effects = S.effects.filter((e) => e.life > 0);
  }

  function closeShop() {
    S.running = false;
    const unpaid = TABLES.reduce((a, t) => a + (t.group ? t.bill : 0), 0);
    const best = loadBest();
    const newSales = S.sales > best.sales, newGuests = S.guests > best.guests;
    saveBest({ sales: Math.max(best.sales, S.sales), guests: Math.max(best.guests, S.guests) });
    Sound.open();
    showOverlay(`<div class="card">
      <h2>🔔 閉店！ Feierabend!</h2>
      <p>会計した客数 <span class="big">${S.guests}人</span>${newGuests ? ' 🏆自己ベスト！' : ''}</p>
      <p>売上 <span class="big">${S.sales}€</span>${newSales ? ' 🏆自己ベスト！' : ''}</p>
      <p style="font-size:13px">配膳 ${S.stats.served}品 ・ 会計 ${S.stats.paid}卓 ・ 怒って帰った ${S.stats.angry}人 ・ 食い逃げ ${S.stats.dine}卓<br>
      閉店時に未会計だった分: ${unpaid}€</p>
      <p style="font-size:13px">ベスト: ${Math.max(best.guests, S.guests)}人 ／ ${Math.max(best.sales, S.sales)}€</p>
      <button class="primary" id="ov-retry">もう一度営業する</button>
    </div>`);
    $('ov-retry').onclick = startGame;
    updateHUD();
  }

  // ===== 画面 =====
  function showOverlay(html) { const o = $('overlay'); o.innerHTML = html; o.classList.add('show'); }
  function hideOverlay() { $('overlay').classList.remove('show'); }
  function loadBest() {
    try { const b = JSON.parse(localStorage.getItem('oktoberfest-best') || '{}'); return { sales: +b.sales || 0, guests: +b.guests || 0 }; }
    catch (_) { return { sales: 0, guests: 0 }; }
  }
  function saveBest(b) { try { localStorage.setItem('oktoberfest-best', JSON.stringify(b)); } catch (_) { /* ignore */ } }

  function showTitle() {
    const best = loadBest();
    showOverlay(`<div class="card">
      <h2>🍺 オクトーバーフェスト 🥨</h2>
      <p>ここはドイツのビアパブ。<b>閉店まで3分</b>、何人のお客さんを会計まで導けるか！</p>
      <ul>
        <li>4人席のテーブルが <b>6卓</b>。お客さんは2〜4人組でやってきます。</li>
        <li>ボタンを押すとスタッフが出発。<b>ビールは一度に8杯</b>、ポテト・ソーセージは<b>3皿</b>持って店内を回り、欲しがっているお客さんに配ります。スタッフは<b>同時に4人まで</b>。</li>
        <li>お客さんは<b>最初はビールをどんどん飲みます</b>。だんだんペースが落ちて🐢になると食べ物を欲しがります。<b>食べ物を置くとビールが捗ります</b>。</li>
        <li><b>ソーセージがよく出る時間帯とポテトが出る時間帯</b>があります。注文の流れを見極めよう。</li>
        <li>全員がもう頼まない🙆状態になったら <b>💶会計</b>。お客さんが帰って次のお客さんが来ます。早いほどチップアップ！</li>
        <li>ビールを待たせすぎると怒って帰り、会計を待たせすぎると食い逃げされます。</li>
      </ul>
      <p>キー操作: 1 ビール / 2 ポテト / 3 ソーセージ / 4 会計 / P 一時停止</p>
      <p>ベスト: <b>${best.guests}人</b> ／ <b>${best.sales}€</b></p>
      <button class="primary" id="ov-start">開店する</button>
    </div>`);
    $('ov-start').onclick = startGame;
  }

  // ===== HUD =====
  function updateHUD() {
    const tl = Math.ceil(S.timeLeft);
    $('hud-time').textContent = `${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}`;
    $('hud-time').parentElement.classList.toggle('hurry', S.running && tl <= 30);
    $('hud-guests').textContent = S.guests;
    $('hud-money').textContent = S.sales;
    $('hud-queue').textContent = S.queue.length;
    const free = MAX_STAFF - S.staff.length;
    $('hud-staff').textContent = '●'.repeat(free) + '○'.repeat(MAX_STAFF - free);
    document.querySelectorAll('.act').forEach((b) => { b.disabled = free <= 0 || !S.running; });
  }

  // ===== 描画 =====
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function emoji(ch, x, y, size) {
    ctx.font = `${size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, y);
  }

  let bgCanvas = null;
  function buildBackground() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    // 床板
    for (let y = 0; y < H; y += 32) {
      const off = (y / 32) % 2 ? 0 : 60;
      for (let x = -off; x < W; x += 120) {
        const v = ((x * 7 + y * 13) % 5);
        g.fillStyle = ['#8a5a32', '#93613a', '#845530', '#8f5d35', '#7f512d'][v < 0 ? -v : v];
        g.fillRect(x, y, 120, 32);
        g.strokeStyle = 'rgba(40,20,5,.35)'; g.strokeRect(x + 0.5, y + 0.5, 120, 32);
      }
    }
    // 壁（上）
    g.fillStyle = '#4a2c17'; g.fillRect(0, 0, W, 46);
    // バイエルンの菱形模様
    const s = 12;
    for (let x = 0; x < W; x += s * 2) {
      for (let i = 0; i < 2; i++) {
        g.beginPath();
        const cx = x + i * s, cy = 40;
        g.moveTo(cx, cy - 6); g.lineTo(cx + s, cy); g.lineTo(cx, cy + 6); g.lineTo(cx - s, cy); g.closePath();
        g.fillStyle = i ? '#ffffff' : '#2a7fd4'; g.fill();
      }
    }
    // 入口
    g.fillStyle = '#1e120a'; g.fillRect(865, 0, 80, 46);
    g.fillStyle = '#c9a36b'; g.fillRect(860, 0, 6, 50); g.fillRect(944, 0, 6, 50);
    g.fillStyle = '#fbefd9'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('EINGANG', 905, 20);
    // 看板
    g.fillStyle = '#2d1a0d'; roundRectOn(g, 330, 4, 300, 30, 6); g.fill();
    g.strokeStyle = '#f4b63f'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#f4b63f'; g.font = 'bold 20px Georgia, serif'; g.fillText('★ BIERSTUBE ZUM FASS ★', 480, 26);
    // バーカウンター
    g.fillStyle = '#3a2210'; g.fillRect(0, 46, 128, H - 46);
    // 樽
    for (let i = 0; i < 4; i++) {
      const y = 110 + i * 130;
      g.fillStyle = '#a0662f'; roundRectOn(g, 8, y, 54, 70, 12); g.fill();
      g.fillStyle = '#5b3a1b'; g.fillRect(8, y + 14, 54, 6); g.fillRect(8, y + 50, 54, 6);
      g.fillStyle = '#2a1a0c'; g.beginPath(); g.arc(35, y + 35, 6, 0, Math.PI * 2); g.fill();
    }
    // カウンター天板
    g.fillStyle = '#6b3f1d'; g.fillRect(84, 46, 44, H - 46);
    g.fillStyle = '#8c5427'; g.fillRect(84, 46, 8, H - 46);
    // ビールサーバー
    for (let i = 0; i < 3; i++) {
      const y = 140 + i * 160;
      g.fillStyle = '#c9c9c9'; g.fillRect(96, y, 22, 8);
      g.fillStyle = '#9a9a9a'; g.fillRect(103, y + 8, 8, 14);
      g.fillStyle = '#222'; g.fillRect(104, y - 18, 6, 18);
    }
    g.fillStyle = '#f4b63f'; g.font = 'bold 14px sans-serif';
    g.save(); g.translate(106, 600); g.rotate(-Math.PI / 2); g.fillText('BAR', 0, 0); g.restore();
    // 通路の目印（うっすら）
    g.fillStyle = 'rgba(255,230,180,.06)'; g.fillRect(140, AISLE_Y - 22, W - 140, 44);
    // ランプの光
    for (const t of TABLES) {
      const grd = g.createRadialGradient(t.x, t.y, 10, t.x, t.y, 140);
      grd.addColorStop(0, 'rgba(255,210,130,.18)'); grd.addColorStop(1, 'rgba(255,210,130,0)');
      g.fillStyle = grd; g.fillRect(t.x - 140, t.y - 140, 280, 280);
    }
    return c;
  }
  function roundRectOn(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  function drawTable(t) {
    // 椅子
    for (const s of t.seats) {
      ctx.fillStyle = '#5a3417'; roundRect(s.x - 14, s.y - 12, 28, 24, 6); ctx.fill();
      ctx.fillStyle = '#74441f'; roundRect(s.x - 11, s.y - 9, 22, 18, 5); ctx.fill();
    }
    // 影
    ctx.fillStyle = 'rgba(0,0,0,.25)'; roundRect(t.x - t.w / 2 + 4, t.y - t.h / 2 + 6, t.w, t.h, 8); ctx.fill();
    // 天板
    ctx.fillStyle = '#b07a43'; roundRect(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, 8); ctx.fill();
    ctx.strokeStyle = '#6e4521'; ctx.lineWidth = 3; ctx.stroke();
    // 青白チェックのテーブルランナー
    const cw = 10, rx = t.x - 45, ry = t.y - 12;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#ffffff' : '#5a9be0';
      ctx.fillRect(rx + i * cw, ry + j * 8, cw, 8);
    }
    // 卓番号
    ctx.fillStyle = 'rgba(60,30,10,.7)'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${t.id}番`, t.x + 50, t.y + 22);
    // 食べている料理を卓上に
    for (const s of t.seats) {
      const c = s.cust;
      if (!c || c.state === 'walkIn') continue;
      const ty = s.y < t.y ? t.y - 18 : t.y + 18;
      if (c.food) emoji(ITEMS[c.food].icon, s.x + (s.x < t.x ? 16 : -16), ty, 15);
      if (c.state === 'drinking') {
        // ジョッキ（残量つき）
        const lvl = Math.max(0, c.drinkTimer / c.drinkMax);
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(s.x - 6, ty - 9, 12, 18);
        ctx.fillStyle = '#f2b632'; ctx.fillRect(s.x - 5, ty + 8 - 16 * lvl, 10, 16 * lvl);
        ctx.fillStyle = '#fffbe8'; ctx.fillRect(s.x - 5, ty + 6 - 16 * lvl, 10, 3);
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(s.x + 7, ty, 4, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      }
    }
    // 会計待ち
    if (t.wantsCheck) {
      const pulse = 1 + Math.sin(S.time * 6) * 0.08;
      ctx.save(); ctx.translate(t.x, t.y - 2); ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(255,255,255,.95)'; roundRect(-34, -18, 68, 32, 10); ctx.fill();
      ctx.strokeStyle = t.checkBy ? '#2a7fd4' : '#3a9a3a'; ctx.lineWidth = 3; ctx.stroke();
      emoji('💶', -14, -2, 20);
      ctx.fillStyle = '#333'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(`${t.bill}€`, 14, -2);
      ctx.restore();
      bar(t.x - 30, t.y + 18, 60, 6, t.checkPat / t.checkMax);
    }
  }
  function bar(x, y, w, h, ratio) {
    ratio = Math.max(0, Math.min(1, ratio));
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = ratio > 0.5 ? '#5fd35f' : ratio > 0.25 ? '#f4c13f' : '#e94a3a';
    ctx.fillRect(x, y, w * ratio, h);
  }
  function drawPerson(p, opts) {
    const walking = p.moving;
    const bob = walking ? Math.abs(Math.sin(S.time * 12 + (p.bob || 0))) * 3 : 0;
    const x = p.x, y = p.y - bob;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 12, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    // 体
    if (opts.look === 'dirndl') {
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(x - 12, y + 12); ctx.lineTo(x + 12, y + 12); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x - 8, y - 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 5, y - 2, 10, 13);
      circle(x, y - 6, 8, '#2e5e2e');
    } else if (opts.look === 'lederhosen') {
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x - 9, y + 2, 18, 10);
      circle(x, y - 3, 9, '#ffffff');
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 5, y - 10); ctx.lineTo(x - 4, y + 3); ctx.moveTo(x + 5, y - 10); ctx.lineTo(x + 4, y + 3); ctx.stroke();
    } else {
      circle(x, y, 11, opts.shirt);
    }
    // 頭
    circle(x, y - 16, 8, opts.skin || '#f6d1ad');
    ctx.fillStyle = opts.hair || '#3b2314';
    ctx.beginPath(); ctx.arc(x, y - 18, 8, Math.PI, 0); ctx.fill();
    if (opts.hat) {
      ctx.fillStyle = '#2f5d34'; ctx.fillRect(x - 10, y - 24, 20, 3); ctx.fillRect(x - 6, y - 31, 12, 8);
      ctx.strokeStyle = '#e8e2c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 5, y - 28); ctx.lineTo(x + 10, y - 36); ctx.stroke();
    }
    // 目
    ctx.fillStyle = '#222';
    const f = p.face || 1;
    ctx.fillRect(x + f * 2 - 1, y - 16, 2, 2); ctx.fillRect(x + f * 5 - 1, y - 16, 2, 2);
  }
  function drawCustomer(c) {
    const angry = c.state === 'waiting' && c.patience / c.patMax < 0.25;
    const shake = angry ? Math.sin(S.time * 40) * 1.5 : 0;
    drawPerson({ x: c.x + shake, y: c.y, moving: c.moving, bob: c.bob, face: c.face },
      { shirt: c.shirt, skin: angry ? '#f29a8a' : c.skin, hair: c.hair, hat: c.hat });
    if (c.state === 'waiting' && c.want) {
      // 吹き出し
      const bx = c.x, by = c.y - 50;
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      roundRect(bx - 17, by - 16, 34, 30, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx - 4, by + 13); ctx.lineTo(bx + 4, by + 13); ctx.lineTo(bx, by + 20); ctx.fill();
      if (c.reservedBy) { ctx.strokeStyle = '#2a7fd4'; ctx.lineWidth = 2.5; roundRect(bx - 17, by - 16, 34, 30, 8); ctx.stroke(); }
      emoji(ITEMS[c.want].icon, bx, by - 1, 20);
      bar(bx - 15, by + 16 + 6, 30, 4, c.patience / c.patMax);
    } else if (c.state === 'drinking') {
      // 飲むペース表示（遅いと🐢）
      emoji(c.pace >= PACE_FOOD ? '😋' : '🐢', c.x + 14, c.y - 30, 12);
    } else if (c.state === 'done') {
      emoji('🙆', c.x + 14, c.y - 30, 13);
    } else if (c.state === 'queue' && c.group.queuePat < c.group.queueMax && c === c.group.members[0]) {
      bar(c.x - 15, c.y - 42, 30, 4, c.group.queuePat / c.group.queueMax);
    }
  }
  function drawStaff(s) {
    drawPerson(s, { look: s.look, skin: '#f6d1ad', hair: s.look === 'dirndl' ? '#d9a441' : '#5a3417' });
    // トレイ
    const tx = s.x + (s.face || 1) * 14, ty = s.y - 26;
    if (s.count <= 0) return;
    ctx.fillStyle = '#c9c9c9'; ctx.beginPath(); ctx.ellipse(tx, ty + 8, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    emoji(ITEMS[s.item].icon, tx, ty - 2, 18);
    if (s.item !== 'check') {
      ctx.fillStyle = 'rgba(0,0,0,.7)'; roundRect(tx + 6, ty - 18, 20, 14, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`×${s.count}`, tx + 16, ty - 11);
    }
  }
  function render() {
    if (!bgCanvas) bgCanvas = buildBackground();
    ctx.drawImage(bgCanvas, 0, 0);
    // 待機中スタッフの立ち位置
    for (let i = 0; i < MAX_STAFF; i++) {
      const h = STAFF_HOME[i];
      const out = S.staff.some((s) => s.slot === i);
      if (!out) drawPerson({ x: h.x, y: h.y, face: 1 }, { look: i % 2 === 0 ? 'dirndl' : 'lederhosen', hair: i % 2 === 0 ? '#d9a441' : '#5a3417' });
      else { ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(h.x, h.y + 4, 13, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    }
    for (const t of TABLES) drawTable(t);
    // 人物はy順に
    const people = [
      ...S.customers.map((c) => ({ y: c.y, draw: () => drawCustomer(c) })),
      ...S.staff.map((s) => ({ y: s.y, draw: () => drawStaff(s) })),
    ].sort((a, b) => a.y - b.y);
    people.forEach((p) => p.draw());
    // 演出
    for (const e of S.effects) {
      ctx.globalAlpha = Math.min(1, e.life / e.max * 1.5);
      ctx.font = `bold ${e.size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(e.text, e.x, e.y);
      ctx.fillStyle = e.color; ctx.fillText(e.text, e.x, e.y);
      ctx.globalAlpha = 1;
    }
    if (S.paused && S.running) {
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('一時停止中', W / 2, H / 2);
    }
  }

  // ===== ループ =====
  let last = performance.now(), hudTimer = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S.running && !S.paused) {
      update(dt);
    }
    hudTimer -= dt;
    if (hudTimer <= 0) { updateHUD(); hudTimer = 0.1; }
    render();
    requestAnimationFrame(frame);
  }

  // ===== 入力 =====
  document.querySelectorAll('.act').forEach((b) => b.addEventListener('click', () => dispatch(b.dataset.item)));
  const KEYMAP = { '1': 'beer', '2': 'potato', '3': 'sausage', '4': 'check' };
  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.key]) { dispatch(KEYMAP[e.key]); return; }
    if (e.key === 'p' || e.key === 'P') togglePause();
  });
  function togglePause() { if (!S.running) return; S.paused = !S.paused; $('btn-pause').textContent = S.paused ? '▶' : '⏸'; }
  $('btn-pause').onclick = togglePause;
  $('btn-sound').onclick = () => { Sound.on = !Sound.on; $('btn-sound').textContent = Sound.on ? '🔊' : '🔇'; };

  // テスト用フック
  window.__game = { get state() { return S; }, dispatch, ITEMS, TABLES, step: (dt) => update(dt) };

  S = newState();
  updateHUD();
  showTitle();
  requestAnimationFrame(frame);
})();
