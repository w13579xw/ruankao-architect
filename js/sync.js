// 跨设备信息同步引擎（GitHub Gist 私有云双向同步 + 免账号同步口令/链接 + 复习计划多格式导出）
(function () {
  const SYNC_CFG_KEY = "rk_architect_sync_cfg_v1";
  const GIST_FILENAME = "rk-architect-sync-data.json";

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CFG_KEY);
      if (!raw) return { token: "", gistId: "", autoSync: true, lastSyncAt: "" };
      return { token: "", gistId: "", autoSync: true, lastSyncAt: "", ...JSON.parse(raw) };
    } catch {
      return { token: "", gistId: "", autoSync: true, lastSyncAt: "" };
    }
  }

  function saveSyncConfig(cfg) {
    try {
      localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
    } catch (e) {
      console.warn("Save sync config failed:", e);
    }
  }

  // 安全合并布尔映射（支持 per-key 时间戳，确保勾选和取消勾选都能正确跨设备同步）
  function mergeBoolMap(localMap = {}, remoteMap = {}, localTs = {}, remoteTs = {}) {
    const out = {};
    const outTs = {};
    const keys = new Set([...Object.keys(localMap), ...Object.keys(remoteMap)]);
    keys.forEach((k) => {
      const lt = Number(localTs[k] || 0);
      const rt = Number(remoteTs[k] || 0);
      if (lt || rt) {
        if (rt > lt) {
          out[k] = !!remoteMap[k];
          outTs[k] = rt;
        } else {
          out[k] = !!localMap[k];
          outTs[k] = lt;
        }
      } else {
        out[k] = !!(localMap[k] || remoteMap[k]);
      }
    });
    return { map: out, ts: outTs };
  }

  // 智能双向状态合并：避免手机和电脑同时操作互相覆盖丢失进度
  function mergeStates(local, remote) {
    if (!remote || typeof remote !== "object") return local;
    const lMeta = local._meta || {};
    const rMeta = remote._meta || {};

    const tasksMerged = mergeBoolMap(
      local.completedTasks,
      remote.completedTasks,
      lMeta.completedTasksTs,
      rMeta.completedTasksTs
    );
    const lessonsMerged = mergeBoolMap(local.readLessons, remote.readLessons);
    const cardsMerged = mergeBoolMap(local.masteredCards, remote.masteredCards);
    const chkMerged = mergeBoolMap(local.essayChecklist, remote.essayChecklist);
    const matMerged = mergeBoolMap(local.readMaterials, remote.readMaterials);

    // 合并打卡日期（并集去重排序）
    const checkins = [...new Set([...(local.checkins || []), ...(remote.checkins || [])])].sort();

    // 合并答题记录（按时间戳优先，其次保留已答）
    const answers = { ...(local.answers || {}) };
    Object.entries(remote.answers || {}).forEach(([qid, rVal]) => {
      const lVal = answers[qid];
      if (!lVal || (rVal.ts || 0) >= (lVal.ts || 0)) {
        answers[qid] = rVal;
      }
    });

    // 合并收藏与错题
    const bookmarks = [...new Set([...(local.bookmarks || []), ...(remote.bookmarks || [])])];
    const removedWrong = new Set([...(lMeta.removedWrongIds || []), ...(rMeta.removedWrongIds || [])]);
    const wrongIds = [...new Set([...(local.wrongIds || []), ...(remote.wrongIds || [])])].filter(
      (id) => !removedWrong.has(id)
    );

    // 合并论文草稿（保留最新修改的）
    const lEssayTs = Number(lMeta.essayUpdatedAt || 0);
    const rEssayTs = Number(rMeta.essayUpdatedAt || 0);
    let essayDraft = local.essayDraft || "";
    if (rEssayTs > lEssayTs || (!essayDraft && remote.essayDraft)) {
      essayDraft = remote.essayDraft || "";
    }

    // 合并已保存历史论文稿件（按 id 去重）
    const savedMap = new Map();
    [...(local.savedEssays || []), ...(remote.savedEssays || [])].forEach((item) => {
      if (item && item.id) savedMap.set(item.id, item);
    });
    const savedEssays = [...savedMap.values()].sort((a, b) => (b.id > a.id ? 1 : -1)).slice(0, 20);

    // 目标考试日期保留最新修改的
    const lDateTs = Number(lMeta.examDateUpdatedAt || 0);
    const rDateTs = Number(rMeta.examDateUpdatedAt || 0);
    const examDate = rDateTs > lDateTs && remote.examDate ? remote.examDate : (local.examDate || remote.examDate || "2027-05-22");

    return {
      ...local,
      examDate,
      checkins,
      completedTasks: tasksMerged.map,
      readLessons: lessonsMerged.map,
      masteredCards: cardsMerged.map,
      essayChecklist: chkMerged.map,
      readMaterials: matMerged.map,
      answers,
      bookmarks,
      wrongIds,
      essayDraft,
      essayTopicId: rEssayTs > lEssayTs && remote.essayTopicId ? remote.essayTopicId : local.essayTopicId,
      customEssayTitle: rEssayTs > lEssayTs && remote.customEssayTitle ? remote.customEssayTitle : local.customEssayTitle,
      customEssayKeywords: rEssayTs > lEssayTs && remote.customEssayKeywords ? remote.customEssayKeywords : local.customEssayKeywords,
      savedEssays,
      _meta: {
        updatedAt: Math.max(Number(lMeta.updatedAt || 0), Number(rMeta.updatedAt || 0), Date.now()),
        examDateUpdatedAt: Math.max(lDateTs, rDateTs),
        essayUpdatedAt: Math.max(lEssayTs, rEssayTs),
        completedTasksTs: tasksMerged.ts,
        removedWrongIds: [...removedWrong]
      }
    };
  }

  // ==================== UTF-8 Base64URL 编解码（兼容中文字段与URL Hash） ====================
  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64url) {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // 生成紧凑同步载荷（支持“仅复习计划与打卡”超短模式 或 “全部核心进度”）
  function encodeSyncPayload(state, planOnly = true) {
    const doneTaskIds = Object.keys(state.completedTasks || {}).filter((k) => state.completedTasks[k]);
    const readLessonIds = Object.keys(state.readLessons || {}).filter((k) => state.readLessons[k]);
    const masteredCardIds = Object.keys(state.masteredCards || {}).filter((k) => state.masteredCards[k]);

    const compact = {
      v: 1,
      d: state.examDate || "2027-05-22",
      c: state.checkins || [],
      t: doneTaskIds,
      l: readLessonIds,
      m: masteredCardIds
    };
    if (!planOnly) {
      compact.w = state.wrongIds || [];
      compact.b = state.bookmarks || [];
      compact.a = state.answers || {};
      compact.rm = Object.keys(state.readMaterials || {}).filter((k) => state.readMaterials[k]);
    }
    return toBase64Url(JSON.stringify(compact));
  }

  function decodeSyncPayload(encoded) {
    const raw = JSON.parse(fromBase64Url(encoded.trim()));
    if (!raw || raw.v !== 1) throw new Error("同步码格式无效");
    const toMap = (arr) => {
      const obj = {};
      (arr || []).forEach((k) => { obj[k] = true; });
      return obj;
    };
    return {
      examDate: raw.d || "2027-05-22",
      checkins: raw.c || [],
      completedTasks: toMap(raw.t),
      readLessons: toMap(raw.l),
      masteredCards: toMap(raw.m),
      readMaterials: toMap(raw.rm),
      wrongIds: raw.w || [],
      bookmarks: raw.b || [],
      answers: raw.a || {},
      _meta: { updatedAt: Date.now() }
    };
  }

  function bytesToBase64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function base64UrlToBytes(b64url) {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function generatePairPin() {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }

  async function deriveAesKey(passphrase, salt) {
    if (!crypto || !crypto.subtle) {
      throw new Error("当前浏览器环境不支持 Web Crypto 加密，请在 HTTPS 页面打开或在两台设备分别输入 Token");
    }
    const baseKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  // 安全升级：使用 AES-256-GCM + PBKDF2-SHA256 加密 Token，并强制 15 分钟有效期（不再使用裸 Base64）
  async function encryptCloudPairCode(cfg, passphrase, ttlMinutes = 15) {
    const pin = String(passphrase || "").trim();
    if (pin.length < 6) throw new Error("临时配对口令至少需要 6 位");
    if (!cfg || !cfg.token || !cfg.gistId) throw new Error("请先完成一次云端同步后再生成加密绑定码");

    const now = Date.now();
    const payload = JSON.stringify({
      v: 2,
      tk: cfg.token,
      gid: cfg.gistId,
      iat: now,
      exp: now + ttlMinutes * 60 * 1000
    });

    const salt = new Uint8Array(16);
    const iv = new Uint8Array(12);
    crypto.getRandomValues(salt);
    crypto.getRandomValues(iv);

    const key = await deriveAesKey(pin, salt);
    const cipherBuf = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(payload)
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    const packed = new Uint8Array(salt.length + iv.length + cipherBytes.length);
    packed.set(salt, 0);
    packed.set(iv, salt.length);
    packed.set(cipherBytes, salt.length + iv.length);

    return {
      code: "RKENC2." + bytesToBase64Url(packed),
      expiresAt: now + ttlMinutes * 60 * 1000
    };
  }

  async function decryptCloudPairCode(rawCode, passphrase) {
    const trimmed = String(rawCode || "").trim();
    const pin = String(passphrase || "").trim();
    if (!trimmed.startsWith("RKENC2.")) {
      throw new Error("出于安全考虑，仅支持新版 AES 加密绑定码（RKENC2.开头），旧版未加密链接已停用");
    }
    if (pin.length < 6) throw new Error("请输入 6 位以上临时配对口令");

    const packed = base64UrlToBytes(trimmed.slice("RKENC2.".length));
    if (packed.length < 44) throw new Error("加密绑定码不完整，请检查是否复制全");

    const salt = packed.slice(0, 16);
    const iv = packed.slice(16, 28);
    const cipherBytes = packed.slice(28);

    const key = await deriveAesKey(pin, salt);
    let plainBuf;
    try {
      plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipherBytes);
    } catch {
      throw new Error("口令错误或绑定码已损坏，解密失败");
    }

    const obj = JSON.parse(new TextDecoder().decode(plainBuf));
    if (!obj || obj.v !== 2 || !obj.tk || !obj.gid) {
      throw new Error("绑定码内容无效");
    }
    if (!obj.exp || Date.now() > Number(obj.exp)) {
      throw new Error("该加密绑定码已超过 15 分钟有效期，请在原设备重新生成");
    }
    return { token: obj.tk, gistId: obj.gid, autoSync: true, lastSyncAt: "" };
  }

  // ==================== GitHub Gist 私有云双向同步 ====================
  async function syncWithGist(localState, cfg) {
    if (!cfg.token) throw new Error("请先填写 GitHub Token（仅需勾选 gist 权限）");
    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${cfg.token.trim()}`,
      "Content-Type": "application/json"
    };

    let gistId = (cfg.gistId || "").trim();
    let remoteState = null;

    // 1. 如已有 Gist ID，先拉取远端最新数据并合并
    if (gistId) {
      const getRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { headers });
      if (getRes.ok) {
        const gist = await getRes.json();
        const fileObj = gist.files && gist.files[GIST_FILENAME];
        if (fileObj && fileObj.content) {
          try {
            remoteState = JSON.parse(fileObj.content);
          } catch {
            remoteState = null;
          }
        }
      } else if (getRes.status === 404) {
        gistId = ""; // Gist 被删则自动重建
      } else {
        const errText = await getRes.text();
        throw new Error(`拉取云端数据失败 (${getRes.status}): ${errText.slice(0, 120)}`);
      }
    } else {
      // 如果未填 gistId，自动搜索当前账号下是否已有同名 Gist，避免重复创建
      const listRes = await fetch("https://api.github.com/gists?per_page=30", { headers });
      if (listRes.ok) {
        const gists = await listRes.json();
        const found = gists.find((g) => g.files && g.files[GIST_FILENAME]);
        if (found) {
          gistId = found.id;
          const fullRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { headers });
          if (fullRes.ok) {
            const fullGist = await fullRes.json();
            try {
              remoteState = JSON.parse(fullGist.files[GIST_FILENAME].content);
            } catch {
              remoteState = null;
            }
          }
        }
      } else if (listRes.status === 401) {
        throw new Error("GitHub Token 无效或已过期，请检查后重试");
      }
    }

    // 2. 智能合并本地与云端数据
    const mergedState = mergeStates(localState, remoteState);

    // 3. 回写合并后的最新数据到私有 Gist
    const body = JSON.stringify({
      description: "软考高级系统架构设计师备考站 - 跨设备同步数据（私有）",
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(mergedState, null, 2)
        }
      }
    });

    const saveUrl = gistId
      ? `https://api.github.com/gists/${encodeURIComponent(gistId)}`
      : "https://api.github.com/gists";
    const saveMethod = gistId ? "PATCH" : "POST";

    const saveRes = await fetch(saveUrl, { method: saveMethod, headers, body });
    if (!saveRes.ok) {
      const errText = await saveRes.text();
      throw new Error(`上传云端数据失败 (${saveRes.status}): ${errText.slice(0, 120)}`);
    }
    const savedGist = await saveRes.json();
    const nowStr = new Date().toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    const nextCfg = { ...cfg, gistId: savedGist.id, lastSyncAt: nowStr };
    saveSyncConfig(nextCfg);
    return { mergedState, cfg: nextCfg };
  }

  // ==================== 复习计划多格式手机端导出（ICS日历 / 离线HTML / Markdown） ====================
  function pad2(n) { return String(n).padStart(2, "0"); }
  function formatIcsDate(d) {
    return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  }
  function escapeIcsText(s = "") {
    return String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }

  // 生成 iCalendar (.ics) 文件，一键导入 iPhone/Android 系统日历，自动按目标考试日期倒推排期
  function generateStudyPlanICS(phases, examDateStr, completedTasks = {}) {
    const examDate = new Date((examDateStr || "2027-05-22") + "T09:00:00");
    const allWeeks = [];
    (phases || []).forEach((p) => {
      p.weeks.forEach((w) => allWeeks.push({ ...w, phaseBadge: p.badge }));
    });
    const totalWeeks = allWeeks.length;
    const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Ruankao Architect Prep//25-Week Study Plan//CN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:软考系统架构师25周复习计划",
      "X-WR-TIMEZONE:Asia/Shanghai"
    ];

    allWeeks.forEach((w, idx) => {
      // 从考试日倒推每周起点（最后一周落在考试当周）
      const weeksBeforeExam = totalWeeks - 1 - idx;
      const start = new Date(examDate);
      start.setDate(start.getDate() - weeksBeforeExam * 7 - 6);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      const doneCount = w.tasks.filter((t) => completedTasks[t.id]).length;
      const summary = `【软考第${w.week}周】${w.title} (${doneCount}/${w.tasks.length})`;
      const descLines = [
        `阶段：${w.phaseBadge}`,
        `重点：${w.focus}`,
        `资料：${(w.materials || []).map((m) => m.replace("51CTO/", "")).join("、")}`,
        "",
        "本周任务清单："
      ];
      w.tasks.forEach((t, ti) => {
        const mark = completedTasks[t.id] ? "[已完成]" : "[待完成]";
        descLines.push(`${ti + 1}. ${mark} ${t.text} (约${t.mins}分钟)`);
      });

      lines.push(
        "BEGIN:VEVENT",
        `UID:rk-architect-2027-week-${w.week}@w13579xw.github.io`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${formatIcsDate(start)}`,
        `DTEND;VALUE=DATE:${formatIcsDate(end)}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        `DESCRIPTION:${escapeIcsText(descLines.join("\n"))}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT0M",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeIcsText("软考架构师本周复习任务提醒：" + w.title)}`,
        "END:VALARM",
        "END:VEVENT"
      );
    });

    // 加上考试日当天倒计时事件
    const examEnd = new Date(examDate);
    examEnd.setDate(examEnd.getDate() + 1);
    lines.push(
      "BEGIN:VEVENT",
      "UID:rk-architect-2027-exam-day@w13579xw.github.io",
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${formatIcsDate(examDate)}`,
      `DTEND;VALUE=DATE:${formatIcsDate(examEnd)}`,
      "SUMMARY:🎯 软考高级系统架构设计师正式考试日",
      "DESCRIPTION:祝三科全过，顺利拿证！记得携带身份证和准考证。",
      "END:VEVENT",
      "END:VCALENDAR"
    );

    return lines.join("\r\n");
  }

  function generateStudyPlanMarkdown(phases, examDateStr, completedTasks = {}) {
    const out = [
      `# 软考高级 · 系统架构设计师 25 周零基础复习计划`,
      ``,
      `- 目标考试日期：${examDateStr || "2027-05-22"}`,
      `- 在线刷题与进度同步：https://w13579xw.github.io/ruankao-architect/`,
      ``
    ];
    (phases || []).forEach((p) => {
      out.push(`## ${p.badge}：${p.title}（${p.weeksRange}）`, `> 阶段目标：${p.goal}`, ``);
      p.weeks.forEach((w) => {
        out.push(`### 第 ${w.week} 周 · ${w.title}`);
        out.push(`- 重点：${w.focus}`);
        out.push(`- 配套资料：${(w.materials || []).map((m) => m.replace("51CTO/", "")).join(" / ")}`);
        w.tasks.forEach((t) => {
          out.push(`- [${completedTasks[t.id] ? "x" : " "}] ${t.text}（约${t.mins}分钟）`);
        });
        out.push(``);
      });
    });
    return out.join("\n");
  }

  function generateStudyPlanHTML(phases, examDateStr, completedTasks = {}) {
    const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const totalTasks = phases.flatMap((p) => p.weeks.flatMap((w) => w.tasks)).length;
    const doneTasks = phases.flatMap((p) => p.weeks.flatMap((w) => w.tasks)).filter((t) => completedTasks[t.id]).length;
    const sections = phases.map((p) => `
      <section class="phase">
        <div class="phase-hd">${esc(p.badge)} · ${esc(p.title)} <small>${esc(p.weeksRange)}</small></div>
        <p class="goal">🎯 ${esc(p.goal)}</p>
        ${p.weeks.map((w) => `
          <div class="week">
            <div class="wk-title">第 ${w.week} 周 · ${esc(w.title)}</div>
            <div class="wk-sub">${esc(w.focus)} · 📄 ${esc((w.materials || []).map((m) => m.replace("51CTO/", "")).join(" / "))}</div>
            <ul>
              ${w.tasks.map((t) => `<li class="${completedTasks[t.id] ? 'done' : ''}">${completedTasks[t.id] ? '☑' : '☐'} ${esc(t.text)} <span>(${t.mins}分)</span></li>`).join("")}
            </ul>
          </div>
        `).join("")}
      </section>
    `).join("");

    return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>软考系统架构师 25周复习计划表</title>
<style>
body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#F8FAFC;color:#0F172A;max-width:860px;margin:0 auto;padding:18px 14px 40px;line-height:1.6}
header{background:linear-gradient(135deg,#1E3A8A,#2563EB);color:#fff;padding:18px 20px;border-radius:14px;margin-bottom:18px}
header h1{margin:0 0 6px;font-size:20px}header p{margin:0;font-size:13px;opacity:.92}
.phase{margin-bottom:20px}.phase-hd{font-weight:800;font-size:16px;color:#1D4ED8;border-left:4px solid #2563EB;padding-left:10px;margin-bottom:6px}
.phase-hd small{font-weight:500;color:#64748B;font-size:12px}.goal{font-size:13px;color:#475569;margin:0 0 10px}
.week{background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:12px 14px;margin-bottom:10px}
.wk-title{font-weight:700;font-size:14.5px}.wk-sub{font-size:12px;color:#64748B;margin:3px 0 8px}
ul{margin:0;padding-left:0;list-style:none}li{font-size:13.5px;padding:4px 0;border-top:1px dashed #F1F5F9}
li.done{color:#94A3B8;text-decoration:line-through}li span{color:#94A3B8;font-size:12px}
@media print{body{background:#fff}.week{break-inside:avoid}}
</style></head><body>
<header><h1>📅 软考高级系统架构设计师 · 25周零基础复习计划</h1>
<p>目标考试：${esc(examDateStr)} · 导出时进度：${doneTasks}/${totalTasks} 项 · 在线同步站：https://w13579xw.github.io/ruankao-architect/</p></header>
${sections}
</body></html>`;
  }

  function triggerDownload(filename, content, mimeType) {
    if (window.AndroidBridge && typeof window.AndroidBridge.saveFile === "function") {
      try {
        window.AndroidBridge.saveFile(filename, content, mimeType || "application/octet-stream");
        return;
      } catch (e) {
        console.warn("AndroidBridge.saveFile failed, fallback to blob:", e);
      }
    }
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  window.RK_SYNC = {
    loadSyncConfig,
    saveSyncConfig,
    mergeStates,
    encodeSyncPayload,
    decodeSyncPayload,
    generatePairPin,
    encryptCloudPairCode,
    decryptCloudPairCode,
    syncWithGist,
    generateStudyPlanICS,
    generateStudyPlanMarkdown,
    generateStudyPlanHTML,
    triggerDownload
  };
})();
