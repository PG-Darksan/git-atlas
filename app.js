/* ==========================================================================
   Git Visual Atlas — Main Application Controller
   Theme toggle, Command Encyclopedia + Modal, PR Principles & Workbench,
   Emergency Rescue Wizard, Quiz, Global Search (Cmd/Ctrl+K), Clipboard Toast
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.GIT_ATLAS_DATA;
  const VIZ = window.GitAtlasVisualizer;

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Toast ---------- */
  let toastTimer = 0;
  function showToast(msg) {
    const el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(label || "クリップボードにコピーしました"))
        .catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(label || "コピーしました");
    } catch (_) {
      showToast("コピーに失敗しました");
    }
    document.body.removeChild(ta);
  }

  /* ---------- Theme Toggle ---------- */
  function initTheme() {
    const KEY = "git_atlas_theme_v1";
    const btn = document.getElementById("theme-toggle");
    const icon = document.getElementById("theme-icon");
    const label = document.getElementById("theme-label");

    function apply(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
      if (label) label.textContent = theme === "dark" ? "ライト" : "ダーク";
    }

    let saved = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch (_) {}
    const initial =
      saved === "dark" || saved === "light"
        ? saved
        : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    apply(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        apply(next);
        try {
          localStorage.setItem(KEY, next);
        } catch (_) {}
      });
    }
  }

  /* ---------- Mobile Menu ---------- */
  function initMobileMenu() {
    const btn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;

    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });

    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Chapter 02: Command Visual Encyclopedia ---------- */
  let activeCmdCat = "all";
  let cmdQuery = "";

  function initCommandCatalog() {
    const catBar = document.getElementById("cmd-cat-bar");
    const searchInput = document.getElementById("cmd-search-input");
    const grid = document.getElementById("cmd-grid");
    const countEl = document.getElementById("cmd-count-label");

    if (!grid) return;

    if (catBar) {
      catBar.innerHTML = DATA.categories
        .map(
          (cat) =>
            `<button type="button" class="chip-btn ${cat.id === "all" ? "is-active" : ""}" data-cmd-cat="${cat.id}">${esc(cat.label)}</button>`
        )
        .join("");

      catBar.querySelectorAll("[data-cmd-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCmdCat = btn.getAttribute("data-cmd-cat");
          catBar.querySelectorAll(".chip-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
          renderCommands();
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        cmdQuery = searchInput.value.trim().toLowerCase();
        renderCommands();
      });
    }

    function renderCommands() {
      const filtered = DATA.commands.filter((item) => {
        const matchCat = activeCmdCat === "all" || item.category === activeCmdCat;
        if (!matchCat) return false;
        if (!cmdQuery) return true;
        const hay = `${item.cmd} ${item.summary} ${item.categoryLabel} ${item.howItWorks} ${item.affects}`.toLowerCase();
        return hay.includes(cmdQuery);
      });

      if (countEl) {
        countEl.textContent = `${filtered.length} / ${DATA.commands.length} コマンド`;
      }

      if (!filtered.length) {
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:36px; color:var(--ink-muted);">該当するコマンドが見つかりませんでした。別のキーワード（例: rebase, reset, stash）でお試しください。</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (item) => `
          <article class="cmd-card" tabindex="0" role="button" data-open-cmd="${item.id}" aria-label="${esc(item.cmd)} の詳細図解を開く">
            <div class="cmd-card-head">
              <h3 class="cmd-syntax">${esc(item.cmd)}</h3>
              <span class="safety-pill safety-${item.safety}">${esc(item.safetyLabel)}</span>
            </div>
            <div class="cmd-diagram-box">${VIZ.renderCommandDiagram(item.diagramType)}</div>
            <p class="cmd-summary">${esc(item.summary)}</p>
            <div class="cmd-meta-row">
              <span class="cat-tag">${esc(item.categoryLabel)}</span>
              <span class="mono" style="color:var(--accent-main); font-weight:600;">詳細を見る →</span>
            </div>
          </article>`
        )
        .join("");

      grid.querySelectorAll("[data-open-cmd]").forEach((card) => {
        const id = card.getAttribute("data-open-cmd");
        card.addEventListener("click", () => openCommandModal(id));
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openCommandModal(id);
          }
        });
      });
    }

    renderCommands();
  }

  /* ---------- Command Detail Modal ---------- */
  function openCommandModal(id) {
    const item = DATA.commands.find((c) => c.id === id);
    const backdrop = document.getElementById("cmd-modal-backdrop");
    const body = document.getElementById("cmd-modal-body");
    if (!item || !backdrop || !body) return;

    body.innerHTML = `
      <div class="detail-modal-head">
        <div>
          <span class="safety-pill safety-${item.safety}" style="margin-bottom:8px; display:inline-block;">${esc(item.safetyLabel)} · ${esc(item.categoryLabel)}</span>
          <h3 class="detail-modal-title">${esc(item.cmd)}</h3>
          <p style="margin:0; color:var(--ink-secondary); font-size:0.92rem;">${esc(item.summary)}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-xs" id="cmd-modal-close">✕ 閉じる</button>
      </div>

      <div class="cmd-diagram-box" style="min-height:118px; margin-bottom:16px;">
        ${VIZ.renderCommandDiagram(item.diagramType)}
      </div>

      <h4 style="margin:0 0 6px; font-size:0.84rem; color:var(--ink-muted);">実務でよく使うコマンド例</h4>
      <div class="code-block">
        <button type="button" class="copy-btn" id="cmd-modal-copy">コピー</button>
        <pre style="margin:0;"><code>${esc(item.examples)}</code></pre>
      </div>

      <div class="detail-grid">
        <div class="detail-box">
          <h4>影響する領域</h4>
          <p style="margin:0; font-family:var(--font-mono); font-size:0.82rem; font-weight:600;">${esc(item.affects)}</p>
        </div>
        <div class="detail-box">
          <h4>履歴の書き換え</h4>
          <p style="margin:0; font-weight:700; color:${item.rewritesHistory ? "var(--accent-warn)" : "var(--accent-ok)"};">
            ${item.rewritesHistory ? "あり（push済み共有ブランチは要注意）" : "なし（履歴を壊さず安全）"}
          </p>
        </div>
        <div class="detail-box">
          <h4>内部で何が起きているか</h4>
          <p style="margin:0; color:var(--ink-secondary);">${esc(item.howItWorks)}</p>
        </div>
        <div class="detail-box">
          <h4>実務の落とし穴・ベストプラクティス</h4>
          <p style="margin:0; color:var(--ink-secondary);">${esc(item.pitfall)}</p>
        </div>
      </div>`;

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";

    const closeBtn = document.getElementById("cmd-modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closeCommandModal);

    const copyBtn = document.getElementById("cmd-modal-copy");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyText(item.examples, `${item.cmd} のコマンド例をコピーしました`));
    }
  }

  function closeCommandModal() {
    const backdrop = document.getElementById("cmd-modal-backdrop");
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- Chapter 04: PR Principles, Templates, Checklist, Conventional ---------- */
  function initPrSection() {
    const grid = document.getElementById("pr-principles-grid");
    if (grid) {
      grid.innerHTML = DATA.prPrinciples
        .map(
          (p) => `
          <article class="pr-card">
            <div class="pr-card-top">
              <span class="pr-num">原則 ${esc(p.num)}</span>
              <h3 class="pr-card-title">${esc(p.title)}</h3>
            </div>
            <p class="pr-card-desc">${esc(p.desc)}</p>
            <div class="pr-contrast">
              <div class="contrast-row contrast-bad"><span class="contrast-label">BAD</span>${esc(p.bad)}</div>
              <div class="contrast-row contrast-good"><span class="contrast-label">GOOD</span>${esc(p.good)}</div>
            </div>
          </article>`
        )
        .join("");
    }

    // PR Template Builder
    const tplPre = document.getElementById("pr-template-output");
    const tplCopyBtn = document.getElementById("pr-template-copy");
    let currentTplKey = "feature";

    function renderTemplate(key) {
      currentTplKey = key;
      if (tplPre) tplPre.textContent = DATA.prTemplates[key] || "";
      document.querySelectorAll("[data-pr-tpl]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-pr-tpl") === key);
      });
    }

    document.querySelectorAll("[data-pr-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => renderTemplate(btn.getAttribute("data-pr-tpl")));
    });

    if (tplCopyBtn) {
      tplCopyBtn.addEventListener("click", () => {
        copyText(DATA.prTemplates[currentTplKey], "PRテンプレート（Markdown）をコピーしました");
      });
    }
    renderTemplate("feature");

    // Interactive Self-Review Checklist
    const checklistEl = document.getElementById("pr-checklist-list");
    const progressEl = document.getElementById("pr-checklist-bar");
    const statusEl = document.getElementById("pr-checklist-status");
    const resetCheckBtn = document.getElementById("pr-checklist-reset");

    if (checklistEl) {
      checklistEl.innerHTML = DATA.prChecklist
        .map(
          (text, idx) => `
          <li class="checklist-item">
            <label>
              <input type="checkbox" data-pr-check="${idx}" />
              <span>${esc(text)}</span>
            </label>
          </li>`
        )
        .join("");

      function updateChecklist() {
        const boxes = Array.from(checklistEl.querySelectorAll("input[type='checkbox']"));
        const done = boxes.filter((b) => b.checked).length;
        const pct = Math.round((done / boxes.length) * 100);
        if (progressEl) progressEl.style.width = pct + "%";
        if (statusEl) {
          statusEl.textContent =
            done === boxes.length
              ? `✓ ${done} / ${boxes.length} 完了 — Ready for Review!`
              : `${done} / ${boxes.length} 確認済み (${pct}%)`;
          statusEl.style.color = done === boxes.length ? "var(--accent-ok)" : "var(--ink-secondary)";
        }
      }

      checklistEl.addEventListener("change", updateChecklist);
      if (resetCheckBtn) {
        resetCheckBtn.addEventListener("click", () => {
          checklistEl.querySelectorAll("input[type='checkbox']").forEach((b) => (b.checked = false));
          updateChecklist();
        });
      }
      updateChecklist();
    }

    // Conventional Commits grid
    const convGrid = document.getElementById("conv-commits-grid");
    if (convGrid) {
      convGrid.innerHTML = DATA.conventionalCommits
        .map(
          (c) => `
          <div class="conv-card">
            <span class="conv-prefix">${esc(c.prefix)}</span>
            <div style="font-weight:600; font-size:0.86rem; margin-bottom:4px;">${esc(c.meaning)}</div>
            <div class="mono" style="font-size:0.74rem; color:var(--ink-muted);">${esc(c.example)}</div>
          </div>`
        )
        .join("");
    }

    // Review Prefixes (Conventional Comments)
    const revBody = document.getElementById("review-prefix-tbody");
    if (revBody) {
      revBody.innerHTML = DATA.reviewPrefixes
        .map(
          (r) => `
          <tr>
            <td class="mono" style="font-weight:700; color:var(--accent-main);">${esc(r.prefix)}</td>
            <td style="font-weight:600;">${esc(r.tone)}</td>
            <td style="color:var(--ink-secondary);">${esc(r.desc)}</td>
          </tr>`
        )
        .join("");
    }
  }

  /* ---------- Chapter 05: Emergency Rescue Wizard ---------- */
  function initRescueWizard() {
    const menuEl = document.getElementById("rescue-menu");
    const detailEl = document.getElementById("rescue-detail");
    if (!menuEl || !detailEl) return;

    function selectScenario(id) {
      const s = DATA.rescueScenarios.find((item) => item.id === id) || DATA.rescueScenarios[0];
      menuEl.querySelectorAll(".rescue-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-rescue-id") === s.id);
      });

      detailEl.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <span class="safety-pill safety-${s.severity}">${esc(s.severityLabel)}</span>
          <span class="mono" style="font-size:0.75rem; color:var(--ink-muted);">RECOVERY GUIDE</span>
        </div>
        <h3 style="margin:0 0 8px; font-family:var(--font-display); font-size:1.18rem;">${esc(s.title)}</h3>
        <p style="margin:0 0 14px; font-size:0.9rem; color:var(--ink-secondary);">${esc(s.situation)}</p>

        <h4 style="margin:0 0 8px; font-size:0.82rem; color:var(--ink-muted);">復旧ステップ</h4>
        <ol style="margin:0 0 16px; padding-left:20px; font-size:0.88rem; color:var(--ink-primary);">
          ${s.steps.map((st) => `<li style="margin-bottom:5px;">${esc(st)}</li>`).join("")}
        </ol>

        <div class="code-block">
          <button type="button" class="copy-btn" id="rescue-copy-btn">コピー</button>
          <pre style="margin:0;"><code>${esc(s.commands)}</code></pre>
        </div>

        <div style="margin-top:14px; padding:12px 14px; border-radius:var(--radius-sm); background:var(--accent-warn-soft); font-size:0.84rem; color:var(--ink-primary);">
          <strong>注意点：</strong>${esc(s.warning)}
        </div>`;

      const cp = document.getElementById("rescue-copy-btn");
      if (cp) cp.addEventListener("click", () => copyText(s.commands, "復旧コマンドをコピーしました"));
    }

    menuEl.innerHTML = DATA.rescueScenarios
      .map(
        (s, idx) => `
        <button type="button" class="rescue-btn ${idx === 0 ? "is-active" : ""}" data-rescue-id="${s.id}">
          <span class="rescue-btn-title">${esc(s.title)}</span>
          <span class="rescue-btn-sub">${esc(s.subtitle)}</span>
        </button>`
      )
      .join("");

    menuEl.querySelectorAll(".rescue-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectScenario(btn.getAttribute("data-rescue-id")));
    });

    selectScenario(DATA.rescueScenarios[0].id);
  }

  /* ---------- Chapter 06: Interactive Quiz ---------- */
  function initQuiz() {
    const bodyEl = document.getElementById("quiz-body");
    const counterEl = document.getElementById("quiz-counter");
    const scoreEl = document.getElementById("quiz-score");
    const barEl = document.getElementById("quiz-progress-fill");
    const catBtns = document.querySelectorAll("[data-quiz-cat]");

    if (!bodyEl) return;

    let pool = [...DATA.quiz];
    let idx = 0;
    let score = 0;
    let answered = false;

    function startCategory(cat) {
      pool = cat === "all" ? [...DATA.quiz] : DATA.quiz.filter((q) => q.cat === cat);
      idx = 0;
      score = 0;
      answered = false;
      catBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-quiz-cat") === cat));
      renderQuestion();
    }

    function renderQuestion() {
      if (idx >= pool.length) {
        const rate = Math.round((score / pool.length) * 100);
        if (barEl) barEl.style.width = "100%";
        if (counterEl) counterEl.textContent = `完了 (${pool.length} / ${pool.length})`;
        if (scoreEl) scoreEl.textContent = `正解 ${score} 問`;

        bodyEl.innerHTML = `
          <div style="text-align:center; padding:22px 10px;">
            <p class="mono" style="color:var(--accent-main); font-weight:700; margin:0 0 6px;">RESULT</p>
            <h3 style="margin:0 0 10px; font-family:var(--font-display); font-size:1.65rem;">${score} / ${pool.length} 問正解（正答率 ${rate}%）</h3>
            <p style="color:var(--ink-secondary); max-width:48ch; margin:0 auto 20px;">
              ${rate >= 85 ? "素晴らしい理解度です！チーム開発のGit操作もPRレビューも自信を持って進められます。" : "間違えた問題の解説を上のシミュレーターでもう一度動かしてみると、仕組みが一気に定着します。"}
            </p>
            <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-btn">もう一度挑戦する</button>
          </div>`;

        const retry = document.getElementById("quiz-retry-btn");
        if (retry) {
          retry.addEventListener("click", () => {
            idx = 0;
            score = 0;
            answered = false;
            renderQuestion();
          });
        }
        return;
      }

      const item = pool[idx];
      answered = false;
      if (counterEl) counterEl.textContent = `問題 ${idx + 1} / ${pool.length}`;
      if (scoreEl) scoreEl.textContent = `正解 ${score} 問`;
      if (barEl) barEl.style.width = `${Math.round((idx / pool.length) * 100)}%`;

      bodyEl.innerHTML = `
        <div style="margin-bottom:8px;">
          <span class="safety-pill safety-safe">${esc(item.catLabel)}</span>
        </div>
        <p class="quiz-question">${esc(item.q)}</p>
        <div class="quiz-options">
          ${item.options
            .map(
              (opt, oIdx) =>
                `<button type="button" class="quiz-opt-btn" data-opt="${oIdx}"><span class="mono" style="font-weight:700; margin-right:8px; color:var(--accent-main);">${String.fromCharCode(65 + oIdx)}.</span>${esc(opt)}</button>`
            )
            .join("")}
        </div>
        <div id="quiz-feedback"></div>`;

      bodyEl.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.getAttribute("data-opt"));
          const isCorrect = chosen === item.answer;
          if (isCorrect) score++;
          if (scoreEl) scoreEl.textContent = `正解 ${score} 問`;

          bodyEl.querySelectorAll("[data-opt]").forEach((b) => {
            const oi = Number(b.getAttribute("data-opt"));
            b.disabled = true;
            if (oi === item.answer) b.classList.add("is-correct");
            else if (oi === chosen) b.classList.add("is-wrong");
          });

          const fb = document.getElementById("quiz-feedback");
          if (fb) {
            fb.innerHTML = `
              <div class="quiz-explain">
                <strong style="color:${isCorrect ? "var(--accent-ok)" : "var(--accent-danger)"};">
                  ${isCorrect ? "◎ 正解！" : "× 不正解"}
                </strong>
                <p style="margin:6px 0 12px;">${esc(item.explain)}</p>
                <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">
                  ${idx + 1 < pool.length ? "次の問題へ →" : "結果を見る"}
                </button>
              </div>`;
            const nextBtn = document.getElementById("quiz-next-btn");
            if (nextBtn) {
              nextBtn.addEventListener("click", () => {
                idx++;
                renderQuestion();
              });
            }
          }
        });
      });
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => startCategory(btn.getAttribute("data-quiz-cat")));
    });

    startCategory("all");
  }

  /* ---------- Global Search Modal (Cmd+K / Ctrl+K) ---------- */
  function initGlobalSearch() {
    const openBtn = document.getElementById("search-open-btn");
    const backdrop = document.getElementById("search-backdrop");
    const closeBtn = document.getElementById("search-close-btn");
    const input = document.getElementById("global-search-input");
    const results = document.getElementById("global-search-results");

    if (!backdrop || !input || !results) return;

    const index = [
      ...DATA.commands.map((c) => ({
        type: "コマンド",
        title: c.cmd,
        sub: c.summary,
        action: () => {
          closeSearch();
          openCommandModal(c.id);
        }
      })),
      ...DATA.prPrinciples.map((p) => ({
        type: "PR原則",
        title: `原則 ${p.num}: ${p.title}`,
        sub: p.desc,
        action: () => {
          closeSearch();
          document.getElementById("pr-principles")?.scrollIntoView({ behavior: "smooth" });
        }
      })),
      ...DATA.rescueScenarios.map((r) => ({
        type: "トラブル救出",
        title: r.title,
        sub: r.subtitle,
        action: () => {
          closeSearch();
          document.getElementById("rescue")?.scrollIntoView({ behavior: "smooth" });
          const targetBtn = document.querySelector(`[data-rescue-id="${r.id}"]`);
          if (targetBtn) targetBtn.click();
        }
      }))
    ];

    function renderResults(q) {
      const term = q.trim().toLowerCase();
      const hits = term
        ? index.filter((it) => `${it.title} ${it.sub} ${it.type}`.toLowerCase().includes(term)).slice(0, 14)
        : index.slice(0, 8);

      if (!hits.length) {
        results.innerHTML = `<div style="padding:20px; text-align:center; color:var(--ink-muted); font-size:0.86rem;">一致する項目がありません</div>`;
        return;
      }

      results.innerHTML = hits
        .map(
          (h, i) => `
          <button type="button" class="search-item" data-search-hit="${i}">
            <div style="min-width:0;">
              <div class="mono" style="font-weight:700; font-size:0.86rem;">${esc(h.title)}</div>
              <div style="font-size:0.78rem; color:var(--ink-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:440px;">${esc(h.sub)}</div>
            </div>
            <span class="cat-tag" style="flex-shrink:0;">${esc(h.type)}</span>
          </button>`
        )
        .join("");

      results.querySelectorAll("[data-search-hit]").forEach((btn) => {
        const h = hits[Number(btn.getAttribute("data-search-hit"))];
        btn.addEventListener("click", () => h.action());
      });
    }

    function openSearch() {
      backdrop.hidden = false;
      document.body.style.overflow = "hidden";
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    function closeSearch() {
      backdrop.hidden = true;
      document.body.style.overflow = "";
    }

    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeSearch();
    });
    input.addEventListener("input", () => renderResults(input.value));

    // Close modals on backdrop click or ESC
    const cmdBackdrop = document.getElementById("cmd-modal-backdrop");
    if (cmdBackdrop) {
      cmdBackdrop.addEventListener("click", (e) => {
        if (e.target === cmdBackdrop) closeCommandModal();
      });
    }

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.hidden) openSearch();
        else closeSearch();
      } else if (e.key === "Escape") {
        if (!backdrop.hidden) closeSearch();
        if (cmdBackdrop && !cmdBackdrop.hidden) closeCommandModal();
      }
    });
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    VIZ.createHeroSandbox();
    VIZ.createFourZoneSimulator();
    initCommandCatalog();
    VIZ.initComparisonLabs();
    VIZ.renderPrCharts();
    initPrSection();
    initRescueWizard();
    initQuiz();
    initGlobalSearch();

    if (typeof window.initGitAtlasCounter === "function") {
      window.initGitAtlasCounter();
    }
  });
})();
