'use strict';
/*
 * 3D描画（Three.js）
 * ゲームの論理座標（px）を 1/40 にして3D空間に配置する。x → X, y → Z, 高さ → Y
 */
(() => {
  const K = 1 / 40;
  const TABLE_H = 1.5;
  const BENCH_H = 0.9;
  let renderer = null, scene = null, camera = null, canvas = null;
  let roomGroup = null;
  let worldW = 24, worldH = 16;
  const tableViews = new Map();
  const peopleViews = new Map();

  // ---------- 共通 ----------
  let hemi = null, sunLight = null;
  // ツヤ（クリアコート）付きの素材。軽量モードでは通常の素材にする
  function phys(o) {
    if (!LOW) return new THREE.MeshPhysicalMaterial(o);
    const { clearcoat, clearcoatRoughness, ...rest } = o;
    return new THREE.MeshStandardMaterial(rest);
  }
  const matCache = new Map();
  function mat(color, opts = {}) {
    const key = color + JSON.stringify(opts);
    if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...opts }));
    return matCache.get(key);
  }
  const geoCache = new Map();
  function geo(key, make) { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); }
  function mesh(g, m, shadow = true) {
    const o = new THREE.Mesh(g, m);
    o.castShadow = shadow; o.receiveShadow = true;
    return o;
  }
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  // ---------- 描画を軽くする：動かない部品を素材ごとに1つの形にまとめる ----------
  function mergeInto(meshes, parent, disposable) {
    const byMat = new Map();
    meshes.forEach((m) => { const k = m.material; if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(m); });
    const inv = new THREE.Matrix4().copy(parent.matrixWorld).invert();
    byMat.forEach((list, material) => {
      const parts = list.map((m) => {
        let g = m.geometry.clone();
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
        if (g.index) g = g.toNonIndexed();
        return g;
      });
      const total = parts.reduce((a, g) => a + g.attributes.position.count, 0);
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
      let o = 0;
      parts.forEach((g) => {
        const n = g.attributes.position.count;
        pos.set(g.attributes.position.array, o * 3);
        if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
        o += n; g.dispose();
      });
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      mg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      mg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const mm = new THREE.Mesh(mg, material);
      mm.castShadow = list.some((m) => m.castShadow); mm.receiveShadow = true;
      mm.userData.disposable = disposable;
      parent.add(mm);
    });
    meshes.forEach((m) => m.parent && m.parent.remove(m));
  }
  // グループ内の（動かない）メッシュをまとめる
  function mergeStatic(group, keep = new Set()) {
    group.updateMatrixWorld(true);
    const list = [];
    group.traverse((o) => { if (o.isMesh && !keep.has(o) && !o.userData.disposable && !Array.isArray(o.material)) { /* 面ごとに素材が違う部品はまとめない */ let p = o.parent, ok = true; while (p && p !== group) { if (keep.has(p)) ok = false; p = p.parent; } if (ok) list.push(o); } });
    if (list.length > 1) mergeInto(list, group, true);
    return group;
  }
  // 部品（形＋位置）を1つの形に焼き込んでキャッシュする
  function baked(key, parts) {
    return geo(key, () => {
      const tmp = new THREE.Group();
      parts.forEach(([g, setup]) => { const m = new THREE.Mesh(g); setup(m); tmp.add(m); });
      tmp.updateMatrixWorld(true);
      const holder = new THREE.Group();
      mergeInto(tmp.children.slice(), holder, false);
      return holder.children[0].geometry;
    });
  }
  function disposeTree(obj) { obj.traverse((o) => { if (o.isMesh && o.userData.disposable) o.geometry.dispose(); }); }
  // カウンターやトレイの料理は毎回同じ形なので、まとめた形を使い回す
  const plateCache = new Map();
  function cachedPlate(item, seed) {
    const key = item + seed;
    if (!plateCache.has(key)) {
      const g = mergeStatic(makePlate(item, 5, 5, seed));
      g.traverse((o) => { if (o.isMesh) o.userData.disposable = false; });
      plateCache.set(key, g);
    }
    const src = plateCache.get(key), copy = new THREE.Group();
    src.children.forEach((m) => { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = m.castShadow; c.receiveShadow = true; copy.add(c); });
    return copy;
  }

  // 再現性のある乱数（皿ごとの盛り付けを毎フレーム同じにする）
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // ---------- テクスチャ ----------
  let TEX = null;
  function makeTextures() {
    TEX = {
      floor: canvasTex(512, 512, (g, w, h) => {
        const cols = ['#8a5a32', '#93613a', '#845530', '#8f5d35', '#7f512d', '#996640'];
        for (let y = 0; y < h; y += 64) {
          const off = (y / 64) % 2 ? 0 : 128;
          for (let x = -off; x < w; x += 256) {
            g.fillStyle = cols[(Math.abs(x * 7 + y * 3) / 64 | 0) % cols.length]; g.fillRect(x, y, 256, 64);
            g.strokeStyle = 'rgba(40,20,5,.45)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 256, 64);
            g.strokeStyle = 'rgba(60,30,10,.18)'; g.lineWidth = 1;
            for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x, y + 12 + k * 12); g.bezierCurveTo(x + 80, y + 8 + k * 12, x + 170, y + 18 + k * 12, x + 256, y + 12 + k * 12); g.stroke(); }
          }
        }
      }, [1, 1]),
      tableWood: canvasTex(256, 128, (g, w, h) => {
        g.fillStyle = '#b4793f'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#ae7339' : '#ba8045'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(70,35,10,.5)'; g.fillRect(0, i * 32, w, 2); }
        g.strokeStyle = 'rgba(90,45,15,.25)';
        for (let k = 0; k < 18; k++) { g.beginPath(); const y = k * 7 + 3; g.moveTo(0, y); g.bezierCurveTo(80, y - 3, 160, y + 4, w, y); g.stroke(); }
      }),
      cloth: canvasTex(1024, 576, drawClothTop),   // バイエルン風の刺繍入りテーブルクロス
      clothEdge: canvasTex(256, 64, drawClothEdge), // 垂れ下がった縁の刺繍の帯
      runner: canvasTex(128, 32, (g, w, h) => {
        const s = 16;
        for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) { g.fillStyle = ((x + y) / s) % 2 ? '#ffffff' : '#3d86d6'; g.fillRect(x, y, s, s); }
      }),
      diamonds: canvasTex(64, 32, (g, w, h) => {
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#2a7fd4';
        g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 16); g.lineTo(0, 32); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(64, 0); g.lineTo(32, 16); g.lineTo(64, 32); g.closePath(); g.fill();
      }),
      plaster: canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(120,90,50,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
      }),
      sign: canvasTex(1024, 128, (g, w, h) => {
        g.fillStyle = '#2d1a0d'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#f4b63f'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
        g.fillStyle = '#f4b63f'; g.font = 'bold 72px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('★ BIERSTUBE ZUM FASS ★', w / 2, h / 2 + 4);
      }),
      eingang: canvasTex(256, 64, (g, w, h) => {
        g.fillStyle = '#3a2210'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#fbefd9'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EINGANG', w / 2, h / 2 + 2);
      }),
    };
  }
  // ---------- 刺繍のテーブルクロス ----------
  const LINEN = '#f3ead6';
  function linen(g, w, h) {
    g.fillStyle = LINEN; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(150,130,95,.10)'; g.lineWidth = 1;
    for (let i = 0; i < Math.max(w, h); i += 3) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
    }
  }
  // クロスステッチ（×の糸目）
  function xst(g, x, y, s, color) {
    g.strokeStyle = color; g.lineWidth = Math.max(1.4, s * 0.32); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - s / 2, y - s / 2); g.lineTo(x + s / 2, y + s / 2);
    g.moveTo(x + s / 2, y - s / 2); g.lineTo(x - s / 2, y + s / 2); g.stroke();
  }
  // ピクセル模様をクロスステッチで描く
  function motif(g, cx, cy, s, rows, colors) {
    const h = rows.length, w = rows[0].length;
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (colors[ch]) xst(g, cx + (i - (w - 1) / 2) * s, cy + (j - (h - 1) / 2) * s, s * 0.9, colors[ch]);
    }));
  }
  const RED = '#b8202a', GREEN = '#2f7a35', BLUE = '#2a6fc0', WHITE = '#ffffff', YEL = '#e8b21c', GREY = '#8d9a86';
  const HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
  const EDEL = ['...w...', '..www..', 'ww.w.ww', '.wwywww', 'ww.w.ww', '..www..', '...w...', '...g...', '..g.g..'];
  function drawClothTop(g, w, h) {
    linen(g, w, h);
    const s = 9, b = 40; // 縁取りの幅
    // 外側：赤のジグザグと緑の葉
    for (let x = b; x < w - b; x += s) {
      const k = Math.round((x - b) / s);
      const zig = Math.abs((k % 8) - 4);
      [[x, 14 + zig * s * 0.45], [x, h - 14 - zig * s * 0.45]].forEach(([px, py]) => xst(g, px, py, s * 0.85, RED));
      if (k % 8 === 4) { xst(g, x, 30, s * 0.8, GREEN); xst(g, x, h - 30, s * 0.8, GREEN); }
    }
    for (let y = b; y < h - b; y += s) {
      const k = Math.round((y - b) / s);
      const zig = Math.abs((k % 8) - 4);
      [[14 + zig * s * 0.45, y], [w - 14 - zig * s * 0.45, y]].forEach(([px, py]) => xst(g, px, py, s * 0.85, RED));
      if (k % 8 === 4) { xst(g, 30, y, s * 0.8, GREEN); xst(g, w - 30, y, s * 0.8, GREEN); }
    }
    // 四隅のハート
    [[b / 2 + 2, b / 2 + 2], [w - b / 2 - 2, b / 2 + 2], [b / 2 + 2, h - b / 2 - 2], [w - b / 2 - 2, h - b / 2 - 2]].forEach(([x, y]) => motif(g, x, y, 5, HEART, { r: RED }));
    // 内側：青白の菱形ステッチの線
    for (let x = b + 12; x < w - b - 12; x += 14) {
      const c = (Math.round(x / 14) % 2) ? BLUE : WHITE;
      xst(g, x, b + 8, 6, c); xst(g, x, h - b - 8, 6, c);
    }
    for (let y = b + 12; y < h - b - 12; y += 14) {
      const c = (Math.round(y / 14) % 2) ? BLUE : WHITE;
      xst(g, b + 8, y, 6, c); xst(g, w - b - 8, y, 6, c);
    }
    // 中央：エーデルワイスと小さなハートを控えめに散らす
    const cols = 6, rows = 3;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = b + 60 + i * (w - 2 * b - 120) / (cols - 1) + (j % 2 ? 40 : 0);
      const y = b + 70 + j * (h - 2 * b - 140) / (rows - 1);
      if (x > w - b - 40) continue;
      g.globalAlpha = 0.85;
      if ((i + j) % 2 === 0) motif(g, x, y, 5, EDEL, { w: WHITE, y: YEL, g: GREEN });
      else motif(g, x, y, 4, HEART, { r: RED });
      g.globalAlpha = 1;
    }
    // エーデルワイスの花びらに薄い輪郭（白が生成りに埋もれないように）
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = 'rgba(141,154,134,.06)'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }
  function drawClothEdge(g, w, h) {
    linen(g, w, h);
    for (let x = 4; x < w; x += 8) {
      const k = Math.round(x / 8), zig = Math.abs((k % 8) - 4);
      xst(g, x, 14 + zig * 4, 7, RED);
      if (k % 8 === 4) { xst(g, x, 44, 7, GREEN); xst(g, x - 6, 50, 6, GREEN); xst(g, x + 6, 50, 6, GREEN); }
    }
    g.fillStyle = RED; g.fillRect(0, h - 4, w, 4); // 裾の赤いふち
  }
  let ginghamTex = null;
  function gingham() {
    if (!ginghamTex) ginghamTex = canvasTex(64, 64, (g, w, h) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(200,30,50,.45)';
      for (let i = 0; i < w; i += 16) { g.fillRect(i, 0, 8, h); g.fillRect(0, i, w, 8); }
    }, [6, 4]);
    return ginghamTex;
  }
  const checkTex = new Map();
  function checkedTexture(color) {
    if (!checkTex.has(color)) {
      checkTex.set(color, canvasTex(64, 64, (g, w, h) => {
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
        g.globalAlpha = 0.55; g.fillStyle = color;
        for (let i = 0; i < w; i += 16) { g.fillRect(i, 0, 6, h); g.fillRect(0, i, w, 6); }
      }, [2, 2]));
    }
    return checkTex.get(color);
  }

  // ---------- 初期化 ----------
  // スマホなどは軽量モード：解像度・影・照明・ツヤの計算を抑える
  const LOW = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || Math.min(screen.width, screen.height) < 820;
  function init(cv) {
    canvas = cv;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOW, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LOW ? 1.5 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x24160c);
    camera = new THREE.PerspectiveCamera(34, 1.5, 0.5, 300);
    makeTextures();
    ENV = makeEnvironment(); // 映り込みは料理・グラス・鉄鍋だけに使う
    return true;
  }

  let FOOD_SCALE = 1.25; // 料理を大きめに見せる（縦長画面ではさらに大きく）
  let MUG_SCALE = 1;
  let BIG = false;
  let COUNTER = null, counterGroup = null, counterSig = '';
  let ENV = null;
  function clearScene() {
    tableViews.clear(); peopleViews.clear();
    while (scene.children.length) scene.remove(scene.children[0]);
  }

  // ---------- 部屋 ----------
  function build(L) {
    clearScene();
    worldW = L.W * K; worldH = L.H * K;
    BIG = L.bar === 'bottom';
    FOOD_SCALE = BIG ? 1.8 : 1.6; // 料理は1テーブル1皿。テーブル中央に大きく
    MUG_SCALE = BIG ? 1.25 : 1;
    roomGroup = new THREE.Group(); scene.add(roomGroup);

    // 照明
    hemi = new THREE.HemisphereLight(0xfff0d8, 0x40281a, LOW ? 0.75 : 0.55);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffe4b8, 0.85);
    sunLight = sun;
    sun.position.set(worldW * 0.35, 26, worldH + 8);
    sun.target.position.set(worldW / 2, 0, worldH / 2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
    const sc = sun.shadow.camera; const ext = Math.max(worldW, worldH) * 0.75;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 80;
    sun.shadow.bias = -0.0008;
    scene.add(sun); scene.add(sun.target);

    // 床
    const floorTex = TEX.floor.clone(); floorTex.needsUpdate = true;
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set((worldW + 40) / 6, (worldH + 40) / 6);
    const floor = mesh(new THREE.PlaneGeometry(worldW + 40, worldH + 40), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 }), false);
    floor.rotation.x = -Math.PI / 2; floor.position.set(worldW / 2, 0, worldH / 2);
    roomGroup.add(floor);

    // 奥の壁（漆喰＋腰板＋菱形模様の帯＋看板）
    const wallH = 14;
    const plaster = TEX.plaster.clone(); plaster.needsUpdate = true; plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping; plaster.repeat.set((worldW + 40) / 6, wallH / 6);
    const wall = mesh(new THREE.PlaneGeometry(worldW + 40, wallH), new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.95 }), false);
    wall.position.set(worldW / 2, wallH / 2, 0); roomGroup.add(wall);
    const wains = mesh(new THREE.BoxGeometry(worldW + 40, 2.2, 0.15), mat('#5a3418'), false);
    wains.position.set(worldW / 2, 1.1, 0.08); roomGroup.add(wains);
    const dia = TEX.diamonds.clone(); dia.needsUpdate = true; dia.wrapS = THREE.RepeatWrapping; dia.repeat.set((worldW + 40) / 0.8, 1);
    const band = mesh(new THREE.PlaneGeometry(worldW + 40, 0.4), new THREE.MeshStandardMaterial({ map: dia }), false);
    band.position.set(worldW / 2, 2.45, 0.02); roomGroup.add(band);
    const sign = mesh(new THREE.PlaneGeometry(7.5, 0.94), new THREE.MeshStandardMaterial({ map: TEX.sign, emissive: 0x332200, emissiveIntensity: 0.4 }), false);
    sign.position.set(Math.min(worldW / 2, L.door.x * K - 6), 4.3, 0.05); roomGroup.add(sign);
    // 入口
    const dx = L.door.x * K;
    const door = mesh(new THREE.PlaneGeometry(2.2, 4), mat('#140b05'), false); door.position.set(dx, 2, 0.04); roomGroup.add(door);
    [-1.2, 1.2].forEach((o) => { const p = mesh(new THREE.BoxGeometry(0.2, 4.2, 0.3), mat('#c9a36b')); p.position.set(dx + o, 2.1, 0.15); roomGroup.add(p); });
    const lin = mesh(new THREE.BoxGeometry(2.6, 0.25, 0.3), mat('#c9a36b')); lin.position.set(dx, 4.2, 0.15); roomGroup.add(lin);
    const ein = mesh(new THREE.PlaneGeometry(2, 0.5), new THREE.MeshStandardMaterial({ map: TEX.eingang }), false); ein.position.set(dx, 4.65, 0.06); roomGroup.add(ein);
    // 壁の装飾：鹿の角、ガーランド
    for (let x = 2; x < worldW - 1; x += 5.5) {
      if (Math.abs(x - dx) < 2.5 || Math.abs(x - sign.position.x) < 4.2) continue;
      const plaque = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 16), mat('#6b3f1d')); plaque.rotation.x = Math.PI / 2; plaque.position.set(x, 4.2, 0.08); roomGroup.add(plaque);
      [-1, 1].forEach((s) => {
        const a = mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.9, 6), mat('#efe3c8')); a.position.set(x + s * 0.35, 4.55, 0.15); a.rotation.z = -s * 0.6; roomGroup.add(a);
        const b = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.4, 6), mat('#efe3c8')); b.position.set(x + s * 0.5, 4.8, 0.15); b.rotation.z = s * 0.3; roomGroup.add(b);
      });
    }
    // バイエルン旗のガーランド
    const flagGeo = new THREE.ConeGeometry(0.22, 0.45, 3);
    for (let x = 0.4; x < worldW; x += 0.7) {
      const f = mesh(flagGeo, mat((Math.round(x / 0.7) % 2) ? '#ffffff' : '#2a7fd4'), false);
      f.rotation.x = Math.PI; f.position.set(x, 5.6 - Math.sin((x / worldW) * Math.PI * 4) * 0.12, 0.25); roomGroup.add(f);
    }

    // バーカウンター
    const keg = (x, y, z, rotZ) => {
      const g = new THREE.Group();
      const body = mesh(geo('keg', () => new THREE.CylinderGeometry(0.62, 0.62, 1.5, 20)), mat('#a0662f'));
      g.add(body);
      [-0.5, 0.5].forEach((o) => { const r = mesh(geo('kegring', () => new THREE.CylinderGeometry(0.64, 0.64, 0.1, 20)), mat('#3b3b3b', { metalness: 0.6, roughness: 0.4 })); r.position.y = o; g.add(r); });
      g.position.set(x, y, z); g.rotation.z = rotZ || 0; roomGroup.add(g);
    };
    if (L.bar === 'left') {
      const back = mesh(new THREE.BoxGeometry(2, 2.4, worldH), mat('#3a2210')); back.position.set(1, 1.2, worldH / 2); roomGroup.add(back);
      const counter = mesh(new THREE.BoxGeometry(1.1, 2.3, worldH - 1.2), mat('#6b3f1d')); counter.position.set(2.65, 1.15, worldH / 2 + 0.6); roomGroup.add(counter);
      const top = mesh(new THREE.BoxGeometry(1.4, 0.12, worldH - 1.2), mat('#8c5427', { roughness: 0.4 })); top.position.set(2.65, 2.36, worldH / 2 + 0.6); roomGroup.add(top);
      for (let z = 3; z < worldH; z += 3.2) keg(0.9, 3.1, z, Math.PI / 2);
      for (let z = 3.5; z < worldH - 1; z += 4) addTap(2.65, 2.42, z);
      COUNTER = { axis: 'z', at: 2.65, top: 2.42 };
    } else {
      const bz = (L.H - 58) * K;
      const counter = mesh(new THREE.BoxGeometry(worldW, 1.6, 0.9), mat('#6b3f1d')); counter.position.set(worldW / 2, 0.8, bz + 0.45); roomGroup.add(counter);
      const top = mesh(new THREE.BoxGeometry(worldW, 0.12, 1.2), mat('#8c5427', { roughness: 0.4 })); top.position.set(worldW / 2, 1.66, bz + 0.45); roomGroup.add(top);
      for (let x = 2; x < worldW - 1; x += 3.7) addTap(x, 1.72, bz + 0.45);
      for (let z = 3.5; z < worldH - 3; z += 6) keg(0.9, 0.62, z, Math.PI / 2);
      COUNTER = { axis: 'x', at: bz + 0.45, top: 1.72 };
    }
    counterGroup = new THREE.Group(); scene.add(counterGroup); counterSig = '';
    // テーブル
    mergeStatic(roomGroup); // 壁・旗・バーなど動かない部品をまとめる
    for (const tb of L.tables) tableViews.set(tb, makeTableView(tb));
    fitCamera();
  }
  function addTap(x, y, z) {
    const g = new THREE.Group();
    const base = mesh(geo('tapbase', () => new THREE.CylinderGeometry(0.12, 0.15, 0.7, 12)), mat('#c9c9c9', { metalness: 0.8, roughness: 0.25 }));
    base.position.y = 0.35; g.add(base);
    const spout = mesh(geo('tapspout', () => new THREE.BoxGeometry(0.5, 0.08, 0.08)), mat('#c9c9c9', { metalness: 0.8, roughness: 0.25 }));
    spout.position.set(0.2, 0.62, 0); g.add(spout);
    const handle = mesh(geo('taphandle', () => new THREE.CylinderGeometry(0.05, 0.07, 0.5, 8)), mat('#1c1c1c'));
    handle.position.set(0, 0.95, 0); g.add(handle);
    g.position.set(x, y, z); roomGroup.add(g);
  }

  // ---------- カメラ（画面に全体が収まるよう自動調整） ----------
  // プレイに必要な範囲（テーブル・入口の行列・スタッフ）だけを画面いっぱいに映す
  let VIEW = null;
  const PITCH = { wide: 0.78, tall: 0.88 };
  function setPitch(w, t) { PITCH.wide = w; PITCH.tall = t; fitCamera(); }
  function fitCamera() {
    if (!canvas) return;
    const w = canvas.clientWidth || 960, h = canvas.clientHeight || 640;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const v = VIEW || { x0: 0, x1: worldW / K, y0: 0, y1: worldH / K };
    const x0 = v.x0 * K, x1 = v.x1 * K, z0 = v.y0 * K, z1 = v.y1 * K;
    camera.fov = camera.aspect < 0.85 ? 40 : 32;
    const pitch = camera.aspect < 0.85 ? PITCH.tall : PITCH.wide; // 見下ろし角（ラジアン）：低いほど横から
    // 床の四隅と、奥側の人の頭の高さが収まるように
    const pts = [];
    [x0, x1].forEach((x) => { pts.push(new THREE.Vector3(x, 0, z0), new THREE.Vector3(x, 0, z1), new THREE.Vector3(x, 3.4, z0), new THREE.Vector3(x, 2.6, z1)); });
    let cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const place = (d) => {
      camera.position.set(cx, Math.sin(pitch) * d, cz + Math.cos(pitch) * d);
      camera.lookAt(cx, 0, cz);
      camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    };
    for (let pass = 0; pass < 4; pass++) {
      let lo = 3, hi = 150;
      for (let i = 0; i < 28; i++) {
        const d = (lo + hi) / 2; place(d);
        const ok = pts.every((p) => { const q = p.clone().project(camera); return Math.abs(q.x) <= 0.99 && Math.abs(q.y) <= 0.99; });
        if (ok) hi = d; else lo = d;
      }
      place(hi);
      // 上下の余白が均等になるよう注視点をずらす
      const ys = pts.map((p) => p.clone().project(camera).y);
      const mid = (Math.max(...ys) + Math.min(...ys)) / 2;
      if (Math.abs(mid) < 0.01) break;
      cz -= mid * (z1 - z0) * 0.5;
    }
  }
  function setView(v) { VIEW = v; fitCamera(); }

  // ---------- 料理・ジョッキ（リアル志向） ----------
  let FT = null; // 料理用テクスチャ
  const M_ = {};
  function foodTextures() {
    if (FT) return FT;
    FT = {
      beer: canvasTex(128, 256, (g, w, h) => {
        // 琥珀色＋立ちのぼる炭酸の泡の筋（縦方向に流してアニメーション）
        g.fillStyle = '#eea01c'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${200 + Math.random() * 55},${120 + Math.random() * 50},20,.25)`; g.fillRect(Math.random() * w, 0, 2 + Math.random() * 6, h); }
        for (let k = 0; k < 14; k++) {
          const x = Math.random() * w;
          for (let y = 0; y < h; y += 6 + Math.random() * 10) {
            g.fillStyle = `rgba(255,248,215,${0.35 + Math.random() * 0.45})`;
            g.beginPath(); g.arc(x + (Math.random() - 0.5) * 2, y, 0.7 + Math.random() * 1.2, 0, Math.PI * 2); g.fill();
          }
        }
      }),
      glass: canvasTex(128, 128, (g, w, h) => { // マースクルーグの丸いくぼみ模様
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          const cx = x * 32 + (y % 2 ? 16 : 0) + 16, cy = y * 32 + 16;
          const rg = g.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 14);
          rg.addColorStop(0, 'rgba(255,255,255,0.55)'); rg.addColorStop(0.7, 'rgba(255,255,255,0.08)'); rg.addColorStop(1, 'rgba(255,255,255,0.35)');
          g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, 13, 13, 0, 0, Math.PI * 2); g.fill();
        }
      }, [3, 2]),
      wurst: canvasTex(256, 64, (g, w, h) => { // こんがり焼けた皮＋焼き目
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#5a2408'); gr.addColorStop(0.35, '#a4541f'); gr.addColorStop(0.55, '#c26a2c'); gr.addColorStop(0.8, '#8e4416'); gr.addColorStop(1, '#4a1d06');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${20 + Math.random() * 20},5,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 1 + Math.random() * 2); }
        g.strokeStyle = 'rgba(40,14,3,0.38)'; g.lineWidth = 3; g.lineCap = 'round'; // 焼き網の跡は控えめに
        for (let x = 60; x < w - 30; x += 70) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 10, h - 14); g.stroke(); }
        g.strokeStyle = 'rgba(255,220,170,0.35)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, h * 0.42); g.bezierCurveTo(w * 0.3, h * 0.38, w * 0.7, h * 0.46, w, h * 0.42); g.stroke();
      }),
      slice: canvasTex(128, 128, (g, w, h) => { // ジャーマンポテト：中は黄金色、縁はこんがり
        const rg = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
        rg.addColorStop(0, '#f6c85a'); rg.addColorStop(0.45, '#eaa832'); rg.addColorStop(0.75, '#c7741a'); rg.addColorStop(0.92, '#8a4510'); rg.addColorStop(1, '#5e2c08');
        g.fillStyle = rg; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(120,60,10,${Math.random() * 0.35})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 0, Math.PI * 2); g.fill(); }
        for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,240,190,0.35)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 1.5); }
      }),
      bacon: canvasTex(64, 32, (g, w, h) => {
        g.fillStyle = '#9c2f22'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#f1d3c0'; g.fillRect(0, 10, w, 5); g.fillRect(0, 22, w, 3);
        g.fillStyle = 'rgba(60,15,5,.35)'; g.fillRect(0, 0, w, 3);
      }),
      bread: canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#f2e3c2'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${120 + Math.random() * 40},${80 + Math.random() * 30},40,${0.3 + Math.random() * 0.4})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 1 + Math.random() * 2.5, Math.random() * 3, 0, Math.PI * 2); g.fill(); }
      }),
      board: canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#d29c5f'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(140,90,40,.35)'; g.lineWidth = 1.5;
        for (let i = 0; i < 16; i++) { g.beginPath(); const y = i * 8 + 4; g.moveTo(0, y); g.bezierCurveTo(40, y - 3, 90, y + 3, w, y); g.stroke(); }
      }),
    };
    return FT;
  }
  // ---------- マースクルーグ（1リットルジョッキ） ----------
  let MUG = null;
  function mugMaterials() {
    if (MUG) return MUG;
    const T = foodTextures();
    // ガラスの丸いくぼみ模様（凹凸）＋細かな水滴
    const dimple = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
        const cx = x * (w / 6) + (y % 2 ? w / 12 : 0) + w / 12, cy = y * (h / 4) + h / 8;
        const rg = g.createRadialGradient(cx, cy, 2, cx, cy, w / 13);
        rg.addColorStop(0, '#303030'); rg.addColorStop(0.8, '#9a9a9a'); rg.addColorStop(1, '#c8c8c8');
        g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, w / 13, h / 9, 0, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 220; i++) { g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 1.4, 0, Math.PI * 2); g.fill(); }
    });
    dimple.wrapS = dimple.wrapT = THREE.RepeatWrapping; dimple.repeat.set(2, 1);
    T.beer.wrapS = T.beer.wrapT = THREE.RepeatWrapping; T.beer.repeat.set(1, 1.6);
    MUG = {
      glass: phys({ color: 0xf2faf4, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, bumpMap: dimple, bumpScale: 0.025, envMap: ENV, envMapIntensity: 1.5, depthWrite: false }),
      lip: phys({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.03, clearcoat: 1, envMap: ENV, envMapIntensity: 1.6, depthWrite: false }),
      base: phys({ color: 0xd8efe0, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1, envMap: ENV, envMapIntensity: 1.2 }),
      beer: phys({ map: T.beer, roughness: 0.18, clearcoat: 0.6, emissive: 0x7a4200, emissiveIntensity: 0.45, envMap: ENV, envMapIntensity: 0.5 }),
      foam: new THREE.MeshStandardMaterial({ color: 0xfffaea, roughness: 0.92 }),
      film: new THREE.MeshStandardMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.55, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false }),
      dregs: new THREE.MeshStandardMaterial({ color: 0xe3a63a, transparent: true, opacity: 0.85 }),
      warm: new THREE.MeshStandardMaterial({ color: 0xb07a2a, roughness: 0.5 }), // 気の抜けたぬるいビール
    };
    return MUG;
  }
  const glassMat = () => mugMaterials().glass;
  function makeMug(scale = 1) {
    const Mt = mugMaterials();
    const g = new THREE.Group();
    const H = 0.74, R = 0.25;
    // ガラスの胴と取っ手は1つの形にまとめて使い回す（描画を軽く）
    const glass = mesh(baked('mug3glass', [
      [new THREE.CylinderGeometry(R, R * 0.97, H, 28, 1, true), (m) => { m.position.y = H / 2; }],
      [new THREE.TorusGeometry(0.19, 0.055, 12, 20, Math.PI), (m) => { m.rotation.z = -Math.PI / 2; m.position.set(R + 0.01, H * 0.5, 0); }],
    ]), Mt.glass, false);
    glass.renderOrder = 2; g.add(glass);
    const lip = mesh(geo('mug2lip', () => new THREE.TorusGeometry(R - 0.012, 0.018, 8, 28)), Mt.lip, false);
    lip.rotation.x = Math.PI / 2; lip.position.y = H; g.add(lip);
    const base = mesh(geo('mug2base', () => new THREE.CylinderGeometry(R * 0.97, R * 0.97, 0.11, 28)), Mt.base, false);
    base.position.y = 0.055; g.add(base);
    const beer = mesh(geo('mug2beer', () => new THREE.CylinderGeometry(R - 0.03, R * 0.97 - 0.03, 1, 24)), Mt.beer, false);
    g.add(beer);
    // クリーミーな泡：縁から盛り上がり、もこもこ
    const foam = new THREE.Group();
    const foamParts = [
      [new THREE.CylinderGeometry(R - 0.02, R - 0.025, 0.1, 24), () => {}],
      [new THREE.SphereGeometry(R - 0.02, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), (m) => { m.scale.y = 0.42; m.position.y = 0.05; }],
    ];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      foamParts.push([new THREE.SphereGeometry(0.07, 10, 8), (m) => { m.scale.set(1, 0.7, 1); m.position.set(Math.cos(a) * (R - 0.07), 0.07, Math.sin(a) * (R - 0.07)); }]);
    }
    foam.add(mesh(baked('mug3foam', foamParts), Mt.foam, false));
    // なみなみの時だけ、縁から少し垂れる泡
    const drip = mesh(geo('mug2drip', () => new THREE.CapsuleGeometry(0.03, 0.09, 4, 8)), Mt.foam, false);
    drip.position.set(-R * 0.72, -0.05, R * 0.72); foam.add(drip);
    g.add(foam);
    g.scale.setScalar(scale);
    g.userData.setLevel = (l) => {
      l = Math.max(0, Math.min(1, l));
      const hgt = (H - 0.2) * l;
      beer.visible = l > 0.01; foam.visible = l > 0.01;
      beer.scale.y = Math.max(0.001, hgt); beer.position.y = 0.11 + hgt / 2;
      foam.position.y = 0.11 + hgt + 0.04;
      foam.scale.y = l > 0.9 ? 1 : 0.55;
      drip.visible = l > 0.95;
    };
    g.userData.setLevel(1);
    g.userData.warm = () => { foam.visible = false; beer.material = Mt.warm; };
    return g;
  }
  function makeEmptyMug() {
    const Mt = mugMaterials();
    const m = makeMug(); m.userData.setLevel(0);
    // 飲み干した後：内側に泡の跡が輪になって残り、底に少しだけビール
    [0.62, 0.5, 0.38].forEach((y) => {
      const ring = mesh(geo('mug2film', () => new THREE.CylinderGeometry(0.235, 0.235, 0.025, 24, 1, true)), Mt.film, false);
      ring.position.y = y; m.add(ring);
    });
    const dregs = mesh(geo('mug2dregs', () => new THREE.CylinderGeometry(0.215, 0.215, 0.03, 24)), Mt.dregs, false);
    dregs.position.y = 0.125; m.add(dregs);
    return m;
  }
  // 細長いソーセージ：ほぼ一定の太さで、両端だけ丸く閉じる。ゆるく反らせる
  function wurstGeo() {
    return geo('wurst3', () => {
      const L = 1.0, R = 0.085, segs = 40, rad = 18, capLen = 0.08;
      const pos = [], uv = [], idx = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, x = (u - 0.5) * L;
        const bend = Math.sin(u * Math.PI) * 0.06;
        const e = Math.min(u * L, (1 - u) * L); // 端からの距離
        const r = e >= capLen ? R : R * Math.sqrt(Math.max(0, 1 - Math.pow(1 - e / capLen, 2)));
        for (let j = 0; j <= rad; j++) {
          const a = (j / rad) * Math.PI * 2;
          pos.push(x, Math.cos(a) * r, bend + Math.sin(a) * r);
          uv.push(u, j / rad);
        }
      }
      for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) {
        const a = i * (rad + 1) + j, b = a + rad + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    });
  }
  // ソーセージの種類（写真のように色違い）：焼き色の皮をテクスチャで
  const WURST_KINDS = [
    { base: '#c9762f', top: '#8a4012', name: 'brat' },      // こんがり茶色
    { base: '#d8592a', top: '#9c2a0e', name: 'red' },       // オレンジがかった赤
    { base: '#a85a24', top: '#5e2a0a', name: 'dark' },      // 濃い焼き色
    { base: '#c8b48a', top: '#8c7046', name: 'herb', herb: true }, // 白っぽいハーブ入り
    { base: '#c2481e', top: '#7d240a', name: 'rust' },      // 赤茶
  ];
  const wurstMats = {};
  function wurstMat(kind) {
    if (wurstMats[kind.name]) return wurstMats[kind.name];
    const tex = canvasTex(256, 64, (g, w, h) => {
      // v方向が周方向：上側（焼き面）を濃く、つやのハイライトを1本
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, kind.base); gr.addColorStop(0.25, kind.top); gr.addColorStop(0.5, kind.base); gr.addColorStop(0.75, kind.top); gr.addColorStop(1, kind.base);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(60,25,5,${Math.random() * 0.18})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 1 + Math.random() * 2); }
      if (kind.herb) for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${50 + Math.random() * 40},${90 + Math.random() * 40},40,.8)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.fillStyle = 'rgba(255,235,200,.28)'; g.fillRect(0, h * 0.2, w, 3); // つやの筋
    });
    wurstMats[kind.name] = phys({ map: tex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMap: ENV, envMapIntensity: 0.9 });
    return wurstMats[kind.name];
  }
  // 写真のような盛り合わせ：黒い鉄板の楕円皿（木の台付き）にソーセージ5本、ザワークラウト、粒マスタード
  function makeSausagePlate(bites, max, seed) {
    const r = rng(seed);
    const g = new THREE.Group();
    const T = foodTextures();
    const base = mesh(geo('sizzlebase', () => new THREE.CylinderGeometry(0.72, 0.72, 0.07, 36)), new THREE.MeshStandardMaterial({ map: T.board, color: 0x8a5a34, roughness: 0.6 }));
    base.scale.set(1.25, 1, 1); base.position.y = 0.035; g.add(base);
    if (!M_.iron) M_.iron = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, metalness: 0.65, roughness: 0.42, envMap: ENV, envMapIntensity: 0.8 });
    const plate = mesh(geo('sizzle', () => new THREE.CylinderGeometry(0.6, 0.57, 0.06, 36)), M_.iron);
    plate.scale.set(1.25, 1, 1); plate.position.y = 0.1; g.add(plate);
    const rim = mesh(geo('sizzlerim', () => new THREE.TorusGeometry(0.6, 0.025, 6, 40)), M_.iron, false);
    rim.scale.set(1.25, 1, 1); rim.rotation.x = Math.PI / 2; rim.position.y = 0.135; g.add(rim);
    const n = bites <= 0 ? 0 : Math.max(1, Math.ceil(bites / max * 5));
    for (let i = 0; i < n; i++) {
      const s = mesh(wurstGeo(), wurstMat(WURST_KINDS[i % WURST_KINDS.length]));
      s.rotation.y = -0.35 + (r() - 0.5) * 0.12;
      s.position.set(-0.08 + (r() - 0.5) * 0.06, 0.22, -0.38 + i * 0.19);
      g.add(s);
    }
    // ザワークラウト（細切りキャベツを山盛り）
    if (!M_.kraut) {
      M_.kraut = new THREE.MeshStandardMaterial({ color: 0xf1e7b8, roughness: 0.55 });
      M_.kraut2 = new THREE.MeshStandardMaterial({ color: 0xe3d48e, roughness: 0.55 });
      M_.grain = phys({ color: 0xb39431, roughness: 0.45, clearcoat: 0.4 });
    }
    for (let i = 0; i < 90; i++) {
      const k = mesh(geo('kraut', () => new THREE.BoxGeometry(0.12, 0.012, 0.018)), i % 3 ? M_.kraut : M_.kraut2, false);
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.17;
      k.position.set(0.55 + Math.cos(a) * d * 0.8, 0.15 + (0.17 - d) * 1.1 + r() * 0.03, -0.32 + Math.sin(a) * d);
      k.rotation.set(r() * 0.7, r() * Math.PI, r() * 0.7);
      g.add(k);
    }
    // 粒マスタード
    const senf = mesh(geo('senf2', () => new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2)), M_.grain, false);
    senf.scale.set(1.3, 0.55, 0.9); senf.position.set(0.58, 0.13, 0.12); g.add(senf);
    for (let i = 0; i < 14; i++) {
      const gr = mesh(geo('mgrain', () => new THREE.SphereGeometry(0.014, 5, 4)), mat('#6b4a14'), false);
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.1;
      gr.position.set(0.58 + Math.cos(a) * d * 1.2, 0.175 - d * 0.3, 0.12 + Math.sin(a) * d * 0.8); g.add(gr);
    }
    for (let i = 0; i < 10; i++) { // パセリ
      const p = mesh(geo('parsley', () => new THREE.BoxGeometry(0.035, 0.008, 0.03)), mat('#3a8f2f'), false);
      p.position.set(0.52 + (r() - 0.5) * 0.3, 0.3 + r() * 0.04, -0.3 + (r() - 0.5) * 0.3); p.rotation.y = r() * 3; g.add(p);
    }
    return g;
  }
  function makePotatoPan(bites, max, seed) {
    const T = foodTextures();
    const r = rng(seed);
    const g = new THREE.Group();
    // 木の鍋敷き
    const trivet = mesh(geo('trivet', () => new THREE.CylinderGeometry(0.68, 0.68, 0.05, 32)), new THREE.MeshStandardMaterial({ map: T.board, roughness: 0.6 }));
    trivet.position.y = 0.025; g.add(trivet);
    if (!M_.iron) M_.iron = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, metalness: 0.65, roughness: 0.42, envMap: ENV, envMapIntensity: 0.8 });
    const iron = M_.iron;
    const base = new THREE.Group(); base.position.y = 0.05; g.add(base);
    const pan = mesh(geo('pan', () => new THREE.CylinderGeometry(0.6, 0.52, 0.14, 32, 1, true)), iron);
    pan.position.y = 0.07; base.add(pan);
    const panBottom = mesh(geo('panbottom', () => new THREE.CylinderGeometry(0.52, 0.52, 0.03, 32)), iron);
    panBottom.position.y = 0.015; base.add(panBottom);
    const lip = mesh(geo('panlip', () => new THREE.TorusGeometry(0.6, 0.025, 6, 32)), iron, false);
    lip.rotation.x = Math.PI / 2; lip.position.y = 0.14; base.add(lip);
    const handle = mesh(geo('panhandle', () => new THREE.BoxGeometry(0.5, 0.06, 0.11)), iron);
    handle.position.set(0.82, 0.12, 0); base.add(handle);
    if (!M_.panOil) M_.panOil = new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.22, metalness: 0.5, envMap: ENV, envMapIntensity: 0.9 }); // 鍋底は鉄の色（油のツヤだけ残す）
    const oil = mesh(geo('panoil', () => new THREE.CylinderGeometry(0.53, 0.53, 0.01, 32)), M_.panOil, false);
    oil.position.y = 0.035; base.add(oil);
    if (!M_.slice2) {
      // 油のツヤ（クリアコート）とこんがりした縁
      M_.slice2 = phys({ map: T.slice, roughness: 0.45, clearcoat: 0.55, clearcoatRoughness: 0.3, envMap: ENV, envMapIntensity: 0.5 });
      M_.bacon = new THREE.MeshStandardMaterial({ map: T.bacon, roughness: 0.5 });
      M_.baconCrisp = new THREE.MeshStandardMaterial({ color: 0x6e2414, roughness: 0.45 });
      M_.onion2 = phys({ color: 0xc98a3a, roughness: 0.35, clearcoat: 0.4, transparent: true, opacity: 0.92 });
    }
    // スライスを山盛りに（中央ほど高く）
    const n = bites <= 0 ? 0 : Math.ceil(bites / max * 46); // 山盛り
    for (let i = 0; i < n; i++) {
      const s = mesh(geo('slice2', () => new THREE.CylinderGeometry(0.13, 0.12, 0.045, 20)), M_.slice2, false);
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.45;
      s.scale.set(1, 1, 0.82);
      s.rotation.set((r() - 0.5) * 0.8, r() * Math.PI, (r() - 0.5) * 0.8);
      s.position.set(Math.cos(a) * d, 0.12 + Math.pow((0.45 - d) / 0.45, 0.8) * 0.42 * (n / 46) + r() * 0.05, Math.sin(a) * d); base.add(s);
    }
    for (let i = 0; i < Math.ceil(n / 2.5); i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.4;
      const top = 0.2 + Math.pow((0.45 - d) / 0.45, 0.8) * 0.42 * (n / 46);
      const b = mesh(geo('bacon2', () => new THREE.BoxGeometry(0.11, 0.035, 0.065)), i % 2 ? M_.bacon : M_.baconCrisp, false);
      b.position.set(Math.cos(a) * d, top, Math.sin(a) * d); b.rotation.set(r() * 0.4, r() * 3, r() * 0.3); base.add(b);
      const o = mesh(geo('onion2', () => new THREE.TorusGeometry(0.065, 0.013, 4, 12, Math.PI * 1.2)), M_.onion2, false);
      o.position.set(Math.cos(a + 2) * d * 0.9, top + 0.01, Math.sin(a + 2) * d * 0.9); o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.5, 0, r() * 3); base.add(o);
      for (let k = 0; k < 3; k++) {
        const p = mesh(geo('parsley', () => new THREE.BoxGeometry(0.035, 0.008, 0.03)), mat('#3a8f2f'), false);
        p.position.set(Math.cos(a + 1 + k) * d * 0.8, top + 0.04, Math.sin(a + 1 + k) * d * 0.8); p.rotation.y = r() * 3; base.add(p);
      }
      const pep = mesh(geo('pepper', () => new THREE.SphereGeometry(0.012, 4, 3)), mat('#1c1410'), false);
      pep.position.set(Math.cos(a - 1) * d * 0.7, top + 0.035, Math.sin(a - 1) * d * 0.7); base.add(pep);
    }
    return g;
  }
  function makePlate(item, bites, max, seed) {
    return item === 'sausage' ? makeSausagePlate(bites, max, seed) : makePotatoPan(bites, max, seed);
  }
  // 料理やグラスに映り込む、暖色の店内環境
  function makeEnvironment() {
    const tex = canvasTex(512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#fff3d6'); gr.addColorStop(0.45, '#c98a4a'); gr.addColorStop(0.55, '#5a3418'); gr.addColorStop(1, '#2a160a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { // 照明のハイライト
        const x = (i + 0.5) * w / 8, y = h * 0.18;
        const rg = g.createRadialGradient(x, y, 1, x, y, 26);
        rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(1, 'rgba(255,230,180,0)');
        g.fillStyle = rg; g.fillRect(x - 30, y - 30, 60, 60);
      }
    });
    tex.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer);
    const env = pm.fromEquirectangular(tex).texture;
    pm.dispose();
    return env;
  }

  // ---------- テーブル ----------
  function makeTableView(tb) {
    const g = new THREE.Group();
    g.position.set(tb.x * K, 0, tb.y * K);
    const tw = tb.w * K, td = tb.h * K;
    const topTex = TEX.tableWood;
    const top = mesh(new THREE.BoxGeometry(tw, 0.14, td), new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.55 }));
    top.position.y = TABLE_H; g.add(top);
    [-1, 1].forEach((s) => {
      const leg = mesh(new THREE.BoxGeometry(0.16, TABLE_H, td - 0.4), mat('#7a4a22'));
      leg.position.set(s * (tw / 2 - 0.5), TABLE_H / 2, 0); g.add(leg);
    });
    // 白いテーブルクロス（縁が垂れ下がる）
    // 刺繍入りのテーブルクロス（天面は全体柄、側面と垂れは刺繍の帯）
    const clothTop = new THREE.MeshStandardMaterial({ map: TEX.cloth, roughness: 0.92 });
    const plain = new THREE.MeshStandardMaterial({ color: LINEN, roughness: 0.92 });
    const cloth = mesh(new THREE.BoxGeometry(tw + 0.24, 0.03, td + 0.24), [plain, plain, clothTop, plain, plain, plain], false);
    cloth.position.y = TABLE_H + 0.085; g.add(cloth);
    [[tw + 0.24, 0.05, 0, td / 2 + 0.12], [tw + 0.24, 0.05, 0, -td / 2 - 0.12], [0.05, td + 0.24, tw / 2 + 0.12, 0], [0.05, td + 0.24, -tw / 2 - 0.12, 0]].forEach(([w, d, x, z]) => {
      const len = Math.max(w, d);
      const edgeTex = TEX.clothEdge.clone(); edgeTex.needsUpdate = true;
      edgeTex.wrapS = THREE.RepeatWrapping; edgeTex.repeat.set(Math.max(1, Math.round(len / 1.2)), 1);
      const edgeM = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.92 });
      const drape = mesh(new THREE.BoxGeometry(w, 0.42, d), edgeM, false);
      drape.position.set(x, TABLE_H - 0.12, z); g.add(drape);
    });
    // ベンチ（ビアホール風）
    const seatZ = Math.abs(tb.seats[0].y - tb.y) * K;
    [-1, 1].forEach((s) => {
      const bench = mesh(new THREE.BoxGeometry(tw, 0.12, 0.6), mat('#9c6634', { roughness: 0.6 }));
      bench.position.set(0, BENCH_H, s * (seatZ + 0.05)); g.add(bench);
      [-1, 1].forEach((t) => {
        const bl = mesh(geo('benchleg', () => new THREE.BoxGeometry(0.12, BENCH_H, 0.45)), mat('#6e4521'));
        bl.position.set(t * (tw / 2 - 0.5), BENCH_H / 2, s * (seatZ + 0.05)); g.add(bl);
      });
    });
    // テーブルを照らす暖色の灯り（料理がおいしそうに見えるように）
    if (!LOW) { const pl = new THREE.PointLight(0xffc77a, 0.55, 9, 1.6); pl.position.set(0, 5, 0.8); g.add(pl); }
    // 席ごとの手元ジョッキ
    const seatMugs = tb.seats.map((s) => {
      const m = makeMug(MUG_SCALE); m.visible = false;
      const sxs = Math.sign(s.x - tb.x), szs = s.y < tb.y ? -1 : 1;
      // 横からのアングルでも隠れないよう、各お客さんの外側（テーブルの両端寄り）に置く
      m.position.set(sxs * (tw / 2 - 0.32), TABLE_H + 0.1, szs * (td / 2 - 0.36));
      g.add(m); return m;
    });
    const items = new THREE.Group(); items.position.y = TABLE_H + 0.1; g.add(items);
    mergeStatic(g, new Set([items, ...seatMugs])); // テーブル・クロス・ベンチをまとめる
    scene.add(g);
    return { group: g, items, seatMugs, sig: '' };
  }
  function syncTable(tb, isSipping) {
    const v = tableViews.get(tb); if (!v) return;
    // 手元のジョッキ
    tb.seats.forEach((s, i) => {
      const c = s.cust, m = v.seatMugs[i];
      const show = c && c.state === 'seated' && c.hasBeer && !isSipping(c);
      m.visible = !!show;
      if (show) m.userData.setLevel(c.level);
    });
    // 卓上（料理・置きビール・空きジョッキ）は変化したときだけ作り直す
    const sig = JSON.stringify([tb.plates.map((p) => [p.item, p.bites, p.id]), tb.beerStock, tb.warmMugs, tb.emptyMugs]);
    if (sig === v.sig) return;
    v.sig = sig;
    while (v.items.children.length) { disposeTree(v.items.children[0]); v.items.remove(v.items.children[0]); }
    const hw = tb.w * K / 2;
    tb.plates.forEach((p, i) => {
      // 料理はテーブル中央（手前の2人の間から見える位置）に並べる
      const slot = [0, -0.9, 0.9][i] || 0;
      const pm = mergeStatic(makePlate(p.item, p.bites, p.max, p.id * 7919));
      pm.scale.setScalar(FOOD_SCALE);
      pm.position.set(slot, 0, i > 1 ? -0.25 : 0);
      pm.rotation.y = (p.id % 5) * 0.7;
      v.items.add(pm);
    });
    for (let i = 0; i < tb.beerStock; i++) {
      const m = makeMug(0.9 * MUG_SCALE);
      m.position.set(-hw + 0.32 + Math.floor(i / 2) * 0.42, 0, (i % 2 ? 0.2 : -0.2));
      v.items.add(m);
    }
    // ぬるくなったビール：泡が消えて色が沈んだジョッキ
    for (let i = 0; i < tb.warmMugs; i++) {
      const m = makeMug(0.9 * MUG_SCALE); m.userData.setLevel(0.82); m.userData.warm();
      const j = tb.beerStock + i;
      m.position.set(-hw + 0.32 + Math.floor(j / 2) * 0.42, 0, (j % 2 ? 0.2 : -0.2));
      v.items.add(m);
    }
    for (let i = 0; i < tb.emptyMugs; i++) {
      const m = makeEmptyMug(); m.scale.setScalar(0.85 * MUG_SCALE);
      m.position.set(hw - 0.32 - Math.floor(i / 2) * 0.38, 0, (i % 2 ? 0.2 : -0.2));
      v.items.add(m);
    }
  }

  // ---------- 人物 ----------
  function limb(len, r, material) {
    const pivot = new THREE.Group();
    const m = mesh(geo(`limb${len}_${r}`, () => new THREE.CapsuleGeometry(r, len - r * 2, 4, 8)), material);
    m.position.y = -len / 2; pivot.add(m);
    return pivot;
  }
  let apronRef = null;
  const NAVY_APRON = () => mat('#1d2a5c', { side: THREE.DoubleSide, roughness: 0.8 }); // 会計・片付け担当の紺のエプロン
  function makePerson(look) {
    apronRef = null;
    const root = new THREE.Group();
    const body = new THREE.Group(); root.add(body);
    const skin = mat(look.skin, { roughness: 0.6 });
    const hairM = mat(look.hair, { roughness: 0.85 });
    const shoe = mat('#2b1b10');
    let legMat = mat('#34495e'), torsoMat, sleeveMat;
    if (look.outfit === 'dirndl') { legMat = skin; torsoMat = mat(look.dirndl); sleeveMat = mat('#fbfbf7'); }
    else if (look.outfit === 'trachten') {
      torsoMat = new THREE.MeshStandardMaterial({ map: checkedTexture(look.check), roughness: 0.8 }); sleeveMat = torsoMat; legMat = mat('#efe9dc');
    } else if (look.outfit === 'jacket') { torsoMat = mat(shadeHex(look.shirt, -0.55)); sleeveMat = torsoMat; legMat = mat('#2c2c34'); }
    else { torsoMat = mat(look.shirt); sleeveMat = torsoMat; }

    // 脚
    const legs = [-0.19, 0.19].map((x) => {
      const p = limb(1.55, 0.15, legMat); p.position.set(x, 1.6, 0); body.add(p);
      if (look.outfit === 'trachten') {
        const pants = mesh(geo('lederhosen', () => new THREE.CylinderGeometry(0.19, 0.18, 0.62, 10)), mat('#6b4423'));
        pants.position.y = -0.3; p.add(pants);
        const knee = mesh(geo('knee', () => new THREE.CylinderGeometry(0.15, 0.15, 0.25, 10)), skin, false);
        knee.position.y = -0.72; p.add(knee);
      }
      if (look.outfit === 'tshirt') {
        const jeans = mesh(geo('jeans', () => new THREE.CylinderGeometry(0.17, 0.16, 1.3, 10)), mat('#3d5a80'));
        jeans.position.y = -0.68; p.add(jeans);
      }
      const s = mesh(geo('shoe', () => new THREE.BoxGeometry(0.26, 0.16, 0.42)), shoe);
      s.position.set(0, -1.52, 0.08); p.add(s);
      return p;
    });
    // 胴体
    if (look.outfit === 'dirndl') {
      const skirt = mesh(geo('skirt', () => new THREE.CylinderGeometry(0.42, 0.78, 1.2, 18)), mat(look.dirndl));
      skirt.position.y = 1.05; body.add(skirt);
      const apronM = look.apron === 'gingham' ? new THREE.MeshStandardMaterial({ map: gingham(), side: THREE.DoubleSide, roughness: 0.85 }) : mat(look.apron, { side: THREE.DoubleSide });
      const apron = mesh(geo('apron', () => new THREE.CylinderGeometry(0.44, 0.8, 1.1, 18, 1, true, -0.75, 1.5)), apronM, false);
      apronRef = { mesh: apron, normal: apronM };
      if (look.staff) {
        // 会計・片付け担当用：腰に一周巻く紺のエプロン（後ろ姿でもわかる）
        const wrap = mesh(geo('navywrap', () => new THREE.CylinderGeometry(0.45, 0.82, 1.08, 20, 1, true)), NAVY_APRON(), false);
        wrap.position.y = 1.03; wrap.visible = false; body.add(wrap);
        apronRef.wrap = wrap;
      }
      apron.position.y = 1.02; apron.scale.setScalar(1.02); body.add(apron);
      const bodice = mesh(geo('bodice', () => new THREE.CylinderGeometry(0.36, 0.42, 0.7, 16)), torsoMat);
      bodice.position.y = 1.95; body.add(bodice);
      const blouse = mesh(geo('blouse', () => new THREE.CylinderGeometry(0.4, 0.36, 0.42, 16)), mat('#fbfbf7'));
      blouse.position.y = 2.5; body.add(blouse);
      if (look.staff) {
        // 店員の制服：胸元の縁取り・赤い編み上げ・腰のリボン・裾の刺繍
        const trim = mesh(geo('trim', () => new THREE.TorusGeometry(0.37, 0.03, 6, 24)), mat('#5f8a3a'), false);
        trim.rotation.x = Math.PI / 2; trim.position.y = 2.3; body.add(trim);
        for (let i = 0; i < 3; i++) [-1, 1].forEach((d) => {
          const rb = mesh(geo('lacing', () => new THREE.BoxGeometry(0.2, 0.03, 0.02)), mat('#c41e3a'), false);
          rb.position.set(0, 1.78 + i * 0.13, 0.42); rb.rotation.z = d * 0.5; body.add(rb);
        });
        const sash = mesh(geo('sash', () => new THREE.CylinderGeometry(0.44, 0.44, 0.1, 20)), mat('#a3122a', { roughness: 0.4 }), false);
        sash.position.y = 1.62; body.add(sash);
        if (apronRef) apronRef.sash = sash;
        [-1, 1].forEach((d) => {
          const loop = mesh(geo('bowloop', () => new THREE.TorusGeometry(0.09, 0.03, 6, 12)), mat('#a3122a', { roughness: 0.4 }), false);
          loop.position.set(-0.28 + d * 0.1, 1.64, 0.36); loop.rotation.y = 0.5; body.add(loop);
          const tail = mesh(geo('bowtail', () => new THREE.BoxGeometry(0.06, 0.45, 0.02)), mat('#a3122a', { roughness: 0.4 }), false);
          tail.position.set(-0.28 + d * 0.06, 1.38, 0.4); tail.rotation.z = d * 0.15; body.add(tail);
        });
        const hem = mesh(geo('hem', () => new THREE.TorusGeometry(0.78, 0.025, 6, 30)), mat('#5f8a3a'), false);
        hem.rotation.x = Math.PI / 2; hem.position.y = 0.5; body.add(hem);
      } else {
        const lace = mesh(geo('lace', () => new THREE.BoxGeometry(0.12, 0.6, 0.02)), mat('#f4d27a'), false);
        lace.position.set(0, 1.95, 0.41); body.add(lace);
      }
    } else {
      const torso = mesh(geo('torso', () => new THREE.CylinderGeometry(0.44, 0.4, 1.15, 16)), torsoMat);
      torso.position.y = 2.15; body.add(torso);
      if (look.outfit === 'trachten') {
        [-0.18, 0.18].forEach((x) => { const s = mesh(geo('susp', () => new THREE.BoxGeometry(0.08, 1.1, 0.04)), mat('#5a3818'), false); s.position.set(x, 2.15, 0.42); s.rotation.x = -0.05; body.add(s); });
        const bar = mesh(geo('suspbar', () => new THREE.BoxGeometry(0.44, 0.1, 0.04)), mat('#5a3818'), false); bar.position.set(0, 2.3, 0.44); body.add(bar);
      } else if (look.outfit === 'jacket') {
        const v = mesh(geo('vneck', () => new THREE.ConeGeometry(0.16, 0.6, 3)), mat('#f2f2f2'), false); v.rotation.x = Math.PI; v.position.set(0, 2.42, 0.38); body.add(v);
      }
    }
    // 腕
    const arms = [-1, 1].map((s) => {
      const p = limb(1.05, 0.12, sleeveMat); p.position.set(s * 0.53, 2.65, 0);
      p.rotation.z = s * 0.12;
      const hand = mesh(geo('hand', () => new THREE.SphereGeometry(0.11, 10, 8)), skin); hand.position.y = -1.05; p.add(hand);
      if (look.outfit === 'dirndl') { const puff = mesh(geo('puff', () => new THREE.SphereGeometry(0.2, 12, 10)), mat('#ffffff')); puff.position.y = -0.08; p.add(puff); }
      body.add(p); return p;
    });
    // 頭
    const head = new THREE.Group(); head.position.y = 3.13; body.add(head);
    const neck = mesh(geo('neck', () => new THREE.CylinderGeometry(0.13, 0.15, 0.25, 10)), skin); neck.position.y = -0.38; head.add(neck);
    const skull = mesh(geo('head', () => new THREE.SphereGeometry(0.37, 20, 16)), skin); skull.scale.set(1, 1.08, 1); head.add(skull);
    [-1, 1].forEach((s) => { const e = mesh(geo('ear', () => new THREE.SphereGeometry(0.08, 8, 6)), skin, false); e.position.set(s * 0.36, 0, 0); head.add(e); });
    const nose = mesh(geo('nose', () => new THREE.SphereGeometry(0.06, 8, 6)), mat(shadeHex(look.skin, -0.08)), false); nose.position.set(0, -0.03, 0.37); head.add(nose);
    const eyeM = mat('#1e140c', { roughness: 0.3 });
    let eyes;
    if (look.staff) {
      // 店員：頭を少し大きく、ぱっちりした瞳（白目＋瞳＋光）とまつ毛
      head.scale.setScalar(1.14);
      eyes = [-1, 1].map((s) => {
        const e = new THREE.Group(); e.position.set(s * 0.14, 0.05, 0.31);
        const white = mesh(geo('eyewhite', () => new THREE.SphereGeometry(0.075, 12, 10)), mat('#ffffff', { roughness: 0.3 }), false); white.scale.set(1, 1.15, 0.5); e.add(white);
        const iris = mesh(geo('iris', () => new THREE.SphereGeometry(0.058, 12, 10)), mat('#4a2c18', { roughness: 0.25 }), false); iris.scale.set(1, 1.15, 0.5); iris.position.z = 0.025; e.add(iris);
        const shine = mesh(geo('shine', () => new THREE.SphereGeometry(0.02, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xffffff }), false); shine.position.set(0.02, 0.03, 0.05); e.add(shine);
        const lash = mesh(geo('lash', () => new THREE.BoxGeometry(0.17, 0.025, 0.02)), mat('#1e140c'), false); lash.position.set(s * 0.01, 0.085, 0.03); lash.rotation.z = -s * 0.15; e.add(lash);
        head.add(e); return e;
      });
    } else {
      eyes = [-1, 1].map((s) => { const e = mesh(geo('eye', () => new THREE.SphereGeometry(0.045, 8, 6)), eyeM, false); e.position.set(s * 0.13, 0.07, 0.33); head.add(e); return e; });
    }
    const brows = [-1, 1].map((s) => { const b = mesh(geo('brow', () => new THREE.BoxGeometry(0.13, 0.025, 0.02)), hairM, false); b.position.set(s * 0.13, 0.17, 0.34); head.add(b); return b; });
    const cheekM = new THREE.MeshStandardMaterial({ color: look.staff ? 0xff7a8a : 0xe0463c, transparent: true, opacity: 0, roughness: 0.8 });
    const cheeks = [-1, 1].map((s) => { const c = mesh(geo('cheek', () => new THREE.SphereGeometry(0.075, 8, 6)), cheekM, false); c.scale.z = 0.4; c.position.set(s * 0.21, -0.07, 0.3); head.add(c); return c; });
    const mouth = mesh(geo('mouth', () => new THREE.TorusGeometry(0.07, 0.018, 6, 12, Math.PI)), mat(look.staff ? '#d6445a' : '#7a2e22'), false);
    mouth.position.set(0, -0.15, 0.335); mouth.rotation.z = Math.PI; head.add(mouth);
    // 髪
    const capGeo = geo('haircap', () => new THREE.SphereGeometry(0.4, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52));
    if (look.hairStyle !== 'bald') {
      const cap = mesh(capGeo, hairM); cap.rotation.x = -0.35; cap.position.set(0, 0.02, -0.02); cap.scale.set(1, 1.05, 1); head.add(cap);
    } else {
      [-1, 1].forEach((s) => { const sd = mesh(geo('side', () => new THREE.SphereGeometry(0.14, 8, 6)), hairM, false); sd.position.set(s * 0.32, -0.02, -0.08); head.add(sd); });
    }
    if (look.hairStyle === 'long') { const back = mesh(geo('hairlong', () => new THREE.BoxGeometry(0.72, 0.85, 0.28)), hairM); back.position.set(0, -0.25, -0.2); head.add(back); }
    if (look.hairStyle === 'bun') { const b = mesh(geo('bun', () => new THREE.SphereGeometry(0.17, 10, 8)), hairM); b.position.set(0, 0.36, -0.2); head.add(b); }
    if (look.hairStyle === 'braids') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const b = mesh(geo('braid', () => new THREE.SphereGeometry(0.075, 8, 6)), hairM, false); b.position.set(s * 0.33, -0.15 - i * 0.13, -0.05); head.add(b); }
    if (look.hairStyle === 'ponytail') for (let i = 0; i < 5; i++) { const b = mesh(geo('tail', () => new THREE.SphereGeometry(0.11, 10, 8)), hairM, false); b.position.set(0, 0.2 - i * 0.14, -0.38 - Math.sin(i * 0.6) * 0.08); b.scale.setScalar(1 - i * 0.1); head.add(b); }
    if (look.staff) {
      // 髪に赤いリボン
      const bowM = mat('#d0102c', { roughness: 0.4 });
      const pos = look.hairStyle === 'braids' ? [[-0.33, -0.66, -0.05], [0.33, -0.66, -0.05]] : look.hairStyle === 'ponytail' ? [[0, 0.25, -0.38]] : look.hairStyle === 'bun' ? [[0, 0.36, -0.06]] : [[0.24, 0.3, 0.12]];
      pos.forEach(([x, y, z]) => [-1, 1].forEach((d) => {
        const w = mesh(geo('ribbon', () => new THREE.ConeGeometry(0.07, 0.14, 8)), bowM, false);
        w.position.set(x + d * 0.07, y, z); w.rotation.z = d * Math.PI / 2; head.add(w);
      }));
    }
    if (look.hairStyle === 'curly') for (let i = 0; i < 9; i++) { const b = mesh(geo('curl', () => new THREE.SphereGeometry(0.12, 8, 6)), hairM, false); const a = (i / 9) * Math.PI * 2; b.position.set(Math.cos(a) * 0.28, 0.25, Math.sin(a) * 0.28 - 0.05); head.add(b); }
    if (look.beard === 'full') { const bd = mesh(geo('beard', () => new THREE.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)), hairM, false); bd.position.set(0, -0.08, 0.1); bd.scale.set(1.05, 1.1, 0.95); head.add(bd); }
    if (look.beard) { const mu = mesh(geo('mustache', () => new THREE.CapsuleGeometry(0.035, 0.16, 4, 6)), hairM, false); mu.rotation.z = Math.PI / 2; mu.position.set(0, -0.1, 0.35); head.add(mu); }
    if (look.glasses) [-1, 1].forEach((s) => { const gl = mesh(geo('glass', () => new THREE.TorusGeometry(0.085, 0.014, 6, 16)), mat('#222'), false); gl.position.set(s * 0.13, 0.07, 0.36); head.add(gl); });
    if (look.hat === 'tyrol') {
      const brim = mesh(geo('brim', () => new THREE.CylinderGeometry(0.55, 0.55, 0.04, 20)), mat('#2f5d34')); brim.position.y = 0.3; head.add(brim);
      const crown = mesh(geo('crown', () => new THREE.CylinderGeometry(0.27, 0.34, 0.34, 16)), mat('#2f5d34')); crown.position.y = 0.48; head.add(crown);
      const band = mesh(geo('band', () => new THREE.CylinderGeometry(0.345, 0.345, 0.07, 16)), mat('#7a4a21'), false); band.position.y = 0.35; head.add(band);
      const feather = mesh(geo('feather', () => new THREE.BoxGeometry(0.04, 0.45, 0.02)), mat('#efe3c8'), false); feather.position.set(0.3, 0.55, -0.05); feather.rotation.z = -0.5; head.add(feather);
    } else if (look.hat === 'flowers') {
      ['#e74c3c', '#f1c40f', '#ffffff', '#9b59b6', '#e74c3c', '#f1c40f', '#ffffff'].forEach((c, i) => {
        const f = mesh(geo('flower', () => new THREE.SphereGeometry(0.075, 8, 6)), mat(c), false);
        const a = Math.PI * (0.05 + i * 0.15); f.position.set(Math.cos(a) * 0.36, 0.22 + Math.sin(a) * 0.05, Math.sin(a) * 0.1 - 0.02); head.add(f);
      });
    }
    // 手に持つジョッキ（飲むとき）
    const handMug = makeMug(0.85); handMug.position.set(0, -1.15, 0.1); handMug.rotation.x = 0.6; handMug.visible = false; arms[1].add(handMug);
    // スタッフのトレイ
    const tray = new THREE.Group();
    const trayDisc = mesh(geo('tray', () => new THREE.CylinderGeometry(0.55, 0.55, 0.04, 20)), mat('#c9c9c9', { metalness: 0.7, roughness: 0.3 }));
    tray.add(trayDisc);
    const trayItems = new THREE.Group(); trayItems.position.y = 0.03; tray.add(trayItems);
    tray.position.set(0.45, 2.15, 0.75); tray.visible = false; body.add(tray);

    // 描画を軽く：動かない部品（体・髪・帽子など）を素材ごとにまとめる。動く部品（手足・目・口・エプロン）はそのまま
    const keepBody = new Set([...legs, ...arms, head, tray]);
    if (apronRef) [apronRef.mesh, apronRef.wrap, apronRef.sash].forEach((m) => m && keepBody.add(m));
    mergeStatic(body, keepBody);
    mergeStatic(head, new Set([...eyes, ...brows, mouth, ...cheeks]));
    root.userData = { body, legs, arms, head, eyes, brows, mouth, cheekM, handMug, tray, trayItems, traySig: '', last: null, apron: apronRef };
    scene.add(root);
    return root;
  }
  function shadeHex(hex, amt) {
    const c = new THREE.Color(hex);
    c.offsetHSL(0, 0, amt);
    return '#' + c.getHexString();
  }

  // ent: 客またはスタッフ。st: {seated, faceZ, sip, mood, flush, tray:{item,count}, walking}
  function syncPerson(ent, look, st, time) {
    let root = peopleViews.get(ent);
    if (!root) { root = makePerson(look); peopleViews.set(ent, root); }
    root.userData.seen = true;
    const u = root.userData;
    const x = ent.x * K, z = ent.y * K;
    // 向き
    if (u.last) {
      const dx = x - u.last.x, dz = z - u.last.z;
      if (Math.hypot(dx, dz) > 0.002) u.heading = Math.atan2(dx, dz);
    }
    u.last = { x, z };
    let heading = u.heading || 0;
    if (st.faceZ !== undefined && !ent.moving) heading = st.faceZ > 0 ? 0 : Math.PI;
    if (st.faceCounter && !ent.moving && COUNTER) heading = COUNTER.axis === 'z' ? -Math.PI / 2 : 0;
    root.rotation.y += ((((heading - root.rotation.y) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * 0.25;
    // 姿勢
    const walkT = time * 9 + (ent.bob || 0);
    const swing = ent.moving ? Math.sin(walkT) * 0.55 : 0;
    const bounce = ent.moving ? Math.abs(Math.sin(walkT)) * 0.08 : 0;
    root.position.set(x, (st.seated ? BENCH_H + 0.06 - 1.6 : 0) + bounce, z);
    u.legs[0].rotation.x = st.seated ? -1.5 : swing;
    u.legs[1].rotation.x = st.seated ? -1.5 : -swing;
    u.arms[0].rotation.x = st.seated ? -0.9 : -swing * 0.8;
    if (st.sip) { u.arms[1].rotation.x = -2.5; u.arms[1].rotation.z = -0.5; }
    else if (st.tray) { u.arms[1].rotation.x = -1.35; u.arms[1].rotation.z = 0.15; }
    else { u.arms[1].rotation.x = st.seated ? -0.9 : swing * 0.8; u.arms[1].rotation.z = 0.12; }
    u.handMug.visible = !!st.sip;
    if (st.sip) u.handMug.userData.setLevel(st.level || 0.5);
    u.head.rotation.x = st.sip ? -0.35 : 0;
    // 表情
    const blink = ((time + (look.blinkSeed || 0)) % 4) < 0.12;
    u.eyes.forEach((e) => { e.scale.y = blink || (st.mood === 'happy' && !look.staff) ? 0.3 : 1; });
    u.brows[0].rotation.z = st.mood === 'angry' ? -0.45 : 0;
    u.brows[1].rotation.z = st.mood === 'angry' ? 0.45 : 0;
    u.mouth.rotation.z = st.mood === 'angry' ? 0 : Math.PI;
    u.mouth.scale.set(st.sip ? 0.6 : 1, st.mood === 'meh' ? 0.2 : 1, 1);
    u.cheekM.opacity = Math.min(0.7, Math.max(st.flush || 0, look.staff ? 0.45 : 0));
    // トレイ
    if (u.apron) {
      u.apron.mesh.material = st.navy ? NAVY_APRON() : u.apron.normal;
      if (u.apron.wrap) u.apron.wrap.visible = !!st.navy;
      if (u.apron.sash) u.apron.sash.material = st.navy ? mat('#1d2a5c', { roughness: 0.4 }) : mat('#a3122a', { roughness: 0.4 });
    }
    u.tray.visible = !!st.tray;
    if (st.tray) {
      const sig = st.tray.item + st.tray.count;
      if (sig !== u.traySig) {
        u.traySig = sig;
        const ti = u.trayItems; while (ti.children.length) ti.remove(ti.children[0]);
        if (st.tray.item === 'beer') {
          for (let i = 0; i < Math.min(8, st.tray.count); i++) {
            const m = makeMug(0.62); const a = (i / Math.max(1, Math.min(8, st.tray.count))) * Math.PI * 2;
            const r = st.tray.count > 1 ? (i < 6 ? 0.3 : 0.05) : 0;
            m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); ti.add(m);
          }
        } else if (st.tray.item === 'check') {
          const folder = mesh(geo('folder', () => new THREE.BoxGeometry(0.35, 0.05, 0.5)), mat('#2b1b10')); folder.position.y = 0.04; ti.add(folder);
          const coin = mesh(geo('coin', () => new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12)), mat('#e0b23a', { metalness: 0.8, roughness: 0.3 })); coin.position.set(0.25, 0.04, 0.1); ti.add(coin);
        } else {
          for (let i = 0; i < st.tray.count; i++) {
            const p = cachedPlate(st.tray.item, 11 + i); p.scale.setScalar(0.6); p.position.y = i * 0.16; ti.add(p);
          }
        }
      }
    }
  }
  // ジョッキを下げる・皿を下げるスタッフのトレイ（空き食器）
  function beginFrame() { peopleViews.forEach((r) => { r.userData.seen = false; }); }
  function endFrame() {
    peopleViews.forEach((r, ent) => { if (!r.userData.seen) { scene.remove(r); disposeTree(r); peopleViews.delete(ent); } });
  }
  let lastT = 0;
  function render() {
    // ビールの泡（炭酸）が下から立ちのぼる
    if (FT && FT.beer) { const now = performance.now() / 1000; FT.beer.offset.y -= Math.min(0.05, now - lastT) * 0.35; lastT = now; }
    // 軽量モード：影の更新は3フレームに1回（人の動きはゆっくりなので見た目はほぼ変わらない）
    if (LOW) { frameNo++; renderer.shadowMap.autoUpdate = false; if (frameNo % 3 === 0) renderer.shadowMap.needsUpdate = true; }
    renderer.render(scene, camera);
  }
  let frameNo = 0;
  function project(xpx, ypx, h) {
    const v = new THREE.Vector3(xpx * K, h, ypx * K).project(camera);
    return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight, visible: v.z < 1 };
  }

  // カウンターに出した料理・ビール（スタッフが取りに来る）
  // list: [{ x, y (px: スタッフの立ち位置), item, shown }]
  function syncCounter(list) {
    if (!counterGroup || !COUNTER) return;
    const sig = JSON.stringify(list.map((c) => [c.x, c.y, c.item, c.shown]));
    if (sig === counterSig) return;
    counterSig = sig;
    while (counterGroup.children.length) counterGroup.remove(counterGroup.children[0]);
    for (const c of list) {
      const along = (COUNTER.axis === 'z' ? c.y : c.x) * K; // カウンターに沿った位置
      for (let i = 0; i < c.shown; i++) {
        let o, off, side;
        if (c.item === 'beer') { // 4本×2列に並べる
          o = makeMug(0.85);
          off = ((i % 4) - 1.5) * 0.34; side = i < 4 ? -0.2 : 0.2;
        } else {
          o = cachedPlate(c.item, 31 + i); o.scale.setScalar(0.55);
          off = (i - 1) * 0.78; side = 0;
        }
        if (COUNTER.axis === 'z') o.position.set(COUNTER.at + side, COUNTER.top, along + off);
        else o.position.set(along + off, COUNTER.top, COUNTER.at + side);
        counterGroup.add(o);
      }
    }
  }

  // 閉店：照明を落とす
  function setDim(on) {
    if (hemi) hemi.intensity = (LOW ? 0.75 : 0.55) * (on ? 0.4 : 1);
    if (sunLight) sunLight.intensity = 0.85 * (on ? 0.35 : 1);
  }
  // 開店前の準備：料理・ジョッキ・人物を一度描画用に準備しておき、プレイ中に引っかからないようにする
  function warmup(looks) {
    const tmp = new THREE.Group(); tmp.position.set(worldW / 2, 0, worldH / 2); scene.add(tmp);
    tmp.add(mergeStatic(makePlate('sausage', 5, 5, 1)), mergeStatic(makePlate('potato', 5, 5, 2)));
    tmp.add(makeMug(), makeEmptyMug());
    const warm = makeMug(); warm.userData.warm(); tmp.add(warm);
    cachedPlate('sausage', 11); cachedPlate('potato', 11);
    const people = looks.map((l) => { const r = makePerson(l); scene.remove(r); tmp.add(r); return r; });
    people.forEach((r) => { const u = r.userData; if (u.apron && u.apron.wrap) u.apron.wrap.visible = true; u.tray.visible = true; u.handMug.visible = true; });
    try { renderer.compile(scene, camera); renderer.render(scene, camera); } catch (_) { /* ignore */ }
    scene.remove(tmp); disposeTree(tmp);
  }

  window.Scene3D = {
    init, build, fitCamera, setView, setPitch, syncTable, syncCounter, setDim, warmup, LOW,
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries }), syncPerson, beginFrame, endFrame, render, project,
    TABLE_H, BENCH_H,
  };
})();
