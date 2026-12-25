# 🍺 オクトーバーフェスト / Oktoberfest

ドイツのビアパブを舞台にした、ブラウザで遊べる3D接客ゲームです（日本語 / English / Deutsch）。
**持ち時間3分**で閉店。それまでに会計した**客数**と**売上**を競います。
来店パターンは**日替わり**：同じ日なら誰が遊んでも同じお客さんが同じ順番で来ます（端末の日付で決定）。

▶ 遊ぶ: https://techgymjp.github.io/german/ ／ 📖 遊び方: [howto.html](howto.html)

## 遊び方（概要）

- 4人掛けの大テーブルが6卓。お客さんは2〜4人組で次々に来店し、**注文はせず出されたものを飲み食い**します。
- ボタンでスタッフを送り出します（同時に6人まで）。

  | ボタン | キー | 内容 |
  |---|---|---|
  | 🍺 ビール | 1 | 8杯。ジョッキが空いた人に手渡し、余りはテーブルに置く |
  | ジャーマンポテト | 2 | 3皿。空いているテーブルに置いていく |
  | ソーセージ | 3 | 3皿。空いているテーブルに置いていく |
  | 🧑‍🍳 会計・片付け | 4 | 会計が最優先。空き皿・進まない皿・空きジョッキを下げる |

- お客さんの頭上にオーダーやゲージは出ません。手元のジョッキや表情を見て判断します。
- 最初はビールをたくさん飲み、だんだんペースが落ちます。料理を置くとビールが捗ります。
- ソーセージが出る時間帯とジャーマンポテトが出る時間帯があります（😋 / 🤔 で判断）。
- 空いたジョッキはテーブルに溜まります。**料理は1テーブル1皿まで**で、空いた皿・進まない皿を下げないと次の料理を置けません。
- **人気（🔥）**：素早い会計で上がり、怒らせると下がります。人気が高いほど来店ペースが上がり行列ができ、低いと客足が遠のきます（行列が満員なら通り過ぎ）。
- 店員は歩き回るほど疲れ（💦）、バーで休むと回復します。疲れると遅くなるので、連打より休ませながら回すほうが強くなります。
- 配りきれずに持ち帰った分（ビール2€・料理4€）と、食べかけのまま下げた皿（4€）、テーブルで20秒置きっぱなしにしてぬるくなったビール（2€）は**ロス**として売上から引かれます。
- 閉店10秒前からカウントダウン。結果画面からシェア／Xにポストできます（共有する URL は Web 版 https://techgymjp.github.io/german/ 、文面には全言語で #techgym が付く）。
- スマホは縦持ち・横持ちどちらにも対応。P キーで一時停止。

## Android アプリ

- パッケージ名：`jp.techgym.german`（縦画面固定）
- Google Play：https://play.google.com/store/apps/details?id=jp.techgym.german （Web 版のタイトル画面と遊び方のページにリンクあり。アプリには入れない）
- 動作確認用 APK（デバッグ署名・テスト広告。Google Play 版ではありません）
  - リリース画面：https://github.com/techgymjp/german/releases/tag/android-latest
  - APK を直接ダウンロード：https://github.com/techgymjp/german/releases/latest/download/oktoberfest.apk
  - スマホで読み取る QR コード（リリース画面）：

    ![リリース画面の QR コード](docs/apk-qr.png)

- 構成は techgymjp/jet-fighter の `docs/ANDROID_PORTING.md` と同じ（Capacitor 8 ＋ AdMob）
  - `npm run build`：Web 版（GitHub Pages）用に `www/` を作る
  - `npm run build:app`：アプリ用。Web 版だけの部分（`// web-only:start` … `// web-only:end`、`<!-- web-only -->` … `<!-- /web-only -->`）を取り除く
  - `npm run android:sync`：アプリ用にビルドして Android プロジェクトへコピー
  - GitHub Actions（`.github/workflows/android.yml`）が APK を作り、既定ブランチのビルドを Release `android-latest` に載せる。GitHub Secrets（4 つ）があれば Google Play 用の署名付き AAB も作る
- 広告（`ads.js`）
  - バナー：タイトル・遊び方・結果の画面だけ（画面の下中央）。一時停止メニューには出さない
  - 全画面広告：3分の営業を終えたあと（結果画面の「もう一度営業する」「タイトルへ」）だけ。前回から3分以上あける。AdMob のポリシー警告「広告や有料の宣伝用素材がパブリッシャーのコンテンツより多い」を受けて、開店・再開・一時停止からタイトルへ・遊び方から戻るときは出さないようにした
  - リワード広告：食い逃げされたときに「広告を見て呼び止める」（1 営業 3 回まで。最後まで見るとそのテーブルが会計して帰る）
  - 動作確認用 APK は Google のテスト広告、Google Play 用の AAB（`ADMOB_MODE=production`）だけ本番の広告ユニットを使う

## 技術メモ

- ビルド不要。`index.html` をブラウザで開くか、GitHub Pages で公開。
- 3D描画は [Three.js](https://threejs.org/) r149（`vendor/three.min.js`、MITライセンス）。
- BGM・効果音は Web Audio API でその場で生成（音声ファイルなし、オリジナル曲）。

## ライセンス

著作権はテックジム株式会社に帰属します（All rights reserved）。許可なく複製・改変・再配布すること、Web サイトやアプリとして公開・販売すること、名前・アイコン・画像を使うことを禁止します。テックジムの受講生が学習目的で複製・改変することは許可します（アプリストアでの公開・広告・販売などの商用利用は不可）。詳しくは [LICENSE](LICENSE) を参照してください。同梱の three.js は MIT ライセンスです。

## ファイル構成

- `index.html` / `style.css` — 画面
- `game.js` — ゲームの進行（バランス調整用の定数はファイル先頭）
- `scene3d.js` — 3D描画（店内・テーブル・料理・人物）
- `i18n.js` — 言語の選択（URL の `?lang=` → 前に選んだ言語 → 端末の言語 → 英語）と切り替え。アラビア語は右から左（dir="rtl"）
- `lang/<言語>.js` — 15言語の文言と遊び方ページの本文（ja, en, es, pt-BR, de, fr, it, ko, zh-TW, id, ru, vi, tr, th, ar）
- `docs/store/i18n/` — ストア画像（`fastlane/metadata/android/<locale>/images/`）を作るスクリプト・キャプション・元画像
- `howto.html` — 遊び方ページ
- `potato.svg` / `sausage.svg` — ボタン用アイコン
- `vendor/three.min.js` — Three.js
- `ads.js` / `ads-config.js` / `build-info.js` — 広告・広告モード・バージョン表示（アプリ用）
- `android/` / `capacitor.config.json` / `package.json` / `scripts/build-web.js` — Android アプリ
- `assets/` — アプリのアイコン・起動画面の元画像
