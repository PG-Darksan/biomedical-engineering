/* ==========================================================================
   医用工学アトラス（Biomedical Engineering Atlas）— Application Controller
   ========================================================================== */

(function () {
  "use strict";

  const PROGRESS_KEY = "biomedical_eng_completed_chapters_v1";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadCompletedChapters() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || "[]");
      return Array.isArray(raw) ? new Set(raw) : new Set();
    } catch (_) {
      return new Set();
    }
  }

  function saveCompletedChapters(set) {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(Array.from(set)));
    } catch (_) {}
  }

  function renderTables() {
    const D = window.BME_DATA;
    if (!D) return;

    const classBody = document.getElementById("device-class-tbody");
    if (classBody) {
      classBody.innerHTML = D.deviceClasses
        .map(
          (row) => `
          <tr>
            <td><span class="badge-inline">${escapeHtml(row.cls)}</span></td>
            <td><strong>${escapeHtml(row.jpName)}</strong></td>
            <td>${escapeHtml(row.risk)}</td>
            <td>${escapeHtml(row.regulation)}</td>
            <td>${escapeHtml(row.examples)}</td>
          </tr>`
        )
        .join("");
    }

    const sigBody = document.getElementById("biosignals-tbody");
    if (sigBody) {
      sigBody.innerHTML = D.biosignals
        .map(
          (row) => `
          <tr>
            <td><strong>${escapeHtml(row.name)}</strong></td>
            <td>${escapeHtml(row.source)}</td>
            <td class="mono">${escapeHtml(row.amp)}</td>
            <td class="mono">${escapeHtml(row.freq)}</td>
            <td>${escapeHtml(row.sensor)}</td>
            <td>${escapeHtml(row.clinical)}</td>
          </tr>`
        )
        .join("");
    }

    const imgBody = document.getElementById("imaging-tbody");
    if (imgBody) {
      imgBody.innerHTML = D.imagingModalities
        .map(
          (row) => `
          <tr>
            <td><strong>${escapeHtml(row.name)}</strong></td>
            <td>${escapeHtml(row.physics)}</td>
            <td><span class="badge-inline">${escapeHtml(row.radiation)}</span></td>
            <td>${escapeHtml(row.strength)}</td>
            <td>${escapeHtml(row.weakness)}</td>
          </tr>`
        )
        .join("");
    }

    const safeBody = document.getElementById("safety-limits-tbody");
    if (safeBody) {
      safeBody.innerHTML = D.safetyLimits
        .map(
          (row) => `
          <tr>
            <td><strong>${escapeHtml(row.type)}</strong><br><span style="font-size:0.76rem;color:var(--ink-muted)">${escapeHtml(row.symbol)}</span></td>
            <td>${escapeHtml(row.target)}</td>
            <td class="mono"><strong>${escapeHtml(row.normal)}</strong></td>
            <td class="mono">${escapeHtml(row.singleFault)}</td>
            <td>${escapeHtml(row.examples)}</td>
          </tr>`
        )
        .join("");
    }

    const matBody = document.getElementById("biomaterials-tbody");
    if (matBody) {
      matBody.innerHTML = D.biomaterials
        .map(
          (row) => `
          <tr>
            <td><strong>${escapeHtml(row.category)}</strong></td>
            <td>${escapeHtml(row.materials)}</td>
            <td>${escapeHtml(row.mechanism)}</td>
            <td>${escapeHtml(row.uses)}</td>
          </tr>`
        )
        .join("");
    }
  }

  function initRoadmapAndProgress() {
    const D = window.BME_DATA;
    const grid = document.getElementById("roadmap-grid");
    const progressText = document.getElementById("progress-text");
    const progressFill = document.getElementById("progress-fill");
    const completeBtns = document.querySelectorAll("[data-complete-chapter]");
    if (!D || !grid) return;

    const completed = loadCompletedChapters();
    const totalTrackable = D.chapters.length;

    function syncProgressUI() {
      grid.innerHTML = D.chapters
        .map((ch) => {
          const isDone = completed.has(ch.id);
          return `
            <a class="roadmap-card ${isDone ? "is-done" : ""}" href="#${ch.id}">
              <div class="roadmap-num-row">
                <span>CHAPTER ${ch.num}</span>
                <span class="roadmap-check" aria-hidden="true">${isDone ? "✓" : ""}</span>
              </div>
              <div class="roadmap-card-title">${escapeHtml(ch.shortTitle)}</div>
              <div class="roadmap-card-desc">${escapeHtml(ch.desc)}</div>
            </a>`;
        })
        .join("");

      completeBtns.forEach((btn) => {
        const cid = btn.dataset.completeChapter;
        const done = completed.has(cid);
        btn.classList.toggle("is-done", done);
        btn.setAttribute("aria-pressed", String(done));
        btn.textContent = done ? "✓ この章を学習済み" : "○ 学習完了にする";
      });

      const pct = Math.round((completed.size / totalTrackable) * 100);
      if (progressText) progressText.textContent = `${completed.size} / ${totalTrackable} 章完了 (${pct}%)`;
      if (progressFill) progressFill.style.width = `${pct}%`;
    }

    completeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.completeChapter;
        if (completed.has(cid)) completed.delete(cid);
        else completed.add(cid);
        saveCompletedChapters(completed);
        syncProgressUI();
      });
    });

    syncProgressUI();
  }

  function initQuiz() {
    const D = window.BME_DATA;
    if (!D) return;

    const catWrap = document.getElementById("quiz-category-chips");
    const scorePill = document.getElementById("quiz-score-pill");
    const metaCat = document.getElementById("quiz-meta-cat");
    const metaNum = document.getElementById("quiz-meta-num");
    const qText = document.getElementById("quiz-question-text");
    const optWrap = document.getElementById("quiz-options");
    const expBox = document.getElementById("quiz-explanation");
    const prevBtn = document.getElementById("quiz-prev-btn");
    const nextBtn = document.getElementById("quiz-next-btn");
    const resetBtn = document.getElementById("quiz-reset-btn");
    if (!optWrap || !qText) return;

    const categories = ["すべて", ...Array.from(new Set(D.quizQuestions.map((q) => q.category)))];
    let selectedCategory = "すべて";
    let filtered = D.quizQuestions.slice();
    let currentIdx = 0;
    const answers = new Map(); // id -> chosen index

    function renderCategoryChips() {
      if (!catWrap) return;
      catWrap.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="chip-btn ${cat === selectedCategory ? "is-active" : ""}" data-quiz-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
        .join("");

      catWrap.querySelectorAll("[data-quiz-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedCategory = btn.dataset.quizCat;
          filtered =
            selectedCategory === "すべて"
              ? D.quizQuestions.slice()
              : D.quizQuestions.filter((q) => q.category === selectedCategory);
          currentIdx = 0;
          renderCategoryChips();
          renderQuestion();
        });
      });
    }

    function updateScore() {
      let correct = 0;
      let answered = 0;
      D.quizQuestions.forEach((q) => {
        if (answers.has(q.id)) {
          answered += 1;
          if (answers.get(q.id) === q.answer) correct += 1;
        }
      });
      if (scorePill) {
        scorePill.textContent = `正答 ${correct} / ${answered} 問（全${D.quizQuestions.length}問）`;
      }
    }

    function renderQuestion() {
      const q = filtered[currentIdx];
      if (!q) return;
      const chosen = answers.has(q.id) ? answers.get(q.id) : null;
      const letters = ["A", "B", "C", "D"];

      if (metaCat) metaCat.textContent = q.category;
      if (metaNum) metaNum.textContent = `問題 ${currentIdx + 1} / ${filtered.length}`;
      qText.textContent = q.question;

      optWrap.innerHTML = q.options
        .map((opt, idx) => {
          let cls = "quiz-option";
          if (chosen !== null) {
            if (idx === q.answer) cls += " is-correct";
            else if (idx === chosen) cls += " is-wrong";
          }
          return `
            <button type="button" class="${cls}" data-opt-idx="${idx}" ${chosen !== null ? "disabled" : ""}>
              <span class="quiz-opt-letter">${letters[idx]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>`;
        })
        .join("");

      optWrap.querySelectorAll("[data-opt-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.dataset.optIdx, 10);
          answers.set(q.id, idx);
          updateScore();
          renderQuestion();
        });
      });

      if (expBox) {
        if (chosen !== null) {
          const ok = chosen === q.answer;
          expBox.hidden = false;
          expBox.innerHTML = `
            <strong>${ok ? "✓ 正解！" : "✕ 不正解 — 正解は " + letters[q.answer]}</strong><br>
            ${escapeHtml(q.explanation)}
            <div style="margin-top:8px;">
              <a href="#${q.chapterId}">関連章へ戻って復習する →</a>
            </div>`;
        } else {
          expBox.hidden = true;
        }
      }

      if (prevBtn) prevBtn.disabled = currentIdx === 0;
      if (nextBtn) nextBtn.disabled = currentIdx >= filtered.length - 1;
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (currentIdx > 0) {
          currentIdx -= 1;
          renderQuestion();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (currentIdx < filtered.length - 1) {
          currentIdx += 1;
          renderQuestion();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        answers.clear();
        currentIdx = 0;
        updateScore();
        renderQuestion();
      });
    }

    renderCategoryChips();
    updateScore();
    renderQuestion();
  }

  function initGlossary() {
    const D = window.BME_DATA;
    const searchInput = document.getElementById("glossary-search");
    const catWrap = document.getElementById("glossary-cat-chips");
    const countEl = document.getElementById("glossary-count");
    const grid = document.getElementById("glossary-grid");
    if (!D || !grid) return;

    const categories = ["すべて", ...Array.from(new Set(D.glossary.map((g) => g.category)))];
    let selectedCat = "すべて";

    function renderChips() {
      if (!catWrap) return;
      catWrap.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="chip-btn ${cat === selectedCat ? "is-active" : ""}" data-gloss-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
        .join("");

      catWrap.querySelectorAll("[data-gloss-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedCat = btn.dataset.glossCat;
          renderChips();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const items = D.glossary.filter((g) => {
        if (selectedCat !== "すべて" && g.category !== selectedCat) return false;
        if (!q) return true;
        return (
          g.term.toLowerCase().includes(q) ||
          g.en.toLowerCase().includes(q) ||
          g.def.toLowerCase().includes(q) ||
          g.badge.toLowerCase().includes(q)
        );
      });

      if (countEl) countEl.textContent = `${items.length} / ${D.glossary.length} 語表示`;

      if (items.length === 0) {
        grid.innerHTML = `<p style="grid-column:1/-1;color:var(--ink-muted);margin:8px 0;">該当する医用工学用語が見つかりませんでした。</p>`;
        return;
      }

      grid.innerHTML = items
        .map(
          (g) => `
          <article class="glossary-card">
            <div class="glossary-top">
              <div>
                <div class="glossary-term">${escapeHtml(g.term)}</div>
                <div class="glossary-en">${escapeHtml(g.en)}</div>
              </div>
              <span class="badge-inline">${escapeHtml(g.badge)}</span>
            </div>
            <p class="glossary-def">${escapeHtml(g.def)}</p>
          </article>`
        )
        .join("");
    }

    if (searchInput) searchInput.addEventListener("input", renderGrid);
    renderChips();
    renderGrid();
  }

  function initGlobalSearch() {
    const D = window.BME_DATA;
    const openBtn = document.getElementById("open-search-btn");
    const backdrop = document.getElementById("search-modal-backdrop");
    const input = document.getElementById("global-search-input");
    const closeBtn = document.getElementById("close-search-btn");
    const resultsWrap = document.getElementById("global-search-results");
    if (!D || !backdrop || !input || !resultsWrap) return;

    const index = [
      ...D.chapters.map((ch) => ({
        kind: `第${ch.num}章`,
        title: ch.title,
        sub: ch.desc,
        href: `#${ch.id}`
      })),
      { kind: "実験室", title: "活動電位＆膜イオンコンダクタンス・シミュレーター", sub: "Hodgkin-Huxley・ネルンスト電位・Na⁺チャネル遮断", href: "#lab-ap" },
      { kind: "実験室", title: "ECGモニター＆雑音フィルタリング実験室", sub: "50Hzノッチ・HPF・LPF・CMRR・心房細動/PVC", href: "#lab-ecg" },
      { kind: "実験室", title: "パルスオキシメータ（SpO₂）光学吸光ラボ", sub: "ランベルト・ベールの法則・660nm/940nm・モジュレーション比R", href: "#lab-spo2" },
      { kind: "実験室", title: "CTウィンドウ（WL/WW）＆ MRI T1/T2 ワークステーション", sub: "HU値計測・肺野/縦隔/骨条件・TR/TE緩和曲線", href: "#lab-imaging" },
      { kind: "実験室", title: "人工呼吸器（VCV / PCV）肺力学シミュレーター", sub: "肺コンプライアンスC・気道抵抗R・PIP/プラトー圧・auto-PEEP", href: "#lab-vent" },
      { kind: "実験室", title: "電撃リスク＆保護接地診断シミュレーター", sub: "マクロ/ミクロショック・B/BF/CF形・JIS T 0601-1", href: "#lab-safety" },
      { kind: "実験室", title: "血管狭窄＆ハーゲン・ポアズイユ流体力学ラボ", sub: "半径の4乗則・層流プロファイル・レイノルズ数乱流", href: "#lab-hemo" },
      ...D.glossary.map((g) => ({
        kind: `用語 · ${g.category}`,
        title: `${g.term} (${g.en})`,
        sub: g.def,
        href: "#glossary-anchor"
      }))
    ];

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      const matched = q
        ? index.filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.sub.toLowerCase().includes(q) ||
              item.kind.toLowerCase().includes(q)
          )
        : index.slice(0, 12);

      if (matched.length === 0) {
        resultsWrap.innerHTML = `<div style="padding:18px;text-align:center;color:var(--ink-muted);font-size:0.88rem;">一致する項目がありません。</div>`;
        return;
      }

      resultsWrap.innerHTML = matched
        .slice(0, 18)
        .map(
          (item) => `
          <a class="search-result-item" href="${item.href}">
            <div>
              <span class="search-result-title">${escapeHtml(item.title)}</span>
              <span class="search-result-sub">${escapeHtml(item.sub)}</span>
            </div>
            <span class="badge-inline">${escapeHtml(item.kind)}</span>
          </a>`
        )
        .join("");

      resultsWrap.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => closeModal());
      });
    }

    function openModal() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    function closeModal() {
      backdrop.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) closeModal();
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        openModal();
      } else if (ev.key === "/" && backdrop.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        ev.preventDefault();
        openModal();
      } else if (ev.key === "Escape" && !backdrop.hidden) {
        closeModal();
      }
    });
  }

  function initNavigationAndScroll() {
    const progressBar = document.getElementById("scroll-progress");
    const backTop = document.getElementById("back-to-top-btn");
    const menuBtn = document.getElementById("menu-toggle-btn");
    const mobileNav = document.getElementById("mobile-nav");
    const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const open = mobileNav.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      mobileNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          mobileNav.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    if (backTop) {
      backTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && docHeight > 0) {
        progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
      }
      if (backTop) {
        backTop.classList.toggle("is-visible", scrollTop > 420);
      }

      // Active nav highlight
      let activeId = null;
      for (let i = sections.length - 1; i >= 0; i--) {
        if (sections[i].getBoundingClientRect().top <= 130) {
          activeId = sections[i].id;
          break;
        }
      }
      navLinks.forEach((a) => {
        a.classList.toggle("is-active", activeId && a.getAttribute("href") === `#${activeId}`);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderTables();
    initRoadmapAndProgress();
    initQuiz();
    initGlossary();
    initGlobalSearch();
    initNavigationAndScroll();
    if (typeof window.initBiomedicalLabs === "function") {
      window.initBiomedicalLabs();
    }
    if (typeof window.initBiomedicalVisitorCounter === "function") {
      window.initBiomedicalVisitorCounter();
    }
  });
})();
