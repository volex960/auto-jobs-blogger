/* ============================================================
   وظائف تلقائي - Wazaef Auto  |  app.js
   Vanilla JS, no dependencies. Works in the Blogger theme and
   in the standalone demo.
   ============================================================ */
(function () {
  'use strict';

  var STORE_KEY = 'wazaef.config.v1';

  var DEFAULTS = {
    siteName: 'وظائف تلقائي',
    tagline: 'وظائف محدَّثة تلقائيًا من كل المصادر، في مكان واحد',
    sources: [],
    categories: ['الكل'],
    accent: '#0f7b6c',
    radius: 16,
    perPage: 9,
    dark: false,
    currency: 'ج.م',
    whatsapp: '',
    refreshMinutes: 30,
    sampleJobs: []
  };

  var ICONS = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    brief: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A2 2 0 0 1 10.5 3.5h3a2 2 0 0 1 2 2V7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 13.6H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.7 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10.4 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };

  var state = {
    config: null,
    jobs: [],
    status: [],
    query: '',
    category: 'الكل',
    sort: 'new',
    page: 1,
    loading: false,
    demoData: false,
    lastLoad: null,
    timer: null
  };

  /* ---------------- helpers ---------------- */
  function merge(base, patch) {
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    if (patch) Object.keys(patch).forEach(function (k) { if (patch[k] !== undefined && patch[k] !== null) out[k] = patch[k]; });
    return out;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function slug(s) {
    return String(s || '').trim().toLowerCase().replace(/[^\u0621-\u064Aa-z0-9\s-]/g, '').replace(/\s+/g, '-').slice(0, 60) || ('job-' + Math.random().toString(36).slice(2, 7));
  }
  function toTime(v) {
    if (!v) return 0;
    if (typeof v === 'number') return v < 1e12 ? v * 1000 : v;
    var t = Date.parse(v);
    return isNaN(t) ? 0 : t;
  }
  function sinceAr(ts) {
    if (!ts) return '';
    var d = (Date.now() - ts) / 1000;
    if (d < 0) return 'الآن';
    if (d < 3600) return 'منذ ' + Math.max(1, Math.round(d / 60)) + ' دقيقة';
    if (d < 86400) { var h = Math.round(d / 3600); return 'منذ ' + h + (h === 1 ? ' ساعة' : h === 2 ? ' ساعتين' : ' ساعات'); }
    if (d < 2592000) { var dd = Math.round(d / 86400); return 'منذ ' + dd + (dd === 1 ? ' يوم' : dd === 2 ? ' يومين' : ' أيام'); }
    try { return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }
  function num(n) { return Number(n || 0).toLocaleString('ar-EG'); }

  /* ---------------- config ---------------- */
  function loadConfig() {
    var c = merge(DEFAULTS, window.WAZAEF_CONFIG || {});
    try {
      var saved = localStorage.getItem(STORE_KEY);
      if (saved) c = merge(c, JSON.parse(saved));
    } catch (e) { /* storage blocked */ }
    if (!Array.isArray(c.sources)) c.sources = [];
    if (!Array.isArray(c.categories) || !c.categories.length) c.categories = ['الكل'];
    if (c.categories.indexOf('الكل') === -1) c.categories.unshift('الكل');
    state.config = c;
    return c;
  }
  function persist(patch) {
    state.config = merge(state.config, patch || {});
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.config)); } catch (e) { /* ignore */ }
    applyTheme();
    renderChrome();
    render();
    if (patch && patch.sources) loadFeeds();
  }
  function resetConfig() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    loadConfig();
    applyTheme(); renderChrome(); render(); loadFeeds();
  }
  function applyTheme() {
    var c = state.config;
    var root = document.documentElement.style;
    document.documentElement.setAttribute('data-theme', c.dark ? 'dark' : 'light');
    /* Only override the stylesheet/theme-designer colours when the user picked
       something different in the dashboard, so Blogger theme variables keep working. */
    if (c.accent && String(c.accent).toLowerCase() !== DEFAULTS.accent.toLowerCase()) {
      root.setProperty('--wz-accent', c.accent);
      root.setProperty('--wz-accent-2', c.accent);
    } else {
      root.removeProperty('--wz-accent');
      root.removeProperty('--wz-accent-2');
    }
    if (c.radius != null && Number(c.radius) !== DEFAULTS.radius) root.setProperty('--wz-radius', c.radius + 'px');
    else root.removeProperty('--wz-radius');
  }

  /* ---------------- feed loading ---------------- */
  function fetchJSON(url) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        if (ctrl) ctrl.abort();
        reject(new Error('انتهت مدة الاتصال بالمصدر'));
      }, 15000);
      var opts = { cache: 'no-store', credentials: 'omit' };
      if (ctrl) opts.signal = ctrl.signal;
      fetch(url, opts).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (txt) {
        if (done) return;
        done = true; clearTimeout(timer);
        var data;
        try { data = JSON.parse(txt); } catch (e) { throw new Error('المصدر لا يرجّع JSON صالح'); }
        resolve(data);
      }).catch(function (err) {
        if (done) return;
        done = true; clearTimeout(timer);
        reject(err);
      });
    });
  }

  function pick(o, keys) {
    for (var i = 0; i < keys.length; i++) {
      var v = o[keys[i]];
      if (v !== undefined && v !== null && String(v).trim() !== '') return v;
    }
    return '';
  }

  function normalizeFeed(data, source) {
    var list = [];
    if (Array.isArray(data)) list = data;
    else if (data && Array.isArray(data.jobs)) list = data.jobs;
    else if (data && Array.isArray(data.items)) list = data.items;
    else if (data && Array.isArray(data.data)) list = data.data;
    else if (data && Array.isArray(data.results)) list = data.results;
    else if (data && Array.isArray(data.entries)) list = data.entries;
    return list.map(function (j, i) {
      if (!j || typeof j !== 'object') return null;
      var title = pick(j, ['title', 'job_title', 'position', 'name', 'role']);
      if (!title) return null;
      var company = pick(j, ['company', 'company_name', 'employer', 'organization', 'org']);
      var job = {
        id: String(pick(j, ['id', 'slug', 'key']) || slug(title + '-' + company)) + '',
        title: String(title),
        company: String(company || 'شركة'),
        location: String(pick(j, ['location', 'city', 'place', 'area', 'region']) || 'غير محدد'),
        type: String(pick(j, ['type', 'job_type', 'employment_type', 'contract']) || 'دوام كامل'),
        category: String(pick(j, ['category', 'department', 'section', 'field']) || (source && source.category) || 'وظائف'),
        salary: String(pick(j, ['salary', 'salary_range', 'pay', 'compensation']) || ''),
        description: String(pick(j, ['description', 'details', 'summary', 'content', 'excerpt']) || ''),
        url: String(pick(j, ['url', 'apply_url', 'link', 'apply', 'permalink']) || ''),
        posted: toTime(pick(j, ['posted', 'date', 'published', 'created_at', 'posted_at', 'pubDate'])),
        source: (source && source.name) || 'مصدر'
      };
      job.slug = slug(job.title + '-' + job.company) + '-' + (i + 1);
      return job;
    }).filter(Boolean);
  }

  function loadFeeds() {
    var c = state.config;
    var sources = (c.sources || []).filter(function (s) { return s && s.url && s.enabled !== false; });
    state.loading = true;
    state.status = sources.map(function (s) { return { name: s.name || s.url, url: s.url, state: 'wait' }; });
    renderChrome(); render();

    if (!sources.length) {
      finishLoad([], [], true);
      return;
    }
    var jobs = [];
    var status = [];
    var pending = sources.length;
    sources.forEach(function (s) {
      fetchJSON(s.url).then(function (data) {
        var got = normalizeFeed(data, s);
        jobs = jobs.concat(got);
        status.push({ name: s.name || s.url, url: s.url, ok: true, count: got.length });
      }).catch(function (err) {
        status.push({ name: s.name || s.url, url: s.url, ok: false, count: 0, error: (err && err.message) || 'فشل الاتصال' });
      }).then(function () {
        pending--;
        if (pending === 0) finishLoad(jobs, status, false);
      });
    });
  }

  function finishLoad(jobs, status, empty) {
    var seen = {};
    jobs = jobs.filter(function (j) {
      var k = j.id + '|' + j.title;
      if (seen[k]) return false;
      seen[k] = 1; return true;
    }).sort(function (a, b) { return (b.posted || 0) - (a.posted || 0); });

    var demo = false;
    if (!jobs.length && state.config.sampleJobs && state.config.sampleJobs.length) {
      jobs = normalizeFeed(state.config.sampleJobs, { name: 'بيانات تجريبية' });
      demo = true;
    }
    state.jobs = jobs;
    state.status = status;
    state.demoData = demo;
    state.loading = false;
    state.lastLoad = new Date();
    state.page = 1;
    renderChrome(); render(); scheduleRefresh();
  }

  function scheduleRefresh() {
    if (state.timer) clearTimeout(state.timer);
    var mins = Number(state.config.refreshMinutes || 0);
    if (mins > 0) state.timer = setTimeout(function () { loadFeeds(); }, mins * 60000);
  }

  /* ---------------- filtering ---------------- */
  function visibleJobs() {
    var q = state.query.trim().toLowerCase();
    var list = state.jobs.filter(function (j) {
      if (state.category !== 'الكل' && j.category !== state.category) return false;
      if (!q) return true;
      return (j.title + ' ' + j.company + ' ' + j.location + ' ' + j.category + ' ' + j.description).toLowerCase().indexOf(q) !== -1;
    });
    if (state.sort === 'old') list = list.slice().sort(function (a, b) { return (a.posted || 0) - (b.posted || 0); });
    return list;
  }
  function categories() {
    var set = {};
    (state.config.categories || []).forEach(function (c) { if (c && c !== 'الكل') set[c] = 1; });
    state.jobs.forEach(function (j) { if (j.category) set[j.category] = 1; });
    return ['الكل'].concat(Object.keys(set));
  }

  /* ---------------- views ---------------- */
  function renderChrome() {
    var c = state.config;
    var nameNodes = document.querySelectorAll('[data-wz="siteName"]');
    for (var i = 0; i < nameNodes.length; i++) if (c.siteName) nameNodes[i].textContent = c.siteName;
    var tagNodes = document.querySelectorAll('[data-wz="tagline"]');
    for (var j = 0; j < tagNodes.length; j++) tagNodes[j].textContent = c.tagline;
    var themeBtn = $('#wz-theme-toggle');
    if (themeBtn) themeBtn.innerHTML = c.dark ? ICONS.sun : ICONS.moon;
    document.title = c.siteName + ' | ' + c.tagline;
  }

  function renderStats() {
    var host = $('#wz-stats');
    if (!host) return;
    var total = state.jobs.length;
    var srcs = (state.config.sources || []).filter(function (s) { return s && s.url && s.enabled !== false; }).length;
    var okCount = state.status.filter(function (s) { return s.ok; }).length;
    var dotCls = state.loading ? 'busy' : (srcs && okCount === 0 ? 'bad' : '');
    var dotTxt = state.loading ? 'جارٍ التحديث' : (srcs ? (okCount + '/' + srcs + ' مصدر متصل') : 'بيانات تجريبية');
    host.innerHTML =
      '<span class="wz-stat"><b>' + num(total) + '</b> وظيفة</span>' +
      '<span class="wz-stat"><b>' + num(categories().length - 1) + '</b> قسم</span>' +
      '<span class="wz-stat"><span class="dot ' + dotCls + '"></span>' + esc(dotTxt) + '</span>' +
      (state.lastLoad ? '<span class="wz-stat">آخر تحديث ' + esc(state.lastLoad.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })) + '</span>' : '');
  }

  function renderChips() {
    var host = $('#wz-chips');
    if (!host) return;
    var cats = categories();
    host.innerHTML = cats.map(function (c) {
      return '<button class="wz-chip' + (c === state.category ? ' is-on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }

  function cardHTML(j) {
    var initial = (j.company || 'و').trim().charAt(0);
    return '<article class="wz-card">' +
      '<div class="wz-card-top">' +
        '<div class="wz-avatar">' + esc(initial) + '</div>' +
        '<div><h3><a href="#/job/' + esc(j.slug) + '">' + esc(j.title) + '</a></h3>' +
        '<p class="wz-company">' + esc(j.company) + '</p></div>' +
      '</div>' +
      '<div class="wz-meta">' +
        '<span class="wz-tag">' + ICONS.pin + esc(j.location) + '</span>' +
        '<span class="wz-tag">' + ICONS.brief + esc(j.type) + '</span>' +
        (j.salary ? '<span class="wz-tag wz-money">' + esc(j.salary) + '</span>' : '') +
        '<span class="wz-tag">' + esc(j.category) + '</span>' +
      '</div>' +
      (j.description ? '<p class="wz-excerpt">' + esc(j.description.replace(/<[^>]*>/g, ' ').slice(0, 160)) + '</p>' : '') +
      '<div class="wz-card-foot">' +
        '<span class="wz-date">' + ICONS.clock.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"') + ' ' + esc(sinceAr(j.posted) || j.source) + '</span>' +
        '<a class="wz-btn sm" href="#/job/' + esc(j.slug) + '">التفاصيل</a>' +
      '</div>' +
    '</article>';
  }

  function render() {
    renderStats(); renderChips();
    var host = $('#wz-jobs');
    if (!host) return;
    if (state.loading && !state.jobs.length) {
      host.innerHTML = '<div class="wz-skel"><span></span><span></span><span></span></div>' +
                       '<div class="wz-skel"><span></span><span></span><span></span></div>' +
                       '<div class="wz-skel"><span></span><span></span><span></span></div>';
      var countEl = $('#wz-count'); if (countEl) countEl.innerHTML = 'جارٍ تحميل الوظائف…';
      var lm = $('#wz-loadmore'); if (lm) lm.innerHTML = '';
      return;
    }
    var list = visibleJobs();
    var shown = list.slice(0, state.page * (state.config.perPage || 9));
    var countEl = $('#wz-count');
    if (countEl) countEl.innerHTML = '<b>' + num(list.length) + '</b> وظيفة' + (state.query ? ' تطابق "' + esc(state.query) + '"' : '');

    if (!list.length) {
      host.innerHTML = '<div class="wz-empty" style="grid-column:1/-1"><b>مفيش وظائف هنا لحد الآن</b>' +
        (state.jobs.length ? 'جرّب قسم تاني أو كلمة بحث مختلفة.' : 'ضيف مصدر وظائف من لوحة التحكم، والوظائف هتنزل هنا تلقائيًا.') + '</div>';
    } else {
      host.innerHTML = shown.map(cardHTML).join('');
    }
    var lm = $('#wz-loadmore');
    if (lm) {
      lm.innerHTML = shown.length < list.length
        ? '<button class="wz-btn ghost" id="wz-more">عرض المزيد (' + num(list.length - shown.length) + ')</button>'
        : '';
      var more = $('#wz-more');
      if (more) more.addEventListener('click', function () { state.page++; render(); });
    }
  }

  function renderDetail(sl) {
    var host = $('#wz-detail');
    if (!host) return;
    var job = null;
    for (var i = 0; i < state.jobs.length; i++) { if (state.jobs[i].slug === sl) { job = state.jobs[i]; break; } }
    if (!job) {
      host.innerHTML = '<a class="wz-back" href="#/">' + ICONS.back + ' رجوع للوظائف</a>' +
        '<div class="wz-empty"><b>الوظيفة مش موجودة</b>يمكن الرابط قديم أو الوظيفة اتشالت من المصدر.</div>';
      return;
    }
    var applyHref = job.url || ('https://wa.me/' + String(state.config.whatsapp || '').replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent('بخصوص وظيفة: ' + job.title));
    host.innerHTML =
      '<a class="wz-back" href="#/">' + ICONS.back + ' رجوع للوظائف</a>' +
      '<article class="wz-detail">' +
        '<div class="wz-meta">' +
          '<span class="wz-tag">' + esc(job.category) + '</span>' +
          '<span class="wz-tag">' + ICONS.clock + esc(sinceAr(job.posted) || 'حديثة') + '</span>' +
        '</div>' +
        '<h1>' + esc(job.title) + '</h1>' +
        '<p class="wz-company" style="font-size:14px">' + esc(job.company) + ' · ' + esc(job.location) + '</p>' +
        '<div class="wz-meta">' +
          '<span class="wz-tag">' + ICONS.brief + esc(job.type) + '</span>' +
          (job.salary ? '<span class="wz-tag wz-money">' + esc(job.salary) + '</span>' : '') +
          '<span class="wz-tag">المصدر: ' + esc(job.source) + '</span>' +
        '</div>' +
        '<div class="wz-body">' + (job.description ? job.description.replace(/<script[\s\S]*?<\/script>/gi, '') : '<p>التفاصيل الكاملة على صفحة المصدر.</p>') + '</div>' +
      '</article>' +
      '<div class="wz-apply-bar"><a class="wz-btn block" href="' + esc(applyHref) + '" target="_blank" rel="noopener nofollow">قدّم على الوظيفة</a></div>';
  }

  /* ---------------- dashboard ---------------- */
  function renderDashboard() {
    var host = $('#wz-dashboard');
    if (!host) return;
    var c = state.config;
    var okCount = state.status.filter(function (s) { return s.ok; }).length;
    var srcRows = (c.sources || []).map(function (s, i) {
      var st = null;
      for (var k = 0; k < state.status.length; k++) { if (state.status[k].url === s.url) { st = state.status[k]; break; } }
      var badge = st ? (st.ok ? '<span class="wz-ok">' + num(st.count) + ' وظيفة</span>' : '<span class="wz-err">' + esc(st.error || 'فشل') + '</span>') : '<span class="wz-err">لم يُجرَّب</span>';
      return '<div class="wz-row">' +
        '<div class="wz-row-main"><div class="wz-row-name">' + esc(s.name || 'مصدر') + '</div><div class="wz-row-url">' + esc(s.url) + '</div></div>' +
        badge +
        '<button class="wz-btn ghost sm" data-act="test" data-i="' + i + '">اختبار</button>' +
        '<button class="wz-btn ghost sm" data-act="del-src" data-i="' + i + '">حذف</button>' +
      '</div>';
    }).join('') || '<div class="wz-row"><div class="wz-row-main wz-row-url">مفيش مصادر مضافة — ضيف مصدر من تحت.</div></div>';

    var catChips = (c.categories || []).filter(function (x) { return x !== 'الكل'; }).map(function (x) {
      return '<button class="wz-chip" data-act="del-cat" data-cat="' + esc(x) + '">' + esc(x) + ' ✕</button>';
    }).join('') || '<span class="wz-row-url">مفيش أقسام مضافة</span>';

    var palette = ['#0f7b6c', '#1a73e8', '#7c3aed', '#db2777', '#ea580c', '#0f172a'];
    var swatches = palette.map(function (p) {
      return '<button class="wz-swatch' + (p.toLowerCase() === String(c.accent).toLowerCase() ? ' is-on' : '') + '" data-act="accent" data-color="' + p + '" style="background:' + p + '"></button>';
    }).join('');

    var pubConfig = JSON.parse(JSON.stringify(c));
    delete pubConfig.sampleJobs;
    var json = JSON.stringify(pubConfig, null, 2);

    host.innerHTML =
      '<div class="wz-dash-head"><h1>لوحة التحكم</h1><p>كل حاجة من هنا: المصادر، الأقسام، والشكل. التغييرات بتتسجل في المتصفح ده فورًا، ولتثبيتها على الموقع كله انسخ الإعدادات وحطها في القالب.</p></div>' +

      '<section class="wz-panel"><h2>نظرة سريعة</h2>' +
        '<div class="wz-kpis">' +
          '<div class="wz-kpi"><b>' + num(state.jobs.length) + '</b><span>وظيفة محمّلة</span></div>' +
          '<div class="wz-kpi"><b>' + num((c.sources || []).length) + '</b><span>مصدر</span></div>' +
          '<div class="wz-kpi"><b>' + num(okCount) + '/' + num((c.sources || []).length) + '</b><span>مصادر متصلة</span></div>' +
          '<div class="wz-kpi"><b>' + num(categories().length - 1) + '</b><span>قسم</span></div>' +
        '</div>' +
        '<div class="wz-row" style="border:0"><button class="wz-btn" data-act="reload">تحديث الوظائف الآن</button>' +
        '<span class="wz-row-url">' + (state.lastLoad ? 'آخر تحديث: ' + esc(state.lastLoad.toLocaleString('ar-EG')) : 'لم يتم التحميل بعد') + '</span></div>' +
      '</section>' +

      '<section class="wz-panel"><h2>المصادر (خلاصة JSON)</h2>' +
        '<p class="wz-hint">أي رابط JSON بيرجّع مصفوفة وظائف، أو {jobs:[...]}. لازم يسمح بـ CORS (زي ملف على GitHub raw). جرّبه الأول من زر «اختبار».</p>' +
        srcRows +
        '<div class="wz-field-row" style="margin-top:12px">' +
          '<div class="wz-field"><label>اسم المصدر</label><input id="wz-src-name" type="text" placeholder="مثال: وظائف عن بُعد"/></div>' +
          '<div class="wz-field"><label>رابط الـ JSON</label><input id="wz-src-url" type="url" placeholder="https://raw.githubusercontent.com/..." dir="ltr"/></div>' +
        '</div>' +
        '<button class="wz-btn" data-act="add-src">إضافة مصدر</button>' +
      '</section>' +

      '<section class="wz-panel"><h2>الأقسام</h2>' +
        '<p class="wz-hint">الأقسام اللي بتظهر كأزرار فوق الوظائف. أي قسم جديد في البيانات بيظهر لوحده كمان.</p>' +
        '<div class="wz-chips" style="padding:0 0 10px;flex-wrap:wrap">' + catChips + '</div>' +
        '<div class="wz-field-row"><div class="wz-field"><label>قسم جديد</label><input id="wz-cat-new" type="text" placeholder="مثال: تصميم"/></div>' +
        '<div class="wz-field" style="justify-content:flex-end"><button class="wz-btn" data-act="add-cat">إضافة قسم</button></div></div>' +
      '</section>' +

      '<section class="wz-panel"><h2>المظهر</h2>' +
        '<div class="wz-field"><label>اللون الأساسي</label><div class="wz-swatches">' + swatches +
          '<input id="wz-accent" type="color" value="' + esc(c.accent) + '" style="width:44px;height:34px;border:1px solid var(--wz-line);border-radius:10px;background:transparent;cursor:pointer"/></div></div>' +
        '<div class="wz-field"><label>عدد الوظائف في الصفحة: <b id="wz-perpage-val">' + num(c.perPage) + '</b></label>' +
          '<input id="wz-perpage" type="range" min="3" max="30" step="3" value="' + Number(c.perPage) + '"/></div>' +
        '<div class="wz-field"><label>استدارة الكروت: <b id="wz-radius-val">' + num(c.radius) + 'px</b></label>' +
          '<input id="wz-radius" type="range" min="0" max="28" step="2" value="' + Number(c.radius) + '"/></div>' +
        '<div class="wz-toggle"><span>الوضع الليلي افتراضيًا</span><span class="wz-switch' + (c.dark ? ' is-on' : '') + '" data-act="dark"></span></div>' +
      '</section>' +

      '<section class="wz-panel"><h2>التثبيت على الموقع</h2>' +
        '<p class="wz-note">التغييرات هنا محفوظة في المتصفح ده بس (localStorage) — ده يخليك تجرب بسرعة. علشان تبقى لكل الزوار، انسخ الـ JSON وحطه في بلوك <code>WAZAEF_CONFIG</code> جوه قالب بلوجر (أو في ملف site.json على مستودعك) ثم احفظ القالب.</p>' +
        '<div class="wz-field"><label>الإعدادات الحالية</label><textarea id="wz-json" readonly>' + esc(json) + '</textarea></div>' +
        '<div class="wz-row" style="border:0"><button class="wz-btn" data-act="copy">نسخ الإعدادات</button>' +
        '<button class="wz-btn ghost" data-act="download">تنزيل site.json</button>' +
        '<button class="wz-btn ghost" data-act="reset">إرجاع الافتراضي</button></div>' +
      '</section>';

    bindDashboard();
  }

  function bindDashboard() {
    var host = $('#wz-dashboard');
    if (!host) return;
    if (!host.dataset.dashBound) {
      host.dataset.dashBound = '1';
      host.addEventListener('click', onDashClick);
    }
    bindDashInputs();
  }

  function onDashClick(e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    var c = state.config;
      if (act === 'add-src') {
        var name = ($('#wz-src-name') || {}).value || '';
        var url = ($('#wz-src-url') || {}).value || '';
        if (!url) { alert('اكتب رابط الـ JSON الأول'); return; }
        var sources = (c.sources || []).concat([{ name: name || url, url: url, enabled: true }]);
        persist({ sources: sources });
        renderDashboard();
      } else if (act === 'del-src') {
        var i = +t.getAttribute('data-i');
        var s2 = (c.sources || []).slice(); s2.splice(i, 1);
        persist({ sources: s2 }); renderDashboard();
      } else if (act === 'test') {
        var i2 = +t.getAttribute('data-i');
        var src = (c.sources || [])[i2];
        t.textContent = '…';
        fetchJSON(src.url).then(function (data) {
          var got = normalizeFeed(data, src);
          t.textContent = got.length ? ('✓ ' + got.length) : '✗ فاضي';
          t.className = 'wz-btn sm ' + (got.length ? '' : 'ghost');
        }).catch(function (err) {
          t.textContent = '✗ فشل';
          alert('فشل الاتصال: ' + ((err && err.message) || '') + '\nغالبًا السبب إن الرابط مش بيسمح بـ CORS أو مش JSON.');
        });
      } else if (act === 'add-cat') {
        var v = (($('#wz-cat-new') || {}).value || '').trim();
        if (!v) return;
        var cats = (c.categories || []).slice();
        if (cats.indexOf(v) === -1) cats.push(v);
        persist({ categories: cats }); renderDashboard();
      } else if (act === 'del-cat') {
        var name2 = t.getAttribute('data-cat');
        persist({ categories: (c.categories || []).filter(function (x) { return x !== name2; }) });
        if (state.category === name2) state.category = 'الكل';
        renderDashboard();
      } else if (act === 'accent') {
        persist({ accent: t.getAttribute('data-color') }); renderDashboard();
      } else if (act === 'dark') {
        persist({ dark: !c.dark }); renderDashboard();
      } else if (act === 'reload') {
        loadFeeds(); renderDashboard();
      } else if (act === 'copy') {
        var ta = $('#wz-json'); if (!ta) return;
        ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        if (navigator.clipboard) navigator.clipboard.writeText(ta.value).catch(function () {});
        t.textContent = 'تم النسخ ✓';
      } else if (act === 'download') {
        var ta2 = $('#wz-json'); if (!ta2) return;
        var blob = new Blob([ta2.value], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'site.json'; a.click();
      } else if (act === 'reset') {
        if (confirm('ترجع كل الإعدادات للافتراضي؟')) resetConfig();
      }
  }

  function bindDashInputs() {
    var acc = $('#wz-accent');
    if (acc) acc.addEventListener('change', function () { persist({ accent: acc.value }); renderDashboard(); });
    var pp = $('#wz-perpage');
    if (pp) pp.addEventListener('input', function () {
      var v = +pp.value; var lab = $('#wz-perpage-val'); if (lab) lab.textContent = v;
      persist({ perPage: v });
    });
    var rad = $('#wz-radius');
    if (rad) rad.addEventListener('input', function () {
      var v = +rad.value; var lab = $('#wz-radius-val'); if (lab) lab.textContent = v + 'px';
      persist({ radius: v });
    });
  }

  /* ---------------- router ---------------- */
  function route() {
    var hash = location.hash || '#/';
    var home = $('#wz-home'), detail = $('#wz-detail'), dash = $('#wz-dashboard');
    if (!home) return;
    if (hash.indexOf('#/job/') === 0) {
      home.classList.add('is-hidden'); dash.classList.add('is-hidden'); detail.classList.remove('is-hidden');
      renderDetail(decodeURIComponent(hash.replace('#/job/', '')));
      window.scrollTo(0, 0);
    } else if (hash.indexOf('#/dashboard') === 0) {
      home.classList.add('is-hidden'); detail.classList.add('is-hidden'); dash.classList.remove('is-hidden');
      renderDashboard();
      window.scrollTo(0, 0);
    } else {
      detail.classList.add('is-hidden'); dash.classList.add('is-hidden'); home.classList.remove('is-hidden');
      if (hash.indexOf('#/category/') === 0) {
        state.category = decodeURIComponent(hash.replace('#/category/', ''));
        renderChips(); render();
      }
    }
  }

  /* ---------------- boot ---------------- */
  function boot() {
    loadConfig();
    applyTheme();
    renderChrome();

    var search = $('#wz-search');
    if (search) {
      var t = null;
      search.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () { state.query = search.value; state.page = 1; render(); }, 180);
      });
    }
    var sortSel = $('#wz-sort');
    if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(); });

    var chips = $('#wz-chips');
    if (chips) chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      state.category = b.getAttribute('data-cat'); state.page = 1;
      renderChips(); render();
    });

    var themeBtn = $('#wz-theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', function () { persist({ dark: !state.config.dark }); });

    window.addEventListener('hashchange', route);
    route();
    loadFeeds();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.WazaefAuto = { reload: loadFeeds, state: state, config: function () { return state.config; } };
})();
