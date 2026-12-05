/* ==========================================================================
   Git Visual Atlas — Interactive SVG Visualizers & Simulators
   1. Hero Live Git Commit Graph Sandbox
   2. Chapter 01: 4-Zone Data Flow Simulator
   3. Chapter 02: Per-Command Mini SVG Diagrams (30 types)
   4. Chapter 03: Merge/Rebase/Squash, Reset/Revert, Conflict Labs
   5. Chapter 04: PR Size Curve & Branching Strategy Diagrams
   ========================================================================== */

(function () {
  "use strict";

  const C = {
    main: "var(--accent-main)",
    feat: "var(--accent-feat)",
    head: "var(--accent-head)",
    warn: "var(--accent-warn)",
    danger: "var(--accent-danger)",
    ok: "var(--accent-ok)",
    ink: "var(--ink-primary)",
    muted: "var(--ink-muted)",
    surface: "var(--bg-surface)",
    subtle: "var(--bg-subtle)",
    border: "var(--border-strong)"
  };

  /* ========================================================================
     1. HERO LIVE GIT SANDBOX
     ======================================================================== */
  function createHeroSandbox() {
    const stageEl = document.getElementById("hero-graph-stage");
    const headPillEl = document.getElementById("hero-head-pill");
    const termCmdEl = document.getElementById("hero-term-cmd");
    const termNoteEl = document.getElementById("hero-term-note");

    const btnCommit = document.getElementById("hero-btn-commit");
    const btnBranch = document.getElementById("hero-btn-branch");
    const btnSwitch = document.getElementById("hero-btn-switch");
    const btnMerge = document.getElementById("hero-btn-merge");
    const btnRebase = document.getElementById("hero-btn-rebase");
    const btnReset = document.getElementById("hero-btn-reset");

    if (!stageEl) return;

    let state;

    function resetState() {
      state = {
        nextId: 3,
        commits: [
          { id: "c1", label: "c1", parents: [], lane: 0, col: 0, msg: "init" },
          { id: "c2", label: "c2", parents: ["c1"], lane: 0, col: 1, msg: "setup" }
        ],
        branches: { main: "c2" },
        head: "main",
        lastCmd: "$ git log --graph --oneline",
        lastNote: "初期状態: main ブランチがコミット c2 を指しています。下のコマンドを押してグラフの変化を体験しましょう。"
      };
      render();
    }

    function getCommit(id) {
      return state.commits.find((c) => c.id === id);
    }

    function isAncestor(ancId, descId) {
      const visited = new Set();
      const stack = [descId];
      while (stack.length) {
        const cur = stack.pop();
        if (cur === ancId) return true;
        if (visited.has(cur)) continue;
        visited.add(cur);
        const node = getCommit(cur);
        if (node) node.parents.forEach((p) => stack.push(p));
      }
      return false;
    }

    function maxCol() {
      return state.commits.reduce((m, c) => Math.max(m, c.col), 0);
    }

    function doCommit() {
      if (state.commits.length >= 10) {
        state.lastCmd = "$ # 表示上限に達しました — リセットして再試行できます";
        state.lastNote = "グラフが見やすい範囲（10コミット）に達しました。「リセット」で最初から別の操作を試せます。";
        render();
        return;
      }
      const parentId = state.branches[state.head];
      const parent = getCommit(parentId);
      const id = "c" + state.nextId++;
      const lane = state.head === "main" ? 0 : 1;
      const col = Math.max(parent.col + 1, lane === 0 ? maxColOnLane(0) + 1 : maxColOnLane(1) + 1);
      state.commits.push({ id, label: id, parents: [parentId], lane, col, msg: state.head });
      state.branches[state.head] = id;
      state.lastCmd = `$ git commit -m "${state.head}: update (${id})"`;
      state.lastNote = `新しいコミット ${id} が生成され、${state.head} と HEAD のポインタが1つ前進しました。`;
      render();
    }

    function maxColOnLane(lane) {
      const cols = state.commits.filter((c) => c.lane === lane).map((c) => c.col);
      return cols.length ? Math.max(...cols) : 0;
    }

    function doBranch() {
      if (state.branches.feat) return;
      const curId = state.branches[state.head];
      state.branches.feat = curId;
      state.head = "feat";
      state.lastCmd = "$ git switch -c feat";
      state.lastNote = `現在のコミット ${curId} を起点に feat ブランチを作成し、HEAD を feat へ切り替えました。次に git commit を押すと分岐が生まれます！`;
      render();
    }

    function doSwitch() {
      if (!state.branches.feat) return;
      state.head = state.head === "main" ? "feat" : "main";
      state.lastCmd = `$ git switch ${state.head}`;
      state.lastNote = `HEAD の指す先を ${state.head} ブランチ（${state.branches[state.head]}）へ移動しました。`;
      render();
    }

    function doMerge() {
      if (!state.branches.feat) return;
      const mainId = state.branches.main;
      const featId = state.branches.feat;
      if (mainId === featId) {
        state.lastCmd = "$ git merge feat  # Already up to date.";
        state.lastNote = "main と feat はすでに同じコミットを指しているため、統合の必要はありません。";
        render();
        return;
      }
      if (state.head !== "main") {
        state.head = "main";
      }
      if (isAncestor(mainId, featId)) {
        // Fast-Forward
        state.branches.main = featId;
        state.lastCmd = "$ git switch main && git merge feat  # Fast-forward!";
        state.lastNote = `main が分岐後に進んでいなかったため、マージコミットを作らず main ポインタを ${featId} へ早送り（Fast-Forward）しました。`;
      } else if (isAncestor(featId, mainId)) {
        state.lastCmd = "$ git merge feat  # Already up to date.";
        state.lastNote = "feat の変更はすでに main に含まれています。";
      } else {
        const id = "m" + state.nextId++;
        const col = maxCol() + 1;
        state.commits.push({ id, label: id.toUpperCase(), parents: [mainId, featId], lane: 0, col, msg: "merge" });
        state.branches.main = id;
        state.lastCmd = "$ git switch main && git merge feat  # 3-way merge";
        state.lastNote = `main (${mainId}) と feat (${featId}) の2つの親を持つマージコミット ${id.toUpperCase()} を作成し、分岐を統合しました。`;
      }
      render();
    }

    function doRebase() {
      if (!state.branches.feat) return;
      const mainId = state.branches.main;
      const featId = state.branches.feat;
      if (isAncestor(mainId, featId) || mainId === featId) {
        state.lastCmd = "$ git rebase main  # feat はすでに最新 main の上にあります";
        state.lastNote = "すでに main の先端から真っ直ぐ伸びているため、付け替えは不要です。main にコミットを1つ追加してから試すと変化がよく見えます！";
        render();
        return;
      }
      // Collect commits unique to feat
      const toReplay = [];
      let cur = featId;
      while (cur && !isAncestor(cur, mainId)) {
        const node = getCommit(cur);
        if (!node) break;
        toReplay.unshift(node);
        cur = node.parents[0];
      }
      if (!toReplay.length) return;
      state.head = "feat";
      let parentId = mainId;
      let nextCol = maxCol() + 1;
      const replayedLabels = [];
      toReplay.forEach((orig) => {
        orig.archived = true;
        const newId = orig.id + "p";
        const newLabel = orig.label + "'";
        state.commits.push({
          id: newId,
          label: newLabel,
          parents: [parentId],
          lane: 1,
          col: nextCol++,
          msg: "rebased"
        });
        parentId = newId;
        replayedLabels.push(newLabel);
      });
      state.branches.feat = parentId;
      state.lastCmd = "$ git switch feat && git rebase main";
      state.lastNote = `feat の変更を新しいハッシュ（${replayedLabels.join(" → ")}）として最新 main (${mainId}) の先端へ付け直しました（点線が元の旧コミット）。`;
      render();
    }

    function render() {
      if (headPillEl) {
        headPillEl.textContent = `HEAD → ${state.head} (${state.branches[state.head]})`;
      }
      if (termCmdEl) termCmdEl.textContent = state.lastCmd;
      if (termNoteEl) termNoteEl.textContent = state.lastNote;

      const hasFeat = Boolean(state.branches.feat);
      if (btnBranch) btnBranch.disabled = hasFeat;
      if (btnSwitch) btnSwitch.disabled = !hasFeat;
      if (btnMerge) btnMerge.disabled = !hasFeat;
      if (btnRebase) btnRebase.disabled = !hasFeat;

      const cols = Math.max(5, maxCol() + 1);
      const padX = 74;
      const stepX = Math.min(84, (560 - padX - 40) / Math.max(1, cols - 1));
      const width = Math.max(560, padX + (cols - 1) * stepX + 52);
      const laneY = [132, 60];

      const pos = {};
      state.commits.forEach((c) => {
        pos[c.id] = { x: padX + c.col * stepX, y: laneY[c.lane] };
      });

      let edgesSvg = "";
      state.commits.forEach((c) => {
        const to = pos[c.id];
        c.parents.forEach((pid, idx) => {
          const from = pos[pid];
          if (!from) return;
          const isArchived = Boolean(c.archived);
          const stroke = isArchived ? C.muted : idx === 1 || c.lane === 1 ? C.feat : C.main;
          const dash = isArchived ? 'stroke-dasharray="4 4" opacity="0.4"' : "";
          if (from.y === to.y) {
            edgesSvg += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round" ${dash}/>`;
          } else {
            const mx = (from.x + to.x) / 2;
            edgesSvg += `<path d="M ${from.x} ${from.y} C ${mx} ${from.y}, ${mx} ${to.y}, ${to.x} ${to.y}" fill="none" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round" ${dash}/>`;
          }
        });
      });

      let nodesSvg = "";
      state.commits.forEach((c) => {
        const p = pos[c.id];
        const isArchived = Boolean(c.archived);
        const color = isArchived ? C.muted : c.lane === 1 ? C.feat : C.main;
        const opacity = isArchived ? "0.42" : "1";
        nodesSvg += `
          <g opacity="${opacity}">
            <circle cx="${p.x}" cy="${p.y}" r="16" fill="${C.surface}" stroke="${color}" stroke-width="3.5"/>
            <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="${C.ink}">${c.label}</text>
          </g>`;
      });

      // Branch & HEAD labels
      let labelsSvg = "";
      const mainPos = pos[state.branches.main];
      const featPos = state.branches.feat ? pos[state.branches.feat] : null;
      const sameSpot = featPos && state.branches.main === state.branches.feat;

      if (mainPos) {
        const isHead = state.head === "main";
        const yOff = mainPos.y + 38;
        labelsSvg += renderPointerBadge(mainPos.x, yOff, isHead ? "HEAD→main" : "main", C.main, isHead);
      }
      if (featPos) {
        const isHead = state.head === "feat";
        const yOff = sameSpot ? featPos.y - 40 : featPos.y - 36;
        labelsSvg += renderPointerBadge(featPos.x, yOff, isHead ? "HEAD→feat" : "feat", C.feat, isHead);
      }

      stageEl.innerHTML = `
        <svg viewBox="0 0 ${width} 205" role="img" aria-label="インタラクティブ Git コミットグラフ">
          <text x="14" y="64" font-family="JetBrains Mono, monospace" font-size="10" fill="${C.feat}" font-weight="600" opacity="0.7">feat</text>
          <text x="14" y="136" font-family="JetBrains Mono, monospace" font-size="10" fill="${C.main}" font-weight="600" opacity="0.7">main</text>
          ${edgesSvg}
          ${nodesSvg}
          ${labelsSvg}
        </svg>`;
    }

    function renderPointerBadge(x, y, text, color, isActive) {
      const w = Math.max(54, text.length * 7.6 + 16);
      const fill = isActive ? color : C.surface;
      const txtFill = isActive ? "#ffffff" : color;
      return `
        <g>
          <rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="22" rx="6" fill="${fill}" stroke="${color}" stroke-width="1.8"/>
          <text x="${x}" y="${y + 3}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="${txtFill}">${text}</text>
        </g>`;
    }

    btnCommit && btnCommit.addEventListener("click", doCommit);
    btnBranch && btnBranch.addEventListener("click", doBranch);
    btnSwitch && btnSwitch.addEventListener("click", doSwitch);
    btnMerge && btnMerge.addEventListener("click", doMerge);
    btnRebase && btnRebase.addEventListener("click", doRebase);
    btnReset && btnReset.addEventListener("click", resetState);

    resetState();
  }

  /* ========================================================================
     2. CHAPTER 01: 4-ZONE DATA FLOW SIMULATOR
     ======================================================================== */
  function createFourZoneSimulator() {
    const colWorking = document.getElementById("zone-working-items");
    const colStaging = document.getElementById("zone-staging-items");
    const colLocal = document.getElementById("zone-local-items");
    const colRemote = document.getElementById("zone-remote-items");
    const stashInfo = document.getElementById("zone-stash-info");
    const narCmd = document.getElementById("zone-nar-cmd");
    const narDesc = document.getElementById("zone-nar-desc");
    const flowSvg = document.getElementById("zone-flow-diagram");

    if (!colWorking) return;

    const sampleFiles = ["app.js", "styles.css", "auth.js", "README.md"];
    let z;

    function reset() {
      z = {
        fileIdx: 0,
        commitNum: 2,
        remoteExtraNum: 0,
        working: [],
        staging: [],
        local: ["c2: UIレイアウト構築", "c1: 初期コミット"],
        remote: ["c2: UIレイアウト構築", "c1: 初期コミット"],
        originTrack: "c2",
        stash: [],
        activeFlow: "idle",
        pulsedZones: [],
        cmd: "$ git status  # nothing to commit, working tree clean",
        desc: "すべての領域が c2 で同期されたクリーンな状態です。「1. ファイルを編集」から順に押して、データが4領域を移動する流れを確認しましょう。"
      };
      render();
    }

    function act(type) {
      z.pulsedZones = [];
      if (type === "edit") {
        const name = sampleFiles[z.fileIdx % sampleFiles.length];
        z.fileIdx++;
        if (!z.working.includes(name)) z.working.push(name);
        z.activeFlow = "edit";
        z.pulsedZones = ["working"];
        z.cmd = `$ # エディタで ${name} を編集・保存`;
        z.desc = `${name} が Working Tree で「Modified（変更あり）」になりました。まだ Git の履歴には一切記録されていません。`;
      } else if (type === "add") {
        if (!z.working.length) {
          z.cmd = "$ git add .  # 変更されたファイルがありません";
          z.desc = "まず「ファイルを編集」を押して Working Tree に変更を作ってみましょう。";
        } else {
          const moved = z.working.splice(0);
          moved.forEach((f) => {
            if (!z.staging.includes(f)) z.staging.push(f);
          });
          z.activeFlow = "add";
          z.pulsedZones = ["working", "staging"];
          z.cmd = `$ git add ${moved.join(" ")}`;
          z.desc = `変更ファイル（${moved.join(", ")}）が Staging Area（Index）へ移動しました。次のコミットに含める変更の「出荷準備」が完了した状態です。`;
        }
      } else if (type === "commit") {
        if (!z.staging.length) {
          z.cmd = "$ git commit  # ステージされた変更がありません";
          z.desc = "git commit は Staging Area の中身だけを記録します。先に git add でステージへ載せましょう。";
        } else {
          z.commitNum++;
          const files = z.staging.splice(0);
          const id = `c${z.commitNum}`;
          z.local.unshift(`${id}: ${files[0]} を更新`);
          z.activeFlow = "commit";
          z.pulsedZones = ["staging", "local"];
          z.cmd = `$ git commit -m "feat: ${files[0]} を更新"  # [${id}]`;
          z.desc = `Staging の内容が不変スナップショット ${id} として Local Repository (.git) に刻まれました。まだあなたのPC内だけで、GitHub には届いていません。`;
        }
      } else if (type === "push") {
        const diff = z.local.filter((c) => !z.remote.includes(c));
        const remoteAhead = z.remote.filter((c) => !z.local.includes(c));
        if (remoteAhead.length > 0) {
          z.activeFlow = "reject";
          z.pulsedZones = ["local", "remote"];
          z.cmd = "$ git push origin main  # ! [rejected] non-fast-forward";
          z.desc = "リモート側にあなたのローカルにない新コミットがあるため拒否されました！先に git fetch または git pull でリモートの更新を取り込みましょう。";
        } else if (!diff.length) {
          z.cmd = "$ git push origin main  # Everything up-to-date";
          z.desc = "ローカルとリモートはすでに最新で一致しています。";
        } else {
          z.remote = [...z.local];
          z.originTrack = z.local[0].split(":")[0];
          z.activeFlow = "push";
          z.pulsedZones = ["local", "remote"];
          z.cmd = "$ git push origin main";
          z.desc = `ローカルの未送信コミット（${diff.length}件）が Remote Repository（GitHub）へ送信され、チーム全員と共有されました！`;
        }
      } else if (type === "team-push") {
        z.remoteExtraNum++;
        const id = `r${z.remoteExtraNum}`;
        z.remote.unshift(`${id}: 同僚のPRをマージ`);
        z.activeFlow = "team";
        z.pulsedZones = ["remote"];
        z.cmd = `$ # チームメンバーが GitHub へ ${id} をマージ`;
        z.desc = `Remote Repository が ${id} へ進みました。あなたのローカルはまだ知りません。「git fetch」と「git pull」の違いをここで試してみましょう！`;
      } else if (type === "fetch") {
        const remoteHead = z.remote[0].split(":")[0];
        z.originTrack = remoteHead;
        z.activeFlow = "fetch";
        z.pulsedZones = ["remote", "local"];
        z.cmd = "$ git fetch origin";
        z.desc = `リモート追跡ポインタ origin/main だけが ${remoteHead} へ更新されました。あなたのローカルブランチや編集中の Working Tree は一切変更されない安全な確認操作です。`;
      } else if (type === "pull") {
        const remoteOnly = z.remote.filter((c) => !z.local.includes(c));
        if (!remoteOnly.length) {
          z.cmd = "$ git pull origin main  # Already up to date.";
          z.desc = "リモート側に新しいコミットはありません。";
        } else {
          z.local = [...remoteOnly, ...z.local];
          z.originTrack = z.remote[0].split(":")[0];
          z.activeFlow = "pull";
          z.pulsedZones = ["remote", "local", "working"];
          z.cmd = "$ git pull origin main  # (fetch + merge)";
          z.desc = `リモートの更新（${remoteOnly.length}件）を取得（fetch）し、ローカル履歴と Working Tree へ一気に統合（merge）しました。`;
        }
      } else if (type === "unstage") {
        if (!z.staging.length) {
          z.cmd = "$ git restore --staged .  # ステージは空です";
          z.desc = "ステージに載っているファイルがありません。";
        } else {
          const moved = z.staging.splice(0);
          moved.forEach((f) => {
            if (!z.working.includes(f)) z.working.push(f);
          });
          z.activeFlow = "unstage";
          z.pulsedZones = ["staging", "working"];
          z.cmd = `$ git restore --staged ${moved.join(" ")}`;
          z.desc = `ステージ登録だけを取り消しました。編集したコード（${moved.join(", ")}）は消えずに Working Tree に残っています。`;
        }
      } else if (type === "stash") {
        if (!z.working.length && !z.staging.length) {
          z.cmd = "$ git stash  # No local changes to save";
          z.desc = "退避する変更がありません。先にファイルを編集してみてください。";
        } else {
          const bundle = [...new Set([...z.working, ...z.staging])];
          z.stash.unshift(`stash@{0}: WIP (${bundle.join(", ")})`);
          z.working = [];
          z.staging = [];
          z.activeFlow = "stash";
          z.pulsedZones = ["working"];
          z.cmd = '$ git stash push -u -m "WIP"';
          z.desc = `作業中のファイル（${bundle.join(", ")}）を退避スタックへ一時保管し、Working Tree をクリーンな状態に戻しました。`;
        }
      } else if (type === "stash-pop") {
        if (!z.stash.length) {
          z.cmd = "$ git stash pop  # 退避スタックは空です";
          z.desc = "git stash で退避された変更はありません。";
        } else {
          const top = z.stash.shift();
          const match = top.match(/\((.+)\)/);
          if (match) {
            match[1].split(", ").forEach((f) => {
              if (!z.working.includes(f)) z.working.push(f);
            });
          }
          z.activeFlow = "stash-pop";
          z.pulsedZones = ["working"];
          z.cmd = "$ git stash pop";
          z.desc = "退避スタックの最上部を Working Tree に復元し、スタックから削除しました。作業をそのまま再開できます。";
        }
      } else if (type === "reset") {
        reset();
        return;
      }

      render();
    }

    function render() {
      colWorking.innerHTML = z.working.length
        ? z.working.map((f) => `<div class="zone-chip"><span>${f}</span><span class="zone-chip-badge badge-mod">Modified</span></div>`).join("")
        : `<div class="zone-empty">変更なし（Clean）</div>`;

      colStaging.innerHTML = z.staging.length
        ? z.staging.map((f) => `<div class="zone-chip"><span>${f}</span><span class="zone-chip-badge badge-staged">Staged</span></div>`).join("")
        : `<div class="zone-empty">ステージは空です</div>`;

      colLocal.innerHTML = z.local
        .slice(0, 4)
        .map((c, i) => {
          const [id, msg] = c.split(": ");
          const tag = i === 0 ? `<span class="zone-chip-badge badge-commit">HEAD</span>` : `<span class="zone-chip-badge badge-clean">${id}</span>`;
          return `<div class="zone-chip"><span>${id}: ${msg}</span>${tag}</div>`;
        })
        .join("") + `<div style="font-size:0.72rem; color:var(--ink-muted); margin-top:4px; font-family:var(--font-mono);">追跡 origin/main → ${z.originTrack}</div>`;

      colRemote.innerHTML = z.remote
        .slice(0, 4)
        .map((c, i) => {
          const [id, msg] = c.split(": ");
          const tag = i === 0 ? `<span class="zone-chip-badge badge-remote">origin</span>` : `<span class="zone-chip-badge badge-clean">${id}</span>`;
          return `<div class="zone-chip"><span>${id}: ${msg}</span>${tag}</div>`;
        })
        .join("");

      if (stashInfo) {
        stashInfo.innerHTML = z.stash.length
          ? `<strong>Stash スタック (${z.stash.length}件):</strong> <span class="mono">${z.stash[0]}</span>`
          : `<strong>Stash スタック:</strong> <span style="color:var(--ink-muted);">空（退避中の変更はありません）</span>`;
      }

      if (narCmd) narCmd.textContent = z.cmd;
      if (narDesc) narDesc.textContent = z.desc;

      // Pulse columns
      ["working", "staging", "local", "remote"].forEach((name) => {
        const el = document.getElementById(`zone-col-${name}`);
        if (!el) return;
        el.classList.remove("is-pulse");
        if (z.pulsedZones.includes(name)) {
          void el.offsetWidth;
          el.classList.add("is-pulse");
        }
      });

      renderFlowSvg();
    }

    function renderFlowSvg() {
      if (!flowSvg) return;
      const f = z.activeFlow;
      const hi = (key, color) => (f === key ? color : "#4b5563");
      const sw = (key) => (f === key ? "3" : "1.6");
      flowSvg.innerHTML = `
        <svg class="zone-flow-svg" viewBox="0 0 420 74" aria-hidden="true">
          <defs>
            <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="context-stroke"/>
            </marker>
          </defs>
          <rect x="6" y="18" width="84" height="32" rx="6" fill="#212834" stroke="${f === "edit" || f === "stash" ? "#f59e0b" : "#3b4556"}"/>
          <text x="48" y="38" text-anchor="middle" fill="#edf1f7" font-size="10" font-family="JetBrains Mono">Working</text>

          <rect x="114" y="18" width="84" height="32" rx="6" fill="#212834" stroke="${f === "add" ? "#2dd4bf" : "#3b4556"}"/>
          <text x="156" y="38" text-anchor="middle" fill="#edf1f7" font-size="10" font-family="JetBrains Mono">Staging</text>

          <rect x="222" y="18" width="84" height="32" rx="6" fill="#212834" stroke="${f === "commit" ? "#eb6742" : "#3b4556"}"/>
          <text x="264" y="38" text-anchor="middle" fill="#edf1f7" font-size="10" font-family="JetBrains Mono">Local</text>

          <rect x="330" y="18" width="84" height="32" rx="6" fill="#212834" stroke="${f === "push" || f === "team" ? "#60a5fa" : "#3b4556"}"/>
          <text x="372" y="38" text-anchor="middle" fill="#edf1f7" font-size="10" font-family="JetBrains Mono">Remote</text>

          <!-- Forward arrows -->
          <line x1="90" y1="28" x2="112" y2="28" stroke="${hi("add", "#2dd4bf")}" stroke-width="${sw("add")}" marker-end="url(#arr-g)"/>
          <text x="101" y="13" text-anchor="middle" fill="${hi("add", "#2dd4bf")}" font-size="8.5" font-family="JetBrains Mono">add</text>

          <line x1="198" y1="28" x2="220" y2="28" stroke="${hi("commit", "#eb6742")}" stroke-width="${sw("commit")}" marker-end="url(#arr-g)"/>
          <text x="209" y="13" text-anchor="middle" fill="${hi("commit", "#eb6742")}" font-size="8.5" font-family="JetBrains Mono">commit</text>

          <line x1="306" y1="28" x2="328" y2="28" stroke="${hi("push", "#60a5fa")}" stroke-width="${sw("push")}" marker-end="url(#arr-g)"/>
          <text x="317" y="13" text-anchor="middle" fill="${hi("push", "#60a5fa")}" font-size="8.5" font-family="JetBrains Mono">push</text>

          <!-- Return arrows -->
          <line x1="112" y1="44" x2="90" y2="44" stroke="${hi("unstage", "#f59e0b")}" stroke-width="${sw("unstage")}" marker-end="url(#arr-g)"/>
          <line x1="328" y1="44" x2="306" y2="44" stroke="${hi("fetch", "#60a5fa")}" stroke-width="${sw("fetch")}" marker-end="url(#arr-g)"/>
          <path d="M 372 50 Q 210 72 48 52" fill="none" stroke="${hi("pull", "#4ade80")}" stroke-width="${sw("pull")}" stroke-dasharray="3 3" marker-end="url(#arr-g)"/>
          <text x="210" y="71" text-anchor="middle" fill="${hi("pull", "#4ade80")}" font-size="8.5" font-family="JetBrains Mono">pull (fetch + merge)</text>
        </svg>`;
    }

    document.querySelectorAll("[data-zone-act]").forEach((btn) => {
      btn.addEventListener("click", () => act(btn.getAttribute("data-zone-act")));
    });

    reset();
  }

  /* ========================================================================
     3. PER-COMMAND MINI SVG DIAGRAM GENERATOR (30 types)
     ======================================================================== */
  function renderCommandDiagram(type) {
    const box = (x, y, w, h, label, color, filled) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${filled ? color : C.surface}" stroke="${color}" stroke-width="1.6"/>
      <text x="${x + w / 2}" y="${y + h / 2 + 3.5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="${filled ? "#fff" : C.ink}">${label}</text>`;

    const node = (cx, cy, lbl, color, dashed) => `
      <circle cx="${cx}" cy="${cy}" r="11" fill="${C.surface}" stroke="${color}" stroke-width="2.4" ${dashed ? 'stroke-dasharray="3 2" opacity="0.55"' : ""}/>
      <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="${C.ink}">${lbl}</text>`;

    const arrow = (x1, y1, x2, y2, color) => `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="${x2},${y2} ${x2 - 6 * Math.sign(x2 - x1 || 1)},${y2 - 3.5} ${x2 - 6 * Math.sign(x2 - x1 || 1)},${y2 + 3.5}" fill="${color}"/>`;

    let body = "";

    switch (type) {
      case "init":
        body = `${box(20, 22, 80, 32, "Project/", C.muted, false)}
                ${arrow(106, 38, 138, 38, C.main)}
                ${box(144, 16, 114, 44, "Project/ + .git", C.main, false)}`;
        break;
      case "clone":
        body = `${box(18, 22, 86, 32, "GitHub", C.head, true)}
                ${arrow(110, 38, 152, 38, C.head)}
                ${box(158, 22, 102, 32, "Local + Work", C.feat, false)}`;
        break;
      case "status":
        body = `${box(16, 22, 72, 32, "Working", C.warn, false)}
                ${box(104, 22, 72, 32, "Staging", C.feat, false)}
                ${box(192, 22, 72, 32, "HEAD", C.main, false)}
                <text x="140" y="70" text-anchor="middle" font-size="9" fill="${C.muted}" font-family="Noto Sans JP">3領域の差分状態を読み取り検査</text>`;
        break;
      case "add":
        body = `${box(24, 22, 92, 32, "Working", C.warn, false)}
                ${arrow(122, 38, 160, 38, C.feat)}
                ${box(166, 22, 92, 32, "Staging", C.feat, true)}`;
        break;
      case "commit":
        body = `${box(14, 22, 78, 32, "Staging", C.feat, false)}
                ${arrow(98, 38, 130, 38, C.main)}
                <line x1="150" y1="38" x2="218" y2="38" stroke="${C.main}" stroke-width="2.5"/>
                ${node(150, 38, "c1", C.main)}
                ${node(218, 38, "c2", C.main)}
                <text x="218" y="64" text-anchor="middle" font-size="8.5" font-family="JetBrains Mono" font-weight="700" fill="${C.head}">HEAD</text>`;
        break;
      case "amend":
        body = `<line x1="42" y1="42" x2="115" y2="42" stroke="${C.main}" stroke-width="2.5"/>
                <path d="M 115 42 C 145 42, 145 20, 184 20" fill="none" stroke="${C.muted}" stroke-width="2" stroke-dasharray="3 3"/>
                <path d="M 115 42 C 145 42, 145 58, 184 58" fill="none" stroke="${C.main}" stroke-width="2.6"/>
                ${node(42, 42, "c1", C.main)}
                ${node(115, 42, "c2", C.main)}
                ${node(184, 20, "c3", C.muted, true)}
                ${node(184, 58, "c3'", C.main)}
                <text x="234" y="61" font-size="9" font-family="JetBrains Mono" font-weight="700" fill="${C.main}">置換</text>`;
        break;
      case "diff":
        body = `${box(20, 14, 240, 52, "", C.border, false)}
                <text x="32" y="34" font-family="JetBrains Mono" font-size="10" fill="${C.danger}">- const limit = 10;</text>
                <text x="32" y="52" font-family="JetBrains Mono" font-size="10" fill="${C.ok}">+ const limit = 25;</text>`;
        break;
      case "branch":
        body = `<line x1="46" y1="42" x2="140" y2="42" stroke="${C.main}" stroke-width="2.5"/>
                ${node(46, 42, "c1", C.main)}
                ${node(140, 42, "c2", C.main)}
                ${box(176, 14, 72, 22, "main", C.main, true)}
                ${box(176, 44, 72, 22, "feat", C.feat, false)}`;
        break;
      case "switch":
        body = `${box(24, 14, 86, 22, "main", C.main, false)}
                ${box(24, 46, 86, 22, "feat", C.feat, true)}
                ${box(172, 29, 76, 24, "HEAD", C.head, true)}
                <path d="M 172 41 Q 140 58 114 57" fill="none" stroke="${C.head}" stroke-width="2.2"/>`;
        break;
      case "switch-c":
        body = `<line x1="42" y1="52" x2="112" y2="52" stroke="${C.main}" stroke-width="2.5"/>
                <path d="M 112 52 C 145 52, 145 24, 186 24" fill="none" stroke="${C.feat}" stroke-width="2.5"/>
                ${node(42, 52, "c1", C.main)}
                ${node(112, 52, "c2", C.main)}
                ${node(186, 24, "c3", C.feat)}
                ${box(212, 13, 52, 22, "feat", C.feat, true)}`;
        break;
      case "merge":
        body = `<line x1="34" y1="52" x2="236" y2="52" stroke="${C.main}" stroke-width="2.5"/>
                <path d="M 94 52 C 115 52, 118 22, 148 22 L 178 22 C 204 22, 210 52, 236 52" fill="none" stroke="${C.feat}" stroke-width="2.5"/>
                ${node(34, 52, "c1", C.main)}
                ${node(94, 52, "c2", C.main)}
                ${node(162, 52, "c3", C.main)}
                ${node(162, 22, "f1", C.feat)}
                ${node(236, 52, "M", C.main)}`;
        break;
      case "squash":
        body = `<line x1="30" y1="54" x2="244" y2="54" stroke="${C.main}" stroke-width="2.5"/>
                <path d="M 76 54 C 95 54, 98 22, 122 22 L 176 22" fill="none" stroke="${C.feat}" stroke-width="2" stroke-dasharray="3 3"/>
                <path d="M 176 22 C 204 22, 212 54, 244 54" fill="none" stroke="${C.feat}" stroke-width="2.2"/>
                ${node(30, 54, "c1", C.main)}
                ${node(76, 54, "c2", C.main)}
                ${node(126, 22, "f1", C.feat, true)}
                ${node(174, 22, "f2", C.feat, true)}
                ${node(244, 54, "S", C.feat)}`;
        break;
      case "rebase":
        body = `<line x1="28" y1="54" x2="152" y2="54" stroke="${C.main}" stroke-width="2.5"/>
                <line x1="152" y1="54" x2="248" y2="54" stroke="${C.feat}" stroke-width="2.5"/>
                <path d="M 86 54 C 102 54, 108 22, 134 22" fill="none" stroke="${C.muted}" stroke-width="2" stroke-dasharray="3 3"/>
                ${node(28, 54, "c1", C.main)}
                ${node(86, 54, "c2", C.main)}
                ${node(152, 54, "c3", C.main)}
                ${node(134, 22, "f1", C.muted, true)}
                ${node(202, 54, "f1'", C.feat)}
                ${node(248, 54, "f2'", C.feat)}`;
        break;
      case "rebase-i":
        body = `${node(34, 38, "wip", C.muted, true)}
                ${node(82, 38, "fix", C.muted, true)}
                ${node(130, 38, "wip", C.muted, true)}
                ${arrow(150, 38, 190, 38, C.feat)}
                ${node(224, 38, "1PR", C.feat)}`;
        break;
      case "cherry-pick":
        body = `<line x1="36" y1="56" x2="226" y2="56" stroke="${C.main}" stroke-width="2.5"/>
                <line x1="78" y1="22" x2="182" y2="22" stroke="${C.feat}" stroke-width="2.5"/>
                <path d="M 134 22 Q 186 24 226 44" fill="none" stroke="${C.warn}" stroke-width="2.2" stroke-dasharray="3 2"/>
                ${node(36, 56, "c1", C.main)}
                ${node(118, 56, "c2", C.main)}
                ${node(134, 22, "f2", C.warn)}
                ${node(226, 56, "f2'", C.warn)}`;
        break;
      case "remote":
        body = `${box(18, 22, 74, 32, "Local", C.main, false)}
                ${arrow(98, 30, 178, 30, C.head)}
                ${box(184, 10, 82, 24, "origin", C.head, true)}
                ${box(184, 42, 82, 24, "upstream", C.feat, false)}`;
        break;
      case "fetch":
        body = `${box(16, 22, 78, 32, "Remote", C.head, true)}
                ${arrow(98, 38, 134, 38, C.head)}
                ${box(138, 12, 124, 24, "origin/main 更新", C.head, false)}
                ${box(138, 44, 124, 22, "Working 不変", C.ok, false)}`;
        break;
      case "pull":
        body = `${box(14, 22, 68, 32, "Remote", C.head, true)}
                ${arrow(86, 38, 114, 38, C.head)}
                ${box(118, 22, 58, 32, "fetch", C.feat, false)}
                ${arrow(180, 38, 204, 38, C.main)}
                ${box(208, 22, 58, 32, "merge", C.main, true)}`;
        break;
      case "push":
        body = `${box(20, 22, 92, 32, "Local Repo", C.main, false)}
                ${arrow(118, 38, 162, 38, C.head)}
                ${box(168, 22, 92, 32, "GitHub", C.head, true)}`;
        break;
      case "force-lease":
        body = `${box(16, 22, 78, 32, "Rebased", C.warn, false)}
                ${arrow(98, 38, 132, 38, C.warn)}
                ${box(136, 22, 54, 32, "検証", C.ok, true)}
                ${arrow(194, 38, 214, 38, C.head)}
                ${box(218, 22, 50, 32, "PR", C.head, true)}`;
        break;
      case "restore":
        body = `${box(24, 22, 88, 32, "Staging", C.feat, false)}
                ${arrow(118, 38, 158, 38, C.danger)}
                ${box(164, 22, 94, 32, "Working上書", C.danger, false)}`;
        break;
      case "restore-staged":
        body = `${box(24, 22, 92, 32, "Working保持", C.ok, false)}
                ${arrow(160, 38, 122, 38, C.feat)}
                ${box(166, 22, 92, 32, "Staging解除", C.feat, false)}`;
        break;
      case "reset-soft":
        body = `<line x1="42" y1="30" x2="112" y2="30" stroke="${C.main}" stroke-width="2.4"/>
                ${node(42, 30, "c1", C.main)}
                ${node(112, 30, "c2", C.muted, true)}
                <path d="M 102 16 Q 77 4 52 16" fill="none" stroke="${C.head}" stroke-width="2"/>
                ${box(148, 12, 118, 22, "Staging: 保持", C.ok, false)}
                ${box(148, 42, 118, 22, "Working: 保持", C.ok, false)}`;
        break;
      case "reset-mixed":
        body = `<line x1="42" y1="30" x2="112" y2="30" stroke="${C.main}" stroke-width="2.4"/>
                ${node(42, 30, "c1", C.main)}
                ${node(112, 30, "c2", C.muted, true)}
                ${box(148, 12, 118, 22, "Staging: 解除", C.warn, false)}
                ${box(148, 42, 118, 22, "Working: 保持", C.ok, false)}`;
        break;
      case "reset-hard":
        body = `<line x1="42" y1="30" x2="112" y2="30" stroke="${C.main}" stroke-width="2.4"/>
                ${node(42, 30, "c1", C.main)}
                ${node(112, 30, "c2", C.danger, true)}
                ${box(148, 12, 118, 22, "Staging: 消去", C.danger, true)}
                ${box(148, 42, 118, 22, "Working: 消去", C.danger, true)}`;
        break;
      case "revert":
        body = `<line x1="36" y1="42" x2="238" y2="42" stroke="${C.main}" stroke-width="2.5"/>
                <path d="M 106 28 Q 172 6 238 28" fill="none" stroke="${C.ok}" stroke-width="2" stroke-dasharray="3 2"/>
                ${node(36, 42, "c1", C.main)}
                ${node(106, 42, "bad", C.danger)}
                ${node(172, 42, "c3", C.main)}
                ${node(238, 42, "!bad", C.ok)}`;
        break;
      case "reflog":
        body = `${node(44, 46, "c1", C.main)}
                ${node(108, 46, "c2", C.muted, true)}
                <path d="M 108 32 Q 168 6 218 32" fill="none" stroke="${C.ok}" stroke-width="2.3"/>
                ${box(176, 32, 88, 26, "HEAD@{1}救出", C.ok, true)}`;
        break;
      case "log":
        body = `<line x1="42" y1="54" x2="232" y2="54" stroke="${C.main}" stroke-width="2.5"/>
                <path d="M 96 54 C 118 54, 120 22, 154 22 C 186 22, 190 54, 232 54" fill="none" stroke="${C.feat}" stroke-width="2.5"/>
                ${node(42, 54, "a1", C.main)}
                ${node(96, 54, "b2", C.main)}
                ${node(154, 22, "f3", C.feat)}
                ${node(232, 54, "d4", C.main)}`;
        break;
      case "blame":
        body = `${box(16, 12, 248, 56, "", C.border, false)}
                <text x="26" y="30" font-family="JetBrains Mono" font-size="9" fill="${C.head}">8a2f (Kenji)  if (user.active)</text>
                <text x="26" y="46" font-family="JetBrains Mono" font-size="9" fill="${C.feat}">3c91 (Mina)     return grant();</text>
                <text x="26" y="61" font-family="JetBrains Mono" font-size="9" fill="${C.muted}">1d04 (Kenji)  }</text>`;
        break;
      case "bisect":
        body = `<line x1="30" y1="44" x2="246" y2="44" stroke="${C.border}" stroke-width="2.5"/>
                ${node(30, 44, "OK", C.ok)}
                ${node(84, 44, "?", C.muted)}
                ${node(138, 44, "MID", C.warn)}
                ${node(192, 44, "?", C.muted)}
                ${node(246, 44, "NG", C.danger)}
                <text x="138" y="20" text-anchor="middle" font-size="9" font-family="JetBrains Mono" font-weight="700" fill="${C.warn}">半分ずつ探索</text>`;
        break;
      case "stash":
        body = `${box(20, 22, 88, 32, "WIP編集", C.warn, false)}
                ${arrow(114, 30, 162, 30, C.warn)}
                ${arrow(162, 46, 114, 46, C.feat)}
                ${box(168, 22, 92, 32, "Stash退避", C.warn, true)}`;
        break;
      case "tag":
        body = `<line x1="40" y1="48" x2="210" y2="48" stroke="${C.main}" stroke-width="2.5"/>
                ${node(40, 48, "c1", C.main)}
                ${node(125, 48, "c2", C.main)}
                ${node(210, 48, "c3", C.main)}
                ${box(176, 10, 68, 22, "v1.0.0", C.warn, true)}`;
        break;
      default:
        body = `${node(140, 38, "git", C.main)}`;
    }

    return `<svg viewBox="0 0 280 78" aria-hidden="true">${body}</svg>`;
  }

  /* ========================================================================
     4. CHAPTER 03: COMPARISON LABS (A: Merge/Rebase/Squash, B: Reset/Revert, C: Conflict)
     ======================================================================== */
  function initComparisonLabs() {
    // Lab tabs
    const tabBtns = document.querySelectorAll("[data-lab-tab]");
    const panels = document.querySelectorAll("[data-lab-panel]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-lab-tab");
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        panels.forEach((p) => {
          p.hidden = p.getAttribute("data-lab-panel") !== target;
        });
      });
    });

    // --- Lab A: Merge vs Rebase vs Squash ---
    const labAStage = document.getElementById("lab-a-svg");
    const labADesc = document.getElementById("lab-a-desc");
    const labACmd = document.getElementById("lab-a-cmd");

    const labAModes = {
      before: {
        cmd: "# 初期状態: main が c3 へ進み、feat が f1 → f2 へ分岐している",
        desc: "分岐元 c2 のあとに main と feat の両方が進んだ典型的なチーム開発の状態です。ここから3つの統合方式を切り替えてグラフ形状とハッシュの違いを見比べましょう。",
        svg: () => `
          <svg viewBox="0 0 560 185" role="img" aria-label="分岐状態">
            <line x1="56" y1="126" x2="276" y2="126" stroke="${C.main}" stroke-width="4"/>
            <path d="M 166 126 C 206 126, 208 58, 256 58 L 366 58" fill="none" stroke="${C.feat}" stroke-width="4"/>
            ${labNode(56, 126, "c1", C.main)}
            ${labNode(166, 126, "c2", C.main)}
            ${labNode(276, 126, "c3", C.main)}
            ${labNode(256, 58, "f1", C.feat)}
            ${labNode(366, 58, "f2", C.feat)}
            ${labBadge(276, 162, "main", C.main)}
            ${labBadge(366, 22, "feat", C.feat)}
          </svg>`
      },
      merge: {
        cmd: "git switch main && git merge feat",
        desc: "【3-way Merge】c3 と f2 の2つを親に持つマージコミット M を新しく作ります。既存のコミットハッシュを一切書き換えないため最も安全で、分岐して作業した歴史がそのまま残ります。",
        svg: () => `
          <svg viewBox="0 0 560 185" role="img" aria-label="Merge 実行後のグラフ">
            <line x1="56" y1="126" x2="464" y2="126" stroke="${C.main}" stroke-width="4"/>
            <path d="M 166 126 C 206 126, 208 58, 256 58 L 366 58 C 414 58, 420 126, 464 126" fill="none" stroke="${C.feat}" stroke-width="4"/>
            ${labNode(56, 126, "c1", C.main)}
            ${labNode(166, 126, "c2", C.main)}
            ${labNode(276, 126, "c3", C.main)}
            ${labNode(256, 58, "f1", C.feat)}
            ${labNode(366, 58, "f2", C.feat)}
            ${labNode(464, 126, "M", C.main)}
            ${labBadge(464, 162, "HEAD→main", C.main)}
            ${labBadge(366, 22, "feat", C.feat)}
          </svg>`
      },
      rebase: {
        cmd: "git switch feat && git rebase main",
        desc: "【Rebase】f1 と f2 の変更パッチを取り出し、最新 main (c3) の先頭へ新しいコミット f1' → f2' として付け直します。履歴が一直線で読みやすい反面、ハッシュが変わるため共有ブランチでは禁止です。",
        svg: () => `
          <svg viewBox="0 0 560 185" role="img" aria-label="Rebase 実行後のグラフ">
            <line x1="56" y1="126" x2="276" y2="126" stroke="${C.main}" stroke-width="4"/>
            <line x1="276" y1="126" x2="486" y2="126" stroke="${C.feat}" stroke-width="4"/>
            <path d="M 166 126 C 206 126, 208 54, 256 54 L 350 54" fill="none" stroke="${C.muted}" stroke-width="2.5" stroke-dasharray="5 5" opacity="0.5"/>
            ${labNode(56, 126, "c1", C.main)}
            ${labNode(166, 126, "c2", C.main)}
            ${labNode(276, 126, "c3", C.main)}
            ${labNode(256, 54, "f1", C.muted, true)}
            ${labNode(350, 54, "f2", C.muted, true)}
            ${labNode(382, 126, "f1'", C.feat)}
            ${labNode(486, 126, "f2'", C.feat)}
            ${labBadge(276, 162, "main", C.main)}
            ${labBadge(486, 162, "HEAD→feat", C.feat)}
          </svg>`
      },
      squash: {
        cmd: "git switch main && git merge --squash feat && git commit",
        desc: "【Squash Merge】feat の f1・f2 の最終差分をすべて1つの新コミット S に圧縮して main へ積みます。GitHub PR の「Squash and merge」と同じで、main が「1 PR = 1 コミット」の美しい直線履歴になります。",
        svg: () => `
          <svg viewBox="0 0 560 185" role="img" aria-label="Squash Merge 実行後のグラフ">
            <line x1="56" y1="126" x2="430" y2="126" stroke="${C.main}" stroke-width="4"/>
            <path d="M 166 126 C 206 126, 208 54, 256 54 L 350 54" fill="none" stroke="${C.feat}" stroke-width="2.5" stroke-dasharray="5 5" opacity="0.55"/>
            <path d="M 350 54 C 392 54, 398 112, 430 112" fill="none" stroke="${C.feat}" stroke-width="2.5" stroke-dasharray="3 3"/>
            ${labNode(56, 126, "c1", C.main)}
            ${labNode(166, 126, "c2", C.main)}
            ${labNode(276, 126, "c3", C.main)}
            ${labNode(256, 54, "f1", C.feat, true)}
            ${labNode(350, 54, "f2", C.feat, true)}
            ${labNode(430, 126, "S", C.feat)}
            ${labBadge(430, 162, "HEAD→main (1PR=1コミット)", C.main)}
          </svg>`
      }
    };

    function renderLabA(mode) {
      const m = labAModes[mode];
      if (!m || !labAStage) return;
      labAStage.innerHTML = m.svg();
      if (labACmd) labACmd.textContent = "$ " + m.cmd;
      if (labADesc) labADesc.textContent = m.desc;
      document.querySelectorAll("[data-laba-mode]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-laba-mode") === mode);
      });
    }

    document.querySelectorAll("[data-laba-mode]").forEach((btn) => {
      btn.addEventListener("click", () => renderLabA(btn.getAttribute("data-laba-mode")));
    });
    renderLabA("before");

    // --- Lab B: Reset (--soft/--mixed/--hard) vs Revert ---
    const labBStage = document.getElementById("lab-b-svg");
    const labBCmd = document.getElementById("lab-b-cmd");
    const labBDesc = document.getElementById("lab-b-desc");

    const labBModes = {
      soft: {
        cmd: "git reset --soft HEAD~1",
        head: "c2 へ後退",
        staging: "c3 の変更を保持（Staged）",
        working: "c3 の変更を保持",
        pushSafe: "× push前のローカル専用",
        desc: "HEAD ポインタだけを1つ戻します。コードもステージ状態も完全に残るため、「コミットをまとめ直したい」「メッセージや追加ファイルをやり直したい」ときに最適です。",
        colors: [C.head, C.ok, C.ok]
      },
      mixed: {
        cmd: "git reset --mixed HEAD~1  （デフォルト）",
        head: "c2 へ後退",
        staging: "クリア（Unstaged）",
        working: "c3 の変更を保持（Modified）",
        pushSafe: "× push前のローカル専用",
        desc: "HEAD を戻し、ステージングだけ解除します。書いたコードは Working Tree に残るので、「1つのコミットを2つに分割して add し直したい」ときに大活躍します。",
        colors: [C.head, C.warn, C.ok]
      },
      hard: {
        cmd: "git reset --hard HEAD~1",
        head: "c2 へ後退",
        staging: "c2 の状態へ完全上書き",
        working: "c3 の変更・未保存差分を破棄",
        pushSafe: "× 破壊的操作・push前は要注意",
        desc: "3つすべてを c2 の時点へ強制リセットします。未コミットの変更は復元できないため実行前に必ず git status を確認しましょう（コミット済みなら reflog で救出可能）。",
        colors: [C.danger, C.danger, C.danger]
      },
      revert: {
        cmd: "git revert c3",
        head: "新コミット !c3 へ前進！",
        staging: "クリーン",
        working: "c3 の変更だけが打ち消された状態",
        pushSafe: "◎ push済み共有ブランチで安全！",
        desc: "c3 を消さずに「c3 を打ち消す逆パッチの新コミット (!c3)」を先頭に積みます。履歴が壊れないため、チーム全員が使う main や本番リリース後の切り戻しでは必ず revert を使います。",
        colors: [C.ok, C.ok, C.ok]
      }
    };

    function renderLabB(mode) {
      const m = labBModes[mode];
      if (!m || !labBStage) return;
      const isRevert = mode === "revert";
      const graphSvg = isRevert
        ? `<line x1="56" y1="54" x2="430" y2="54" stroke="${C.main}" stroke-width="4"/>
           <path d="M 304 34 Q 367 4 430 34" fill="none" stroke="${C.ok}" stroke-width="2.5" stroke-dasharray="4 3"/>
           ${labNode(56, 54, "c1", C.main)}
           ${labNode(180, 54, "c2", C.main)}
           ${labNode(304, 54, "c3", C.danger)}
           ${labNode(430, 54, "!c3", C.ok)}
           ${labBadge(430, 92, "HEAD→main (前進)", C.ok)}`
        : `<line x1="56" y1="54" x2="180" y2="54" stroke="${C.main}" stroke-width="4"/>
           <line x1="180" y1="54" x2="304" y2="54" stroke="${C.muted}" stroke-width="2.5" stroke-dasharray="5 5"/>
           <path d="M 304 30 Q 242 4 180 30" fill="none" stroke="${m.colors[0]}" stroke-width="2.5"/>
           ${labNode(56, 54, "c1", C.main)}
           ${labNode(180, 54, "c2", C.main)}
           ${labNode(304, 54, "c3", C.muted, true)}
           ${labBadge(180, 92, "HEAD→main (後退)", m.colors[0])}`;

      labBStage.innerHTML = `
        <svg viewBox="0 0 540 198" role="img" aria-label="${m.cmd} の影響図">
          ${graphSvg}
          <rect x="20" y="122" width="156" height="62" rx="10" fill="${C.surface}" stroke="${m.colors[0]}" stroke-width="2"/>
          <text x="98" y="144" text-anchor="middle" font-size="11" font-family="JetBrains Mono" font-weight="700" fill="${C.muted}">1. HEAD / Repo</text>
          <text x="98" y="167" text-anchor="middle" font-size="11.5" font-weight="700" fill="${m.colors[0]}">${m.head}</text>

          <rect x="192" y="122" width="156" height="62" rx="10" fill="${C.surface}" stroke="${m.colors[1]}" stroke-width="2"/>
          <text x="270" y="144" text-anchor="middle" font-size="11" font-family="JetBrains Mono" font-weight="700" fill="${C.muted}">2. Staging Area</text>
          <text x="270" y="167" text-anchor="middle" font-size="10.5" font-weight="700" fill="${m.colors[1]}">${m.staging}</text>

          <rect x="364" y="122" width="156" height="62" rx="10" fill="${C.surface}" stroke="${m.colors[2]}" stroke-width="2"/>
          <text x="442" y="144" text-anchor="middle" font-size="11" font-family="JetBrains Mono" font-weight="700" fill="${C.muted}">3. Working Tree</text>
          <text x="442" y="167" text-anchor="middle" font-size="10.5" font-weight="700" fill="${m.colors[2]}">${m.working}</text>
        </svg>`;

      if (labBCmd) labBCmd.textContent = "$ " + m.cmd + "   |   " + m.pushSafe;
      if (labBDesc) labBDesc.textContent = m.desc;

      document.querySelectorAll("[data-labb-mode]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-labb-mode") === mode);
      });
    }

    document.querySelectorAll("[data-labb-mode]").forEach((btn) => {
      btn.addEventListener("click", () => renderLabB(btn.getAttribute("data-labb-mode")));
    });
    renderLabB("soft");

    // --- Lab C: Interactive Conflict Resolution ---
    const confCodeEl = document.getElementById("conflict-code-view");
    const confStatusEl = document.getElementById("conflict-status-text");
    const confNextEl = document.getElementById("conflict-next-cmd");

    function renderConflict(choice) {
      if (!confCodeEl) return;
      if (choice === "unresolved") {
        confCodeEl.innerHTML = `
          <div class="conflict-line">function calcTotal(price, isMember) {</div>
          <div class="conflict-line conflict-head">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD (現在の main ブランチ)</div>
          <div class="conflict-line conflict-head">  const tax = Math.round(price * 1.1);</div>
          <div class="conflict-line conflict-head">  return tax;</div>
          <div class="conflict-line conflict-sep">=======</div>
          <div class="conflict-line conflict-incoming">  const discount = isMember ? 0.9 : 1.0;</div>
          <div class="conflict-line conflict-incoming">  return Math.round(price * discount);</div>
          <div class="conflict-line conflict-incoming">&gt;&gt;&gt;&gt;&gt;&gt;&gt; feat/member-discount</div>
          <div class="conflict-line">}</div>`;
        if (confStatusEl) confStatusEl.textContent = "コンフリクト発生中：同じ行を main（税計算追加）と feat（会員割引追加）の両方が編集しました。採用方針を選んでマーカーを解消しましょう。";
        if (confNextEl) confNextEl.textContent = "# まだコミットできません — 先にコンフリクトを解消してください";
      } else if (choice === "head") {
        confCodeEl.innerHTML = `
          <div class="conflict-line">function calcTotal(price, isMember) {</div>
          <div class="conflict-line conflict-resolved">  const tax = Math.round(price * 1.1);</div>
          <div class="conflict-line conflict-resolved">  return tax;</div>
          <div class="conflict-line">}</div>`;
        if (confStatusEl) confStatusEl.textContent = "HEAD（main側）を採用しました。注意：会員割引ロジックが失われるため、本当に意図通りか必ずテストで確認しましょう。";
        if (confNextEl) confNextEl.textContent = "$ git add src/pricing.js && git commit";
      } else if (choice === "incoming") {
        confCodeEl.innerHTML = `
          <div class="conflict-line">function calcTotal(price, isMember) {</div>
          <div class="conflict-line conflict-resolved">  const discount = isMember ? 0.9 : 1.0;</div>
          <div class="conflict-line conflict-resolved">  return Math.round(price * discount);</div>
          <div class="conflict-line">}</div>`;
        if (confStatusEl) confStatusEl.textContent = "Incoming（feat側）を採用しました。注意：mainで追加された消費税10%の計算が消えるため要注意です。";
        if (confNextEl) confNextEl.textContent = "$ git add src/pricing.js && git commit";
      } else if (choice === "both") {
        confCodeEl.innerHTML = `
          <div class="conflict-line">function calcTotal(price, isMember) {</div>
          <div class="conflict-line conflict-resolved">  const discount = isMember ? 0.9 : 1.0;</div>
          <div class="conflict-line conflict-resolved">  const discounted = price * discount;</div>
          <div class="conflict-line conflict-resolved">  return Math.round(discounted * 1.1);</div>
          <div class="conflict-line">}</div>`;
        if (confStatusEl) confStatusEl.textContent = "ベスト解決！mainの税計算とfeatの会員割引の両方の意図を汲み取って統合し、<<< === >>> マーカーを完全に削除しました。";
        if (confNextEl) confNextEl.textContent = "$ npm test && git add src/pricing.js && git commit";
      }
      document.querySelectorAll("[data-conflict-pick]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-conflict-pick") === choice);
      });
    }

    document.querySelectorAll("[data-conflict-pick]").forEach((btn) => {
      btn.addEventListener("click", () => renderConflict(btn.getAttribute("data-conflict-pick")));
    });
    renderConflict("unresolved");
  }

  function labNode(cx, cy, lbl, color, dashed) {
    return `
      <g ${dashed ? 'opacity="0.48"' : ""}>
        <circle cx="${cx}" cy="${cy}" r="18" fill="${C.surface}" stroke="${color}" stroke-width="3.6" ${dashed ? 'stroke-dasharray="4 3"' : ""}/>
        <text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="${C.ink}">${lbl}</text>
      </g>`;
  }

  function labBadge(x, y, text, color) {
    const w = Math.max(64, text.length * 7.2 + 18);
    return `
      <rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="6" fill="${color}"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">${text}</text>`;
  }

  /* ========================================================================
     5. CHAPTER 04: PR SIZE CHART & BRANCHING STRATEGY SVGs
     ======================================================================== */
  function renderPrCharts() {
    const sizeChartEl = document.getElementById("pr-size-chart");
    if (sizeChartEl) {
      sizeChartEl.innerHTML = `
        <svg viewBox="0 0 460 215" role="img" aria-label="PR変更行数とバグ発見率・レビュー品質の関係グラフ">
          <!-- Golden Zone highlight -->
          <rect x="64" y="24" width="138" height="146" rx="6" fill="var(--accent-ok-soft)"/>
          <text x="133" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="${C.ok}">推奨ゾーン (~400行)</text>

          <!-- Axes -->
          <line x1="56" y1="170" x2="438" y2="170" stroke="${C.border}" stroke-width="1.6"/>
          <line x1="56" y1="22" x2="56" y2="170" stroke="${C.border}" stroke-width="1.6"/>

          <!-- Curve: Defect detection rate drops sharply after 400 LOC -->
          <path d="M 64 56 C 125 56, 175 62, 206 78 C 258 106, 315 142, 424 156" fill="none" stroke="${C.main}" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="132" cy="59" r="5.5" fill="${C.ok}" stroke="${C.surface}" stroke-width="2"/>
          <circle cx="206" cy="78" r="5.5" fill="${C.warn}" stroke="${C.surface}" stroke-width="2"/>
          <circle cx="364" cy="148" r="5.5" fill="${C.danger}" stroke="${C.surface}" stroke-width="2"/>

          <text x="132" y="82" text-anchor="middle" font-size="9.5" font-weight="700" fill="${C.ink}">高精度レビュー</text>
          <line x1="364" y1="141" x2="364" y2="114" stroke="${C.danger}" stroke-width="1.2" stroke-dasharray="2 2"/>
          <text x="358" y="108" text-anchor="middle" font-size="9.5" font-weight="700" fill="${C.danger}">見落とし急増 ("LGTM")</text>

          <!-- X Labels -->
          <text x="72" y="188" font-family="JetBrains Mono" font-size="9.5" fill="${C.muted}">50行</text>
          <text x="148" y="188" font-family="JetBrains Mono" font-size="9.5" fill="${C.ok}" font-weight="700">200行</text>
          <text x="206" y="188" font-family="JetBrains Mono" font-size="9.5" fill="${C.warn}" font-weight="700">400行</text>
          <text x="300" y="188" font-family="JetBrains Mono" font-size="9.5" fill="${C.muted}">800行</text>
          <text x="394" y="188" font-family="JetBrains Mono" font-size="9.5" fill="${C.danger}">1,500行+</text>

          <text x="248" y="208" text-anchor="middle" font-size="10" fill="${C.muted}">1つの PR の変更行数 (LOC)</text>
          <text x="18" y="98" text-anchor="middle" font-size="10" fill="${C.muted}" transform="rotate(-90 18 98)">バグ発見率 / 品質</text>
        </svg>`;
    }

    const stratGh = document.getElementById("strat-svg-github");
    if (stratGh) {
      stratGh.innerHTML = `
        <svg viewBox="0 0 300 92" aria-hidden="true">
          <line x1="22" y1="64" x2="278" y2="64" stroke="${C.main}" stroke-width="3.2"/>
          <path d="M 68 64 C 84 64, 88 26, 114 26 L 166 26 C 190 26, 194 64, 214 64" fill="none" stroke="${C.feat}" stroke-width="3"/>
          ${miniDot(28, 64, C.main)}${miniDot(68, 64, C.main)}${miniDot(120, 26, C.feat)}${miniDot(162, 26, C.feat)}${miniDot(214, 64, C.main)}${miniDot(268, 64, C.main)}
          <text x="142" y="16" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono" font-weight="700" fill="${C.feat}">feature → PR → 即デプロイ</text>
          <text x="28" y="84" font-size="9" font-family="JetBrains Mono" fill="${C.main}" font-weight="700">main (常にデプロイ可能)</text>
        </svg>`;
    }

    const stratGf = document.getElementById("strat-svg-gitflow");
    if (stratGf) {
      stratGf.innerHTML = `
        <svg viewBox="0 0 300 92" aria-hidden="true">
          <line x1="22" y1="74" x2="278" y2="74" stroke="${C.main}" stroke-width="3"/>
          <line x1="48" y1="48" x2="262" y2="48" stroke="${C.head}" stroke-width="2.8"/>
          <path d="M 76 48 C 90 48, 92 20, 112 20 L 154 20 C 172 20, 174 48, 188 48" fill="none" stroke="${C.feat}" stroke-width="2.4"/>
          <path d="M 210 48 C 224 48, 226 74, 244 74" fill="none" stroke="${C.warn}" stroke-width="2.4"/>
          ${miniDot(28, 74, C.main)}${miniDot(244, 74, C.main)}
          ${miniDot(76, 48, C.head)}${miniDot(188, 48, C.head)}${miniDot(210, 48, C.head)}
          ${miniDot(132, 20, C.feat)}
          <text x="132" y="12" text-anchor="middle" font-size="8.5" font-family="JetBrains Mono" fill="${C.feat}">feature</text>
          <text x="26" y="42" font-size="8.5" font-family="JetBrains Mono" fill="${C.head}" font-weight="700">develop</text>
          <text x="26" y="89" font-size="8.5" font-family="JetBrains Mono" fill="${C.main}" font-weight="700">main (v1.0 / v2.0 リリース管理)</text>
        </svg>`;
    }

    const stratTb = document.getElementById("strat-svg-trunk");
    if (stratTb) {
      stratTb.innerHTML = `
        <svg viewBox="0 0 300 92" aria-hidden="true">
          <line x1="22" y1="58" x2="278" y2="58" stroke="${C.main}" stroke-width="3.6"/>
          <path d="M 60 58 Q 84 26 108 58" fill="none" stroke="${C.feat}" stroke-width="2.4"/>
          <path d="M 136 58 Q 160 26 184 58" fill="none" stroke="${C.feat}" stroke-width="2.4"/>
          <path d="M 212 58 Q 236 26 260 58" fill="none" stroke="${C.feat}" stroke-width="2.4"/>
          ${miniDot(60, 58, C.main)}${miniDot(108, 58, C.main)}${miniDot(184, 58, C.main)}${miniDot(260, 58, C.main)}
          <text x="150" y="20" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono" font-weight="700" fill="${C.feat}">超短期ブランチ (数時間〜1日) + Feature Flag</text>
          <text x="26" y="82" font-size="9" font-family="JetBrains Mono" fill="${C.main}" font-weight="700">trunk / main (高頻度CI/CD統合)</text>
        </svg>`;
    }
  }

  function miniDot(cx, cy, color) {
    return `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${C.surface}" stroke="${color}" stroke-width="2.6"/>`;
  }

  window.GitAtlasVisualizer = {
    createHeroSandbox,
    createFourZoneSimulator,
    renderCommandDiagram,
    initComparisonLabs,
    renderPrCharts
  };
})();
