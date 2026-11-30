'use strict';
/*
 * 多言語対応（日本語 / English / Deutsch）
 * - HTML: data-i18n="key"（テキスト）, data-i18n-html="key"（HTML）, data-i18n-title="key"（title属性）
 * - JS:   I18N.t('key', { n: 3 })
 */
(() => {
  const STR = {
    ja: {
      langName: '日本語',
      title: 'オクトーバーフェスト',
      tagline: '閉店まで3分。何人のお客さんを会計まで導けるか！',
      start: '開店する',
      howto: '遊び方',
      backToGame: 'ゲームに戻る',
      best: 'これまでのベスト: {g}人 ／ {s}€',
      todayBest: '今日のベスト: {g}人 ／ {s}€',
      dayLabel: '本日の営業 {d}',
      sameDay: '今日は誰が遊んでも同じお客さんが同じ順番で来ます。日付が変わると別の顔ぶれに。',
      hudTime: '閉店までの残り時間',
      hudGuests: '会計した客数',
      hudSales: '売上',
      hudQueue: '入口で待っている組数',
      hudPop: '人気：裁きが上手いほど上がり、お客さんがどんどん来ます',
      passBy: '満員か…また来よう',
      hudStaff: '待機中のスタッフ',
      unitGuests: '人',
      queueLabel: '待ち',
      unitGroups: '組',
      pause: '一時停止 (P)',
      sound: 'サウンド',
      language: '言語',
      beer: 'ビール', potato: 'ジャーマンポテト', sausage: 'ソーセージ', check: '会計・片付け',
      no3d: 'このブラウザは3D表示（WebGL）に対応していません。',
      hint: 'ボタンでスタッフが出発。ビールは空いた人へ、料理は空いているテーブルへ。人ボタンは会計と片付け（同時に6人まで）',
      opened: '開店！ 閉店まで3分',
      allOut: 'スタッフが全員出払っています！',
      paused: '一時停止中',
      tableNo: '{n}番',
      enough: 'もう十分！',
      giveUp: '…まあいいか',
      angry: '😠 もう帰る！',
      full: '😠 満席かよ！',
      angryThirst: '🍺 ビールが来ない！',
      warm: '🍺 ぬるくなった -2€',
      angryQueue: '⏳ 待たせすぎ！',
      whyThirst: '{n}番テーブル：ビールが来なくて怒って帰った',
      whyQueue: '入口で待ちくたびれて{n}人帰った',
      whyDine: '{n}番テーブル：会計が来なくて食い逃げされた',
      resWhy: '怒った理由：ビールが来ない {thirst}人 ／ 入口で待ちくたびれ {queue}人 ／ 会計が来ない {dine}人',
      beerBoost: 'ビールが進む！',
      checkPlease: 'お会計！',
      tip: '（チップ{n}）',
      dineDash: '💶 会計が来ない！食い逃げ -{n}€',
      closed: '🔔 閉店！ Feierabend!',
      resGuests: '会計した客数',
      resSales: '売上',
      newBest: '🏆 自己ベスト！',
      resStats: '配膳 {served}品 ・ 会計 {paid}卓 ・ 怒って帰った {angry}人 ・ 食い逃げ {dine}卓 ・ ロス {waste}€',
      waste: 'ロス -{n}€',
      resUnpaid: '閉店時に未会計だった分: {n}€',
      // web-only:start
      storeGet: 'Android アプリ', storeName: 'Google Play で入手',
      // web-only:end
      toTitle: 'タイトルへ',
      resume: '再開する',
      privacy: 'プライバシーポリシー',
      privacyUrl: 'https://techgym.jp/privacy-policy/',
      adSettings: '広告の設定',
      rescueTitle: '💶 {n}番テーブルが食い逃げ！（{b}€）',
      rescueWatch: '▶ 広告を見て呼び止める',
      rescueNote: '呼び止めると会計して帰ります（この営業であと {n} 回）',
      rescueNext: 'つぎへ ({s})',
      rescueLoading: '広告を読み込み中…',
      rescueFail: '広告を読み込めませんでした',
      rescued: '💶 呼び止めて会計！ +{n}€',
      rescuedToast: '{n}番テーブルを呼び止めて会計できました',
      resRescued: '食い逃げの呼び止め {n} 回',
      shareRescued: '（呼び止め{n}回）',
      retry: 'もう一度営業する',
      preparing: '準備中…',
      share: 'シェアする',
      shareX: 'でポスト',
      copied: 'シェア用の文章をコピーしました',
      shareText: '🍺 オクトーバーフェスト（{d}の営業）で{g}人を会計、売上{s}€！🥨 あなたは何人さばける？',
      closedBig: '閉店！',
    },
    en: {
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
    },
    de: {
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
    },
  };
  const LANGS = ['ja', 'en', 'de'];
  const KEY = 'oktoberfest-lang';

  function detect() {
    try { const s = localStorage.getItem(KEY); if (LANGS.includes(s)) return s; } catch (_) { /* ignore */ }
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) return q;
    const nav = (navigator.language || 'ja').slice(0, 2).toLowerCase();
    return LANGS.includes(nav) ? nav : 'ja';
  }
  let lang = detect();
  const listeners = [];

  function t(key, vars) {
    let s = (STR[lang] && STR[lang][key]);
    if (s === undefined) s = STR.ja[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
    return s;
  }
  function apply(root = document) {
    document.documentElement.lang = lang;
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    root.querySelectorAll('[data-lang-only]').forEach((el) => { el.hidden = el.dataset.langOnly !== lang; });
    root.querySelectorAll('.lang-switch button').forEach((b) => b.classList.toggle('on', b.dataset.lang === lang));
  }
  function set(l) {
    if (!LANGS.includes(l) || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (_) { /* ignore */ }
    apply();
    listeners.forEach((fn) => fn(l));
  }
  // 言語切替ボタンを .lang-switch に生成
  function mountSwitch() {
    document.querySelectorAll('.lang-switch').forEach((box) => {
      box.innerHTML = LANGS.map((l) => `<button type="button" data-lang="${l}">${l.toUpperCase()}</button>`).join('');
      box.querySelectorAll('button').forEach((b) => { b.onclick = () => set(b.dataset.lang); });
    });
  }

  window.I18N = {
    t, apply, set, LANGS,
    get lang() { return lang; },
    onChange(fn) { listeners.push(fn); },
  };
  document.addEventListener('DOMContentLoaded', () => { mountSwitch(); apply(); });
  if (document.readyState !== 'loading') { mountSwitch(); apply(); }
})();
