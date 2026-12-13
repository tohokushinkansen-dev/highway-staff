# 高速道路 運転時刻表（TRViS / CAST / TIMS 電子スタフ）

鉄道の運転士用時刻表（スタフ）・運転情報画面（TIMS / CAST）および航空機のナビゲーションログ（CDU / OFP）の視認性と運用思想を高速道路走行向けに再構成した、Webベースの電子運転時刻表アプリです。

* **公開URL（GitHub Pages）**: `https://tohokushinkansen-dev.github.io/highway-staff/`
* **現行バージョン**: 本体 `Ver 0.80` / 道路データベース `2026.12-P3`
* **開発**: Google Gemini との対話により設計・実装

---

## ライセンス・利用条件（オープンソース）

本プロジェクトのソースコード（`index.html`）、道路データベース（`routes_db.js`）、PWA設定（`manifest.json` / `sw.js`）、およびドキュメント類は、完全なオープンソース（CC0 1.0 パブリックドメイン相当 / MIT互換）として公開します。

* **流用・改変・再配布・商用利用・フォークすべて自由**です（事前の許可やクレジット表記も不要です）。
* 他のAI（LLM）にコードやDBを読み込ませて機能追加・全国展開・別アプリへの移植を行うことも自由に行えます。
* ※UIデザインは鉄道・航空分野の計器や表示様式（TRViS・TIMS・CAST・紙スタフ・Boeing CDU・Airbus MCDU）の視認性を参考に独自実装したものであり、外部ソフトウェアのソースコードや画像アセットの流用は一切含みません。
* ※鉄道スタフ風数字フォント `DiaPro`（`DiaPro-Regular.woff` / `DiaPro-Bold.ttf`）を併用する場合は、同梱の SIL Open Font License (`OFL.txt`) に従います。

---

## ファイル構成

ビルドツール不要の静的Webアプリ構成です。GitHub Pages 等では以下のファイルを同じディレクトリに配置するだけで動作します。

| ファイル名 | 必須/任意 | 役割 |
| :--- | :---: | :--- |
| **`index.html`** | **必須** | アプリ本体（UI描画・ダイクストラ経路探索・過去不変/前方ETA再計算・マニュアル打刻・GPS連動・燃料計画・ダイヤ/区間統計解析・OFP RAW出力）。 |
| **`routes_db.js`** | **必須** | 高速道路ネットワークデータベース（全地点のキロポスト・緯度経度・制限速度・GS/オービス情報・JCT接続定義）。 |
| **`manifest.json`** | 推奨 | PWA Web App Manifest（ホーム画面追加時の全画面スタンドアロン起動・アイコン定義）。 |
| **`sw.js`** | 推奨 | Service Worker（静的アセットの事前キャッシュ＆オフライン動作対応）。 |
| **`DiaPro-Regular.woff`**<br>**`DiaPro-Bold.ttf`** | 任意 | 鉄道スタフ風の縦長数字フォント。同階層に配置すると自動で適用され、未配置時はシステムフォントへ自動フォールバックします。 |
| **`README.md`** | 任意 | 本ドキュメント（仕様書・DB解説・AI引き継ぎガイド）。 |

---

## 主な機能（Ver 0.80）

1. **8種類の表示テーマ切替**
   * **TRViS（デフォルト）**: 電子スタフ風表示（通過の赤`↓`、停車の着発時刻、マーカー確認/注意、画面下部常時固定「注意事項」ドロワー）。
   * **TIMS**: 運転情報モニタ（運転士画面）風の濃紺液晶モニタUI（速度バーゲージ、車両ステータス、保安装置表示灯、下部立体タッチメニュー）。
   * **CAST**: 運転支援端末風UI（縦型進行モニター、制限速度標識、運転通告カード、指差し確認ボタン）。
   * **紙スタフ（明朝 / ゴシック）**: 伝統的な紙の運転時刻表レイアウト（A4縦PDF出力対応）。
   * **Boeing CDU (`ACT RTE 1 LEGS`) / Airbus MCDU (`F-PLN`)**: 5レターウェイポイントコードによる航空機FMS風表示。
   * **夜間運転 ナイトHUD**: 深夜・早朝走行向けの低眩光ダークUI。

2. **過去不変性保証 ＆ 前方区間ETA再計算（3モード切替）**
   * 通過済み・到着済みの過去区間は計画時刻・実績時刻ともに固定（不変）とし、SA/PAの休憩時間追加・修正時はその地点の発時刻および未通過の前方区間のみを再計算。
   * 3つの追従モード（`1. 手動リセット・時刻固定` / `2. 時刻固定＋前方ETA再計算` / `3. 自動リセット＋実績自動変動`）と、当初計画時刻の括弧併記に対応。

3. **車載コックピット最適化 ＆ 自動進行・スリープ防止**
   * **車載大型フォント（`2x` モード）**: 流体 `clamp()` と `nowrap` により時刻改行・横スクロールを防止しつつ大型表示。
   * **常時テレメトリバー ＆ マニュアル打刻パネル**: 上部固定ドックに **`キロ程 xxx.x k`**・`次まで`・`速度`・秒単位デジタル時計を常時表示。GPS OFFの手動打刻時も直前打刻からの経過時間×設定速度でキロ程・残距離を1秒ごとに自動進行。
   * **画面スリープ防止（Wake Lock）＆ 音声案内**: Screen Wake Lock API によるスリープ防止スイッチと、オービス・規制低下・停車SA/PAの音声・チャイム接近案内を搭載。
   * **初期デフォルト見直し**: 初回起動サンプルを「仙台宮城IC 発着」に設定（夏油シャトル 大和⇄水沢はプリセット維持）、巡航速度初期値を制限速度と同一（120/110/100/80/70）に設定。

4. **ログ・ダイヤグラム・区間別統計解析**
   * **過去ログ（JSON / CSV）のアップロード再表示**: 速度生データCSV・通過実績CSV・一括JSONを読み込んで再描画・解析可能。
   * **道路版運転ダイヤグラム**: 縦軸（キロ程・停車場）× 横軸（時刻）で計画スジ（緑）と実績スジ（青）を重ねて描画し、上下反転やPNG保存に対応。
   * **区間ごとの詳細統計解析**: 計画時分 vs 実測時分・差分・区間見かけ平均速度・GPS速度の平均/中央値/SD/最高速度を区間別に算出し、CSV出力に対応。

---

## データベース（`routes_db.js`）の中身と構造

### 1. 収録路線一覧（DB Version: `2026.12-P3`）

* **東北・常磐・三陸・山形・磐越・秋田・東北中央・相馬福島・仙台南部**（既存9路線）
* **第3弾拡充7路線**:
  * **C4 圏央道**（つくばJCT 〜 鶴ヶ島JCT）
  * **E17 関越自動車道**（練馬IC 〜 長岡JCT）
  * **E50 北関東自動車道**（高崎JCT 〜 ひたちなかIC）
  * **E8 北陸自動車道**（長岡JCT 〜 上越JCT）
  * **E4A 八戸自動車道**（安代JCT 〜 八戸JCT）
  * **E46 釜石自動車道**（花巻JCT 〜 釜石JCT）
  * **E7 日本海東北自動車道**（河辺JCT 〜 遊佐鳥海IC）

### 2. データフォーマット仕様

`routes_db.js` はグローバル変数 `window.HWY_DB_META`、`window.RAW_HWYS`、`window.JCT_CONNECTIONS` を定義します。

```javascript
[
  'th_furukawa', // [0] id: 一意のノードID（文字列）
  '古川IC',      // [1] name: 地点表示名
  'FRKWA',       // [2] code: 5文字の英字ウェイポイントコード（CDU / OFP用）
  375.1,         // [3] kpDown: 下り線基準のキロポスト (km)
  38.5915,       // [4] lat: 緯度（WGS84・高速道路本線中心線基準）
  140.9321,      // [5] lon: 経度（WGS84・高速道路本線中心線基準）
  'IC',          // [6] type: 'IC' | 'SIC' | 'JCT' | 'SA' | 'PA' | 'BORDER' | 'LOCAL'
  100,           // [7] limitDownToNext: この地点から次の下り側地点までの通常最高速度 (km/h)
  '(31) ★373.5kp オービスあり（三本木PA〜古川IC間）', // [8] note: 記事・特記事項
  { hasGS: 1, isOrbis: 1, kpUp: 423.3 } // [9] opts (省略可): GS有無・オービス警告・上り線別KP
]
```

---

## AI Agent Handoff Specification (For Other LLMs)

* **Zero-Build Static App**: Pure HTML5 + Vanilla JS (`index.html`), external data (`routes_db.js`), PWA files (`manifest.json`, `sw.js`), and Tailwind CSS via CDN.
* **No Markdown Fences Inside Files**: Never include leading ```` ```html ```` / ```` ```javascript ```` or trailing ```` ``` ```` inside actual file contents.
* **Core State Contracts (`Ver 0.80`)**:
  * `state.scheduleMode`: `'1'` (fixed), `'2'` (past immutable + forward ETA recalculation), `'3'` (auto-reset departure + dynamic forward recalculation).
  * `state.manual`: `{ enabled, targetIdx, arrivedAtTarget, etaDeltaSec, lastStampSec }`.
  * `state.gps`: origin auto-stamp at `<= 0.30 km` & `>= 65 km/h`; hold detection at `< 15.0 km/h` for `>= 30s`; destination auto-arrival near final node.
  * `state.log`: supports live recording (`speedSamples`, `passEvents`) and `importedLog` for re-rendering historical JSON/CSV logs on the diagram and segment statistics tables.
