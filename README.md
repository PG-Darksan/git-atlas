# Git Visual Atlas — Gitコマンド可視化ガイド ＆ Pull Request作成の原則

Gitコマンドの仕組みをインタラクティブなSVGコミットグラフと4領域データフローシミュレーターで可視化解説し、チーム開発で信頼される **Pull Request (PR) 作成の原則** まで体系的に学べる静的Webサイトです。

- **公開URL (GitHub Pages)**: https://git-atlas.hisator-notebook.com/

## 主なコンテンツ・機能

1. **ライブ・コミットグラフ・サンドボックス（Hero）**: `git commit` / `git switch -c feat` / `git merge` / `git rebase` をワンクリックで実行し、DAGグラフと `HEAD`・ブランチポインタの動きをリアルタイム体験。
2. **4領域データフローシミュレーター（Chapter 01）**: Working Tree / Staging Area / Local Repository / Remote Repository 間のデータ移動と、`fetch` vs `pull`・`stash` の挙動を可視化。
3. **全32主要Gitコマンド可視化図鑑（Chapter 02）**: 専用SVG図解・カテゴリ絞り込み・検索・詳細モーダル（コピペ可能な実務例＆落とし穴解説付き）。
4. **3大徹底比較ラボ（Chapter 03）**:
   - `merge` vs `rebase` vs `squash`
   - `reset (--soft / --mixed / --hard)` vs `revert`
   - インタラクティブ・コンフリクト解決シミュレーター
5. **Pull Request 作成の原則＆実戦ワークベンチ（Chapter 04）**:
   - PRサイズとレビュー品質グラフ、8大原則（Bad/Good対比）
   - コピペ対応 Markdown PRテンプレートビルダー（feat / fix / refactor / docs）
   - 提出前セルフチェックリスト（8項目・進捗バー付き）
   - Conventional Commits ＆ Conventional Comments 早見表、3大ブランチ戦略比較図
6. **緊急トラブル救出フロー（Chapter 05）**: よくある7つの事故パターン別の安全リカバリ手順。
7. **実践理解度テスト（Chapter 06）**: 全12問・解説付きインタラクティブクイズ。
8. **リアルタイム来客数カウンター**: 累計・本日（JST）・あなたの訪問回数を表示（セッション重複防止・オフラインフォールバック対応）。
9. **スポンサー広告枠**: [HisatorNotebook (hisator-notebook.com)](https://hisator-notebook.com/) への案内バナーを配置。
