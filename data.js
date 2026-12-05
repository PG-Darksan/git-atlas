/* ==========================================================================
   Git Visual Atlas — Structured Technical Content Data
   Commands (32), PR Principles (8), Templates, Conventional Commits,
   Emergency Rescue Scenarios (7), and Interactive Quiz (12)
   ========================================================================== */

window.GIT_ATLAS_DATA = {
  categories: [
    { id: "all", label: "すべて (32)" },
    { id: "basics", label: "基本・記録" },
    { id: "branch", label: "ブランチ・統合" },
    { id: "remote", label: "リモート連携" },
    { id: "undo", label: "取り消し・救出" },
    { id: "inspect", label: "調査・退避・タグ" }
  ],

  commands: [
    /* ---------- 基本・記録 (basics) ---------- */
    {
      id: "init",
      cmd: "git init",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "safe",
      safetyLabel: "安全",
      summary: "現在のディレクトリに .git フォルダを作成し、新しいローカルリポジトリを初期化する。",
      diagramType: "init",
      affects: "Local Repo (.git 作成)",
      rewritesHistory: false,
      examples: `# 新規リポジトリを main ブランチで初期化\ngit init -b main`,
      howItWorks: "ディレクトリ直下に隠しディレクトリ .git/（オブジェクトDB・HEAD・refs等）が生成され、このフォルダ配下の変更をGitで追跡できるようになります。",
      pitfall: "すでに別のGitリポジトリの中にあるサブフォルダで実行すると「入れ子リポジトリ」になり混乱のもとになるため、実行前に git status で確認しましょう。"
    },
    {
      id: "clone",
      cmd: "git clone <url>",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "safe",
      safetyLabel: "安全",
      summary: "リモートリポジトリの履歴とファイルを丸ごとローカルへ複製し、origin を自動設定する。",
      diagramType: "clone",
      affects: "Remote → Local Repo & Working Tree",
      rewritesHistory: false,
      examples: `# リポジトリを複製\ngit clone https://github.com/user/repo.git\n# 最新コミットだけ浅く複製（CIや閲覧向け）\ngit clone --depth 1 https://github.com/user/repo.git`,
      howItWorks: "リモート（GitHub等）から全オブジェクトを取得し、リモート名を origin として登録、デフォルトブランチを Working Tree に展開します。",
      pitfall: "巨大な履歴を持つリポジトリでビルド確認だけしたい場合は --depth 1（シャロークローン）を使うと通信量と時間を大幅に短縮できます。"
    },
    {
      id: "status",
      cmd: "git status",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "safe",
      safetyLabel: "安全（読取専用）",
      summary: "現在のブランチ、変更済みファイル、ステージ済みファイル、未追跡ファイルの状態を表示する。",
      diagramType: "status",
      affects: "読み取りのみ（変更なし）",
      rewritesHistory: false,
      examples: `# 詳細な状態確認\ngit status\n# 簡潔な1行形式（ブランチ情報付き）\ngit status -sb`,
      howItWorks: "HEAD（最新コミット）・Staging Area・Working Tree の3つを比較し、それぞれの差分状態を色分け表示します。",
      pitfall: "迷ったらまず git status を叩く習慣をつけると、別ブランチへの誤コミットや意図しないファイルの巻き込みを防げます。"
    },
    {
      id: "add",
      cmd: "git add <path>",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "safe",
      safetyLabel: "安全",
      summary: "Working Tree の変更を Staging Area（Index）に載せ、次のコミット対象として予約する。",
      diagramType: "add",
      affects: "Working Tree → Staging Area",
      rewritesHistory: false,
      examples: `# 特定ファイルをステージ\ngit add src/app.js\n# 変更塊（ハンク）単位で対話的に選ぶ（PR品質UP！）\ngit add -p\n# 全変更をステージ（削除含む）\ngit add -A`,
      howItWorks: "変更されたファイルの内容を blob オブジェクトとして .git/objects に保存し、Staging Area（Index）にその参照を登録します。",
      pitfall: "git add . を無意識に打つとデバッグログや .env、無関係な修正が混入しがちです。git add -p で変更単位を確認する癖をつけるとPRが劇的に綺麗になります。"
    },
    {
      id: "commit",
      cmd: "git commit -m \"...\"",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "safe",
      safetyLabel: "安全",
      summary: "Staging Area の内容を1つの不変スナップショットとして Local Repository に記録する。",
      diagramType: "commit",
      affects: "Staging Area → Local Repo (HEAD前進)",
      rewritesHistory: false,
      examples: `# メッセージ付きでコミット\ngit commit -m "feat: ログイン画面のバリデーション追加"\n# エディタを開いて複数行（背景・理由付き）で書く\ngit commit`,
      howItWorks: "親コミットのハッシュ・作成者・日時・ツリー構造・メッセージから新しい SHA-1/256 ハッシュを生成し、現在のブランチポインタを1つ進めます。",
      pitfall: "Working Tree に変更があっても git add していない変更は含まれません。「コミットしたのに反映されない」ときは git status を確認しましょう。"
    },
    {
      id: "amend",
      cmd: "git commit --amend",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "caution",
      safetyLabel: "注意（push前専用）",
      summary: "直前のコミットにステージ中の変更を追加したり、コミットメッセージを修正して作り直す。",
      diagramType: "amend",
      affects: "Local Repo（直前コミット置換）",
      rewritesHistory: true,
      examples: `# 入れ忘れたファイルを追加して直前コミットに統合\ngit add forgotten.js\ngit commit --amend --no-edit\n# コミットメッセージだけ書き直す\ngit commit --amend -m "fix: タイポ修正"`,
      howItWorks: "直前のコミットを上書きするのではなく、同じ親を持つ「新しいハッシュのコミット」を作成し、ブランチの指す先を付け替えます。",
      pitfall: "すでにリモートへ push 済みのコミットに対して --amend すると履歴が分岐し、通常の git push が拒否されます。共有ブランチでは使わないのが原則です。"
    },
    {
      id: "diff",
      cmd: "git diff",
      category: "basics",
      categoryLabel: "基本・記録",
      safety: "safe",
      safetyLabel: "安全（読取専用）",
      summary: "Working Tree・Staging Area・コミット間・ブランチ間の行単位の差分を確認する。",
      diagramType: "diff",
      affects: "読み取りのみ（変更なし）",
      rewritesHistory: false,
      examples: `# まだ add していない差分を見る\ngit diff\n# add 済み（次のコミットに入る）差分を見る\ngit diff --staged\n# main との差分ファイル一覧\ngit diff --stat main...HEAD`,
      howItWorks: "比較元と比較先のファイルスナップショットを突合し、追加行 (+) と削除行 (-) をユニファイド差分形式で出力します。",
      pitfall: "git add した直後に通常の git diff を打つと何も表示されません。ステージ済みの差分を見るには --staged（または --cached）を付けます。"
    },

    /* ---------- ブランチ・統合 (branch) ---------- */
    {
      id: "branch",
      cmd: "git branch",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "safe",
      safetyLabel: "安全",
      summary: "ブランチの一覧表示、新規作成、名前変更、削除を行う。ブランチの実体はコミットへの軽量ポインタ。",
      diagramType: "branch",
      affects: "Local Repo (refs/heads)",
      rewritesHistory: false,
      examples: `# ローカル＆リモートブランチ一覧\ngit branch -a\n# マージ済みブランチを安全に削除\ngit branch -d feat/login\n# 現在のブランチ名を変更\ngit branch -m feat/auth-v2`,
      howItWorks: "Gitのブランチはファイルのコピーではなく、特定のコミットハッシュ（40文字）を記録した小さなテキストポインタに過ぎません。そのため作成・切替は一瞬です。",
      pitfall: "git branch -D（大文字D）は未マージのコミットがあっても強制削除します。通常は安全チェックの働く小文字 -d を使いましょう。"
    },
    {
      id: "switch",
      cmd: "git switch <branch>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "safe",
      safetyLabel: "安全",
      summary: "作業するブランチを切り替える（旧 git checkout のブランチ切替専用の後継コマンド）。",
      diagramType: "switch",
      affects: "HEAD 移動 & Working Tree 更新",
      rewritesHistory: false,
      examples: `# 既存ブランチへ移動\ngit switch main\n# 直前にいたブランチへ戻る\ngit switch -`,
      howItWorks: "HEAD の指す先を指定ブランチに変更し、そのブランチ最新コミットの内容へ Staging と Working Tree を同期します。",
      pitfall: "未コミットの変更が移動先のファイルと衝突すると切り替えが中断されます。先に commit するか git stash で退避してから切り替えましょう。"
    },
    {
      id: "switch-c",
      cmd: "git switch -c <new-branch>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "safe",
      safetyLabel: "安全",
      summary: "現在の HEAD（または指定起点）から新しいブランチを作成し、即座にそのブランチへ切り替える。",
      diagramType: "switch-c",
      affects: "新規ブランチ作成 & HEAD 移動",
      rewritesHistory: false,
      examples: `# 今のコミットから作業ブランチを作成＆移動\ngit switch -c feat/user-profile\n# origin/main を起点に確実に最新から切る\ngit switch -c fix/header-bug origin/main`,
      howItWorks: "git branch <name> と git switch <name> を1ステップで実行します（従来の git checkout -b と同等）。",
      pitfall: "前の作業ブランチにいたまま新ブランチを切ると、前の未マージコミットまで巻き込んでしまいます。常に main（または origin/main）を起点に切るのが鉄則です。"
    },
    {
      id: "merge",
      cmd: "git merge <branch>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "safe",
      safetyLabel: "安全",
      summary: "別ブランチの変更履歴を現在のブランチへ統合する（Fast-Forward または 3-way マージコミット）。",
      diagramType: "merge",
      affects: "Local Repo（統合コミット作成 / 前進）",
      rewritesHistory: false,
      examples: `# main へ feature を統合\ngit switch main\ngit merge feat/search\n# 必ずマージコミットを残して分岐の文脈を保存\ngit merge --no-ff feat/search`,
      howItWorks: "分岐後に取り込み先が進んでいなければポインタだけ進める Fast-Forward、両方進んでいれば2つの親を持つマージコミット（3-way merge）を生成します。",
      pitfall: "履歴を書き換えないため安全ですが、頻繁に双方向マージを繰り返すとグラフが複雑になります。コンフリクト時は落ち着いて解消後に git add → git commit します。"
    },
    {
      id: "merge-squash",
      cmd: "git merge --squash <branch>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "safe",
      safetyLabel: "安全",
      summary: "指定ブランチの複数コミットの差分をすべて1つにまとめ、Staging Area へ展開する（PRの Squash and Merge 相当）。",
      diagramType: "squash",
      affects: "Staging Area（コミットは手動実行）",
      rewritesHistory: false,
      examples: `# feature の細かい試行錯誤を1コミットに圧縮\ngit switch main\ngit merge --squash feat/payment\ngit commit -m "feat: 決済フローを実装 (#42)"`,
      howItWorks: "対象ブランチの最終差分だけを Staging Area に適用します。マージコミットを作らないため、main には「1 PR = 1 コミット」の美しい直線履歴が残ります。",
      pitfall: "squash 後に元の feature ブランチをそのまま使い続けると二重適用によるコンフリクトが起きます。マージ完了後は元ブランチを削除しましょう。"
    },
    {
      id: "rebase",
      cmd: "git rebase <base>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "caution",
      safetyLabel: "注意（履歴書換）",
      summary: "現在のブランチのコミット群を、別ブランチ（最新の main 等）の先端へ順番に付け直して履歴を直線化する。",
      diagramType: "rebase",
      affects: "Local Repo（コミットハッシュ再生成）",
      rewritesHistory: true,
      examples: `# 作業ブランチを最新の origin/main の上に付け直す\ngit fetch origin\ngit rebase origin/main\n# 途中でコンフリクト解消後\ngit add .\ngit rebase --continue`,
      howItWorks: "分岐点以降の自分のコミットを1つずつパッチとして取り出し、新しい起点コミットの上に再適用（新しいハッシュで作り直し）します。",
      pitfall: "【Rebaseの黄金律】他人と共有して push 済みのブランチ（main など）を rebase してはいけません。自分の作業用PRブランチを整える用途に限定しましょう。"
    },
    {
      id: "rebase-i",
      cmd: "git rebase -i <base>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "caution",
      safetyLabel: "注意（履歴書換）",
      summary: "対話モードで複数コミットの統合（squash / fixup）、並び替え、メッセージ修正、削除を行う。",
      diagramType: "rebase-i",
      affects: "Local Repo（履歴クリーンアップ）",
      rewritesHistory: true,
      examples: `# 直近3コミットを整理する\ngit rebase -i HEAD~3\n# エディタ内で pick / squash / fixup / reword / drop を指定`,
      howItWorks: "対象範囲のコミット一覧がエディタで開き、WIPコミットを fixup で直前に吸収するなど、レビュアーが読みやすい論理単位の履歴へ編集できます。",
      pitfall: "途中で想定外のコンフリクトや誤操作をしても git rebase --abort を実行すれば開始前の状態へ完全に元通り戻せます。"
    },
    {
      id: "cherry-pick",
      cmd: "git cherry-pick <hash>",
      category: "branch",
      categoryLabel: "ブランチ・統合",
      safety: "safe",
      safetyLabel: "安全",
      summary: "別ブランチにある特定の1コミットだけを抜き出して、現在のブランチへ新しいコミットとして適用する。",
      diagramType: "cherry-pick",
      affects: "Local Repo（新コミット追加）",
      rewritesHistory: false,
      examples: `# 緊急バグ修正の1コミットだけ release ブランチへ移植\ngit switch release/v2\ngit cherry-pick a1b2c3d`,
      howItWorks: "指定したコミットの差分（パッチ）を現在の HEAD に適用し、内容は同じで別のハッシュを持つ新規コミットを作成します。",
      pitfall: "乱用すると同じ内容の変更が別ハッシュで複数ブランチに重複し、後でマージする際にコンフリクトの原因になります。緊急ホットフィックス等に絞って使いましょう。"
    },

    /* ---------- リモート連携 (remote) ---------- */
    {
      id: "remote",
      cmd: "git remote -v",
      category: "remote",
      categoryLabel: "リモート連携",
      safety: "safe",
      safetyLabel: "安全",
      summary: "登録されているリモートリポジトリの名前（origin / upstream等）とURLを確認・管理する。",
      diagramType: "remote",
      affects: ".git/config のリモート定義",
      rewritesHistory: false,
      examples: `# 登録済みリモートURLを確認\ngit remote -v\n# Fork元の本家リポジトリを upstream として追加\ngit remote add upstream https://github.com/org/repo.git`,
      howItWorks: "長いURLの代わりに短い別名（origin など）を .git/config に紐づけます。OSS開発では自分のForkを origin、本家を upstream とするのが慣例です。",
      pitfall: "リモート名を変更・削除しても GitHub 側のリポジトリ本体が消えるわけではなく、あくまでローカルの登録設定だけが変わります。"
    },
    {
      id: "fetch",
      cmd: "git fetch origin",
      category: "remote",
      categoryLabel: "リモート連携",
      safety: "safe",
      safetyLabel: "安全（非破壊）",
      summary: "リモートの最新コミット情報だけをローカルの追跡ブランチ（origin/main等）へ取り込む。作業コードは一切変えない。",
      diagramType: "fetch",
      affects: "Remote → Local (origin/* のみ更新)",
      rewritesHistory: false,
      examples: `# リモートの最新状態を取得（削除済みリモートブランチも掃除）\ngit fetch --prune origin\n# 取り込んだ最新 main との差分を確認\ngit log HEAD..origin/main --oneline`,
      howItWorks: "リモートのオブジェクトを取得して refs/remotes/origin/* を更新しますが、あなたの Working Tree やローカルブランチには一切手を加えません。",
      pitfall: "fetch しただけでは手元の main は進みません。「まず fetch で確認 → 納得してから merge または rebase」という手順が最も安全です。"
    },
    {
      id: "pull",
      cmd: "git pull",
      category: "remote",
      categoryLabel: "リモート連携",
      safety: "caution",
      safetyLabel: "注意（自動統合）",
      summary: "git fetch（取得）と git merge（または --rebase）を1コマンドで連続実行し、ローカルブランチを最新化する。",
      diagramType: "pull",
      affects: "Remote → Local Repo & Working Tree",
      rewritesHistory: false,
      examples: `# 標準的な取得＋統合\ngit pull origin main\n# 不要なマージコミットを避けて直線的に追従\ngit pull --rebase origin main`,
      howItWorks: "内部的にはまず git fetch で origin/<branch> を更新し、続いて現在のブランチへ自動マージ（--rebase 指定時はリベース）を実行します。",
      pitfall: "未コミットの編集が残ったまま pull すると予期せぬコンフリクトで混乱しやすいです。pull 前に git status がクリーンであることを確認しましょう。"
    },
    {
      id: "push",
      cmd: "git push -u origin <branch>",
      category: "remote",
      categoryLabel: "リモート連携",
      safety: "safe",
      safetyLabel: "安全（共有公開）",
      summary: "ローカルリポジトリのコミットをリモート（GitHub等）へ送信し、チームへ公開・PR作成可能な状態にする。",
      diagramType: "push",
      affects: "Local Repo → Remote Repo",
      rewritesHistory: false,
      examples: `# 初回プッシュ（-u で追跡関係を設定）\ngit push -u origin feat/dark-mode\n# 2回目以降は省略可能\ngit push`,
      howItWorks: "リモートに存在しないコミットオブジェクトを転送し、リモートのブランチポインタを進めます。-u (--set-upstream) を付けると次回以降 git push だけで済みます。",
      pitfall: "push した瞬間にチーム全員から見える公開履歴になります。機密情報（APIキー・パスワード）が含まれていないか push 前に必ず確認しましょう。"
    },
    {
      id: "push-force-lease",
      cmd: "git push --force-with-lease",
      category: "remote",
      categoryLabel: "リモート連携",
      safety: "danger",
      safetyLabel: "慎重（保護付）",
      summary: "rebase 後の自分のPRブランチを更新する際、他人の新規コミットを上書きしていないか検証しながら安全に強制プッシュする。",
      diagramType: "force-lease",
      affects: "Remote Repo（履歴置換・保護あり）",
      rewritesHistory: true,
      examples: `# 自分の作業ブランチを rebase した後の安全な更新\ngit push --force-with-lease origin feat/refactor-api`,
      howItWorks: "ローカルが把握している origin/<branch> のコミットと、実際のリモート先端が一致する場合のみ上書きを許可します。誰かが先にpushしていれば自動拒否されます。",
      pitfall: "素の git push --force (-f) は他人の変更を無条件に消し去る危険コマンドです。強制更新が必要な場面でも必ず --force-with-lease を使い、main では絶対禁止にしましょう。"
    },

    /* ---------- 取り消し・救出 (undo) ---------- */
    {
      id: "restore",
      cmd: "git restore <file>",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "danger",
      safetyLabel: "注意（編集破棄）",
      summary: "Working Tree 上の未ステージ変更を破棄し、Staging Area（または最新コミット）の状態へ巻き戻す。",
      diagramType: "restore",
      affects: "Working Tree の変更を破棄",
      rewritesHistory: false,
      examples: `# 編集ミスした1ファイルだけを元に戻す\ngit restore src/config.js\n# 特定コミット時点のファイルを取り出す\ngit restore --source=HEAD~1 src/config.js`,
      howItWorks: "指定ファイルの内容を Staging Area のスナップショットで上書きします（従来の git checkout -- <file> に代わる明確なコマンド）。",
      pitfall: "一度もコミット・ステージしていないローカルの編集内容は reflog にも残らず完全に消えるため、実行前に git diff で確認しましょう。"
    },
    {
      id: "restore-staged",
      cmd: "git restore --staged <file>",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "safe",
      safetyLabel: "安全",
      summary: "git add で Staging Area に載せたファイルを下ろす（Working Tree の編集内容は消えずに残る）。",
      diagramType: "restore-staged",
      affects: "Staging Area のみ解除（作業内容保持）",
      rewritesHistory: false,
      examples: `# 誤って add したファイルだけステージ解除\ngit restore --staged .env\n# ステージ済みの全ファイルを解除\ngit restore --staged .`,
      howItWorks: "Staging Area の該当エントリを HEAD の状態に戻します。手元の編集ファイル自体は1文字も失われません。",
      pitfall: "オプション --staged を忘れると Working Tree の編集そのものが消えてしまうので、スペルをしっかり確認して実行しましょう。"
    },
    {
      id: "reset-soft",
      cmd: "git reset --soft HEAD~1",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "caution",
      safetyLabel: "注意（push前）",
      summary: "直前コミットだけを取り消し、変更内容はすべて Staging Area に載ったまま残す。",
      diagramType: "reset-soft",
      affects: "HEAD のみ後退（Staging & Working 保持）",
      rewritesHistory: true,
      examples: `# 直近1コミットをやり直す（編集もaddもそのまま）\ngit reset --soft HEAD~1\n# 直近3コミットを1つにまとめ直す\ngit reset --soft HEAD~3 && git commit -m "feat: まとめ"`,
      howItWorks: "ブランチポインタ（HEAD）だけを親コミットへ戻します。Staging Area と Working Tree は一切触らないため、すぐにコミットし直せます。",
      pitfall: "push 済みの共有ブランチで使うと履歴不整合を起こします。公開済みコミットの取り消しには git revert を使いましょう。"
    },
    {
      id: "reset-mixed",
      cmd: "git reset --mixed HEAD~1",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "caution",
      safetyLabel: "注意（デフォルト）",
      summary: "直前コミットとステージングを取り消し、変更内容は Working Tree の未ステージ編集として手元に残す。",
      diagramType: "reset-mixed",
      affects: "HEAD 後退 & Staging 解除（Working 保持）",
      rewritesHistory: true,
      examples: `# コミットを解き、ファイルを分けてaddし直す\ngit reset HEAD~1\n# （--mixed は省略時のデフォルト動作）`,
      howItWorks: "HEAD を戻すと同時に Staging Area も移動先コミットに合わせます。書いたコード自体は Working Tree にすべて残るので、適切な単位で再コミットできます。",
      pitfall: "オプションを省略した git reset は --mixed として動作します。「変更が消えた？」と焦らなくても Working Tree に残っています。"
    },
    {
      id: "reset-hard",
      cmd: "git reset --hard <commit>",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "danger",
      safetyLabel: "危険（全変更破棄）",
      summary: "HEAD・Staging Area・Working Tree のすべてを指定コミットの状態へ完全に巻き戻し、未コミット変更を消去する。",
      diagramType: "reset-hard",
      affects: "HEAD・Staging・Working Tree すべて上書き",
      rewritesHistory: true,
      examples: `# ローカルの試行錯誤をすべて捨てて origin/main と完全一致させる\ngit fetch origin\ngit reset --hard origin/main`,
      howItWorks: "3つの状態すべてを指定コミットのスナップショットで強制的に同期します。",
      pitfall: "未コミットの編集は復元不能になります。一方、一度コミット済みだった履歴を誤って消した場合は git reflog から高確率で救出できます！"
    },
    {
      id: "revert",
      cmd: "git revert <hash>",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "safe",
      safetyLabel: "安全（本番推奨）",
      summary: "過去の特定コミットの変更を「打ち消す逆パッチの新コミット」を追加し、履歴を壊さず安全にロールバックする。",
      diagramType: "revert",
      affects: "Local Repo（打消しコミットを前進追加）",
      rewritesHistory: false,
      examples: `# push 済みの問題コミットを安全に打ち消す\ngit revert a1b2c3d\n# マージコミットを打ち消す場合（-m 1 でmain側を親に指定）\ngit revert -m 1 <merge-hash>`,
      howItWorks: "過去のコミットを消去するのではなく、そのコミットの追加を行削除・削除を行追加にした新しいコミットを先端に積みます。そのため共有ブランチでも全員に安全に同期できます。",
      pitfall: "あとから同じブランチを再マージする際、revert の存在により変更が復活しないことがあります（再導入したい場合は「revert コミット自体を revert」します）。"
    },
    {
      id: "reflog",
      cmd: "git reflog",
      category: "undo",
      categoryLabel: "取り消し・救出",
      safety: "safe",
      safetyLabel: "安全（最強の命綱）",
      summary: "HEAD がこれまでに移動した全履歴（reset・rebase・ブランチ削除前を含む）を表示し、消えたコミットを救出する。",
      diagramType: "reflog",
      affects: "読み取りのみ（ローカル移動ログ）",
      rewritesHistory: false,
      examples: `# HEAD の移動履歴を確認\ngit reflog -n 15\n# 誤った reset の1つ前の状態へ復元\ngit reset --hard HEAD@{1}`,
      howItWorks: "Gitはブランチが指さなくなったコミットもすぐには削除せず、約30〜90日間 .git/logs/HEAD に移動記録を残します。これが最大の安全網です。",
      pitfall: "reflog はあなたのローカルマシン専用ログです。また一度も git commit していない編集内容は記録されないため、こまめなコミットが最大の保険になります。"
    },

    /* ---------- 調査・退避・タグ (inspect) ---------- */
    {
      id: "log-graph",
      cmd: "git log --graph --oneline",
      category: "inspect",
      categoryLabel: "調査・退避・タグ",
      safety: "safe",
      safetyLabel: "安全（読取専用）",
      summary: "ブランチの分岐・マージ構造とコミット履歴をASCIIグラフ付きで一望する。",
      diagramType: "log",
      affects: "読み取りのみ（変更なし）",
      rewritesHistory: false,
      examples: `# 全ブランチのコミットグラフを美しく1行表示\ngit log --all --graph --oneline --decorate -n 20\n# 特定ファイルに関する履歴だけ追跡\ngit log -p -n 3 -- src/auth.js`,
      howItWorks: "コミット同士の親ポインタ（DAG構造）を辿り、視覚的なツリーとして時系列に表示します。",
      pitfall: "ログが長大になるリポジトリでは -n 20 や --since=\"2 weeks ago\" を付けると素早く目的のコミットに辿り着けます。"
    },
    {
      id: "blame",
      cmd: "git blame <file>",
      category: "inspect",
      categoryLabel: "調査・退避・タグ",
      safety: "safe",
      safetyLabel: "安全（読取専用）",
      summary: "ファイルの各行が「どのコミット・誰・いつ」によって書かれたかを1行ずつ特定し、変更の背景を追う。",
      diagramType: "blame",
      affects: "読み取りのみ（変更なし）",
      rewritesHistory: false,
      examples: `# 10行目〜40行目の来歴を確認（空白変更を無視）\ngit blame -w -L 10,40 src/pricing.js\n# 見つかったハッシュから当時のPRや理由を確認\ngit show <hash>`,
      howItWorks: "対象ファイルの全行を過去コミットまで遡り、最後にその行を変更したコミットハッシュと作成者を並べて表示します。",
      pitfall: "「誰を責めるか」ではなく「なぜこの実装になったか（歴史的経緯）」を知るためのツールです。フォーマット一括変更を飛ばすには -w オプションが便利です。"
    },
    {
      id: "bisect",
      cmd: "git bisect",
      category: "inspect",
      categoryLabel: "調査・退避・タグ",
      safety: "safe",
      safetyLabel: "安全（二分探索）",
      summary: "バグが混入した最初のコミットを「二分探索（Binary Search）」で自動特定するデバッグの切り札。",
      diagramType: "bisect",
      affects: "HEAD を一時移動（終了時 reset で復帰）",
      rewritesHistory: false,
      examples: `# 二分探索開始（今はNG、v1.2.0はOK）\ngit bisect start\ngit bisect bad HEAD\ngit bisect good v1.2.0\n# テストコマンドで完全自動化もできる！\ngit bisect run npm test\n# 終了して元のブランチに戻る\ngit bisect reset`,
      howItWorks: "正常(good)と異常(bad)の中間コミットを自動でチェックアウトします。1,000コミットあってもわずか10回（log2(1000)）の確認で犯人コミットを突き止めます。",
      pitfall: "調査が終わったら必ず git bisect reset を実行して detached HEAD 状態から元のブランチへ戻りましょう。"
    },
    {
      id: "stash",
      cmd: "git stash / git stash pop",
      category: "inspect",
      categoryLabel: "調査・退避・タグ",
      safety: "safe",
      safetyLabel: "安全",
      summary: "コミット前の書きかけ作業を一時退避スタックへしまい、急な別ブランチ対応後に復元する。",
      diagramType: "stash",
      affects: "Working / Staging ⇄ Stash Stack",
      rewritesHistory: false,
      examples: `# メッセージ付き＋新規未追跡ファイルも含めて退避\ngit stash push -u -m "WIP: 検索フィルタ調整中"\n# 退避一覧を見る\ngit stash list\n# 直近の退避を復元してスタックから削除\ngit stash pop`,
      howItWorks: "Working Tree と Staging Area の差分を特別な退避スタックへ保存し、作業ディレクトリを HEAD のクリーンな状態に戻します。",
      pitfall: "デフォルトの git stash は新規作成（Untracked）ファイルを退避しません。新規ファイルも含めたいときは必ず -u (--include-untracked) を付けましょう。"
    },
    {
      id: "tag",
      cmd: "git tag -a v1.0.0",
      category: "inspect",
      categoryLabel: "調査・退避・タグ",
      safety: "safe",
      safetyLabel: "安全",
      summary: "リリース地点などの重要なコミットに不変のバージョン名（しおり）を付ける。",
      diagramType: "tag",
      affects: "Local Repo (refs/tags) → Remoteへ個別push",
      rewritesHistory: false,
      examples: `# 注釈付きタグ（リリース推奨）を作成\ngit tag -a v1.4.0 -m "Release v1.4.0: PR可視化機能追加"\n# タグをリモートへ送信\ngit push origin v1.4.0`,
      howItWorks: "ブランチと違い、タグは一度付けたコミットから移動しません。-a（Annotated Tag）は作成者・日時・署名を含められるため公式リリースに推奨されます。",
      pitfall: "通常の git push ではタグは自動送信されません。CI/CDのリリース発火などに使う場合は git push origin <tag> を明示的に実行します。"
    }
  ],

  /* ---------- PR 作成の8大原則 ---------- */
  prPrinciples: [
    {
      num: "01",
      title: "1 PR = 1 関心事（Single Responsibility）",
      desc: "機能追加・バグ修正・無関係なリファクタリング・自動フォーマットを1つのPRに混ぜない。変更の目的が一文で説明できる粒度に保つことで、レビュー・テスト・障害時の git revert がすべて明確になります。",
      bad: "「ログイン修正＋ヘッダーのCSS調整＋全ファイルのPrettier適用（+1,840行）」→ 本質の変更が埋もれ、不具合時に切り戻せない。",
      good: "PR #1「自動フォーマット適用」、PR #2「ログインAPIのトークン検証バグ修正」と明確に分離する。"
    },
    {
      num: "02",
      title: "小さく、早く出す（目安は 200〜400 行以内）",
      desc: "研究でも「一度に200〜400行を超えるとレビュアーのバグ発見率が急落する」ことが知られています。巨大なPRは「LGTM（よく読まず承認）」を誘発し、レビュー待ち時間も長くなります。",
      bad: "2週間ローカルで抱え込み、35ファイル・1,500行の巨大PRを一気に投下する。",
      good: "Feature Flag や下層API→UIの段階分割を活用し、1〜2日単位で小さく安全にマージを重ねる。"
    },
    {
      num: "03",
      title: "「What」ではなく「Why（背景・判断理由）」を書く",
      desc: "「どの行を変えたか（What）」はコード差分を見れば分かります。レビュアーが本当に知りたいのは「なぜこの変更が必要か」「なぜ他の案ではなくこの設計にしたか」「影響範囲はどこか」という文脈です。",
      bad: "PR本文が空、または「app.jsを修正しました」の1行だけ。",
      good: "Issue番号・発生していた課題・採用した設計の理由・捨てた代替案・懸念点まで簡潔に構造化して書く。"
    },
    {
      num: "04",
      title: "出す前に「最初のレビュアー」になる（セルフレビュー＆証跡）",
      desc: "Review Request を押す前に、GitHub の Files Changed 画面を自分で上から下まで通読します。UI変更なら Before/After のスクリーンショットや動画、ロジック変更ならテスト実行結果を貼ると確認が一瞬で終わります。",
      bad: "console.log、不要なコメントアウト、デバッグ用の仮設定が残ったままレビュー依頼する。",
      good: "自分で全差分を確認し、意図的な複雑箇所には「ここは◯◯の仕様回避のためです」と自己コメントを先回りして添える。"
    },
    {
      num: "05",
      title: "迷ったら Draft PR で早期に方向性をすり合わせる",
      desc: "完璧に書き切ってから「設計の前提が違った」と手戻りするのが最大の損失です。設計やAPI仕様に迷いがあるときは、実装20%の段階で Draft PR を開き、方針だけ先に合意を取りましょう。",
      bad: "仕様の解釈を自己判断して3日かけて実装完了し、レビューで根本から作り直しになる。",
      good: "型定義・画面モック・処理フローだけ書いた Draft PR で「この方向性で進めて良いですか？」と10分で合意を取る。"
    },
    {
      num: "06",
      title: "CI・Lint・コンフリクト解消を済ませてから依頼する",
      desc: "CIが落ちているPRや、最新 main とコンフリクトしているPRをレビューさせるのはチーム全体の時間損失です。自動チェックで防げる問題（型エラー・Lint・テスト失敗）はすべてグリーンにしてから依頼します。",
      bad: "テストが赤（Failed）のまま「とりあえず見てください」とレビュアーをアサインする。",
      good: "ローカルテスト通過・CI全チェック緑・コンフリクトなしを確認してから Ready for Review にする。"
    },
    {
      num: "07",
      title: "レビューコメントは「コードをより良くする共同作業」と捉える",
      desc: "指摘は作成者への批判ではなくプロダクト品質への投資です。一方、指摘する側も「必須の修正(must)」なのか「好みの提案(nit)」なのか温度感を明示する（Conventional Comments）と心理的安全性が高まります。",
      bad: "「ここ汚いので直して」と曖昧に指摘し、作成者も反発または意図不明のまま修正する。",
      good: "「[suggestion] ここで早期リターンするとネストが減って読みやすくなりそうです（例付き）」と理由・温度感を明確に伝える。"
    },
    {
      num: "08",
      title: "履歴の整理とマージ後のクリーンアップまでがPR",
      desc: "WIPコミットの乱立は将来の git blame / git bisect を困難にします。チームのルールに従い Squash Merge や rebase -i で綺麗な履歴を残し、マージ後は不要ブランチを削除してリポジトリを清潔に保ちましょう。",
      bad: "「wip」「fix」「あ」「修正2」「今度こそ」が15個並んだまま main へマージされ、ブランチも放置される。",
      good: "論理単位の明確なコミット（または Squash Merge による1機能1コミット）で統合し、作業ブランチを自動削除する。"
    }
  ],

  /* ---------- PR Templates ---------- */
  prTemplates: {
    feature: `## 概要 / Why（なぜこの変更が必要か）
<!-- 解決する課題やユーザー価値、関連 Issue を記載 -->
- Closes #123
- ユーザーが検索結果をカテゴリ別に絞り込めるようにするため、フィルタUIとクエリ処理を追加しました。

## 変更内容 / What
- \`src/filter.js\`: カテゴリ・キーワードの複合フィルタ関数を追加
- \`src/app.js\`: チップ選択時の状態更新とURLクエリ同期を実装
- \`tests/filter.test.js\`: 境界値（空文字・複数条件）のユニットテストを追加

## 設計判断・代替案（任意）
- URLクエリを状態源にすることで、リロードやURL共有時もフィルタ状態を維持できる設計にしました。

## 動作確認 / Evidence
- [x] \`npm test\` 全テスト通過
- [x] モバイル幅 (375px) / デスクトップ幅 (1440px) で表示崩れなし
- スクリーンショット（Before / After）: <!-- ここに画像を添付 -->

## レビュアーへ特に見てほしい点
- \`src/filter.js\` の大文字小文字・全角半角の正規化処理に抜け漏れがないかご確認お願いします。`,

    bugfix: `## 発生していた不具合 / Problem
- Fixes #456
- 再現手順: Safari でフォーム送信後にブラウザバックすると二重送信が発生する。
- 影響範囲: 注文確定画面を利用する全ユーザー。

## 原因 / Root Cause
- 送信ボタンの無効化フラグが \`pageshow\` イベント（bfcache復帰）時にリセットされていなかったため。

## 修正内容 / Solution
- \`submitLock\` の状態管理を見直し、Idempotency-Key によるサーバー側重複防止とクライアント側状態復帰の両面で対処しました。

## 再発防止・テスト
- [x] 不具合を再現する回帰テストを追加し、修正前Fail → 修正後Passを確認
- [x] 既存のE2Eテスト全件通過`,

    refactor: `## リファクタリングの目的 / Why
- 認証まわりのエラーハンドリングが3ファイルに重複しており、仕様変更時の修正漏れリスクが高まっていたため共通化しました。

## 方針（挙動の不変性）
- **外部仕様・APIレスポンス・UI挙動の変更はありません。**
- 機能追加とは別PRとして分離しています。

## 主な変更点
- \`src/auth/errorHandler.js\` を新設し、共通ロジックを集約
- 既存3モジュールから共通ハンドラを呼び出すよう置換

## 検証結果
- [x] 既存テストコードを変更せずに全件パスすることを確認
- [x] 型チェック・Lintエラーなし`,

    docs: `## ドキュメント更新の目的
- 新規メンバーのオンボーディング時に環境構築で詰まりやすかった Node.js バージョン要件と Git フック設定手順を追記しました。

## 更新箇所
- \`README.md\`: セットアップ手順・トラブルシューティング表を追加
- \`CONTRIBUTING.md\`: PR作成時のチェックリストと命名規則を明文化

## 確認事項
- [x] リンク切れなし
- [x] 記載したコマンドをクリーン環境で実際に実行して動作確認済み`
  },

  prChecklist: [
    "PRの目的は1つ（Single Responsibility）に絞られているか？",
    "変更差分のボリュームはレビュー可能なサイズ（目安 〜400行）に収まっているか？",
    "PR本文に「Why（背景・判断理由）」と関連Issue番号を書いたか？",
    "GitHub上の Files Changed を自分で最初から最後まで通読（セルフレビュー）したか？",
    "不要なデバッグログ・コメントアウト・機密情報（.env等）が混入していないか？",
    "UI変更のスクリーンショットや動作確認ログなどの証跡を貼ったか？",
    "自動テスト・Lint・ビルド（CI）がすべてグリーンになっているか？",
    "最新の main ブランチとコンフリクトがない状態になっているか？"
  ],

  conventionalCommits: [
    { prefix: "feat:", meaning: "新機能の追加", example: "feat(auth): OAuthログインを追加" },
    { prefix: "fix:", meaning: "バグ修正", example: "fix(cart): 数量0でのクラッシュを修正" },
    { prefix: "refactor:", meaning: "挙動を変えない内部構造改善", example: "refactor: 日付フォーマット処理を共通化" },
    { prefix: "docs:", meaning: "ドキュメント・コメント更新", example: "docs: READMEに環境構築手順を追記" },
    { prefix: "test:", meaning: "テストの追加・修正", example: "test: 割引計算の境界値テストを追加" },
    { prefix: "perf:", meaning: "パフォーマンス改善", example: "perf: 一覧描画に仮想スクロールを導入" },
    { prefix: "style:", meaning: "空白・フォーマット修正のみ", example: "style: Prettierでコード整形" },
    { prefix: "chore / ci:", meaning: "ビルド・依存更新・CI設定", example: "ci: PRごとに自動Lintワークフロー追加" }
  ],

  reviewPrefixes: [
    { prefix: "must:", tone: "必須修正", desc: "バグ・セキュリティ問題・設計破綻など、マージ前に必ず直してほしい指摘。" },
    { prefix: "suggestion:", tone: "改善提案", desc: "より良い書き方や可読性向上のアイデア。採用は作成者と相談。" },
    { prefix: "nit:", tone: "軽微（任意）", desc: "タイポや命名の好みなど小さな指摘。これ単体ではブロックしない。" },
    { prefix: "question:", tone: "意図の確認", desc: "なぜこの実装にしたかの純粋な質問。背景を知りたいときに使う。" },
    { prefix: "praise:", tone: "称賛", desc: "良い設計や丁寧なテストを積極的に褒める！チームの文化が劇的に良くなる。" }
  ],

  /* ---------- Emergency Rescue Scenarios ---------- */
  rescueScenarios: [
    {
      id: "typo-msg",
      title: "直前のコミットメッセージを間違えた / ファイルを1つ入れ忘れた",
      subtitle: "まだリモートへ git push していない場合",
      severity: "safe",
      severityLabel: "簡単・安全",
      situation: "直前のコミットをやり直したいが、まだローカルにしか存在しない状態。",
      steps: [
        "追加忘れのファイルがあれば git add <file> でステージに載せる",
        "git commit --amend を実行して直前コミットを作り直す",
        "メッセージを変えないなら --no-edit を付ける"
      ],
      commands: `# ファイル追加＋メッセージそのまま\ngit add forgotten.js\ngit commit --amend --no-edit\n\n# メッセージだけ修正\ngit commit --amend -m "feat: 正しいコミットメッセージ"`,
      warning: "すでに push 済みの共有ブランチでは --amend を使わず、新しい追加コミットを積むのが安全です。"
    },
    {
      id: "committed-on-main",
      title: "うっかり main ブランチに直接コミットしてしまった！",
      subtitle: "まだ push していない作業を新しい feature ブランチへ移したい",
      severity: "safe",
      severityLabel: "よくある事故・完全復元可",
      situation: "main に直接2コミットほど作ってしまったが、PR用に別ブランチへ引っ越して main を綺麗に戻したい。",
      steps: [
        "今のコミットを指したまま新しい作業ブランチを作成する（移動はまだしない）",
        "main ブランチのポインタを origin/main（または戻したい地点）へリセットする",
        "新しく作った作業ブランチへ切り替えて作業を続ける"
      ],
      commands: `# 1. 今の状態から新ブランチを作成（コミットを退避・保護）\ngit branch feat/my-work\n\n# 2. main をリモートと同じ位置へ戻す\ngit reset --hard origin/main\n\n# 3. 新ブランチへ切り替えて通常通り PR を作成\ngit switch feat/my-work`,
      warning: "必ず「先に git branch で新ブランチを作ってから」reset してください。順番を逆にするとコミット参照を外してしまいます（その場合も reflog で救出可能）。"
    },
    {
      id: "undo-pushed",
      title: "すでに push（または main へマージ）した変更を取り消したい",
      subtitle: "他のメンバーも pull している可能性がある共有履歴の安全な戻し方",
      severity: "caution",
      severityLabel: "履歴保持が鉄則",
      situation: "リモートへ公開済みのコミットにバグが見つかり、安全に元の状態へ戻したい。",
      steps: [
        "git log --oneline で取り消したいコミットハッシュを特定する",
        "git revert <hash> で「変更を打ち消す新しいコミット」を作成する",
        "通常の git push（またはPR経由）でリモートへ反映する"
      ],
      commands: `# 対象ハッシュを確認\ngit log --oneline -n 10\n\n# 打ち消しコミットを生成（履歴を壊さない）\ngit revert <commit-hash>\n\n# 通常の push で全員に安全に同期\ngit push origin main`,
      warning: "push 済みの共有ブランチで git reset + git push --force を行うと、他のチームメンバー全員の履歴が壊れるため厳禁です。"
    },
    {
      id: "hard-reset-panic",
      title: "git reset --hard で大事なコミットを消してしまった！",
      subtitle: "パニック不要！一度コミットしていれば git reflog で救出できる",
      severity: "caution",
      severityLabel: "reflog で救出",
      situation: "誤って reset --hard やブランチ強制削除をしてしまい、コミットが見えなくなった。",
      steps: [
        "git reflog を実行し、消える直前のコミットハッシュ（例: HEAD@{1} や 8a4f2c1）を探す",
        "安全のため、そのハッシュから救出用ブランチを作るか reset --hard で戻す"
      ],
      commands: `# 1. HEAD の移動履歴をすべて表示\ngit reflog -n 15\n\n# 2. 失う直前のハッシュを指定して救出ブランチを作成（最も安全）\ngit switch -c rescue-branch HEAD@{1}\n\n# もしくは直接今のブランチを戻す\ngit reset --hard HEAD@{1}`,
      warning: "一度も git commit していなかった未保存の編集だけは reflog に残りません。重要な作業の区切りでは必ず小さくコミットしましょう。"
    },
    {
      id: "move-wip",
      title: "別ブランチにいることに気づかず編集を始めてしまった",
      subtitle: "未コミットの編集内容を別のブランチへ引っ越したい",
      severity: "safe",
      severityLabel: "stash で安全移動",
      situation: "main 上でファイルを編集してしまったが、コミットせずに新しい feature ブランチへ移したい。",
      steps: [
        "git stash push -u で新規ファイルも含めて一時退避する",
        "正しいブランチへ切り替え（または新規作成）する",
        "git stash pop で退避した編集を復元する"
      ],
      commands: `# 1. 未追跡ファイルも含めて一時退避\ngit stash push -u -m "move to feature"\n\n# 2. 正しいブランチへ移動\ngit switch -c feat/correct-branch\n\n# 3. 退避した変更を展開\ngit stash pop`,
      warning: "実は変更先ブランチとファイル衝突がなければ、そのまま git switch -c feat/xxx するだけでも未コミット変更を連れて移動できます。"
    },
    {
      id: "abort-conflict",
      title: "merge や rebase で大量コンフリクト！いったん白紙に戻したい",
      subtitle: "作業を始める直前のクリーンな状態へ1コマンドで脱出する",
      severity: "safe",
      severityLabel: "1コマンド復帰",
      situation: "コンフリクト解決の途中で訳が分からなくなり、いったん統合操作自体を中止したい。",
      steps: [
        "実行中のコマンドに対応する --abort オプションを実行する",
        "git status で元のブランチに戻ったことを確認する"
      ],
      commands: `# マージを中止して元に戻す\ngit merge --abort\n\n# リベースを中止して元に戻す\ngit rebase --abort\n\n# チェリーピックを中止して元に戻す\ngit cherry-pick --abort`,
      warning: "解決途中でパニックになって手動でファイルを上書きするより、一度 --abort して落ち着いてやり直す方が確実です。"
    },
    {
      id: "leaked-secret",
      title: ".env や APIキーを誤ってコミット・push してしまった！",
      subtitle: "最優先は「キーの即座な無効化（ローテーション）」",
      severity: "danger",
      severityLabel: "緊急セキュリティ対応",
      situation: "秘密鍵・トークン・パスワードを含むファイルを誤って GitHub へ push してしまった。",
      steps: [
        "【最優先】履歴を消す前に、ただちに該当APIキー／トークンをプロバイダ側で無効化・再発行する（公開リポジトリは数秒でボットに収集されるため）",
        ".gitignore に .env 等を追記して二度と追跡されないようにする",
        "git-filter-repo 等で履歴から対象ファイルを完全削除し、関係者へ連絡する"
      ],
      commands: `# 1. まず外部サービス側で該当キーを即座に Revoke / Rotate する！\n\n# 2. 今後の追跡から外す（ローカルファイル自体は残す）\ngit rm --cached .env\necho ".env" >> .gitignore\ngit commit -m "chore: .envをGit追跡から除外しgitignoreへ追加"\n\n# 3. 過去履歴からも完全消去する場合（git-filter-repo利用）\ngit filter-repo --path .env --invert-paths`,
      warning: "コミット履歴から消しても、一度公開サーバーに到達した秘密鍵は漏洩済みとみなすのがセキュリティの絶対原則です。必ずキー自体を失効させてください。"
    }
  ],

  /* ---------- Interactive Quiz (12 Questions) ---------- */
  quiz: [
    {
      cat: "basics",
      catLabel: "Git基礎",
      q: "git fetch と git pull の本質的な違いとして正しいものはどれですか？",
      options: [
        "git fetch はリモート追跡ブランチ (origin/*) のみ更新し作業コードは変えないが、git pull は fetch + merge (または rebase) まで一気に実行する",
        "git fetch は新規ファイルだけを取得し、git pull は削除ファイルも含めて取得する",
        "git fetch は main ブランチ専用で、git pull は feature ブランチ専用である",
        "両者は完全に同じ動作のエイリアスである"
      ],
      answer: 0,
      explain: "git fetch はリモートの最新情報を .git 内のリモート追跡ブランチ（origin/main等）に取り込むだけの非破壊操作です。一方 git pull は fetch に続けて現在のブランチへの統合（merge または rebase）まで自動実行します。"
    },
    {
      cat: "basics",
      catLabel: "Git基礎",
      q: "すでに git add して Staging Area に載せたファイルを、手元の編集内容は消さずにステージから下ろす最もモダンで安全なコマンドは？",
      options: [
        "git restore <file>",
        "git restore --staged <file>",
        "git reset --hard HEAD",
        "git rm <file>"
      ],
      answer: 1,
      explain: "git restore --staged <file> は Staging Area の登録だけを解除し、Working Tree の編集内容はそのまま残します。--staged を忘れた git restore <file> は編集自体を破棄するので注意が必要です。"
    },
    {
      cat: "branch",
      catLabel: "ブランチ・履歴",
      q: "git rebase の「黄金律（Golden Rule）」としてチーム開発で厳守すべきルールはどれですか？",
      options: [
        "feature ブランチでは rebase を使わず必ず merge を使う",
        "すでにリモートへ push し他のメンバーと共有しているブランチ（main等）に対して rebase を行わない",
        "コミット数が3つ以上のときは rebase を行わない",
        "コンフリクトが起きたら必ず git push --force で解決する"
      ],
      answer: 1,
      explain: "rebase はコミットハッシュを新しく作り直す「履歴改変」です。他人と共有済みのブランチを rebase するとメンバー全員のローカル履歴と食い違い深刻な混乱を引き起こします。"
    },
    {
      cat: "branch",
      catLabel: "ブランチ・履歴",
      q: "直前のコミットだけを取り消し、編集したコードは「git add 済みのまま（Staging Area に残した状態）」にしたい場合のコマンドは？",
      options: [
        "git reset --hard HEAD~1",
        "git reset --mixed HEAD~1",
        "git reset --soft HEAD~1",
        "git revert HEAD"
      ],
      answer: 2,
      explain: "--soft は HEAD ポインタだけを1つ戻し、Staging Area も Working Tree も維持します。--mixed は Staging を解除して Working のみ残し、--hard はすべて破棄します。"
    },
    {
      cat: "undo",
      catLabel: "トラブル救出",
      q: "すでにリモート（main）へ push 済みで他のメンバーも取得しているコミットに重大なバグが見つかりました。最も安全な取り消し方法は？",
      options: [
        "git reset --hard HEAD~1 の後に git push --force",
        "git revert <対象ハッシュ> で打ち消しコミットを新しく作って push する",
        "git commit --amend で修正して強制プッシュする",
        "git branch -D main でブランチを作り直す"
      ],
      answer: 1,
      explain: "公開済み履歴を改変せず、逆の変更を適用する新コミットを前進追加する git revert がチーム開発・本番運用の鉄則です。"
    },
    {
      cat: "undo",
      catLabel: "トラブル救出",
      q: "ローカルで誤って git reset --hard HEAD~3 を実行してしまい、直前のコミットが git log から消えました。救出に使うコマンドは？",
      options: [
        "git status --recover",
        "git reflog で移動前のハッシュを探し、ブランチ作成または reset で復元する",
        "git bisect で消えたコミットを探索する",
        "git blame でファイルから復元する"
      ],
      answer: 1,
      explain: "git reflog にはローカルの HEAD 移動記録が残っているため、一度コミット済みのデータであれば reset --hard や誤った rebase 後でもほぼ確実に救出できます。"
    },
    {
      cat: "branch",
      catLabel: "ブランチ・履歴",
      q: "自分の作業ブランチを rebase した後にリモートへ反映する際、素の git push --force より推奨されるコマンドは？",
      options: [
        "git push --force-with-lease",
        "git push --hard",
        "git push --overwrite-all",
        "git push --amend"
      ],
      answer: 0,
      explain: "--force-with-lease は「自分が知っているリモート先端から誰も新規pushしていないこと」を確認してから更新するため、チームメンバーの変更を誤って消去する事故を防げます。"
    },
    {
      cat: "undo",
      catLabel: "トラブル救出",
      q: "新規作成したファイル（Untracked）も含めて作業中の変更を一時退避したいとき、正しいコマンドは？",
      options: [
        "git stash（オプションなし）",
        "git stash push -u",
        "git stash --staged",
        "git restore --stash"
      ],
      answer: 1,
      explain: "オプションなしの git stash はすでに Git に追跡されているファイルのみ退避します。新規作成した未追跡ファイルも含めるには -u（--include-untracked）を付けます。"
    },
    {
      cat: "pr",
      catLabel: "PR作成の原則",
      q: "Pull Request のサイズ（変更行数）を小さく保つべき最大の理由はどれですか？",
      options: [
        "GitHub の仕様で500行以上のPRはマージできないから",
        "レビュアーの認知負荷が下がり、バグ発見率が上がってレビュー待ち時間も短縮されるから",
        "ファイル数が多いと git merge が必ず失敗するから",
        "コミットハッシュが長くなってしまうから"
      ],
      answer: 1,
      explain: "変更が200〜400行を超えるとレビュアーの集中力とバグ検出力が急激に低下します。1 PR = 1 関心事で小さく出すことで品質も開発速度も両立できます。"
    },
    {
      cat: "pr",
      catLabel: "PR作成の原則",
      q: "PR本文（Description）に書く内容として、最も価値が高くレビュアーを助けるものはどれですか？",
      options: [
        "変更した全ファイル名と行番号の羅列だけ",
        "「なぜこの変更が必要か（Why）」「設計上の判断理由・捨てた代替案」「動作確認の証跡」",
        "ローカルの git status の全文出力",
        "コードを見ればわかるので空欄にしておく"
      ],
      answer: 1,
      explain: "「何を変えたか（What）」は差分を見れば分かります。PR本文では差分からは読み取れない「背景・意図・判断理由・確認結果」を伝えることが重要です。"
    },
    {
      cat: "pr",
      catLabel: "PR作成の原則",
      q: "コードレビューのコメントで「nit: ここは変数名を userList より users にすると簡潔かも（修正は任意）」と書く意図は？",
      options: [
        "今すぐ直さないと絶対に承認しないという強い警告",
        "軽微な改善提案であり、マージをブロックする必須要件ではないという温度感の明示",
        "テストが失敗していることの通知",
        "自動フォーマッターに無視させるための構文"
      ],
      answer: 1,
      explain: "Conventional Comments では must（必須）/ suggestion（提案）/ nit（軽微・任意）/ question（質問）のように接頭辞で重要度を示すことで、誤解や不要な手戻りを防ぎます。"
    },
    {
      cat: "pr",
      catLabel: "PR作成の原則",
      q: "実装方針や設計に迷いがあるタスクを進める際、最も手戻りを減らせるPRの活用法は？",
      options: [
        "完璧に実装とテストを書き終えてから初めてPRを開く",
        "実装初期（20%程度）の段階で Draft PR を開き、インターフェースや設計方針を先に合意する",
        "PRを作らずに main ブランチへ直接コミットして相談する",
        "実装完了までチャットでも一切共有しない"
      ],
      answer: 1,
      explain: "Draft PR を早期に出すことで、設計の認識ズレを早い段階で発見でき、大きな手戻りを防げます。レビュー依頼の準備ができたら Ready for Review に切り替えます。"
    }
  ]
};
