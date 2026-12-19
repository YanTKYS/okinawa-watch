# 変更履歴

okinawa-watch の主要な変更（情報源、収集・分類・鮮度判定、表示・デザイン、運用）を記録します。現行の使い方・設定は [README](README.md)、検証結果は [docs/verification.md](docs/verification.md) を参照してください。

## この文書の方針

- **バージョン番号は付けていません。** このリポジトリにはGitタグもGitHub Releasesもなく、ソフトウェアとしてのバージョン管理は確認できません。`data/articles.json` などの `schema_version` はデータ形式の番号で、リリース版ではありません。
- そのため、**PRをmainにマージした日（日本時間）**ごとに記録します。日付は各PRの `merged_at` を日本時間に換算した値で、各項目の最後に対応するIssue・PRを示します。
- 記録するのは主要な変更だけです。個々の記事、日次の自動収集、軽微な修正は含みません。
- 件数や位置の数値は、各PRまたは `docs/` に記録されたものを引用しています。本文の記述が、現在のmainの状態を保証するものではありません。
- 今後は、主要な変更を含むPRで、この文書の「未リリース」に追記します。バージョンやタグを導入した場合は、この方針も更新します。

## 未リリース

### 変更：GitHub Actionsの依存バージョンを更新（[#19](https://github.com/YanTKYS/okinawa-watch/issues/19)）

- `check.yml`・`collect.yml` の公式Actionを更新しました：checkout v4→v7、setup-python v5→v7、upload-artifact v4→v7、upload-pages-artifact v3→v5、deploy-pages v4→v5。実行条件・頻度・Python/Nodeのバージョン・権限・成果物は変更していません。
- upload-pages-artifact v4以降は隠しファイルを既定で除外するため、`include-hidden-files: true` を指定し、従来どおり `.nojekyll` を公開物に含めます。
- 予防保守が目的で、現状の脆弱性や侵害が確認されたものではありません。実際の収集・公開は未実行です。

### 変更：注意表示に「照屋の石獅子」を適用（[#15](https://github.com/YanTKYS/okinawa-watch/issues/15)）

- 開催日未確認の催し・古い／掲載日不明の未確認情報・終了日経過の情報を、記事一覧の上の注意帯に、件数・理由・既存の絞り込みへの移動操作として示します。該当がない種類は出さず、すべて該当なしなら帯を出しません。
- 理由は種類名のボタンで開閉できます（広い幅は既定で開き、狭い幅は既定で閉じます）。件数は絞り込みに関係なく全掲載情報の件数です。
- 判定・並び順・URL条件は変更していません（`web/display.js` の変更なし）。一覧に戻した古い・終了日経過の記事は、赤茶の枠（実線＝終了日経過、破線＝古い掲載）で区別します。
- 利用した資料は「照屋の石獅子」（itoman-teruya-ui、固定コミット 819bbd9）です。実スマートフォン・スクリーンリーダー・公開環境は未確認です。

## 2026-11-20

### 変更：デザイン「糸の交点」をPoCとして適用（[#11](https://github.com/YanTKYS/okinawa-watch/issues/11)、[PR #12](https://github.com/YanTKYS/okinawa-watch/pull/12)）

- 宮古上布に着想した独自デザイン「糸の交点」を適用しました。濃藍の地に格子帯と二重罫で操作と一覧を区切り、記事は生成りの面に表示します。2026-11-04の「Fluent 2部分採用」の見た目を置き換えています。
- 記事カードは、タイトル（元記事へのリンク）の直後に「開催日未確認」などの状態ラベルを置く構成にしました。先頭記事のラベル上端は、375×812の固定データ比較で790pxから653pxに移動したとPRに記録されています。
- 利用した資料は [okinawa-thread-ui v0.1](.agents/skills/okinawa-thread-ui/SKILL.md) で、`.agents/skills/okinawa-thread-ui/` に一式を配置しました。
- `web/display.js` の変更はありません。PRには、現行版と変更版の通常ビルドで記事JSONが一致したと記載されています。公開環境、実スマートフォン、スクリーンリーダー、他ブラウザは未確認です。

## 2026-11-08

### 変更：一覧操作の継続性を改善（[#9](https://github.com/YanTKYS/okinawa-watch/issues/9) Phase 2、[PR #10](https://github.com/YanTKYS/okinawa-watch/pull/10)）

- 毎分の再描画で記事リンクのフォーカスが失われる問題を解消しました。日本時間の日付が変わったときだけ再描画し、同じ記事が残っていればフォーカスを戻します。
- 分類・分野・過去情報のチェックをURL（例：`?filter=発見&topic=グルメ&older=1`）に保存し、再読み込み、共有、戻る／進むで復元できるようにしました。記事リンクから戻ったときのスクロール位置とフォーカスも復元します。
- `status.json` の情報源名を使い、一部の取得失敗と全件失敗を分けて説明するようにしました。「取得ログ」の案内は収集ワークフローへのリンクに変わりました。
- 変更は `web/app.js` とREADMEです。公開Pages上での動作、実スマートフォン、スクリーンリーダーは未確認です。

## 2026-11-04

### 追加：faviconとFluent 2を部分採用したデザイン（[#7](https://github.com/YanTKYS/okinawa-watch/issues/7)、[PR #8](https://github.com/YanTKYS/okinawa-watch/pull/8)）

- 位置ピンの `web/favicon.svg` を追加し、`index.html` から相対パスで参照します。`watch.py build` が `web/` のファイルをコピーするため、`/okinawa-watch/` のサブパスでも配信できます。favicon自体は、2026-11-20のデザイン変更後も使われています。
- 「Fluent 2」の考え方（フラットな面、控えめな境界線、タブ・カード・コマンドバーの階層）を部分的に参考にした独自デザインにしました。公式準拠ではありません。このデザインは2026-11-20に置き換えられました。
- 記事カードをタイトル優先の構成にしました。開催日未確認などの注意表示は残しています。

### 追加：個人ブログを加え、情報源の偏りを実測（[#4](https://github.com/YanTKYS/okinawa-watch/issues/4)、[PR #6](https://github.com/YanTKYS/okinawa-watch/pull/6)）

- 個人ブログ「ジャブログ」のRSSを追加しました。RSS・robots・リンク方針を確認し、配信カテゴリで県外記事2件を除外して沖縄8件を採用しています。
- 情報源に媒体名（`publisher`）と、情報源ごとの許可・除外カテゴリ（`include_categories`・`exclude_categories`）を追加しました。全体の除外ルールは維持され、既存記事にも再適用されます。
- 媒体別の採用数と、採用全件・通常表示それぞれの媒体・分野の比率を、監査レポートとCI artifactに保存するようにしました。号外NETの2地域は1媒体として数えます。
- 実測（Actions run 41662811155）は、採用20→28件、媒体数1→2、通常表示17→22件です。追加分は掲載が古く、「今だけ」や直近の非グルメ情報は増えていません。結果は [docs/source-diversity.md](docs/source-diversity.md) にあります。
- 沖縄移住ライフハックは再掲載条件が未確認のため、DEEokinawaは現在のURLをRSSとして解析できないため、どちらも無効のままです。ほかの候補の採否は [docs/sources.md](docs/sources.md) に記録しています。

### 追加：日付未確認の催しへの入口と掲載の鮮度表示（[#3](https://github.com/YanTKYS/okinawa-watch/issues/3)、[PR #5](https://github.com/YanTKYS/okinawa-watch/pull/5)）

- 年が省略された催しを「今だけ」に推測で分類せず、表示区分「催し（日付未確認）」から探せるようにしました。「今だけ」が空のときも、この入口へ移動できます。
- 公開日・初回取得日・開催日を分けて表示します。未確認の催しや期間限定の話題は、公開日（不明なら初回取得日）から14日以内を通常表示とします。この日数と手掛かりは `config/rules.json` の `display` で変更できます。
- 古い・掲載日不明の未確認情報、確認できた終了日を過ぎた情報は、それぞれのチェックで戻せます。戻した情報は通常の記事より後に並び、非表示の理由と元記事URLを画面とCIの表示判定ログで確認できます。
- 判定は `web/display.js` に実装され、`scripts/display-report.cjs` とNode.jsテスト（8件）が同じ判定を使います。開催年や期間の補完はしておらず、14日以内でも開催中は保証しません。

## 2026-11-03

### 追加：初期PoC。収集、分類、表示、定期運用（[#1](https://github.com/YanTKYS/okinawa-watch/issues/1)、[PR #2](https://github.com/YanTKYS/okinawa-watch/pull/2)）

- APIキー不要で、沖縄の「今だけ・お得・発見」を元記事へのリンクで探す初期PoCを追加しました。本文・画像は保存・再配布せず、分類や要約に生成AIは使いません。
- `scripts/watch.py`（Python標準ライブラリのみ）で、RSS/Atomの収集、robots検査、取得間隔の制御、URL重複排除、静的サイト生成を行います。
- `config/sources.json` と `config/rules.json` で情報源と除外ルールをコード修正なしに変更でき、除外ルールの変更は既存データにも再適用されます。採用・除外・失敗は監査ログに記録します。
- 日本語・モバイル対応の一覧に、表示区分（すべて／今だけ／お得／発見）と分野の絞り込み、根拠のある日付だけを使う期限表示を実装しました。
- 分野の分類は、レビュー対応で、設定したRSSカテゴリとの完全一致を優先し、一致しない場合にタイトルのキーワードを使う方式にしました。
- GitHub Actionsの手動実行と1日2回の定期実行で収集し、結果を専用の `collected-data` ブランチに保存してGitHub Pagesへ配信する構成を追加しました。
- 初期データは号外NETの2地域から実取得した20件です（Actions run 41652745895）。手動調査サンプルは自動収集のデータと分けています。
- 運用面の確認が残っていました。Pagesの外部表示、データブランチへの保存と次回復元、定期実行は、2026-11-03時点の [docs/verification.md](docs/verification.md) では未確認です。その後の実行結果は、この文書では確認していません。
