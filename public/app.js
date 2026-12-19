(function () {
  const ICONS = {
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
    infinity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    pie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>',
    table: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    login: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    userPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    hardDrive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" y1="16" x2="6.01" y2="16"/><line x1="10" y1="16" x2="10.01" y2="16"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    wechat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4C5.36 4 2 6.8 2 10.25c0 1.94 1.07 3.67 2.75 4.82L4 17.5l2.7-.9c.88.26 1.82.4 2.8.4.35 0 .7-.02 1.04-.06"/><path d="M15.5 9.5c-3.59 0-6.5 2.46-6.5 5.5s2.91 5.5 6.5 5.5c.86 0 1.68-.14 2.43-.4l2.32.78-.65-2.05C21.08 17.85 22 16.51 22 15c0-3.04-2.91-5.5-6.5-5.5Z"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    google: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 12H12v2.2h3.2A3.6 3.6 0 1 1 12 8.4a3.5 3.5 0 0 1 2.5 1"/></svg>',
    scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>',
  };

  const CAT_LABELS = {
    csam: 'CSAM',
    political: '政治敏感',
    copyright: '版權侵權',
    malware: '可疑檔案',
    spoofed_ext: '偽裝副檔名',
    high_risk_uploader: '高風險上傳者',
    illegal: '違規內容',
    other: '其他',
  };

  const STATUS_LABELS = {
    approved: '正常',
    pending_review: '待審核',
    quarantined: '已隔離',
    rejected: '已下架',
  };

  const state = {
    view: 'files',
    user: null,
    token: localStorage.getItem('wd_token') || '',
    adminToken: sessionStorage.getItem('wd_admin_token') || '',
    adminAuthed: false,
    adminAuthMethod: '',
    files: [],
    fileFilter: 'all',
    search: '',
    uploadTier: '7d',
    queue: [],
    billing: null,
    billingTab: 'overview',
    trendMetric: 'downloads',
    shareCodeInput: '',
    shareFile: null,
    shareError: '',
    recentDownloads: JSON.parse(localStorage.getItem('wd_recent_dl') || '[]'),
    adminTab: 'queue',
    adminQueueFilter: 'attention',
    adminOverview: null,
    adminQueue: [],
    adminReports: [],
    adminCsam: { incidents: [], blocklist: [] },
    adminRules: [],
    adminLogs: [],
  };

  try {
    const savedUser = localStorage.getItem('wd_user');
    if (savedUser) state.user = JSON.parse(savedUser);
  } catch {}

  const mainEl = document.getElementById('main-content');
  const modalRoot = document.getElementById('modal-root');
  const toastEl = document.getElementById('toast');
  let toastTimer = 0;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtBytes(bytes) {
    const n = Number(bytes || 0);
    if (n === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
    return (n / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2) + ' ' + units[i];
  }

  function fmtDate(ts) {
    if (!ts) return '永久';
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function fmtDateTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function fmtExpiry(expiresAt, lifecycle) {
    if (lifecycle === 'grace') return '緩和期 · 仍可下載';
    if (lifecycle === 'buffer') return '緩衝期 · 需充值保留';
    if (lifecycle === 'purge') return '已逾緩衝期';
    if (!expiresAt) return '永久有效';
    const diff = expiresAt - Date.now();
    if (diff <= 0) return '已過期';
    return `使用中 · 剩餘 ${Math.ceil(diff / (24 * 3600 * 1000))} 天`;
  }

  function phaseBadge(file) {
    if (file.lifecycle === 'grace') return '<span class="badge badge-outline">緩和期</span>';
    if (file.lifecycle === 'buffer') return '<span class="badge badge-dark">緩衝期</span>';
    if (!file.expires_at) return '<span class="badge">永久</span>';
    return '<span class="badge">使用中</span>';
  }

  function tierLabel(tier) {
    return tier === 'perm' ? '永久' : tier === '30d' ? '30天' : '7天';
  }

  function orderTypeLabel(type) {
    if (type === 'package') return '計費組合';
    if (type === 'overage') return '超額結算';
    if (type === 'retain') return '充值保留';
    if (type === 'prepaid') return '預充值';
    return type || '訂單';
  }

  function orderStatusLabel(status) {
    if (status === 'paid') return '已支付';
    if (status === 'pending') return '待支付';
    return status || '待支付';
  }

  function paymentMethodLabel(method) {
    if (method === 'wechat') return '微信支付';
    if (method === 'alipay') return '支付寶';
    if (!method || method === 'pending') return '尚未開通';
    return method;
  }

  function fmtOrderTime(ts) {
    if (!ts) return '—';
    const d = new Date(Number(ts));
    if (Number.isNaN(d.getTime())) return '—';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function parsePrepaidInput(raw, minCny, maxCny) {
    const min = Number(minCny);
    const max = Number(maxCny);
    const floor = Number.isFinite(min) ? min : 1;
    const ceiling = Number.isFinite(max) ? max : 10000;
    const text = String(raw ?? '').trim();
    if (!text) return { error: '請輸入預充值金額' };
    if (text.startsWith('-')) return { error: `預充值金額最低為 ¥${floor}` };
    if (!/^\d+(\.\d{1,2})?$/.test(text)) return { error: '請輸入有效金額，最多到小數點後兩位' };
    const amount = Math.round(Number(text) * 100) / 100;
    if (!Number.isFinite(amount)) return { error: '請輸入有效的預充值金額' };
    if (amount < floor) return { error: `預充值金額最低為 ¥${floor}` };
    if (amount > ceiling) return { error: `預充值金額最高為 ¥${ceiling}` };
    return { amount };
  }

  function fileIcon(mime = '') {
    if (mime.startsWith('image/')) return ICONS.image;
    if (mime.startsWith('video/')) return ICONS.film;
    if (mime.includes('zip') || mime.includes('tar') || mime.includes('rar')) return ICONS.archive;
    return ICONS.file;
  }

  async function api(path, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    if (path.startsWith('/api/admin/') && state.adminToken) headers['X-Admin-Token'] = state.adminToken;
    if (opts.body && !(opts.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(path, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || '操作失敗');
    return data;
  }

  function setAuth(user, token) {
    state.user = user;
    state.token = token;
    if (user && token) {
      localStorage.setItem('wd_user', JSON.stringify(user));
      localStorage.setItem('wd_token', token);
    } else {
      localStorage.removeItem('wd_user');
      localStorage.removeItem('wd_token');
      state.files = [];
      state.billing = null;
    }
    renderAccountChrome();
  }

  function setAdminSession(token, authed, method = '') {
    state.adminToken = token || '';
    state.adminAuthed = Boolean(authed);
    state.adminAuthMethod = method || '';
    if (token) sessionStorage.setItem('wd_admin_token', token);
    else sessionStorage.removeItem('wd_admin_token');
    renderAccountChrome();
  }

  async function checkAdminStatus() {
    try {
      const res = await api('/api/admin/auth/status');
      state.adminAuthed = Boolean(res.authenticated);
      state.adminAuthMethod = res.method || '';
      if (!state.adminAuthed && state.adminToken) {
        sessionStorage.removeItem('wd_admin_token');
        state.adminToken = '';
      }
    } catch {
      state.adminAuthed = false;
    }
    renderAccountChrome();
  }

  function renderAccountChrome() {
    document.getElementById('nav-admin-desk')?.classList.toggle('hidden', !state.adminAuthed);
    document.getElementById('nav-admin-mob')?.classList.toggle('hidden', !state.adminAuthed);

    const sideAcc = document.getElementById('sidebar-account');
    const mobAcc = document.getElementById('mobile-account');
    if (state.user) {
      const initial = (state.user.username || 'U').slice(0, 1).toUpperCase();
      sideAcc.innerHTML = `
        <div class="account-pill">
          <div class="account-info">
            <span class="avatar">${esc(initial)}</span>
            <span class="account-name">${esc(state.user.username)}</span>
          </div>
          <button class="btn btn-ghost btn-icon" id="btn-logout" title="登出">${ICONS.logout}</button>
        </div>`;
      mobAcc.innerHTML = `<button class="btn btn-sm" id="btn-logout-mob">${ICONS.logout}<span>${esc(state.user.username)}</span></button>`;
      document.getElementById('btn-logout').onclick = handleLogout;
      document.getElementById('btn-logout-mob').onclick = handleLogout;
    } else {
      sideAcc.innerHTML = `<button class="btn btn-primary btn-block" id="btn-login-side">${ICONS.login}<span>登入 / 註冊</span></button>`;
      mobAcc.innerHTML = `<button class="btn btn-primary btn-sm" id="btn-login-mob">${ICONS.login}<span>登入</span></button>`;
      document.getElementById('btn-login-side').onclick = () => openAuthModal('login');
      document.getElementById('btn-login-mob').onclick = () => openAuthModal('login');
    }
  }

  function handleLogout() {
    setAuth(null, '');
    toast('已登出');
    render();
  }

  function updateNavActive() {
    document.querySelectorAll('[data-view]').forEach((el) => {
      el.classList.toggle('active', el.dataset.view === state.view);
    });
  }

  async function navigate(view, pushUrl = true) {
    state.view = view;
    updateNavActive();
    if (pushUrl) {
      const target = view === 'files' ? '/' : `/${view}`;
      if (location.pathname !== target) history.pushState({}, '', target);
    }
    if (state.user && (view === 'files' || view === 'upload')) loadFiles().then(render).catch(() => {});
    if (state.user && view === 'billing') loadBilling().then(render).catch(() => {});
    if (view === 'admin' && state.adminAuthed) loadAdminData().then(render).catch(() => {});
    render();
  }

  async function loadFiles() {
    if (!state.user) return;
    const data = await api('/api/files');
    state.files = data.files || [];
  }

  async function loadBilling() {
    if (!state.user) return;
    state.billing = await api('/api/billing/summary');
  }

  async function loadAdminData() {
    if (!state.adminAuthed) return;
    try {
      const [ov, q, rpts, csam, rules, logs] = await Promise.all([
        api('/api/admin/overview'),
        api(`/api/admin/queue?status=${encodeURIComponent(state.adminQueueFilter)}`),
        api('/api/admin/reports'),
        api('/api/admin/csam'),
        api('/api/admin/rules'),
        api('/api/admin/logs'),
      ]);
      state.adminOverview = ov;
      state.adminQueue = q.files || [];
      state.adminReports = rpts.reports || [];
      state.adminCsam = csam;
      state.adminRules = rules.rules || [];
      state.adminLogs = logs.logs || [];
    } catch {
      state.adminAuthed = false;
      if (state.adminAuthMethod !== 'user_admin') setAdminSession('', false, '');
      else renderAccountChrome();
    }
  }

  function renderAuthGate(title, sub) {
    return `
      <div class="empty-state">
        <div class="empty-icon">${ICONS.shield}</div>
        <div class="empty-title">${esc(title)}</div>
        <div class="empty-sub">${esc(sub)}</div>
        <div class="empty-actions">
          <button class="btn btn-primary" data-auth-open="login">${ICONS.login}<span>登入</span></button>
          <button class="btn" data-auth-open="register">${ICONS.userPlus}<span>註冊</span></button>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // VIEW: FILES
  // ---------------------------------------------------------------------------
  function renderFilesView() {
    if (!state.user) {
      return `
        <div class="page-head">
          <h1 class="page-title">檔案</h1>
          <div class="page-actions"><button class="btn" id="goto-dl-guest">${ICONS.download}<span>免登入下載</span></button></div>
        </div>
        ${renderAuthGate('登入以管理雲端檔案', '上傳與管理檔案需要帳號，下載則免登入')}`;
    }

    const filtered = state.files.filter((f) => {
      if (state.fileFilter !== 'all' && f.tier !== state.fileFilter) return false;
      if (state.search && !f.filename.toLowerCase().includes(state.search.toLowerCase())) return false;
      return true;
    });

    return `
      <div class="page-head">
        <h1 class="page-title">檔案</h1>
        <div class="page-actions">
          <button class="btn" id="btn-refresh-files">${ICONS.refresh}<span>重新整理</span></button>
          <button class="btn btn-primary" id="btn-goto-upload">${ICONS.upload}<span>上傳檔案</span></button>
        </div>
      </div>
      <p class="policy-hint">到期後仍可下載 1 天（緩和）；接著 2 天無法下載，只能充值保留（緩衝）；緩衝結束後系統會刪除檔案，且無法復原。永久檔案不受影響。</p>
      <div class="toolbar">
        <div class="pill-bar">
          <button class="pill ${state.fileFilter === 'all' ? 'active' : ''}" data-filter="all">${ICONS.layers}<span>全部</span></button>
          <button class="pill ${state.fileFilter === 'perm' ? 'active' : ''}" data-filter="perm">${ICONS.infinity}<span>永久</span></button>
          <button class="pill ${state.fileFilter === '30d' ? 'active' : ''}" data-filter="30d">${ICONS.calendar}<span>30天</span></button>
          <button class="pill ${state.fileFilter === '7d' ? 'active' : ''}" data-filter="7d">${ICONS.clock}<span>7天</span></button>
        </div>
        <div class="input-group search-wrap">${ICONS.search}<input class="input input-icon" id="file-search" placeholder="搜尋檔名" value="${esc(state.search)}" /></div>
      </div>
      ${
        filtered.length === 0
          ? `<div class="empty-state"><div class="empty-icon">${ICONS.file}</div><div class="empty-title">尚無檔案</div><div class="empty-sub">上傳後將自動產生免登入提取連結</div><div class="empty-actions"><button class="btn btn-primary" id="btn-empty-upload">${ICONS.upload}<span>立即上傳</span></button></div></div>`
          : `<div class="file-list">
              ${filtered
                .map((f) => {
                  const restricted = f.moderation_status && f.moderation_status !== 'approved';
                  return `
                    <div class="file-row">
                      <div class="file-main">
                        <span class="file-icon">${fileIcon(f.mime_type)}</span>
                        <div class="file-meta">
                          <div class="file-name" title="${esc(f.filename)}">${esc(f.filename)}</div>
                          <div class="file-sub">${esc(f.share_code)} · ${fmtBytes(f.size_bytes)} · ${fmtExpiry(f.expires_at, f.lifecycle)}${restricted ? ` · ${STATUS_LABELS[f.moderation_status] || f.moderation_status}` : ''}</div>
                        </div>
                      </div>
                      <div class="file-col file-col-hide-sm">${restricted ? `<span class="badge badge-dark">${STATUS_LABELS[f.moderation_status] || '限制'}</span>` : phaseBadge(f)}</div>
                      <div class="file-col file-col-hide-sm">${tierLabel(f.tier)}</div>
                      <div class="file-col file-col-hide-sm">${f.downloads_total} 次</div>
                      <div class="row-actions">
                        <button class="btn btn-sm" data-copy="${esc(f.share_code)}" title="複製連結">${ICONS.link}<span>連結</span></button>
                        ${f.downloadable === false ? '' : `<a class="btn btn-sm btn-icon" href="/api/download/${esc(f.share_code)}" title="下載">${ICONS.download}</a>`}
                        ${f.expires_at ? `<button class="btn btn-sm ${f.lifecycle === 'buffer' ? 'btn-primary' : ''}" data-retain="${esc(f.id)}" title="充值保留">${ICONS.refresh}<span>充值保留</span></button>` : ''}
                        <button class="btn btn-sm btn-icon" data-del="${esc(f.id)}" title="刪除">${ICONS.trash}</button>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>`
      }`;
  }

  // ---------------------------------------------------------------------------
  // VIEW: UPLOAD
  // ---------------------------------------------------------------------------
  function renderUploadView() {
    if (!state.user) return `<div class="page-head"><h1 class="page-title">上傳</h1></div>${renderAuthGate('登入以上傳檔案', '支援 5GB 永久、15GB 30天、30GB 7天免費空間')}`;
    return `
      <div class="page-head">
        <h1 class="page-title">上傳</h1>
        <div class="page-actions"><button class="btn" id="btn-upload-billing">${ICONS.pie}<span>查看額度</span></button></div>
      </div>
      <div class="tier-grid">
        <button class="tier-card ${state.uploadTier === 'perm' ? 'active' : ''}" data-tier="perm"><div class="tier-left">${ICONS.infinity}<div><div class="tier-title">永久空間</div><div class="tier-sub">5 GB 免費</div></div></div>${state.uploadTier === 'perm' ? ICONS.check : ''}</button>
        <button class="tier-card ${state.uploadTier === '30d' ? 'active' : ''}" data-tier="30d"><div class="tier-left">${ICONS.calendar}<div><div class="tier-title">30 天空間</div><div class="tier-sub">15 GB 免費</div></div></div>${state.uploadTier === '30d' ? ICONS.check : ''}</button>
        <button class="tier-card ${state.uploadTier === '7d' ? 'active' : ''}" data-tier="7d"><div class="tier-left">${ICONS.clock}<div><div class="tier-title">7 天空間</div><div class="tier-sub">30 GB 免費</div></div></div>${state.uploadTier === '7d' ? ICONS.check : ''}</button>
      </div>
      <div class="dropzone" id="dropzone">
        <input type="file" id="file-input" multiple hidden />
        <div class="dropzone-icon">${ICONS.upload}</div>
        <div class="dropzone-title">拖放檔案至此，或點擊選擇</div>
        <div class="dropzone-sub">每月 200 次免費上傳 · 當前目標：${tierLabel(state.uploadTier)}空間</div>
      </div>
      ${
        state.queue.length
          ? `<div class="queue-list">${state.queue
              .map(
                (q) => `<div class="queue-item"><div style="flex:1;min-width:0"><div class="file-name">${esc(q.name)}</div><div class="file-sub">${fmtBytes(q.size)} · ${esc(q.statusText)}</div><div class="progress-track"><div class="progress-fill" style="width:${q.progress}%"></div></div></div>${q.shareCode ? `<button class="btn btn-sm btn-primary" data-copy="${esc(q.shareCode)}">${ICONS.link}<span>複製連結</span></button>` : ''}</div>`
              )
              .join('')}</div>`
          : ''
      }`;
  }

  // ---------------------------------------------------------------------------
  // VIEW: DOWNLOAD
  // ---------------------------------------------------------------------------
  function renderDownloadView() {
    const f = state.shareFile;
    return `
      <div class="page-head">
        <h1 class="page-title">下載</h1>
        <div class="page-actions"><button class="btn" id="btn-open-report-any">${ICONS.flag}<span>舉報檔案</span></button></div>
      </div>
      <div class="download-box">
        <form class="code-form" id="code-form">
          <div class="input-group" style="flex:1">${ICONS.key}<input class="input input-icon" id="share-code-input" placeholder="輸入 6 位提取碼或貼上連結" value="${esc(state.shareCodeInput)}" /></div>
          <button class="btn btn-primary" type="submit">${ICONS.search}<span>提取</span></button>
        </form>
        ${state.shareError ? `<div class="card card-subtle" style="text-align:center;color:var(--ink-soft);margin-bottom:18px;">${esc(state.shareError)}</div>` : ''}
        ${
          f
            ? `<div class="card dl-result" style="margin-bottom:20px;">
                <div class="dl-file-head"><span class="dl-file-icon">${fileIcon(f.mime_type)}</span><div class="file-meta"><div class="file-name" style="font-size:16px">${esc(f.filename)}</div><div class="file-sub">提取碼 ${esc(f.share_code)}</div></div></div>
                <div class="dl-stats">
                  <div class="dl-stat"><div class="dl-stat-label">檔案大小</div><div class="dl-stat-val">${fmtBytes(f.size_bytes)}</div></div>
                  <div class="dl-stat"><div class="dl-stat-label">保存週期</div><div class="dl-stat-val">${fmtExpiry(f.expires_at, f.lifecycle)}</div></div>
                  <div class="dl-stat"><div class="dl-stat-label">累計下載</div><div class="dl-stat-val">${f.downloads_total} 次</div></div>
                </div>
                ${f.lifecycle === 'grace' ? '<div class="card card-subtle">此檔案處於緩和期（到期後 1 天），目前仍可下載。</div>' : ''}
                <div style="display:flex;gap:10px;flex-wrap:wrap">
                  <button class="btn btn-primary" style="flex:1" id="btn-do-download">${ICONS.download}<span>立即下載</span></button>
                  <button class="btn" data-copy="${esc(f.share_code)}">${ICONS.link}<span>複製連結</span></button>
                  <button class="btn" id="btn-report-file">${ICONS.flag}<span>舉報</span></button>
                </div>
              </div>`
            : ''
        }
        ${
          state.recentDownloads.length
            ? `<div class="card">
                <div class="chart-head" style="margin-bottom:10px"><div class="chart-title">${ICONS.clock}<span>近期下載</span></div><button class="btn btn-ghost btn-sm" id="btn-clear-recent">${ICONS.trash}<span>清除</span></button></div>
                <div class="file-list" style="border:none;border-radius:0">
                  ${state.recentDownloads.map((r) => `<div class="file-row" style="grid-template-columns:minmax(0,1fr) auto;padding:10px 4px"><div class="file-meta"><div class="file-name">${esc(r.filename)}</div><div class="file-sub">${esc(r.share_code)} · ${fmtBytes(r.size_bytes)}</div></div><button class="btn btn-sm" data-open-code="${esc(r.share_code)}">${ICONS.download}<span>提取</span></button></div>`).join('')}
                </div>
              </div>`
            : ''
        }
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // VIEW: BILLING
  // ---------------------------------------------------------------------------
  function buildDonutSvg(b) {
    const totalFree = b.storage.totalFreeBytes;
    const perm = b.storage.tiers.perm.usedBytes, d30 = b.storage.tiers['30d'].usedBytes, d7 = b.storage.tiers['7d'].usedBytes;
    const used = perm + d30 + d7, denom = Math.max(totalFree, used), r = 54, c = 2 * Math.PI * r;
    let offset = 0;
    const arcs = [{ val: perm, color: '#0a0a0a' }, { val: d30, color: '#52525b' }, { val: d7, color: '#a1a1aa' }]
      .map((s) => {
        const len = denom > 0 ? (s.val / denom) * c : 0;
        const el = `<circle cx="72" cy="72" r="${r}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 72 72)"/>`;
        offset += len;
        return el;
      }).join('');
    const pct = Math.min(100, (used / totalFree) * 100);
    return `<svg class="donut-svg" viewBox="0 0 144 144"><circle cx="72" cy="72" r="${r}" fill="none" stroke="#ececef" stroke-width="14"/>${arcs}<text x="72" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#0a0a0a">${pct.toFixed(1)}%</text><text x="72" y="86" text-anchor="middle" font-size="11" fill="#76767d">${fmtBytes(used)}</text></svg>`;
  }

  function buildMiniGaugeSvg(used, free) {
    const r = 20, c = 2 * Math.PI * r, ratio = Math.min(1, free > 0 ? used / free : 0), len = ratio * c;
    return `<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="${r}" fill="none" stroke="#e5e5e8" stroke-width="5"/><circle cx="26" cy="26" r="${r}" fill="none" stroke="#0a0a0a" stroke-width="5" stroke-linecap="round" stroke-dasharray="${len} ${c - len}" transform="rotate(-90 26 26)"/><text x="26" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#0a0a0a">${Math.round(ratio * 100)}%</text></svg>`;
  }

  function buildTrendSvg(trend, metric) {
    const vals = trend.map((t) => t[metric] || 0), maxVal = Math.max(10, ...vals);
    const w = 360, h = 128, padX = 24, padY = 18, usableW = w - padX * 2, usableH = h - padY * 2 - 14, barW = 22;
    const bars = trend.map((t, i) => {
      const val = t[metric] || 0, x = padX + (usableW / Math.max(1, trend.length - 1)) * i;
      const bh = Math.max(4, (val / maxVal) * usableH), y = padY + usableH - bh;
      return `<rect x="${x - barW / 2}" y="${y}" width="${barW}" height="${bh}" rx="6" fill="${val > 0 ? '#0a0a0a' : '#e5e5e8'}"/><text x="${x}" y="${y - 5}" text-anchor="middle" font-size="10" fill="#76767d">${val}</text><text x="${x}" y="${h - 4}" text-anchor="middle" font-size="10" fill="#76767d">${esc(t.short)}</text>`;
    }).join('');
    return `<svg class="trend-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${bars}</svg>`;
  }

  function renderBillingView() {
    if (!state.user) return `<div class="page-head"><h1 class="page-title">計費</h1></div>${renderAuthGate('登入以檢視計費面板', '管理 50GB 免費分層額度、上下傳次數與計費組合')}`;
    const b = state.billing;
    if (!b) return `<div class="page-head"><h1 class="page-title">計費</h1></div><div class="card">載入中…</div>`;

    const activePkgs = (b.packages || []).filter((p) => p.status === 'active');
    let tabBody = '';
    if (state.billingTab === 'overview') {
      tabBody = `
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-top"><span>已用空間</span>${ICONS.hardDrive}</div><div class="kpi-val">${fmtBytes(b.storage.totalUsedBytes)}</div><div class="kpi-sub">免費額度 50 GB</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>檔案被下載</span>${ICONS.download}</div><div class="kpi-val">${b.downloads.today} / ${b.downloads.freePerDay}</div><div class="kpi-sub">超出 ¥0.5 / 100次</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>本月上傳</span>${ICONS.upload}</div><div class="kpi-val">${b.uploads.month} / ${b.uploads.freePerMonth}</div><div class="kpi-sub">超出 ¥1.1 / 10次</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>待結算費用</span>${ICONS.wallet}</div><div class="kpi-val">¥${b.totals.pendingOverageTotalCny.toFixed(2)}</div><div class="kpi-sub">超額儲存 ¥0.02/GB/日</div></div>
        </div>
        <div class="charts-grid">
          <div class="card">
            <div class="chart-head"><div class="chart-title">${ICONS.pie}<span>空間分層分佈</span></div><span class="badge">50 GB 免費</span></div>
            <div class="donut-wrap">${buildDonutSvg(b)}<div class="tier-bars">${[{ key: 'perm', color: '#0a0a0a', freeText: '5 GB' }, { key: '30d', color: '#52525b', freeText: '15 GB' }, { key: '7d', color: '#a1a1aa', freeText: '30 GB' }].map((item) => { const t = b.storage.tiers[item.key]; const pct = Math.min(100, (t.usedBytes / t.freeBytes) * 100); return `<div class="tier-bar-item"><div class="tier-bar-head"><span class="tier-bar-label"><span class="swatch" style="background:${item.color}"></span>${t.label}</span><span class="file-sub">${fmtBytes(t.usedBytes)} / ${item.freeText}</span></div><div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${pct}%;background:${item.color}"></div></div></div>`; }).join('')}</div></div>
          </div>
          <div class="card">
            <div class="chart-head"><div class="chart-title">${ICONS.activity}<span>7 日用量趨勢</span></div><div class="pill-bar"><button class="pill ${state.trendMetric === 'downloads' ? 'active' : ''}" data-trend="downloads">${ICONS.download}<span>下載</span></button><button class="pill ${state.trendMetric === 'uploads' ? 'active' : ''}" data-trend="uploads">${ICONS.upload}<span>上傳</span></button></div></div>
            <div class="gauge-pair">
              <div class="mini-gauge">${buildMiniGaugeSvg(b.downloads.today, b.downloads.freePerDay)}<div><div style="font-weight:600;font-size:13px">檔案被下載</div><div class="file-sub">${b.downloads.today} / ${b.downloads.freePerDay} 次</div></div></div>
              <div class="mini-gauge">${buildMiniGaugeSvg(b.uploads.month, b.uploads.freePerMonth)}<div><div style="font-weight:600;font-size:13px">本月上傳</div><div class="file-sub">${b.uploads.month} / ${b.uploads.freePerMonth} 次</div></div></div>
            </div>
            ${buildTrendSvg(b.trend7d, state.trendMetric)}
          </div>
        </div>`;
    } else if (state.billingTab === 'details') {
      const tPerm = b.storage.tiers.perm, t30 = b.storage.tiers['30d'], t7 = b.storage.tiers['7d'];
      tabBody = `<div class="table-wrap"><table class="data-table"><thead><tr><th>項目</th><th>免費額度</th><th>已使用</th><th>超出計費標準</th><th>預估費用</th></tr></thead><tbody>
        <tr><td>永久儲存空間</td><td>5 GB</td><td>${fmtBytes(tPerm.usedBytes)} (${tPerm.fileCount} 檔)</td><td>¥0.02 / GB / 日</td><td>¥${((tPerm.overageBytes / (1024 ** 3)) * 0.02).toFixed(4)} / 日</td></tr>
        <tr><td>30 天儲存空間</td><td>15 GB</td><td>${fmtBytes(t30.usedBytes)} (${t30.fileCount} 檔)</td><td>¥0.02 / GB / 日</td><td>¥${((t30.overageBytes / (1024 ** 3)) * 0.02).toFixed(4)} / 日</td></tr>
        <tr><td>7 天儲存空間</td><td>30 GB</td><td>${fmtBytes(t7.usedBytes)} (${t7.fileCount} 檔)</td><td>¥0.02 / GB / 日</td><td>¥${((t7.overageBytes / (1024 ** 3)) * 0.02).toFixed(4)} / 日</td></tr>
        <tr><td>每日被下載次數（含本人）</td><td>100 次 / 日</td><td>${b.downloads.today} 次</td><td>¥0.50 / 100 次</td><td>¥${b.downloads.costCny.toFixed(2)}</td></tr>
        <tr><td>每月上傳次數</td><td>200 次 / 月</td><td>${b.uploads.month} 次</td><td>¥1.10 / 10 次（或使用組合）</td><td>¥${b.uploads.costCny.toFixed(2)}</td></tr>
      </tbody></table></div>`;
    } else if (state.billingTab === 'packages') {
      const pre = b.prepaid || { minCny: 1, maxCny: 10000, pendingCount: 0, pendingAmountCny: 0, paidCount: 0, paidAmountCny: 0, recent: [] };
      const recentPrepaid = pre.recent || [];
      tabBody = `
        <div class="card prepaid-card">
          <div class="chart-head"><div class="chart-title">${ICONS.wallet}<span>預充值自定義金額</span></div></div>
          <p class="policy-hint">輸入想預充的金額並建立訂單。最低 ¥${Number(pre.minCny).toFixed(0)}，最高 ¥${Number(pre.maxCny).toLocaleString('zh-Hant')}，最多兩位小數。官方收款尚未開通，訂單會維持待支付，不會入帳餘額。</p>
          <form id="prepaid-form" class="prepaid-form" novalidate data-min="${esc(pre.minCny)}" data-max="${esc(pre.maxCny)}">
            <div class="field">
              <label for="prepaid-amount">金額（人民幣）</label>
              <input class="input" id="prepaid-amount" name="amount" type="text" inputmode="decimal" autocomplete="off" placeholder="例如 50.00" aria-describedby="prepaid-error" />
            </div>
            <button class="btn btn-primary" type="submit">${ICONS.wallet}<span>建立預充值訂單</span></button>
          </form>
          <div class="form-error" id="prepaid-error" role="alert" hidden></div>
          <div class="prepaid-summary">
            <span>待支付 ${pre.pendingCount} 筆 · ¥${Number(pre.pendingAmountCny).toFixed(2)}</span>
            <span>已支付 ${pre.paidCount} 筆 · ¥${Number(pre.paidAmountCny).toFixed(2)}</span>
          </div>
          <div class="file-sub">已支付金額只供查閱，不會變成可用餘額。</div>
          ${recentPrepaid.length === 0 ? '' : `<div class="prepaid-order-list">${recentPrepaid.map((o) => `<button type="button" class="prepaid-order" data-order-no="${esc(o.order_no)}"><span class="file-sub">${esc(o.order_no)}</span><span>¥${Number(o.amount_cny).toFixed(2)}</span><span class="badge ${o.status === 'paid' ? 'badge-dark' : ''}">${esc(orderStatusLabel(o.status))}</span></button>`).join('')}</div>`}
        </div>
        <div class="pack-grid">${b.catalog.map((p) => `<div class="pack-card ${p.code === 'standard' ? 'featured' : ''}"><div class="pack-head"><div class="pack-name">${ICONS.package}<span>${esc(p.name)}</span></div>${p.code === 'standard' ? '<span class="badge badge-dark">推薦</span>' : ''}</div><div class="pack-price">¥${p.priceCny} <span>/ 31天</span></div><ul class="pack-specs"><li>${ICONS.upload}<span>${p.uploads} 次上傳額度</span></li><li>${ICONS.hardDrive}<span>總上傳體積上限 ${Math.round(p.bytesLimit / (1024 ** 3))} GB</span></li><li>${ICONS.calendar}<span>購買後 ${p.validDays} 天內有效</span></li></ul><button class="btn ${p.code === 'standard' ? 'btn-primary' : ''} btn-block" data-buy="${esc(p.code)}">${ICONS.wallet}<span>立即購買</span></button></div>`).join('')}</div>
        <div class="card"><div class="chart-head" style="margin-bottom:12px"><div class="chart-title">${ICONS.layers}<span>生效中的組合 (${activePkgs.length})</span></div></div>${activePkgs.length === 0 ? `<div class="file-sub">目前尚未啟用上傳組合</div>` : `<div class="queue-list" style="margin-top:0">${activePkgs.map((pk) => { const pct = Math.min(100, (pk.uploads_used / pk.uploads_total) * 100); return `<div class="queue-item"><div style="flex:1"><div class="file-name">${esc(pk.pack_name)}</div><div class="file-sub">次數 ${pk.uploads_used} / ${pk.uploads_total} · 體積 ${fmtBytes(pk.bytes_used)} / ${fmtBytes(pk.bytes_limit)} · 到期 ${fmtDate(pk.expires_at)}</div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div><span class="badge badge-dark">生效中</span></div>`; }).join('')}</div>`}</div>`;
    } else if (state.billingTab === 'orders') {
      const orderRows = b.orders || [];
      tabBody = `<p class="policy-hint">點擊任一筆訂單可查看詳情。官方收款尚未開通，訂單維持待支付。</p>${orderRows.length === 0 ? `<div class="empty-state"><div class="empty-title">尚無訂單紀錄</div></div>` : `<div class="order-list">${orderRows.map((o) => `<button type="button" class="order-card" data-order-no="${esc(o.order_no)}" aria-label="查看訂單 ${esc(o.order_no)}"><div class="order-card-top"><span class="file-sub">${esc(o.order_no)}</span><span class="badge ${o.status === 'paid' ? 'badge-dark' : ''}">${esc(orderStatusLabel(o.status))}</span></div><div class="order-card-name">${esc(o.item_name)}</div><div class="order-card-meta">${esc(orderTypeLabel(o.item_type))} · ¥${Number(o.amount_cny).toFixed(2)} · ${esc(paymentMethodLabel(o.payment_method))} · ${esc(fmtOrderTime(o.created_at))}</div><span class="order-open">查看詳情</span></button>`).join('')}</div>`}`;
    }

    return `
      <div class="page-head"><h1 class="page-title">計費</h1><div class="page-actions"><button class="btn" id="btn-refresh-billing">${ICONS.refresh}<span>更新數據</span></button><button class="btn btn-primary" id="btn-settle-overage">${ICONS.wallet}<span>超額結算</span></button></div></div>
      <div class="toolbar"><div class="pill-bar">
        <button class="pill ${state.billingTab === 'overview' ? 'active' : ''}" data-btab="overview">${ICONS.pie}<span>圖表總覽</span></button>
        <button class="pill ${state.billingTab === 'details' ? 'active' : ''}" data-btab="details">${ICONS.table}<span>明細清單</span></button>
        <button class="pill ${state.billingTab === 'packages' ? 'active' : ''}" data-btab="packages">${ICONS.package}<span>計費組合</span></button>
        <button class="pill ${state.billingTab === 'orders' ? 'active' : ''}" data-btab="orders">${ICONS.receipt}<span>帳單紀錄</span></button>
      </div></div>
      ${tabBody}`;
  }

  // ---------------------------------------------------------------------------
  // VIEW: ADMIN PANEL (Key / Cloudflare Access Auth — NO username/password!)
  // ---------------------------------------------------------------------------
  function renderAdminView() {
    if (!state.adminAuthed) {
      return `
        <div class="page-head"><h1 class="page-title">管理</h1></div>
        <div class="download-box">
          <div class="card">
            <div class="chart-head" style="margin-bottom:14px">
              <div class="chart-title">${ICONS.key}<span>管理員密鑰驗證</span></div>
              <span class="badge">獨立授權</span>
            </div>
            <form id="admin-key-form">
              <div class="field">
                <label>管理員密鑰（不經由帳密系統）</label>
                <input class="input" type="password" name="accessKey" required autocomplete="off" placeholder="輸入 ADMIN_ACCESS_KEY" />
              </div>
              <button class="btn btn-primary btn-block" type="submit">${ICONS.shield}<span>驗證並進入面板</span></button>
            </form>
          </div>
        </div>`;
    }

    const ov = state.adminOverview || { pendingReview: 0, quarantined: 0, openReports: 0, pendingCsam: 0, activeRules: 0, blockedHashes: 0, totalFiles: 0, storageBackend: 'r2', settings: {} };
    const cfg = ov.settings || {};
    let body = '';

    if (state.adminTab === 'queue') {
      body = `
        <div class="toolbar">
          <div class="pill-bar">
            <button class="pill ${state.adminQueueFilter === 'attention' ? 'active' : ''}" data-qfilter="attention">${ICONS.alert}<span>需處理</span></button>
            <button class="pill ${state.adminQueueFilter === 'quarantined' ? 'active' : ''}" data-qfilter="quarantined">${ICONS.lock}<span>已隔離</span></button>
            <button class="pill ${state.adminQueueFilter === 'pending_review' ? 'active' : ''}" data-qfilter="pending_review">${ICONS.clock}<span>待審核</span></button>
            <button class="pill ${state.adminQueueFilter === 'approved' ? 'active' : ''}" data-qfilter="approved">${ICONS.check}<span>已通過</span></button>
          </div>
        </div>
        ${
          state.adminQueue.length === 0
            ? `<div class="empty-state"><div class="empty-icon">${ICONS.check}</div><div class="empty-title">佇列已清空</div><div class="empty-sub">目前沒有待審核項目</div></div>`
            : `<div class="queue-list" style="margin-top:0">${state.adminQueue
                .map((f) => {
                  const flags = (() => { try { return JSON.parse(f.risk_flags || '[]'); } catch { return []; } })();
                  return `
                    <div class="queue-item">
                      <div style="flex:1;min-width:220px">
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
                          <span class="file-name">${esc(f.filename)}</span>
                          <span class="badge badge-dark">${STATUS_LABELS[f.moderation_status] || f.moderation_status}</span>
                          <span class="badge badge-outline">風險 ${Number(f.risk_score || 0)}</span>
                          ${flags.map((fl) => `<span class="badge">${CAT_LABELS[fl] || fl}</span>`).join('')}
                        </div>
                        <div class="file-sub">${esc(f.share_code)} · ${fmtBytes(f.size_bytes)} · 上傳者 ${esc(f.owner_name || '—')} · SHA256 ${esc((f.sha256 || '').slice(0, 14))}…</div>
                        ${f.moderation_reason ? `<div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px">${esc(f.moderation_reason)}</div>` : ''}
                      </div>
                      <div class="row-actions">
                        <button class="btn btn-sm" data-review="approve" data-fid="${esc(f.id)}">${ICONS.check}<span>核准</span></button>
                        <button class="btn btn-sm" data-review="quarantine" data-fid="${esc(f.id)}">${ICONS.lock}<span>隔離</span></button>
                        <button class="btn btn-sm" data-review="reject" data-fid="${esc(f.id)}">${ICONS.trash}<span>下架</span></button>
                        <button class="btn btn-sm btn-primary" data-review="reject_and_block_hash" data-fid="${esc(f.id)}">${ICONS.ban}<span>封鎖雜湊</span></button>
                      </div>
                    </div>`;
                })
                .join('')}</div>`
        }`;
    } else if (state.adminTab === 'reports') {
      body = `
        <div class="table-wrap"><table class="data-table"><thead><tr><th>單號</th><th>類別</th><th>優先級</th><th>提取碼 / 檔名</th><th>說明</th><th>狀態</th><th>處置</th></tr></thead><tbody>
          ${
            state.adminReports.length === 0
              ? `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:28px">尚無舉報紀錄</td></tr>`
              : state.adminReports
                  .map(
                    (r) => `<tr><td class="file-sub">${esc(r.ticket_no)}</td><td><span class="badge ${r.category === 'csam' ? 'badge-dark' : ''}">${CAT_LABELS[r.category] || r.category}</span></td><td>${r.priority === 'critical' ? '緊急' : r.priority === 'high' ? '高' : '一般'}</td><td><span class="file-sub">${esc(r.share_code)}</span> ${esc(r.filename || '')}</td><td style="max-width:200px;overflow:hidden;text-overflow:ellipsis">${esc(r.description || '—')}</td><td><span class="badge">${r.status === 'open' ? '待處理' : r.status === 'reviewing' ? '審核中' : r.status === 'resolved' ? '已處置' : '已駁回'}</span></td><td><div class="row-actions" style="justify-content:flex-start"><button class="btn btn-sm" data-rpt-act="resolved" data-rid="${esc(r.id)}">${ICONS.check}<span>處置</span></button><button class="btn btn-sm btn-ghost" data-rpt-act="dismissed" data-rid="${esc(r.id)}">${ICONS.close}<span>駁回</span></button></div></td></tr>`
                  )
                  .join('')
          }
        </tbody></table></div>`;
    } else if (state.adminTab === 'csam') {
      const { incidents = [], blocklist = [] } = state.adminCsam;
      body = `
        <div class="pipeline-grid">
          <div class="pipe-step"><span class="pipe-num">1</span><div><div class="pipe-title">SHA-256 與特徵比對</div><div class="pipe-sub">黑名單硬攔截 + 檔案頭與壓縮檔內部檢查</div></div></div>
          <div class="pipe-step"><span class="pipe-num">2</span><div><div class="pipe-title">風險評分與自動隔離</div><div class="pipe-sub">反混淆文字篩檢 + 舉報即時鎖定存取</div></div></div>
          <div class="pipe-step"><span class="pipe-num">3</span><div><div class="pipe-title">留證與合規通報</div><div class="pipe-sub">Webhook：/api/webhooks/csam</div></div></div>
        </div>
        <div class="card" style="margin-bottom:16px">
          <div class="chart-head"><div class="chart-title">${ICONS.alert}<span>CSAM 事件與通報 (${incidents.length})</span></div></div>
          <div class="table-wrap" style="border:none;border-radius:0"><table class="data-table"><thead><tr><th>事件編號</th><th>觸發來源</th><th>檔案 / 雜湊</th><th>處置</th><th>合規狀態</th><th>操作</th></tr></thead><tbody>
            ${
              incidents.length === 0
                ? `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:20px">目前無 CSAM 事件</td></tr>`
                : incidents.map((c) => `<tr><td class="file-sub">${esc(c.incident_no)}</td><td>${esc(c.trigger_source)}</td><td><div>${esc(c.filename || '—')}</div><div class="file-sub">${esc((c.sha256 || '').slice(0, 16))}…</div></td><td><span class="badge">${esc(c.action_taken)}</span></td><td><span class="badge ${c.compliance_status === 'pending_report' ? 'badge-dark' : ''}">${c.compliance_status === 'pending_report' ? '待通報' : c.compliance_status === 'reported_ncmec' ? '已通報' : '已歸檔'}</span></td><td><div class="row-actions" style="justify-content:flex-start"><button class="btn btn-sm" data-csam-st="reported_ncmec" data-cid="${esc(c.id)}">${ICONS.check}<span>已通報</span></button><button class="btn btn-sm btn-ghost" data-csam-st="archived" data-cid="${esc(c.id)}">${ICONS.archive}<span>歸檔</span></button></div></td></tr>`).join('')
            }
          </tbody></table></div>
        </div>
        <div class="card">
          <div class="chart-head"><div class="chart-title">${ICONS.ban}<span>雜湊黑名單 (${blocklist.length})</span></div></div>
          <form class="inline-form" id="hash-add-form">
            <div class="field" style="margin:0;grid-column:span 2"><label>SHA-256 (64 位)</label><input class="input" name="sha256" required minlength="64" maxlength="64" placeholder="輸入 64 位小寫十六進位雜湊值" /></div>
            <div class="field" style="margin:0"><label>類別</label><select class="select" name="category"><option value="csam">CSAM</option><option value="political">政治敏感</option><option value="malware">惡意檔案</option><option value="illegal">違規內容</option></select></div>
            <div class="field" style="margin:0"><label>備註</label><input class="input" name="note" placeholder="選填" /></div>
            <button class="btn btn-primary" type="submit">${ICONS.plus}<span>加入封鎖</span></button>
          </form>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>SHA-256</th><th>類別</th><th>來源</th><th>備註</th><th>操作</th></tr></thead><tbody>
            ${blocklist.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:18px">尚無黑名單雜湊</td></tr>` : blocklist.map((h) => `<tr><td class="file-sub">${esc(h.sha256.slice(0, 24))}…</td><td><span class="badge">${CAT_LABELS[h.category] || h.category}</span></td><td>${esc(h.source)}</td><td>${esc(h.note || '—')}</td><td><button class="btn btn-sm btn-icon" data-del-hash="${esc(h.sha256)}">${ICONS.trash}</button></td></tr>`).join('')}
          </tbody></table></div>
        </div>`;
    } else if (state.adminTab === 'rules') {
      body = `
        <div class="card" style="margin-bottom:16px">
          <div class="chart-head"><div class="chart-title">${ICONS.sliders}<span>自動審核門檻策略</span></div></div>
          <form class="inline-form" id="settings-form">
            <div class="field" style="margin:0"><label>自動隔離分數</label><input class="input" type="number" min="10" max="100" name="auto_quarantine_score" value="${cfg.auto_quarantine_score ?? 80}" /></div>
            <div class="field" style="margin:0"><label>自動提審分數</label><input class="input" type="number" min="10" max="100" name="auto_review_score" value="${cfg.auto_review_score ?? 40}" /></div>
            <div class="field" style="margin:0"><label>舉報暫停次數</label><input class="input" type="number" min="1" max="20" name="report_auto_hold_threshold" value="${cfg.report_auto_hold_threshold ?? 2}" /></div>
            <div class="field" style="margin:0"><label>高風險上傳者加分</label><input class="input" type="number" min="0" max="100" name="repeat_offender_boost" value="${cfg.repeat_offender_boost ?? 30}" /></div>
            <div class="field" style="margin:0"><label>可執行檔提審</label><select class="select" name="auto_hold_executables"><option value="1" ${(cfg.auto_hold_executables ?? 1) ? 'selected' : ''}>啟用</option><option value="0" ${!(cfg.auto_hold_executables ?? 1) ? 'selected' : ''}>停用</option></select></div>
            <button class="btn btn-primary" type="submit">${ICONS.check}<span>儲存策略</span></button>
          </form>
        </div>

        <div class="card" style="margin-bottom:16px">
          <div class="chart-head"><div class="chart-title">${ICONS.plus}<span>新增敏感審核規則（支援反混淆比對）</span></div></div>
          <form class="inline-form" id="rule-add-form">
            <div class="field" style="margin:0"><label>規則名稱</label><input class="input" name="name" required placeholder="例如：涉政關鍵詞組" /></div>
            <div class="field" style="margin:0"><label>分類</label><select class="select" name="category"><option value="political">政治敏感</option><option value="csam">CSAM</option><option value="illegal">違規內容</option></select></div>
            <div class="field" style="margin:0"><label>比對詞（逗號分隔）</label><input class="input" name="pattern" required placeholder="詞彙1,詞彙2" /></div>
            <div class="field" style="margin:0"><label>嚴重級別</label><select class="select" name="severity"><option value="high">高 (+60)</option><option value="critical">緊急 (+90)</option><option value="medium">中 (+30)</option></select></div>
            <div class="field" style="margin:0"><label>觸發動作</label><select class="select" name="auto_action"><option value="pending_review">送交人工審核</option><option value="quarantine">自動隔離</option></select></div>
            <button class="btn btn-primary" type="submit">${ICONS.plus}<span>新增規則</span></button>
          </form>
        </div>

        <div class="table-wrap"><table class="data-table"><thead><tr><th>名稱</th><th>分類</th><th>比對內容</th><th>自動處置</th><th>狀態</th><th>操作</th></tr></thead><tbody>
          ${state.adminRules.map((r) => `<tr><td style="font-weight:500">${esc(r.name)}</td><td><span class="badge">${CAT_LABELS[r.category] || r.category}</span></td><td class="file-sub" style="max-width:220px;overflow:hidden;text-overflow:ellipsis">${esc(r.pattern)}</td><td>${r.auto_action === 'quarantine' ? '自動隔離' : '待審核'}</td><td><span class="badge ${r.enabled ? 'badge-dark' : ''}">${r.enabled ? '啟用' : '停用'}</span></td><td><div class="row-actions" style="justify-content:flex-start"><button class="btn btn-sm" data-toggle-rule="${esc(r.id)}" data-enabled="${r.enabled ? 0 : 1}">${ICONS.sliders}<span>${r.enabled ? '停用' : '啟用'}</span></button><button class="btn btn-sm btn-icon" data-del-rule="${esc(r.id)}">${ICONS.trash}</button></div></td></tr>`).join('')}
        </tbody></table></div>`;
    } else if (state.adminTab === 'logs') {
      body = `<div class="table-wrap"><table class="data-table"><thead><tr><th>時間</th><th>執行者</th><th>動作</th><th>對象</th><th>詳情</th></tr></thead><tbody>${state.adminLogs.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px">尚無日誌紀錄</td></tr>` : state.adminLogs.map((l) => `<tr><td class="file-sub">${fmtDateTime(l.created_at)}</td><td class="file-sub">${esc(l.actor)}</td><td><span class="badge">${esc(l.action)}</span></td><td class="file-sub">${esc(l.target_type)}:${esc(l.target_id.slice(0, 12))}</td><td>${esc(l.detail || '—')}</td></tr>`).join('')}</tbody></table></div>`;
    }

    return `
      <div class="page-head">
        <h1 class="page-title">管理</h1>
        <div class="page-actions">
          <span class="badge badge-dark">${ov.storageBackend === 'r2' ? 'R2' : 'KV'} · ${state.adminAuthMethod === 'cloudflare_access' ? 'CF Access' : state.adminAuthMethod === 'user_admin' ? '站內管理員' : '密鑰授權'}</span>
          <button class="btn" id="btn-admin-rescan">${ICONS.scan}<span>全庫重掃</span></button>
          <button class="btn" id="btn-refresh-admin">${ICONS.refresh}<span>更新</span></button>
          ${state.adminAuthMethod !== 'cloudflare_access' && state.adminAuthMethod !== 'user_admin' ? `<button class="btn btn-ghost" id="btn-admin-lock">${ICONS.lock}<span>鎖定</span></button>` : ''}
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-top"><span>待審核檔案</span>${ICONS.clock}</div><div class="kpi-val">${ov.pendingReview}</div><div class="kpi-sub">自動提審 / 舉報暫停</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>已隔離檔案</span>${ICONS.lock}</div><div class="kpi-val">${ov.quarantined}</div><div class="kpi-sub">禁止公開存取</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>待處理舉報</span>${ICONS.flag}</div><div class="kpi-val">${ov.openReports}</div><div class="kpi-sub">含緊急與涉政舉報</div></div>
        <div class="kpi-card"><div class="kpi-top"><span>CSAM 待通報</span>${ICONS.shield}</div><div class="kpi-val">${ov.pendingCsam}</div><div class="kpi-sub">黑名單 ${ov.blockedHashes} 筆</div></div>
      </div>
      <div class="toolbar"><div class="pill-bar">
        <button class="pill ${state.adminTab === 'queue' ? 'active' : ''}" data-atab="queue">${ICONS.shield}<span>審核佇列</span></button>
        <button class="pill ${state.adminTab === 'reports' ? 'active' : ''}" data-atab="reports">${ICONS.flag}<span>舉報中心</span></button>
        <button class="pill ${state.adminTab === 'csam' ? 'active' : ''}" data-atab="csam">${ICONS.alert}<span>CSAM 防護</span></button>
        <button class="pill ${state.adminTab === 'rules' ? 'active' : ''}" data-atab="rules">${ICONS.sliders}<span>策略與規則</span></button>
        <button class="pill ${state.adminTab === 'logs' ? 'active' : ''}" data-atab="logs">${ICONS.list}<span>操作日誌</span></button>
      </div></div>
      ${body}`;
  }

  // ---------------------------------------------------------------------------
  // MODALS: STANDARD USER AUTH / REPORT / CHECKOUT
  // ---------------------------------------------------------------------------
  function openAuthModal(mode = 'login') {
    const isReg = mode === 'register';
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <div class="modal-title">${isReg ? ICONS.userPlus : ICONS.login}<span>${isReg ? '註冊帳號' : '登入帳號'}</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close">${ICONS.close}</button>
        </div>
        <form id="auth-form">
          <div class="field"><label>帳號名稱</label><input class="input" name="username" required minlength="2" placeholder="輸入使用者名稱" /></div>
          ${isReg ? `<div class="field"><label>電子郵件</label><input class="input" type="email" name="email" placeholder="name@example.com" /></div>` : ''}
          <div class="field"><label>密碼</label><input class="input" type="password" name="password" required minlength="8" maxlength="200" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="${isReg ? '至少 8 個字元' : '輸入密碼'}" /></div>
          <button class="btn btn-primary btn-block" type="submit" style="margin-top:6px">${isReg ? ICONS.userPlus : ICONS.login}<span>${isReg ? '建立帳號' : '立即登入'}</span></button>
        </form>
        <div class="auth-sep">或</div>
        <button class="btn btn-block" type="button" id="btn-google">${ICONS.google}<span>使用 Google 登入</span></button>
        <div style="margin-top:14px;text-align:center">
          <button class="btn btn-ghost btn-sm" id="auth-switch">${isReg ? ICONS.login : ICONS.userPlus}<span>${isReg ? '已有帳號？前往登入' : '沒有帳號？立即註冊'}</span></button>
        </div>
      </div>`;
    modalRoot.classList.remove('hidden');

    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('btn-google').onclick = () => { location.href = '/api/auth/google/start'; };
    document.getElementById('auth-switch').onclick = () => openAuthModal(isReg ? 'login' : 'register');
    document.getElementById('auth-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await api(isReg ? '/api/auth/register' : '/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username: fd.get('username'), email: fd.get('email') || '', password: fd.get('password') }),
        });
        setAuth(res.user, res.token);
        if (res.user?.role === 'admin') await checkAdminStatus();
        closeModal();
        toast(isReg ? '註冊並登入成功' : '登入成功');
        await Promise.all([loadFiles(), loadBilling()]);
        render();
      } catch (err) { toast(err.message); }
    };
  }

  function openReportModal(prefillCode = '') {
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-head"><div class="modal-title">${ICONS.flag}<span>舉報違規檔案</span></div><button class="btn btn-ghost btn-icon" id="modal-close">${ICONS.close}</button></div>
        <form id="report-form">
          <div class="field"><label>檔案提取碼或連結</label><input class="input" name="share_code" required value="${esc(prefillCode)}" placeholder="例如 W7K9M2" /></div>
          <div class="field"><label>違規類別</label><select class="select" name="category"><option value="csam">CSAM / 兒童性剝削內容（即時隔離）</option><option value="political">政治敏感 / 違規內容（送交審核）</option><option value="copyright">版權侵權</option><option value="malware">惡意軟體 / 釣魚</option><option value="other">其他違規</option></select></div>
          <div class="field"><label>補充說明</label><textarea class="textarea" name="description" placeholder="簡述違規原因（選填）"></textarea></div>
          <div class="field"><label>聯絡信箱（選填）</label><input class="input" type="email" name="reporter_contact" placeholder="接收處置進度通知" /></div>
          <button class="btn btn-primary btn-block" type="submit">${ICONS.flag}<span>提交舉報</span></button>
        </form>
      </div>`;
    modalRoot.classList.remove('hidden');
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('report-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await api('/api/reports', { method: 'POST', body: JSON.stringify({ share_code: fd.get('share_code'), category: fd.get('category'), description: fd.get('description'), reporter_contact: fd.get('reporter_contact') }) });
        closeModal();
        const extra = res.action_taken === 'auto_quarantined' ? '，檔案已即時隔離' : res.action_taken === 'pending_review' ? '，已送交審核' : '';
        toast(`已受理 ${res.ticket_no}${extra}`);
        if (state.shareCodeInput) lookupShareCode(state.shareCodeInput);
      } catch (err) { toast(err.message); }
    };
  }

  function renderRelatedFile(order) {
    if (!order.file_id) return `<div class="checkout-row"><span>相關檔案</span><span>無</span></div>`;
    if (!order.file_name) {
      return `<div class="checkout-row"><span>相關檔案</span><span>找不到對應檔案</span></div><div class="checkout-row"><span>檔案編號</span><span class="file-sub">${esc(order.file_id)}</span></div>`;
    }
    const deleted = order.file_deleted_at ? '（已刪除）' : '';
    return `
      <div class="checkout-row"><span>相關檔案</span><span>${esc(order.file_name)}${deleted}</span></div>
      <div class="checkout-row"><span>提取碼</span><span class="file-sub">${esc(order.file_share_code || '—')}</span></div>
      <div class="checkout-row"><span>檔案週期</span><span>${esc(tierLabel(order.file_tier))}</span></div>
      <div class="checkout-row"><span>檔案大小</span><span>${fmtBytes(order.file_size_bytes)}</span></div>`;
  }

  function renderOrderDetail(order, note) {
    if (!order) return;
    const pending = order.status !== 'paid';
    const defaultNote = order.item_type === 'prepaid'
      ? '官方收款尚未開通。此預充值訂單維持待支付，不會入帳餘額。'
      : '官方收款尚未開通。訂單維持待支付，不會入帳預充值餘額、不會發放上傳組合，也不會延長檔案。';
    modalRoot.innerHTML = `
      <div class="modal-card order-detail-card">
        <div class="modal-head"><div class="modal-title">${ICONS.receipt}<span>訂單詳情</span></div><button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button></div>
        <div class="checkout-summary">
          <div class="checkout-row"><span>訂單編號</span><span class="file-sub">${esc(order.order_no)}</span></div>
          <div class="checkout-row"><span>類型</span><span>${esc(orderTypeLabel(order.item_type))}</span></div>
          <div class="checkout-row"><span>項目</span><span>${esc(order.item_name)}</span></div>
          <div class="checkout-row"><span>項目代碼</span><span class="file-sub">${esc(order.item_code || '—')}</span></div>
          <div class="checkout-row checkout-total"><span>金額</span><span>¥${Number(order.amount_cny).toFixed(2)} CNY</span></div>
          <div class="checkout-row"><span>支付方式</span><span>${esc(paymentMethodLabel(order.payment_method))}</span></div>
          <div class="checkout-row"><span>狀態</span><span class="badge ${order.status === 'paid' ? 'badge-dark' : ''}">${esc(orderStatusLabel(order.status))}</span></div>
          ${renderRelatedFile(order)}
          <div class="checkout-row"><span>建立時間</span><span>${esc(fmtOrderTime(order.created_at))}</span></div>
          <div class="checkout-row"><span>支付時間</span><span>${esc(fmtOrderTime(order.paid_at))}</span></div>
        </div>
        ${pending ? `<div class="card card-subtle">
          <div style="font-weight:600;font-size:14px;margin-bottom:6px">官方收款尚未開通</div>
          <div style="font-size:13px;color:var(--ink-soft);line-height:1.55">${esc(note || defaultNote)}</div>
        </div>` : `<div class="file-sub">${order.item_type === 'prepaid' ? '此筆預充值已標記為已支付，金額只供查閱，不會變成可用餘額。' : '此訂單狀態為已支付。'}</div>`}
        <button class="btn btn-block" id="btn-order-close" type="button" style="margin-top:14px">關閉</button>
        <div class="pay-note">開通支付可聯繫 <a href="mailto:bill@wusper.com">bill@wusper.com</a></div>
      </div>`;
    modalRoot.classList.remove('hidden');
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('btn-order-close').onclick = closeModal;
  }

  function findCachedOrder(orderNo) {
    const b = state.billing;
    if (!b) return null;
    return (b.orders || []).find((o) => o.order_no === orderNo) || (b.prepaid?.recent || []).find((o) => o.order_no === orderNo) || null;
  }

  async function openOrderByNo(orderNo) {
    const cached = findCachedOrder(orderNo);
    try {
      const res = await api(`/api/orders/${encodeURIComponent(orderNo)}`);
      renderOrderDetail(res.order);
    } catch (err) {
      if (cached) renderOrderDetail(cached);
      else toast(err.message);
    }
  }

  async function showCreatedOrder(res, note) {
    try { await loadBilling(); } catch {}
    if (state.view === 'billing') render();
    renderOrderDetail(res.order, note || res.payment?.note || res.quote?.note);
  }

  async function openCheckout(itemType, itemCode, amountCny) {
    try {
      const res = await api('/api/orders', { method: 'POST', body: JSON.stringify({ itemType, itemCode, amountCny }) });
      await showCreatedOrder(res);
    } catch (err) { toast(err.message); }
  }

  async function openRetain(fileId) {
    try {
      const res = await api(`/api/files/${fileId}/retain`, { method: 'POST' });
      await showCreatedOrder(res, res.quote?.note || res.payment?.note);
      if (res.alreadyPending) toast('此檔案已有一筆待支付的保留訂單');
    } catch (err) { toast(err.message); }
  }

  function closeModal() { modalRoot.classList.add('hidden'); modalRoot.innerHTML = ''; }
  modalRoot.addEventListener('click', (e) => { if (e.target === modalRoot) closeModal(); });

  async function handleFileUpload(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    for (const file of files) {
      const item = { name: file.name, size: file.size, progress: 20, statusText: '上傳與自動審核中…', shareCode: '' };
      state.queue.unshift(item);
      render();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('tier', state.uploadTier);
      try {
        item.progress = 65;
        render();
        const res = await api('/api/files/upload', { method: 'POST', body: fd });
        item.progress = 100;
        const st = res.file.moderation_status;
        if (st === 'quarantined') item.statusText = '已觸發安全隔離，暫停公開存取';
        else if (st === 'pending_review') item.statusText = '已上傳，正等待內容審核';
        else { item.statusText = '上傳完成'; item.shareCode = res.file.share_code; }
        toast(st === 'approved' ? `已上傳 ${file.name}` : item.statusText);
        await Promise.all([loadFiles(), loadBilling()]);
      } catch (err) {
        item.progress = 0;
        item.statusText = err.message;
        toast(err.message);
      }
      render();
    }
  }

  async function lookupShareCode(raw) {
    let code = String(raw || '').trim();
    const match = code.match(/\/d\/([A-Za-z0-9]+)/);
    if (match) code = match[1];
    code = code.toUpperCase();
    state.shareCodeInput = code;
    state.shareError = '';
    state.shareFile = null;
    if (!code) { render(); return; }
    try {
      const res = await api(`/api/share/${code}`);
      state.shareFile = res.file;
    } catch (err) { state.shareError = err.message; }
    render();
  }

  function copyShareLink(code) {
    const link = `${location.origin}/d/${code}`;
    navigator.clipboard?.writeText(link).then(() => toast('已複製提取連結'), () => toast(`提取碼：${code}`));
  }

  function render() {
    updateNavActive();
    if (state.view === 'files') mainEl.innerHTML = renderFilesView();
    else if (state.view === 'upload') mainEl.innerHTML = renderUploadView();
    else if (state.view === 'download') mainEl.innerHTML = renderDownloadView();
    else if (state.view === 'billing') mainEl.innerHTML = renderBillingView();
    else if (state.view === 'admin') mainEl.innerHTML = renderAdminView();
    bindViewEvents();
  }

  function bindViewEvents() {
    mainEl.querySelectorAll('[data-auth-open]').forEach((btn) => (btn.onclick = () => openAuthModal(btn.dataset.authOpen)));
    mainEl.querySelectorAll('[data-copy]').forEach((btn) => (btn.onclick = () => copyShareLink(btn.dataset.copy)));

    const gotoDlGuest = document.getElementById('goto-dl-guest');
    if (gotoDlGuest) gotoDlGuest.onclick = () => navigate('download');
    const btnRefreshFiles = document.getElementById('btn-refresh-files');
    if (btnRefreshFiles) btnRefreshFiles.onclick = async () => { await loadFiles(); render(); toast('已更新'); };
    const btnGotoUpload = document.getElementById('btn-goto-upload');
    if (btnGotoUpload) btnGotoUpload.onclick = () => navigate('upload');
    const btnEmptyUpload = document.getElementById('btn-empty-upload');
    if (btnEmptyUpload) btnEmptyUpload.onclick = () => navigate('upload');
    mainEl.querySelectorAll('[data-filter]').forEach((btn) => (btn.onclick = () => { state.fileFilter = btn.dataset.filter; render(); }));
    const searchInput = document.getElementById('file-search');
    if (searchInput) {
      searchInput.oninput = (e) => { state.search = e.target.value; render(); const el = document.getElementById('file-search'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
    }
    mainEl.querySelectorAll('[data-del]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/files/${btn.dataset.del}`, { method: 'DELETE' }); toast('已刪除檔案'); await Promise.all([loadFiles(), loadBilling()]); render(); } catch (err) { toast(err.message); } };
    });
    mainEl.querySelectorAll('[data-retain]').forEach((btn) => {
      btn.onclick = () => openRetain(btn.dataset.retain);
    });

    const btnUpBill = document.getElementById('btn-upload-billing');
    if (btnUpBill) btnUpBill.onclick = () => navigate('billing');
    mainEl.querySelectorAll('[data-tier]').forEach((btn) => (btn.onclick = () => { state.uploadTier = btn.dataset.tier; render(); }));
    const dropzone = document.getElementById('dropzone'), fileInput = document.getElementById('file-input');
    if (dropzone && fileInput) {
      dropzone.onclick = () => fileInput.click();
      fileInput.onchange = (e) => handleFileUpload(e.target.files);
      dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('dragover'); };
      dropzone.ondragleave = () => dropzone.classList.remove('dragover');
      dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); handleFileUpload(e.dataTransfer.files); };
    }

    const btnRptAny = document.getElementById('btn-open-report-any');
    if (btnRptAny) btnRptAny.onclick = () => openReportModal(state.shareCodeInput);
    const btnRptFile = document.getElementById('btn-report-file');
    if (btnRptFile && state.shareFile) btnRptFile.onclick = () => openReportModal(state.shareFile.share_code);
    const codeForm = document.getElementById('code-form');
    if (codeForm) codeForm.onsubmit = (e) => { e.preventDefault(); lookupShareCode(document.getElementById('share-code-input').value); };
    const btnDoDownload = document.getElementById('btn-do-download');
    if (btnDoDownload && state.shareFile) {
      btnDoDownload.onclick = () => {
        const f = state.shareFile;
        state.recentDownloads = [{ share_code: f.share_code, filename: f.filename, size_bytes: f.size_bytes }, ...state.recentDownloads.filter((r) => r.share_code !== f.share_code)].slice(0, 8);
        localStorage.setItem('wd_recent_dl', JSON.stringify(state.recentDownloads));
        location.href = `/api/download/${encodeURIComponent(f.share_code)}`;
        setTimeout(() => lookupShareCode(f.share_code), 1200);
      };
    }
    const btnClearRecent = document.getElementById('btn-clear-recent');
    if (btnClearRecent) btnClearRecent.onclick = () => { state.recentDownloads = []; localStorage.removeItem('wd_recent_dl'); render(); };
    mainEl.querySelectorAll('[data-open-code]').forEach((btn) => (btn.onclick = () => lookupShareCode(btn.dataset.openCode)));

    const btnRefreshBilling = document.getElementById('btn-refresh-billing');
    if (btnRefreshBilling) btnRefreshBilling.onclick = async () => { await loadBilling(); render(); toast('已更新'); };
    const btnSettle = document.getElementById('btn-settle-overage');
    if (btnSettle && state.billing) {
      btnSettle.onclick = () => { const amt = state.billing.totals.pendingOverageTotalCny; if (amt <= 0) return toast('目前無待結算超額費用'); openCheckout('overage', 'overage', amt); };
    }
    mainEl.querySelectorAll('[data-btab]').forEach((btn) => (btn.onclick = () => { state.billingTab = btn.dataset.btab; render(); }));
    mainEl.querySelectorAll('[data-trend]').forEach((btn) => (btn.onclick = () => { state.trendMetric = btn.dataset.trend; render(); }));
    mainEl.querySelectorAll('[data-buy]').forEach((btn) => (btn.onclick = () => openCheckout('package', btn.dataset.buy)));
    const prepaidForm = document.getElementById('prepaid-form');
    if (prepaidForm) {
      prepaidForm.onsubmit = async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('prepaid-error');
        const showErr = (msg) => {
          if (errEl) { errEl.hidden = false; errEl.textContent = msg; }
        };
        const amountInput = document.getElementById('prepaid-amount');
        const parsed = parsePrepaidInput(new FormData(e.target).get('amount'), prepaidForm.dataset.min, prepaidForm.dataset.max);
        if (parsed.error) {
          if (amountInput) amountInput.setAttribute('aria-invalid', 'true');
          return showErr(parsed.error);
        }
        if (amountInput) amountInput.removeAttribute('aria-invalid');
        if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
        try {
          const res = await api('/api/orders', { method: 'POST', body: JSON.stringify({ itemType: 'prepaid', amountCny: parsed.amount }) });
          await showCreatedOrder(res);
          toast('已建立預充值訂單，狀態為待支付');
        } catch (err) { showErr(err.message); }
      };
    }
    mainEl.querySelectorAll('[data-order-no]').forEach((el) => {
      el.onclick = () => openOrderByNo(el.dataset.orderNo);
    });

    // Admin Key Gate
    const adminKeyForm = document.getElementById('admin-key-form');
    if (adminKeyForm) {
      adminKeyForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          const res = await api('/api/admin/auth/verify', { method: 'POST', body: JSON.stringify({ accessKey: fd.get('accessKey') }) });
          setAdminSession(res.adminToken, true, 'access_key');
          toast('管理員授權通過');
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
      };
    }

    // Admin Controls
    const btnAdminLock = document.getElementById('btn-admin-lock');
    if (btnAdminLock) btnAdminLock.onclick = () => { setAdminSession('', false, ''); toast('已鎖定管理面板'); render(); };
    const btnAdminRescan = document.getElementById('btn-admin-rescan');
    if (btnAdminRescan) {
      btnAdminRescan.onclick = async () => {
        try {
          const res = await api('/api/admin/rescan', { method: 'POST' });
          toast(`重掃完成：檢查 ${res.scanned} 檔，攔截 ${res.flagged} 檔`);
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
      };
    }
    const btnRefreshAdmin = document.getElementById('btn-refresh-admin');
    if (btnRefreshAdmin) btnRefreshAdmin.onclick = async () => { await loadAdminData(); render(); toast('已更新'); };
    mainEl.querySelectorAll('[data-atab]').forEach((btn) => (btn.onclick = () => { state.adminTab = btn.dataset.atab; render(); }));
    mainEl.querySelectorAll('[data-qfilter]').forEach((btn) => { btn.onclick = async () => { state.adminQueueFilter = btn.dataset.qfilter; await loadAdminData(); render(); }; });
    mainEl.querySelectorAll('[data-review]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/files/${btn.dataset.fid}/review`, { method: 'POST', body: JSON.stringify({ action: btn.dataset.review }) }); toast('審核已執行'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
    mainEl.querySelectorAll('[data-rpt-act]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/reports/${btn.dataset.rid}/resolve`, { method: 'POST', body: JSON.stringify({ status: btn.dataset.rptAct }) }); toast('舉報狀態已更新'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
    mainEl.querySelectorAll('[data-csam-st]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/csam/incidents/${btn.dataset.cid}`, { method: 'POST', body: JSON.stringify({ compliance_status: btn.dataset.csamSt }) }); toast('事件狀態已更新'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
    const hashForm = document.getElementById('hash-add-form');
    if (hashForm) {
      hashForm.onsubmit = async (e) => { e.preventDefault(); const fd = new FormData(e.target); try { await api('/api/admin/csam/blocklist', { method: 'POST', body: JSON.stringify({ sha256: fd.get('sha256'), category: fd.get('category'), note: fd.get('note') }) }); toast('已加入雜湊黑名單'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    }
    mainEl.querySelectorAll('[data-del-hash]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/csam/blocklist/${btn.dataset.delHash}`, { method: 'DELETE' }); toast('已移除黑名單雜湊'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
    const settingsForm = document.getElementById('settings-form');
    if (settingsForm) {
      settingsForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await api('/api/admin/settings', {
            method: 'POST',
            body: JSON.stringify({
              auto_quarantine_score: Number(fd.get('auto_quarantine_score')),
              auto_review_score: Number(fd.get('auto_review_score')),
              report_auto_hold_threshold: Number(fd.get('report_auto_hold_threshold')),
              repeat_offender_boost: Number(fd.get('repeat_offender_boost')),
              auto_hold_executables: Number(fd.get('auto_hold_executables')),
            }),
          });
          toast('自動審核策略已儲存');
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
      };
    }
    const ruleForm = document.getElementById('rule-add-form');
    if (ruleForm) {
      ruleForm.onsubmit = async (e) => { e.preventDefault(); const fd = new FormData(e.target); try { await api('/api/admin/rules', { method: 'POST', body: JSON.stringify({ name: fd.get('name'), category: fd.get('category'), pattern: fd.get('pattern'), severity: fd.get('severity'), auto_action: fd.get('auto_action') }) }); toast('已新增規則'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    }
    mainEl.querySelectorAll('[data-toggle-rule]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/rules/${btn.dataset.toggleRule}`, { method: 'PATCH', body: JSON.stringify({ enabled: Number(btn.dataset.enabled) }) }); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
    mainEl.querySelectorAll('[data-del-rule]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/rules/${btn.dataset.delRule}`, { method: 'DELETE' }); toast('已刪除規則'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
  }

  document.querySelectorAll('[data-view]').forEach((btn) => (btn.onclick = () => navigate(btn.dataset.view)));
  document.getElementById('brand-home').onclick = () => navigate('files');
  document.getElementById('mobile-brand').onclick = () => navigate('files');
  window.addEventListener('popstate', initRoute);

  async function initRoute() {
    const params = new URLSearchParams(location.search);
    const authError = params.get('auth_error');
    if (authError) history.replaceState({}, '', location.pathname);
    if (state.token) {
      try {
        const me = await api('/api/auth/me');
        state.user = me.user;
        localStorage.setItem('wd_user', JSON.stringify(me.user));
      } catch {
        setAuth(null, '');
      }
    }
    await checkAdminStatus();
    if (authError) setTimeout(() => toast(authError), 30);
    const path = location.pathname;
    const dlMatch = path.match(/^\/d\/([A-Za-z0-9]+)/);
    if (dlMatch) {
      state.view = 'download';
      render();
      await lookupShareCode(dlMatch[1]);
      return;
    }
    if (path === '/upload') state.view = 'upload';
    else if (path === '/download') state.view = 'download';
    else if (path === '/billing') state.view = 'billing';
    else if (path === '/admin') state.view = 'admin';
    else state.view = 'files';

    const tasks = [];
    if (state.user) tasks.push(loadFiles(), loadBilling());
    if (state.adminAuthed) tasks.push(loadAdminData());
    if (tasks.length) Promise.all(tasks).then(render).catch(() => render());
    render();
  }

  initRoute();
})();
