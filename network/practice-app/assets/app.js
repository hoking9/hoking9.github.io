/* NETFUN LAB — offline practice app */
(function () {
  'use strict';

  const QS = (window.QUESTIONS || []).filter(q => !q.reviewRequired);
  const KS = window.KNOWLEDGE || [];
  const BANK_KEY = 'netfun_bank_mode_v1';
  let bankMode = localStorage.getItem(BANK_KEY) || 'all';
  if (!['all', 'wangdao', 'bank'].includes(bankMode)) bankMode = 'all';
  function pool() {
    if (bankMode === 'wangdao') return QS.filter(q => q.wangdao);
    if (bankMode === 'bank') return QS.filter(q => !q.wangdao);
    return QS;
  }
  const CHAPTERS = (window.COURSE && window.COURSE.chapters) || [];
  const TAG = Object.fromEntries(KS.map(k => [k.id, k]));
  const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
  const TYPE = { single: '单选题', multiple: '多选题', fill: '填空题', judge: '判断题', big: '大题', matching: '连线题' };
  const TYPE_SHORT = { single: '单选', multiple: '多选', fill: '填空', judge: '判断', big: '大题', matching: '连线' };
  const TAG_EN = {
    ch1: 'Architecture', ch2: 'Physical Layer', ch3: 'Data Link Layer',
    ch4: 'Network Layer', ch5: 'Transport Layer', ch6: 'Application Layer',
    'sec1-1': '1.1 Overview', 'sec1-2': '1.2 Layering & Models',
    'sec2-1': '2.1 Communication Basics', 'sec2-2': '2.2 Transmission Media', 'sec2-3': '2.3 PHY Devices',
    'sec3-1': '3.1 DLL Functions', 'sec3-2': '3.2 Framing', 'sec3-3': '3.3 Error Control',
    'sec3-4': '3.4 Flow & Reliable Transfer', 'sec3-5': '3.5 Medium Access Control',
    'sec3-6': '3.6 LAN', 'sec3-7': '3.7 WAN', 'sec3-8': '3.8 Ethernet Switching',
    'sec4-1': '4.1 Network Layer Functions', 'sec4-2': '4.2 IPv4', 'sec4-3': '4.3 IPv6',
    'sec4-4': '4.4 Routing', 'sec4-5': '4.5 IP Multicast', 'sec4-6': '4.6 Mobile IP', 'sec4-7': '4.7 Routers',
    'sec5-1': '5.1 Transport Services', 'sec5-2': '5.2 UDP', 'sec5-3': '5.3 TCP',
    'sec6-1': '6.1 Application Models', 'sec6-2': '6.2 DNS', 'sec6-3': '6.3 FTP',
    'sec6-4': '6.4 Email', 'sec6-5': '6.5 WWW & HTTP',
    architecture: 'Architecture', performance: 'Performance', physical: 'Physical Layer',
    encoding: 'Encoding & Modulation', link: 'Data Link Layer', mac: 'Medium Access Control',
    switching: 'Switching & Bridging', network: 'Network Layer', 'ip-addressing': 'IP Addressing & Subnetting',
    fragmentation: 'IP Fragmentation', routing: 'Routing & Forwarding', transport: 'Transport Layer',
    tcp: 'TCP', udp: 'UDP', application: 'Application Layer', dns: 'DNS', http: 'HTTP',
    ftp: 'FTP', comprehensive: 'Comprehensive Problems'
  };
  const STORE_KEY = 'netfun_practice_v1';
  const PROFILES_KEY = 'netfun_profiles_v2';
  const VISITOR_KEY = 'netfun_visitor_v2';
  const LANG_KEY = 'netfun_lang_v1';
  const GITHUB_REPO = 'hoking9/hoking9.github.io';

  const view = document.getElementById('view');
  const toastEl = document.getElementById('toast');
  let lang = localStorage.getItem(LANG_KEY) || 'en';
  if (!['zh', 'en'].includes(lang)) lang = 'en';
  localStorage.setItem(LANG_KEY, lang);

  /* ---------------- visitor profiles / storage ---------------- */
  function emptyData() {
    return { progress: {}, wrong: {}, history: [] };
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  function newVisitorId() {
    return 'V-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  let profiles = readJSON(PROFILES_KEY, {});
  let visitorState = readJSON(VISITOR_KEY, null);
  let visitor = null;

  // Migrate the old single-profile data on first run.
  if (!visitorState || !profiles[visitorState.id]) {
    let legacy = null;
    if (!Object.keys(profiles).length) {
      legacy = readJSON(STORE_KEY, null);
    }
    const id = newVisitorId();
    profiles[id] = {
      id,
      nickname: '访客 ' + id.slice(-4),
      createdAt: Date.now(),
      data: legacy ? {
        progress: legacy.progress || {},
        wrong: legacy.wrong || {},
        history: legacy.history || [],
      } : emptyData(),
    };
    visitorState = { id };
    writeJSON(PROFILES_KEY, profiles);
    writeJSON(VISITOR_KEY, visitorState);
  }
  visitor = profiles[visitorState.id];
  let store = visitor.data;

  function persist() {
    visitor.data = store;
    profiles[visitor.id] = visitor;
    writeJSON(PROFILES_KEY, profiles);
    writeJSON(VISITOR_KEY, { id: visitor.id });
  }

  function switchVisitor(id) {
    if (!profiles[id]) return false;
    visitor = profiles[id];
    visitorState = { id };
    store = visitor.data;
    writeJSON(VISITOR_KEY, visitorState);
    updateSidebar();
    return true;
  }

  function createVisitor(nickname) {
    const id = newVisitorId();
    profiles[id] = {
      id,
      nickname: (nickname || '访客 ' + id.slice(-4)).slice(0, 30),
      createdAt: Date.now(),
      data: emptyData(),
    };
    switchVisitor(id);
    return id;
  }

  /* ---------------- helpers ---------------- */
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const pick = (t, n) => shuffle(pool().filter(q => q.type === t)).slice(0, n);
  const arr = v => Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]);
  const norm = s => String(s ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s*\/\s*/g, '/');

  function answersMatch(input, expected) {
    const x = norm(input);
    const y = norm(expected);
    if (!x || !y) return false;
    if (x === y) return true;
    if (expected === 'T') return ['true', '正确', '对'].includes(x);
    if (expected === 'F') return ['false', '错误', '错'].includes(x);
    if (y === 'inf') return ['infinity', '∞'].includes(x);
    if (/^\d+b$/.test(y)) return x.replace(/\s*(bytes?|字节|b)$/, 'b') === y;
    const mac = /^(?:[a-f\d]{2}[:-]){5}[a-f\d]{2}$/;
    if (mac.test(y) && mac.test(x)) return x.replace(/-/g, ':') === y.replace(/-/g, ':');
    // Keep binary words, addresses and fractions intact. Strip only decimal padding.
    const decimal = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;
    const unpad = v => v.includes('.') ? v.replace(/0+$/, '').replace(/\.$/, '') : v;
    return decimal.test(y) && !/^[01]{8,}$/.test(y) && decimal.test(x) && unpad(x) === unpad(y);
  }
  const qById = id => QS.find(q => q.id === id);
  const FIG_V = '20261201o';
  const figURL = src => src + (src.includes('?') ? '&' : '?') + 'v=' + FIG_V;

  function figHTML(q) {
    if (!q.image) return '';
    const id = q.imageId || ('FIG-' + q.id);
    return `<div class="fig-wrap">
      <img class="q-figure" src="${figURL(q.image)}" alt="question figure">
      <div class="fig-meta"><span class="fig-id">${esc(id)}</span><button class="fig-feedback" data-action="open-feedback" data-img="${esc(id)}">反馈此图</button></div>
    </div>`;
  }
  function openFeedback(imageId, type) {
    const modal = document.getElementById('feedbackModal');
    if (!modal) return;
    const sealed = document.getElementById('fbSealed');
    const form = document.getElementById('fbForm');
    if (sealed) sealed.hidden = false;
    if (form) form.hidden = true;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeFeedback() {
    const m = document.getElementById('feedbackModal');
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  }

  function feedbackPayload() {
    const type = document.getElementById('fbType').value || '其他';
    const id = (document.getElementById('fbImageId').value || '').trim();
    const reason = (document.getElementById('fbReason').value || '').trim();
    const title = `[${type}] ${id || '项目反馈'}`;
    const body = `反馈类型：${type}\n图片/题目 ID：${id || '未填写'}\n问题描述：${reason || '未填写'}\n页面：${location.href}`;
    return { type, id, reason, title, body };
  }

  function submitFeedback() {
    const { type, id, reason, title, body } = feedbackPayload();
    if (type === '图片问题' && !id) { toast('图片问题请填写图片 ID'); return; }
    if (!reason) { toast('请填写问题描述'); return; }
    const url = `https://github.com/${GITHUB_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank', 'noopener');
    closeFeedback();
    toast('已打开 GitHub Issue，请登录后点击 Create issue');
  }

  function copyFeedback() {
    const { title, body } = feedbackPayload();
    const text = `${title}\n\n${body}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast('反馈内容已复制')).catch(() => toast('复制失败'));
    } else {
      toast('当前浏览器不支持剪贴板');
    }
  }

  const chapterName = id => (CH[id] && CH[id].cn) || id;
  const chapterEn = id => (CH[id] && CH[id].en) || '';
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const today = () => new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });

  function tagChips(tags) {
    return (tags || []).map(id => {
      const t = TAG[id] || { name: id, color: '#64748b' };
      return `<span class="tag" style="--dot:${t.color}">${esc(t.name)}</span>`;
    }).join('');
  }

  function biBlock(zh, en) {
    zh = (zh || '').trim();
    en = (en || '').trim();
    if (!en && !zh) return '';
    if (lang === 'en') return `<div class="bi-en">${esc(en || zh)}</div>`;
    return `<div class="bi-zh">${esc(zh || en)}</div>`;
  }

  function stemHTML(q) {
    return biBlock(q.stem_zh || q.stem || '', q.stem_en || '');
  }

  function explainHTML(q) {
    return biBlock(q.explanation_zh || q.explanation || '', q.explanation_en || '');
  }

  function knowledgeIdOf(q) {
    if (q.knowledge && TAG[q.knowledge]) return q.knowledge;
    const sec = (q.tags || []).find(t => t.startsWith('sec') && TAG[t]);
    if (sec) return sec;
    return (q.tags || []).find(t => TAG[t]) || 'ch1';
  }

  function optionText(q, i, which) {
    const zh = (q.options_zh && q.options_zh.length) ? q.options_zh : (q.options || []);
    const en = q.options_en || [];
    const arr = which === 'zh' ? zh : en;
    return arr[i] || '';
  }

  function typeBadge(q) {
    return `<span class="type-badge ${q.type}">${TYPE[q.type] || q.type}</span>`;
  }

  function stats() {
    const list = pool();
    const ids = new Set(list.map(q => q.id));
    let attempts = 0, correct = 0, attempted = 0;
    Object.keys(store.progress).forEach(id => {
      if (!ids.has(id)) return;
      const p = store.progress[id];
      if (p.attempts > 0) attempted++;
      attempts += p.attempts || 0;
      correct += p.correct || 0;
    });
    return {
      total: list.length, attempted, attempts, correct,
      accuracy: attempts ? Math.round(correct / attempts * 100) : null,
      wrong: Object.keys(store.wrong).filter(id => ids.has(id)).length
    };
  }

  function blockStats(list) {
    let attempted = 0, correct = 0, done = 0;
    list.forEach(q => {
      const p = store.progress[q.id];
      if (p && p.attempts) { done++; attempted += p.attempts; correct += p.correct || 0; }
    });
    return { done, total: list.length, accuracy: attempted ? Math.round(correct / attempted * 100) : null };
  }

  function tagStats(id) {
    const list = pool().filter(q => (q.tags || []).includes(id));
    return blockStats(list);
  }

  function record(id, ok) {
    const p = store.progress[id] || { attempts: 0, correct: 0 };
    p.attempts += 1;
    if (ok) p.correct += 1;
    store.progress[id] = p;
    persist();
  }

  function addWrong(id, answer) {
    const w = store.wrong[id] || { count: 0, lastAnswer: '', ts: 0 };
    w.count += 1;
    w.lastAnswer = answer || '';
    w.ts = Date.now();
    store.wrong[id] = w;
    persist();
  }

  function isCorrect(q, answer) {
    const ans = arr(answer);
    if (q.type === 'single' || q.type === 'judge') return ans[0] === q.answer[0];
    if (q.type === 'multiple') {
      const a = [...new Set(ans)].sort().join(',');
      const b = [...new Set(q.answer)].sort().join(',');
      return a === b && a !== '';
    }
    if (q.type === 'fill') {
      return q.answer.every((v, i) => answersMatch(ans[i], v));
    }
    if (q.type === 'matching') {
      return q.answer.every((v, i) => ans[i] === v);
    }
    if (q.type === 'big') {
      return (q.subs || []).every((s, i) => answersMatch(ans[i], s.a));
    }
    return null;
  }

  function optionLabel(q, i) {
    const zh = optionText(q, i, 'zh');
    const en = optionText(q, i, 'en');
    return lang === 'en' ? (en || zh) : (zh || en);
  }

  function answerText(q, answer) {
    const ans = arr(answer);
    if (q.type === 'single' || q.type === 'judge' || q.type === 'multiple') {
      if (!ans.length) return '未作答';
      return ans.map(l => {
        const i = 'ABCD'.indexOf(l);
        return l + (i >= 0 ? '. ' + optionLabel(q, i) : '');
      }).join(' / ');
    }
    if (q.type === 'fill') {
      return ans.length ? ans.map(x => x || '—').join(' | ') : '未作答';
    }
    if (q.type === 'matching') {
      const lefts = lang === 'en' ? q.left_en : q.left_zh;
      const rights = lang === 'en' ? q.right_en : q.right_zh;
      return ans.length ? ans.map((l, i) => `${lefts[i]} → ${l || '—'}. ${rights['ABCDE'.indexOf(l)] || ''}`).join(' / ') : '未作答';
    }
    return answer || '未作答';
  }

  function correctText(q) {
    if (q.type === 'big') return q.answer_zh || q.answer || '';
    if (q.type === 'fill') return q.answer.join(' | ');
    if (q.type === 'matching') return q.answer.map((l, i) => `${i + 1}—${l}`).join('；');
    return q.answer.map(l => {
      const i = 'ABCD'.indexOf(l);
      return l + (i >= 0 ? '. ' + optionLabel(q, i) : '');
    }).join(' / ');
  }

  function correctHTML(q) {
    if (q.type === 'big') {
      return biBlock(q.answer_zh || q.answer || '', q.answer_en || '');
    }
    if (q.type === 'fill') return `<div class="bi-zh">${esc(q.answer.join(' | '))}</div>`;
    if (q.type === 'matching') {
      return `<div class="bi-zh">${q.answer.map((l, i) => `${i + 1}—${l}`).join('；')}</div>`;
    }
    return `<div class="bi-zh">${esc(q.answer.map(l => l + '. ' + optionLabel(q, 'ABCD'.indexOf(l))).join(' / '))}</div>`;
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function setNav(viewName) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
  }

  function updateSidebar() {
    const s = stats();
    document.getElementById('sideTotal').textContent = s.total;
    document.getElementById('sideAcc').textContent = s.accuracy == null ? '—' : s.accuracy + '%';
    const badge = document.getElementById('wrongBadge');
    badge.textContent = s.wrong;
    badge.style.display = s.wrong ? 'inline-block' : 'none';
    document.getElementById('sideBar').style.width = pct(s.attempted, s.total) + '%';
    const nameEl = document.getElementById('profileName');
    const idEl = document.getElementById('profileId');
    const avatarEl = document.getElementById('profileAvatar');
    if (nameEl) nameEl.textContent = visitor.nickname;
    if (idEl) idEl.textContent = visitor.id;
    if (avatarEl) avatarEl.textContent = (visitor.nickname || 'V').trim().charAt(0).toUpperCase() || 'V';
  }

  /* ---------------- visitor profile modal ---------------- */
  function openProfile() {
    const modal = document.getElementById('profileModal');
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    renderProfile();
  }

  function closeProfile() {
    const modal = document.getElementById('profileModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function renderProfile() {
    const body = document.getElementById('profileBody');
    if (!body) return;
    const attempts = Object.values(store.progress).reduce((a, p) => a + (p.attempts || 0), 0);
    const correct = Object.values(store.progress).reduce((a, p) => a + (p.correct || 0), 0);
    const accuracy = attempts ? Math.round(correct / attempts * 100) : null;
    const wrong = Object.keys(store.wrong).filter(id => qById(id)).length;
    const created = new Date(visitor.createdAt || Date.now()).toLocaleDateString('zh-CN');
    const options = Object.values(profiles).map(p =>
      `<option value="${p.id}" ${p.id === visitor.id ? 'selected' : ''}>${esc(p.nickname)} · ${p.id}</option>`
    ).join('');
    body.innerHTML = `
      <div class="profile-head">
        <div class="profile-avatar big" id="profileAvatarBig">${esc((visitor.nickname || 'V').trim().charAt(0).toUpperCase() || 'V')}</div>
        <div>
          <h3>访客档案</h3>
          <p>${visitor.id} · 创建于 ${created}</p>
        </div>
      </div>
      <div class="profile-field">
        <label for="nicknameInput">昵称</label>
        <div class="profile-inline">
          <input id="nicknameInput" maxlength="30" value="${esc(visitor.nickname)}" placeholder="给自己起个名字">
          <button class="btn btn-soft btn-sm" data-paction="save-name">保存</button>
        </div>
      </div>
      <div class="profile-stats">
        <div><b>${attempts}</b><span>累计作答</span></div>
        <div><b>${accuracy == null ? '—' : accuracy + '%'}</b><span>正确率</span></div>
        <div><b>${wrong}</b><span>错题</span></div>
        <div><b>${store.history.length}</b><span>模考</span></div>
      </div>
      <div class="profile-block">
        <div class="profile-block-title">切换访客</div>
        <div class="profile-inline">
          <select id="visitorSelect">${options}</select>
          <button class="btn btn-outline btn-sm" data-paction="switch">切换</button>
        </div>
        <p class="profile-note">同一浏览器可保存多个访客档案，答题记录互不混用。</p>
      </div>
      <div class="profile-block">
        <div class="profile-block-title">备份与迁移</div>
        <div class="profile-actions">
          <button class="btn btn-outline btn-sm" data-paction="export">导出记录 JSON</button>
          <button class="btn btn-outline btn-sm" data-paction="import">导入记录</button>
          <button class="btn btn-soft btn-sm" data-paction="new">新建访客</button>
        </div>
        <p class="profile-note">记录默认只存在当前浏览器。换设备、换浏览器或部署到新域名后，可用导出/导入迁移。</p>
        <input id="importFile" type="file" accept=".json,application/json" hidden>
      </div>
      <div class="profile-foot">
        <button class="btn btn-danger btn-sm" data-paction="reset">清空当前访客记录</button>
        <button class="btn btn-outline btn-sm" data-paction="close">关闭</button>
      </div>`;
  }

  function handleProfileAction(e) {
    const el = e.target.closest('[data-paction]');
    if (!el) return;
    const action = el.dataset.paction;
    if (action === 'close') { closeProfile(); return; }
    if (action === 'save-name') {
      const input = document.getElementById('nicknameInput');
      const name = (input.value || '').trim();
      if (!name) { toast('昵称不能为空'); return; }
      visitor.nickname = name.slice(0, 30);
      persist();
      updateSidebar();
      renderProfile();
      toast('昵称已保存');
      return;
    }
    if (action === 'export') {
      const payload = {
        app: 'netfun-lab', version: 2,
        exportedAt: new Date().toISOString(),
        visitor: { id: visitor.id, nickname: visitor.nickname, createdAt: visitor.createdAt },
        data: store,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'netfun-' + visitor.id + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('记录已导出');
      return;
    }
    if (action === 'import') {
      const input = document.getElementById('importFile');
      if (input) input.click();
      return;
    }
    if (action === 'new') {
      const id = createVisitor('访客 ' + Math.random().toString(36).slice(2, 6).toUpperCase());
      persist();
      closeProfile();
      go('home');
      toast('已新建访客 ' + id);
      return;
    }
    if (action === 'switch') {
      const sel = document.getElementById('visitorSelect');
      if (sel && switchVisitor(sel.value)) {
        closeProfile();
        go('home');
        toast('已切换到 ' + visitor.nickname);
      }
      return;
    }
    if (action === 'reset') {
      if (!confirm('确定清空当前访客的全部练习记录、错题本和模考历史吗？')) return;
      store.progress = {};
      store.wrong = {};
      store.history = [];
      persist();
      closeProfile();
      go('home');
      toast('当前访客记录已清空');
    }
  }

  function handleImportFile(file) {
    if (!file) return;
    file.text().then(text => {
      let payload;
      try { payload = JSON.parse(text); } catch (e) { throw new Error('不是有效的 JSON 文件'); }
      if (!payload || !payload.data || typeof payload.data !== 'object' || !payload.data.progress) {
        throw new Error('不是 NETFUN LAB 导出的记录文件');
      }
      const nick = (payload.visitor && payload.visitor.nickname ? payload.visitor.nickname : '导入访客') + ' · 导入';
      const id = createVisitor(nick);
      profiles[id].data = {
        progress: payload.data.progress || {},
        wrong: payload.data.wrong || {},
        history: payload.data.history || [],
      };
      store = profiles[id].data;
      persist();
      closeProfile();
      go('home');
      toast('已导入为新访客 ' + id);
    }).catch(err => {
      toast(err.message || '导入失败');
    });
  }

  /* ---------------- knowledge modal / language ---------------- */
  let currentKnowledge = null;

  function openKnowledge(id) {
    if (!TAG[id]) { toast('暂无该知识点讲解'); return; }
    currentKnowledge = id;
    const modal = document.getElementById('knowledgeModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    renderKnowledgeBody();
  }

  function closeKnowledge() {
    const modal = document.getElementById('knowledgeModal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function renderKnowledgeBody() {
    if (!currentKnowledge) return;
    const k = TAG[currentKnowledge];
    const body = document.getElementById('knowledgeBody');
    const total = tagStats(currentKnowledge).total;
    body.innerHTML = `
      <div class="k-head">
        <h3>${esc(k.name)}</h3>
        <div class="en">${esc(TAG_EN[currentKnowledge] || k.id)}</div>
      </div>
      <div class="k-section-label">${lang === 'en' ? 'English Explanation' : '中文讲解 · Chinese'}</div>
      <div class="k-text ${lang === 'en' ? 'en' : ''}">${esc(lang === 'en' ? (k.en || 'English explanation is being prepared.') : (k.zh || '暂无中文讲解。'))}</div>
      <div class="k-actions">
        <button class="btn btn-primary btn-sm" data-kaction="practice" data-tag="${currentKnowledge}">开始该知识点练习（${total} 题）</button>
        <button class="btn btn-outline btn-sm" data-kaction="close">关闭</button>
      </div>`;
  }

  function updateLangButton() {
    const btn = document.getElementById('langToggle');
    if (!btn) return;
    btn.querySelector('.en').classList.toggle('active', lang === 'en');
    btn.querySelector('.cn').classList.toggle('active', lang === 'zh');
  }

  function setLang(next) {
    if (!['zh', 'en'].includes(next)) return;
    lang = next;
    localStorage.setItem(LANG_KEY, next);
    updateLangButton();
    if (document.getElementById('knowledgeModal').classList.contains('open')) renderKnowledgeBody();
    if (session) renderSession();
    else if (exam) { if (exam.submitted) renderResult(); else renderExam(); }
    else render();
  }

  function setBankMode(next) {
    if (!['all', 'wangdao', 'bank'].includes(next) || next === bankMode) return;
    if (session || (exam && !exam.submitted)) {
      if (!confirm('切换题库会退出当前练习，确定切换吗？')) return;
      session = null;
      if (exam) { if (exam.timer) clearInterval(exam.timer); exam = null; }
    }
    bankMode = next;
    localStorage.setItem(BANK_KEY, bankMode);
    updateBankButtons();
    if (currentView === 'exam' && !exam) currentView = 'exam';
    if (currentView === 'home' || currentView === 'blocks' || currentView === 'knowledge' || currentView === 'wrong' || currentView === 'exam') render();
    else { currentView = 'home'; setNav('home'); render(); }
    updateSidebar();
  }

  function updateBankButtons() {
    document.querySelectorAll('#bankSwitch [data-bank]').forEach(b => b.classList.toggle('active', b.dataset.bank === bankMode));
  }

  /* ---------------- views ---------------- */
  function render() {
    const fn = {
      home: renderHome,
      blocks: renderBlocks,
      knowledge: renderKnowledge,
      wrong: renderWrong,
      exam: renderExamIntro,
      help: renderHelp
    }[stateView()];
    view.innerHTML = fn ? fn() : renderHome();
    updateSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  let currentView = 'home';
  function stateView() { return currentView; }
  function go(name) {
    if (exam && !exam.submitted) {
      if (!confirm('离开将放弃当前这次随机期末练习，确定离开吗？')) return;
      if (exam.timer) clearInterval(exam.timer);
      exam = null;
    }
    if (session) session = null;
    if (exam && exam.timer) { clearInterval(exam.timer); exam.timer = null; }
    currentView = name;
    setNav(name);
    render();
  }

  function renderHelp() {
    return `<div class="page-top"><div><div class="eyebrow">HELP CENTER</div><h1 class="page-title">使用帮助</h1><div class="page-sub">3 分钟了解题库、练习模式、快捷操作与反馈方式。</div></div></div>
      <div class="help-grid">
        <div class="card help-card">
          <div class="q-id">START HERE</div><h3>1. 选择练习方式</h3>
          <p><b>分块练习</b>：按章节或题型抽题，每块最多 12 题，适合日常刷题。</p>
          <p><b>知识点</b>：按 TCP、子网、路由、DNS 等标签筛选；点卡片看讲解，点“练习”做专项。</p>
          <p><b>随机期末</b>：22 题、60 分钟，含连线题与 3 道大题，交卷后自动判分。</p>
          <p><b>错题本</b>：练习和模考中的错题会自动收集，可重做、看答案、移出。</p>
          <p><b>题库选择</b>：顶部可切换“混合 / 王道 / 库题”；切换后分块、知识点、期末和统计都会按所选题库计算。</p>
        </div>
        <div class="card help-card">
          <div class="q-id">LANGUAGE</div><h3>2. 中英文切换</h3>
          <p>右上角 <b>EN/CN</b> 按钮切换题干、选项、答案和解析；默认英文。</p>
          <p>语言选择会保存在当前浏览器，下次打开继续保持。</p>
          <p><b>知识点讲解</b>也会跟随语言切换。</p>
        </div>
        <div class="card help-card">
          <div class="q-id">EXAM</div><h3>3. 随机期末怎么判分</h3>
          <p>单选、多选、判断、填空、连线由系统自动比对参考答案。</p>
          <p>大题按空/分问题输入，交卷时逐空比对；建议只填数字、术语或短语。</p>
          <p>交卷后可在“逐题回顾”里查看正确答案与解析。</p>
        </div>
        <div class="card help-card">
          <div class="q-id">IMAGES</div><h3>4. 图片 ID 与反馈</h3>
          <p>每张配图下方都有一个 ID，例如 <code>FIG-WD53-56</code>。</p>
          <p>反馈功能目前暂停开发，点击“反馈”或“反馈此图”会显示提示；如需反馈请直接联系作者。</p>
          <p>保留图片 ID 是为了后续反馈功能开放后能准确定位。</p>
        </div>
        <div class="card help-card">
          <div class="q-id">RECORDS</div><h3>5. 答题记录</h3>
          <p>记录保存在当前浏览器的访客档案中，不同访客互不混用。</p>
          <p>左下角“档案与记录”可改昵称、切换/新建访客、导出或导入 JSON。</p>
          <p>换设备不会自动同步，请用导出/导入迁移。</p>
        </div>
        <div class="card help-card">
          <div class="q-id">TIPS</div><h3>6. 快捷提示</h3>
          <p>练习中答错会自动进入错题本；大题答错也会记录。</p>
          <p>随机期末可以点击题号面板跳题，交卷前可检查未答题。</p>
          <p>图片显示过小或信息被裁切时，记下图片 ID 并反馈。</p>
        </div>
      </div>
      <div class="card help-card" style="margin-top:14px">
        <div class="q-id">FAQ</div><h3>常见问题</h3>
        <p><b>为什么刷新后记录没了？</b>记录只存在当前浏览器，清理浏览器数据会删除，建议先导出 JSON。</p>
        <p><b>反馈功能什么时候开放？</b>目前暂停开发；点击反馈按钮会显示“敬请期待”，请直接联系作者。</p>
        <p><b>可以离线使用吗？</b>可以，直接打开 index.html 即可；GitHub Pages 只是托管方式。</p>
      </div>`;
  }

  function renderHome() {
    const s = stats();
    const list = pool();
    const wdCount = list.filter(q => q.wangdao).length;
    const bankCount = list.length - wdCount;
    const last = store.history[store.history.length - 1];
    const recentWrong = Object.keys(store.wrong).filter(id => qById(id))
      .sort((a, b) => (store.wrong[b].ts || 0) - (store.wrong[a].ts || 0)).slice(0, 3);
    return `
      <div class="page-top">
        <div>
          <div class="eyebrow">NETFUN PRACTICE LAB</div>
          <h1 class="page-title">把题库，练成自己的知识网。</h1>
          <div class="page-sub">${today()} · 分块练习 · 知识点专项 · 随机期末 · 错题回炉</div>
        </div>
      </div>

      <section class="hero">
        <div class="hero-inner">
          <div class="hero-kicker">COMPUTER NETWORKS · FINAL SPRINT</div>
          <h2>今天，从一道<span>好题</span>开始。</h2>
          <p>题库覆盖体系结构、物理层、数据链路层、网络层、传输层与应用层。每道题都带知识点标签，练习记录自动保存在本地。</p>
          <div class="hero-actions">
            <button class="btn btn-amber" data-action="start-exam">开始随机期末 · ${Object.values(examQuota()).reduce((a,b)=>a+b,0)} 题</button>
            <button class="btn btn-ghost" data-action="go" data-view="blocks">进入分块练习</button>
          </div>
        </div>
      </section>

      <div class="stat-grid">
        <div class="stat-card"><div class="stat-label">题库总量</div><div class="stat-value">${s.total}<small>题</small></div><div class="stat-delta">${wdCount} 王道题 · ${bankCount} 题库题</div></div>
        <div class="stat-card"><div class="stat-label">已练题目</div><div class="stat-value">${s.attempted}<small>/ ${s.total}</small></div><div class="stat-delta">累计作答 ${s.attempts} 次</div></div>
        <div class="stat-card"><div class="stat-label">总正确率</div><div class="stat-value">${s.accuracy == null ? '—' : s.accuracy + '<small>%</small>'}</div><div class="stat-delta">按每次作答统计</div></div>
        <div class="stat-card"><div class="stat-label">错题本</div><div class="stat-value">${s.wrong}<small>题</small></div><div class="stat-delta">${last ? '上次模考 ' + last.score + ' / ' + last.total : '还没有模考记录'}</div></div>
      </div>

      <div class="section-head">
        <div><h3>章节练习</h3><p>按知识块推进，每个章节自动抽取练习。</p></div>
        <button class="link-btn" data-action="go" data-view="blocks">查看全部 →</button>
      </div>
      <div class="card-grid">
        ${CHAPTERS.slice(0, 6).map(ch => chapterCard(ch)).join('')}
      </div>

      <div class="section-head">
        <div><h3>继续加练</h3><p>短平快的专项入口。</p></div>
      </div>
      <div class="card-grid">
        <div class="card chapter-card" data-action="start-tag" data-tag="tcp">
          <div class="num">TCP</div><h4>TCP 专项</h4><div class="en">Sequence, ACK, flow & congestion control</div>
          <div class="chapter-meta"><span>${tagStats('tcp').total} 题</span><span>${tagStats('tcp').accuracy == null ? '未练' : tagStats('tcp').accuracy + '%'}</span></div>
          <div class="progress"><i style="width:${pct(tagStats('tcp').done, tagStats('tcp').total)}%"></i></div>
        </div>
        <div class="card chapter-card" data-action="start-tag" data-tag="ip-addressing">
          <div class="num">IP</div><h4>子网与 CIDR</h4><div class="en">Masks, subnetting, aggregation</div>
          <div class="chapter-meta"><span>${tagStats('ip-addressing').total} 题</span><span>${tagStats('ip-addressing').accuracy == null ? '未练' : tagStats('ip-addressing').accuracy + '%'}</span></div>
          <div class="progress"><i style="width:${pct(tagStats('ip-addressing').done, tagStats('ip-addressing').total)}%"></i></div>
        </div>
        <div class="card chapter-card" data-action="start-type" data-type="big">
          <div class="num">BIG</div><h4>大题专项</h4><div class="en">Delay, subnetting, fragmentation, TCP</div>
          <div class="chapter-meta"><span>${pool().filter(q => q.type === 'big').length} 题</span><span>所有小问答对计分</span></div>
          <div class="progress"><i style="width:${pct(blockStats(pool().filter(q => q.type === 'big')).done, pool().filter(q => q.type === 'big').length)}%"></i></div>
        </div>
      </div>

      ${recentWrong.length ? `
      <div class="section-head"><div><h3>最近错题</h3><p>趁热打铁，回炉一遍。</p></div><button class="link-btn" data-action="go" data-view="wrong">打开错题本 →</button></div>
      <div class="wrong-list">
        ${recentWrong.map(id => wrongMini(qById(id))).join('')}
      </div>` : ''}
    `;
  }

  function chapterCard(ch) {
    const list = pool().filter(q => q.chapter === ch.id);
    const st = blockStats(list);
    const tags = [...new Set(list.flatMap(q => q.tags || []))].slice(0, 3);
    return `
      <div class="card chapter-card" data-action="start-block" data-chapter="${ch.id}">
        <div class="num">${ch.id.toUpperCase()}</div>
        <h4>${esc(ch.cn)}</h4>
        <div class="en">${esc(ch.en)}</div>
        <div class="tag-wrap">${tags.map(t => `<span class="tag" style="--dot:${(TAG[t] || {}).color || '#64748b'}">${esc((TAG[t] || {}).name || t)}</span>`).join('')}</div>
        <div class="chapter-meta"><span>${st.total} 题</span><span>${st.accuracy == null ? '未练' : '正确率 ' + st.accuracy + '%'}</span></div>
        <div class="progress"><i style="width:${pct(st.done, st.total)}%"></i></div>
        <div class="chapter-foot"><span class="pill">${st.done}/${st.total} 已练</span><span class="btn btn-soft btn-sm">开始练 →</span></div>
      </div>`;
  }

  function renderBlocks() {
    const all = blockStats(pool());
    return `
      <div class="page-top">
        <div><div class="eyebrow">BLOCK PRACTICE</div><h1 class="page-title">分块练习</h1><div class="page-sub">按章节或题型切块，每块最多 12 题，提交后立即看解析。</div></div>
        <div class="card" style="padding:14px 18px;text-align:right"><div class="stat-label">总进度</div><div class="stat-value" style="font-size:22px">${all.done}<small>/ ${all.total}</small></div></div>
      </div>
      <div class="card-grid">
        ${CHAPTERS.map(ch => chapterCard(ch)).join('')}
      </div>
      <div class="section-head"><div><h3>题型专项</h3><p>不想按章节？按题型刷。</p></div></div>
      <div class="card-grid">
        ${[
          ['single', '单选题', '概念辨析与计算'],
          ['multiple', '多选题', '多知识点组合'],
          ['fill', '填空题', '术语与数值'],
          ['judge', '判断题', '易错概念'],
          ['matching', '连线题', '概念与层次对应'],
          ['big', '大题', '计算与综合分析']
        ].map(([t, name, desc]) => {
          const list = pool().filter(q => q.type === t);
          const st = blockStats(list);
          return `<div class="card chapter-card" data-action="start-type" data-type="${t}">
            <div class="num">${TYPE_SHORT[t] || t}</div><h4>${name}</h4><div class="en">${desc}</div>
            <div class="chapter-meta"><span>${list.length} 题</span><span>${st.accuracy == null ? '未练' : st.accuracy + '%'}</span></div>
            <div class="progress"><i style="width:${pct(st.done, list.length)}%"></i></div>
          </div>`;
        }).join('')}
      </div>`;
  }

  function renderKnowledge() {
    return `
      <div class="page-top">
        <div><div class="eyebrow">KNOWLEDGE MAP</div><h1 class="page-title">知识点</h1><div class="page-sub">53 个知识点，每个都有中英讲解与王道 B 站视频；点卡片看讲解，点“练习”直接刷题。</div></div>
      </div>
      <div class="card-grid">
        ${KS.map(k => {
          const st = tagStats(k.id);
          return `<div class="card tag-card" data-action="open-knowledge" data-k="${k.id}">
            <div class="tag-top"><div class="tag-name">${esc(k.name)}</div><span class="dot" style="background:${k.color}"></span></div>
            <div class="tag-en">${esc(TAG_EN[k.id] || k.id)}</div>
            <div class="tag-stats"><span>${st.total} 题</span><span>${st.accuracy == null ? '未练' : '正确率 ' + st.accuracy + '%'}</span></div>
            <div class="progress"><i style="width:${pct(st.done, st.total)}%;background:${k.color}"></i></div>
            <div class="chapter-foot"><span class="pill">📖 讲解</span><button class="btn btn-soft btn-sm" data-action="start-tag" data-tag="${k.id}">练习 ${st.total} 题</button></div>
          </div>`;
        }).join('')}
      </div>`;
  }

  function wrongMini(q) {
    const w = store.wrong[q.id] || { count: 1 };
    return `<div class="wrong-item">
      <div class="wrong-top"><div class="q-left"><span class="q-id">${q.id}</span>${typeBadge(q)}${q.wangdao ? '<span class="type-badge wangdao">王道</span>' : ''}${tagChips(q.tags)}</div><span class="wrong-count">错 ${w.count} 次</span></div>
      <div class="wrong-stem">${stemHTML(q)}</div>
      <div class="wrong-actions">
        <button class="btn btn-soft btn-sm" data-action="wrong-retry" data-id="${q.id}">重做</button>
        <button class="btn btn-outline btn-sm" data-action="wrong-toggle" data-id="${q.id}">看答案</button>
      </div>
      <div id="wa-${q.id}" style="display:none" class="answer-panel"><div class="ans-main">答案：${correctHTML(q)}</div><div class="ans-expl">${explainHTML(q)}</div></div>
    </div>`;
  }

  function renderWrong() {
    const idsInPool = new Set(pool().map(q => q.id));
    const ids = Object.keys(store.wrong).filter(id => idsInPool.has(id)).sort((a, b) => (store.wrong[b].ts || 0) - (store.wrong[a].ts || 0));
    if (!ids.length) {
      return `<div class="page-top"><div><div class="eyebrow">WRONG BOOK</div><h1 class="page-title">错题本</h1><div class="page-sub">做错的题会自动收进来，随时回炉。</div></div></div>
        <div class="empty"><div class="icon">◎</div><h3>错题本还是空的</h3><p>去分块练习或随机期末里做几题，答错的题会自动记录在这里。</p><div class="mt-18"><button class="btn btn-primary" data-action="go" data-view="blocks">去练习</button></div></div>`;
    }
    return `<div class="page-top"><div><div class="eyebrow">WRONG BOOK</div><h1 class="page-title">错题本</h1><div class="page-sub">共 ${ids.length} 道错题 · 按最近出错排序</div></div>
      <button class="btn btn-outline btn-sm" data-action="clear-wrong">清空错题</button></div>
      <div class="wrong-list">${ids.map(id => wrongFull(qById(id))).join('')}</div>`;
  }

  function wrongFull(q) {
    const w = store.wrong[q.id] || { count: 1, lastAnswer: '' };
    return `<div class="wrong-item">
      <div class="wrong-top"><div class="q-left"><span class="q-id">${q.id}</span>${typeBadge(q)}${q.wangdao ? '<span class="type-badge wangdao">王道</span>' : ''}${tagChips(q.tags)}</div><span class="wrong-count">错 ${w.count} 次</span></div>
      <div class="wrong-stem">${stemHTML(q)}</div>
      <div class="wrong-actions">
        <button class="btn btn-soft btn-sm" data-action="wrong-retry" data-id="${q.id}">重做这题</button>
        <button class="btn btn-outline btn-sm" data-action="wrong-toggle" data-id="${q.id}">展开答案</button>
        <button class="btn btn-danger btn-sm" data-action="wrong-remove" data-id="${q.id}">移出错题本</button>
      </div>
      <div id="wa-${q.id}" style="display:none" class="answer-panel">
        <div class="ans-title">参考答案</div>
        <div class="ans-main">${correctHTML(q)}</div>
        ${w.lastAnswer ? `<div class="ans-expl">上次作答：${esc(w.lastAnswer)}</div>` : ''}
        <div class="ans-expl">${explainHTML(q)}</div>
      </div>
    </div>`;
  }

  function examQuota() {
    const base = { single: 8, multiple: 4, fill: 4, judge: 2, matching: 1, big: 3 };
    const order = ['single', 'multiple', 'fill', 'judge', 'matching', 'big'];
    const avail = Object.fromEntries(order.map(t => [t, pool().filter(q => q.type === t).length]));
    const plan = {};
    let total = 0;
    order.forEach(t => { plan[t] = Math.min(base[t], avail[t]); total += plan[t]; });
    for (const t of order) {
      while (total < 22 && plan[t] < avail[t]) { plan[t] += 1; total += 1; }
    }
    return plan;
  }

  function renderExamIntro() {
    const quota = examQuota();
    const total = Object.values(quota).reduce((a, b) => a + b, 0);
    const labels = { single: '单选题', multiple: '多选题', fill: '填空题', judge: '判断题', matching: '连线题', big: '大题' };
    const rows = Object.keys(labels).filter(t => quota[t] > 0)
      .map(t => `<div>${labels[t]}</div><b>${quota[t]} 题</b>`).join('');
    return `<div class="page-top"><div><div class="eyebrow">RANDOM FINAL</div><h1 class="page-title">随机期末练习</h1><div class="page-sub">从当前题库随机抽 ${total} 题，限时 60 分钟。</div></div></div>
      <div class="exam-intro">
        <div class="card" style="padding:28px 30px">
          <div class="q-id">PAPER STRUCTURE</div>
          <h2 style="font-size:24px;margin:6px 0 8px">一份缩小版的期末卷</h2>
          <p class="muted" style="font-size:13px;line-height:1.7">按当前题库自动配题；题型不足时自动用其他题型补齐。交卷后所有题型自动比对参考答案。</p>
          <div class="exam-structure">
            ${rows}
            <div style="border-top:1px solid #e2e8f0;padding-top:9px">合计</div><b style="border-top:1px solid #e2e8f0;padding-top:9px">${total} 题 · 60 分钟</b>
          </div>
          <div class="rules">
            <div class="rule"><div class="n">1</div><p><b>随机抽题。</b>每次进入都会重新洗牌，题目组合不固定。</p></div>
            <div class="rule"><div class="n">2</div><p><b>先做会做的。</b>右上角题号面板可以跳题，交卷前统一检查。</p></div>
            <div class="rule"><div class="n">3</div><p><b>自动判分。</b>这是随机短卷，每题 1 分，多选须选全，大题须全部小问正确。</p></div>
            <div class="rule"><div class="n">4</div><p><b>错题自动入本。</b>答错和未答的题目都会进入错题本。</p></div>
          </div>
          <div class="mt-24"><button class="btn btn-primary" data-action="start-exam">开始抽题 →</button></div>
        </div>
        <div class="card" style="padding:24px">
          <div class="q-id">WHAT YOU GET</div>
          <div style="display:flex;flex-direction:column;gap:16px;margin-top:14px">
            <div><div class="stat-label">题库覆盖</div><div style="font-size:20px;font-weight:800;margin-top:4px">${KS.length} 个知识点</div></div>
            <div><div class="stat-label">可选题目</div><div style="font-size:20px;font-weight:800;margin-top:4px">${pool().length} 题</div></div>
            <div><div class="stat-label">历史模考</div><div style="font-size:20px;font-weight:800;margin-top:4px">${store.history.length} 次</div></div>
          </div>
          <div class="answer-panel" style="margin-top:22px"><div class="ans-title">提示</div><div class="ans-expl">随机期末的错题也会进入错题本。建议先做分块练习，再回来模考。</div></div>
        </div>
      </div>`;
  }

  /* ---------------- practice ---------------- */
  let session = null;

  function startPractice(list, title, mode) {
    if (!list.length) { toast('这个范围暂时没有题目'); return; }
    session = {
      list: shuffle(list).slice(0, 12),
      idx: 0, answers: {}, checked: false, showModel: false,
      results: {}, title: title, mode: mode || 'block'
    };
    setNav('');
    renderSession();
  }

  function renderSession() {
    if (!session) return;
    if (session.idx >= session.list.length) { renderSummary(); return; }
    const q = session.list[session.idx];
    const ans = session.answers[q.id] || [];
    const done = session.idx;
    const st = blockStats(session.list);
    view.innerHTML = `
      <div class="session-head">
        <div><button class="btn btn-outline btn-sm" data-action="exit-session">← 退出</button>
          <div class="session-title" style="margin-top:10px">${esc(session.title)}</div>
          <div class="session-sub">第 ${done + 1} / ${session.list.length} 题 · 正确率 ${st.accuracy == null ? '—' : st.accuracy + '%'}</div>
        </div>
        <div class="session-progress"><div class="num">${done + 1} / ${session.list.length}</div><div class="bar"><i style="width:${pct(done, session.list.length)}%"></i></div></div>
      </div>
      <div class="question-card">
        ${questionHead(q)}
        <div class="q-stem">${stemHTML(q)}</div>
        ${figHTML(q)}
        ${answerInputs(q, ans, session.checked)}
        ${session.checked ? feedbackPanel(q, ans, session.correct) : ''}
        <div class="q-actions">
          <div class="hint">${q.type === 'big' ? '按题目要求填写答案，提交后与参考答案比对。' : q.type === 'fill' ? '填写所有空后提交，系统与参考答案比对。' : '选择后点击“提交答案”。'}</div>
          ${session.checked
            ? `<button class="btn btn-primary" data-action="next-question">${session.idx + 1 >= session.list.length ? '查看本次小结' : '下一题 →'}</button>`
            : `<button class="btn btn-primary" data-action="check-practice">提交答案</button>`}
        </div>
      </div>`;
    updateSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function questionHead(q) {
    const kid = knowledgeIdOf(q);
    return `<div class="q-top"><div class="q-left"><span class="q-id">${q.id}</span>${typeBadge(q)}${q.wangdao ? '<span class="type-badge wangdao">王道</span>' : ''}<span class="q-source">${esc(q.source || '')}</span></div><span class="q-source">${chapterName(q.chapter)}</span></div>
      <div class="q-tags">${tagChips(q.tags)}
        <button class="mini-link" data-action="open-knowledge" data-k="${kid}">📖 知识点讲解</button>
      </div>`;
  }

  function subQ(s) {
    return lang === 'en' ? (s.q_en || s.q || '') : (s.q_zh || s.q || '');
  }

  function answerInputs(q, ans, checked) {
    if (q.type === 'single' || q.type === 'multiple' || q.type === 'judge') {
      const letters = q.type === 'judge' ? ['A', 'B'] : ['A', 'B', 'C', 'D'];
      const hasOptions = (q.options && q.options.length === (q.type === 'judge' ? 2 : 4));
      const opts = hasOptions ? q.options : letters.map(l => 'Option ' + l);
      return `${hasOptions ? '' : '<div class="hint" style="margin-top:10px">本题选项已包含在题干原文中（OCR 未能拆分），请按 A–D 选择。</div>'}
        <div class="options">${opts.map((opt, i) => {
        const l = letters[i];
        const sel = ans.includes(l);
        const ok = checked && q.answer.includes(l);
        const bad = checked && sel && !q.answer.includes(l);
        const cls = ['option', sel ? 'selected' : '', ok ? 'correct' : '', bad ? 'wrong' : '', checked ? 'disabled' : ''].filter(Boolean).join(' ');
        const zh = optionText(q, i, 'zh') || opt;
        const en = optionText(q, i, 'en');
        const text = lang === 'en' ? biBlock('', en || zh) : biBlock(zh, '');
        return `<button class="${cls}" data-action="pick" data-opt="${l}" ${checked ? 'disabled' : ''}><span class="letter">${l}</span><span class="text">${text}</span></button>`;
      }).join('')}</div>`;
    }
    if (q.type === 'matching') {
      const lefts = lang === 'en' ? q.left_en : q.left_zh;
      const rights = lang === 'en' ? q.right_en : q.right_zh;
      const legend = rights.map((r, j) => `${'ABCDE'[j]}. ${r}`).join('　');
      return `<div class="hint" style="margin-top:12px">${esc(legend)}</div>
        <div class="match-list">${lefts.map((left, i) => `<div class="match-row"><div class="left">${esc(left)}</div><select data-match="${i}" ${checked ? 'disabled' : ''}><option value="">— select —</option>${rights.map((r, j) => { const l = 'ABCDE'[j]; return `<option value="${l}" ${ans[i] === l ? 'selected' : ''}>${l}. ${esc(r)}</option>`; }).join('')}</select></div>`).join('')}</div>`;
    }
    if (q.type === 'fill') {
      return `<div class="mt-18">${q.answer.map((_, i) => `<div class="fill-row"><label>Blank ${i + 1}</label><input class="fill-input" data-fill="${i}" value="${esc(ans[i] || '')}" placeholder="输入答案" ${checked ? 'disabled' : ''}></div>`).join('')}</div>`;
    }
    if (q.subs && q.subs.length) {
      return `<div class="big-subs">${q.subs.map((s, i) => `<div class="big-sub"><div class="label">${esc(subQ(s))}</div><input data-bigsub="${i}" value="${esc(ans[i] || '')}" placeholder="Answer" ${checked ? 'disabled' : ''}></div>`).join('')}</div>`;
    }
    return `<textarea class="big-input" data-bigtext="1" placeholder="写下你的计算过程或关键步骤……" ${checked ? 'disabled' : ''}>${esc(ans[0] || '')}</textarea>`;
  }

  function feedbackPanel(q, ans, correct) {
    return `<div class="answer-panel ${correct ? 'ok' : 'bad'}">
      <div class="ans-title">${correct ? '✓ Correct' : '✕ Not quite'}</div>
      <div class="ans-main">正确答案：${correctHTML(q)}</div>
      ${!correct ? `<div class="ans-expl">你的作答：${esc(answerText(q, ans))}</div>` : ''}
      ${q.type === 'big' ? `<div class="sub-list">${(q.subs || []).map(s => `<div class="sub-item"><b>${esc(subQ(s))}</b> ${esc(s.a)}</div>`).join('')}</div>` : ''}
      <div class="ans-expl"><b>解析：</b>${explainHTML(q)}</div>
    </div>`;
  }

  function modelPanel(q) {
    return `<div class="answer-panel"><div class="ans-title">参考答案</div><div class="ans-main">${correctHTML(q)}</div>
      <div class="sub-list">${(q.subs || []).map(s => `<div class="sub-item"><b>${esc(subQ(s))}</b> ${esc(s.a)}</div>`).join('')}</div>
      <div class="ans-expl"><b>解析：</b>${explainHTML(q)}</div>
    </div>`;
  }

  function checkPractice() {
    const q = session.list[session.idx];
    const ans = session.answers[q.id] || [];
    if (q.type === 'fill' && q.answer.some((_, i) => !norm(ans[i]))) { toast('请先填完所有空'); return; }
    if (q.type === 'big' && (q.subs || []).some((_, i) => !norm(ans[i]))) { toast('请先填完所有空'); return; }
    if ((q.type === 'single' || q.type === 'multiple' || q.type === 'judge') && !ans.length) { toast('请先选择一个答案'); return; }
    if (q.type === 'matching' && (ans.length < q.left_en.length || ans.some(v => !v))) { toast('请完成所有连线'); return; }
    const ok = isCorrect(q, ans);
    session.correct = ok;
    session.checked = true;
    session.results[q.id] = ok;
    record(q.id, ok);
    if (!ok) addWrong(q.id, answerText(q, ans));
    renderSession();
    setTimeout(() => document.querySelector('.answer-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }

  function selfGrade(ok) {
    const q = session.list[session.idx];
    session.correct = !!ok;
    session.checked = true;
    session.results[q.id] = !!ok;
    record(q.id, !!ok);
    if (!ok) addWrong(q.id, session.answers[q.id] ? session.answers[q.id][0] : '');
    renderSession();
  }

  function nextPractice() {
    session.idx += 1;
    session.checked = false;
    session.showModel = false;
    renderSession();
  }

  function renderSummary() {
    const total = session.list.length;
    const correct = Object.values(session.results).filter(Boolean).length;
    const accuracy = pct(correct, total);
    const emoji = accuracy >= 90 ? '🚀' : accuracy >= 70 ? '💪' : '📚';
    view.innerHTML = `<div class="summary-card">
      <div class="summary-emoji">${emoji}</div>
      <h2>${accuracy >= 90 ? '漂亮，这一块很稳。' : accuracy >= 70 ? '不错，再补几个漏洞。' : '别急，错题就是提分点。'}</h2>
      <p>${esc(session.title)} · 本轮共 ${total} 题</p>
      <div class="summary-stats">
        <div class="summary-stat"><b>${correct}</b><span>答对</span></div>
        <div class="summary-stat"><b>${total - correct}</b><span>答错</span></div>
        <div class="summary-stat"><b>${accuracy}%</b><span>正确率</span></div>
      </div>
      <div class="summary-actions">
        <button class="btn btn-primary" data-action="retry-session">再练一次</button>
        <button class="btn btn-outline" data-action="exit-session">返回列表</button>
        <button class="btn btn-outline" data-action="go" data-view="wrong">去错题本</button>
      </div>
    </div>`;
    updateSidebar();
  }

  /* ---------------- exam ---------------- */
  let exam = null;

  function buildExam() {
    const quota = examQuota();
    const list = [];
    Object.keys(quota).forEach(t => { if (quota[t] > 0) list.push(...pick(t, quota[t])); });
    return { list: shuffle(list), idx: 0, answers: {}, results: {}, submitted: false, left: 3600, timer: null, started: Date.now() };
  }

  function startExam() {
    exam = buildExam();
    setNav('exam');
    renderExam();
    startTimer();
  }

  function startTimer() {
    if (!exam) return;
    if (exam.timer) clearInterval(exam.timer);
    exam.timer = setInterval(() => {
      if (!exam || exam.submitted) { clearInterval(exam.timer); return; }
      exam.left -= 1;
      const el = document.getElementById('timer');
      if (el) {
        el.textContent = fmt(exam.left);
        el.classList.toggle('low', exam.left <= 300);
      }
      if (exam.left <= 0) { clearInterval(exam.timer); submitExam(true); }
    }, 1000);
  }

  function fmt(sec) {
    sec = Math.max(0, sec);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function renderExam() {
    if (!exam) { go('exam'); return; }
    if (exam.submitted) { renderResult(); return; }
    const q = exam.list[exam.idx];
    const ans = exam.answers[q.id] || [];
    const answered = exam.list.filter(x => {
      const a = exam.answers[x.id];
      if (x.type === 'big') return a && String(a[0] || '').trim();
      return a && a.length;
    }).length;
    view.innerHTML = `
      <div class="exambar">
        <div><div class="label">TIME LEFT</div><div class="timer" id="timer">${fmt(exam.left)}</div></div>
        <div class="spacer"></div>
        <div class="exam-progress">已答 ${answered} / ${exam.list.length}</div>
        <button class="btn btn-amber btn-sm" data-action="submit-exam">交卷</button>
      </div>
      <div class="palette">
        ${exam.list.map((x, i) => {
          const a = exam.answers[x.id];
          const has = x.type === 'big' ? (a && a.some(v => String(v || '').trim())) : (a && a.length);
          return `<button class="pal ${i === exam.idx ? 'current' : ''} ${has ? 'answered' : ''}" data-action="exam-jump" data-index="${i}">${i + 1}</button>`;
        }).join('')}
      </div>
      <div class="question-card">
        <div class="q-top"><div class="q-left"><span class="q-id">Q${exam.idx + 1} · ${q.id}</span>${typeBadge(q)}<span class="q-source">${esc(q.source || '')}</span></div><span class="q-source">${chapterName(q.chapter)}</span></div>
        <div class="q-tags">${tagChips(q.tags)}
          <button class="mini-link" data-action="open-knowledge" data-k="${knowledgeIdOf(q)}">📖 知识点讲解</button>
        </div>
        <div class="q-stem">${stemHTML(q)}</div>
        ${figHTML(q)}
        ${answerInputs(q, ans, false)}
        <div class="q-actions">
          <div style="display:flex;gap:8px">
            <button class="btn btn-outline btn-sm" data-action="exam-prev" ${exam.idx === 0 ? 'disabled' : ''}>← 上一题</button>
            <button class="btn btn-outline btn-sm" data-action="exam-next" ${exam.idx === exam.list.length - 1 ? 'disabled' : ''}>下一题 →</button>
          </div>
          <div class="hint">${q.type === 'big' ? '大题按空/分问题填写，交卷后与参考答案自动比对。' : '答案会暂存，交卷后统一判分。'}</div>
        </div>
      </div>`;
  }

  function submitExam(auto) {
    if (!exam || exam.submitted) return;
    if (!auto) {
      const answered = exam.list.filter(x => {
        const a = exam.answers[x.id];
        return x.type === 'big' ? (a && a.some(v => String(v || '').trim())) : (a && a.length);
      }).length;
      if (!confirm(`确定交卷吗？已作答 ${answered} / ${exam.list.length} 题。`)) return;
    }
    let correct = 0, total = 0;
    exam.list.forEach(q => {
      total += 1;
      const ok = isCorrect(q, exam.answers[q.id] || []);
      exam.results[q.id] = ok;
      if (ok) correct += 1;
      else addWrong(q.id, answerText(q, exam.answers[q.id] || []));
      record(q.id, ok);
    });
    exam.objectiveCorrect = correct;
    exam.objectiveTotal = total;
    exam.submitted = true;
    if (exam.timer) clearInterval(exam.timer);
    const score = correct;
    store.history.push({ date: Date.now(), score, total: exam.list.length, objective: correct + '/' + total });
    persist();
    renderResult();
  }

  function renderResult() {
    const list = exam.list;
    const objCorrect = exam.objectiveCorrect || 0;
    const objTotal = exam.objectiveTotal || 0;
    const bigQs = list.filter(q => q.type === 'big');
    const bigCorrect = bigQs.filter(q => exam.results[q.id] === true).length;
    const score = objCorrect;
    const pctScore = pct(score, list.length);
    view.innerHTML = `
      <div class="result-hero">
        <div class="score-ring" style="--p:${pctScore}%"><div><b>${score}</b><span>/ ${list.length}</span></div></div>
        <div>
          <div class="eyebrow" style="color:#67e8f9">EXAM RESULT</div>
          <div class="result-title">${pctScore >= 85 ? '稳了，继续保持。' : pctScore >= 70 ? '基础不错，补漏即可。' : '错题就是下一轮的重点。'}</div>
          <div class="result-sub">全卷 ${objCorrect} / ${objTotal} · 其中大题 ${bigCorrect} / ${bigQs.length} · 用时 ${fmt(Math.floor((Date.now() - exam.started) / 1000))}</div>
          <div class="result-actions">
            <button class="btn btn-amber" data-action="retry-exam">再来一套</button>
            <button class="btn btn-ghost" data-action="go" data-view="wrong">打开错题本</button>
            <button class="btn btn-ghost" data-action="go" data-view="home">返回首页</button>
          </div>
        </div>
      </div>
      <div class="section-head"><div><h3>逐题回顾</h3><p>所有题型均按输入答案与参考答案自动比对。</p></div></div>
      <div class="review-list">
        ${list.map((q, i) => reviewItem(q, i)).join('')}
      </div>`;
    updateSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reviewItem(q, i) {
    const res = exam.results[q.id];
    const ans = exam.answers[q.id] || [];
    const verdict = res ? '<span class="verdict ok">正确</span>' : '<span class="verdict bad">错误</span>';
    return `<div class="review-item">
      <div class="review-top"><span class="q-id">Q${i + 1} · ${q.id}</span>${typeBadge(q)}${q.wangdao ? '<span class="type-badge wangdao">王道</span>' : ''}${verdict}</div>
      <div class="review-stem">${stemHTML(q)}</div>
      ${figHTML(q)}
      <div class="review-answer"><b>你的作答：</b>${esc(q.type === 'big' ? (ans || []).map((v, i) => `${i + 1}. ${v || '—'}`).join(' / ') : answerText(q, ans))}</div>
      <div class="review-answer"><b>参考答案：</b>${correctHTML(q)}</div>
      ${q.type === 'big' ? `<div class="sub-list">${(q.subs || []).map(s => `<div class="sub-item"><b>${esc(subQ(s))}</b> ${esc(s.a)}</div>`).join('')}</div>` : ''}
      <div class="review-answer"><b>解析：</b>${explainHTML(q)}</div>
    </div>`;
  }

  /* ---------------- events ---------------- */
  function handleClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    if (action === 'open-knowledge') { openKnowledge(el.dataset.k); return; }
    if (action === 'open-feedback') { openFeedback(el.dataset.img || ''); return; }
    if (action === 'go') { go(el.dataset.view); return; }
    if (action === 'start-exam') { startExam(); return; }
    if (action === 'start-block') {
      const list = pool().filter(q => q.chapter === el.dataset.chapter);
      startPractice(list, chapterName(el.dataset.chapter) + ' · 分块练习', 'block');
      return;
    }
    if (action === 'start-tag') {
      const id = el.dataset.tag;
      const list = pool().filter(q => (q.tags || []).includes(id));
      startPractice(list, (TAG[id] ? TAG[id].name : id) + ' · 知识点专项', 'tag');
      return;
    }
    if (action === 'start-type') {
      const t = el.dataset.type;
      const list = pool().filter(q => q.type === t);
      startPractice(list, (TYPE[t] || t) + ' · 题型专项', 'type');
      return;
    }
    if (action === 'pick') {
      if (session) {
        if (session.checked) return;
        const q = session.list[session.idx];
        const l = el.dataset.opt;
        let cur = arr(session.answers[q.id]);
        if (q.type === 'multiple') {
          cur = cur.includes(l) ? cur.filter(x => x !== l) : [...cur, l];
        } else {
          cur = [l];
        }
        session.answers[q.id] = cur;
        renderSession();
      } else if (exam && !exam.submitted) {
        const q = exam.list[exam.idx];
        const l = el.dataset.opt;
        let cur = arr(exam.answers[q.id]);
        if (q.type === 'multiple') {
          cur = cur.includes(l) ? cur.filter(x => x !== l) : [...cur, l];
        } else {
          cur = [l];
        }
        exam.answers[q.id] = cur;
        renderExam();
      }
      return;
    }
    if (action === 'check-practice') { checkPractice(); return; }
    if (action === 'next-question') { nextPractice(); return; }
    if (action === 'show-model') { session.showModel = true; renderSession(); return; }
    if (action === 'self-grade') { selfGrade(el.dataset.ok === '1'); return; }
    if (action === 'exit-session') {
      const mode = session ? session.mode : 'block';
      session = null;
      if (mode === 'tag') go('knowledge');
      else if (mode === 'type') go('blocks');
      else go('blocks');
      return;
    }
    if (action === 'retry-session') {
      const title = session.title;
      const mode = session.mode;
      const list = session.list;
      session = { list: shuffle(list), idx: 0, answers: {}, checked: false, showModel: false, results: {}, title, mode };
      renderSession();
      return;
    }
    if (action === 'wrong-retry') {
      const q = qById(el.dataset.id);
      if (q) startPractice([q], '错题重做 · ' + q.id, 'wrong');
      return;
    }
    if (action === 'wrong-toggle') {
      const box = document.getElementById('wa-' + el.dataset.id);
      if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
      return;
    }
    if (action === 'wrong-remove') {
      delete store.wrong[el.dataset.id];
      persist();
      renderWrong();
      updateSidebar();
      toast('已移出错题本');
      return;
    }
    if (action === 'clear-wrong') {
      if (confirm('确定清空错题本吗？此操作不可撤销。')) {
        store.wrong = {};
        persist();
        renderWrong();
        updateSidebar();
      }
      return;
    }
    if (action === 'exam-prev') { if (exam.idx > 0) { exam.idx--; renderExam(); } return; }
    if (action === 'exam-next') { if (exam.idx < exam.list.length - 1) { exam.idx++; renderExam(); } return; }
    if (action === 'exam-jump') { exam.idx = Number(el.dataset.index); renderExam(); return; }
    if (action === 'submit-exam') { submitExam(false); return; }
    if (action === 'exam-self') {
      const id = el.dataset.id;
      const ok = el.dataset.ok === '1';
      if (exam && exam.results[id] === null) {
        exam.results[id] = ok;
        if (!ok) addWrong(id, exam.answers[id] ? String(exam.answers[id][0] || '') : '');
        const bigCorrect = exam.list.filter(q => q.type === 'big' && exam.results[q.id] === true).length;
        const score = (exam.objectiveCorrect || 0) + bigCorrect;
        const h = store.history[store.history.length - 1];
        if (h) { h.score = score; persist(); }
        renderResult();
      }
      return;
    }
    if (action === 'retry-exam') { startExam(); return; }
  }

  function handleInput(e) {
    const t = e.target;
    if (t.matches('[data-bigtext]')) {
      if (!session) return;
      const q = session.list[session.idx];
      session.answers[q.id] = [t.value];
      return;
    }
    if (t.matches('[data-bigsub]')) {
      if (!session) return;
      const q = session.list[session.idx];
      const idx = Number(t.dataset.bigsub);
      const cur = arr(session.answers[q.id]);
      cur[idx] = t.value;
      session.answers[q.id] = cur;
      return;
    }
    if (t.matches('[data-exam-bigsub]')) {
      if (!exam) return;
      const q = exam.list[exam.idx];
      const idx = Number(t.dataset.examBigsub);
      const cur = arr(exam.answers[q.id]);
      cur[idx] = t.value;
      exam.answers[q.id] = cur;
      return;
    }
    if (t.matches('[data-fill]')) {
      if (!session) return;
      const q = session.list[session.idx];
      const idx = Number(t.dataset.fill);
      const cur = arr(session.answers[q.id]);
      cur[idx] = t.value;
      session.answers[q.id] = cur;
      return;
    }
    if (t.matches('[data-exam-fill]')) {
      if (!exam) return;
      const q = exam.list[exam.idx];
      const idx = Number(t.dataset.examFill);
      const cur = arr(exam.answers[q.id]);
      cur[idx] = t.value;
      exam.answers[q.id] = cur;
      return;
    }
    if (t.matches('[data-exam-big]')) {
      if (!exam) return;
      const q = exam.list[exam.idx];
      exam.answers[q.id] = [t.value];
    }
  }

  function handleChange(e) {
    const t = e.target;
    if (t.matches('[data-match]')) {
      if (!session) return;
      const q = session.list[session.idx];
      const idx = Number(t.dataset.match);
      const cur = arr(session.answers[q.id]);
      cur[idx] = t.value;
      session.answers[q.id] = cur;
      return;
    }
    if (t.matches('[data-exam-match]')) {
      if (!exam) return;
      const q = exam.list[exam.idx];
      const idx = Number(t.dataset.examMatch);
      const cur = arr(exam.answers[q.id]);
      cur[idx] = t.value;
      exam.answers[q.id] = cur;
    }
  }
  const origRenderExam = renderExam;
  renderExam = function () {
    origRenderExam();
    const q = exam && exam.list[exam.idx];
    if (!q) return;
    if (q.type === 'fill') {
      view.querySelectorAll('[data-fill]').forEach((inp, i) => {
        inp.setAttribute('data-exam-fill', i);
        inp.removeAttribute('data-fill');
        inp.value = (exam.answers[q.id] || [])[i] || '';
      });
    }
    if (q.type === 'big') {
      const ta = view.querySelector('[data-bigtext]');
      if (ta) {
        ta.setAttribute('data-exam-big', '1');
        ta.removeAttribute('data-bigtext');
        ta.value = (exam.answers[q.id] || [])[0] || '';
      }
      view.querySelectorAll('[data-bigsub]').forEach(inp => {
        const i = Number(inp.dataset.bigsub);
        inp.setAttribute('data-exam-bigsub', i);
        inp.removeAttribute('data-bigsub');
        inp.value = (exam.answers[q.id] || [])[i] || '';
      });
    }
    if (q.type === 'matching') {
      view.querySelectorAll('[data-match]').forEach(sel => {
        const i = Number(sel.dataset.match);
        sel.setAttribute('data-exam-match', i);
        sel.removeAttribute('data-match');
        sel.value = (exam.answers[q.id] || [])[i] || '';
      });
    }
  };

  /* ---------------- boot ---------------- */
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => go(btn.dataset.view));
  });
  document.getElementById('profileBtn').addEventListener('click', openProfile);
  document.getElementById('openProfile').addEventListener('click', openProfile);
  document.getElementById('langToggle').addEventListener('click', () => setLang(lang === 'en' ? 'zh' : 'en'));
  updateLangButton();
  document.getElementById('bankSwitch').addEventListener('click', e => {
    const b = e.target.closest('[data-bank]');
    if (b) setBankMode(b.dataset.bank);
  });
  updateBankButtons();
  document.querySelector('.feedback-btn').addEventListener('click', () => openFeedback('', '功能问题'));
  const feedbackModal = document.getElementById('feedbackModal');
  feedbackModal.addEventListener('click', e => {
    if (e.target === feedbackModal) { closeFeedback(); return; }
    const el = e.target.closest('[data-faction]');
    if (!el) return;
    if (el.dataset.faction === 'close') closeFeedback();
    else if (el.dataset.faction === 'submit') submitFeedback();
    else if (el.dataset.faction === 'copy') copyFeedback();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeFeedback(); closeKnowledge(); }
  });
  const knowledgeModal = document.getElementById('knowledgeModal');
  knowledgeModal.addEventListener('click', e => {
    if (e.target === knowledgeModal) { closeKnowledge(); return; }
    const el = e.target.closest('[data-kaction]');
    if (!el) return;
    if (el.dataset.kaction === 'close') { closeKnowledge(); return; }
    if (el.dataset.kaction === 'practice') {
      const id = el.dataset.tag;
      closeKnowledge();
      const list = pool().filter(q => (q.tags || []).includes(id));
      startPractice(list, (TAG[id] ? TAG[id].name : id) + ' · 知识点专项', 'tag');
    }
  });
  const profileModal = document.getElementById('profileModal');
  profileModal.addEventListener('click', e => {
    if (e.target === profileModal) { closeProfile(); return; }
    handleProfileAction(e);
  });
  profileModal.addEventListener('change', e => {
    if (e.target.id === 'importFile') {
      handleImportFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeProfile();
  });
  view.addEventListener('click', handleClick);
  view.addEventListener('input', handleInput);
  view.addEventListener('change', handleChange);
  updateSidebar();
  render();

  // Read-only debug hook for local testing and browser-console inspection.
  window.NETFUN = {
    get session() { return session; },
    get exam() { return exam; },
    questions: QS,
    stats
  };
})();















