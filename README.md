[readme_md_ver_0_71_db_2026_12_p2_1.md](https://github.com/user-attachments/files/36253762/readme_md_ver_0_71_db_2026_12_p2_1.md)
# 高速道路 運転時刻表（TRViS / CAST / TIMS 電子スタフ）

鉄道の運転士用時刻表（スタフ）・運転情報画面（TIMS / CAST）および航空機のナビゲーションログ（CDU / OFP）の視認性と運用思想を高速道路走行向けに再構成した、Webベースの電子運転時刻表アプリです。

* **公開URL（GitHub Pages）**: `https://tohokushinkansen-dev.github.io/highway-staff/`
* **現行バージョン**: 本体 `Ver 0.71` / 道路データベース `2026.12-P2.1`
* **開発**: Google Gemini との対話により設計・実装

---

## ライセンス・利用条件（オープンソース）

本プロジェクトのソースコード（`index.html`）、道路データベース（`routes_db.js`）、およびドキュメント類は、完全なオープンソース（CC0 1.0 パブリックドメイン相当 / MIT互換）として公開します。

* **流用・改変・再配布・商用利用・フォークすべて自由**です（事前の許可やクレジット表記も不要です）。
* 他のAI（LLM）にコードやDBを読み込ませて機能追加・全国展開・別アプリへの移植を行うことも自由に行えます。
* ※UIデザインは鉄道・航空分野の計器や表示様式（TRViS・TIMS・CAST・紙スタフ・Boeing CDU・Airbus MCDU）の視認性を参考に独自実装したものであり、外部ソフトウェアのソースコードや画像アセットの流用は一切含みません。
* ※鉄道スタフ風数字フォント `DiaPro`（`DiaPro-Regular.woff` / `DiaPro-Bold.ttf`）を併用する場合は、同梱の SIL Open Font License (`OFL.txt`) に従います。

---

## ファイル構成

ビルドツール不要の静的Webアプリ構成です。GitHub Pages 等では以下のファイルを同じディレクトリに配置するだけで動作します。

| ファイル名 | 必須/任意 | 役割 |
| :--- | :---: | :--- |
| **`index.html`** | **必須** | アプリ本体（UI描画・ダイクストラ経路探索・時刻計算・マニュアル打刻・GPS連動・燃料計画・ログ統計・OFP RAW出力）。※作業時のファイル名 `highway_staff_v02.html` をリネームして配置します。 |
| **`routes_db.js`** | **必須** | 高速道路ネットワークデータベース（全地点のキロポスト・緯度経度・制限速度・GS/オービス情報・JCT接続定義）。`index.html` から `<script src="routes_db.js"></script>` で読み込まれます。 |
| **`DiaPro-Regular.woff`**<br>**`DiaPro-Bold.ttf`** | 任意 | 鉄道スタフ風の縦長数字フォント。同階層に配置すると自動で適用され、未配置時はシステムフォントへ自動フォールバックします。 |
| **`README.md`** | 任意 | 本ドキュメント（仕様書・DB解説・AI引き継ぎガイド）。 |

---

## 主な機能（Ver 0.71）

1. **8種類の表示テーマ切替**
   * **TRViS（デフォルト）**: JR東日本風電子スタフ（通過の赤`↓`、停車の着発時刻、マーカー確認/注意、画面下部常時固定「注意事項」ドロワー）。
   * **TIMS**: JR東日本 列車情報管理装置（運転士画面）風の濃紺液晶モニタUI（速度バーゲージ、1両編成ステータス、保安装置表示灯、下部立体タッチメニュー）。
   * **CAST**: JR東海 運転支援端末風UI（縦型進行モニター、制限速度標識、運転通告カード、指差し確認ボタン）。
   * **紙スタフ（JR東日本・松本風 / JR東海・神領風）**: 伝統的な紙の運転時刻表レイアウト（A4縦PDF出力対応）。
   * **Boeing CDU (`ACT RTE 1 LEGS`) / Airbus MCDU (`F-PLN`)**: 5レターウェイポイントコードによる航空機FMS風表示。
   * **夜間運転 ナイトHUD**: 深夜・早朝走行向けの低眩光ダークUI。

2. **車載コックピット最適化（Ver 0.71 新機能）**
   * **車載大型フォント（`2x` モード）**: 車載ホルダー設置時の視認性を確保するため文字サイズを約2倍（面積約4倍）に拡大しつつ、横スクロールなしで最適表示。
   * **常時テレメトリバー**: 画面上部に **現在キロ程（KP）・次ポイント残距離・現在速度** を常時表示（オービス2.0km以内接近時は赤く点滅警告）。
   * **常時表示マニュアル打刻パネル**: GPS非搭載端末（Wi-Fi版iPad等）向けに、チェックONで画面上部に特大サイズの `◀ 前区間` / `着` / `発 (通)` / `後区間 ▶` ボタンを固定表示し、打刻と同時に以降のETA（予測時刻）をリアルタイム更新。
   * **マルチデバイス幅対応**: 自動最適 / 全項目表示 / iPad Air 11" M3 (820px) / iPad mini (744px) / iPhone 17 Pro Max (440px) / Pixel 11 (412px) / 任意px幅指定に対応。

3. **複数JCT自動経路探索 ＆ ハイブリッド拡張**
   * ダイクストラ法により複数路線・JCTをまたぐ最短ルートを自動生成（SA/PA発着も選択可）。
   * 未収録路線向けのCSV/テキスト貼付パーサー、末尾への一般道継ぎ足し、行路JSONの保存/読込に対応。

4. **実走支援・ログ解析ツール**
   * **GPS連動＆デモ走行**: 本線中心線座標への投影による現在位置強調表示、自動追従スクロール、リアルタイムETA更新、起点ICフライング打刻防止、SA/PA停車の着・発・実停車時分の自動検出。
   * **燃料消費計画（EFOB）**: 残燃料推移・リザーブ警告・GS併設SA/PA表示。
   * **走行ログ＆統計解析**: 速度サンプル記録、5 km/h階級ヒストグラム描画、平均/中央値/SD/CV/IQR算出、速度生データCSV・着発実績CSV・一括JSONエクスポート。
   * **OFP RAW DATA**: 航空機運航計画書・ICAO FPL電文風テキストの生成・保存。

---

## データベース（`routes_db.js`）の中身と構造

### 1. 収録路線一覧（DB Version: `2026.12-P2.1`）

| 路線ID | 路線番号 | 路線名 | 収録区間・規模 | 点検状況 |
| :--- | :---: | :--- | :--- | :--- |
| `tohoku` | **E4** | 東北自動車道 | 川口JCT (0.0kp) 〜 青森IC (679.5kp) / **121地点・7県境** | **第1弾 総点検済＋P2.1本線座標補正** |
| `joban` | **E6** | 常磐道・仙台東部・三陸(E6)・仙台北部 | 三郷IC/JCT (0.0kp) 〜 富谷IC (342.7kp) / **70地点・4県境** | **第1弾 総点検済** |
| `sendai_nanbu` | **E48** | 仙台南部道路 | 仙台若林JCT (0.0kp) 〜 仙台南IC (12.2kp) / **5地点** | **第2弾 総点検済** |
| `yamagata` | **E48** | 山形自動車道・月山道路・庄内区間 | 村田JCT (0.0kp) 〜 酒田みなとIC 〜 遊佐鳥海IC / **24地点・1県境** | **第2弾 総点検済** |
| `banetsu` | **E49** | 磐越自動車道 | いわきJCT (0.0kp) 〜 新潟中央IC (212.7kp) / **31地点・1県境** | **第2弾 総点検済** |
| `akita` | **E46/E7** | 秋田自動車道 | 北上JCT (0.0kp) 〜 秋田 〜 二ツ井 〜 大館 〜 小坂JCT / **37地点・1県境** | **第2弾 総点検済** |
| `soma_fukushima` | **E13** | 相馬福島道路 | 相馬IC/JCT (0.0kp) 〜 桑折JCT (45.7kp) / **8地点** | **第2弾 総点検済** |
| `tohoku_c` | **E13** | 東北中央自動車道 | 福島JCT (49.5kp) 〜 米沢 〜 山形 〜 新庄 〜 横手IC / **39地点・2県境** | **第2弾 総点検済** |
| `sanriku` | **E45** | 三陸沿岸道路 | 利府JCT (4.0kp) 〜 石巻 〜 気仙沼 〜 釜石 〜 宮古 〜 久慈 〜 八戸JCT / **82地点・2県境** | **第2弾 総点検済** |
| `keno` | **C4** | 圏央道 | 鶴ヶ島JCT 〜 久喜白岡JCT 〜 つくばJCT / **3地点（接続用スタブ）** | 第3弾以降予定 |
| `kanetsu` | **E17** | 関越自動車道 | 練馬IC 〜 長岡JCT / **8地点（主要拠点スタブ）** | 第3弾以降予定 |

### 2. データフォーマット仕様

`routes_db.js` はグローバル変数 `window.HWY_DB_META`、`window.RAW_HWYS`、`window.JCT_CONNECTIONS` を定義します。

```javascript
// 1地点あたりの配列構造（インデックス 0〜9）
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

* **上下線位置差（`kpUp`）**: 蓮田SA（下り18.1kp / 上り15.6kp）や中尊寺PA（下り425.4kp / 上り423.3kp）のように上下線でキロポストが異なる施設は、`opts.kpUp` を指定することで上りルート選択時に通過順と区間距離が自動補正されます。
* **路線間接続（`window.JCT_CONNECTIONS`）**: `['th_murata_jct', 'yg_murata_jct']` のように異なる路線配列上のJCTノードID同士をペアで定義すると、ダイクストラ法による最短経路探索で自動結合されます。

---

## AI Agent Handoff Specification (For Other LLMs)

If you are an AI assistant taking over development or database expansion for this repository, follow these architectural rules to maintain 100% compatibility and zero-setup deployment on GitHub Pages.

### 1. System Architecture & Constraints

* **Zero-Build Static App**: Pure HTML5 + Vanilla JS (`index.html`) + external data script (`routes_db.js`) + Tailwind CSS via CDN. Optional web fonts (`DiaPro-Regular.woff`, `DiaPro-Bold.ttf`) are loaded via `@font-face` (`DiaProStaff`) with graceful fallback. Do **not** introduce Node.js, React, bundlers, or external API keys.
* **No Markdown Fences Inside Files**: When outputting `index.html` or `routes_db.js` for user download/copy-paste, never include leading ```` ```html ```` / ```` ```javascript ```` or trailing ```` ``` ```` inside the actual file content, as this breaks browser execution and Google Sites embedding.
* **Fallback Safety**: `index.html` contains a minimal `FALLBACK_HWYS` array (Taiwa–Mizusawa) so it still boots if `routes_db.js` fails to load. Always keep `window.RAW_HWYS` and `window.JCT_CONNECTIONS` as the primary global interface.

### 2. Core State & Data Contracts (`index.html` Ver 0.71)

* **8 Themes (`state.theme`)**: `'trvis'` (default, with fixed bottom `#trvis-fixed-notice` drawer), `'tims'`, `'cast'`, `'paper_jre'`, `'paper_jrc'`, `'boeing'`, `'airbus'`, `'night'`.
* **Font Scaling (`state.fontScale`)**: `'2x'` (default, cockpit large mode, auto-condenses columns to prevent horizontal scrolling) or `'1x'`.
* **Manual Stamp Panel (`state.manual`)**: `{ enabled, targetIdx, arrivedAtTarget, etaDeltaSec }`. Top-mounted sticky bar (`#manual-stamp-panel`) designed to avoid physical gear-shift interference in vehicles. Supports `manualStep(-1/+1)`, `manualStampArr()`, and `manualStampDep()`, shifting downstream ETAs by `etaDeltaSec`.
* **GPS & Hold Detection (`state.gps`)**:
  * Origin auto-stamp requires distance `<= 0.35 km` from `rows[0]` AND speed `>= 50 km/h` (`originStarted = true`) to prevent premature stamping on local access roads.
  * Automatic SA/PA hold detection triggers when `speedKmh < 5.0` persists for `>= 30s`, recording `actualArrSec` at stop start and `actualDepSec` + `holdSec` when `speedKmh >= 10.0`.
* **Pass Events (`state.log.passEvents[nodeId]`)**: Stores `{ actualSec, timeStr, actualArrSec?, arrTimeStr?, actualDepSec?, depTimeStr?, holdSec?, source }`.

### 3. Rules for Extending `routes_db.js`

1. **Node Uniqueness**: Every node `id` (e.g., `th_taiwa`, `jb_moriya_sa`, `sr_rifu_jct`) must be globally unique across all highways in `window.RAW_HWYS`.
2. **Mainline Centerline Coordinates**: Always place `[lat, lon]` on the highway mainline centerline (not town centers or ramp exits) so 1Hz GPS projection and automatic arrival/pass stamping remain accurate to the second.
3. **Kilopost Ordering**: Nodes within each highway array should be ordered in ascending `kpDown` order (`buildGraphIndex()` also sorts by `kp` ascending).
4. **Speed Limit Semantics**: `limitDownToNext` (index `[7]`) defines the posted speed limit for standard passenger cars (`120`, `110`, `100`, `80`, `70`, `60`) for the segment **between node `i` and node `i+1`**. The router automatically applies this same segment limit in reverse when traveling upstream (`dir === 'up'`).
5. **Shared / Overlapping Highway Sections**: Do not duplicate overlapping segments inside two highway arrays (e.g., `E13` is split into `soma_fukushima` ending at `sf_koori_jct` and `tohoku_c` starting at `tc_fukushima_jct`, both bridged to `tohoku` via `JCT_CONNECTIONS`).
6. **Bridge Connections**: Whenever adding a new highway (e.g., `E4A` Hachinohe Expwy, `E46` Kamaishi Expwy, `E7` Nihonkai-Tohoku Expwy, `E50` Kita-Kanto Expwy, `E8` Hokuriku Expwy), add corresponding `[nodeIdA, nodeIdB]` pairs to `window.JCT_CONNECTIONS`.

### 4. Suggested Roadmap for Next Versions

* **DB Phase 3**: Expand `keno` (C4) and `kanetsu` (E17) to full IC/SA/PA resolution, and add `hachinohe` (E4A), `kamaishi` (E46), `nihonkai_tohoku` (E7), `kitakanto` (E50), and `hokuriku` (E8).
* **App Ver 0.8 (PWA & Offline Persistence)**:
  * Add `localStorage` auto-save for custom overrides, fuel config, and last selected route.
  * Add `manifest.json` and Service Worker (`sw.js`) for full offline PWA caching on iOS/Android home screens.
  * Add Web Audio / speech synthesis alerts when GPS approaches an Orbis (`isOrbis: 1`) or speed-limit drop (`100 -> 80` / `80 -> 70`).
