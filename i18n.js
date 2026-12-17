'use strict';
/*
 * 多言語対応（15言語。文言は lang/<言語>.js）
 * - HTML: data-i18n="key"（テキスト）, data-i18n-html="key"（HTML）, data-i18n-title="key"（title属性）
 * - JS:   I18N.t('key', { n: 3 })
 */
(() => {
  // 言語ごとの文言は lang/<言語>.js（window.I18N_DICT に登録される）
  const STR = window.I18N_DICT || {};
  const LANGS = ['ja', 'en', 'es', 'pt-BR', 'de', 'fr', 'it', 'ko', 'zh-TW', 'id', 'ru', 'vi', 'tr', 'th', 'ar'].filter((l) => STR[l]);
  const RTL = ['ar'];
  const KEY = 'oktoberfest-lang';

  // 'pt' 'zh-Hant-TW' 'in' などの言語コードを、対応している言語に寄せる
  function normalize(code) {
    if (!code) return null;
    const c = String(code).replace('_', '-').toLowerCase();
    const exact = LANGS.find((l) => l.toLowerCase() === c);
    if (exact) return exact;
    const base = c.split('-')[0];
    if (base === 'pt') return 'pt-BR';
    if (base === 'zh') return 'zh-TW';
    if (base === 'in') return 'id';
    return LANGS.find((l) => l.toLowerCase().split('-')[0] === base) || null;
  }
  // 選ぶ順：URL の ?lang= → 前に選んだ言語 → 端末の言語 → 英語
  function detect() {
    const q = normalize(new URLSearchParams(location.search).get('lang'));
    if (q) return q;
    try { const s = normalize(localStorage.getItem(KEY)); if (s) return s; } catch (_) { /* ignore */ }
    for (const n of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) {
      const l = normalize(n); if (l) return l;
    }
    return 'en';
  }
  let lang = detect();
  const listeners = [];

  function t(key, vars) {
    let s = (STR[lang] && STR[lang][key]);
    if (s === undefined) s = STR.en[key];
    if (s === undefined) s = STR.ja[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
    return s;
  }
  function apply(root = document) {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    root.querySelectorAll('[data-lang-only]').forEach((el) => { el.hidden = el.dataset.langOnly !== lang; });
    root.querySelectorAll('.lang-switch').forEach((box) => {
      const sel = box.querySelector('select'), face = box.querySelector('.face');
      if (sel) sel.value = lang;
      if (face) face.textContent = short(lang);
    });
  }
  function set(l) {
    l = normalize(l);
    if (!l || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (_) { /* ignore */ }
    apply();
    listeners.forEach((fn) => fn(l));
  }
  const short = (l) => l.split('-')[0].toUpperCase();
  // 言語の切り替え：.lang-switch に「🌐 JA」の表示と、透明なセレクト（15言語の一覧）を重ねて置く
  function mountSwitch(root = document) {
    root.querySelectorAll('.lang-switch').forEach((box) => {
      box.innerHTML = `<span class="face">${short(lang)}</span><select aria-label="${t('language')}">${
        LANGS.map((l) => `<option value="${l}"${l === lang ? ' selected' : ''}>${STR[l].langName}</option>`).join('')}</select>`;
      box.querySelector('select').onchange = (e) => set(e.target.value);
    });
  }

  window.I18N = {
    t, apply, set, LANGS, mountSwitch,
    get lang() { return lang; },
    onChange(fn) { listeners.push(fn); },
  };
  document.addEventListener('DOMContentLoaded', () => { mountSwitch(); apply(); });
  if (document.readyState !== 'loading') { mountSwitch(); apply(); }
})();
