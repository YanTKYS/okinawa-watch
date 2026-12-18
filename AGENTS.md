# AGENTS.md

沖縄の「今だけ・お得・発見」を元記事リンクで探す静的サイト（okinawa-watch）を開発するエージェント向けの最低限のルールです。仕様・設定・運用の正本は [README.md](./README.md)、情報源の根拠は [docs/sources.md](./docs/sources.md)・[docs/verification.md](./docs/verification.md) です。ここには重複して書きません。

## ブランチとデータ

- `main` にはソースコードだけを置き、収集データ（`articles.json`）は専用の `collected-data` ブランチに保存されます。`main` にデータ更新をコミットしません。
- 配信対象は `main` の `scripts/`・`web/`・`config/` から生成するサイトです（`.github/workflows/collect.yml`）。`AGENTS.md` や `docs/` は配備対象に追加しません。

## 守る方針

- 情報源（`config/sources.json`）と除外条件（`config/rules.json`）を、指示なく追加・緩和・削除しません。情報源は公開フィードURL・robots・利用条件を確認したものだけを有効にします。
- 記事の本文・画像は保存・再配布しません。保存するのはタイトル・元記事URL・公開日・配信カテゴリ等のメタデータだけです。分類・要約に生成AIを使いません。
- 公開日・初回取得日・開催日（期限）は別の値として扱います。再取得で初回取得日を更新せず、再取得だけで情報を新着扱いにしません。年省略・相対日付は補完しません。
- 開催日未確認・古い掲載・終了日経過の注意表示は、デザイン変更でも削除・弱体化しません。表示判定（`web/display.js`）はデザインと切り離します。
- 除外理由・タイトル・URLを含む監査ログ（`work/`、`collection-audit-*` のartifact）はPagesや公開文書に出しません。`docs/logs/` へ追加するのは指示があるときだけです。

## 前提

- 収集・生成は Python 3.12以上・標準ライブラリだけ、APIキー不要です。依存・外部CDN・外部APIを指示なく追加しません。
- UIの見た目は [.agents/skills/okinawa-thread-ui](./.agents/skills/okinawa-thread-ui/SKILL.md) の「糸の交点」に従います。デザイン指定のない作業には適用しません。

## 進め方

- Issueの変更範囲を守り、要件外の再設計・デザイン変更・過剰なテストをしません。
- 変更後は README のコマンド（`python3 -m unittest discover -s tests -v` など）で確認します。
- 主要な変更は [CHANGELOG.md](./CHANGELOG.md) の「未リリース」に追記します（方針は同文書の冒頭）。
- 公開Pages・実スマートフォン・Actionsでの実行など未確認の事項は、PRに明記します。
