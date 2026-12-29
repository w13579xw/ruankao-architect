// 软考高级系统架构设计师零基础备考站 - 核心交互引擎
(function () {
  const STORAGE_KEY = "rk_architect_2027_state_v1";
  const BASE_MATERIAL_PATH = "E:/Desktop/就业/软考/资料/";
  const LETTERS = ["A", "B", "C", "D"];

  const ALL_QUESTIONS = [
    ...(window.QUESTIONS_PART1 || []),
    ...(window.QUESTIONS_PART2 || []),
    ...(window.QUESTIONS_PART3 || []),
    ...(window.QUESTIONS_PART4 || [])
  ];

  // 默认状态
  const defaultState = {
    theme: "light",
    examDate: "2027-05-22",
    checkins: [], // ["2026-11-27", ...]
    completedTasks: {}, // { "w1-1": true }
    readLessons: {}, // { "lesson-1": true }
    masteredCards: {}, // { "fc-1": true }
    answers: {}, // { "se-01": { choice: 3, correct: true } }
    wrongIds: [], // ["se-01"]
    bookmarks: [], // ["se-01"]
    essayDraft: "",
    essayTopicId: "essay-1",
    customEssayTitle: "",
    customEssayKeywords: "",
    savedEssays: [], // [{ id, title, topicId, text, score, chars, savedAt }]
    essayChecklist: {}, // { "chk-1": true }
    readMaterials: {}, // { "fileName": true }
    _meta: {
      updatedAt: 0,
      examDateUpdatedAt: 0,
      essayUpdatedAt: 0,
      completedTasksTs: {},
      removedWrongIds: []
    }
  };

  let state = loadState();
  let currentView = "dashboard";
  let beginnerTab = "lessons"; // lessons | flashcards
  let activeLessonId = (window.BEGINNER_LESSONS && window.BEGINNER_LESSONS[0]?.id) || "lesson-1";
  let flashcardCat = "ALL";
  let revealedCards = {};
  let planPhaseFilter = "ALL";
  let caseEssayTab = "cases"; // cases | essay
  let revealedSubQs = {};
  let materialSearch = "";

  // 刷题运行时状态
  let quizState = {
    mode: "practice", // practice | study | mock
    scope: "BEGINNER", // ALL | BEGINNER | WRONG | BOOKMARK | <category>
    list: [],
    index: 0,
    mockAnswers: {},
    mockSubmitted: false,
    mockTimerId: null,
    mockSecondsLeft: 0,
    mockDurationSec: 40 * 60
  };

  // 论文计时器与审核报告缓存
  let essayTimerId = null;
  let essaySecondsLeft = 120 * 60;
  let essayTimerRunning = false;
  let lastAuditReport = null;
  let essayYearFilter = "ALL"; // ALL | 2026 | 2025 | 2024 | 经典
  let essayDomainFilter = "ALL";
  let essayTopicSearch = "";

  // 跨端同步与安卓端检测
  const ANDROID_APK_URL = "https://github.com/w13579xw/ruankao-architect/releases/latest/download/ruankao-architect.apk";
  let syncModalTab = "cloud"; // cloud | link | mobile
  let cloudSyncTimer = null;
  let isCloudSyncing = false;
  let syncPlanOnlyMode = true;
  let generatedEncryptedPair = null; // { code, pin, expiresAtStr }

  function isAndroidApp() {
    return !!(window.AndroidBridge || /RuankaoAndroidApp/i.test(navigator.userAgent || ""));
  }

  function copyTextSafe(text, successMsg) {
    if (window.AndroidBridge && typeof window.AndroidBridge.copyText === "function") {
      window.AndroidBridge.copyText(text);
      if (successMsg) showToast(successMsg);
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        if (successMsg) showToast(successMsg);
      }).catch(() => showToast("请长按手动复制"));
    } else {
      showToast("请手动复制");
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        _meta: { ...structuredClone(defaultState._meta), ...(parsed._meta || {}) }
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState(triggerCloud = true) {
    try {
      if (!state._meta) state._meta = structuredClone(defaultState._meta);
      state._meta.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (triggerCloud) scheduleCloudAutoSync();
    } catch (e) {
      console.warn("Save failed:", e);
    }
  }

  function updateSyncStatusBadge(text) {
    const el = document.getElementById("sidebarSyncStatus");
    if (el) el.textContent = text;
  }

  function scheduleCloudAutoSync() {
    if (!window.RK_SYNC) return;
    const cfg = window.RK_SYNC.loadSyncConfig();
    if (!cfg.token || !cfg.autoSync) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      runCloudSync(true);
    }, 2200);
  }

  async function runCloudSync(silent = false) {
    if (!window.RK_SYNC || isCloudSyncing) return;
    const cfg = window.RK_SYNC.loadSyncConfig();
    if (!cfg.token) return;
    isCloudSyncing = true;
    updateSyncStatusBadge("🔄 正在与云端同步...");
    try {
      const { mergedState, cfg: nextCfg } = await window.RK_SYNC.syncWithGist(state, cfg);
      state = mergedState;
      saveState(false);
      updateGlobalCounters();
      updateSyncStatusBadge(`🟢 云端已同步 · ${nextCfg.lastSyncAt}`);
      if (!silent) {
        showToast("☁️ 双向同步成功！手机与电脑进度已保持一致");
      }
      // 刷新当前视图与弹窗（如果正打开）
      if (currentView === "dashboard") renderDashboard();
      else if (currentView === "plan") renderPlan();
      else if (currentView === "beginner") renderBeginner();
      else if (currentView === "materials") renderMaterials();
      if (document.getElementById("syncModalOverlay")?.classList.contains("show")) {
        renderSyncModal();
      }
    } catch (err) {
      updateSyncStatusBadge("⚠️ 云端同步失败，点此重试");
      if (!silent) showToast("❌ 同步失败：" + (err.message || err));
    } finally {
      isCloudSyncing = false;
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getDaysLeft() {
    const target = new Date(state.examDate + "T09:00:00");
    const now = new Date();
    const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }

  function getAllTasks() {
    const tasks = [];
    (window.STUDY_PHASES || []).forEach(phase => {
      phase.weeks.forEach(w => {
        w.tasks.forEach(t => {
          tasks.push({ ...t, week: w.week, weekTitle: w.title, phaseId: phase.id, phaseTitle: phase.badge });
        });
      });
    });
    return tasks;
  }

  function updateGlobalCounters() {
    const days = getDaysLeft();
    const sideEl = document.getElementById("sidebarDaysLeft");
    const mobEl = document.getElementById("mobileDaysLeft");
    const qCountEl = document.getElementById("navQuizCount");
    if (sideEl) sideEl.textContent = days;
    if (mobEl) mobEl.textContent = `${days}天`;
    if (qCountEl) qCountEl.textContent = ALL_QUESTIONS.length;
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  // ==================== 路由切换 ====================
  function switchView(viewName) {
    currentView = viewName;
    document.querySelectorAll(".nav-item, .mtab-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("show");

    if (viewName === "dashboard") renderDashboard();
    else if (viewName === "beginner") renderBeginner();
    else if (viewName === "plan") renderPlan();
    else if (viewName === "quiz") {
      if (quizState.list.length === 0) rebuildQuizList();
      renderQuiz();
    } else if (viewName === "case-essay") renderCaseEssay();
    else if (viewName === "materials") renderMaterials();

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ==================== 视图 1：备考总览 ====================
  function renderDashboard() {
    const el = document.getElementById("view-dashboard");
    const allTasks = getAllTasks();
    const doneTasks = allTasks.filter(t => state.completedTasks[t.id]).length;
    const planPct = allTasks.length ? Math.round((doneTasks / allTasks.length) * 100) : 0;

    const answeredList = Object.values(state.answers);
    const correctCount = answeredList.filter(a => a.correct).length;
    const acc = answeredList.length ? Math.round((correctCount / answeredList.length) * 100) : 0;

    const masteredCount = Object.keys(state.masteredCards).filter(k => state.masteredCards[k]).length;
    const totalCards = (window.FLASHCARDS || []).length;

    const today = getTodayStr();
    const checkedToday = state.checkins.includes(today);
    const nextTasks = allTasks.filter(t => !state.completedTasks[t.id]).slice(0, 4);

    el.innerHTML = `
      <div class="hero-banner">
        <div>
          <h2>🎯 2027年5月 · 系统架构设计师零基础通关控制台</h2>
          <p>距离目标考试还有 <strong>${getDaysLeft()} 天</strong>（已打卡 <strong>${state.checkins.length}</strong> 天）。软件工程（20分）+ 架构设计（20分）占综合知识半壁江山，零基础请先完成「阶段0扫盲」再按周推进！</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-white" id="btnCheckinToday">
            ${checkedToday ? "✅ 今日已打卡" : "🔥 今日学习打卡"}
          </button>
          <button class="btn btn-glass" id="btnQuickBeginner">🧭 先看零基础扫盲</button>
          <button class="btn btn-glass" id="btnQuickQuiz">✍️ 刷软工入门题</button>
        </div>
      </div>

      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-label"><span>25周计划进度</span><span>📅</span></div>
          <div class="stat-value">${planPct}%</div>
          <div class="progress-track" style="margin:6px 0;"><div class="progress-fill" style="width:${planPct}%"></div></div>
          <div class="stat-hint">已完成 ${doneTasks} / ${allTasks.length} 项学习任务</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>累计刷题正确率</span><span>✍️</span></div>
          <div class="stat-value">${acc}%</div>
          <div class="stat-hint">已刷 ${answeredList.length} / ${ALL_QUESTIONS.length} 题（答对 ${correctCount} 题）</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>待消灭错题</span><span>🎯</span></div>
          <div class="stat-value" style="color:${state.wrongIds.length ? 'var(--danger)' : 'var(--success)'}">${state.wrongIds.length}</div>
          <div class="stat-hint">${state.wrongIds.length ? '点击刷题中心切换错题本消灭它们' : '目前0错题，继续保持！'}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>易混淆抽认卡</span><span>🃏</span></div>
          <div class="stat-value">${masteredCount}/${totalCards}</div>
          <div class="stat-hint">已读扫盲课 ${Object.keys(state.readLessons).filter(k => state.readLessons[k]).length}/${(window.BEGINNER_LESSONS || []).length} 节</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">
            <span>🚀 接下来推荐完成的任务</span>
            <button class="btn btn-secondary btn-sm" id="btnGoPlan">查看完整25周计划</button>
          </div>
          ${nextTasks.length ? `
            <div class="task-list">
              ${nextTasks.map(t => `
                <label class="task-row" data-dash-task="${t.id}">
                  <input type="checkbox" ${state.completedTasks[t.id] ? "checked" : ""} />
                  <div class="task-text">
                    <span class="badge badge-blue" style="margin-right:6px;">第${t.week}周</span>
                    ${escapeHtml(t.text)}
                  </div>
                  <span class="task-mins">约${t.mins}分</span>
                </label>
              `).join("")}
            </div>
          ` : `<p style="color:var(--success);font-weight:600;">🎉 恭喜！你已完成全部 25 周学习计划！</p>`}

          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div style="font-size:13px;color:var(--text-secondary);">
              目标考试日期：<input type="date" id="examDateInput" value="${state.examDate}" class="select-input" style="padding:4px 8px;margin-left:6px;" />
            </div>
            <button class="btn btn-primary btn-sm" id="btnStartMiniMock">⏱️ 25题限时小模考</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>📊 综合知识 75 分考点权重（45分及格）</span>
            <span class="badge badge-amber">软工+架构 = 40分</span>
          </div>
          <div>
            ${(window.EXAM_BLUEPRINT || []).slice(0, 10).map(bp => `
              <div class="bp-row" title="${escapeHtml(bp.desc)}">
                <div class="bp-name">${escapeHtml(bp.name)}</div>
                <div class="bp-bar-bg">
                  <div class="bp-bar-fg" style="width:${(bp.score / 20) * 100}%;background:${bp.color}"></div>
                </div>
                <div class="bp-score">${bp.score}分</div>
              </div>
            `).join("")}
          </div>
          <p style="font-size:12.5px;color:var(--text-muted);margin-top:8px;">
            💡 策略提示：把软件工程(20) + 架构设计(20) + 数据库(4) + 网络(4) + 英语(5) + 知识产权(2) 吃透，就能稳稳拿下 45+ 及格线！
          </p>
        </div>
      </div>
    `;

    el.querySelector("#btnCheckinToday")?.addEventListener("click", () => {
      if (!state.checkins.includes(today)) {
        state.checkins.push(today);
        saveState();
        showToast("🔥 打卡成功！坚持就是胜利！");
        renderDashboard();
      } else {
        showToast("今天已经打过卡啦，继续加油！");
      }
    });
    el.querySelector("#btnQuickBeginner")?.addEventListener("click", () => switchView("beginner"));
    el.querySelector("#btnQuickQuiz")?.addEventListener("click", () => {
      quizState.mode = "practice";
      quizState.scope = "BEGINNER";
      rebuildQuizList();
      switchView("quiz");
    });
    el.querySelector("#btnGoPlan")?.addEventListener("click", () => switchView("plan"));
    el.querySelector("#btnStartMiniMock")?.addEventListener("click", () => {
      switchView("quiz");
      startMockExam(25, 40);
    });
    el.querySelector("#examDateInput")?.addEventListener("change", (e) => {
      if (e.target.value) {
        state.examDate = e.target.value;
        if (!state._meta) state._meta = structuredClone(defaultState._meta);
        state._meta.examDateUpdatedAt = Date.now();
        saveState();
        updateGlobalCounters();
        renderDashboard();
        showToast("已更新目标考试日期");
      }
    });
    el.querySelectorAll("[data-dash-task]").forEach(row => {
      const cb = row.querySelector("input");
      cb.addEventListener("change", () => {
        const tid = row.dataset.dashTask;
        state.completedTasks[tid] = cb.checked;
        if (!state._meta) state._meta = structuredClone(defaultState._meta);
        if (!state._meta.completedTasksTs) state._meta.completedTasksTs = {};
        state._meta.completedTasksTs[tid] = Date.now();
        saveState();
        showToast(cb.checked ? "✅ 已完成该学习任务！" : "已取消勾选");
        renderDashboard();
      });
    });
  }

  // ==================== 视图 2：零基础扫盲与抽认卡 ====================
  function renderBeginner() {
    const el = document.getElementById("view-beginner");
    const lessons = window.BEGINNER_LESSONS || [];
    const cards = window.FLASHCARDS || [];
    const currentLesson = lessons.find(l => l.id === activeLessonId) || lessons[0];

    let bodyHtml = "";
    if (beginnerTab === "lessons" && currentLesson) {
      const isRead = !!state.readLessons[currentLesson.id];
      bodyHtml = `
        <div class="lesson-layout">
          <div class="lesson-nav">
            ${lessons.map(l => `
              <button class="lesson-nav-item ${l.id === currentLesson.id ? 'active' : ''}" data-lesson-id="${l.id}">
                <div class="lesson-nav-tag">${escapeHtml(l.tag)} ${state.readLessons[l.id] ? '✅' : ''}</div>
                <div class="lesson-nav-title">${escapeHtml(l.title)}</div>
              </button>
            `).join("")}
          </div>
          <article class="card lesson-article">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="badge badge-blue">${escapeHtml(currentLesson.tag)} · 预计阅读 ${escapeHtml(currentLesson.readTime)}</span>
              <button class="btn ${isRead ? 'btn-success' : 'btn-secondary'} btn-sm" id="btnToggleLessonRead">
                ${isRead ? '✅ 已学完本课' : '⬜ 标记本课已学完'}
              </button>
            </div>
            <h3>${escapeHtml(currentLesson.title)}</h3>
            <div class="lesson-summary">💡 <strong>大白话导读：</strong>${escapeHtml(currentLesson.summary)}</div>
            ${currentLesson.blocks.map(b => renderLessonBlock(b)).join("")}
            <div style="margin-top:24px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <button class="btn btn-secondary" id="btnGoFlashcards">🃏 去背易混淆抽认卡</button>
              <button class="btn btn-primary" id="btnPracticeAfterLesson">✍️ 趁热打铁：去刷零基础软工/架构题</button>
            </div>
          </article>
        </div>
      `;
    } else {
      const cats = ["ALL", ...new Set(cards.map(c => c.category))];
      const filtered = flashcardCat === "ALL" ? cards : cards.filter(c => c.category === flashcardCat);
      const mastered = cards.filter(c => state.masteredCards[c.id]).length;

      bodyHtml = `
        <div class="card" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div class="tabs" style="margin-bottom:0;">
            ${cats.map(cat => `
              <button class="tab-btn ${flashcardCat === cat ? 'active' : ''}" data-fc-cat="${cat}">
                ${cat === "ALL" ? `全部 (${cards.length})` : cat}
              </button>
            `).join("")}
          </div>
          <div style="font-size:13.5px;font-weight:600;color:var(--success);">
            已掌握：${mastered} / ${cards.length} 张（点击卡片翻转查看解析）
          </div>
        </div>
        <div class="flashcard-grid">
          ${filtered.map(c => {
            const isOpen = !!revealedCards[c.id];
            const isMastered = !!state.masteredCards[c.id];
            return `
              <div class="flashcard ${isMastered ? 'mastered' : ''}" data-fc-id="${c.id}">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="badge badge-blue">${escapeHtml(c.category)}</span>
                    ${isMastered ? '<span class="badge badge-green">已掌握</span>' : '<span class="badge badge-gray">点击翻面</span>'}
                  </div>
                  <div class="fc-front">${escapeHtml(c.front)}</div>
                  ${isOpen ? `<div class="fc-back">${c.back}</div>` : `<div style="font-size:13px;color:var(--text-muted);margin-top:16px;">👆 先在脑中回想区别，再点击查看标准对比</div>`}
                </div>
                <div class="fc-footer">
                  <span>${isOpen ? '点击收起' : '点击展开答案'}</span>
                  <button class="btn btn-sm ${isMastered ? 'btn-secondary' : 'btn-primary'}" data-fc-master="${c.id}">
                    ${isMastered ? '取消掌握' : '✓ 标记已掌握'}
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    el.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">🧭 零基础软件工程扫盲课堂</h1>
          <p class="page-subtitle">专为没有软件工程背景的同学打造：先用大白话听懂核心概念，再刷题事半功倍。</p>
        </div>
      </div>
      <div class="plan-mobile-bar">
        <div>
          <strong style="font-size:14px;">📱 复习计划导出 & 电脑/手机信息同步</strong>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;">支持导入手机系统日历提醒、导出离线计划清单，以及通过私有云/口令在电脑与安卓 App 间双向同步进度。</div>
        </div>
        <div class="plan-mobile-bar-actions">
          ${!isAndroidApp() ? `<a class="btn btn-primary btn-sm" href="${ANDROID_APK_URL}" target="_blank" rel="noopener">🤖 下载安卓安装包 (.apk)</a>` : ''}
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadICS">📅 导入手机日历(.ics)</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadHTML">📄 下载离线计划表</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadMD">📝 导出Markdown</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanOpenSync">☁️ 手机/电脑同步</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${beginnerTab === 'lessons' ? 'active' : ''}" data-btab="lessons">📖 6堂核心扫盲课</button>
        <button class="tab-btn ${beginnerTab === 'flashcards' ? 'active' : ''}" data-btab="flashcards">🃏 18张易混淆抽认卡（取材自官方易混淆PDF）</button>
      </div>
      ${bodyHtml}
    `;

    el.querySelectorAll("[data-btab]").forEach(btn => {
      btn.addEventListener("click", () => {
        beginnerTab = btn.dataset.btab;
        renderBeginner();
      });
    });
    el.querySelectorAll("[data-lesson-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeLessonId = btn.dataset.lessonId;
        renderBeginner();
      });
    });
    el.querySelector("#btnToggleLessonRead")?.addEventListener("click", () => {
      state.readLessons[currentLesson.id] = !state.readLessons[currentLesson.id];
      saveState();
      showToast(state.readLessons[currentLesson.id] ? "✅ 已标记本课学完！" : "已取消标记");
      renderBeginner();
    });
    el.querySelector("#btnGoFlashcards")?.addEventListener("click", () => {
      beginnerTab = "flashcards";
      renderBeginner();
    });
    el.querySelector("#btnPracticeAfterLesson")?.addEventListener("click", () => {
      quizState.mode = "practice";
      quizState.scope = "BEGINNER";
      rebuildQuizList();
      switchView("quiz");
    });
    el.querySelectorAll("[data-fc-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        flashcardCat = btn.dataset.fcCat;
        renderBeginner();
      });
    });
    el.querySelectorAll("[data-fc-id]").forEach(card => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-fc-master]")) return;
        const id = card.dataset.fcId;
        revealedCards[id] = !revealedCards[id];
        renderBeginner();
      });
    });
    el.querySelectorAll("[data-fc-master]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.fcMaster;
        state.masteredCards[id] = !state.masteredCards[id];
        saveState();
        renderBeginner();
      });
    });
  }

  function renderLessonBlock(b) {
    if (b.type === "steps") {
      return `
        <div class="lesson-block">
          <h4>${escapeHtml(b.heading)}</h4>
          <div class="step-list">
            ${b.items.map(it => `<div class="step-item"><strong>${escapeHtml(it.title)}</strong><p>${escapeHtml(it.desc)}</p></div>`).join("")}
          </div>
        </div>
      `;
    }
    if (b.type === "bullets") {
      return `
        <div class="lesson-block">
          <h4>${escapeHtml(b.heading)}</h4>
          <ul class="bullet-list">
            ${b.items.map(it => `<li>${it}</li>`).join("")}
          </ul>
        </div>
      `;
    }
    if (b.type === "table") {
      return `
        <div class="lesson-block">
          <h4>${escapeHtml(b.heading)}</h4>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr>${b.headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${b.rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
    return "";
  }

  // ==================== 视图 3：25周学习计划 ====================
  function renderPlan() {
    const el = document.getElementById("view-plan");
    const phases = window.STUDY_PHASES || [];
    const allTasks = getAllTasks();
    const doneTasks = allTasks.filter(t => state.completedTasks[t.id]).length;
    const pct = allTasks.length ? Math.round((doneTasks / allTasks.length) * 100) : 0;

    const visiblePhases = planPhaseFilter === "ALL" ? phases : phases.filter(p => p.id === planPhaseFilter);

    el.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📅 25周零基础科学备考计划</h1>
          <p class="page-subtitle">在 51CTO 16周官方打卡表基础上前置 3 周零基础扫盲 + 后置 6 周案例论文冲刺，精准对应你的本地 PDF 资料。</p>
        </div>
        <div style="min-width:220px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:5px;">
            <span>总完成度</span><span>${doneTasks}/${allTasks.length} (${pct}%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      </div>

      <div class="plan-mobile-bar">
        <div>
          <strong style="font-size:14px;">📱 复习计划导出 & 电脑/手机信息同步</strong>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;">支持导入手机系统日历提醒、导出离线计划清单，以及通过私有云/口令在电脑与安卓 App 间双向同步进度。</div>
        </div>
        <div class="plan-mobile-bar-actions">
          ${!isAndroidApp() ? `<a class="btn btn-primary btn-sm" href="${ANDROID_APK_URL}" target="_blank" rel="noopener">🤖 下载安卓安装包 (.apk)</a>` : ''}
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadICS">📅 导入手机日历(.ics)</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadHTML">📄 下载离线计划表</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadMD">📝 导出Markdown</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanOpenSync">☁️ 手机/电脑同步</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${planPhaseFilter === 'ALL' ? 'active' : ''}" data-pfilter="ALL">全部 4 阶段（25周）</button>
        ${phases.map(p => `
          <button class="tab-btn ${planPhaseFilter === p.id ? 'active' : ''}" data-pfilter="${p.id}">
            ${escapeHtml(p.badge)}
          </button>
        `).join("")}
      </div>

      ${visiblePhases.map(phase => `
        <div class="phase-banner" style="border-left-color:${phase.color}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="badge badge-blue">${escapeHtml(phase.badge)} · ${escapeHtml(phase.weeksRange)}</span>
          </div>
          <h3 style="font-size:18px;font-weight:800;margin:6px 0 4px;">${escapeHtml(phase.title)}</h3>
          <p style="font-size:13.5px;color:var(--text-secondary);">🎯 阶段目标：${escapeHtml(phase.goal)}</p>
        </div>

        ${phase.weeks.map(w => {
          const wDone = w.tasks.filter(t => state.completedTasks[t.id]).length;
          return `
            <div class="week-card">
              <div class="week-header">
                <div>
                  <div class="week-title">第 ${w.week} 周 · ${escapeHtml(w.title)} ${wDone === w.tasks.length ? '✅' : ''}</div>
                  <div class="week-focus">${escapeHtml(w.focus)}</div>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                  <span class="badge ${wDone === w.tasks.length ? 'badge-green' : 'badge-gray'}">${wDone}/${w.tasks.length} 完成</span>
                  <button class="btn btn-secondary btn-sm" data-week-quiz="${escapeHtml(w.quizCategory)}">✍️ 刷对应专题题</button>
                </div>
              </div>
              <div class="week-materials">
                ${w.materials.map(m => `<span class="material-chip">📄 ${escapeHtml(m.replace("51CTO/", ""))}</span>`).join("")}
              </div>
              <div class="task-list">
                ${w.tasks.map(t => `
                  <label class="task-row ${state.completedTasks[t.id] ? 'done' : ''}" data-task-id="${t.id}">
                    <input type="checkbox" ${state.completedTasks[t.id] ? 'checked' : ''} />
                    <span class="task-text">${escapeHtml(t.text)}</span>
                    <span class="task-mins">约 ${t.mins} 分钟</span>
                  </label>
                `).join("")}
              </div>
            </div>
          `;
        }).join("")}
      `).join("")}
    `;

    el.querySelectorAll("[data-pfilter]").forEach(btn => {
      btn.addEventListener("click", () => {
        planPhaseFilter = btn.dataset.pfilter;
        renderPlan();
      });
    });

    el.querySelectorAll("[data-task-id]").forEach(row => {
      const cb = row.querySelector("input");
      cb.addEventListener("change", () => {
        const tid = row.dataset.taskId;
        state.completedTasks[tid] = cb.checked;
        if (!state._meta) state._meta = structuredClone(defaultState._meta);
        if (!state._meta.completedTasksTs) state._meta.completedTasksTs = {};
        state._meta.completedTasksTs[tid] = Date.now();
        saveState();
        renderPlan();
      });
    });

    el.querySelector("#btnPlanDownloadICS")?.addEventListener("click", () => {
      if (!window.RK_SYNC) return;
      const ics = window.RK_SYNC.generateStudyPlanICS(phases, state.examDate, state.completedTasks);
      window.RK_SYNC.triggerDownload(`软考系统架构师25周计划_${state.examDate}.ics`, ics, "text/calendar;charset=utf-8");
      showToast("📅 已下载日历文件(.ics)，在手机上点击即可一键导入系统日历！");
    });
    el.querySelector("#btnPlanDownloadHTML")?.addEventListener("click", () => {
      if (!window.RK_SYNC) return;
      const htmlDoc = window.RK_SYNC.generateStudyPlanHTML(phases, state.examDate, state.completedTasks);
      window.RK_SYNC.triggerDownload(`软考系统架构师25周复习计划表.html`, htmlDoc, "text/html;charset=utf-8");
      showToast("📄 已下载离线计划表（支持微信/手机浏览器直接看或打印PDF）");
    });
    el.querySelector("#btnPlanDownloadMD")?.addEventListener("click", () => {
      if (!window.RK_SYNC) return;
      const md = window.RK_SYNC.generateStudyPlanMarkdown(phases, state.examDate, state.completedTasks);
      window.RK_SYNC.triggerDownload(`软考系统架构师25周复习计划表.md`, md, "text/markdown;charset=utf-8");
      showToast("📝 已导出 Markdown 清单，可直接导入备忘录 / Notion / Obsidian");
    });
    el.querySelector("#btnPlanOpenSync")?.addEventListener("click", () => openSyncModal("cloud"));

    el.querySelectorAll("[data-week-quiz]").forEach(btn => {
      btn.addEventListener("click", () => {
        stopMockTimer();
        quizState.mode = "practice";
        quizState.scope = btn.dataset.weekQuiz || "ALL";
        rebuildQuizList();
        switchView("quiz");
      });
    });
  }

  // ==================== 视图 4：刷题与模考引擎 ====================
  function getCategories() {
    return [...new Set(ALL_QUESTIONS.map(q => q.category))];
  }

  function rebuildQuizList(shuffle = false) {
    let list = [];
    if (quizState.scope === "ALL") list = [...ALL_QUESTIONS];
    else if (quizState.scope === "BEGINNER") list = ALL_QUESTIONS.filter(q => q.beginner);
    else if (quizState.scope === "WRONG") list = ALL_QUESTIONS.filter(q => state.wrongIds.includes(q.id));
    else if (quizState.scope === "BOOKMARK") list = ALL_QUESTIONS.filter(q => state.bookmarks.includes(q.id));
    else list = ALL_QUESTIONS.filter(q => q.category === quizState.scope);

    if (shuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    quizState.list = list;
    quizState.index = 0;
  }

  function stopMockTimer() {
    if (quizState.mockTimerId) {
      clearInterval(quizState.mockTimerId);
      quizState.mockTimerId = null;
    }
  }

  function startMockExam(count = 25, minutes = 40) {
    stopMockTimer();
    const pool = [...ALL_QUESTIONS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    quizState.mode = "mock";
    quizState.list = pool.slice(0, Math.min(count, pool.length));
    quizState.index = 0;
    quizState.mockAnswers = {};
    quizState.mockSubmitted = false;
    quizState.mockDurationSec = minutes * 60;
    quizState.mockSecondsLeft = minutes * 60;

    quizState.mockTimerId = setInterval(() => {
      quizState.mockSecondsLeft--;
      const tEl = document.getElementById("mockTimerDisplay");
      if (tEl) tEl.textContent = formatSec(quizState.mockSecondsLeft);
      if (quizState.mockSecondsLeft <= 0) {
        submitMockExam();
      }
    }, 1000);

    renderQuiz();
    showToast(`⏱️ 模考开始：共 ${quizState.list.length} 题，限时 ${minutes} 分钟！`);
  }

  function submitMockExam() {
    stopMockTimer();
    quizState.mockSubmitted = true;
    // 将模考结果同步记录到错题本和答题统计
    quizState.list.forEach(q => {
      const choice = quizState.mockAnswers[q.id];
      if (choice !== undefined) {
        const isCorrect = choice === q.answer;
        state.answers[q.id] = { choice, correct: isCorrect };
        if (!isCorrect && !state.wrongIds.includes(q.id)) state.wrongIds.push(q.id);
      }
    });
    saveState();
    renderQuiz();
  }

  function formatSec(sec) {
    const s = Math.max(0, sec);
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
  }

  function answerQuestion(q, optIdx) {
    if (quizState.mode === "mock") {
      if (quizState.mockSubmitted) return;
      quizState.mockAnswers[q.id] = optIdx;
      renderQuiz();
      return;
    }
    if (quizState.mode === "study") return;

    const isCorrect = optIdx === q.answer;
    state.answers[q.id] = { choice: optIdx, correct: isCorrect, ts: Date.now() };
    if (!isCorrect) {
      if (!state.wrongIds.includes(q.id)) state.wrongIds.push(q.id);
      if (state._meta?.removedWrongIds) {
        state._meta.removedWrongIds = state._meta.removedWrongIds.filter(id => id !== q.id);
      }
    }
    saveState();
    renderQuiz();
  }

  function renderQuiz() {
    const el = document.getElementById("view-quiz");
    const cats = getCategories();

    const toolbarHtml = `
      <div class="page-header">
        <div>
          <h1 class="page-title">✍️ 刷题与模拟考试中心</h1>
          <p class="page-subtitle">题库取材自《经典100题》《2022年11月真题》《英语真题》，每题均配有零基础白话解析。支持快捷键 A/B/C/D 或 1-4、←/→ 切题。</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${quizState.mode === "mock" ? `
            <span class="badge badge-amber" style="font-size:14px;padding:7px 14px;">⏱️ 剩余 <strong id="mockTimerDisplay">${formatSec(quizState.mockSecondsLeft)}</strong></span>
            ${!quizState.mockSubmitted ? `<button class="btn btn-success btn-sm" id="btnSubmitMock">交卷评分</button>` : ''}
            <button class="btn btn-secondary btn-sm" id="btnExitMock">退出模考</button>
          ` : `
            <button class="btn btn-primary btn-sm" id="btnMock25">⏱️ 25题小模考 (40分)</button>
            <button class="btn btn-secondary btn-sm" id="btnMock50">📝 50题大模考 (80分)</button>
            <button class="btn btn-secondary btn-sm" id="btnMock75">🏆 75题全真模考 (150分)</button>
          `}
        </div>
      </div>

      ${quizState.mode !== "mock" ? `
        <div class="quiz-toolbar">
          <div class="quiz-filters">
            <select class="select-input" id="quizScopeSelect">
              <option value="BEGINNER" ${quizState.scope === 'BEGINNER' ? 'selected' : ''}>🌟 零基础入门必刷 (${ALL_QUESTIONS.filter(q => q.beginner).length}题)</option>
              <option value="ALL" ${quizState.scope === 'ALL' ? 'selected' : ''}>📚 全部题库 (${ALL_QUESTIONS.length}题)</option>
              <option value="WRONG" ${quizState.scope === 'WRONG' ? 'selected' : ''}>❌ 我的错题本 (${state.wrongIds.length}题)</option>
              <option value="BOOKMARK" ${quizState.scope === 'BOOKMARK' ? 'selected' : ''}>⭐ 我的收藏夹 (${state.bookmarks.length}题)</option>
              <optgroup label="按考试章节专项刷题">
                ${cats.map(c => `<option value="${escapeHtml(c)}" ${quizState.scope === c ? 'selected' : ''}>${escapeHtml(c)} (${ALL_QUESTIONS.filter(q => q.category === c).length}题)</option>`).join("")}
              </optgroup>
            </select>

            <button class="tab-btn ${quizState.mode === 'practice' ? 'active' : ''}" id="btnModePractice">做题模式</button>
            <button class="tab-btn ${quizState.mode === 'study' ? 'active' : ''}" id="btnModeStudy">📖 背题模式（直接看解析）</button>
            <button class="btn btn-secondary btn-sm" id="btnShuffleQuiz">🔀 随机打乱</button>
          </div>
          <div>
            <button class="btn btn-danger-soft btn-sm" id="btnResetQuizProgress">重置做题记录</button>
          </div>
        </div>
      ` : ''}
    `;

    // 模考交卷报告
    let mockReportHtml = "";
    if (quizState.mode === "mock" && quizState.mockSubmitted) {
      const total = quizState.list.length;
      const right = quizState.list.filter(q => quizState.mockAnswers[q.id] === q.answer).length;
      const score75 = Math.round((right / total) * 75);
      const passed = score75 >= 45;
      mockReportHtml = `
        <div class="card" style="margin-bottom:18px;border-left:5px solid ${passed ? 'var(--success)' : 'var(--danger)'}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <h3 style="font-size:20px;font-weight:800;">${passed ? '🎉 恭喜通过软考及格线！' : '💪 继续加油，离及格线很近了！'}</h3>
              <p style="font-size:14px;color:var(--text-secondary);margin-top:4px;">
                本次答对 <strong>${right} / ${total}</strong> 题，折合 75 分制得分：<strong style="font-size:18px;color:${passed ? 'var(--success)' : 'var(--danger)'}">${score75} 分</strong>（及格线 45 分）。错题已自动加入你的错题本，下方可逐题复盘解析。
              </p>
            </div>
            <button class="btn btn-primary btn-sm" id="btnRetryMock">再来一套模考</button>
          </div>
        </div>
      `;
    }

    if (quizState.list.length === 0) {
      el.innerHTML = toolbarHtml + `
        <div class="card" style="text-align:center;padding:48px 20px;">
          <div style="font-size:38px;margin-bottom:10px;">🎉</div>
          <h3 style="margin-bottom:6px;">当前筛选下暂无题目</h3>
          <p style="color:var(--text-secondary);font-size:14px;margin-bottom:16px;">错题本或收藏夹为空！切换其他章节继续刷题吧。</p>
          <button class="btn btn-primary" id="btnBackAllQuiz">切换到零基础入门必刷</button>
        </div>
      `;
      bindQuizEvents(el);
      return;
    }

    const q = quizState.list[quizState.index];
    const isBookmarked = state.bookmarks.includes(q.id);
    const isWrongBook = state.wrongIds.includes(q.id);

    let userChoice = undefined;
    let showResult = false;
    if (quizState.mode === "mock") {
      userChoice = quizState.mockAnswers[q.id];
      showResult = quizState.mockSubmitted;
    } else if (quizState.mode === "study") {
      userChoice = q.answer;
      showResult = true;
    } else {
      userChoice = state.answers[q.id]?.choice;
      showResult = userChoice !== undefined;
    }

    const isCorrect = userChoice === q.answer;

    el.innerHTML = toolbarHtml + mockReportHtml + `
      <div class="quiz-layout">
        <div class="question-card">
          <div class="q-meta">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="badge badge-blue">第 ${quizState.index + 1} / ${quizState.list.length} 题</span>
              <span class="badge badge-gray">${escapeHtml(q.category)}</span>
              <span class="badge badge-gray">${escapeHtml(q.source)}</span>
              ${q.beginner ? '<span class="badge badge-amber">零基础必会</span>' : ''}
            </div>
            <div style="display:flex;gap:6px;">
              ${isWrongBook && quizState.mode !== 'mock' ? `<button class="btn btn-secondary btn-sm" id="btnRemoveWrong">✓ 移出错题本</button>` : ''}
              <button class="btn btn-secondary btn-sm" id="btnToggleBookmark">${isBookmarked ? '⭐ 已收藏' : '☆ 收藏'}</button>
            </div>
          </div>

          <div class="q-stem">${escapeHtml(q.question)}</div>

          <div class="options-list">
            ${q.options.map((opt, idx) => {
              let cls = "option-btn";
              if (quizState.mode === "mock" && !quizState.mockSubmitted) {
                if (userChoice === idx) cls += " selected";
              } else if (showResult) {
                if (idx === q.answer) cls += " correct";
                else if (idx === userChoice && idx !== q.answer) cls += " wrong";
              }
              return `
                <button class="${cls}" data-opt-idx="${idx}" ${showResult && quizState.mode !== 'mock' ? 'disabled' : ''}>
                  <span class="option-letter">${LETTERS[idx]}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `;
            }).join("")}
          </div>

          ${showResult ? `
            <div class="explanation-box ${!isCorrect && quizState.mode !== 'study' ? 'is-wrong' : ''}">
              <div class="exp-title">
                <span>${quizState.mode === 'study' ? `📖 标准答案：${LETTERS[q.answer]}` : (isCorrect ? `✅ 回答正确！答案：${LETTERS[q.answer]}` : `❌ 回答错误（你的选择：${userChoice !== undefined ? LETTERS[userChoice] : '未答'}，正确答案：${LETTERS[q.answer]}）`)}</span>
                <span class="badge badge-blue">考点：${escapeHtml(q.point)}</span>
              </div>
              <div>${escapeHtml(q.explanation)}</div>
            </div>
          ` : ''}

          <div class="q-nav-bar">
            <button class="btn btn-secondary" id="btnPrevQ" ${quizState.index === 0 ? 'disabled' : ''}>← 上一题</button>
            <div class="desktop-only" style="font-size:12.5px;color:var(--text-muted);">快捷键：A-D 答题，← / → 切题</div>
            <button class="btn btn-primary" id="btnNextQ" ${quizState.index === quizState.list.length - 1 ? 'disabled' : ''}>下一题 →</button>
          </div>
        </div>

        <aside class="sheet-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:14px;">答题卡 (${quizState.list.length}题)</strong>
            <span style="font-size:12px;color:var(--text-muted);">点击题号跳转</span>
          </div>
          <div class="sheet-grid">
            ${quizState.list.map((item, i) => {
              let cls = "sheet-dot";
              if (i === quizState.index) cls += " current";
              if (quizState.mode === "mock") {
                const mc = quizState.mockAnswers[item.id];
                if (quizState.mockSubmitted) {
                  if (mc === item.answer) cls += " ok";
                  else cls += " bad";
                } else if (mc !== undefined) {
                  cls += " answered";
                }
              } else if (quizState.mode === "practice") {
                const ans = state.answers[item.id];
                if (ans) cls += ans.correct ? " ok" : " bad";
              }
              return `<button class="${cls}" data-jump-idx="${i}">${i + 1}</button>`;
            }).join("")}
          </div>
        </aside>
      </div>
    `;

    bindQuizEvents(el, q);
  }

  function bindQuizEvents(el, q) {
    el.querySelector("#quizScopeSelect")?.addEventListener("change", (e) => {
      quizState.scope = e.target.value;
      rebuildQuizList();
      renderQuiz();
    });
    el.querySelector("#btnModePractice")?.addEventListener("click", () => {
      quizState.mode = "practice";
      renderQuiz();
    });
    el.querySelector("#btnModeStudy")?.addEventListener("click", () => {
      quizState.mode = "study";
      renderQuiz();
    });
    el.querySelector("#btnShuffleQuiz")?.addEventListener("click", () => {
      rebuildQuizList(true);
      renderQuiz();
      showToast("🔀 已随机打乱题目顺序");
    });
    el.querySelector("#btnResetQuizProgress")?.addEventListener("click", () => {
      if (confirm("确定清空所有刷题对错记录（不会清空学习计划和错题本收藏）吗？")) {
        state.answers = {};
        saveState();
        renderQuiz();
        showToast("已重置做题记录");
      }
    });
    el.querySelector("#btnMock25")?.addEventListener("click", () => startMockExam(25, 40));
    el.querySelector("#btnMock50")?.addEventListener("click", () => startMockExam(50, 80));
    el.querySelector("#btnMock75")?.addEventListener("click", () => startMockExam(75, 150));
    el.querySelector("#btnSubmitMock")?.addEventListener("click", () => {
      if (confirm("确定现在交卷并查看成绩报告吗？")) submitMockExam();
    });
    el.querySelector("#btnExitMock")?.addEventListener("click", () => {
      stopMockTimer();
      quizState.mode = "practice";
      rebuildQuizList();
      renderQuiz();
    });
    el.querySelector("#btnRetryMock")?.addEventListener("click", () => startMockExam(25, 40));
    el.querySelector("#btnBackAllQuiz")?.addEventListener("click", () => {
      quizState.scope = "BEGINNER";
      rebuildQuizList();
      renderQuiz();
    });

    if (q) {
      el.querySelectorAll("[data-opt-idx]").forEach(btn => {
        btn.addEventListener("click", () => answerQuestion(q, Number(btn.dataset.optIdx)));
      });
      el.querySelector("#btnToggleBookmark")?.addEventListener("click", () => {
        const idx = state.bookmarks.indexOf(q.id);
        if (idx >= 0) {
          state.bookmarks.splice(idx, 1);
          showToast("已取消收藏");
        } else {
          state.bookmarks.push(q.id);
          showToast("⭐ 已加入收藏夹");
        }
        saveState();
        renderQuiz();
      });
      el.querySelector("#btnRemoveWrong")?.addEventListener("click", () => {
        state.wrongIds = state.wrongIds.filter(id => id !== q.id);
        if (!state._meta) state._meta = structuredClone(defaultState._meta);
        if (!state._meta.removedWrongIds) state._meta.removedWrongIds = [];
        if (!state._meta.removedWrongIds.includes(q.id)) state._meta.removedWrongIds.push(q.id);
        saveState();
        showToast("✅ 太棒了！已从错题本移除");
        if (quizState.scope === "WRONG") rebuildQuizList();
        renderQuiz();
      });
      el.querySelector("#btnPrevQ")?.addEventListener("click", () => {
        if (quizState.index > 0) { quizState.index--; renderQuiz(); }
      });
      el.querySelector("#btnNextQ")?.addEventListener("click", () => {
        if (quizState.index < quizState.list.length - 1) { quizState.index++; renderQuiz(); }
      });
      el.querySelectorAll("[data-jump-idx]").forEach(btn => {
        btn.addEventListener("click", () => {
          quizState.index = Number(btn.dataset.jumpIdx);
          renderQuiz();
        });
      });
    }
  }

  // 键盘快捷键
  document.addEventListener("keydown", (e) => {
    if (currentView !== "quiz") return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    const q = quizState.list[quizState.index];
    if (!q) return;

    const key = e.key.toUpperCase();
    if (["A", "B", "C", "D"].includes(key)) {
      answerQuestion(q, LETTERS.indexOf(key));
    } else if (["1", "2", "3", "4"].includes(key)) {
      answerQuestion(q, Number(key) - 1);
    } else if (e.key === "ArrowRight") {
      if (quizState.index < quizState.list.length - 1) { quizState.index++; renderQuiz(); }
    } else if (e.key === "ArrowLeft") {
      if (quizState.index > 0) { quizState.index--; renderQuiz(); }
    }
  });

  // ==================== 视图 5：案例与论文实训 ====================
  function renderCaseEssay() {
    const el = document.getElementById("view-case-essay");
    const cases = window.CASE_STUDIES || [];
    const topics = window.ESSAY_TOPICS || [];
    const activeTopic = topics.find(t => t.id === state.essayTopicId) || topics[0];

    let bodyHtml = "";
    if (caseEssayTab === "cases") {
      bodyHtml = `
        <div class="card" style="margin-bottom:16px;background:var(--primary-soft);border-color:rgba(37,99,235,0.2);">
          <strong>💡 案例分析选做黄金策略（3题×25分=75分，45分及格）：</strong>
          第 1 题（架构设计与评估）为<strong>必答题</strong>；第 2~5 题任选 2 题，零基础强烈推荐主攻 <strong>试题二（软工建模）+ 试题四（数据库/缓存）</strong>，备选试题五（Web架构），战略性放弃试题三（嵌入式）！
        </div>
        ${cases.map(c => `
          <div class="case-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="badge badge-blue">${escapeHtml(c.year)}</span>
              <span class="badge badge-amber">${escapeHtml(c.difficulty)}</span>
            </div>
            <h3 style="font-size:17px;font-weight:800;margin-top:8px;">${escapeHtml(c.topic)}</h3>
            <div class="case-scenario"><strong>【项目背景】</strong>${escapeHtml(c.scenario)}</div>
            ${c.subQuestions.map((sq, idx) => {
              const key = `${c.id}-${idx}`;
              const open = !!revealedSubQs[key];
              return `
                <div class="subq-box">
                  <div style="font-weight:700;margin-bottom:6px;">${escapeHtml(sq.title)}</div>
                  <div style="font-size:13.5px;color:var(--text-secondary);white-space:pre-line;margin-bottom:10px;">${escapeHtml(sq.prompt)}</div>
                  <button class="btn btn-secondary btn-sm" data-subq-key="${key}">
                    ${open ? '🙈 收起参考答案与得分要点' : '👁️ 查看参考答案与零基础秒杀技巧'}
                  </button>
                  ${open ? `<div class="subq-answer">${sq.answer}</div>` : ''}
                </div>
              `;
            }).join("")}
          </div>
        `).join("")}
      `;
    } else {
      const charCount = (state.essayDraft || "").replace(/\s+/g, "").length;
      const pct = Math.min(100, Math.round((charCount / 2500) * 100));
      const savedList = state.savedEssays || [];
      const REVIEW_CHECKLIST = [
        { id: "chk-1", text: "项目起止时间在近 3 年内（2024-2026），且项目已上线运行稳定" },
        { id: "chk-2", text: "明确写出本人担任【系统架构师】角色，全文以第一人称“我”展开" },
        { id: "chk-3", text: "摘要控制在 250-380 字，包含时间+项目+职责+核心论点+上线效果" },
        { id: "chk-4", text: "单独成段精准回应题目第 2 问（标准理论定义/步骤/对比）" },
        { id: "chk-5", text: "正文第 3 部分紧扣真实业务模块展开，写出至少 1-2 个真实痛点及解决过程" },
        { id: "chk-6", text: "结尾有量化上线效果，并客观反思 1-2 点不足与后续演进方向" }
      ];

      const essayDomains = ["ALL", ...new Set(topics.map(t => t.domain).filter(Boolean))];
      const kwSearch = essayTopicSearch.trim().toLowerCase();
      const filteredTopics = topics.filter(t => {
        if (essayYearFilter !== "ALL" && t.year !== essayYearFilter) return false;
        if (essayDomainFilter !== "ALL" && t.domain !== essayDomainFilter) return false;
        if (kwSearch) {
          const hay = (t.title + " " + (t.domain || "") + " " + (t.keywords || []).join(" ")).toLowerCase();
          if (!hay.includes(kwSearch)) return false;
        }
        return true;
      });

      bodyHtml = `
        <div class="trend-banner">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <strong>📈 2024–2026 近三年系统架构设计师论文真题命题趋势（已全量收录 ${topics.length} 大主题）</strong>
            <span class="badge badge-blue">2027年5月备考风向标</span>
          </div>
          <div class="trend-grid">
            <div class="trend-item">
              <strong>1. AI 与大模型全面进入必考区</strong>
              2025–2026 连续考出 AI测试、多模态移动测试、向量数据库（RAG）、大模型幻觉治理、AIOps 智能运维，AI+工程落地已成绝对热点！
            </div>
            <div class="trend-item">
              <strong>2. 分布式高并发走向精细化</strong>
              从宏观微服务细化到具体技术实战：秒杀架构、负载均衡、分布式事务（TCC/Saga）、事件驱动（EDA）、六边形架构、云原生数据库与数据湖。
            </div>
            <div class="trend-item">
              <strong>3. 全生命周期质量与运维治理</strong>
              强调线上真实演进：性能测试与瓶颈调优、单元测试嵌入回归、软件维护与 MTTR、云上 DevOps/GitOps，备考务必准备量化数据与故障排查细节！
            </div>
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div style="display:grid;gap:16px;">
            <div class="card">
              <div class="card-title">
                <span>🔥 近三年真题与高频主题库 (${filteredTopics.length}/${topics.length})</span>
              </div>

              <div class="tabs" style="margin-bottom:10px;gap:6px;">
                ${["ALL", "2026", "2025", "2024", "经典"].map(yr => `
                  <button class="tab-btn ${essayYearFilter === yr ? 'active' : ''}" style="padding:5px 11px;font-size:12px;" data-eyear="${yr}">
                    ${yr === "ALL" ? "全部年份" : (yr === "经典" ? "⭐ 经典长青" : yr + "年真题")}
                  </button>
                `).join("")}
              </div>

              <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
                <select class="select-input" id="essayDomainSelect" style="flex:1;min-width:130px;padding:6px 10px;font-size:12.5px;">
                  ${essayDomains.map(d => `<option value="${escapeHtml(d)}" ${essayDomainFilter === d ? 'selected' : ''}>${d === "ALL" ? "全部技术领域" : escapeHtml(d)}</option>`).join("")}
                </select>
                <input type="text" id="essayTopicSearch" class="select-input" style="flex:1;min-width:140px;padding:6px 10px;font-size:12.5px;" placeholder="🔍 搜主题/关键词..." value="${escapeHtml(essayTopicSearch)}" />
              </div>

              <div class="essay-topic-scroll">
                ${filteredTopics.length ? filteredTopics.map(t => `
                  <div class="lesson-nav-item ${t.id === activeTopic.id ? 'active' : ''}" data-essay-topic="${t.id}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                      <strong style="font-size:13.5px;line-height:1.45;">${escapeHtml(t.title)}</strong>
                      <span class="badge ${t.year === '2026' ? 'badge-red' : (t.year === '2025' ? 'badge-amber' : 'badge-blue')}" style="flex-shrink:0;">${escapeHtml(t.hot)}</span>
                    </div>
                    <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">领域：${escapeHtml(t.domain || '综合架构')}</div>
                    ${t.id === activeTopic.id ? `
                      <ul style="margin-top:9px;padding-left:18px;font-size:12.5px;color:var(--text-secondary);display:grid;gap:5px;">
                        ${t.outline.map(o => `<li>${escapeHtml(o)}</li>`).join("")}
                      </ul>
                      <div class="kw-chips" style="margin-top:8px;">
                        ${(t.keywords || []).slice(0, 10).map(k => `<span class="kw-chip miss">${escapeHtml(k)}</span>`).join("")}
                      </div>
                    ` : ''}
                  </div>
                `).join("") : `<p style="font-size:13px;color:var(--text-muted);text-align:center;padding:18px 0;">未找到匹配的论文主题，试试清空筛选条件。</p>`}
              </div>
            </div>

            <div class="card">
              <div class="card-title"><span>✅ 阅卷老师 6 项人工自检清单</span></div>
              <div class="task-list">
                ${REVIEW_CHECKLIST.map(chk => `
                  <label class="task-row ${state.essayChecklist[chk.id] ? 'done' : ''}" data-essay-chk="${chk.id}">
                    <input type="checkbox" ${state.essayChecklist[chk.id] ? 'checked' : ''} />
                    <span class="task-text" style="font-size:13px;">${escapeHtml(chk.text)}</span>
                  </label>
                `).join("")}
              </div>
            </div>

            <div class="card">
              <div class="card-title">
                <span>🗂️ 已保存的论文稿件 (${savedList.length})</span>
              </div>
              ${savedList.length ? `
                <div style="display:grid;gap:8px;">
                  ${savedList.map(item => `
                    <div class="saved-essay-row">
                      <div style="min-width:0;">
                        <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title)}</div>
                        <div style="font-size:12px;color:var(--text-muted);">${escapeHtml(item.savedAt)} · ${item.chars}字 · 模拟分 <strong style="color:${item.score >= 45 ? 'var(--success)' : 'var(--danger)'}">${item.score}分</strong></div>
                      </div>
                      <div style="display:flex;gap:6px;flex-shrink:0;">
                        <button class="btn btn-secondary btn-sm" data-load-essay="${item.id}">载入</button>
                        <button class="btn btn-danger-soft btn-sm" data-del-essay="${item.id}">删除</button>
                      </div>
                    </div>
                  `).join("")}
                </div>
              ` : `<p style="font-size:13px;color:var(--text-muted);">写完一篇后点击「💾 保存当前稿件」，可保留多个版本对比进步。</p>`}
            </div>
          </div>

          <div>
            <div class="card">
              <div class="card-title">
                <span>✍️ 机考论文写作与智能审核台</span>
                <span class="badge badge-blue" id="essayTimerDisplay">⏱️ ${formatSec(essaySecondsLeft)}</span>
              </div>

              <div style="display:grid;gap:8px;margin-bottom:12px;">
                <input type="text" id="customEssayTitle" class="select-input" style="width:100%;" placeholder="可选：自定义其他论文题目（留空则按左侧选中主题审核）" value="${escapeHtml(state.customEssayTitle || '')}" />
                <input type="text" id="customEssayKeywords" class="select-input" style="width:100%;" placeholder="可选：自定义补充审核关键词（用逗号分隔，如：湖仓一体,存算分离,ACID）" value="${escapeHtml(state.customEssayKeywords || '')}" />
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                <button class="btn btn-primary btn-sm" id="btnAuditEssay">🔍 智能审核与评分（75分制）</button>
                <button class="btn btn-secondary btn-sm" id="btnInsertTemplate">📄 插入五段式骨架</button>
                <button class="btn btn-secondary btn-sm" id="btnSaveEssayVersion">💾 保存当前稿件</button>
                <button class="btn btn-secondary btn-sm" id="btnToggleEssayTimer">${essayTimerRunning ? '⏸ 暂停计时' : '▶ 120分计时'}</button>
                <button class="btn btn-secondary btn-sm" id="btnResetEssayTimer">重置计时</button>
              </div>

              <div style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                  <span>当前有效字数：<strong id="essayCharCount">${charCount}</strong> 字</span>
                  <span style="color:var(--text-muted);">目标 2200 - 2700 字 (${pct}%)</span>
                </div>
                <div class="progress-track"><div class="progress-fill" id="essayProgressBar" style="width:${pct}%"></div></div>
              </div>
              <textarea class="essay-editor" id="essayEditor" placeholder="在这里练习你的项目背景或完整论文（自动实时保存到本地浏览器），写完后点击上方【🔍 智能审核与评分】获取 5 维阅卷诊断报告...">${escapeHtml(state.essayDraft)}</textarea>
            </div>

            ${lastAuditReport ? renderAuditReportHtml(lastAuditReport) : `
              <div class="audit-panel" style="text-align:center;color:var(--text-secondary);font-size:13.5px;">
                💡 点击上方 <strong>「🔍 智能审核与评分」</strong>，系统将模拟软考高级阅卷标准，从 <strong>字数篇幅、五段结构、专业术语命中、项目量化真实感、阅卷红线避坑</strong> 5 个维度为你打出 75 分制模拟分并给出逐条修改建议！
              </div>
            `}
          </div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📝 下午案例分析与论文实训区</h1>
          <p class="page-subtitle">针对软考最拉分的下午两科：真题拆解 + 论文 5 维智能审核评分与机考训练。</p>
        </div>
      </div>
      <div class="plan-mobile-bar">
        <div>
          <strong style="font-size:14px;">📱 复习计划导出 & 电脑/手机信息同步</strong>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;">支持导入手机系统日历提醒、导出离线计划清单，以及通过私有云/口令在电脑与安卓 App 间双向同步进度。</div>
        </div>
        <div class="plan-mobile-bar-actions">
          ${!isAndroidApp() ? `<a class="btn btn-primary btn-sm" href="${ANDROID_APK_URL}" target="_blank" rel="noopener">🤖 下载安卓安装包 (.apk)</a>` : ''}
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadICS">📅 导入手机日历(.ics)</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadHTML">📄 下载离线计划表</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanDownloadMD">📝 导出Markdown</button>
          <button class="btn btn-secondary btn-sm" id="btnPlanOpenSync">☁️ 手机/电脑同步</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${caseEssayTab === 'cases' ? 'active' : ''}" data-cetab="cases">🎯 历年真题案例分析精讲（${cases.length}大主力真题）</button>
        <button class="tab-btn ${caseEssayTab === 'essay' ? 'active' : ''}" data-cetab="essay">✍️ 论文写作与 75 分制智能审核台</button>
      </div>
      ${bodyHtml}
    `;

    el.querySelectorAll("[data-cetab]").forEach(btn => {
      btn.addEventListener("click", () => {
        caseEssayTab = btn.dataset.cetab;
        renderCaseEssay();
      });
    });
    el.querySelectorAll("[data-subq-key]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.subqKey;
        revealedSubQs[k] = !revealedSubQs[k];
        renderCaseEssay();
      });
    });
    el.querySelectorAll("[data-eyear]").forEach(btn => {
      btn.addEventListener("click", () => {
        essayYearFilter = btn.dataset.eyear;
        renderCaseEssay();
      });
    });
    el.querySelector("#essayDomainSelect")?.addEventListener("change", (e) => {
      essayDomainFilter = e.target.value;
      renderCaseEssay();
    });
    el.querySelector("#essayTopicSearch")?.addEventListener("input", (e) => {
      essayTopicSearch = e.target.value;
      renderCaseEssay();
      const inp = document.getElementById("essayTopicSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    el.querySelectorAll("[data-essay-topic]").forEach(item => {
      item.addEventListener("click", () => {
        state.essayTopicId = item.dataset.essayTopic;
        saveState();
        if (lastAuditReport && state.essayDraft.trim()) {
          const newTopic = topics.find(t => t.id === state.essayTopicId) || topics[0];
          lastAuditReport = auditEssay(state.essayDraft, newTopic, state.customEssayTitle, state.customEssayKeywords);
        }
        renderCaseEssay();
      });
    });
    el.querySelectorAll("[data-essay-chk]").forEach(row => {
      const cb = row.querySelector("input");
      cb.addEventListener("change", () => {
        state.essayChecklist[row.dataset.essayChk] = cb.checked;
        saveState();
        renderCaseEssay();
      });
    });
    el.querySelector("#customEssayTitle")?.addEventListener("input", (e) => {
      state.customEssayTitle = e.target.value;
      saveState();
    });
    el.querySelector("#customEssayKeywords")?.addEventListener("input", (e) => {
      state.customEssayKeywords = e.target.value;
      saveState();
    });
    el.querySelector("#essayEditor")?.addEventListener("input", (e) => {
      state.essayDraft = e.target.value;
      if (!state._meta) state._meta = structuredClone(defaultState._meta);
      state._meta.essayUpdatedAt = Date.now();
      saveState();
      const count = state.essayDraft.replace(/\s+/g, "").length;
      const pct = Math.min(100, Math.round((count / 2500) * 100));
      const cEl = document.getElementById("essayCharCount");
      const bEl = document.getElementById("essayProgressBar");
      if (cEl) cEl.textContent = count;
      if (bEl) bEl.style.width = pct + "%";
    });
    el.querySelector("#btnAuditEssay")?.addEventListener("click", () => {
      if (!state.essayDraft.trim()) {
        showToast("请先输入论文内容或点击插入五段式骨架后再审核");
        return;
      }
      lastAuditReport = auditEssay(state.essayDraft, activeTopic, state.customEssayTitle, state.customEssayKeywords);
      renderCaseEssay();
      showToast(`🔍 审核完成！模拟得分：${lastAuditReport.totalScore} / 75 分`);
    });
    el.querySelector("#btnSaveEssayVersion")?.addEventListener("click", () => {
      const text = (state.essayDraft || "").trim();
      if (!text) { showToast("草稿为空，无法保存"); return; }
      const report = auditEssay(text, activeTopic, state.customEssayTitle, state.customEssayKeywords);
      const title = (state.customEssayTitle || "").trim() || activeTopic.title;
      const entry = {
        id: "es-" + Date.now(),
        title,
        topicId: activeTopic.id,
        text,
        score: report.totalScore,
        chars: report.charCount,
        savedAt: new Date().toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      };
      state.savedEssays = [entry, ...(state.savedEssays || [])].slice(0, 15);
      lastAuditReport = report;
      saveState();
      renderCaseEssay();
      showToast(`💾 已保存稿件（模拟分 ${report.totalScore} 分）`);
    });
    el.querySelectorAll("[data-load-essay]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = (state.savedEssays || []).find(x => x.id === btn.dataset.loadEssay);
        if (!item) return;
        state.essayDraft = item.text;
        state.essayTopicId = item.topicId || state.essayTopicId;
        saveState();
        const t = topics.find(x => x.id === state.essayTopicId) || topics[0];
        lastAuditReport = auditEssay(state.essayDraft, t, state.customEssayTitle, state.customEssayKeywords);
        renderCaseEssay();
        showToast("📂 已载入历史稿件并更新审核报告");
      });
    });
    el.querySelectorAll("[data-del-essay]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.savedEssays = (state.savedEssays || []).filter(x => x.id !== btn.dataset.delEssay);
        saveState();
        renderCaseEssay();
        showToast("已删除该历史稿件");
      });
    });
    el.querySelector("#btnInsertTemplate")?.addEventListener("click", () => {
      const title = (state.customEssayTitle || "").trim() || activeTopic.title;
      const tpl = `【题目】${title}\n\n【摘要】\n2025年3月，我参与了某企业核心数字化平台（XX系统）的研发与架构升级工作，在项目中担任系统架构师，主要负责整体技术架构设计、核心模块选型与架构评审工作。本文围绕“${title}”，结合该项目实际业务场景，重点阐述了我在需求分析与架构设计、关键技术落地、以及遇到的痛点与优化措施等方面的实践经验。该系统已于2026年1月成功上线，运行稳定，各项性能与可用性指标均达到预期目标。\n\n一、项目背景与个人职责\n（在此描述业务痛点、用户规模、核心子系统及本人架构师职责，建议450字左右）\n\n二、核心理论与技术选型\n（直接回应论文第2问，准确写出标准理论定义、阶段步骤或对比分析，建议400字左右）\n\n三、项目具体实施过程\n1. 实施要点一（结合具体业务模块写清楚怎么落地）\n2. 实施要点二（写清楚架构设计细节与指标）\n3. 遇到的问题及解决措施（写1-2个真实感强的技术坑和排查解决过程）\n\n四、项目效果与总结反思\n（量化上线效果，如响应时间降低至200ms、可用性达99.99%，客观总结1点可优化之处，建议250字左右）\n`;
      if (!state.essayDraft.trim() || confirm("是否将万能五段式骨架追加到当前草稿中？")) {
        state.essayDraft = state.essayDraft.trim() ? state.essayDraft + "\n\n" + tpl : tpl;
        saveState();
        renderCaseEssay();
        showToast("📄 已插入万能五段式论文骨架");
      }
    });
    el.querySelector("#btnToggleEssayTimer")?.addEventListener("click", () => {
      if (essayTimerRunning) {
        clearInterval(essayTimerId);
        essayTimerRunning = false;
      } else {
        essayTimerRunning = true;
        essayTimerId = setInterval(() => {
          essaySecondsLeft = Math.max(0, essaySecondsLeft - 1);
          const tEl = document.getElementById("essayTimerDisplay");
          if (tEl) tEl.textContent = "⏱️ " + formatSec(essaySecondsLeft);
        }, 1000);
      }
      renderCaseEssay();
    });
    el.querySelector("#btnResetEssayTimer")?.addEventListener("click", () => {
      clearInterval(essayTimerId);
      essayTimerRunning = false;
      essaySecondsLeft = 120 * 60;
      renderCaseEssay();
    });
  }

  // ==================== 论文 5 维智能审核引擎（满分 75 分） ====================
  function auditEssay(rawText, topic, customTitle = "", customKeywordsStr = "") {
    const text = (rawText || "").trim();
    const cleanText = text.replace(/\s+/g, "");
    const charCount = cleanText.length;
    const paragraphs = text.split(/\n+/).map(p => p.trim()).filter(Boolean);
    const diagnostics = [];

    // 1. 字数与篇幅控制（15分）
    let scoreLength = 0;
    if (charCount >= 2200 && charCount <= 2800) {
      scoreLength = 15;
      diagnostics.push({ level: "pass", text: `总字数 ${charCount} 字，完美落在软考高分黄金区间（2200-2800 字）。` });
    } else if (charCount >= 1800 && charCount < 2200) {
      scoreLength = 11;
      diagnostics.push({ level: "warn", text: `当前 ${charCount} 字，略低于 2200 字安全线，建议在“具体实施过程”中再补充 1 个落地细节或故障排查案例。` });
    } else if (charCount > 2800) {
      scoreLength = 12;
      diagnostics.push({ level: "warn", text: `当前 ${charCount} 字，内容充实，但机考 120 分钟内打字压力较大，注意控制节奏避免写不完结尾。` });
    } else if (charCount >= 1000) {
      scoreLength = 6;
      diagnostics.push({ level: "fail", text: `当前仅 ${charCount} 字，严重不足！软考论文少于 2000 字极易直接判不及格，需大幅扩充正文实践部分。` });
    } else {
      scoreLength = Math.min(4, Math.floor(charCount / 250));
      diagnostics.push({ level: "fail", text: `当前仅 ${charCount} 字，尚处于提纲/片段阶段，距离完篇（2300+ 字）还有较大差距。` });
    }

    // 摘要字数检测
    const absMatch = text.match(/【?摘要】?[\s\S]*?(?=\n\s*(一、|1\.|【?背景|项目背景)|$)/);
    if (absMatch) {
      const absLen = absMatch[0].replace(/【?摘要】?|\s+/g, "").length;
      if (absLen >= 220 && absLen <= 400) {
        diagnostics.push({ level: "pass", text: `摘要约 ${absLen} 字，篇幅精炼得当（推荐 250-380 字）。` });
      } else {
        diagnostics.push({ level: "warn", text: `摘要约 ${absLen} 字，建议调整至 250-380 字，避免过短信息不全或过长挤占正文篇幅。` });
      }
    }

    // 2. 结构完整性与分段规范（15分）
    const hasAbstract = /摘要|本文围绕|本文结合/.test(text);
    const hasBg = /项目背景|参与了|系统架构师|核心模块|子系统/.test(text);
    const hasTheory = /理论|概念|特征|原则|阶段|方法|架构风格|核心技术/.test(text);
    const hasPractice = /(实施|落地|实践|设计中|在项目中)[\s\S]*(1\.|（1）|首先|其次)/.test(text) || /具体实施|详细阐述/.test(text);
    const hasSummary = /(总结|效果|上线|稳定运行)[\s\S]*(不足|改进|优化|展望|反思)/.test(text);

    let scoreStruct = (hasAbstract ? 3 : 0) + (hasBg ? 3 : 0) + (hasTheory ? 3 : 0) + (hasPractice ? 3 : 0) + (hasSummary ? 3 : 0);
    const missingParts = [];
    if (!hasAbstract) missingParts.push("摘要");
    if (!hasBg) missingParts.push("项目背景与架构师职责");
    if (!hasTheory) missingParts.push("核心理论阐述（回应第2问）");
    if (!hasPractice) missingParts.push("分点论述的具体实施过程");
    if (!hasSummary) missingParts.push("上线效果与客观不足反思");

    if (missingParts.length === 0) {
      diagnostics.push({ level: "pass", text: "五段式核心结构完整（摘要→背景→理论→分点实践→效果与反思），逻辑闭环清晰。" });
    } else {
      diagnostics.push({ level: "warn", text: `结构欠缺以下必备板块：${missingParts.join("、")}，阅卷老师按点给分，强烈建议补齐！` });
    }

    const longParas = paragraphs.filter(p => p.length > 520).length;
    if (longParas > 0) {
      scoreStruct = Math.max(0, scoreStruct - 2);
      diagnostics.push({ level: "warn", text: `检测到 ${longParas} 个超过 520 字的超大段落，机考阅卷易造成视觉疲劳，建议拆分为 200-350 字的小段。` });
    }

    // 3. 切题度与专业术语覆盖（20分）
    const customKws = (customKeywordsStr || "").split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean);
    const baseKws = customKws.length ? customKws : (topic?.keywords || []);
    const lowerText = text.toLowerCase();
    const hitKeywords = baseKws.filter(k => lowerText.includes(k.toLowerCase()));
    const missKeywords = baseKws.filter(k => !lowerText.includes(k.toLowerCase()));
    const kwRatio = baseKws.length ? hitKeywords.length / Math.min(baseKws.length, 8) : 0.7;
    const scoreTopic = Math.min(20, Math.round(Math.min(1, kwRatio) * 20));

    if (hitKeywords.length >= 6) {
      diagnostics.push({ level: "pass", text: `专业术语覆盖极佳！命中 ${hitKeywords.length} 个核心考点词，切题度高、专业感强。` });
    } else if (hitKeywords.length >= 3) {
      diagnostics.push({ level: "warn", text: `命中 ${hitKeywords.length} 个主题关键词，建议在理论与实践段落中自然融入更多高频专业术语。` });
    } else {
      diagnostics.push({ level: "fail", text: `仅命中 ${hitKeywords.length} 个主题核心术语，存在“跑题或泛泛而谈”风险！请对照下方待补充关键词完善正文。` });
    }

    // 4. 项目真实感与量化数据支撑（15分）
    let scoreRealism = 0;
    const hasFirstPerson = /(我担任|本人担任|由我负责|我主导|在项目中我|作为系统架构师)/.test(text);
    const hasTimeline = /(202[3-7]年|\d+月)/.test(text);
    const metricsMatches = text.match(/\d+(\.\d+)?\s*(ms|毫秒|秒|s|万|亿|%|QPS|TPS|并发|人天|人月|台|个节点|GB|TB)/gi) || [];
    const hasTroubleshooting = /(遇到|痛点|瓶颈|故障|抖动|不一致|雪崩|穿透|排查|解决|优化方案)/.test(text);

    if (hasFirstPerson) scoreRealism += 4;
    else diagnostics.push({ level: "warn", text: "缺少明确的第一人称架构师视角（如“我担任系统架构师”“由我主导设计”），容易显得像旁观者或摘抄。" });

    if (hasTimeline) scoreRealism += 3;
    else diagnostics.push({ level: "warn", text: "未检测到具体项目时间线（如“2025年3月启动，2026年1月上线”），建议补充近 3 年内的合理时间。" });

    if (metricsMatches.length >= 3) {
      scoreRealism += 5;
      diagnostics.push({ level: "pass", text: `包含 ${metricsMatches.length} 处具体量化指标（如 ${metricsMatches.slice(0, 3).join("、")}），项目真实感强！` });
    } else if (metricsMatches.length >= 1) {
      scoreRealism += 3;
      diagnostics.push({ level: "warn", text: `仅有 ${metricsMatches.length} 处量化指标，建议补充响应时间(ms)、并发量(QPS)、可用性(99.99%)或用户规模数据。` });
    } else {
      diagnostics.push({ level: "fail", text: "全文未检测到任何量化指标数据！软考阅卷极看重数据支撑，请补充性能、并发、可用性或团队规模数据。" });
    }

    if (hasTroubleshooting) scoreRealism += 3;
    else diagnostics.push({ level: "warn", text: "未体现项目中遇到的具体技术难点及排查解决过程，建议增加 1 个真实踩坑与调优细节。" });

    // 5. 文风规范与阅卷红线（10分）
    let scoreStyle = 10;
    const placeholders = text.match(/(XX系统|XX项目|在此描述|直接回应|建议\d+字|TODO|待补充|\[\.\.\.\])/gi) || [];
    if (placeholders.length > 0) {
      scoreStyle -= Math.min(6, placeholders.length * 2);
      diagnostics.push({ level: "fail", text: `发现 ${placeholders.length} 处未替换的模板占位符（如：${[...new Set(placeholders)].slice(0, 3).join("、")}），考场交卷前务必全部替换为真实内容！` });
    }
    const casualWords = text.match(/(哈哈|非常牛|贼快|搞定|挺好的|差不多|老铁|YYDS)/gi) || [];
    if (casualWords.length > 0) {
      scoreStyle -= 2;
      diagnostics.push({ level: "warn", text: `检测到口语化词汇（${casualWords.join("、")}），论文请使用严谨书面工程表达。` });
    }
    if (paragraphs.length < 5 && charCount >= 800) {
      scoreStyle -= 2;
      diagnostics.push({ level: "warn", text: `当前仅分了 ${paragraphs.length} 段，排版过于拥挤，建议分为 8-14 个清晰段落并配小标题。` });
    }
    scoreStyle = Math.max(0, scoreStyle);

    const totalScore = scoreLength + scoreStruct + scoreTopic + scoreRealism + scoreStyle;
    const grade = totalScore >= 60 ? "高分优秀" : (totalScore >= 45 ? "达到及格线" : "暂未及格，需重点修改");

    return {
      title: (customTitle || "").trim() || topic?.title || "自定义论文",
      charCount,
      paragraphCount: paragraphs.length,
      totalScore,
      passed: totalScore >= 45,
      grade,
      dimensions: [
        { name: "字数与篇幅控制", score: scoreLength, max: 15 },
        { name: "五段结构与排版", score: scoreStruct, max: 15 },
        { name: "切题度与术语覆盖", score: scoreTopic, max: 20 },
        { name: "真实感与量化数据", score: scoreRealism, max: 15 },
        { name: "文风与红线避坑", score: scoreStyle, max: 10 }
      ],
      hitKeywords,
      missKeywords,
      diagnostics
    };
  }

  window.__auditEssay = auditEssay;

  function renderAuditReportHtml(r) {
    const color = r.totalScore >= 60 ? "var(--success)" : (r.passed ? "var(--primary)" : "var(--danger)");
    return `
      <div class="audit-panel">
        <div class="audit-header">
          <div>
            <div style="font-size:13px;color:var(--text-secondary);">模拟软考高级阅卷报告 · 《${escapeHtml(r.title)}》</div>
            <div style="font-size:16px;font-weight:800;margin-top:4px;color:${color};">
              ${r.passed ? '🎉' : '⚠️'} ${escapeHtml(r.grade)}（共 ${r.charCount} 字 · ${r.paragraphCount} 段）
            </div>
          </div>
          <div class="audit-score-badge">
            <span class="audit-score-num" style="color:${color}">${r.totalScore}</span>
            <span style="font-size:14px;color:var(--text-muted);font-weight:600;">/ 75 分（45分及格）</span>
          </div>
        </div>

        <div class="audit-dims">
          ${r.dimensions.map(d => {
            const p = Math.round((d.score / d.max) * 100);
            return `
              <div class="audit-dim-card">
                <div class="audit-dim-top">
                  <span>${escapeHtml(d.name)}</span>
                  <span style="color:var(--primary);">${d.score} / ${d.max}</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div>
              </div>
            `;
          }).join("")}
        </div>

        <div style="margin-bottom:16px;">
          <div style="font-size:13.5px;font-weight:700;">🏷️ 核心专业术语覆盖情况（已命中 ${r.hitKeywords.length} / ${r.hitKeywords.length + r.missKeywords.length}）</div>
          <div class="kw-chips">
            ${r.hitKeywords.map(k => `<span class="kw-chip hit">✓ ${escapeHtml(k)}</span>`).join("")}
            ${r.missKeywords.map(k => `<span class="kw-chip miss">+ 建议补充：${escapeHtml(k)}</span>`).join("")}
          </div>
        </div>

        <div>
          <div style="font-size:13.5px;font-weight:700;margin-bottom:8px;">📋 逐条诊断与提分修改建议</div>
          <div class="audit-list">
            ${r.diagnostics.map(item => `
              <div class="audit-item ${item.level}">
                <span>${item.level === 'pass' ? '✅' : (item.level === 'warn' ? '⚠️' : '❌')}</span>
                <span>${escapeHtml(item.text)}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 视图 6：备考资料清单与阅读顺序指南 ====================
  function renderMaterials() {
    const el = document.getElementById("view-materials");
    const groups = window.LOCAL_MATERIALS || [];
    const kw = materialSearch.trim().toLowerCase();
    const isLocalFile = window.location.protocol === "file:";
    const allFiles = groups.flatMap(g => g.files);
    const readCount = allFiles.filter(f => state.readMaterials && state.readMaterials[f.name]).length;

    el.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📚 软考备考资料清单与阅读顺序指南</h1>
          <p class="page-subtitle">将官方教程、考点精炼、三色笔记、考前9页纸与真题按备考阶段分级，支持勾选已读进度（已读 ${readCount}/${allFiles.length} 份）。</p>
        </div>
        <div>
          <input type="text" id="materialSearchInput" class="select-input" style="min-width:220px;width:100%;" placeholder="🔍 搜索资料名称或用途..." value="${escapeHtml(materialSearch)}" />
        </div>
      </div>

      ${!isLocalFile ? `
        <div class="card" style="margin-bottom:16px;background:var(--primary-soft);border-color:rgba(37,99,235,0.2);font-size:13.5px;">
          💡 <strong>多端访问说明：</strong>受版权与浏览器安全限制，公网网页端不托管原版 PDF 文件，但已将其中最核心的 <strong>197 道真题选择题、10 道案例真题、18 张易混淆卡片与 26 道论文真题</strong> 直接整合进本站交互练习！你可以对照下方清单配合自己的资料勾选阅读进度。
        </div>
      ` : ''}

      ${groups.map(g => {
        const files = g.files.filter(f =>
          !kw || f.short.toLowerCase().includes(kw) || f.note.toLowerCase().includes(kw) || f.name.toLowerCase().includes(kw)
        );
        if (!files.length) return "";
        return `
          <div class="card" style="margin-bottom:18px;">
            <div class="card-title">
              <span>${escapeHtml(g.category)}</span>
              <span class="badge badge-blue">${escapeHtml(g.badge)}</span>
            </div>
            <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">💡 ${escapeHtml(g.tip)}</p>
            <div>
              ${files.map(f => {
                const fullPath = BASE_MATERIAL_PATH + f.name;
                const winPath = fullPath.replace(/\//g, "\\");
                const isRead = !!(state.readMaterials && state.readMaterials[f.name]);
                const pCls = f.priority.includes("核心") || f.priority.includes("冲刺") ? "badge-red" : (f.priority.includes("必") ? "badge-amber" : "badge-gray");
                return `
                  <div class="material-row">
                    <div style="flex:1;min-width:200px;">
                      <div class="mat-name" style="${isRead ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">
                        📄 ${escapeHtml(f.short)}
                        <span class="badge ${pCls}" style="margin-left:6px;">${escapeHtml(f.priority)}</span>
                        <span class="badge badge-gray" style="margin-left:4px;">${escapeHtml(f.stage)}</span>
                      </div>
                      <div class="mat-note">${escapeHtml(f.note)}</div>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button class="btn ${isRead ? 'btn-success' : 'btn-secondary'} btn-sm" data-mat-read="${escapeHtml(f.name)}">
                        ${isRead ? '✅ 已阅读' : '⬜ 标记已读'}
                      </button>
                      ${isLocalFile ? `
                        <button class="btn btn-secondary btn-sm" data-copy-path="${escapeHtml(winPath)}">📋 复制路径</button>
                        <a class="btn btn-primary btn-sm" href="file:///${encodeURI(fullPath)}" target="_blank">打开 PDF</a>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("")}
    `;

    el.querySelector("#materialSearchInput")?.addEventListener("input", (e) => {
      materialSearch = e.target.value;
      renderMaterials();
      const inp = document.getElementById("materialSearchInput");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    el.querySelectorAll("[data-mat-read]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.matRead;
        if (!state.readMaterials) state.readMaterials = {};
        state.readMaterials[key] = !state.readMaterials[key];
        saveState();
        renderMaterials();
      });
    });
    el.querySelectorAll("[data-copy-path]").forEach(btn => {
      btn.addEventListener("click", () => {
        const path = btn.dataset.copyPath;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(path).then(() => showToast("📋 已复制文件路径，可在资源管理器直接打开"));
        } else {
          showToast(path);
        }
      });
    });
  }

  // ==================== 全局初始化 ====================
  function init() {
    applyTheme();
    updateGlobalCounters();

    document.querySelectorAll(".nav-item, .mtab-item").forEach(btn => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    const closeDrawer = () => {
      document.getElementById("sidebar")?.classList.remove("open");
      document.getElementById("sidebarBackdrop")?.classList.remove("show");
    };

    document.getElementById("mobileMenuBtn")?.addEventListener("click", () => {
      const sb = document.getElementById("sidebar");
      const bd = document.getElementById("sidebarBackdrop");
      const opening = !sb?.classList.contains("open");
      sb?.classList.toggle("open", opening);
      bd?.classList.toggle("show", opening);
    });

    document.getElementById("sidebarBackdrop")?.addEventListener("click", closeDrawer);

    document.getElementById("btnOpenSyncModal")?.addEventListener("click", () => {
      closeDrawer();
      openSyncModal("cloud");
    });
    document.getElementById("mobileSyncBtn")?.addEventListener("click", () => openSyncModal("cloud"));
    document.getElementById("syncModalOverlay")?.addEventListener("click", (e) => {
      if (e.target.id === "syncModalOverlay") closeSyncModal();
    });

    // 注册离线 Service Worker（仅浏览器公网访问时启用）
    if (!isAndroidApp() && "serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
      navigator.serviceWorker.register("./sw.js").catch((err) => console.warn("SW register skipped:", err));
    }

    // 切回页面时自动从云端拉取另一台设备的新进度
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        const cfg = window.RK_SYNC?.loadSyncConfig();
        if (cfg?.token && cfg?.gistId && cfg?.autoSync) {
          runCloudSync(true);
        }
      }
    });

    document.getElementById("btnShareLink")?.addEventListener("click", () => {
      if (window.location.protocol === "file:") {
        showToast("当前为本地离线打开，部署到公网后即可复制链接分享给他人");
        return;
      }
      const shareUrl = window.location.href;
      if (navigator.share) {
        navigator.share({ title: document.title, url: shareUrl }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl).then(() => showToast("🔗 已复制本站链接，发给好友即可手机/电脑打开"));
      } else {
        showToast(shareUrl);
      }
    });

    document.getElementById("btnToggleTheme")?.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState();
      applyTheme();
    });

    document.getElementById("btnExportData")?.addEventListener("click", () => {
      const jsonStr = JSON.stringify(state, null, 2);
      if (window.RK_SYNC) {
        window.RK_SYNC.triggerDownload(`软考架构师备考进度_${getTodayStr()}.json`, jsonStr, "application/json;charset=utf-8");
      }
      showToast("💾 备考进度已导出为 JSON 备份文件");
    });

    document.getElementById("btnImportData")?.addEventListener("click", () => {
      document.getElementById("importFileInput")?.click();
    });

    document.getElementById("importFileInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = { ...structuredClone(defaultState), ...parsed };
          saveState();
          applyTheme();
          updateGlobalCounters();
          switchView(currentView);
          showToast("📂 学习进度恢复成功！");
        } catch {
          showToast("❌ 文件格式无效，恢复失败");
        }
      };
      reader.readAsText(file);
    });

    handleIncomingHash();

    // 若已配置云端自动同步，启动时自动拉取合并
    const initCfg = window.RK_SYNC?.loadSyncConfig();
    if (initCfg?.token) {
      updateSyncStatusBadge(initCfg.lastSyncAt ? `🟢 上次云同步 · ${initCfg.lastSyncAt}` : "🟢 已启用云同步");
      if (initCfg.autoSync) runCloudSync(true);
    }

    if (!window.location.hash.includes("view=")) {
      switchView(currentView || "dashboard");
    }
  }

  // ==================== 安卓端下载 & 跨设备同步中心弹窗 ====================
  function openSyncModal(tab = "cloud") {
    syncModalTab = tab;
    const overlay = document.getElementById("syncModalOverlay");
    if (overlay) overlay.classList.add("show");
    renderSyncModal();
  }

  function closeSyncModal() {
    document.getElementById("syncModalOverlay")?.classList.remove("show");
  }

  function getBasePublicUrl() {
    if (window.location.protocol === "file:" || isAndroidApp()) {
      return "https://w13579xw.github.io/ruankao-architect/";
    }
    return window.location.origin + window.location.pathname;
  }

  function renderSyncModal() {
    const box = document.getElementById("syncModalBody");
    if (!box || !window.RK_SYNC) return;
    const cfg = window.RK_SYNC.loadSyncConfig();
    const isPaired = !!(cfg.token && cfg.gistId);

    let panelHtml = "";
    if (syncModalTab === "cloud") {
      panelHtml = `
        <div class="sync-section">
          <h4>
            <span>☁️ GitHub Gist 私有云全自动双向同步</span>
            <span class="badge ${isPaired ? 'badge-green' : 'badge-gray'}">${isPaired ? '已连接' : '未配置'}</span>
          </h4>
          <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;">
            免费、私有、全自动！配置一次后，你在<strong>安卓 App</strong> 勾选复习计划、<strong>电脑网页</strong>刷题写论文，都会自动智能合并双向同步，永不互相覆盖。
          </p>
          <div style="display:grid;gap:8px;margin-bottom:10px;">
            <label style="font-size:12.5px;font-weight:600;">
              GitHub Token（仅需勾选 <code>gist</code> 权限，<a href="https://github.com/settings/tokens/new?scopes=gist&description=RuankaoArchitectSync" target="_blank" style="color:var(--primary);">点此 10 秒生成 ↗</a>）
              <input type="password" id="syncTokenInput" class="select-input" style="width:100%;margin-top:4px;" placeholder="ghp_xxxxxxxxxxxx（仅保存在本机）" value="${escapeHtml(cfg.token)}" />
            </label>
            <label style="font-size:12.5px;font-weight:600;">
              Gist ID（首次同步留空自动创建私有 Gist，后续自动记住）
              <input type="text" id="syncGistIdInput" class="select-input" style="width:100%;margin-top:4px;" placeholder="首次留空即可自动创建" value="${escapeHtml(cfg.gistId)}" />
            </label>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
              <input type="checkbox" id="syncAutoCheck" ${cfg.autoSync ? "checked" : ""} />
              <span>开启自动同步（每次打卡、勾选计划或刷题后 2 秒自动云端同步）</span>
            </label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btnRunCloudSync" ${isCloudSyncing ? "disabled" : ""}>
              ${isCloudSyncing ? "🔄 同步中..." : "🔄 保存并立即双向同步"}
            </button>
            ${isPaired ? `<button class="btn btn-success btn-sm" id="btnGenEncryptedPair">🔐 生成 15 分钟加密绑定码</button>` : ""}
            ${cfg.token ? `<button class="btn btn-danger-soft btn-sm" id="btnClearCloudSync">断开云同步</button>` : ""}
          </div>
          ${cfg.lastSyncAt ? `<div style="font-size:12px;color:var(--success);margin-top:8px;">✅ 上次同步时间：${escapeHtml(cfg.lastSyncAt)}</div>` : ""}
          ${generatedEncryptedPair ? `
            <div style="margin-top:12px;padding:12px;border-radius:10px;background:var(--surface);border:1px solid var(--success);">
              <div style="font-size:13px;font-weight:700;color:var(--success);margin-bottom:6px;">
                🔐 已生成 AES-256-GCM 加密绑定码（有效期至 ${escapeHtml(generatedEncryptedPair.expiresAtStr)}）
              </div>
              <div style="font-size:13px;margin-bottom:6px;">
                临时配对口令：<strong style="font-size:18px;letter-spacing:2px;color:var(--primary);">${escapeHtml(generatedEncryptedPair.pin)}</strong>
                <span style="font-size:12px;color:var(--text-muted);">（请单独记住口令，不要和密文发给他人）</span>
              </div>
              <textarea class="sync-code-box" id="outEncryptedPairBox" readonly style="min-height:58px;">${escapeHtml(generatedEncryptedPair.code)}</textarea>
              <div style="margin-top:6px;">
                <button class="btn btn-primary btn-sm" id="btnCopyEncryptedPair">📋 仅复制加密密文</button>
              </div>
            </div>
          ` : ""}
          <div style="font-size:12px;color:var(--warning);margin-top:8px;line-height:1.5;">
            ⚠️ <strong>安全提醒：</strong>最稳妥的方式是在自己的两台设备分别粘贴 Token，或使用 JSON 备份；切勿把任何 Token 或绑定码当普通链接分享给他人。如不慎外发，请立刻前往 GitHub 撤销并重新生成 Token。
          </div>
        </div>

        <div class="sync-section">
          <h4><span>🔓 在另一台设备/安卓 App 解密绑定（需配对口令）</span></h4>
          <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:8px;">
            粘贴上面生成的 <code>RKENC2.</code> 开头加密密文，并输入 6 位临时口令（15 分钟内有效）：
          </p>
          <textarea class="sync-code-box" id="inCloudPairBox" style="min-height:54px;" placeholder="粘贴 RKENC2. 开头的加密绑定码..."></textarea>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center;">
            <input type="text" id="inCloudPairPin" class="select-input" style="width:160px;" placeholder="输入6位配对口令" maxlength="32" />
            <button class="btn btn-success btn-sm" id="btnApplyCloudPair">🔓 解密绑定并同步</button>
          </div>
        </div>
      `;
    } else if (syncModalTab === "link") {
      const code = window.RK_SYNC.encodeSyncPayload(state, syncPlanOnlyMode);
      const syncUrl = `${getBasePublicUrl()}#sync=${code}`;
      panelHtml = `
        <div class="sync-section">
          <h4><span>📤 导出同步口令 / 链接（免账号跨设备同步）</span></h4>
          <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <button class="tab-btn ${syncPlanOnlyMode ? 'active' : ''}" id="btnSyncScopePlan" style="padding:5px 11px;font-size:12px;">📅 仅同步复习计划+打卡+扫盲（超短口令）</button>
            <button class="tab-btn ${!syncPlanOnlyMode ? 'active' : ''}" id="btnSyncScopeAll" style="padding:5px 11px;font-size:12px;">📚 同步全部进度（含刷题/错题/收藏）</button>
          </div>
          <textarea class="sync-code-box" id="outSyncCodeBox" readonly>${escapeHtml(syncUrl)}</textarea>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btnCopySyncUrl">📋 复制同步链接</button>
            <button class="btn btn-secondary btn-sm" id="btnCopySyncCodeOnly">复制纯口令（发给安卓App粘贴）</button>
          </div>
        </div>

        <div class="sync-section">
          <h4><span>📥 导入另一台设备的同步口令 / 链接</span></h4>
          <textarea class="sync-code-box" id="inSyncCodeBox" placeholder="把另一台电脑或安卓 App 生成的同步链接或口令粘贴到这里..."></textarea>
          <div style="margin-top:8px;">
            <button class="btn btn-success btn-sm" id="btnApplySyncCode">✅ 智能合并导入进度</button>
          </div>
        </div>
      `;
    } else {
      panelHtml = `
        ${!isAndroidApp() ? `
          <div class="sync-section">
            <h4><span>🤖 下载安卓独立安装包 (.apk)</span><span class="badge badge-green">完全离线可用</span></h4>
            <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">
              内置全部 <strong>25 周复习计划、6 节零基础扫盲课、197 道真题、10 道案例与 26 题论文审核台</strong>，无需联网秒开，并支持通过上方「☁️ 云端自动同步」或「🔗 口令同步」与电脑端实时同步进度！
            </p>
            <a class="btn btn-primary" href="${ANDROID_APK_URL}" target="_blank" rel="noopener" style="width:100%;">🤖 下载安卓安装包（ruankao-architect.apk）</a>
            <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
              💡 若在微信内打不开下载链接，请点右上角「…」选择「在浏览器打开」即可直接下载安装。
            </div>
          </div>
        ` : `
          <div class="sync-section">
            <h4><span>✅ 当前正在安卓原生安装包 App 中运行</span></h4>
            <p style="font-size:13px;color:var(--text-secondary);">你可以随时在上方切换到「☁️ 云端自动同步」或「🔗 免账号口令同步」，与电脑网页版同步复习计划与刷题进度。</p>
          </div>
        `}

        <div class="sync-section">
          <h4><span>📥 导出 25 周复习计划到手机日历或本地文档</span></h4>
          <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;">
            按你的目标考试日期（<strong>${escapeHtml(state.examDate)}</strong>）自动倒推 25 周日程，并附带你当前的勾选完成状态：
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btnModalICS">📅 导入手机日历 (.ics)</button>
            <button class="btn btn-secondary btn-sm" id="btnModalHTML">📄 离线计划网页 (.html)</button>
            <button class="btn btn-secondary btn-sm" id="btnModalMD">📝 备忘录清单 (.md)</button>
          </div>
        </div>
      `;
    }

    box.innerHTML = `
      <div class="modal-head">
        <div>
          <strong style="font-size:17px;">☁️ 跨设备信息同步 & 安卓版下载</strong>
        </div>
        <button class="modal-close" id="btnCloseSyncModal" aria-label="关闭">✕</button>
      </div>
      <div class="tabs" style="margin-bottom:14px;">
        <button class="tab-btn ${syncModalTab === 'cloud' ? 'active' : ''}" data-stab="cloud">☁️ 云端自动同步</button>
        <button class="tab-btn ${syncModalTab === 'link' ? 'active' : ''}" data-stab="link">🔗 免账号口令同步</button>
        <button class="tab-btn ${syncModalTab === 'mobile' ? 'active' : ''}" data-stab="mobile">🤖 安卓APK与计划导出</button>
      </div>
      ${panelHtml}
    `;

    box.querySelector("#btnCloseSyncModal")?.addEventListener("click", closeSyncModal);
    box.querySelectorAll("[data-stab]").forEach(btn => {
      btn.addEventListener("click", () => {
        syncModalTab = btn.dataset.stab;
        renderSyncModal();
      });
    });

    // Cloud Sync events
    box.querySelector("#btnRunCloudSync")?.addEventListener("click", () => {
      const nextCfg = {
        ...cfg,
        token: box.querySelector("#syncTokenInput")?.value.trim() || "",
        gistId: box.querySelector("#syncGistIdInput")?.value.trim() || "",
        autoSync: !!box.querySelector("#syncAutoCheck")?.checked
      };
      window.RK_SYNC.saveSyncConfig(nextCfg);
      runCloudSync(false);
    });
    box.querySelector("#btnGenEncryptedPair")?.addEventListener("click", async () => {
      try {
        const pin = window.RK_SYNC.generatePairPin();
        const { code, expiresAt } = await window.RK_SYNC.encryptCloudPairCode(cfg, pin, 15);
        const expStr = new Date(expiresAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
        generatedEncryptedPair = { code, pin, expiresAtStr: expStr };
        renderSyncModal();
        showToast("🔐 已生成 15 分钟有效加密绑定码，请同时记住 6 位口令");
      } catch (e) {
        showToast("❌ " + (e.message || "生成失败"));
      }
    });
    box.querySelector("#btnCopyEncryptedPair")?.addEventListener("click", () => {
      const val = box.querySelector("#outEncryptedPairBox")?.value || "";
      copyTextSafe(val, "📋 已复制加密密文（不含口令），请在另一台设备输入 6 位口令解密");
    });
    box.querySelector("#btnApplyCloudPair")?.addEventListener("click", async () => {
      const raw = (box.querySelector("#inCloudPairBox")?.value || "").trim();
      const pin = (box.querySelector("#inCloudPairPin")?.value || "").trim();
      if (!raw) { showToast("请先粘贴 RKENC2. 开头的加密绑定码"); return; }
      if (!pin) { showToast("请输入 6 位临时配对口令"); return; }
      try {
        const newCfg = await window.RK_SYNC.decryptCloudPairCode(raw, pin);
        window.RK_SYNC.saveSyncConfig(newCfg);
        generatedEncryptedPair = null;
        showToast("🔓 解密绑定成功，正在拉取云端进度...");
        runCloudSync(false);
      } catch (e) {
        showToast("❌ " + (e.message || "解密失败，请检查密文与口令"));
      }
    });
    box.querySelector("#btnClearCloudSync")?.addEventListener("click", () => {
      if (confirm("确定断开本机云同步配置吗？（不会删除本地进度，也不会删除 GitHub Gist）")) {
        window.RK_SYNC.saveSyncConfig({ token: "", gistId: "", autoSync: true, lastSyncAt: "" });
        generatedEncryptedPair = null;
        updateSyncStatusBadge("进度独立存于本机，支持云端/口令跨设备同步");
        renderSyncModal();
        showToast("已断开云同步");
      }
    });

    // Link / Code Sync events
    box.querySelector("#btnSyncScopePlan")?.addEventListener("click", () => { syncPlanOnlyMode = true; renderSyncModal(); });
    box.querySelector("#btnSyncScopeAll")?.addEventListener("click", () => { syncPlanOnlyMode = false; renderSyncModal(); });
    box.querySelector("#btnCopySyncUrl")?.addEventListener("click", () => {
      const val = box.querySelector("#outSyncCodeBox")?.value || "";
      copyTextSafe(val, "📋 已复制同步链接！发送到手机点开或粘贴即可合并进度");
    });
    box.querySelector("#btnCopySyncCodeOnly")?.addEventListener("click", () => {
      const code = window.RK_SYNC.encodeSyncPayload(state, syncPlanOnlyMode);
      copyTextSafe(code, "📋 已复制纯同步口令");
    });
    box.querySelector("#btnApplySyncCode")?.addEventListener("click", () => {
      const raw = (box.querySelector("#inSyncCodeBox")?.value || "").trim();
      if (!raw) { showToast("请先粘贴同步链接或口令"); return; }
      try {
        const match = raw.match(/#sync=([A-Za-z0-9\-_]+)/);
        const code = match ? match[1] : raw;
        const incoming = window.RK_SYNC.decodeSyncPayload(code);
        state = window.RK_SYNC.mergeStates(state, incoming);
        saveState();
        updateGlobalCounters();
        switchView(currentView);
        closeSyncModal();
        showToast("✅ 已智能合并同步进度（无覆盖丢失）！");
      } catch (e) {
        showToast("❌ 同步口令格式无效，请检查是否复制完整");
      }
    });

    // Plan export events
    box.querySelector("#btnModalICS")?.addEventListener("click", () => {
      const ics = window.RK_SYNC.generateStudyPlanICS(window.STUDY_PHASES || [], state.examDate, state.completedTasks);
      window.RK_SYNC.triggerDownload(`软考系统架构师25周计划_${state.examDate}.ics`, ics, "text/calendar;charset=utf-8");
      showToast("📅 日历文件已保存，在手机点击即可导入系统日历");
    });
    box.querySelector("#btnModalHTML")?.addEventListener("click", () => {
      const htmlDoc = window.RK_SYNC.generateStudyPlanHTML(window.STUDY_PHASES || [], state.examDate, state.completedTasks);
      window.RK_SYNC.triggerDownload(`软考系统架构师25周复习计划表.html`, htmlDoc, "text/html;charset=utf-8");
      showToast("📄 离线计划表已保存");
    });
    box.querySelector("#btnModalMD")?.addEventListener("click", () => {
      const md = window.RK_SYNC.generateStudyPlanMarkdown(window.STUDY_PHASES || [], state.examDate, state.completedTasks);
      window.RK_SYNC.triggerDownload(`软考系统架构师25周复习计划表.md`, md, "text/markdown;charset=utf-8");
      showToast("📝 Markdown 计划清单已导出");
    });
  }

  function handleIncomingHash() {
    const hash = window.location.hash || "";
    if (!hash) return;

    if (hash.startsWith("#sync=") && window.RK_SYNC) {
      try {
        const code = hash.slice("#sync=".length);
        const incoming = window.RK_SYNC.decodeSyncPayload(code);
        state = window.RK_SYNC.mergeStates(state, incoming);
        saveState();
        updateGlobalCounters();
        history.replaceState(null, "", window.location.pathname + window.location.search);
        showToast("✅ 已自动从同步链接合并跨设备复习进度！");
      } catch (e) {
        console.warn("Sync hash failed:", e);
      }
      return;
    }

    if (hash.startsWith("#cloud=")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
      showToast("⚠️ 出于安全考虑，已停用 URL 传递 Token；请使用「🔐 15分钟加密绑定码」或在各设备分别输入 Token");
      return;
    }

    const viewMatch = hash.match(/view=([a-z-]+)/);
    if (viewMatch && ["dashboard", "beginner", "plan", "quiz", "case-essay", "materials"].includes(viewMatch[1])) {
      switchView(viewMatch[1]);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
