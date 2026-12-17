// Google Play 用の画像を15言語で作る：
//   fastlane/metadata/android/<locale>/images/phoneScreenshots/1.png … 6.png（1080×1920）
//   fastlane/metadata/android/<locale>/images/featureGraphic.png（1024×500）
// 文言は store-text.json。フォントは Noto（fontsource）を使う：
//   npm i --no-save @fontsource/noto-sans @fontsource/noto-sans-jp @fontsource/noto-sans-kr @fontsource/noto-sans-tc @fontsource/noto-sans-thai @fontsource/noto-sans-arabic
//   node docs/store/i18n/make-images.js   （FONT_DIR=<node_modules のある場所> で別の場所も指定できる）
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const SRC = path.join(__dirname, 'src');
const TEXT = require('./store-text.json');
const FONT_DIR = path.join(process.env.FONT_DIR || ROOT, 'node_modules/@fontsource');
const KEYS = ['1-busy', '2-beer', '3-food', '4-check', '5-popular', '6-result'];
const FONT = {
  'ja-JP': '"Noto Sans JP"', 'ko-KR': '"Noto Sans KR"', 'zh-TW': '"Noto Sans TC"', th: '"Noto Sans Thai"', ar: '"Noto Sans Arabic"',
};
const fontCss = ['noto-sans', 'noto-sans-jp', 'noto-sans-kr', 'noto-sans-tc', 'noto-sans-thai', 'noto-sans-arabic']
  .flatMap((f) => [700, 900].map((w) => `<link rel="stylesheet" href="file://${FONT_DIR}/${f}/${w}.css">`)).join('');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const head = (loc, w, h, css) => `<!doctype html><html lang="${loc}" dir="${loc === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8">${fontCss}<style>
  html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;font-family:${FONT[loc] ? FONT[loc] + ',' : ''}"Noto Sans",sans-serif}${css}</style></head>`;
const shot = (loc, img, [l1, l2]) => head(loc, 1080, 1920, `
  body{background:#24160c}
  .cap{position:absolute;left:0;top:0;width:1080px;height:300px;box-sizing:border-box;padding:0 40px;background:radial-gradient(circle at 50% 30%,#a3243a,#7a1a2c 60%,#4e0f1b);
    display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .a{color:#fff;font-weight:900;line-height:1.2;text-shadow:0 4px 0 rgba(0,0,0,.35);white-space:nowrap}
  .b{color:#ffd45a;font-weight:900;line-height:1.25;text-shadow:0 4px 0 rgba(0,0,0,.35);white-space:nowrap}
  .band{position:absolute;left:0;top:300px;width:1080px;height:14px;background:repeating-linear-gradient(45deg,#2a7fd4 0 14px,#fff 14px 28px)}
  img{position:absolute;left:0;top:300px;width:1080px;height:1620px}`) +
  `<body><div class="cap"><div class="a">${l1}</div><div class="b">${l2}</div></div><img src="data:image/png;base64,${b64(img)}"><div class="band"></div></body></html>`;
const feature = (loc, title, sub, icon, hall) => {
  const rtl = loc === 'ar', side = rtl ? 'right' : 'left';
  return head(loc, 1024, 500, `
  .bg{position:absolute;inset:0;background:url(data:image/png;base64,${hall}) center 40%/cover;${rtl ? "transform:scaleX(-1);" : ""}}
  .shade{position:absolute;inset:0;background:linear-gradient(${rtl ? 270 : 90}deg,rgba(74,13,22,.96) 0%,rgba(122,26,44,.9) 45%,rgba(122,26,44,.2) 70%,rgba(0,0,0,0) 85%)}
  .icon{position:absolute;${side}:44px;top:44px;width:150px;height:150px;border-radius:32px;box-shadow:0 8px 24px rgba(0,0,0,.45)}
  .txt{position:absolute;${side}:44px;top:214px;width:600px}
  .t{white-space:nowrap;color:#ffd45a;font-weight:900;line-height:1.15;text-shadow:0 4px 0 rgba(0,0,0,.4)}
  .s{margin-top:14px;color:#fff;font-weight:800;font-size:32px;line-height:1.3;text-shadow:0 3px 0 rgba(0,0,0,.4)}
  .band{position:absolute;left:0;right:0;bottom:0;height:16px;background:repeating-linear-gradient(45deg,#2a7fd4 0 16px,#fff 16px 32px)}`) +
  `<body><div class="bg"></div><div class="shade"></div><img class="icon" src="data:image/png;base64,${icon}">
   <div class="txt"><div class="t">${/[:：]/.test(title) ? title.replace(/(\s?[:：])\s*/, '$1<br>') : title.replace(/\s+/, '<br>')}</div><div class="s">${sub}</div></div><div class="band"></div></body></html>`;
};
// 文字が枠に収まるよう、はみ出したらフォントを小さくする
async function fit(p, sel, start, maxW, maxH) {
  await p.evaluate(([sel, start, maxW, maxH]) => {
    document.querySelectorAll(sel).forEach((el) => {
      let s = start; el.style.fontSize = s + 'px';
      while (s > 20 && (el.scrollWidth > maxW || (maxH && el.offsetHeight > maxH))) { s -= 2; el.style.fontSize = s + 'px'; }
    });
  }, [sel, start, maxW, maxH]);
}
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  const tmp = path.join(require('os').tmpdir(), 'store-image.html');
  const icon = b64(path.join(ROOT, 'assets/icon-only.png'));
  const hall = b64(path.join(SRC, 'hall-wide.png'));
  for (const [loc, d] of Object.entries(TEXT)) {
    if (loc.startsWith('_')) continue;
    const dir = path.join(ROOT, 'fastlane/metadata/android', loc, 'images');
    fs.mkdirSync(path.join(dir, 'phoneScreenshots'), { recursive: true });
    await p.setViewportSize({ width: 1080, height: 1920 });
    for (let i = 0; i < KEYS.length; i++) {
      fs.writeFileSync(tmp, shot(loc, path.join(SRC, `${d.shots}-${KEYS[i]}.jpg`), d.cap[i]));
      await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
      await fit(p, '.a', 62, 1000); await fit(p, '.b', 70, 1000);
      await p.screenshot({ path: path.join(dir, 'phoneScreenshots', `${i + 1}.png`) });
    }
    await p.setViewportSize({ width: 1024, height: 500 });
    fs.writeFileSync(tmp, feature(loc, d.title, d.sub, icon, hall));
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await fit(p, '.t', 64, 600, 150); await fit(p, '.s', 32, 600);
    await p.screenshot({ path: path.join(dir, 'featureGraphic.png') });
    console.log(loc);
  }
  await b.close();
})();
