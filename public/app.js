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
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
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

  const SCAN_TYPE_LABELS = {
    pe_executable: 'PE 可執行檔',
    elf_executable: 'ELF 可執行檔',
    macho_executable: 'Mach-O 可執行檔',
    script: '腳本檔',
    zip: 'ZIP 壓縮檔',
    rar: 'RAR 壓縮檔',
    '7z': '7z 壓縮檔',
    gzip: 'GZip 壓縮檔',
    html: 'HTML 文件',
    pdf: 'PDF 文件',
    unknown: '一般檔案',
  };

  const SCAN_LAYER_LABELS = {
    sha256_hash: '雜湊',
    magic_bytes: '檔案頭',
    obfuscation_text_rules: '文字規則',
    uploader_trust: '上傳者信譽',
    gemini_decision_2_text: 'Gemini 文本',
    gemini_decision_2: 'Gemini 媒體',
    microsoft_photodna: 'PhotoDNA',
    sightengine: 'Sightengine',
    openai_omni_moderation: 'OpenAI 審核',
    strict_media_pre_review: '媒體先審',
  };

  function formatScanSummary(raw) {
    const s = String(raw || '').trim();
    if (!s || s === 'null') return '';
    return s.split(/\s*\|\s*/).filter(Boolean).map((seg) => {
      const t = seg.trim();
      if (t.startsWith('{') && t.endsWith('}')) {
        try {
          const p = JSON.parse(t);
          if (p && typeof p === 'object' && ('detectedType' in p || 'layers' in p || 'score' in p)) {
            const typeKey = String(p.detectedType || 'unknown').toLowerCase();
            const typeLabel = SCAN_TYPE_LABELS[typeKey] || typeKey;
            const layers = Array.isArray(p.layers) ? p.layers.map((l) => SCAN_LAYER_LABELS[l] || l).join('、') : '';
            const reasons = Array.isArray(p.reasons) && p.reasons.length ? `命中：${p.reasons.join('、')}` : '無異常';
            const parts = [`風險 ${Number(p.score || 0)}`, `類型 ${typeLabel}`];
            if (layers) parts.push(`規則：${layers}`);
            return `自動初審：${reasons}（${parts.join('｜')}）`;
          }
        } catch {}
      }
      return t;
    }).join(' | ');
  }

  const state = {
    view: 'files',
    user: null,
    token: localStorage.getItem('wd_token') || '',
    adminToken: sessionStorage.getItem('wd_admin_token') || '',
    adminAuthed: false,
    adminAuthMethod: '',
    files: [],
    fileFilter: 'all',
    fileSort: 'newest',
    mediaPreview: localStorage.getItem('wd_media_preview') === '1',
    search: '',
    filesLoading: false,
    billingLoading: false,
    notifications: [],
    notifUnread: 0,
    notifFilter: 'all',
    notifLoading: false,
    supportTickets: [],
    supportLoading: false,
    supportSubmitting: false,
    shareLoading: false,
    adminLoading: false,
    lastView: '',
    lastLoadedAt: { files: 0, billing: 0, admin: 0, notifications: 0, support: 0 },
    uploadTier: '7d',
    uploadVisibility: 'public',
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
    adminReportStatus: 'all',
    adminReportCat: 'all',
    adminReportSearch: '',
    adminOverview: null,
    adminQueue: [],
    adminReports: [],
    adminCsam: { incidents: [], blocklist: [] },
    adminRules: [],
    adminLogs: [],
    paymentMethods: [],
    paymentConfig: { header_tip: '', footer_note: '更多支付方式可聯繫 bill@wusper.com' },
    selectedPaymentId: '',
    adminPaymentMethods: [],
    adminPaymentConfig: { header_tip: '', footer_note: '更多支付方式可聯繫 bill@wusper.com' },
    editingPaymentId: '',
    creatingOrder: false,
  };

  try {
    const savedUser = localStorage.getItem('wd_user');
    if (savedUser) state.user = JSON.parse(savedUser);
  } catch {}

  const mainEl = document.getElementById('main-content');
  const modalRoot = document.getElementById('modal-root');
  const toastEl = document.getElementById('toast');
  const topProgressEl = document.getElementById('top-progress');
  const topProgressBar = topProgressEl?.querySelector('.top-progress-bar');
  let toastTimer = 0;
  let progressCount = 0;
  let progressTimer = 0;
  const inflight = new Map();
  const mediaBlobCache = new Map();
  let thumbObserver = null;

  function clearMediaBlobCache() {
    for (const url of mediaBlobCache.values()) {
      try { URL.revokeObjectURL(url); } catch {}
    }
    mediaBlobCache.clear();
  }

  function getMediaKind(file) {
    const mime = String(file?.mime_type || '').toLowerCase();
    const name = String(file?.filename || '').toLowerCase();
    if (mime.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/.test(name)) return 'image';
    if (mime.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(name)) return 'video';
    if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac)$/.test(name)) return 'audio';
    if (mime.includes('pdf') || /\.pdf$/.test(name)) return 'pdf';
    if (mime.startsWith('text/') || mime.includes('json') || mime.includes('xml') || /\.(txt|md|json|csv|log|yml|yaml|xml)$/.test(name)) return 'text';
    return '';
  }

  async function fetchOwnerMediaBlobUrl(fileId) {
    if (mediaBlobCache.has(fileId)) return mediaBlobCache.get(fileId);
    const resp = await fetch(`/api/files/${encodeURIComponent(fileId)}/download?inline=1`, {
      headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error || '無法載入媒體預覽');
    }
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    if (mediaBlobCache.size >= 40) {
      const firstKey = mediaBlobCache.keys().next().value;
      try { URL.revokeObjectURL(mediaBlobCache.get(firstKey)); } catch {}
      mediaBlobCache.delete(firstKey);
    }
    mediaBlobCache.set(fileId, url);
    return url;
  }

  function observeLazyThumbs(container) {
    if (thumbObserver) { thumbObserver.disconnect(); thumbObserver = null; }
    if (!state.mediaPreview || !container) return;
    const imgs = container.querySelectorAll('img[data-thumb-id]');
    if (!imgs.length) return;
    const loadImg = async (img) => {
      const fid = img.dataset.thumbId;
      if (!fid || img.dataset.thumbLoaded) return;
      img.dataset.thumbLoaded = '1';
      try {
        const url = await fetchOwnerMediaBlobUrl(fid);
        img.src = url;
        img.onload = () => img.classList.add('loaded');
      } catch {
        img.remove();
      }
    };
    if (typeof IntersectionObserver === 'function') {
      thumbObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            thumbObserver?.unobserve(entry.target);
            loadImg(entry.target);
          }
        });
      }, { rootMargin: '120px' });
      imgs.forEach((img) => thumbObserver.observe(img));
    } else {
      imgs.forEach(loadImg);
    }
  }
  let queueSeq = 0;
  let modalCloseTimer = 0;
  let emailVerifyPollTimer = 0;
  function stopEmailVerifyPoll() { clearInterval(emailVerifyPollTimer); emailVerifyPollTimer = 0; }

  const progressBar = {
    start() {
      progressCount++;
      if (!topProgressEl || !topProgressBar) return;
      clearTimeout(progressTimer);
      topProgressEl.classList.add('active');
      topProgressBar.style.width = progressCount === 1 ? '32%' : '68%';
    },
    done() {
      progressCount = Math.max(0, progressCount - 1);
      if (progressCount > 0 || !topProgressEl || !topProgressBar) return;
      topProgressBar.style.width = '100%';
      progressTimer = setTimeout(() => {
        topProgressEl.classList.remove('active');
        setTimeout(() => { if (progressCount === 0) topProgressBar.style.width = '0%'; }, 220);
      }, 180);
    },
  };

  function fmtSpeed(bytesPerSec) {
    if (!Number.isFinite(bytesPerSec) || bytesPerSec <= 0) return '';
    return `${fmtBytes(bytesPerSec)}/s`;
  }

  function flashCopiedBtn(btn) {
    if (!btn) return;
    const origHtml = btn.dataset.origHtml || btn.innerHTML;
    btn.dataset.origHtml = origHtml;
    btn.classList.add('btn-copied');
    const hasSpan = btn.querySelector('span');
    btn.innerHTML = hasSpan ? `${ICONS.check}<span>${esc(i18n.tr('已複製'))}</span>` : ICONS.check;
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      btn.classList.remove('btn-copied');
      btn.innerHTML = origHtml;
    }, 1400);
  }

  function dedupeFetch(key, fn) {
    if (inflight.has(key)) return inflight.get(key);
    const p = Promise.resolve().then(fn).finally(() => inflight.delete(key));
    inflight.set(key, p);
    return p;
  }

  const i18n = window.WD_I18N || { tr: (s) => s, translateTree: () => {}, syncChrome: () => {}, onChange: () => {} };

  function toast(msg) {
    toastEl.textContent = i18n.tr(msg);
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
    if (status === 'cancelled') return '已取消';
    if (status === 'paid') return '已支付';
    if (status === 'pending') return '待支付';
    return status || '待支付';
  }

  function paymentMethodLabel(method) {
    if (method === 'wechat') return '微信支付';
    if (method === 'alipay') return '支付寶';
    if (method === 'balance') return '帳戶餘額';
    if (!method || method === 'pending') return '微信支付';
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
    if (res.status === 401 && state.token && !path.startsWith('/api/auth/') && !path.startsWith('/api/admin/')) {
      setAuth(null, '');
      toast('登入憑證已過期，請重新登入');
      render();
    }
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
      state.notifications = [];
      state.notifUnread = 0;
      clearMediaBlobCache();
      updateNotifBadges();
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
    i18n.translateTree(sideAcc);
    i18n.translateTree(mobAcc);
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
    const now = Date.now();
    const STALE_MS = 15000;
    if (state.user && (view === 'files' || view === 'upload') && (!state.files.length || now - state.lastLoadedAt.files > STALE_MS)) {
      loadFiles().then(() => { if (state.view === 'files') render(); }).catch(() => {});
    }
    if (state.user && view === 'billing' && (!state.billing || now - state.lastLoadedAt.billing > STALE_MS)) {
      loadBilling().then(() => { if (state.view === 'billing') render(); }).catch(() => {});
    }
    if (state.user && view === 'notifications' && (!state.notifications.length || now - state.lastLoadedAt.notifications > 5000)) {
      loadNotifications().then(() => { if (state.view === 'notifications') render(); }).catch(() => {});
    }
    if (state.user && view === 'support' && (!(state.supportTickets || []).length || now - (state.lastLoadedAt.support || 0) > 5000)) {
      loadSupportTickets().then(() => { if (state.view === 'support') render(); }).catch(() => {});
    }
    if (view === 'admin' && state.adminAuthed && (!state.adminOverview || now - state.lastLoadedAt.admin > STALE_MS)) {
      loadAdminData('all').then(() => { if (state.view === 'admin') render(); }).catch(() => {});
    }
    render();
  }

  async function loadFiles() {
    if (!state.user) return;
    return dedupeFetch('files', async () => {
      state.filesLoading = true;
      progressBar.start();
      try {
        const data = await api('/api/files');
        state.files = data.files || [];
        state.lastLoadedAt.files = Date.now();
      } finally {
        state.filesLoading = false;
        progressBar.done();
      }
    });
  }

  function updateNotifBadges() {
    const cnt = Number(state.notifUnread || 0);
    const label = cnt > 99 ? '99+' : String(cnt);
    ['nav-notif-badge-desk', 'nav-notif-badge-mob'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = label;
      el.classList.toggle('hidden', !state.user || cnt <= 0);
    });
  }


  async function loadSupportTickets() {
    if (!state.user) return;
    return dedupeFetch('support', async () => {
      state.supportLoading = true;
      progressBar.start();
      try {
        const res = await api('/api/support/tickets');
        state.supportTickets = res.tickets || [];
        state.lastLoadedAt.support = Date.now();
      } finally {
        state.supportLoading = false;
        progressBar.done();
      }
    });
  }

  async function loadNotifications() {
    if (!state.user) return;
    return dedupeFetch('notifications', async () => {
      state.notifLoading = true;
      progressBar.start();
      try {
        const res = await api('/api/notifications');
        state.notifications = res.notifications || [];
        state.notifUnread = Number(res.unreadCount || 0);
        state.lastLoadedAt.notifications = Date.now();
        updateNotifBadges();
      } finally {
        state.notifLoading = false;
        progressBar.done();
      }
    });
  }

  async function loadBilling() {
    if (!state.user) return;
    return dedupeFetch('billing', async () => {
      state.billingLoading = true;
      progressBar.start();
      try {
        state.billing = await api('/api/billing/summary');
        state.lastLoadedAt.billing = Date.now();
      } finally {
        state.billingLoading = false;
        progressBar.done();
      }
    });
  }

  async function loadPaymentMethods() {
    return dedupeFetch('payment-methods', async () => {
      try {
        const res = await api('/api/payment-methods');
        state.paymentMethods = res.methods || [];
        state.paymentConfig = res.config || state.paymentConfig;
        if (!state.paymentMethods.some((m) => m.id === state.selectedPaymentId)) {
          state.selectedPaymentId = state.paymentMethods[0]?.id || '';
        }
      } catch {}
    });
  }

  async function loadAdminData(scope = 'all') {
    if (!state.adminAuthed) return;
    return dedupeFetch(`admin:${scope}:${state.adminQueueFilter}`, async () => {
      state.adminLoading = true;
      progressBar.start();
      try {
        if (scope === 'queue') {
          const [ov, q] = await Promise.all([
            api('/api/admin/overview'),
            api(`/api/admin/queue?status=${encodeURIComponent(state.adminQueueFilter)}`),
          ]);
          state.adminOverview = ov;
          state.adminQueue = q.files || [];
          return;
        }
        const [ov, q, rpts, csam, rules, logs, pm] = await Promise.all([
          api('/api/admin/overview'),
          api(`/api/admin/queue?status=${encodeURIComponent(state.adminQueueFilter)}`),
          api('/api/admin/reports'),
          api('/api/admin/csam'),
          api('/api/admin/rules'),
          api('/api/admin/logs'),
          api('/api/admin/payment-methods'),
        ]);
        state.adminOverview = ov;
        state.adminQueue = q.files || [];
        state.adminReports = rpts.reports || [];
        state.adminCsam = csam;
        state.adminRules = rules.rules || [];
        state.adminLogs = logs.logs || [];
        state.adminPaymentMethods = pm.methods || [];
        state.adminPaymentConfig = pm.config || state.adminPaymentConfig;
        state.lastLoadedAt.admin = Date.now();
      } catch {
        state.adminAuthed = false;
        if (state.adminAuthMethod !== 'user_admin') setAdminSession('', false, '');
        else renderAccountChrome();
      } finally {
        state.adminLoading = false;
        progressBar.done();
      }
    });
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
  function getFilteredSortedFiles() {
    const q = state.search.trim().toLowerCase();
    const list = state.files.filter((f) => {
      if (state.fileFilter !== 'all' && f.tier !== state.fileFilter) return false;
      if (q && !f.filename.toLowerCase().includes(q) && !String(f.share_code || '').toLowerCase().includes(q)) return false;
      return true;
    });
    const sort = state.fileSort;
    if (sort === 'size') list.sort((a, b) => Number(b.size_bytes || 0) - Number(a.size_bytes || 0));
    else if (sort === 'downloads') list.sort((a, b) => Number(b.downloads_total || 0) - Number(a.downloads_total || 0));
    else if (sort === 'name') list.sort((a, b) => String(a.filename || '').localeCompare(String(b.filename || ''), 'zh-Hant'));
    else list.sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
    return list;
  }

  function renderFileListInner() {
    if (state.filesLoading && !state.files.length) {
      return `<div class="file-list">${Array.from({ length: 4 }).map(() => '<div class="skel skel-row"></div>').join('')}</div>`;
    }
    const filtered = getFilteredSortedFiles();
    if (filtered.length === 0) {
      if (state.files.length > 0) {
        return `<div class="empty-state stagger-item"><div class="empty-icon">${ICONS.search}</div><div class="empty-title">找不到符合條件的檔案</div><div class="empty-sub">目前篩選或關鍵字「${esc(state.search || tierLabel(state.fileFilter))}」沒有匹配結果</div><div class="empty-actions"><button class="btn" id="btn-reset-file-filter">${ICONS.refresh}<span>清除篩選</span></button></div></div>`;
      }
      return `<div class="empty-state stagger-item"><div class="empty-icon">${ICONS.file}</div><div class="empty-title">尚無檔案</div><div class="empty-sub">上傳後將自動產生免登入提取連結，也可以直接把檔案拖進視窗</div><div class="empty-actions"><button class="btn btn-primary" id="btn-empty-upload">${ICONS.upload}<span>立即上傳</span></button></div></div>`;
    }
    return `<div class="file-list">
      ${filtered
        .map((f, idx) => {
          const restricted = f.moderation_status && f.moderation_status !== 'approved';
          const isPrivate = f.visibility === 'private';
          const mKind = getMediaKind(f);
          const canPreview = state.mediaPreview && Boolean(mKind) && !restricted && f.downloadable !== false;
          const isThumbImg = canPreview && mKind === 'image' && Number(f.size_bytes || 0) <= 12 * 1024 * 1024;
          const isPlayable = canPreview && (mKind === 'video' || mKind === 'audio');
          const limitBadge = f.link_exhausted
            ? '<span class="badge badge-dark">已達上限</span>'
            : f.max_downloads
            ? `<span class="badge">限 ${f.max_downloads} 次</span>`
            : '';
          const iconHtml = isThumbImg
            ? `<button type="button" class="file-thumb-wrap" data-preview-file="${esc(f.id)}" title="預覽媒體"><img class="file-thumb-img" data-thumb-id="${esc(f.id)}" alt="${esc(f.filename)}" /></button>`
            : isPlayable
            ? `<button type="button" class="file-thumb-wrap" data-preview-file="${esc(f.id)}" title="預覽媒體">${fileIcon(f.mime_type)}<span class="file-thumb-play">${ICONS.play}</span></button>`
            : `<span class="file-icon" style="cursor:pointer" data-file-detail="${esc(f.id)}" title="檔案詳情與流量分析">${fileIcon(f.mime_type)}</span>`;
          return `
            <div class="file-row stagger-item" data-file-row="${esc(f.id)}" style="--i:${idx}">
              <div class="file-main">
                ${iconHtml}
                <div class="file-meta">
                  <button type="button" class="file-name-btn" data-file-detail="${esc(f.id)}" title="${esc(f.filename)}">${esc(f.filename)}</button>
                  <div class="file-sub">
                    ${isPrivate ? '<span class="badge badge-dark" style="padding:1px 6px;font-size:10.5px">私有</span>' : `<button type="button" class="share-code-chip" data-copy="${esc(f.share_code)}" title="點擊複製提取連結">${esc(f.share_code)}</button>`}
                    <span>${fmtBytes(f.size_bytes)}</span>
                    <span>· ${fmtExpiry(f.expires_at, f.lifecycle)}</span>
                    ${f.traffic_bytes_total ? `<span>· 流量 ${fmtBytes(f.traffic_bytes_total)}</span>` : ''}
                    ${restricted ? `<span>· ${STATUS_LABELS[f.moderation_status] || f.moderation_status}</span>` : ''}
                  </div>
                </div>
              </div>
              <div class="file-col file-col-hide-sm">${restricted ? `<span class="badge badge-dark">${STATUS_LABELS[f.moderation_status] || '限制'}</span>` : (limitBadge || phaseBadge(f))}</div>
              <div class="file-col file-col-hide-sm">${tierLabel(f.tier)}</div>
              <div class="file-col file-col-hide-sm">${f.downloads_total}${f.max_downloads ? ` / ${f.max_downloads}` : ''} 次</div>
              <div class="row-actions">
                ${canPreview ? `<button class="btn btn-sm" data-preview-file="${esc(f.id)}" title="預覽媒體">${ICONS.eye}<span>預覽</span></button>` : ''}
                <button class="btn btn-sm" data-file-detail="${esc(f.id)}" title="詳情與流量分析">${ICONS.activity}<span>詳情</span></button>
                ${isPrivate ? '' : `<button class="btn btn-sm" data-copy="${esc(f.share_code)}" title="複製連結">${ICONS.link}<span>連結</span></button>`}
                ${f.downloadable === false ? '' : (isPrivate ? `<button class="btn btn-sm btn-icon" data-owner-dl="${esc(f.id)}" title="本人下載">${ICONS.download}</button>` : `<button class="btn btn-sm btn-icon" data-dl-code="${esc(f.share_code)}" title="下載">${ICONS.download}</button>`)}
                ${f.expires_at ? `<button class="btn btn-sm ${f.lifecycle === 'buffer' ? 'btn-primary' : ''}" data-retain="${esc(f.id)}" title="充值保留">${ICONS.refresh}<span>充值保留</span></button>` : ''}
                <button class="btn btn-sm btn-icon" data-del="${esc(f.id)}" title="刪除">${ICONS.trash}</button>
              </div>
            </div>`;
        })
        .join('')}
    </div>`;
  }

  function renderFilesView() {
    if (!state.user) {
      return `
        <div class="page-head">
          <h1 class="page-title">檔案</h1>
          <div class="page-actions"><button class="btn" id="goto-dl-guest">${ICONS.download}<span>免登入下載</span></button></div>
        </div>
        ${renderAuthGate('登入以管理雲端檔案', '上傳與管理檔案需要帳號，下載則免登入')}`;
    }

    const counts = { all: state.files.length, perm: 0, '30d': 0, '7d': 0 };
    for (const f of state.files) if (counts[f.tier] !== undefined) counts[f.tier]++;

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
          <button class="pill ${state.fileFilter === 'all' ? 'active' : ''}" data-filter="all">${ICONS.layers}<span>全部</span><span class="pill-count">${counts.all}</span></button>
          <button class="pill ${state.fileFilter === 'perm' ? 'active' : ''}" data-filter="perm">${ICONS.infinity}<span>永久</span><span class="pill-count">${counts.perm}</span></button>
          <button class="pill ${state.fileFilter === '30d' ? 'active' : ''}" data-filter="30d">${ICONS.calendar}<span>30天</span><span class="pill-count">${counts['30d']}</span></button>
          <button class="pill ${state.fileFilter === '7d' ? 'active' : ''}" data-filter="7d">${ICONS.clock}<span>7天</span><span class="pill-count">${counts['7d']}</span></button>
        </div>
        <div class="toolbar-right">
          <div class="input-group search-wrap">${ICONS.search}<input class="input input-icon" id="file-search" placeholder="搜尋檔名或提取碼" value="${esc(state.search)}" /></div>
          <select class="select sort-select" id="file-sort" aria-label="排序方式">
            <option value="newest" ${state.fileSort === 'newest' ? 'selected' : ''}>最新上傳</option>
            <option value="size" ${state.fileSort === 'size' ? 'selected' : ''}>檔案大小</option>
            <option value="downloads" ${state.fileSort === 'downloads' ? 'selected' : ''}>下載次數</option>
            <option value="name" ${state.fileSort === 'name' ? 'selected' : ''}>檔名排序</option>
          </select>
          <button type="button" class="preview-toggle-btn ${state.mediaPreview ? 'active' : ''}" id="btn-toggle-preview" aria-pressed="${state.mediaPreview ? 'true' : 'false'}">${ICONS.eye}<span>媒體預覽</span></button>
        </div>
      </div>
      <div id="file-list-container">${renderFileListInner()}</div>`;
  }

  // ---------------------------------------------------------------------------
  // VIEW: UPLOAD
  // ---------------------------------------------------------------------------
  function renderUploadView() {
    if (!state.user) return `<div class="page-head"><h1 class="page-title">上傳</h1></div>${renderAuthGate('登入以上傳檔案', '支援 15GB 永久、25GB 30天、60GB 7天免費空間')}`;
    return `
      <div class="page-head">
        <h1 class="page-title">上傳</h1>
        <div class="page-actions"><button class="btn" id="btn-upload-billing">${ICONS.pie}<span>查看額度</span></button></div>
      </div>
      <div class="tier-grid">
        <button class="tier-card ${state.uploadTier === 'perm' ? 'active' : ''}" data-tier="perm"><div class="tier-left">${ICONS.infinity}<div><div class="tier-title">永久空間</div><div class="tier-sub">15 GB 免費</div></div></div>${state.uploadTier === 'perm' ? ICONS.check : ''}</button>
        <button class="tier-card ${state.uploadTier === '30d' ? 'active' : ''}" data-tier="30d"><div class="tier-left">${ICONS.calendar}<div><div class="tier-title">30 天空間</div><div class="tier-sub">25 GB 免費</div></div></div>${state.uploadTier === '30d' ? ICONS.check : ''}</button>
        <button class="tier-card ${state.uploadTier === '7d' ? 'active' : ''}" data-tier="7d"><div class="tier-left">${ICONS.clock}<div><div class="tier-title">7 天空間</div><div class="tier-sub">60 GB 免費</div></div></div>${state.uploadTier === '7d' ? ICONS.check : ''}</button>
      </div>
      <div class="toolbar" style="margin-bottom:14px">
        <div class="pill-bar">
          <button type="button" class="pill ${state.uploadVisibility === 'public' ? 'active' : ''}" data-uvis="public">${ICONS.globe}<span>公開分享</span></button>
          <button type="button" class="pill ${state.uploadVisibility === 'private' ? 'active' : ''}" data-uvis="private">${ICONS.lock}<span>僅本人私有</span></button>
        </div>
        <span class="file-sub">${state.uploadVisibility === 'private' ? '上傳後僅本人可檢視與下載，不開放提取碼公開存取' : '上傳後產生免登入提取碼，可於檔案詳情隨時改為私有或設下載上限'}</span>
      </div>
      <div class="dropzone" id="dropzone">
        <input type="file" id="file-input" multiple hidden />
        <div class="dropzone-icon">${ICONS.upload}</div>
        <div class="dropzone-title">拖放檔案至此，或點擊選擇</div>
        <div class="dropzone-sub">每日 60 次免費上傳 · 當前目標：${tierLabel(state.uploadTier)}空間 · ${state.uploadVisibility === 'private' ? '私有模式' : '公開分享'}</div>
      </div>
      ${
        state.queue.length
          ? `<div class="queue-header">
               <span class="file-sub">上傳佇列 (${state.queue.length})</span>
               ${state.queue.some((q) => q.state !== 'uploading') ? `<button class="btn btn-ghost btn-sm" id="btn-clear-queue">${ICONS.trash}<span>清除已完成</span></button>` : ''}
             </div>
             <div class="queue-list" style="margin-top:0">${state.queue
              .map(
                (q, idx) => `<div class="queue-item stagger-item" data-qid="${esc(q.id)}" style="--i:${idx}">
                  <div style="flex:1;min-width:0">
                    <div class="file-name">${esc(q.name)}</div>
                    <div class="file-sub" data-q-status>${fmtBytes(q.size)} · ${esc(q.statusText)}</div>
                    <div class="progress-track"><div class="progress-fill ${q.state === 'uploading' ? 'is-uploading' : ''}" data-q-bar style="width:${q.progress}%"></div></div>
                  </div>
                  <div class="row-actions">
                    ${q.shareCode ? `<button class="btn btn-sm btn-primary" data-copy="${esc(q.shareCode)}">${ICONS.link}<span>複製連結</span></button>` : ''}
                    ${q.state === 'uploading' ? `<button class="btn btn-sm btn-ghost" data-cancel-q="${esc(q.id)}">${ICONS.close}<span>取消</span></button>` : ''}
                    ${q.state === 'error' && q.file ? `<button class="btn btn-sm" data-retry-q="${esc(q.id)}">${ICONS.refresh}<span>重試</span></button>` : ''}
                  </div>
                </div>`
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
        ${state.shareLoading ? `<div class="card" style="margin-bottom:20px;display:flex;flex-direction:column;gap:12px"><div class="skel" style="height:48px;width:65%"></div><div class="dl-stats"><div class="skel" style="height:56px"></div><div class="skel" style="height:56px"></div><div class="skel" style="height:56px"></div></div><div class="skel" style="height:38px"></div></div>` : ''}
        ${state.shareError ? `<div class="card card-subtle stagger-item" style="text-align:center;color:var(--ink-soft);margin-bottom:18px;">${esc(state.shareError)}</div>` : ''}
        ${
          f && !state.shareLoading
            ? `<div class="card dl-result stagger-item" style="margin-bottom:20px;">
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
  // VIEW: SUPPORT
  // ---------------------------------------------------------------------------
  function supportStatusMeta(st) {
    const map = {
      open: { label: '待處理', cls: 'pill-warn' },
      in_progress: { label: '處理中', cls: 'pill-warn' },
      replied: { label: '已回覆', cls: 'pill-ok' },
      resolved: { label: '已解決', cls: 'pill-ok' },
      closed: { label: '已關閉', cls: 'pill-muted' },
    };
    return map[st] || { label: st || '待處理', cls: 'pill-muted' };
  }

  function renderSupportView() {
    if (!state.user) {
      return `
        <div class="page-head"><h1 class="page-title">支援</h1></div>
        ${renderAuthGate('登入以提交支援工單', '選擇問題類型並詳細描述遇到的狀況，系統會記錄您的用戶名稱以便管理員追蹤與回覆')}`;
    }

    const tickets = state.supportTickets || [];
    const listHtml = state.supportLoading && !tickets.length
      ? '<div class="empty-state">載入工單紀錄中…</div>'
      : !tickets.length
        ? '<div class="empty-state">目前尚無工單紀錄，若遇到問題可由上方表單提交。</div>'
        : tickets.map((t) => {
            const sm = supportStatusMeta(t.status);
            return `
              <div class="ticket-card">
                <div class="ticket-head">
                  <div class="ticket-title-row">
                    <span class="mono ticket-no">${esc(t.ticket_no)}</span>
                    <span class="pill">${esc(t.category_label || t.category)}</span>
                    <span class="pill ${sm.cls}">${esc(sm.label)}</span>
                  </div>
                  <div class="ticket-time">${esc(fmtDate(t.created_at))}</div>
                </div>
                ${t.ref_code ? `<div class="ticket-ref">關聯編號：<span class="mono">${esc(t.ref_code)}</span></div>` : ''}
                <div class="ticket-desc">${esc(t.description)}</div>
                ${t.admin_reply ? `
                  <div class="ticket-reply-box">
                    <div class="ticket-reply-head">管理員回覆${t.replied_at ? ` · ${esc(fmtDate(t.replied_at))}` : ''}</div>
                    <div class="ticket-reply-body">${esc(t.admin_reply)}</div>
                  </div>` : ''}
              </div>`;
          }).join('');

    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">支援</h1>
          <p class="page-sub">遇到檔案審核、上傳下載、付款或帳號問題時，可在此提交工單由管理員處理。</p>
        </div>
        <button class="btn btn-outline btn-sm" id="btn-refresh-support">重新整理</button>
      </div>

      <section class="card support-card">
        <h2 class="card-title">提交新工單</h2>
        <div class="support-notice">
          提交工單將會記錄您的用戶名稱（<strong class="mono">${esc(state.user.username)}</strong>），以便管理員核對帳號狀態並回覆處理進度。
        </div>
        <form id="support-ticket-form" class="support-form">
          <div class="support-row">
            <label class="field">
              <span class="field-label">問題類型 *</span>
              <select id="support-category" class="input" required>
                <option value="review_appeal">檔案審核／誤封申訴</option>
                <option value="upload_download">上傳／下載異常</option>
                <option value="billing">付款／套餐問題</option>
                <option value="account">帳號與登入</option>
                <option value="other">其他</option>
              </select>
            </label>
            <label class="field">
              <span class="field-label">關聯分享碼或訂單號（選填）</span>
              <input id="support-ref-code" class="input mono" type="text" maxlength="40" placeholder="例如 8ZWDYP 或 WD2026..." />
            </label>
          </div>
          <label class="field">
            <span class="field-label">詳細描述遇到的問題 *</span>
            <textarea id="support-description" class="input support-textarea" rows="5" maxlength="3000" required placeholder="請詳細描述發生時間、操作步驟、錯誤訊息或希望協助的內容（至少 5 字）…"></textarea>
          </label>
          <div class="support-actions">
            <span class="muted-note">管理員回覆後，除了顯示於下方紀錄，也會同步發送站內通知。</span>
            <button type="submit" class="btn btn-primary" id="btn-submit-support" ${state.supportSubmitting ? 'disabled' : ''}>
              ${state.supportSubmitting ? '提交中…' : '提交工單'}
            </button>
          </div>
        </form>
      </section>

      <section class="card support-list-card">
        <h2 class="card-title">我的工單紀錄（${tickets.length}）</h2>
        <div class="ticket-list">${listHtml}</div>
      </section>
    `;
  }

  // ---------------------------------------------------------------------------
  // VIEW: NOTIFICATIONS
  // ---------------------------------------------------------------------------
  function renderNotificationsView() {
    if (!state.user) {
      return `
        <div class="page-head"><h1 class="page-title">通知</h1></div>
        ${renderAuthGate('登入以檢視通知面板', '即時接收檔案審核狀態、安全掃描攔截原因與帳號提醒')}`;
    }

    const list = state.notifications || [];
    const counts = {
      all: list.length,
      unread: list.filter((n) => !n.is_read).length,
      review_pending: list.filter((n) => n.kind === 'review_pending').length,
      review_rejected: list.filter((n) => n.kind === 'review_rejected').length,
    };
    const filtered = list.filter((n) => {
      if (state.notifFilter === 'unread') return !n.is_read;
      if (state.notifFilter === 'review_pending') return n.kind === 'review_pending';
      if (state.notifFilter === 'review_rejected') return n.kind === 'review_rejected';
      return true;
    });

    const kindBadge = (n) => {
      if (n.kind === 'review_rejected') return '<span class="badge badge-dark">審核不通過</span>';
      if (n.kind === 'review_pending') return '<span class="badge badge-outline">審核中</span>';
      if (n.kind === 'review_approved') return '<span class="badge">已通過</span>';
      return '<span class="badge">通知</span>';
    };

    const kindIcon = (n) => {
      if (n.kind === 'review_rejected') return ICONS.alert;
      if (n.kind === 'review_pending') return ICONS.clock;
      if (n.kind === 'review_approved') return ICONS.check;
      return ICONS.bell;
    };

    return `
      <div class="page-head">
        <h1 class="page-title">通知</h1>
        <div class="page-actions">
          <button class="btn" id="btn-refresh-notif">${ICONS.refresh}<span>重新整理</span></button>
          ${counts.unread > 0 ? `<button class="btn btn-primary" id="btn-read-all-notif">${ICONS.check}<span>全部標為已讀</span></button>` : ''}
          ${list.some((n) => n.is_read) ? `<button class="btn btn-ghost" id="btn-clear-read-notif">${ICONS.trash}<span>清除已讀</span></button>` : ''}
        </div>
      </div>
      <div class="toolbar">
        <div class="pill-bar">
          <button class="pill ${state.notifFilter === 'all' ? 'active' : ''}" data-nfilter="all">${ICONS.bell}<span>全部</span><span class="pill-count">${counts.all}</span></button>
          <button class="pill ${state.notifFilter === 'unread' ? 'active' : ''}" data-nfilter="unread">${ICONS.activity}<span>未讀</span><span class="pill-count">${counts.unread}</span></button>
          <button class="pill ${state.notifFilter === 'review_pending' ? 'active' : ''}" data-nfilter="review_pending">${ICONS.clock}<span>審核中</span><span class="pill-count">${counts.review_pending}</span></button>
          <button class="pill ${state.notifFilter === 'review_rejected' ? 'active' : ''}" data-nfilter="review_rejected">${ICONS.alert}<span>不通過</span><span class="pill-count">${counts.review_rejected}</span></button>
        </div>
      </div>
      ${
        state.notifLoading && !list.length
          ? `<div class="notif-list">${Array.from({ length: 3 }).map(() => '<div class="skel" style="height:82px;border-radius:var(--radius-lg)"></div>').join('')}</div>`
          : filtered.length === 0
          ? `<div class="empty-state stagger-item"><div class="empty-icon">${ICONS.bell}</div><div class="empty-title">目前沒有通知</div><div class="empty-sub">當檔案進入審核、通過或因安全／違規原因未通過時，系統會在此通知您</div></div>`
          : `<div class="notif-list">
              ${filtered.map((n, idx) => `
                <div class="notif-card stagger-item ${!n.is_read ? 'unread' : ''} ${n.kind === 'review_rejected' ? 'kind-rejected' : ''}" style="--i:${idx}">
                  <div class="notif-left">
                    <span class="notif-icon">${kindIcon(n)}</span>
                    <div class="notif-body">
                      <div class="notif-title-row">
                        ${!n.is_read ? '<span class="notif-dot" title="未讀"></span>' : ''}
                        <span class="notif-title">${esc(n.title)}</span>
                        ${kindBadge(n)}
                      </div>
                      <div style="font-size:13px;font-weight:500;color:var(--ink)">${esc(n.filename)}</div>
                      ${n.reason ? `<div class="notif-reason">原因：${esc(n.reason)}</div>` : ''}
                      <div class="notif-meta">${n.share_code ? `${esc(n.share_code)} · ` : ''}${fmtOrderTime(n.created_at)}</div>
                    </div>
                  </div>
                  ${(n.file_id && n.kind !== 'review_rejected') || !n.is_read ? `
                  <div class="row-actions">
                    ${n.file_id && n.kind !== 'review_rejected' ? `<button type="button" class="btn btn-sm" data-notif-open-file="${esc(n.file_id)}" data-notif-id="${esc(n.id)}">${ICONS.file}<span>檢視檔案</span></button>` : ''}
                    ${!n.is_read ? `<button type="button" class="btn btn-sm" data-notif-read="${esc(n.id)}">${ICONS.check}<span>已讀</span></button>` : ''}
                  </div>` : ''}
                </div>`).join('')}
            </div>`
      }`;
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
        const el = `<circle class="donut-arc" style="--ring-c:${c.toFixed(1)}" cx="72" cy="72" r="${r}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 72 72)"/>`;
        offset += len;
        return el;
      }).join('');
    const pct = Math.min(100, (used / totalFree) * 100);
    return `<svg class="donut-svg" viewBox="0 0 144 144"><circle cx="72" cy="72" r="${r}" fill="none" stroke="#ececef" stroke-width="14"/>${arcs}<text x="72" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#0a0a0a">${pct.toFixed(1)}%</text><text x="72" y="86" text-anchor="middle" font-size="11" fill="#76767d">${fmtBytes(used)}</text></svg>`;
  }

  function buildMiniGaugeSvg(used, free) {
    const r = 20, c = 2 * Math.PI * r, ratio = Math.min(1, free > 0 ? used / free : 0), len = ratio * c;
    return `<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="${r}" fill="none" stroke="#e5e5e8" stroke-width="5"/><circle class="gauge-arc" style="--ring-c:${c.toFixed(1)}" cx="26" cy="26" r="${r}" fill="none" stroke="#0a0a0a" stroke-width="5" stroke-linecap="round" stroke-dasharray="${len} ${c - len}" transform="rotate(-90 26 26)"/><text x="26" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#0a0a0a">${Math.round(ratio * 100)}%</text></svg>`;
  }

  function buildTrendSvg(trend, metric) {
    const vals = trend.map((t) => t[metric] || 0), maxVal = Math.max(10, ...vals);
    const w = 360, h = 128, padX = 24, padY = 18, usableW = w - padX * 2, usableH = h - padY * 2 - 14, barW = 22;
    const bars = trend.map((t, i) => {
      const val = t[metric] || 0, x = padX + (usableW / Math.max(1, trend.length - 1)) * i;
      const bh = Math.max(4, (val / maxVal) * usableH), y = padY + usableH - bh;
      return `<g class="trend-bar-group"><title>${esc(t.date)}：${val} 次</title><rect class="trend-bar" style="--i:${i}" x="${x - barW / 2}" y="${y}" width="${barW}" height="${bh}" rx="6" fill="${val > 0 ? '#0a0a0a' : '#e5e5e8'}"/><text x="${x}" y="${y - 5}" text-anchor="middle" font-size="10" fill="#76767d">${val}</text><text x="${x}" y="${h - 4}" text-anchor="middle" font-size="10" fill="#76767d">${esc(t.short)}</text></g>`;
    }).join('');
    return `<svg class="trend-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${bars}</svg>`;
  }

  function renderBillingView() {
    if (!state.user) return `<div class="page-head"><h1 class="page-title">計費</h1></div>${renderAuthGate('登入以檢視計費面板', '管理 100GB 免費分層額度、上下傳次數與計費組合')}`;
    const b = state.billing;
    if (!b) return `<div class="page-head"><h1 class="page-title">計費</h1></div><div class="skel-kpi-grid">${Array.from({ length: 4 }).map(() => '<div class="skel skel-card"></div>').join('')}</div><div class="charts-grid"><div class="skel" style="height:220px;border-radius:var(--radius-lg)"></div><div class="skel" style="height:220px;border-radius:var(--radius-lg)"></div></div>`;

    const activePkgs = (b.packages || []).filter((p) => p.status === 'active');
    let tabBody = '';
    if (state.billingTab === 'overview') {
      tabBody = `
        <div class="kpi-grid-5">
          <div class="kpi-card kpi-card-balance"><div class="kpi-top"><span>帳戶餘額</span>${ICONS.wallet}</div><div class="kpi-val">¥${Number(b.balance?.availableCny || 0).toFixed(2)}</div><div class="kpi-sub">超額計費預設扣除餘額</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>已用空間</span>${ICONS.hardDrive}</div><div class="kpi-val">${fmtBytes(b.storage.totalUsedBytes)}</div><div class="kpi-sub">免費額度 100 GB</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>每小時被下載</span>${ICONS.download}</div><div class="kpi-val">${b.downloads.thisHour ?? b.downloads.today} / ${b.downloads.freePerHour ?? 30}</div><div class="kpi-sub">超出 ¥0.1 / 100次</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>今日上傳</span>${ICONS.upload}</div><div class="kpi-val">${b.uploads.today ?? b.uploads.month} / ${b.uploads.freePerDay ?? 60}</div><div class="kpi-sub">超出 ¥0.7 / 100次</div></div>
          <div class="kpi-card"><div class="kpi-top"><span>待結算超額</span>${ICONS.receipt}</div><div class="kpi-val">¥${b.totals.pendingOverageTotalCny.toFixed(2)}</div><div class="kpi-sub">預設使用帳戶餘額結算</div></div>
        </div>
        <div class="charts-grid">
          <div class="card">
            <div class="chart-head"><div class="chart-title">${ICONS.pie}<span>空間分層分佈</span></div><span class="badge">100 GB 免費</span></div>
            <div class="donut-wrap">${buildDonutSvg(b)}<div class="tier-bars">${[{ key: 'perm', color: '#0a0a0a', freeText: '15 GB' }, { key: '30d', color: '#52525b', freeText: '25 GB' }, { key: '7d', color: '#a1a1aa', freeText: '60 GB' }].map((item) => { const t = b.storage.tiers[item.key]; const pct = Math.min(100, (t.usedBytes / t.freeBytes) * 100); return `<div class="tier-bar-item"><div class="tier-bar-head"><span class="tier-bar-label"><span class="swatch" style="background:${item.color}"></span>${t.label}</span><span class="file-sub">${fmtBytes(t.usedBytes)} / ${item.freeText}</span></div><div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${pct}%;background:${item.color}"></div></div></div>`; }).join('')}</div></div>
          </div>
          <div class="card">
            <div class="chart-head"><div class="chart-title">${ICONS.activity}<span>7 日用量趨勢</span></div><div class="pill-bar"><button class="pill ${state.trendMetric === 'downloads' ? 'active' : ''}" data-trend="downloads">${ICONS.download}<span>下載</span></button><button class="pill ${state.trendMetric === 'uploads' ? 'active' : ''}" data-trend="uploads">${ICONS.upload}<span>上傳</span></button></div></div>
            <div class="gauge-pair">
              <div class="mini-gauge">${buildMiniGaugeSvg(b.downloads.thisHour ?? b.downloads.today, b.downloads.freePerHour ?? 30)}<div><div style="font-weight:600;font-size:13px">每小時被下載</div><div class="file-sub">${b.downloads.thisHour ?? b.downloads.today} / ${b.downloads.freePerHour ?? 30} 次</div></div></div>
              <div class="mini-gauge">${buildMiniGaugeSvg(b.uploads.today ?? b.uploads.month, b.uploads.freePerDay ?? 60)}<div><div style="font-weight:600;font-size:13px">今日上傳</div><div class="file-sub">${b.uploads.today ?? b.uploads.month} / ${b.uploads.freePerDay ?? 60} 次</div></div></div>
            </div>
            ${buildTrendSvg(b.trend7d, state.trendMetric)}
          </div>
        </div>`;
    } else if (state.billingTab === 'details') {
      const tPerm = b.storage.tiers.perm, t30 = b.storage.tiers['30d'], t7 = b.storage.tiers['7d'];
      tabBody = `<div class="table-wrap"><table class="data-table"><thead><tr><th>項目</th><th>免費額度</th><th>已使用</th><th>超出計費標準</th><th>預估費用</th></tr></thead><tbody>
        <tr><td>永久免費儲存空間</td><td>15 GB</td><td>${fmtBytes(tPerm.usedBytes)} (${tPerm.fileCount} 檔)</td><td>¥0.02 / GB / 日</td><td>¥${((tPerm.overageBytes / (1024 ** 3)) * 0.02).toFixed(4)} / 日</td></tr>
        <tr><td>30 天免費儲存空間</td><td>25 GB</td><td>${fmtBytes(t30.usedBytes)} (${t30.fileCount} 檔)</td><td>¥0.02 / GB / 日</td><td>¥${((t30.overageBytes / (1024 ** 3)) * 0.02).toFixed(4)} / 日</td></tr>
        <tr><td>7 天免費儲存空間</td><td>60 GB</td><td>${fmtBytes(t7.usedBytes)} (${t7.fileCount} 檔)</td><td>¥0.02 / GB / 日</td><td>¥${((t7.overageBytes / (1024 ** 3)) * 0.02).toFixed(4)} / 日</td></tr>
        <tr><td>免費每小時被下載次數（含本人）</td><td>30 次 / 小時</td><td>${b.downloads.thisHour ?? b.downloads.today} 次</td><td>¥0.1 / 100 次</td><td>¥${b.downloads.costCny.toFixed(2)}</td></tr>
        <tr><td>免費每日上傳次數</td><td>60 次 / 日</td><td>${b.uploads.today ?? b.uploads.month} 次</td><td>¥0.7 / 100 次（或使用組合）</td><td>¥${b.uploads.costCny.toFixed(2)}</td></tr>
      </tbody></table></div>`;
    } else if (state.billingTab === 'packages') {
      const pre = b.prepaid || { minCny: 1, maxCny: 10000, pendingCount: 0, pendingAmountCny: 0, paidCount: 0, paidAmountCny: 0, recent: [] };
      const recentPrepaid = pre.recent || [];
      tabBody = `
        <div class="card prepaid-card">
          <div class="chart-head"><div class="chart-title">${ICONS.wallet}<span>預充值自定義金額</span></div><span class="badge badge-dark">帳戶餘額 ¥${Number(b.balance?.availableCny || 0).toFixed(2)}</span></div>
          <p class="policy-hint">輸入想預充的金額並建立訂單，最低 ¥${Number(pre.minCny).toFixed(0)}、最高 ¥${Number(pre.maxCny).toLocaleString('zh-Hant')}（最多兩位小數），待支付訂單 2 小時後自動取消。</p>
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
          <div class="file-sub">已支付金額將計入帳戶預充值餘額。</div>
          ${recentPrepaid.length === 0 ? '' : `<div class="prepaid-order-list">${recentPrepaid.map((o) => `<button type="button" class="prepaid-order" data-order-no="${esc(o.order_no)}"><span class="file-sub">${esc(o.order_no)}</span><span>¥${Number(o.amount_cny).toFixed(2)}</span><span class="badge ${o.status === 'paid' ? 'badge-dark' : ''}">${esc(orderStatusLabel(o.status))}</span></button>`).join('')}</div>`}
        </div>
        <div class="pack-grid">${b.catalog.map((p) => `<div class="pack-card ${p.code === 'standard' ? 'featured' : ''}"><div class="pack-head"><div class="pack-name">${ICONS.package}<span>${esc(p.name)}</span></div>${p.code === 'standard' ? '<span class="badge badge-dark">推薦</span>' : ''}</div><div class="pack-price">¥${p.priceCny} <span>/ 31天</span></div><ul class="pack-specs"><li>${ICONS.upload}<span>${p.uploads} 次上傳額度</span></li><li>${ICONS.hardDrive}<span>總上傳體積上限 ${Math.round(p.bytesLimit / (1024 ** 3))} GB</span></li><li>${ICONS.calendar}<span>購買後 ${p.validDays} 天內有效</span></li></ul><button class="btn ${p.code === 'standard' ? 'btn-primary' : ''} btn-block" data-buy="${esc(p.code)}">${ICONS.wallet}<span>立即購買</span></button></div>`).join('')}</div>
        <div class="card"><div class="chart-head" style="margin-bottom:12px"><div class="chart-title">${ICONS.layers}<span>生效中的組合 (${activePkgs.length})</span></div></div>${activePkgs.length === 0 ? `<div class="file-sub">目前尚未啟用上傳組合</div>` : `<div class="queue-list" style="margin-top:0">${activePkgs.map((pk) => { const pct = Math.min(100, (pk.uploads_used / pk.uploads_total) * 100); return `<div class="queue-item"><div style="flex:1"><div class="file-name">${esc(pk.pack_name)}</div><div class="file-sub">次數 ${pk.uploads_used} / ${pk.uploads_total} · 體積 ${fmtBytes(pk.bytes_used)} / ${fmtBytes(pk.bytes_limit)} · 到期 ${fmtDate(pk.expires_at)}</div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div><span class="badge badge-dark">生效中</span></div>`; }).join('')}</div>`}</div>`;
    } else if (state.billingTab === 'orders') {
      const orderRows = b.orders || [];
      tabBody = `<p class="policy-hint">點擊任一筆訂單可查看詳情與付款資訊，待支付訂單超過 2 小時將自動取消。</p>${orderRows.length === 0 ? `<div class="empty-state"><div class="empty-title">尚無訂單紀錄</div></div>` : `<div class="order-list">${orderRows.map((o) => `<button type="button" class="order-card" data-order-no="${esc(o.order_no)}" aria-label="查看訂單 ${esc(o.order_no)}"><div class="order-card-top"><span class="file-sub">${esc(o.order_no)}</span><span class="badge ${o.status === 'paid' ? 'badge-dark' : ''}">${esc(orderStatusLabel(o.status))}</span></div><div class="order-card-name">${esc(o.item_name)}</div><div class="order-card-meta">${esc(orderTypeLabel(o.item_type))} · ¥${Number(o.amount_cny).toFixed(2)} · ${esc(paymentMethodLabel(o.payment_method))} · ${esc(fmtOrderTime(o.created_at))}</div><span class="order-open">查看詳情</span></button>`).join('')}</div>`}`;
    } else if (state.billingTab === 'circuit') {
      const cb = b.circuitBreaker || {
        blockOverageAll: false,
        dailyDlEnabled: false,
        dailyDlLimit: 100,
        monthlyUpEnabled: false,
        monthlyUpLimit: 60,
        dailyTrafficGb: 0,
        todayDownloads: b.downloads?.today || 0,
        todayDownloadBytes: 0,
        monthUploads: b.uploads?.month || 0,
        isDailyDlTripped: false,
        isDailyTrafficTripped: false,
        isMonthlyUpTripped: false,
        anyTripped: false,
      };
      const dlPct = Math.min(100, cb.dailyDlLimit > 0 ? (cb.todayDownloads / cb.dailyDlLimit) * 100 : 0);
      const upPct = Math.min(100, cb.monthlyUpLimit > 0 ? ((cb.todayUploads ?? cb.monthUploads) / cb.monthlyUpLimit) * 100 : 0);
      const tfLimitBytes = cb.dailyTrafficGb > 0 ? cb.dailyTrafficGb * (1024 ** 3) : 0;
      const tfPct = tfLimitBytes > 0 ? Math.min(100, (cb.todayDownloadBytes / tfLimitBytes) * 100) : 0;

      tabBody = `
        <form id="circuit-breaker-form">
          <div class="cb-hero ${cb.blockOverageAll ? 'active-strict' : ''}" id="cb-hero">
            <div style="flex:1;min-width:220px">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span style="display:inline-flex;align-items:center;gap:7px;font-size:15px;font-weight:700">${ICONS.zap}<span>嚴格零超額熔斷模式</span></span>
                <span class="badge ${cb.anyTripped ? 'badge-dark' : ''}">${cb.anyTripped ? '目前已有規則觸發熔斷' : cb.blockOverageAll ? '保護運行中' : '未啟用'}</span>
              </div>
              <div class="cb-desc">開啟後，達每小時 30 次免費下載時將自動暫停所有公開提取碼下載；達每日 60 次免費上傳（且無生效組合）時自動攔截上傳，徹底防止提取碼外洩被刷而產生超額費用。本人於檔案頁直接下載不受影響。</div>
            </div>
            <label class="switch" aria-label="嚴格零超額熔斷模式">
              <input type="checkbox" name="blockOverageAll" id="cb-strict-toggle" ${cb.blockOverageAll ? 'checked' : ''} />
              <span class="switch-track"></span>
            </label>
          </div>

          <div class="cb-grid">
            <div class="cb-card stagger-item ${cb.isDailyDlTripped ? 'tripped' : ''}" style="--i:0">
              <div class="cb-card-head">
                <div class="cb-card-title">${ICONS.download}<span>每日公開下載上限</span></div>
                <label class="switch" aria-label="啟用每日下載次數熔斷">
                  <input type="checkbox" name="dailyDlEnabled" ${cb.dailyDlEnabled ? 'checked' : ''} />
                  <span class="switch-track"></span>
                </label>
              </div>
              <div class="cb-meter-row">
                <span>今日已用 ${cb.todayDownloads} 次</span>
                <span>${cb.isDailyDlTripped ? '已觸發熔斷' : `上限 ${cb.dailyDlLimit} 次`}</span>
              </div>
              <div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${dlPct}%"></div></div>
              <div class="field" style="margin-bottom:0">
                <label>自訂每日次數上限（次 / 日）</label>
                <input class="input" type="number" name="dailyDlLimit" min="1" max="100000" value="${cb.dailyDlLimit}" />
              </div>
            </div>

            <div class="cb-card stagger-item ${cb.isDailyTrafficTripped ? 'tripped' : ''}" style="--i:1">
              <div class="cb-card-head">
                <div class="cb-card-title">${ICONS.activity}<span>每日公開流量上限</span></div>
                <span class="badge ${cb.isDailyTrafficTripped ? 'badge-dark' : ''}">${cb.dailyTrafficGb > 0 ? `${cb.dailyTrafficGb} GB` : '不限'}</span>
              </div>
              <div class="cb-meter-row">
                <span>今日流量 ${fmtBytes(cb.todayDownloadBytes)}</span>
                <span>${cb.isDailyTrafficTripped ? '已觸發熔斷' : cb.dailyTrafficGb > 0 ? `上限 ${cb.dailyTrafficGb} GB` : '填 0 表示不限制'}</span>
              </div>
              <div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${tfPct}%"></div></div>
              <div class="field" style="margin-bottom:0">
                <label>自訂每日出網流量上限（GB，0 為不限）</label>
                <input class="input" type="number" step="0.1" name="dailyTrafficGb" min="0" max="10000" value="${cb.dailyTrafficGb}" />
              </div>
            </div>

            <div class="cb-card stagger-item ${cb.isMonthlyUpTripped ? 'tripped' : ''}" style="--i:2">
              <div class="cb-card-head">
                <div class="cb-card-title">${ICONS.upload}<span>每日上傳次數上限</span></div>
                <label class="switch" aria-label="啟用每日上傳次數熔斷">
                  <input type="checkbox" name="monthlyUpEnabled" ${cb.monthlyUpEnabled ? 'checked' : ''} />
                  <span class="switch-track"></span>
                </label>
              </div>
              <div class="cb-meter-row">
                <span>今日已用 ${cb.todayUploads ?? cb.monthUploads} 次</span>
                <span>${cb.isMonthlyUpTripped ? '已觸發熔斷' : `上限 ${cb.monthlyUpLimit} 次`}</span>
              </div>
              <div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${upPct}%"></div></div>
              <div class="field" style="margin-bottom:0">
                <label>自訂每日上傳次數上限（次 / 日）</label>
                <input class="input" type="number" name="monthlyUpLimit" min="1" max="100000" value="${cb.monthlyUpLimit}" />
              </div>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <span class="file-sub">熔斷設置立即生效，每日計數於 UTC+8 零點自動歸零。</span>
            <button class="btn btn-primary" type="submit" id="btn-save-cb">${ICONS.check}<span>儲存熔斷設置</span></button>
          </div>
        </form>`;
    }

    const cbTripped = Boolean(b.circuitBreaker?.anyTripped);
    return `
      <div class="page-head"><h1 class="page-title">計費</h1><div class="page-actions"><button class="btn" id="btn-refresh-billing">${ICONS.refresh}<span>更新數據</span></button><button class="btn btn-primary" id="btn-settle-overage">${ICONS.wallet}<span>超額結算</span></button></div></div>
      <div class="toolbar"><div class="pill-bar">
        <button class="pill ${state.billingTab === 'overview' ? 'active' : ''}" data-btab="overview">${ICONS.pie}<span>圖表總覽</span></button>
        <button class="pill ${state.billingTab === 'details' ? 'active' : ''}" data-btab="details">${ICONS.table}<span>明細清單</span></button>
        <button class="pill ${state.billingTab === 'packages' ? 'active' : ''}" data-btab="packages">${ICONS.package}<span>計費組合</span></button>
        <button class="pill ${state.billingTab === 'orders' ? 'active' : ''}" data-btab="orders">${ICONS.receipt}<span>帳單紀錄</span></button>
        <button class="pill ${state.billingTab === 'circuit' ? 'active' : ''}" data-btab="circuit">${ICONS.zap}<span>熔斷設置</span>${cbTripped ? '<span class="pill-count">●</span>' : ''}</button>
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
            <button class="pill ${state.adminQueueFilter === 'rejected' ? 'active' : ''}" data-qfilter="rejected">${ICONS.trash}<span>已下架</span></button>
          </div>
        </div>
        ${
          state.adminQueue.length === 0
            ? `<div class="empty-state"><div class="empty-icon">${ICONS.check}</div><div class="empty-title">佇列已清空</div><div class="empty-sub">目前沒有待審核項目</div></div>`
            : `<div class="queue-list" style="margin-top:0">${state.adminQueue
                .map((f) => {
                  const flags = (() => { try { return JSON.parse(f.risk_flags || '[]'); } catch { return []; } })();
                  const cleanReason = f.moderation_reason && f.moderation_reason !== 'null' ? String(f.moderation_reason) : '';
                  const cleanSummary = formatScanSummary(f.scan_summary);
                  const isStaleScan = /正在派發|自動掃描中|手動補掃中|背景安全審核中/.test(cleanSummary)
                    && !/深度掃描通過|關鍵檔掃描通過|掃描通過|自動隔離|可疑特徵|已略過|派發失敗|掃描異常|管理員已核准/.test(cleanSummary)
                    && (Date.now() - Number(f.created_at || 0)) > 15 * 60 * 1000;
                  return `
                    <div class="queue-item">
                      <div style="flex:1;min-width:220px">
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
                          <span class="file-name">${esc(f.filename)}</span>
                          <span class="badge badge-dark">${STATUS_LABELS[f.moderation_status] || f.moderation_status}</span>
                          <span class="badge badge-outline">風險 ${Number(f.risk_score || 0)}</span>
                          ${isStaleScan ? '<span class="badge">掃描逾時，請補掃</span>' : ''}
                          ${flags.map((fl) => `<span class="badge">${CAT_LABELS[fl] || fl}</span>`).join('')}
                        </div>
                        <div class="file-sub">${esc(f.share_code)} · ${fmtBytes(f.size_bytes)} · 上傳者 ${esc(f.owner_name || '—')} · SHA256 ${esc((f.sha256 || '').slice(0, 14))}…</div>
                        ${cleanReason ? `<div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px">${esc(cleanReason)}</div>` : ''}
                        ${cleanSummary ? `<div style="font-size:12px;color:var(--muted);margin-top:3px">掃描：${esc(cleanSummary)}</div>` : ''}
                      </div>
                      <div class="row-actions">
                        ${f.moderation_status === 'rejected'
                          ? `<button class="btn btn-sm btn-primary" data-review="restore" data-fid="${esc(f.id)}">${ICONS.check}<span>一鍵還原</span></button>`
                          : `<button class="btn btn-sm btn-primary" data-inspect-file="${esc(f.id)}">${ICONS.search}<span>詳情與預覽</span></button>
                        <button class="btn btn-sm" data-rescan-file="${esc(f.id)}">${ICONS.scan}<span>補掃</span></button>
                        <button class="btn btn-sm" data-review="approve" data-fid="${esc(f.id)}">${ICONS.check}<span>核准</span></button>
                        <button class="btn btn-sm" data-review="quarantine" data-fid="${esc(f.id)}">${ICONS.lock}<span>隔離</span></button>
                        <button class="btn btn-sm" data-review="reject" data-fid="${esc(f.id)}" data-fname="${esc(f.filename)}">${ICONS.trash}<span>下架</span></button>`}
                      </div>
                    </div>`;
                })
                .join('')}</div>`
        }`;
    } else if (state.adminTab === 'reports') {
      const rptFiltered = state.adminReports.filter((r) => {
        if (state.adminReportStatus !== 'all' && r.status !== state.adminReportStatus) return false;
        if (state.adminReportCat !== 'all' && r.category !== state.adminReportCat) return false;
        if (state.adminReportSearch) {
          const q = state.adminReportSearch.toLowerCase();
          const hay = `${r.ticket_no} ${r.share_code} ${r.filename || ''} ${r.owner_name || ''} ${r.description || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      body = `
        <div class="toolbar">
          <div class="pill-bar">
            <button class="pill ${state.adminReportStatus === 'all' ? 'active' : ''}" data-rstatus="all">${ICONS.layers}<span>全部</span></button>
            <button class="pill ${state.adminReportStatus === 'open' ? 'active' : ''}" data-rstatus="open">${ICONS.alert}<span>待處理</span></button>
            <button class="pill ${state.adminReportStatus === 'reviewing' ? 'active' : ''}" data-rstatus="reviewing">${ICONS.clock}<span>審核中</span></button>
            <button class="pill ${state.adminReportStatus === 'resolved' ? 'active' : ''}" data-rstatus="resolved">${ICONS.check}<span>已處置</span></button>
            <button class="pill ${state.adminReportStatus === 'dismissed' ? 'active' : ''}" data-rstatus="dismissed">${ICONS.close}<span>已駁回</span></button>
          </div>
          <div class="input-group search-wrap">${ICONS.search}<input class="input input-icon" id="admin-rpt-search" placeholder="搜尋單號 / 檔名 / 提取碼" value="${esc(state.adminReportSearch)}" /></div>
        </div>
        <div class="toolbar" style="margin-top:-8px">
          <div class="pill-bar">
            <button class="pill ${state.adminReportCat === 'all' ? 'active' : ''}" data-rcat="all">${ICONS.flag}<span>全類別</span></button>
            <button class="pill ${state.adminReportCat === 'csam' ? 'active' : ''}" data-rcat="csam">${ICONS.shield}<span>CSAM</span></button>
            <button class="pill ${state.adminReportCat === 'political' ? 'active' : ''}" data-rcat="political">${ICONS.alert}<span>政治敏感</span></button>
            <button class="pill ${state.adminReportCat === 'copyright' ? 'active' : ''}" data-rcat="copyright">${ICONS.file}<span>版權</span></button>
            <button class="pill ${state.adminReportCat === 'malware' ? 'active' : ''}" data-rcat="malware">${ICONS.ban}<span>惡意</span></button>
            <button class="pill ${state.adminReportCat === 'other' ? 'active' : ''}" data-rcat="other">${ICONS.list}<span>其他</span></button>
          </div>
        </div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>單號</th><th>類別 / 優先級</th><th>檔案 / 上傳者</th><th>檔案狀態</th><th>舉報狀態</th><th>操作</th></tr></thead><tbody>
          ${
            rptFiltered.length === 0
              ? `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">尚無符合條件的舉報紀錄</td></tr>`
              : rptFiltered
                  .map((r) => {
                    const fState = r.file_deleted_at ? '已下架' : (STATUS_LABELS[r.moderation_status] || '未知');
                    const rState = r.status === 'open' ? '待處理' : r.status === 'reviewing' ? '審核中' : r.status === 'resolved' ? '已處置' : '已駁回';
                    return `
                      <tr>
                        <td><div class="file-sub">${esc(r.ticket_no)}</div><div class="file-sub" style="font-size:11px">${fmtDateTime(r.created_at)}</div></td>
                        <td><span class="badge ${r.category === 'csam' ? 'badge-dark' : ''}">${CAT_LABELS[r.category] || r.category}</span> <span class="file-sub">${r.priority === 'critical' ? '緊急' : r.priority === 'high' ? '高' : '一般'}</span></td>
                        <td><div style="font-weight:500">${esc(r.filename || '（檔案不存在）')}</div><div class="file-sub">${esc(r.share_code)} · ${esc(r.owner_name || '—')}${r.file_report_count > 1 ? ` · 累計 ${r.file_report_count} 次舉報` : ''}</div></td>
                        <td><span class="badge ${r.moderation_status === 'quarantined' || r.file_deleted_at ? 'badge-dark' : ''}">${fState}</span></td>
                        <td><span class="badge ${r.status === 'open' ? 'badge-outline' : ''}">${rState}</span></td>
                        <td>
                          <div class="row-actions" style="justify-content:flex-start">
                            <button class="btn btn-sm btn-primary" data-inspect-rpt="${esc(r.id)}">${ICONS.search}<span>詳情與處置</span></button>
                          </div>
                        </td>
                      </tr>`;
                  })
                  .join('')
          }
        </tbody></table></div>`;
    } else if (state.adminTab === 'csam') {
      const { incidents = [], blocklist = [], engines = [], settings: cs = {}, suspendedUsers = 0 } = state.adminCsam;
      body = `
        <div class="card" style="margin-bottom:16px">
          <div class="chart-head">
            <div class="chart-title">${ICONS.shield}<span>多層 CSAM 防護引擎狀態</span></div>
            <span class="badge badge-dark">已封鎖帳號 ${suspendedUsers}</span>
          </div>
          <div class="inspector-grid" style="margin-bottom:12px">
            ${engines.map((e) => `
              <div class="inspector-item" style="flex-direction:row;align-items:center;justify-content:space-between;gap:8px;padding:6px 4px">
                <div style="min-width:0">
                  <div style="font-size:13px;font-weight:600">${esc(e.name)}</div>
                  <div class="file-sub" style="font-size:11px">${esc(e.detail)}</div>
                </div>
                <span class="badge ${e.active ? 'badge-dark' : ''}">${e.active ? '運行中' : '待接密鑰'}</span>
              </div>`).join('')}
          </div>
          <form class="inline-form" id="csam-policy-form" style="margin-bottom:0">
            <div class="field" style="margin:0"><label>AI 圖片視覺掃描</label><select class="select" name="ai_vision_csam_enabled"><option value="1" ${(cs.ai_vision_csam_enabled ?? 1) ? 'selected' : ''}>啟用</option><option value="0" ${!(cs.ai_vision_csam_enabled ?? 1) ? 'selected' : ''}>停用</option></select></div>
            <div class="field" style="margin:0"><label>AI 文本安全模型</label><select class="select" name="ai_text_guard_enabled"><option value="1" ${(cs.ai_text_guard_enabled ?? 1) ? 'selected' : ''}>啟用</option><option value="0" ${!(cs.ai_text_guard_enabled ?? 1) ? 'selected' : ''}>停用</option></select></div>
            <div class="field" style="margin:0"><label>CSAM 帳號自動停權</label><select class="select" name="auto_suspend_csam_uploader"><option value="1" ${(cs.auto_suspend_csam_uploader ?? 1) ? 'selected' : ''}>啟用</option><option value="0" ${!(cs.auto_suspend_csam_uploader ?? 1) ? 'selected' : ''}>停用</option></select></div>
            <div class="field" style="margin:0"><label>圖片／影片先審後放</label><select class="select" name="strict_media_pre_review"><option value="0" ${!(cs.strict_media_pre_review ?? 0) ? 'selected' : ''}>關閉（AI 自動放行）</option><option value="1" ${(cs.strict_media_pre_review ?? 0) ? 'selected' : ''}>開啟（全需人工核准）</option></select></div>
            <button class="btn btn-primary" type="submit">${ICONS.check}<span>套用防護</span></button>
          </form>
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
    } else if (state.adminTab === 'payments') {
      const editing = state.adminPaymentMethods.find((m) => m.id === state.editingPaymentId) || null;
      const pcfg = state.adminPaymentConfig || {};
      body = `
        <div class="card" style="margin-bottom:16px">
          <div class="chart-head"><div class="chart-title">${ICONS.sliders}<span>付款頁顯示文案</span></div></div>
          <form class="inline-form" id="payment-config-form">
            <div class="field" style="margin:0;grid-column:span 2"><label>頂部提示文字</label><input class="input" name="header_tip" value="${esc(pcfg.header_tip || '')}" placeholder="例如：請選擇付款方式，付款時請備註訂單編號" /></div>
            <div class="field" style="margin:0;grid-column:span 2"><label>底部聯絡備註</label><input class="input" name="footer_note" value="${esc(pcfg.footer_note || '')}" placeholder="更多支付方式可聯繫 bill@wusper.com" /></div>
            <button class="btn btn-primary" type="submit">${ICONS.check}<span>儲存文案</span></button>
          </form>
        </div>

        <div class="card" style="margin-bottom:16px">
          <div class="chart-head">
            <div class="chart-title">${editing ? ICONS.sliders : ICONS.plus}<span>${editing ? `編輯付款方式：${esc(editing.name)}` : '新增付款方式（支援圖片與連結）'}</span></div>
            ${editing ? `<button class="btn btn-ghost btn-sm" id="btn-cancel-pm-edit" type="button">${ICONS.close}<span>取消編輯</span></button>` : ''}
          </div>
          <form id="payment-method-form">
            <div class="inline-form">
              <div class="field" style="margin:0"><label>方式名稱</label><input class="input" name="name" required value="${esc(editing?.name || '')}" placeholder="例如：微信支付 / FPS" /></div>
              <div class="field" style="margin:0"><label>排序（小在前）</label><input class="input" type="number" name="sort_order" value="${editing ? Number(editing.sort_order || 0) : 0}" /></div>
              <div class="field" style="margin:0"><label>狀態</label><select class="select" name="enabled"><option value="1" ${!editing || editing.enabled ? 'selected' : ''}>啟用</option><option value="0" ${editing && !editing.enabled ? 'selected' : ''}>停用</option></select></div>
            </div>
            <div class="inline-form">
              <div class="field" style="margin:0"><label>上傳收款圖片（≤ 5 MB）</label><input class="file-input-pill" type="file" name="image_file" accept="image/*" /></div>
              <div class="field" style="margin:0;grid-column:span 2"><label>或貼上圖片網址</label><input class="input" name="image_url" value="${esc(editing?.image_url || '')}" placeholder="https://..." /></div>
            </div>
            <div class="inline-form">
              <div class="field" style="margin:0;grid-column:span 2"><label>付款連結（選填）</label><input class="input" name="link_url" value="${esc(editing?.link_url || '')}" placeholder="https://pay.example.com/..." /></div>
              <div class="field" style="margin:0"><label>連結按鈕文字</label><input class="input" name="link_label" value="${esc(editing?.link_label || '前往付款')}" placeholder="前往付款" /></div>
            </div>
            <div class="field">
              <label>付款說明（選填）</label>
              <textarea class="textarea" name="description" placeholder="例如：掃碼付款時請備註訂單編號">${esc(editing?.description || '')}</textarea>
            </div>
            ${editing?.image_url ? `<div class="field"><label class="check-row"><input type="checkbox" name="clear_image" value="1" /><span>移除現有圖片</span></label></div>` : ''}
            <button class="btn btn-primary" type="submit">${editing ? ICONS.check : ICONS.plus}<span>${editing ? '儲存變更' : '新增付款方式'}</span></button>
          </form>
        </div>

        <div class="card">
          <div class="chart-head"><div class="chart-title">${ICONS.wallet}<span>已設定的付款方式 (${state.adminPaymentMethods.length})</span></div></div>
          ${
            state.adminPaymentMethods.length === 0
              ? `<div class="file-sub">尚未新增任何付款方式，新增後將自動顯示於訂單付款頁</div>`
              : `<div class="pay-methods-list">${state.adminPaymentMethods
                  .map(
                    (m) => `
                  <div class="pay-method-item">
                    <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:220px">
                      ${m.image_url ? `<img class="pay-thumb" src="${esc(m.image_url)}" alt="${esc(m.name)}" />` : `<span class="file-icon">${ICONS.wallet}</span>`}
                      <div style="min-width:0">
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                          <span class="file-name">${esc(m.name)}</span>
                          <span class="badge ${m.enabled ? 'badge-dark' : ''}">${m.enabled ? '啟用' : '停用'}</span>
                          <span class="badge">排序 ${Number(m.sort_order || 0)}</span>
                          ${m.image_url ? `<span class="badge">${ICONS.image}<span>圖片</span></span>` : ''}
                          ${m.link_url ? `<span class="badge">${ICONS.link}<span>連結</span></span>` : ''}
                        </div>
                        ${m.description ? `<div style="font-size:12.5px;color:var(--ink-soft);margin-top:3px">${esc(m.description)}</div>` : ''}
                        ${m.link_url ? `<div class="file-sub" style="margin-top:2px;overflow:hidden;text-overflow:ellipsis">${esc(m.link_url)}</div>` : ''}
                      </div>
                    </div>
                    <div class="row-actions">
                      <button class="btn btn-sm" data-edit-pm="${esc(m.id)}">${ICONS.sliders}<span>編輯</span></button>
                      <button class="btn btn-sm" data-toggle-pm="${esc(m.id)}" data-enabled="${m.enabled ? 0 : 1}">${ICONS.check}<span>${m.enabled ? '停用' : '啟用'}</span></button>
                      <button class="btn btn-sm btn-icon" data-del-pm="${esc(m.id)}" title="刪除">${ICONS.trash}</button>
                    </div>
                  </div>`
                  )
                  .join('')}</div>`
          }
        </div>`;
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
        <button class="pill ${state.adminTab === 'payments' ? 'active' : ''}" data-atab="payments">${ICONS.wallet}<span>付款頁</span></button>
        <button class="pill ${state.adminTab === 'logs' ? 'active' : ''}" data-atab="logs">${ICONS.list}<span>操作日誌</span></button>
      </div></div>
      ${body}`;
  }

  // ---------------------------------------------------------------------------
  // MODALS: STANDARD USER AUTH / REPORT / CHECKOUT
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Wusper Shield v3 — 3-Tier Risk-Adaptive (ECDSA Device Key + Cross-Layer + Mem-Hard PoW + Kinematics + SVG Wall)
  // ---------------------------------------------------------------------------
  let cachedShieldEnv = null;
  function collectShieldEnv() {
    if (cachedShieldEnv) return cachedShieldEnv;
    let renderer = 'none';
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || 'none').slice(0, 120);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {}
    const headless =
      !navigator.languages?.length ||
      (window.outerWidth === 0 && window.outerHeight === 0) ||
      Boolean(window._phantom || window.__nightmare || window.callPhantom);
    cachedShieldEnv = {
      renderer,
      webdriver: Boolean(navigator.webdriver),
      headless,
      tzOffset: new Date().getTimezoneOffset(),
      maxTouch: Number(navigator.maxTouchPoints || 0),
      hwCores: Number(navigator.hardwareConcurrency || 0),
    };
    return cachedShieldEnv;
  }

  function saveShieldTrust(tok) {
    if (!tok) return;
    try { sessionStorage.setItem('wd_shield_trust', tok); } catch {}
  }

  function getShieldTrust() {
    try { return sessionStorage.getItem('wd_shield_trust') || ''; } catch { return ''; }
  }

  // Non-extractable WebCrypto ECDSA P-256 device key stored in IndexedDB (graceful fallback if unavailable)
  let _shieldDevKeyPromise = null;
  function bytesToB64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function openShieldKeyDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('no_idb'));
      const req = indexedDB.open('wusper_shield_v3', 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('keys')) req.result.createObjectStore('keys');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('idb_err'));
    });
  }
  async function getOrCreateShieldDeviceKey() {
    if (_shieldDevKeyPromise) return _shieldDevKeyPromise;
    _shieldDevKeyPromise = (async () => {
      if (!crypto?.subtle?.generateKey) return null;
      try {
        const db = await openShieldKeyDb();
        const existing = await new Promise((resolve) => {
          const tx = db.transaction('keys', 'readonly');
          const req = tx.objectStore('keys').get('dev_ecdsa_v3');
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
        if (existing?.privateKey && existing?.publicJwk?.x && existing?.publicJwk?.y) {
          return existing;
        }
        const kp = await crypto.subtle.generateKey(
          { name: 'ECDSA', namedCurve: 'P-256' },
          false,
          ['sign', 'verify']
        );
        const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
        const rec = {
          privateKey: kp.privateKey,
          publicJwk: { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y },
        };
        await new Promise((resolve) => {
          const tx = db.transaction('keys', 'readwrite');
          tx.objectStore('keys').put(rec, 'dev_ecdsa_v3');
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
        return rec;
      } catch {
        return null;
      }
    })();
    return _shieldDevKeyPromise;
  }
  async function signShieldDeviceMsg(msg) {
    const dev = await getOrCreateShieldDeviceKey();
    if (!dev?.privateKey) return null;
    try {
      const sigBuf = await crypto.subtle.sign(
        { name: 'ECDSA', hash: 'SHA-256' },
        dev.privateKey,
        new TextEncoder().encode(msg)
      );
      return {
        devicePub: dev.publicJwk,
        deviceSig: bytesToB64Url(new Uint8Array(sigBuf)),
      };
    } catch {
      return null;
    }
  }

  // Compact synchronous SHA-256 + 1 MB Memory-Hard Scratchpad (zero-IPC, zero-lag PoW)
  const SHA_K = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
  ]);
  const SHA_W = new Uint32Array(64);
  const SHA_BLOCK = new Uint8Array(64);
  function fastSha256FirstWord(asciiStr) {
    const len = asciiStr.length;
    SHA_BLOCK.fill(0);
    for (let i = 0; i < len; i++) SHA_BLOCK[i] = asciiStr.charCodeAt(i);
    SHA_BLOCK[len] = 0x80;
    const bitLen = len * 8;
    SHA_BLOCK[60] = (bitLen >>> 24) & 0xff;
    SHA_BLOCK[61] = (bitLen >>> 16) & 0xff;
    SHA_BLOCK[62] = (bitLen >>> 8) & 0xff;
    SHA_BLOCK[63] = bitLen & 0xff;
    for (let i = 0; i < 16; i++) {
      SHA_W[i] = (SHA_BLOCK[i * 4] << 24) | (SHA_BLOCK[i * 4 + 1] << 16) | (SHA_BLOCK[i * 4 + 2] << 8) | SHA_BLOCK[i * 4 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const w15 = SHA_W[i - 15], w2 = SHA_W[i - 2];
      const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
      const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
      SHA_W[i] = (SHA_W[i - 16] + s0 + SHA_W[i - 7] + s1) | 0;
    }
    let a = 0x6a09e667, b = 0xbb67ae85, c = 0x3c6ef372, d = 0xa54ff53a;
    let e = 0x510e527f, f = 0x9b05688c, g = 0x1f83d9ab, h = 0x5be0cd19;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA_K[i] + SHA_W[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0;
      d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    return (0x6a09e667 + a) >>> 0;
  }

  function buildShieldScratchpadClient(cid, words) {
    const pad = new Uint32Array(words);
    let s = 0x811c9dc5;
    for (let i = 0; i < cid.length; i++) {
      s ^= cid.charCodeAt(i);
      s = Math.imul(s, 0x01000193) >>> 0;
    }
    for (let i = 0; i < words; i++) {
      s = (s + 0x9e3779b9) >>> 0;
      let z = s;
      z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
      z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
      pad[i] = (z ^ (z >>> 16)) >>> 0;
    }
    return pad;
  }

  function mixShieldMemTagClient(pad, nonceNum, rounds) {
    const mask = pad.length - 1;
    let acc = (nonceNum ^ 0xa5a5a5a5) >>> 0;
    for (let r = 0; r < rounds; r++) {
      const idx = (acc ^ Math.imul(r + 1, 0x9e3779b1)) & mask;
      acc = (Math.imul(acc ^ pad[idx], 0x45d9f3b) + (idx << 3)) >>> 0;
    }
    return acc >>> 0;
  }

  async function solvePowClient(cid, bits, memWords = 0, memRounds = 16) {
    if (!bits || bits <= 0) return '0';
    const shift = 32 - bits;
    const pad = memWords > 0 ? buildShieldScratchpadClient(cid, memWords) : null;
    let nonce = 0;
    while (nonce < 5000000) {
      const end = nonce + (pad ? 1024 : 2048);
      if (pad) {
        for (; nonce < end; nonce++) {
          const memTag = mixShieldMemTagClient(pad, nonce, memRounds);
          if ((fastSha256FirstWord(`${cid}:${nonce}:${memTag}`) >>> shift) === 0) return String(nonce);
        }
      } else {
        for (; nonce < end; nonce++) {
          if ((fastSha256FirstWord(`${cid}:${nonce}`) >>> shift) === 0) return String(nonce);
        }
      }
      await new Promise((r) => setTimeout(r, 0));
    }
    throw new Error('驗證逾時，請重試');
  }

  function mountShieldWidget(containerEl, { action, shareCode = '', onVerified, onError }) {
    let solvedToken = '';
    let challengeData = null;
    let powNonce = '';
    let pendingSlider = null;

    function draw(mode, statusText, showInteractive = false) {
      const boxHtml =
        mode === 'spinning'
          ? '<div class="shield-sq-spinner"></div>'
          : mode === 'verified'
          ? `<div class="shield-sq-done">${ICONS.check}</div>`
          : '<div class="shield-sq-idle"></div>';

      const needVisual = Boolean(showInteractive && challengeData?.requireVisual && challengeData?.svgChallenge);
      const needSlider = Boolean(showInteractive && challengeData?.interactive);

      containerEl.innerHTML = `
        <div class="shield-widget ${mode === 'verified' ? 'verified' : ''}">
          <div class="shield-top">
            <div class="shield-left">
              <div class="shield-box">${boxHtml}</div>
              <div class="shield-status-text">${esc(statusText)}</div>
            </div>
            <div class="shield-brand">
              <div class="shield-brand-row">${ICONS.shield}<span>Wusper Shield</span></div>
              <div class="shield-brand-sub">${mode === 'error' ? '<button type="button" class="btn btn-ghost btn-sm" id="shield-retry" style="height:20px;padding:0 6px;font-size:11px">重試</button>' : '隱私安全驗證'}</div>
            </div>
          </div>
          ${needVisual ? `
            <div class="shield-visual-wrap">
              <div class="shield-svg-box">${challengeData.svgChallenge}</div>
              <div class="shield-visual-row">
                <input type="text" id="shield-visual-input" class="input shield-visual-input" maxlength="6" autocomplete="off" spellcheck="false" placeholder="輸入上方 4 位驗證碼" />
                <button type="button" class="btn btn-ghost btn-sm" id="shield-visual-refresh">換一張</button>
              </div>
            </div>` : ''}
          ${needSlider ? `
            <div class="shield-slide-wrap">
              <div class="shield-track" id="shield-track">
                <div class="shield-target-zone" style="left:calc(${challengeData.targetPct}% - 18px)"></div>
                <div class="shield-track-hint">${needVisual ? '輸入驗證碼後，拖動方塊對齊虛線框' : '拖動黑色方塊對齊虛線框'}</div>
                <div class="shield-thumb" id="shield-thumb">${ICONS.shield}</div>
              </div>
            </div>` : ''}
        </div>`;

      const retryBtn = containerEl.querySelector('#shield-retry');
      if (retryBtn) retryBtn.onclick = () => start();

      const refreshBtn = containerEl.querySelector('#shield-visual-refresh');
      if (refreshBtn) refreshBtn.onclick = () => start();

      if (needSlider) {
        bindSlider(needVisual);
      }
    }

    async function submitVerification(extraPayload = {}) {
      draw('spinning', '正在核驗安全憑證…', false);
      try {
        const minSpin = new Promise((r) => setTimeout(r, 260));
        const devProof = await signShieldDeviceMsg(`verify:${challengeData.cid}:${powNonce}`);
        const [vRes] = await Promise.all([
          api('/api/shield/verify', {
            method: 'POST',
            body: JSON.stringify({
              challengeToken: challengeData.challengeToken,
              nonce: powNonce,
              webdriver: Boolean(navigator.webdriver),
              ...(devProof || {}),
              ...extraPayload,
            }),
          }),
          minSpin,
        ]);
        solvedToken = vRes.shieldToken;
        saveShieldTrust(vRes.trustToken);
        draw('verified', '已通過安全驗證', false);
        onVerified?.(solvedToken);
      } catch (err) {
        draw('error', err.message || '驗證未通過', false);
        onError?.(err);
      }
    }

    function bindSlider(needVisual) {
      const track = containerEl.querySelector('#shield-track');
      const thumb = containerEl.querySelector('#shield-thumb');
      const visInput = containerEl.querySelector('#shield-visual-input');
      if (!track || !thumb) return;
      let dragging = false;
      let startX = 0;
      let startTs = 0;
      let curLeft = 3;
      let trail = [];
      let untrustedCount = 0;

      const maxLeft = () => Math.max(10, track.clientWidth - thumb.offsetWidth - 3);

      const pushSample = (e, xPx) => {
        if (e && e.isTrusted === false) untrustedCount++;
        if (trail.length < 60) {
          trail.push([Math.max(0, Math.round(performance.now() - startTs)), Math.round(xPx), Math.round(e?.clientY || 0)]);
        }
      };

      const onMove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        curLeft = Math.max(3, Math.min(maxLeft(), 3 + dx));
        thumb.style.left = curLeft + 'px';
        pushSample(e, curLeft);
      };

      const onEnd = async (e) => {
        if (!dragging) return;
        dragging = false;
        pushSample(e, curLeft);
        const dragMs = Math.round(performance.now() - startTs);
        const centerPct = ((curLeft + thumb.offsetWidth / 2) / track.clientWidth) * 100;
        const visualAnswer = visInput ? String(visInput.value || '').trim() : '';
        if (needVisual && visualAnswer.length < 4) {
          curLeft = 3;
          thumb.style.left = '3px';
          if (visInput) {
            visInput.focus();
            visInput.classList.add('shield-input-err');
            setTimeout(() => visInput.classList.remove('shield-input-err'), 600);
          }
          toast('請先輸入上方 4 位圖形驗證碼再拖動滑塊', 'error');
          return;
        }
        pendingSlider = {
          dragPct: Math.round(centerPct),
          dragMs,
          trail,
          untrustedCount,
          visualAnswer,
        };
        await submitVerification(pendingSlider);
      };

      thumb.onpointerdown = (e) => {
        e.preventDefault();
        if (e.isTrusted === false) untrustedCount++;
        dragging = true;
        startX = e.clientX;
        startTs = performance.now();
        trail = [[0, Math.round(curLeft), Math.round(e.clientY || 0)]];
        thumb.setPointerCapture?.(e.pointerId);
      };
      thumb.onpointermove = (e) => onMove(e);
      thumb.onpointerup = (e) => onEnd(e);
      thumb.onpointercancel = (e) => onEnd(e);
    }

    async function start() {
      solvedToken = '';
      pendingSlider = null;
      draw('spinning', '正在驗證您不是機器人…', false);
      try {
        const minSpin = new Promise((r) => setTimeout(r, 180));
        challengeData = await api('/api/shield/challenge', {
          method: 'POST',
          body: JSON.stringify({ action, shareCode, env: collectShieldEnv() }),
        });
        powNonce = await solvePowClient(
          challengeData.cid,
          challengeData.bits,
          challengeData.memWords || 0,
          challengeData.memRounds || 16
        );
        await minSpin;

        if (challengeData.interactive || challengeData.requireVisual) {
          const promptText = challengeData.requireVisual
            ? '請輸入圖形驗證碼並拖動方塊'
            : '請拖動方塊完成人機驗證';
          draw('idle', promptText, true);
          return;
        }

        await submitVerification({});
      } catch (err) {
        draw('error', err.message || '安全驗證失敗', false);
        onError?.(err);
      }
    }

    start();
    return {
      getToken: () => solvedToken,
      reset: () => start(),
    };
  }

  async function requestShieldTokenModal(action, shareCode = '') {
    if (action === 'upload' || action === 'download') {
      const trustToken = getShieldTrust();
      if (trustToken) {
        try {
          const env = collectShieldEnv();
          const fpTs = Date.now();
          const normCode = String(shareCode || '').trim().toUpperCase().slice(0, 16);
          const devProof = await signShieldDeviceMsg(`fp:${action}:${normCode}:${fpTs}`);
          const fp = await api('/api/shield/fast-pass', {
            method: 'POST',
            body: JSON.stringify({
              trustToken,
              action,
              shareCode: normCode,
              renderer: env.renderer,
              fpTs,
              deviceSig: devProof?.deviceSig || '',
            }),
          });
          if (fp?.ok && fp.shieldToken) return fp.shieldToken;
        } catch (err) {
          if (String(err?.message || '').includes('頻繁') || String(err?.message || '').includes('秒後重試')) throw err;
        }
      }
    }
    return new Promise((resolve, reject) => {
      modalRoot.innerHTML = `
        <div class="modal-card" style="max-width:390px">
          <div class="modal-head">
            <div class="modal-title">${ICONS.shield}<span>安全驗證</span></div>
            <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
          </div>
          <div id="shield-modal-slot"></div>
        </div>`;
      clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
      let settled = false;
      document.getElementById('modal-close').onclick = () => {
        if (!settled) { settled = true; closeModal(); reject(new Error('已取消驗證')); }
      };
      mountShieldWidget(document.getElementById('shield-modal-slot'), {
        action,
        shareCode,
        onVerified: (tok) => {
          if (settled) return;
          settled = true;
          setTimeout(() => { closeModal(); resolve(tok); }, 180);
        },
      });
    });
  }

  function openAuthModal(mode = 'login') {
    stopEmailVerifyPoll();
    const isReg = mode === 'register';
    const VERIFY_EMAIL = 'Verify-human@wusper.com';
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <div class="modal-title">${isReg ? ICONS.userPlus : ICONS.login}<span>${isReg ? '註冊帳號' : '登入帳號'}</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>
        <form id="auth-form">
          <div class="field"><label>帳號名稱</label><input class="input" id="auth-username" name="username" required minlength="2" maxlength="40" placeholder="輸入使用者名稱" /></div>
          ${isReg ? `
            <div class="email-verify-card" id="email-verify-card">
              <div class="ev-head">
                <div class="ev-title">${ICONS.mail}<span>個人郵箱真人驗證</span></div>
                <span class="badge" id="ev-badge">待驗證</span>
              </div>
              <div class="ev-rows" id="ev-rows">
                <div class="ev-row">
                  <span class="ev-row-label">寄送至</span>
                  <span class="ev-row-val">${VERIFY_EMAIL}</span>
                  <button type="button" class="btn btn-sm" id="btn-copy-verify-email" style="height:24px;padding:0 8px;font-size:11px">複製</button>
                </div>
                <div class="ev-row">
                  <span class="ev-row-label">郵件標題</span>
                  <span class="ev-row-val" id="ev-subject-preview">請先輸入上方帳號名稱</span>
                  <button type="button" class="btn btn-sm" id="btn-copy-verify-subj" style="height:24px;padding:0 8px;font-size:11px">複製</button>
                </div>
              </div>
              <div class="ev-hint" id="ev-hint">請使用<strong>個人郵箱</strong>（Gmail、iCloud、Outlook、QQ、163、Yahoo、Proton 等，<strong>不允許自訂域名郵箱</strong>）發信至上方地址，郵件標題必須完全為您正在註冊的用戶名稱；<strong>單個電郵地址僅能驗證一個註冊</strong>。</div>
              <div id="ev-verified-box" class="ev-status-ok hidden"></div>
              <div id="ev-warn-box" class="ev-status-warn hidden"></div>
              <div class="ev-actions" id="ev-actions">
                <a class="btn" id="btn-open-mailto" href="mailto:${VERIFY_EMAIL}">${ICONS.mail}<span>開啟郵件寄送</span></a>
                <button type="button" class="btn" id="btn-check-ev">${ICONS.refresh}<span>檢查驗證狀態</span></button>
              </div>
            </div>` : ''}
          <div class="field"><label>密碼</label><input class="input" type="password" name="password" required minlength="8" maxlength="200" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="${isReg ? '至少 8 個字元' : '輸入密碼'}" /></div>
          <div id="auth-shield-slot"></div>
          <button class="btn btn-primary btn-block" id="auth-submit-btn" type="submit" disabled style="margin-top:6px">${isReg ? ICONS.userPlus : ICONS.login}<span>${isReg ? '建立帳號' : '立即登入'}</span></button>
        </form>
        <div class="auth-sep">或</div>
        <button class="btn btn-block" type="button" id="btn-google">${ICONS.google}<span>使用 Google 登入</span></button>
        <div style="margin-top:14px;text-align:center">
          <button class="btn btn-ghost btn-sm" type="button" id="auth-switch">${isReg ? ICONS.login : ICONS.userPlus}<span>${isReg ? '已有帳號？前往登入' : '沒有帳號？立即註冊'}</span></button>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');

    document.getElementById('modal-close').onclick = () => closeModal();
    document.getElementById('btn-google').onclick = () => { location.href = '/api/auth/google/start'; };
    document.getElementById('auth-switch').onclick = () => openAuthModal(isReg ? 'login' : 'register');

    const submitBtn = document.getElementById('auth-submit-btn');
    let shieldReady = false;
    let emailVerified = !isReg;
    let verifiedUsername = '';

    const syncSubmitBtn = () => {
      if (!submitBtn) return;
      submitBtn.disabled = !(shieldReady && emailVerified);
    };

    if (isReg) {
      const userInput = document.getElementById('auth-username');
      const cardEl = document.getElementById('email-verify-card');
      const badgeEl = document.getElementById('ev-badge');
      const subjEl = document.getElementById('ev-subject-preview');
      const mailtoEl = document.getElementById('btn-open-mailto');
      const checkBtn = document.getElementById('btn-check-ev');
      const okBox = document.getElementById('ev-verified-box');
      const warnBox = document.getElementById('ev-warn-box');
      const copyEmailBtn = document.getElementById('btn-copy-verify-email');
      const copySubjBtn = document.getElementById('btn-copy-verify-subj');

      const updateSubjectPreview = () => {
        const u = (userInput?.value || '').trim();
        if (subjEl) subjEl.textContent = u || '請先輸入上方帳號名稱';
        if (mailtoEl) {
          mailtoEl.href = u
            ? `mailto:${VERIFY_EMAIL}?subject=${encodeURIComponent(u)}`
            : `mailto:${VERIFY_EMAIL}`;
        }
        if (u !== verifiedUsername) {
          emailVerified = false;
          verifiedUsername = '';
          cardEl?.classList.remove('verified');
          if (badgeEl) { badgeEl.textContent = '待驗證'; badgeEl.className = 'badge'; }
          okBox?.classList.add('hidden');
          warnBox?.classList.add('hidden');
          syncSubmitBtn();
        }
      };

      const checkEmailStatus = async (manual = false) => {
        const u = (userInput?.value || '').trim();
        if (u.length < 2) {
          if (manual) toast('請先輸入至少 2 個字元的帳號名稱');
          return;
        }
        if (manual && checkBtn) { checkBtn.classList.add('is-spinning'); checkBtn.disabled = true; }
        try {
          const res = await api(`/api/auth/email-verify/status?username=${encodeURIComponent(u)}`);
          if ((userInput?.value || '').trim() !== u) return;
          if (res.usernameTaken) {
            emailVerified = false;
            verifiedUsername = '';
            cardEl?.classList.remove('verified');
            if (badgeEl) { badgeEl.textContent = '名稱已佔用'; badgeEl.className = 'badge badge-dark'; }
            if (warnBox) { warnBox.textContent = '此帳號名稱已被使用，請更換其他名稱後再寄信驗證'; warnBox.classList.remove('hidden'); }
            okBox?.classList.add('hidden');
          } else if (res.verified) {
            emailVerified = true;
            verifiedUsername = u;
            cardEl?.classList.add('verified');
            if (badgeEl) { badgeEl.textContent = '已驗證'; badgeEl.className = 'badge badge-dark'; }
            if (okBox) {
              okBox.innerHTML = `<div class="shield-sq-done">${ICONS.check}</div><span>已收到個人郵箱驗證（${esc(res.maskedEmail || '個人郵箱')}）</span>`;
              okBox.classList.remove('hidden');
            }
            warnBox?.classList.add('hidden');
            if (manual) toast('個人郵箱驗證已通過');
          } else {
            emailVerified = false;
            verifiedUsername = '';
            cardEl?.classList.remove('verified');
            if (badgeEl) { badgeEl.textContent = '等待收信'; badgeEl.className = 'badge'; }
            okBox?.classList.add('hidden');
            warnBox?.classList.add('hidden');
            if (manual) toast('尚未收到對應的個人郵箱驗證信，請確認收件地址與標題完全相符');
          }
          syncSubmitBtn();
        } catch (err) {
          if (manual) toast(err.message);
        } finally {
          if (manual && checkBtn) { checkBtn.classList.remove('is-spinning'); checkBtn.disabled = false; }
        }
      };

      userInput?.addEventListener('input', updateSubjectPreview);
      if (copyEmailBtn) {
        copyEmailBtn.onclick = () => {
          flashCopiedBtn(copyEmailBtn);
          navigator.clipboard?.writeText(VERIFY_EMAIL).then(() => toast('已複製收件地址'), () => toast(VERIFY_EMAIL));
        };
      }
      if (copySubjBtn) {
        copySubjBtn.onclick = () => {
          const u = (userInput?.value || '').trim();
          if (!u) return toast('請先輸入帳號名稱');
          flashCopiedBtn(copySubjBtn);
          navigator.clipboard?.writeText(u).then(() => toast('已複製郵件標題（用戶名稱）'), () => toast(u));
        };
      }
      if (checkBtn) checkBtn.onclick = () => checkEmailStatus(true);
      emailVerifyPollTimer = setInterval(() => {
        if (!emailVerified && (userInput?.value || '').trim().length >= 2) {
          checkEmailStatus(false);
        }
      }, 3000);
    }

    const shieldCtrl = mountShieldWidget(document.getElementById('auth-shield-slot'), {
      action: isReg ? 'register' : 'login',
      onVerified: () => { shieldReady = true; syncSubmitBtn(); },
      onError: () => { shieldReady = false; syncSubmitBtn(); },
    });
    document.getElementById('auth-form').onsubmit = async (e) => {
      e.preventDefault();
      const shieldToken = shieldCtrl.getToken();
      if (!shieldToken) return toast('請先完成安全驗證');
      if (isReg && !emailVerified) return toast('請先完成個人郵箱真人驗證');
      const fd = new FormData(e.target);
      try {
        const res = await api(isReg ? '/api/auth/register' : '/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username: fd.get('username'), password: fd.get('password'), shieldToken }),
        });
        setAuth(res.user, res.token);
        if (res.user?.role === 'admin') await checkAdminStatus();
        closeModal();
        toast(isReg ? '註冊並登入成功' : '登入成功');
        await Promise.all([loadFiles(), loadBilling(), loadNotifications()]);
        render();
      } catch (err) {
        toast(err.message);
        shieldReady = false;
        syncSubmitBtn();
        shieldCtrl.reset();
      }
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
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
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

  function formatFooterNoteHtml(raw) {
    const text = esc(raw || '更多支付方式可聯繫 bill@wusper.com');
    return text.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '<a href="mailto:$1">$1</a>');
  }

  function renderOrderDetail(order, note) {
    if (!order) return;
    const pending = order.status === 'pending';
    const methods = state.paymentMethods || [];
    const activePm = methods.find((m) => m.id === state.selectedPaymentId) || methods[0] || null;
    const pcfg = state.paymentConfig || {};
    const defaultNote = order.item_type === 'prepaid'
      ? '請於 2 小時內完成付款，微信支付備註請寫訂單號以幫助確認。'
      : '請於 2 小時內完成付款，微信支付備註請寫訂單號以幫助確認。';

    let pendingBlock = '';
    if (pending && methods.length > 0 && activePm) {
      pendingBlock = `
        <div style="margin-top:14px">
          ${pcfg.header_tip ? `<div class="file-sub" style="margin-bottom:8px">${esc(pcfg.header_tip)}</div>` : ''}
          ${methods.length > 1 ? `<div class="pay-switcher">${methods.map((m) => `<button type="button" class="pill ${m.id === activePm.id ? 'active' : ''}" data-pick-pm="${esc(m.id)}">${ICONS.wallet}<span>${esc(m.name)}</span></button>`).join('')}</div>` : ''}
          <div class="pay-modal-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div style="display:flex;align-items:center;gap:8px;font-weight:600">${ICONS.wallet}<span>${esc(activePm.name)}</span></div>
              <span class="badge badge-dark">2 小時內有效</span>
            </div>
            <div class="wechat-remark-tip">
              <span>微信支付備註請寫訂單號以幫助確認</span>
              <button type="button" class="btn btn-sm" id="btn-copy-orderno">${ICONS.link}<span>複製單號</span></button>
            </div>
            ${activePm.description ? `<div style="font-size:13px;color:var(--ink-soft);line-height:1.55;white-space:pre-wrap">${esc(activePm.description)}</div>` : ''}
            ${activePm.image_url ? `<div class="pay-modal-img-wrap"><img class="pay-modal-img" src="${esc(activePm.image_url)}" alt="${esc(activePm.name)}" /></div>` : `<div class="file-sub" style="text-align:center;padding:10px 0">收款碼尚未設定，請於管理員面板「付款頁」上傳</div>`}
            ${activePm.link_url ? `<a class="btn btn-primary btn-block" href="${esc(activePm.link_url)}" target="_blank" rel="noopener noreferrer">${ICONS.link}<span>${esc(activePm.link_label || '前往付款')}</span></a>` : ''}
          </div>
        </div>`;
    } else if (pending) {
      pendingBlock = `<div class="card card-subtle">
        <div style="font-weight:600;font-size:14px;margin-bottom:6px">暫無可用收款方式</div>
        <div style="font-size:13px;color:var(--ink-soft);line-height:1.55">${esc(note || defaultNote)}</div>
      </div>`;
    } else {
      pendingBlock = `<div class="file-sub">${order.status === 'cancelled' ? '此訂單已取消。' : order.item_type === 'prepaid' ? '此筆預充值已完成支付並入帳。' : '此訂單已完成支付。'}</div>`;
    }

    modalRoot.innerHTML = `
      <div class="modal-card order-detail-card">
        <div class="modal-head"><div class="modal-title">${ICONS.receipt}<span>訂單詳情</span></div><button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button></div>
        <div class="checkout-summary">
          <div class="checkout-row"><span>訂單編號</span><span class="file-sub">${esc(order.order_no)}</span></div>
          <div class="checkout-row"><span>類型</span><span>${esc(orderTypeLabel(order.item_type))}</span></div>
          <div class="checkout-row"><span>項目</span><span>${esc(order.item_name)}</span></div>
          <div class="checkout-row"><span>項目代碼</span><span class="file-sub">${esc(order.item_code || '—')}</span></div>
          <div class="checkout-row checkout-total"><span>金額</span><span>¥${Number(order.amount_cny).toFixed(2)} CNY</span></div>
          <div class="checkout-row"><span>支付方式</span><span>${esc(activePm ? activePm.name : paymentMethodLabel(order.payment_method))}</span></div>
          <div class="checkout-row"><span>狀態</span><span class="badge ${order.status === 'paid' ? 'badge-dark' : ''}">${esc(orderStatusLabel(order.status))}</span></div>
          ${renderRelatedFile(order)}
          <div class="checkout-row"><span>建立時間</span><span>${esc(fmtOrderTime(order.created_at))}</span></div>
          <div class="checkout-row"><span>支付時間</span><span>${esc(fmtOrderTime(order.paid_at))}</span></div>
        </div>
        ${pendingBlock}
        <button class="btn btn-block" id="btn-order-close" type="button" style="margin-top:14px">關閉</button>
        <div class="pay-note">${formatFooterNoteHtml(pcfg.footer_note)}</div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('btn-order-close').onclick = closeModal;
    const btnCopyOrd = document.getElementById('btn-copy-orderno');
    if (btnCopyOrd) {
      btnCopyOrd.onclick = () => {
        navigator.clipboard?.writeText(order.order_no).then(() => toast('已複製訂單號'), () => toast(order.order_no));
      };
    }
    modalRoot.querySelectorAll('[data-pick-pm]').forEach((btn) => {
      btn.onclick = () => {
        state.selectedPaymentId = btn.dataset.pickPm;
        renderOrderDetail(order, note);
      };
    });
  }

  function findCachedOrder(orderNo) {
    const b = state.billing;
    if (!b) return null;
    return (b.orders || []).find((o) => o.order_no === orderNo) || (b.prepaid?.recent || []).find((o) => o.order_no === orderNo) || null;
  }

  async function openOrderByNo(orderNo) {
    const cached = findCachedOrder(orderNo);
    await loadPaymentMethods();
    try {
      const res = await api(`/api/orders/${encodeURIComponent(orderNo)}`);
      renderOrderDetail(res.order);
    } catch (err) {
      if (cached) renderOrderDetail(cached);
      else toast(err.message);
    }
  }

  async function showCreatedOrder(res, note) {
    try { await Promise.all([loadBilling(), loadPaymentMethods()]); } catch {}
    if (state.view === 'billing') render();
    renderOrderDetail(res.order, note || res.payment?.note || res.quote?.note);
  }

  function showOrderLoadingModal(label = '正在建立訂單…') {
    modalRoot.innerHTML = `
      <div class="modal-card order-loading-card">
        <div class="spinner"></div>
        <div style="font-weight:600;font-size:15px">${esc(label)}</div>
        <div class="file-sub">請稍候，切勿重複點擊</div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
  }

  async function openCheckout(itemType, itemCode, amountCny, paymentMethod) {
    if (state.creatingOrder) return;
    state.creatingOrder = true;
    showOrderLoadingModal(paymentMethod === 'balance' ? '正在從帳戶餘額扣款…' : '正在建立訂單…');
    try {
      const res = await api('/api/orders', { method: 'POST', body: JSON.stringify({ itemType, itemCode, amountCny, paymentMethod }) });
      if (res.paidByBalance) {
        closeModal();
        toast(itemType === 'package' ? '已使用帳戶餘額購買，組合立即生效' : '已從帳戶餘額扣除超額費用');
        await loadBilling();
        if (state.view === 'billing') render();
      } else {
        await showCreatedOrder(res);
      }
    } catch (err) {
      closeModal();
      toast(err.message);
    } finally {
      state.creatingOrder = false;
    }
  }

  function openPackagePayPicker(packCode) {
    const b = state.billing;
    const pack = (b?.catalog || []).find((p) => p.code === packCode);
    if (!pack) return openCheckout('package', packCode, undefined, 'online');
    const bal = Number(b?.balance?.availableCny || 0);
    const enough = bal >= pack.priceCny;
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <div class="modal-title">${ICONS.package}<span>選擇購買方式</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>
        <div class="checkout-summary">
          <div class="checkout-row"><span>組合名稱</span><span style="font-weight:600">${esc(pack.name)}</span></div>
          <div class="checkout-row"><span>額度內容</span><span>${pack.uploads} 次 / ${Math.round(pack.bytesLimit / (1024 ** 3))} GB / ${pack.validDays} 天</span></div>
          <div class="checkout-row checkout-total"><span>應付金額</span><span>¥${Number(pack.priceCny).toFixed(2)} CNY</span></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <button type="button" class="pay-choice-btn ${enough ? 'pay-choice-primary' : ''}" id="btn-pay-balance" ${enough ? '' : 'disabled'}>
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.wallet}
              <div>
                <div style="font-weight:600;font-size:14px">使用帳戶餘額購買</div>
                <div style="font-size:12px;opacity:0.8">目前餘額 ¥${bal.toFixed(2)}${enough ? ' · 立即生效' : ' · 餘額不足'}</div>
              </div>
            </div>
            ${ICONS.check}
          </button>
          <button type="button" class="pay-choice-btn" id="btn-pay-online">
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.link}
              <div>
                <div style="font-weight:600;font-size:14px">使用付款方式支付</div>
                <div style="font-size:12px;color:var(--muted)">建立訂單並使用微信支付等收款方式</div>
              </div>
            </div>
            ${ICONS.upload}
          </button>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('btn-pay-balance').onclick = () => openCheckout('package', packCode, pack.priceCny, 'balance');
    document.getElementById('btn-pay-online').onclick = () => openCheckout('package', packCode, pack.priceCny, 'online');
  }

  async function openRetain(fileId) {
    if (state.creatingOrder) return;
    state.creatingOrder = true;
    showOrderLoadingModal('正在建立保留訂單…');
    try {
      const res = await api(`/api/files/${fileId}/retain`, { method: 'POST' });
      await showCreatedOrder(res, res.quote?.note || res.payment?.note);
      if (res.alreadyPending) toast('此檔案已有一筆待支付的保留訂單');
    } catch (err) {
      closeModal();
      toast(err.message);
    } finally {
      state.creatingOrder = false;
    }
  }


  let activePreviewBlobUrl = '';

  function revokePreviewBlob() {
    if (activePreviewBlobUrl) {
      URL.revokeObjectURL(activePreviewBlobUrl);
      activePreviewBlobUrl = '';
    }
  }

  function adminFetchHeaders() {
    const h = {};
    if (state.adminToken) h['X-Admin-Token'] = state.adminToken;
    if (state.token) h['Authorization'] = `Bearer ${state.token}`;
    return h;
  }


  function bindSecurePreviewControls({ fileId, filename, mimeType, isSensitive }) {
    const btnPreview = document.getElementById('btn-load-preview');
    if (btnPreview && fileId) {
      btnPreview.onclick = async () => {
        const stage = document.getElementById('preview-stage');
        stage.innerHTML = '<div class="file-sub">載入中…</div>';
        try {
          const resp = await fetch(`/api/admin/files/${encodeURIComponent(fileId)}/preview`, { headers: adminFetchHeaders() });
          if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.error || '無法載入預覽');
          }
          const mime = (resp.headers.get('Content-Type') || mimeType || '').toLowerCase();
          revokePreviewBlob();
          if (mime.startsWith('text/') || mime.includes('json') || mime.includes('xml') || /\.(txt|md|json|csv|log|html|xml)$/i.test(filename || '')) {
            const txt = (await resp.text()).slice(0, 65536);
            stage.innerHTML = `<pre class="preview-text">${esc(txt)}</pre>`;
          } else {
            const blob = await resp.blob();
            activePreviewBlobUrl = URL.createObjectURL(blob);
            if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac)$/i.test(filename || '')) {
              stage.innerHTML = `<audio class="preview-audio" controls src="${activePreviewBlobUrl}"></audio>`;
            } else if (mime.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(filename || '')) {
              stage.innerHTML = `<video class="preview-video" controls src="${activePreviewBlobUrl}"></video>`;
            } else if (mime.startsWith('image/')) {
              stage.innerHTML = `
                <img class="preview-media-img ${isSensitive ? 'blurred' : ''}" id="preview-img-el" src="${activePreviewBlobUrl}" alt="${esc(filename)}" />
                ${isSensitive ? `<button type="button" class="btn btn-sm" id="btn-unblur-img">${ICONS.search}<span>切換模糊遮罩</span></button>` : ''}`;
              const unblur = document.getElementById('btn-unblur-img');
              if (unblur) unblur.onclick = () => document.getElementById('preview-img-el')?.classList.toggle('blurred');
            } else if (mime.includes('pdf')) {
              stage.innerHTML = `<iframe src="${activePreviewBlobUrl}" style="width:100%;height:300px;border:1px solid var(--border);border-radius:10px"></iframe>`;
            } else {
              stage.innerHTML = `<div class="file-sub">此檔案格式（${esc(mime || 'binary')}）不支援內嵌預覽，請點擊「下載檢視」</div>`;
            }
          }
        } catch (err) {
          stage.innerHTML = `<div class="file-sub">${esc(err.message)}</div>`;
        }
      };
    }

    const btnAdminDl = document.getElementById('btn-admin-dl-file');
    if (btnAdminDl && fileId) {
      btnAdminDl.onclick = async () => {
        try {
          const resp = await fetch(`/api/admin/files/${encodeURIComponent(fileId)}/preview?download=1`, { headers: adminFetchHeaders() });
          if (!resp.ok) throw new Error('下載失敗');
          const blob = await resp.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename || 'file';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        } catch (err) { toast(err.message); }
      };
    }
  }

  function openQueueFileDetailModal(f) {
    if (!f) return;
    revokePreviewBlob();
    const flags = (() => { try { return JSON.parse(f.risk_flags || '[]'); } catch { return []; } })();
    const isSensitive = f.moderation_status === 'quarantined' || flags.includes('csam');

    modalRoot.innerHTML = `
      <div class="modal-card modal-card-wide">
        <div class="modal-head">
          <div class="modal-title">${ICONS.shield}<span>審核詳情與預覽</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>

        <div class="inspector-grid">
          <div class="inspector-item"><span class="inspector-label">檔案名稱</span><span class="inspector-val">${esc(f.filename)}</span></div>
          <div class="inspector-item"><span class="inspector-label">提取碼 / 大小 / 週期</span><span class="inspector-val file-sub">${esc(f.share_code)} · ${fmtBytes(f.size_bytes)} · ${tierLabel(f.tier)}</span></div>
          <div class="inspector-item"><span class="inspector-label">上傳者 / 上傳時間</span><span class="inspector-val">${esc(f.owner_name || '—')} · ${fmtDateTime(f.created_at)}</span></div>
          <div class="inspector-item"><span class="inspector-label">審核狀態 / 風險評分</span><span class="inspector-val">${STATUS_LABELS[f.moderation_status] || f.moderation_status} · 風險 ${Number(f.risk_score || 0)}</span></div>
          <div class="inspector-item"><span class="inspector-label">MIME 類型</span><span class="inspector-val file-sub">${esc(f.mime_type || '—')}</span></div>
          <div class="inspector-item"><span class="inspector-label">風險標籤</span><span class="inspector-val">${flags.length ? flags.map((fl) => CAT_LABELS[fl] || fl).join('、') : '無'}</span></div>
          <div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">SHA-256 指紋</span><span class="inspector-val file-sub">${esc(f.sha256 || '—')}</span></div>
          <div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">自動審核原因</span><span class="inspector-val">${esc(f.moderation_reason && f.moderation_reason !== 'null' ? f.moderation_reason : '—')}</span></div>
          <div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">ClamAV / YARA 掃描紀錄</span><span class="inspector-val">${esc(formatScanSummary(f.scan_summary) || '尚未執行深度掃描')}</span></div>
        </div>

        <div class="preview-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div class="chart-title">${fileIcon(f.mime_type || '')}<span>檔案預覽</span>${isSensitive ? '<span class="badge badge-dark">敏感內容</span>' : ''}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-sm" id="btn-modal-rescan">${ICONS.scan}<span>手動補掃</span></button>
              <button type="button" class="btn btn-sm" id="btn-load-preview">${ICONS.search}<span>載入預覽</span></button>
              <button type="button" class="btn btn-sm" id="btn-admin-dl-file">${ICONS.download}<span>下載檢視</span></button>
            </div>
          </div>
          <div class="preview-stage" id="preview-stage"></div>
        </div>

        <div class="field">
          <label>審核備註（選填，將寫入操作日誌）</label>
          <input class="input" id="queue-review-note" placeholder="輸入核准或下架理由" />
        </div>

        <div class="disposition-grid">
          <button type="button" class="btn" data-qrev="approve">${ICONS.check}<span>核准放行</span></button>
          <button type="button" class="btn" data-qrev="quarantine">${ICONS.lock}<span>隔離留證</span></button>
          <button type="button" class="btn" data-qrev="reject">${ICONS.trash}<span>下架刪除</span></button>
          <button type="button" class="btn btn-primary" data-qrev="reject_and_block_hash">${ICONS.ban}<span>下架並封鎖雜湊</span></button>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');

    document.getElementById('modal-close').onclick = closeModal;
    bindSecurePreviewControls({ fileId: f.id, filename: f.filename, mimeType: f.mime_type, isSensitive });
    const btnModalRescan = document.getElementById('btn-modal-rescan');
    if (btnModalRescan) {
      btnModalRescan.onclick = async () => {
        btnModalRescan.disabled = true;
        try {
          const res = await api(`/api/admin/files/${encodeURIComponent(f.id)}/rescan`, { method: 'POST' });
          toast(res.message || '已派發 ClamAV + YARA 補掃');
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
        finally { btnModalRescan.disabled = false; }
      };
    }

    modalRoot.querySelectorAll('[data-qrev]').forEach((btn) => {
      btn.onclick = async () => {
        const action = btn.dataset.qrev;
        const reason = document.getElementById('queue-review-note')?.value || '';
        const execQrev = async () => {
          try {
            await api(`/api/admin/files/${f.id}/review`, {
              method: 'POST',
              body: JSON.stringify({ action, reason }),
            });
            closeModal();
            toast(action === 'reject' ? '已下架（7 天內可還原）' : '審核已執行');
            await loadAdminData();
            render();
          } catch (err) { toast(err.message); }
        };
        if (action === 'reject') {
          openAdminRejectConfirmModal(f.filename, execQrev);
        } else {
          await execQrev();
        }
      };
    });
  }

  function openReportDetailModal(rpt) {
    if (!rpt) return;
    revokePreviewBlob();
    const canPreview = Boolean(rpt.file_id && !rpt.file_deleted_at);
    const isSensitive = rpt.category === 'csam' || rpt.moderation_status === 'quarantined';
    const rState = rpt.status === 'open' ? '待處理' : rpt.status === 'reviewing' ? '審核中' : rpt.status === 'resolved' ? '已處置' : '已駁回';
    const fState = rpt.file_deleted_at ? '已下架刪除' : (STATUS_LABELS[rpt.moderation_status] || '—');

    modalRoot.innerHTML = `
      <div class="modal-card modal-card-wide">
        <div class="modal-head">
          <div class="modal-title">${ICONS.flag}<span>舉報詳情與處置 · ${esc(rpt.ticket_no)}</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>

        <div class="inspector-grid">
          <div class="inspector-item"><span class="inspector-label">舉報類別 / 優先級</span><span class="inspector-val">${CAT_LABELS[rpt.category] || rpt.category} · ${rpt.priority === 'critical' ? '緊急' : rpt.priority === 'high' ? '高' : '一般'}</span></div>
          <div class="inspector-item"><span class="inspector-label">舉報狀態 / 提交時間</span><span class="inspector-val">${rState} · ${fmtDateTime(rpt.created_at)}</span></div>
          <div class="inspector-item"><span class="inspector-label">檔案名稱</span><span class="inspector-val">${esc(rpt.filename || '—')}</span></div>
          <div class="inspector-item"><span class="inspector-label">提取碼 / 大小 / 週期</span><span class="inspector-val file-sub">${esc(rpt.share_code)} · ${fmtBytes(rpt.size_bytes)} · ${tierLabel(rpt.tier)}</span></div>
          <div class="inspector-item"><span class="inspector-label">上傳者 / 累計舉報</span><span class="inspector-val">${esc(rpt.owner_name || '—')} · ${Number(rpt.file_report_count || 1)} 次</span></div>
          <div class="inspector-item"><span class="inspector-label">檔案審核狀態 / 風險分</span><span class="inspector-val">${fState} · 風險 ${Number(rpt.risk_score || 0)}</span></div>
          <div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">SHA-256 指紋</span><span class="inspector-val file-sub">${esc(rpt.sha256 || '—')}</span></div>
          <div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">舉報說明 / 聯絡信箱</span><span class="inspector-val">${esc(rpt.description || '未填寫說明')}${rpt.reporter_contact ? `（${esc(rpt.reporter_contact)}）` : ''}</span></div>
          ${rpt.resolution_note ? `<div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">上次處置備註</span><span class="inspector-val">${esc(rpt.resolution_note)}</span></div>` : ''}
        </div>

        <div class="preview-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div class="chart-title">${fileIcon(rpt.mime_type || '')}<span>檔案預覽</span>${isSensitive ? '<span class="badge badge-dark">敏感內容</span>' : ''}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${canPreview ? `<button type="button" class="btn btn-sm" id="btn-load-preview">${ICONS.search}<span>載入預覽</span></button><button type="button" class="btn btn-sm" id="btn-admin-dl-file">${ICONS.download}<span>下載檢視</span></button>` : `<span class="file-sub">檔案已刪除，無法預覽</span>`}
            </div>
          </div>
          <div class="preview-stage" id="preview-stage"></div>
        </div>

        <div class="field">
          <label>處置備註（選填，將寫入舉報紀錄與操作日誌）</label>
          <input class="input" id="rpt-resolution-note" value="${esc(rpt.resolution_note || '')}" placeholder="例如：確認侵權已下架、或查無違規放行" />
        </div>

        <div class="disposition-grid">
          <button type="button" class="btn" data-disp="approve_dismiss">${ICONS.check}<span>核准放行（駁回舉報）</span></button>
          <button type="button" class="btn" data-disp="hold_reviewing">${ICONS.clock}<span>暫停公開（標記審核中）</span></button>
          <button type="button" class="btn" data-disp="quarantine_resolve">${ICONS.lock}<span>隔離留證（禁止下載）</span></button>
          <button type="button" class="btn" data-disp="delete_resolve">${ICONS.trash}<span>下架刪除檔案</span></button>
          <button type="button" class="btn btn-primary" style="grid-column:1 / -1" data-disp="delete_block_hash">${ICONS.ban}<span>下架刪除並永久封鎖 SHA-256 雜湊</span></button>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');

    document.getElementById('modal-close').onclick = () => { revokePreviewBlob(); closeModal(); };

    if (canPreview) {
      bindSecurePreviewControls({ fileId: rpt.file_id, filename: rpt.filename, mimeType: rpt.mime_type, isSensitive });
    }

    modalRoot.querySelectorAll('[data-disp]').forEach((btn) => {
      btn.onclick = async () => {
        const disp = btn.dataset.disp;
        const note = document.getElementById('rpt-resolution-note')?.value || '';
        try {
          await api(`/api/admin/reports/${rpt.id}/resolve`, {
            method: 'POST',
            body: JSON.stringify({ disposition: disp, resolution_note: note }),
          });
          revokePreviewBlob();
          closeModal();
          toast('處置已執行');
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
      };
    });
  }

  function closeModal(immediate = false) {
    revokePreviewBlob();
    stopEmailVerifyPoll();
    clearTimeout(modalCloseTimer);
    if (immediate || modalRoot.classList.contains('hidden')) {
      modalRoot.classList.remove('closing');
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
      return;
    }
    modalRoot.classList.add('closing');
    modalCloseTimer = setTimeout(() => {
      modalRoot.classList.remove('closing');
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    }, 140);
  }
  modalRoot.addEventListener('click', (e) => { if (e.target === modalRoot) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalRoot.classList.contains('hidden')) closeModal();
  });

  async function openMediaPreviewModal(file) {
    if (!file) return;
    const kind = getMediaKind(file);
    modalRoot.innerHTML = `
      <div class="modal-card modal-card-wide">
        <div class="modal-head">
          <div class="modal-title">${fileIcon(file.mime_type)}<span style="max-width:440px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(file.filename)}</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>
        <div class="media-lightbox-stage" id="media-lightbox-stage">
          <div class="spinner"></div>
          <div class="file-sub" style="margin-top:10px">載入預覽中…</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <span class="file-sub">${fmtBytes(file.size_bytes)} · ${esc(file.share_code)}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm" id="btn-mp-detail">${ICONS.sliders}<span>檔案詳情</span></button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-mp-dl">${ICONS.download}<span>下載</span></button>
          </div>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
    document.getElementById('modal-close').onclick = () => closeModal();
    document.getElementById('btn-mp-detail').onclick = () => openFileDetailModal(file.id);
    document.getElementById('btn-mp-dl').onclick = () => ownerDirectDownload(file.id, file.filename);

    const stage = document.getElementById('media-lightbox-stage');
    try {
      if (kind === 'text') {
        const resp = await fetch(`/api/files/${encodeURIComponent(file.id)}/download?inline=1`, {
          headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
        });
        if (!resp.ok) throw new Error('無法載入預覽');
        const txt = (await resp.text()).slice(0, 65536);
        if (stage) stage.innerHTML = `<pre class="preview-text">${esc(txt)}</pre>`;
        return;
      }
      const url = await fetchOwnerMediaBlobUrl(file.id);
      if (!stage) return;
      if (kind === 'image') {
        stage.innerHTML = `<img class="media-lightbox-img" src="${url}" alt="${esc(file.filename)}" />`;
      } else if (kind === 'video') {
        stage.innerHTML = `<video class="media-lightbox-video" controls playsinline preload="metadata" src="${url}"></video>`;
      } else if (kind === 'audio') {
        stage.innerHTML = `<audio class="media-lightbox-audio" controls src="${url}"></audio>`;
      } else if (kind === 'pdf') {
        stage.innerHTML = `<iframe src="${url}" style="width:100%;height:60vh;border:1px solid var(--border);border-radius:10px;background:#fff"></iframe>`;
      } else {
        stage.innerHTML = `<div class="file-sub">此檔案格式不支援內嵌預覽，請點擊下載</div>`;
      }
    } catch (err) {
      if (stage) stage.innerHTML = `<div class="file-sub">${esc(err.message || '預覽載入失敗')}</div>`;
    }
  }

  let dlDockEl = null;
  function getDlDock() {
    if (!dlDockEl) {
      dlDockEl = document.createElement('div');
      dlDockEl.className = 'dl-dock';
      dlDockEl.id = 'dl-dock';
      document.body.appendChild(dlDockEl);
    }
    return dlDockEl;
  }

  async function startParallelDownload({ url, headers = {}, filename = 'file', sizeBytes = 0, mimeType = 'application/octet-stream', fallbackHref = '' }) {
    const total = Number(sizeBytes || 0);
    const MAX_MEM_DL = 1.2 * 1024 * 1024 * 1024;
    if (!total || total <= 8 * 1024 * 1024 || total > MAX_MEM_DL) {
      if (fallbackHref) {
        location.href = fallbackHref;
        return;
      }
      const resp = await fetch(url, { headers });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || '下載失敗');
      }
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
      return;
    }

    const CHUNK_SIZE = 4 * 1024 * 1024;
    const THREADS = 6;
    const totalChunks = Math.ceil(total / CHUNK_SIZE);
    const chunks = new Array(totalChunks);
    const loadedByChunk = new Array(totalChunks).fill(0);
    let aborted = false;
    const controllers = new Set();

    const dock = getDlDock();
    const card = document.createElement('div');
    card.className = 'dl-dock-item';
    card.innerHTML = `
      <div class="dl-dock-head">
        <span class="dl-dock-name" title="${esc(filename)}">${esc(filename)}</span>
        <button type="button" class="btn btn-ghost btn-sm" style="height:24px;padding:0 8px;font-size:11px" data-dl-cancel>${esc(i18n.tr('取消'))}</button>
      </div>
      <div class="file-sub" data-dl-stat>${fmtBytes(total)} · ${esc(i18n.tr('6 線程加速準備中…'))}</div>
      <div class="progress-track"><div class="progress-fill is-uploading" data-dl-bar style="width:2%"></div></div>`;
    dock.appendChild(card);

    const statEl = card.querySelector('[data-dl-stat]');
    const barEl = card.querySelector('[data-dl-bar]');
    card.querySelector('[data-dl-cancel]').onclick = () => {
      aborted = true;
      for (const c of controllers) { try { c.abort(); } catch {} }
      card.remove();
      toast('已取消下載');
    };

    const startedAt = Date.now();
    const updateProgress = () => {
      const doneBytes = loadedByChunk.reduce((a, b) => a + b, 0);
      const pct = Math.min(99, Math.round((doneBytes / total) * 100));
      const elapsed = Math.max(0.15, (Date.now() - startedAt) / 1000);
      const speed = fmtSpeed(doneBytes / elapsed);
      if (barEl) barEl.style.width = `${pct}%`;
      if (statEl) statEl.textContent = `${fmtBytes(total)} · ${i18n.tr(`6 線程下載中 ${pct}%`)}${speed ? ` · ${speed}` : ''}`;
    };

    const fetchChunk = async (idx) => {
      const start = idx * CHUNK_SIZE;
      const end = Math.min(total - 1, start + CHUNK_SIZE - 1);
      for (let attempt = 0; attempt < 3; attempt++) {
        if (aborted) throw new Error('已取消下載');
        const ctrl = new AbortController();
        controllers.add(ctrl);
        try {
          const resp = await fetch(url, {
            headers: { ...headers, Range: `bytes=${start}-${end}` },
            signal: ctrl.signal,
          });
          if (resp.status !== 206 && resp.status !== 200) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.error || `下載分片失敗 (${resp.status})`);
          }
          const buf = await resp.arrayBuffer();
          if (resp.status === 200 && totalChunks > 1) {
            // Server returned full body; short-circuit cleanly
            chunks[0] = buf;
            chunks.length = 1;
            loadedByChunk.fill(0);
            loadedByChunk[0] = buf.byteLength;
            updateProgress();
            return 'FULL';
          }
          chunks[idx] = buf;
          loadedByChunk[idx] = buf.byteLength;
          updateProgress();
          return 'PART';
        } catch (err) {
          if (aborted || attempt === 2) throw err;
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        } finally {
          controllers.delete(ctrl);
        }
      }
    };

    try {
      // Fetch chunk 0 first so Shield token registers once without race, then launch 6 parallel streams
      const firstMode = await fetchChunk(0);
      if (firstMode !== 'FULL' && totalChunks > 1) {
        let cursor = 1;
        const worker = async () => {
          while (cursor < totalChunks) {
            if (aborted) return;
            const i = cursor++;
            await fetchChunk(i);
          }
        };
        await Promise.all(Array.from({ length: Math.min(THREADS, totalChunks - 1) }, worker));
      }
      if (aborted) return;
      if (barEl) { barEl.style.width = '100%'; barEl.classList.remove('is-uploading'); }
      if (statEl) statEl.textContent = `${fmtBytes(total)} · ${i18n.tr('正在合併儲存…')}`;
      const blob = new Blob(chunks, { type: mimeType || 'application/octet-stream' });
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { URL.revokeObjectURL(objUrl); card.remove(); }, 2200);
      toast('下載完成');
    } catch (err) {
      card.remove();
      if (!aborted) throw err;
    }
  }

  async function ownerDirectDownload(fileId, filename) {
    const fileObj = state.files.find((x) => x.id === fileId);
    progressBar.start();
    try {
      await startParallelDownload({
        url: `/api/files/${encodeURIComponent(fileId)}/download`,
        headers: state.token ? { Authorization: `Bearer ${state.token}` } : {},
        filename: filename || fileObj?.filename || 'file',
        sizeBytes: Number(fileObj?.size_bytes || 0),
        mimeType: fileObj?.mime_type || 'application/octet-stream',
      });
    } catch (err) {
      toast(err.message);
    } finally {
      progressBar.done();
    }
  }

  function buildFileTrafficTrendSvg(trend, metric) {
    const vals = trend.map((t) => (metric === 'bytes' ? Number(((t.bytes || 0) / (1024 * 1024)).toFixed(2)) : Number(t.downloads || 0)));
    const maxVal = Math.max(metric === 'bytes' ? 1 : 5, ...vals);
    const w = 360, h = 128, padX = 24, padY = 18, usableW = w - padX * 2, usableH = h - padY * 2 - 14, barW = 22;
    const bars = trend.map((t, i) => {
      const val = vals[i];
      const x = padX + (usableW / Math.max(1, trend.length - 1)) * i;
      const bh = Math.max(4, (val / maxVal) * usableH);
      const y = padY + usableH - bh;
      const label = metric === 'bytes' ? (val > 0 ? `${val}` : '0') : `${val}`;
      const tip = metric === 'bytes' ? `${t.date}：${fmtBytes(t.bytes)}` : `${t.date}：${t.downloads} 次`;
      return `<g class="trend-bar-group"><title>${esc(tip)}</title><rect class="trend-bar" style="--i:${i}" x="${x - barW / 2}" y="${y}" width="${barW}" height="${bh}" rx="6" fill="${val > 0 ? '#0a0a0a' : '#e5e5e8'}"/><text x="${x}" y="${y - 5}" text-anchor="middle" font-size="10" fill="#76767d">${esc(label)}</text><text x="${x}" y="${h - 4}" text-anchor="middle" font-size="10" fill="#76767d">${esc(t.short)}</text></g>`;
    }).join('');
    return `<svg class="trend-chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${bars}</svg>`;
  }

  async function openFileDetailModal(fileId, activeTab = 'settings') {
    let tab = activeTab;
    let metric = 'downloads';
    let detailData = null;

    modalRoot.innerHTML = `
      <div class="modal-card modal-card-wide">
        <div class="modal-head">
          <div class="modal-title">${ICONS.file}<span>檔案詳細管理</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>
        <div class="skel-kpi-grid">${Array.from({ length: 4 }).map(() => '<div class="skel" style="height:68px"></div>').join('')}</div>
        <div class="skel" style="height:180px"></div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
    document.getElementById('modal-close').onclick = () => closeModal();

    const drawDetail = () => {
      if (!detailData) return;
      const f = detailData.file;
      const a = detailData.analytics;
      const isPrivate = f.visibility === 'private';

      let bodyHtml = '';
      if (tab === 'settings') {
        bodyHtml = `
          <div class="inspector-grid">
            <div class="inspector-item"><span class="inspector-label">檔案名稱</span><span class="inspector-val">${esc(f.filename)}</span></div>
            <div class="inspector-item"><span class="inspector-label">大小 / 保存週期</span><span class="inspector-val">${fmtBytes(f.size_bytes)} · ${tierLabel(f.tier)}</span></div>
            <div class="inspector-item"><span class="inspector-label">提取碼</span><span class="inspector-val file-sub">${esc(f.share_code)}</span></div>
            <div class="inspector-item"><span class="inspector-label">到期狀態</span><span class="inspector-val">${fmtExpiry(f.expires_at, f.lifecycle)}</span></div>
            <div class="inspector-item"><span class="inspector-label">累計下載 / 流量</span><span class="inspector-val">${a.totalDownloads} 次 · ${fmtBytes(a.totalTrafficBytes)}</span></div>
            <div class="inspector-item"><span class="inspector-label">建立時間</span><span class="inspector-val">${fmtOrderTime(f.created_at)}</span></div>
            <div class="inspector-item" style="grid-column:span 2"><span class="inspector-label">SHA-256 指紋</span><span class="inspector-val file-sub">${esc(f.sha256 || '—')}</span></div>
          </div>

          <form id="file-settings-form">
            <div class="field">
              <label>存取權限（公開 / 私有）</label>
              <input type="hidden" name="visibility" id="fd-vis-input" value="${isPrivate ? 'private' : 'public'}" />
              <div class="vis-grid">
                <button type="button" class="vis-card ${!isPrivate ? 'active' : ''}" data-pick-vis="public">
                  ${ICONS.globe}
                  <div>
                    <div class="vis-title">公開分享</div>
                    <div class="vis-sub">任何擁有提取碼或連結的人均可驗證下載</div>
                  </div>
                </button>
                <button type="button" class="vis-card ${isPrivate ? 'active' : ''}" data-pick-vis="private">
                  ${ICONS.lock}
                  <div>
                    <div class="vis-title">僅本人私有</div>
                    <div class="vis-sub">關閉公開提取頁與下載連結，僅擁有者本人可存取</div>
                  </div>
                </button>
              </div>
            </div>

            <div class="field">
              <label for="fd-max-dl">單檔下載次數上限（達上限自動隱藏／停用連結，留空或 0 表示不限）</label>
              <input class="input" id="fd-max-dl" name="max_downloads" type="number" min="0" max="1000000" value="${f.max_downloads ?? ''}" placeholder="例如 50（留空不限）" />
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
              <button type="submit" class="btn btn-primary" style="flex:1">${ICONS.check}<span>儲存權限設定</span></button>
              <button type="button" class="btn" id="btn-fd-reset-code" title="作廢舊提取碼並產生新碼">${ICONS.key}<span>重置提取碼</span></button>
              ${f.downloadable === false ? '' : `<button type="button" class="btn" id="btn-fd-owner-dl">${ICONS.download}<span>本人下載</span></button>`}
              ${isPrivate ? '' : `<button type="button" class="btn" data-copy-modal="${esc(f.share_code)}">${ICONS.link}<span>複製連結</span></button>`}
            </div>
          </form>`;
      } else {
        const maxCountry = Math.max(1, ...(a.topCountries || []).map((c) => c.count));
        const maxRef = Math.max(1, ...(a.topReferers || []).map((r) => r.count));
        bodyHtml = `
          <div class="analytics-kpi-grid">
            <div class="analytics-kpi stagger-item" style="--i:0"><div class="analytics-kpi-label">累計下載</div><div class="analytics-kpi-val">${a.totalDownloads} 次</div><div class="analytics-kpi-sub">近 7 日 ${a.downloads7d} 次</div></div>
            <div class="analytics-kpi stagger-item" style="--i:1"><div class="analytics-kpi-label">累計流量</div><div class="analytics-kpi-val">${fmtBytes(a.totalTrafficBytes)}</div><div class="analytics-kpi-sub">近 7 日 ${fmtBytes(a.trafficBytes7d)}</div></div>
            <div class="analytics-kpi stagger-item" style="--i:2"><div class="analytics-kpi-label">今日下載 / 流量</div><div class="analytics-kpi-val">${a.todayDownloads} 次</div><div class="analytics-kpi-sub">${fmtBytes(a.todayTrafficBytes)}</div></div>
            <div class="analytics-kpi stagger-item" style="--i:3"><div class="analytics-kpi-label">近 7 日獨立訪客</div><div class="analytics-kpi-val">${a.uniqueVisitors7d}</div><div class="analytics-kpi-sub">提取碼 ${esc(f.share_code)}</div></div>
          </div>

          <div class="card" style="padding:16px;margin-bottom:14px">
            <div class="chart-head" style="margin-bottom:10px">
              <div class="chart-title">${ICONS.activity}<span>提取碼 7 日趨勢</span></div>
              <div class="pill-bar">
                <button type="button" class="pill ${metric === 'downloads' ? 'active' : ''}" data-fd-metric="downloads">次數</button>
                <button type="button" class="pill ${metric === 'bytes' ? 'active' : ''}" data-fd-metric="bytes">流量 (MB)</button>
              </div>
            </div>
            ${buildFileTrafficTrendSvg(a.trend7d || [], metric)}
          </div>

          <div class="analytics-split">
            <div class="card" style="padding:14px">
              <div class="chart-title" style="margin-bottom:10px">${ICONS.globe}<span>來源地區</span></div>
              ${
                !(a.topCountries || []).length
                  ? '<div class="file-sub">尚無下載地區紀錄</div>'
                  : `<div class="bar-list">${a.topCountries.map((c) => `<div class="bar-item"><div class="bar-item-head"><strong>${esc(c.country)}</strong><span>${c.count} 次 · ${fmtBytes(c.bytes)}</span></div><div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${Math.round((c.count / maxCountry) * 100)}%"></div></div></div>`).join('')}</div>`
              }
            </div>
            <div class="card" style="padding:14px">
              <div class="chart-title" style="margin-bottom:10px">${ICONS.link}<span>來源網站</span></div>
              ${
                !(a.topReferers || []).length
                  ? '<div class="file-sub">尚無來源網站紀錄</div>'
                  : `<div class="bar-list">${a.topReferers.map((r) => `<div class="bar-item"><div class="bar-item-head"><strong>${esc(r.source)}</strong><span>${r.count} 次</span></div><div class="progress-track" style="margin-top:0"><div class="progress-fill" style="width:${Math.round((r.count / maxRef) * 100)}%"></div></div></div>`).join('')}</div>`
              }
            </div>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>時間</th><th>地區</th><th>來源</th><th>流量</th><th>訪客</th></tr></thead>
              <tbody>
                ${
                  !(a.recentEvents || []).length
                    ? '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:18px">尚無下載紀錄</td></tr>'
                    : a.recentEvents.map((ev) => `<tr><td class="file-sub">${fmtDateTime(ev.createdAt)}</td><td><span class="badge">${esc(ev.country)}</span></td><td>${esc(ev.referer)}</td><td class="file-sub">${fmtBytes(ev.bytes)}</td><td class="file-sub">${esc(ev.ipShort)}</td></tr>`).join('')
                }
              </tbody>
            </table>
          </div>`;
      }

      modalRoot.innerHTML = `
        <div class="modal-card modal-card-wide">
          <div class="modal-head">
            <div class="modal-title">${fileIcon(f.mime_type)}<span style="max-width:440px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.filename)}</span></div>
            <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
          </div>
          <div class="toolbar" style="margin-bottom:14px">
            <div class="pill-bar">
              <button type="button" class="pill ${tab === 'settings' ? 'active' : ''}" data-fd-tab="settings">${ICONS.sliders}<span>詳情與權限</span></button>
              <button type="button" class="pill ${tab === 'analytics' ? 'active' : ''}" data-fd-tab="analytics">${ICONS.activity}<span>單檔流量分析</span></button>
            </div>
            <span class="badge ${isPrivate ? 'badge-dark' : ''}">${isPrivate ? '私有' : '公開'}</span>
          </div>
          ${bodyHtml}
        </div>`;

      document.getElementById('modal-close').onclick = () => closeModal();
      modalRoot.querySelectorAll('[data-fd-tab]').forEach((btn) => {
        btn.onclick = () => { tab = btn.dataset.fdTab; drawDetail(); };
      });
      modalRoot.querySelectorAll('[data-fd-metric]').forEach((btn) => {
        btn.onclick = () => { metric = btn.dataset.fdMetric; drawDetail(); };
      });
      modalRoot.querySelectorAll('[data-pick-vis]').forEach((btn) => {
        btn.onclick = () => {
          const v = btn.dataset.pickVis;
          const inp = document.getElementById('fd-vis-input');
          if (inp) inp.value = v;
          modalRoot.querySelectorAll('[data-pick-vis]').forEach((c) => c.classList.toggle('active', c.dataset.pickVis === v));
        };
      });
      modalRoot.querySelectorAll('[data-copy-modal]').forEach((btn) => {
        btn.onclick = () => copyShareLink(btn.dataset.copyModal, btn);
      });
      const btnOwnerDl = document.getElementById('btn-fd-owner-dl');
      if (btnOwnerDl) btnOwnerDl.onclick = () => ownerDirectDownload(f.id, f.filename);

      const btnResetCode = document.getElementById('btn-fd-reset-code');
      if (btnResetCode) {
        btnResetCode.onclick = async () => {
          btnResetCode.disabled = true;
          try {
            const res = await api(`/api/files/${encodeURIComponent(f.id)}/settings`, {
              method: 'PATCH',
              body: JSON.stringify({ reset_share_code: true }),
            });
            detailData.file = res.file;
            const idx = state.files.findIndex((x) => x.id === f.id);
            if (idx >= 0) state.files[idx] = { ...state.files[idx], ...res.file };
            toast(`已重置提取碼為 ${res.file.share_code}，舊連結立即失效`);
            drawDetail();
            if (state.view === 'files') updateFileListDOM();
          } catch (err) {
            toast(err.message);
            btnResetCode.disabled = false;
          }
        };
      }

      const form = document.getElementById('file-settings-form');
      if (form) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const vis = fd.get('visibility') === 'private' ? 'private' : 'public';
          const rawMax = String(fd.get('max_downloads') ?? '').trim();
          const maxDownloads = rawMax === '' || Number(rawMax) <= 0 ? null : Math.floor(Number(rawMax));
          try {
            const res = await api(`/api/files/${encodeURIComponent(f.id)}/settings`, {
              method: 'PATCH',
              body: JSON.stringify({ visibility: vis, max_downloads: maxDownloads }),
            });
            detailData.file = res.file;
            const idx = state.files.findIndex((x) => x.id === f.id);
            if (idx >= 0) state.files[idx] = { ...state.files[idx], ...res.file };
            toast(vis === 'private' ? '已設為僅本人私有' : '已儲存檔案權限設定');
            drawDetail();
            if (state.view === 'files') updateFileListDOM();
          } catch (err) {
            toast(err.message);
          }
        };
      }
    };

    try {
      detailData = await api(`/api/files/${encodeURIComponent(fileId)}/detail`);
      drawDetail();
    } catch (err) {
      closeModal();
      toast(err.message);
    }
  }

  function openAdminRejectConfirmModal(filename, onConfirm) {
    modalRoot.innerHTML = `
      <div class="modal-card" style="max-width:420px">
        <div class="modal-head">
          <div class="modal-title">${ICONS.trash}<span>確認下架檔案</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>
        <div style="font-size:13.5px;color:var(--ink-soft);line-height:1.65;margin:10px 0 16px">
          確定要下架 <strong style="color:var(--ink)">${esc(filename || '此檔案')}</strong> 嗎？<br>
          下架後連結會立即失效，檔案實體將保留 <strong>7 天</strong>，期間可隨時於「已下架」分頁一鍵還原。
        </div>
        <div class="row-actions" style="justify-content:flex-end">
          <button class="btn btn-ghost" type="button" id="admin-rej-cancel">取消</button>
          <button class="btn btn-primary" type="button" id="admin-rej-ok">${ICONS.trash}<span>確認下架</span></button>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('admin-rej-cancel').onclick = closeModal;
    document.getElementById('admin-rej-ok').onclick = async () => {
      const btn = document.getElementById('admin-rej-ok');
      if (btn) btn.disabled = true;
      closeModal();
      await onConfirm();
    };
  }

  function openDeleteConfirmModal(file) {
    if (!file) return;
    clearTimeout(modalCloseTimer);
    modalRoot.classList.remove('closing');
    modalRoot.innerHTML = `
      <div class="modal-card" style="max-width:400px">
        <div class="modal-head">
          <div class="modal-title">${ICONS.trash}<span>確認刪除檔案</span></div>
          <button class="btn btn-ghost btn-icon" id="modal-close" type="button">${ICONS.close}</button>
        </div>
        <div class="checkout-summary">
          <div class="checkout-row"><span>檔案名稱</span><span style="font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(file.filename)}">${esc(file.filename)}</span></div>
          <div class="checkout-row"><span>檔案大小</span><span>${fmtBytes(file.size_bytes)}</span></div>
          <div class="checkout-row"><span>提取碼</span><span class="file-sub">${esc(file.share_code)}</span></div>
        </div>
        <p class="policy-hint" style="margin:0 0 16px">刪除後將立即移除雲端物件與分享連結，且無法復原。</p>
        <div style="display:flex;gap:10px">
          <button class="btn" style="flex:1" id="btn-cancel-del" type="button">取消</button>
          <button class="btn btn-primary" style="flex:1" id="btn-confirm-del" type="button">${ICONS.trash}<span>確認刪除</span></button>
        </div>
      </div>`;
    clearTimeout(modalCloseTimer); modalRoot.classList.remove('closing', 'hidden');
    document.getElementById('modal-close').onclick = () => closeModal();
    document.getElementById('btn-cancel-del').onclick = () => closeModal();
    document.getElementById('btn-confirm-del').onclick = async () => {
      const btn = document.getElementById('btn-confirm-del');
      if (btn) btn.disabled = true;
      closeModal();
      const rowEl = mainEl.querySelector(`[data-file-row="${CSS.escape(file.id)}"]`);
      if (rowEl) rowEl.classList.add('removing');
      try {
        await api(`/api/files/${file.id}`, { method: 'DELETE' });
        state.files = state.files.filter((x) => x.id !== file.id);
        toast('已刪除檔案');
        setTimeout(() => { if (state.view === 'files') updateFileListDOM(); }, 180);
        loadBilling().catch(() => {});
      } catch (err) {
        if (rowEl) rowEl.classList.remove('removing');
        toast(err.message);
      }
    };
  }

  function updateQueueItemDOM(item) {
    const el = mainEl.querySelector(`[data-qid="${CSS.escape(item.id)}"]`);
    if (!el) return;
    const statusEl = el.querySelector('[data-q-status]');
    const barEl = el.querySelector('[data-q-bar]');
    if (statusEl) statusEl.textContent = `${fmtBytes(item.size)} · ${i18n.tr(item.statusText)}`;
    if (barEl) {
      barEl.style.width = `${item.progress}%`;
      barEl.classList.toggle('is-uploading', item.state === 'uploading');
    }
  }

  function uploadFileWithXhr(file, tier, visibility, shieldToken, onProgress, onXhr) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      onXhr?.(xhr);
      xhr.open('POST', '/api/files/upload');
      if (state.token) xhr.setRequestHeader('Authorization', `Bearer ${state.token}`);
      xhr.setRequestHeader('X-Shield-Token', shieldToken);
      const startedAt = Date.now();
      xhr.upload.onprogress = (ev) => {
        if (!ev.lengthComputable) return;
        const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000);
        const pct = Math.min(96, Math.round((ev.loaded / ev.total) * 96));
        onProgress?.(pct, ev.loaded / elapsedSec);
      };
      xhr.onload = () => {
        let data = {};
        try { data = JSON.parse(xhr.responseText || '{}'); } catch {}
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error(data.error || `上傳失敗 (${xhr.status})`));
      };
      xhr.onerror = () => reject(new Error('網路連線異常，上傳中斷'));
      xhr.onabort = () => reject(new Error('已取消上傳'));
      const fd = new FormData();
      fd.append('file', file);
      fd.append('tier', tier);
      fd.append('visibility', visibility || 'public');
      xhr.send(fd);
    });
  }

  function uploadPartXhr(fileId, partNumber, blobSlice, onProgress, onXhr) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      onXhr?.(xhr);
      xhr.open('PUT', `/api/files/multipart/part?fileId=${encodeURIComponent(fileId)}&partNumber=${partNumber}`);
      if (state.token) xhr.setRequestHeader('Authorization', `Bearer ${state.token}`);
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) onProgress?.(ev.loaded);
      };
      xhr.onload = () => {
        let data = {};
        try { data = JSON.parse(xhr.responseText || '{}'); } catch {}
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error(data.error || `分片 ${partNumber} 上傳失敗 (${xhr.status})`));
      };
      xhr.onerror = () => reject(new Error(`分片 ${partNumber} 網路異常`));
      xhr.onabort = () => reject(new Error('已取消上傳'));
      xhr.send(blobSlice);
    });
  }

  // Incremental streaming SHA-256 (2 MB slices, zero-OOM, runs in parallel with multipart upload)
  function createStreamingSha256() {
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const buf = new Uint8Array(64);
    const w = new Uint32Array(64);
    let bufLen = 0;
    let totalBytes = 0;

    function compress(block, off) {
      for (let i = 0; i < 16; i++) {
        const j = off + i * 4;
        w[i] = (block[j] << 24) | (block[j + 1] << 16) | (block[j + 2] << 8) | block[j + 3];
      }
      for (let i = 16; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
        const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA_K[i] + w[i]) | 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }

    return {
      update(chunk) {
        const n = chunk.length;
        totalBytes += n;
        let off = 0;
        if (bufLen > 0) {
          const take = Math.min(64 - bufLen, n);
          buf.set(chunk.subarray(0, take), bufLen);
          bufLen += take;
          off += take;
          if (bufLen === 64) {
            compress(buf, 0);
            bufLen = 0;
          }
        }
        while (off + 64 <= n) {
          compress(chunk, off);
          off += 64;
        }
        if (off < n) {
          buf.set(chunk.subarray(off), 0);
          bufLen = n - off;
        }
      },
      digestHex() {
        buf[bufLen++] = 0x80;
        if (bufLen > 56) {
          buf.fill(0, bufLen, 64);
          compress(buf, 0);
          bufLen = 0;
        }
        buf.fill(0, bufLen, 56);
        const bitHi = Math.floor(totalBytes / 0x20000000);
        const bitLo = (totalBytes << 3) >>> 0;
        buf[56] = (bitHi >>> 24) & 0xff; buf[57] = (bitHi >>> 16) & 0xff;
        buf[58] = (bitHi >>> 8) & 0xff;  buf[59] = bitHi & 0xff;
        buf[60] = (bitLo >>> 24) & 0xff; buf[61] = (bitLo >>> 16) & 0xff;
        buf[62] = (bitLo >>> 8) & 0xff;  buf[63] = bitLo & 0xff;
        compress(buf, 0);
        return [h0, h1, h2, h3, h4, h5, h6, h7]
          .map((x) => (x >>> 0).toString(16).padStart(8, '0'))
          .join('');
      },
    };
  }

  async function hashFileStreaming(file, isAborted) {
    if (!file || file.size > 1024 * 1024 * 1024) return '';
    try {
      const hasher = createStreamingSha256();
      const SLICE = 2 * 1024 * 1024;
      for (let off = 0; off < file.size; off += SLICE) {
        if (isAborted && isAborted()) return '';
        const ab = await file.slice(off, Math.min(file.size, off + SLICE)).arrayBuffer();
        hasher.update(new Uint8Array(ab));
        await new Promise((r) => setTimeout(r, 0));
      }
      return hasher.digestHex();
    } catch {
      return '';
    }
  }

  async function uploadFileMultipart(item, shieldToken) {
    const file = item.file;
    const initRes = await api('/api/files/multipart/init', {
      method: 'POST',
      headers: { 'X-Shield-Token': shieldToken },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        tier: item.tier,
        visibility: item.visibility || 'public',
      }),
    });
    const { fileId, partSize } = initRes;
    const totalParts = Math.ceil(file.size / partSize);
    const loadedByPart = new Array(totalParts).fill(0);
    const completedParts = new Array(totalParts);
    const activeXhrs = new Set();
    let aborted = false;

    item.abortFn = () => {
      aborted = true;
      for (const x of activeXhrs) { try { x.abort(); } catch {} }
      api('/api/files/multipart/abort', { method: 'POST', body: JSON.stringify({ fileId }) }).catch(() => {});
    };

    const startedAt = Date.now();
    const refreshProgress = () => {
      const uploaded = loadedByPart.reduce((a, b) => a + b, 0);
      const pct = Math.min(97, Math.round((uploaded / file.size) * 97));
      const elapsed = Math.max(0.15, (Date.now() - startedAt) / 1000);
      const speed = fmtSpeed(uploaded / elapsed);
      item.progress = pct;
      item.statusText = `6 線程上傳中 ${pct}%${speed ? ` · ${speed}` : ''}`;
      updateQueueItemDOM(item);
    };

    const uploadOnePart = async (idx) => {
      const partNumber = idx + 1;
      const start = idx * partSize;
      const end = Math.min(file.size, start + partSize);
      const slice = file.slice(start, end);
      for (let attempt = 0; attempt < 3; attempt++) {
        if (aborted) throw new Error('已取消上傳');
        let curXhr = null;
        try {
          const res = await uploadPartXhr(
            fileId,
            partNumber,
            slice,
            (loaded) => { loadedByPart[idx] = loaded; refreshProgress(); },
            (x) => { curXhr = x; activeXhrs.add(x); }
          );
          loadedByPart[idx] = slice.size;
          completedParts[idx] = { partNumber: res.partNumber, etag: res.etag };
          refreshProgress();
          return;
        } catch (err) {
          if (aborted || attempt === 2) throw err;
          loadedByPart[idx] = 0;
          await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
        } finally {
          if (curXhr) activeXhrs.delete(curXhr);
        }
      }
    };

    try {
      const PART_THREADS = 6;
      let cursor = 0;
      const worker = async () => {
        while (cursor < totalParts) {
          if (aborted) return;
          const idx = cursor++;
          await uploadOnePart(idx);
        }
      };
      const hashPromise = hashFileStreaming(file, () => aborted);
      await Promise.all(Array.from({ length: Math.min(PART_THREADS, totalParts) }, worker));
      if (aborted) throw new Error('已取消上傳');

      item.progress = 98;
      item.statusText = '正在合併雲端分片…';
      updateQueueItemDOM(item);
      const clientSha256 = await Promise.race([
        hashPromise,
        new Promise((r) => setTimeout(() => r(''), 2500)),
      ]);
      return await api('/api/files/multipart/complete', {
        method: 'POST',
        body: JSON.stringify({ fileId, parts: completedParts, sha256: clientSha256 || '' }),
      });
    } catch (err) {
      if (!aborted) {
        api('/api/files/multipart/abort', { method: 'POST', body: JSON.stringify({ fileId }) }).catch(() => {});
      }
      throw err;
    } finally {
      item.abortFn = null;
    }
  }

  async function processQueueItem(item, sharedShieldToken = '') {
    item.state = 'uploading';
    item.progress = 4;
    item.statusText = sharedShieldToken ? '正在並列上傳…' : '等待安全驗證…';
    updateQueueItemDOM(item);
    try {
      const shieldToken = sharedShieldToken || (await requestShieldTokenModal('upload'));
      item.statusText = '正在上傳…';
      updateQueueItemDOM(item);
      const useMultipart = item.file.size > 10 * 1024 * 1024;
      const res = useMultipart
        ? await uploadFileMultipart(item, shieldToken)
        : await uploadFileWithXhr(
            item.file,
            item.tier,
            item.visibility,
            shieldToken,
            (pct, speed) => {
              item.progress = pct;
              item.statusText = pct >= 96 ? '寫入雲端中…' : `上傳中 ${pct}%${speed ? ` · ${fmtSpeed(speed)}` : ''}`;
              updateQueueItemDOM(item);
            },
            (xhr) => { item.xhr = xhr; }
          );
      item.xhr = null;
      item.progress = 100;
      item.state = 'done';
      const st = res.file.moderation_status;
      item.shareCode = res.file.share_code || '';
      if (st === 'quarantined') {
        item.statusText = '已觸發安全隔離，暫停公開存取';
        item.shareCode = '';
      } else if (st === 'pending_review') {
        item.statusText = '已上傳 · 背景審核中（完成前不公開）';
      } else {
        item.statusText = '上傳完成';
      }
      updateQueueItemDOM(item);
    } catch (err) {
      item.xhr = null;
      item.state = 'error';
      item.progress = 0;
      item.statusText = err.message;
      toast(err.message);
    }
    if (state.view === 'upload') render();
  }

  async function handleFileUpload(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const items = files.map((file) => {
      const item = {
        id: `q_${++queueSeq}`,
        file,
        tier: state.uploadTier,
        visibility: state.uploadVisibility,
        name: file.name,
        size: file.size,
        progress: 0,
        state: 'pending',
        statusText: '等待安全驗證…',
        shareCode: '',
        xhr: null,
      };
      state.queue.unshift(item);
      return item;
    });
    if (state.view === 'upload') render();

    let batchToken = '';
    try {
      batchToken = await requestShieldTokenModal('upload');
    } catch (err) {
      items.forEach((it) => { it.state = 'error'; it.statusText = err.message || '已取消驗證'; });
      if (state.view === 'upload') render();
      return;
    }

    // Parallel upload with concurrency limit of 3 using the single batch shield token
    const CONCURRENCY = 3;
    let cursor = 0;
    const worker = async () => {
      while (cursor < items.length) {
        const it = items[cursor++];
        await processQueueItem(it, batchToken);
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker));

    const okCount = items.filter((it) => it.state === 'done').length;
    if (okCount > 0) {
      toast(okCount === 1 ? `已上傳 ${items[0].name}，背景審核完成後即開放` : `已完成 ${okCount} 個檔案上傳，背景審核完成前暫不公開`);
      Promise.all([loadFiles(), loadBilling(), loadNotifications()]).then(() => {
        if (state.view === 'files') render();
      }).catch(() => {});
      // Silent follow-up refresh after background AI audit completes
      setTimeout(() => {
        Promise.all([loadFiles(), loadNotifications()]).then(() => {
          if (state.view === 'files') updateFileListDOM();
        }).catch(() => {});
      }, 3500);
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
    if (!code) { state.shareLoading = false; render(); return; }
    state.shareLoading = true;
    progressBar.start();
    render();
    try {
      const res = await api(`/api/share/${code}`);
      state.shareFile = res.file;
    } catch (err) {
      state.shareError = err.message;
    } finally {
      state.shareLoading = false;
      progressBar.done();
    }
    render();
  }

  function copyShareLink(code, btnEl = null) {
    const link = `${location.origin}/d/${code}`;
    if (btnEl) flashCopiedBtn(btnEl);
    navigator.clipboard?.writeText(link).then(() => toast('已複製提取連結'), () => toast(`提取碼：${code}`));
  }

  function render() {
    updateNavActive();
    const viewChanged = state.lastView !== state.view;
    state.lastView = state.view;
    if (state.view === 'files') mainEl.innerHTML = renderFilesView();
    else if (state.view === 'upload') mainEl.innerHTML = renderUploadView();
    else if (state.view === 'download') mainEl.innerHTML = renderDownloadView();
    else if (state.view === 'billing') mainEl.innerHTML = renderBillingView();
    else if (state.view === 'notifications') mainEl.innerHTML = renderNotificationsView();
    else if (state.view === 'support') mainEl.innerHTML = renderSupportView();
    else if (state.view === 'admin') mainEl.innerHTML = renderAdminView();
    if (viewChanged) {
      mainEl.classList.remove('view-enter');
      void mainEl.offsetWidth;
      mainEl.classList.add('view-enter');
    }
    bindViewEvents();
    i18n.translateTree(mainEl);
  }

  function updateFileListDOM() {
    const container = document.getElementById('file-list-container');
    if (!container) return;
    container.innerHTML = renderFileListInner();
    bindFileListEvents();
    i18n.translateTree(container);
  }

  function bindFileListEvents() {
    const container = document.getElementById('file-list-container');
    if (!container) return;
    const btnEmptyUpload = document.getElementById('btn-empty-upload');
    if (btnEmptyUpload) btnEmptyUpload.onclick = () => navigate('upload');
    const btnResetFilter = document.getElementById('btn-reset-file-filter');
    if (btnResetFilter) {
      btnResetFilter.onclick = () => {
        state.fileFilter = 'all';
        state.search = '';
        render();
      };
    }
    container.querySelectorAll('[data-copy]').forEach((btn) => (btn.onclick = () => copyShareLink(btn.dataset.copy, btn)));
    container.querySelectorAll('[data-file-detail]').forEach((btn) => (btn.onclick = () => openFileDetailModal(btn.dataset.fileDetail)));
    container.querySelectorAll('[data-preview-file]').forEach((btn) => {
      btn.onclick = () => {
        const f = state.files.find((x) => x.id === btn.dataset.previewFile);
        if (f) openMediaPreviewModal(f);
      };
    });
    observeLazyThumbs(container);
    container.querySelectorAll('[data-owner-dl]').forEach((btn) => {
      btn.onclick = () => {
        const f = state.files.find((x) => x.id === btn.dataset.ownerDl);
        if (f) ownerDirectDownload(f.id, f.filename);
      };
    });
    container.querySelectorAll('[data-dl-code]').forEach((btn) => {
      btn.onclick = async () => {
        const code = btn.dataset.dlCode;
        const fileObj = state.files.find((x) => x.share_code === code);
        try {
          const st = await requestShieldTokenModal('download', code);
          const dlUrl = `/api/download/${encodeURIComponent(code)}?st=${encodeURIComponent(st)}`;
          await startParallelDownload({
            url: dlUrl,
            filename: fileObj?.filename || code,
            sizeBytes: Number(fileObj?.size_bytes || 0),
            mimeType: fileObj?.mime_type || 'application/octet-stream',
            fallbackHref: dlUrl,
          });
        } catch (err) { if (err.message !== '已取消驗證') toast(err.message); }
      };
    });
    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.onclick = () => {
        const file = state.files.find((f) => f.id === btn.dataset.del);
        if (file) openDeleteConfirmModal(file);
      };
    });
    container.querySelectorAll('[data-retain]').forEach((btn) => {
      btn.onclick = () => openRetain(btn.dataset.retain);
    });
  }

  function bindViewEvents() {
    mainEl.querySelectorAll('[data-auth-open]').forEach((btn) => (btn.onclick = () => openAuthModal(btn.dataset.authOpen)));
    mainEl.querySelectorAll('[data-copy]').forEach((btn) => (btn.onclick = () => copyShareLink(btn.dataset.copy, btn)));

    const gotoDlGuest = document.getElementById('goto-dl-guest');
    if (gotoDlGuest) gotoDlGuest.onclick = () => navigate('download');
    const btnRefreshFiles = document.getElementById('btn-refresh-files');
    if (btnRefreshFiles) {
      btnRefreshFiles.onclick = async () => {
        btnRefreshFiles.classList.add('is-spinning');
        btnRefreshFiles.disabled = true;
        try { await loadFiles(); render(); toast('已更新'); }
        catch (err) { toast(err.message); }
        finally { btnRefreshFiles.classList.remove('is-spinning'); btnRefreshFiles.disabled = false; }
      };
    }
    const btnGotoUpload = document.getElementById('btn-goto-upload');
    if (btnGotoUpload) btnGotoUpload.onclick = () => navigate('upload');
    mainEl.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.onclick = () => {
        state.fileFilter = btn.dataset.filter;
        mainEl.querySelectorAll('[data-filter]').forEach((p) => p.classList.toggle('active', p.dataset.filter === state.fileFilter));
        updateFileListDOM();
      };
    });
    const sortSelect = document.getElementById('file-sort');
    if (sortSelect) {
      sortSelect.onchange = (e) => { state.fileSort = e.target.value; updateFileListDOM(); };
    }
    const btnTogglePreview = document.getElementById('btn-toggle-preview');
    if (btnTogglePreview) {
      btnTogglePreview.onclick = () => {
        state.mediaPreview = !state.mediaPreview;
        try { localStorage.setItem('wd_media_preview', state.mediaPreview ? '1' : '0'); } catch {}
        btnTogglePreview.classList.toggle('active', state.mediaPreview);
        btnTogglePreview.setAttribute('aria-pressed', state.mediaPreview ? 'true' : 'false');
        updateFileListDOM();
        toast(state.mediaPreview ? '已開啟媒體預覽' : '已關閉媒體預覽');
      };
    }
    const searchInput = document.getElementById('file-search');
    if (searchInput) {
      let composing = false;
      let searchDebounce = 0;
      const applySearch = () => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => {
          state.search = searchInput.value;
          updateFileListDOM();
        }, 90);
      };
      searchInput.addEventListener('compositionstart', () => { composing = true; });
      searchInput.addEventListener('compositionend', () => { composing = false; applySearch(); });
      searchInput.addEventListener('input', () => { if (!composing) applySearch(); });
    }
    bindFileListEvents();

    const btnUpBill = document.getElementById('btn-upload-billing');
    if (btnUpBill) btnUpBill.onclick = () => navigate('billing');
    mainEl.querySelectorAll('[data-tier]').forEach((btn) => (btn.onclick = () => { state.uploadTier = btn.dataset.tier; render(); }));
    mainEl.querySelectorAll('[data-uvis]').forEach((btn) => (btn.onclick = () => { state.uploadVisibility = btn.dataset.uvis; render(); }));
    const dropzone = document.getElementById('dropzone'), fileInput = document.getElementById('file-input');
    if (dropzone && fileInput) {
      dropzone.onclick = () => fileInput.click();
      fileInput.onchange = (e) => { handleFileUpload(e.target.files); fileInput.value = ''; };
      dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('dragover'); };
      dropzone.ondragleave = () => dropzone.classList.remove('dragover');
      dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); handleFileUpload(e.dataTransfer.files); };
    }
    const btnClearQueue = document.getElementById('btn-clear-queue');
    if (btnClearQueue) btnClearQueue.onclick = () => { state.queue = state.queue.filter((q) => q.state === 'uploading'); render(); };
    mainEl.querySelectorAll('[data-cancel-q]').forEach((btn) => {
      btn.onclick = () => {
        const item = state.queue.find((q) => q.id === btn.dataset.cancelQ);
        if (item?.abortFn) item.abortFn();
        else if (item?.xhr) item.xhr.abort();
      };
    });
    mainEl.querySelectorAll('[data-retry-q]').forEach((btn) => {
      btn.onclick = () => {
        const item = state.queue.find((q) => q.id === btn.dataset.retryQ);
        if (item && item.file) processQueueItem(item);
      };
    });

    const btnRptAny = document.getElementById('btn-open-report-any');
    if (btnRptAny) btnRptAny.onclick = () => openReportModal(state.shareCodeInput);
    const btnRptFile = document.getElementById('btn-report-file');
    if (btnRptFile && state.shareFile) btnRptFile.onclick = () => openReportModal(state.shareFile.share_code);
    const codeForm = document.getElementById('code-form');
    if (codeForm) codeForm.onsubmit = (e) => { e.preventDefault(); lookupShareCode(document.getElementById('share-code-input').value); };
    mainEl.querySelectorAll('[data-dl-code]').forEach((btn) => {
      btn.onclick = async () => {
        const code = btn.dataset.dlCode;
        try {
          const st = await requestShieldTokenModal('download', code);
          location.href = `/api/download/${encodeURIComponent(code)}?st=${encodeURIComponent(st)}`;
        } catch (err) { if (err.message !== '已取消驗證') toast(err.message); }
      };
    });
    const btnDoDownload = document.getElementById('btn-do-download');
    if (btnDoDownload && state.shareFile) {
      btnDoDownload.onclick = async () => {
        const f = state.shareFile;
        try {
          const st = await requestShieldTokenModal('download', f.share_code);
          state.recentDownloads = [{ share_code: f.share_code, filename: f.filename, size_bytes: f.size_bytes }, ...state.recentDownloads.filter((r) => r.share_code !== f.share_code)].slice(0, 8);
          localStorage.setItem('wd_recent_dl', JSON.stringify(state.recentDownloads));
          const dlUrl = `/api/download/${encodeURIComponent(f.share_code)}?st=${encodeURIComponent(st)}`;
          await startParallelDownload({
            url: dlUrl,
            filename: f.filename,
            sizeBytes: Number(f.size_bytes || 0),
            mimeType: f.mime_type || 'application/octet-stream',
            fallbackHref: dlUrl,
          });
          setTimeout(() => lookupShareCode(f.share_code), 1200);
        } catch (err) { if (err.message !== '已取消驗證') toast(err.message); }
      };
    }
    const btnClearRecent = document.getElementById('btn-clear-recent');
    if (btnClearRecent) btnClearRecent.onclick = () => { state.recentDownloads = []; localStorage.removeItem('wd_recent_dl'); render(); };
    mainEl.querySelectorAll('[data-open-code]').forEach((btn) => (btn.onclick = () => lookupShareCode(btn.dataset.openCode)));

    const btnRefreshBilling = document.getElementById('btn-refresh-billing');
    if (btnRefreshBilling) btnRefreshBilling.onclick = async () => { btnRefreshBilling.classList.add('is-spinning'); btnRefreshBilling.disabled = true; try { await loadBilling(); render(); toast('已更新'); } catch (err) { toast(err.message); } finally { btnRefreshBilling.classList.remove('is-spinning'); btnRefreshBilling.disabled = false; } };
    const btnSettle = document.getElementById('btn-settle-overage');
    if (btnSettle && state.billing) {
      btnSettle.onclick = () => {
        const amt = state.billing.totals.pendingOverageTotalCny;
        if (amt <= 0) return toast('目前無待結算超額費用');
        const bal = Number(state.billing.balance?.availableCny || 0);
        if (bal >= amt) {
          openCheckout('overage', 'overage', amt, 'balance');
        } else {
          toast('帳戶餘額不足，轉為建立付款訂單');
          openCheckout('overage', 'overage', amt, 'online');
        }
      };
    }
    const btnRefreshNotif = document.getElementById('btn-refresh-notif');
    if (btnRefreshNotif) {
      btnRefreshNotif.onclick = async () => {
        btnRefreshNotif.classList.add('is-spinning');
        btnRefreshNotif.disabled = true;
        try { await loadNotifications(); render(); toast('已更新'); }
        catch (err) { toast(err.message); }
        finally { btnRefreshNotif.classList.remove('is-spinning'); btnRefreshNotif.disabled = false; }
      };
    }
    const btnRefreshSupport = document.getElementById('btn-refresh-support');
    if (btnRefreshSupport) {
      btnRefreshSupport.onclick = async () => {
        try {
          state.lastLoadedAt.support = 0;
          await loadSupportTickets();
          render();
          toast('已更新工單紀錄');
        } catch (err) {
          toast(err.message || '載入失敗');
        }
      };
    }
    const supportForm = document.getElementById('support-ticket-form');
    if (supportForm) {
      supportForm.onsubmit = async (ev) => {
        ev.preventDefault();
        if (state.supportSubmitting) return;
        const category = document.getElementById('support-category')?.value || 'other';
        const ref_code = (document.getElementById('support-ref-code')?.value || '').trim();
        const description = (document.getElementById('support-description')?.value || '').trim();
        if (description.length < 5) {
          toast('請詳細描述問題（至少 5 個字）');
          return;
        }
        state.supportSubmitting = true;
        render();
        try {
          const res = await api('/api/support/tickets', {
            method: 'POST',
            body: JSON.stringify({ category, ref_code, description }),
          });
          toast(`工單已提交（${res.ticket?.ticket_no || ''}）`);
          state.lastLoadedAt.support = 0;
          await loadSupportTickets();
        } catch (err) {
          toast(err.message || '提交失敗');
        } finally {
          state.supportSubmitting = false;
          render();
        }
      };
    }
    const btnReadAllNotif = document.getElementById('btn-read-all-notif');
    if (btnReadAllNotif) {
      btnReadAllNotif.onclick = async () => {
        try {
          const res = await api('/api/notifications/read', { method: 'POST', body: JSON.stringify({ all: true }) });
          state.notifications = state.notifications.map((n) => ({ ...n, is_read: 1 }));
          state.notifUnread = Number(res.unreadCount || 0);
          updateNotifBadges();
          render();
          toast('已全部標為已讀');
        } catch (err) { toast(err.message); }
      };
    }
    const btnClearReadNotif = document.getElementById('btn-clear-read-notif');
    if (btnClearReadNotif) {
      btnClearReadNotif.onclick = async () => {
        try {
          await api('/api/notifications', { method: 'DELETE' });
          state.notifications = state.notifications.filter((n) => !n.is_read);
          render();
          toast('已清除已讀通知');
        } catch (err) { toast(err.message); }
      };
    }
    mainEl.querySelectorAll('[data-nfilter]').forEach((btn) => {
      btn.onclick = () => { state.notifFilter = btn.dataset.nfilter; render(); };
    });
    mainEl.querySelectorAll('[data-notif-read]').forEach((btn) => {
      btn.onclick = async () => {
        const nid = btn.dataset.notifRead;
        try {
          const res = await api('/api/notifications/read', { method: 'POST', body: JSON.stringify({ id: nid }) });
          const target = state.notifications.find((n) => n.id === nid);
          if (target) target.is_read = 1;
          state.notifUnread = Number(res.unreadCount ?? state.notifications.filter((n) => !n.is_read).length);
          updateNotifBadges();
          render();
        } catch (err) { toast(err.message); }
      };
    });
    mainEl.querySelectorAll('[data-notif-open-file]').forEach((btn) => {
      btn.onclick = async () => {
        const fid = btn.dataset.notifOpenFile;
        const nid = btn.dataset.notifId;
        const target = state.notifications.find((n) => n.id === nid);
        if (target && !target.is_read) {
          target.is_read = 1;
          state.notifUnread = Math.max(0, state.notifUnread - 1);
          updateNotifBadges();
          api('/api/notifications/read', { method: 'POST', body: JSON.stringify({ id: nid }) }).catch(() => {});
        }
        openFileDetailModal(fid);
      };
    });
    mainEl.querySelectorAll('[data-btab]').forEach((btn) => (btn.onclick = () => { state.billingTab = btn.dataset.btab; render(); }));
    mainEl.querySelectorAll('[data-trend]').forEach((btn) => (btn.onclick = () => { state.trendMetric = btn.dataset.trend; render(); }));
    mainEl.querySelectorAll('[data-buy]').forEach((btn) => (btn.onclick = () => openPackagePayPicker(btn.dataset.buy)));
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
    const cbForm = document.getElementById('circuit-breaker-form');
    if (cbForm) {
      const strictToggle = document.getElementById('cb-strict-toggle');
      const heroEl = document.getElementById('cb-hero');
      if (strictToggle && heroEl) {
        strictToggle.onchange = () => heroEl.classList.toggle('active-strict', strictToggle.checked);
      }
      cbForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btn-save-cb');
        if (btn) btn.disabled = true;
        const fd = new FormData(cbForm);
        try {
          const res = await api('/api/billing/circuit-breaker', {
            method: 'POST',
            body: JSON.stringify({
              blockOverageAll: cbForm.querySelector('[name="blockOverageAll"]')?.checked || false,
              dailyDlEnabled: cbForm.querySelector('[name="dailyDlEnabled"]')?.checked || false,
              dailyDlLimit: Number(fd.get('dailyDlLimit') || 100),
              dailyTrafficGb: Number(fd.get('dailyTrafficGb') || 0),
              monthlyUpEnabled: cbForm.querySelector('[name="monthlyUpEnabled"]')?.checked || false,
              monthlyUpLimit: Number(fd.get('monthlyUpLimit') || 60),
            }),
          });
          if (res.summary) {
            state.billing = res.summary;
            state.lastLoadedAt.billing = Date.now();
          }
          toast('熔斷設置已儲存並生效');
          render();
        } catch (err) {
          toast(err.message);
          if (btn) btn.disabled = false;
        }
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
          const mwPart = res.malware_dispatched ? `，並派發 ${res.malware_dispatched} 檔至 ClamAV/YARA 補掃` : '';
          toast(`重掃完成：檢查 ${res.scanned} 檔，攔截 ${res.flagged} 檔${mwPart}`);
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
      };
    }
    const btnRefreshAdmin = document.getElementById('btn-refresh-admin');
    if (btnRefreshAdmin) btnRefreshAdmin.onclick = async () => { btnRefreshAdmin.classList.add('is-spinning'); btnRefreshAdmin.disabled = true; try { await loadAdminData('all'); render(); toast('已更新'); } catch (err) { toast(err.message); } finally { btnRefreshAdmin.classList.remove('is-spinning'); btnRefreshAdmin.disabled = false; } };
    mainEl.querySelectorAll('[data-atab]').forEach((btn) => (btn.onclick = () => { state.adminTab = btn.dataset.atab; render(); }));
    mainEl.querySelectorAll('[data-qfilter]').forEach((btn) => { btn.onclick = async () => { state.adminQueueFilter = btn.dataset.qfilter; await loadAdminData('queue'); render(); }; });
    mainEl.querySelectorAll('[data-inspect-file]').forEach((btn) => {
      btn.onclick = () => {
        const f = state.adminQueue.find((item) => item.id === btn.dataset.inspectFile);
        if (f) openQueueFileDetailModal(f);
      };
    });
    mainEl.querySelectorAll('[data-rescan-file]').forEach((btn) => {
      btn.onclick = async () => {
        btn.disabled = true;
        try {
          const res = await api(`/api/admin/files/${encodeURIComponent(btn.dataset.rescanFile)}/rescan`, { method: 'POST' });
          toast(res.message || '已派發 ClamAV + YARA 補掃');
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); btn.disabled = false; }
      };
    });
    mainEl.querySelectorAll('[data-review]').forEach((btn) => {
      btn.onclick = async () => {
        const act = btn.dataset.review;
        const fid = btn.dataset.fid;
        const runReview = async () => {
          try {
            await api(`/api/admin/files/${fid}/review`, { method: 'POST', body: JSON.stringify({ action: act }) });
            toast(act === 'restore' ? '檔案已還原上架' : act === 'reject' ? '已下架（7 天內可還原）' : '審核已執行');
            await loadAdminData();
            render();
          } catch (err) { toast(err.message); }
        };
        if (act === 'reject') {
          openAdminRejectConfirmModal(btn.dataset.fname || '', runReview);
        } else {
          await runReview();
        }
      };
    });
    mainEl.querySelectorAll('[data-rstatus]').forEach((btn) => { btn.onclick = () => { state.adminReportStatus = btn.dataset.rstatus; render(); }; });
    mainEl.querySelectorAll('[data-rcat]').forEach((btn) => { btn.onclick = () => { state.adminReportCat = btn.dataset.rcat; render(); }; });
    const rptSearch = document.getElementById('admin-rpt-search');
    if (rptSearch) {
      rptSearch.oninput = (e) => {
        state.adminReportSearch = e.target.value;
        render();
        const el = document.getElementById('admin-rpt-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      };
    }
    mainEl.querySelectorAll('[data-inspect-rpt]').forEach((btn) => {
      btn.onclick = () => {
        const rpt = state.adminReports.find((r) => r.id === btn.dataset.inspectRpt);
        if (rpt) openReportDetailModal(rpt);
      };
    });
    mainEl.querySelectorAll('[data-csam-st]').forEach((btn) => {
      btn.onclick = async () => { try { await api(`/api/admin/csam/incidents/${btn.dataset.cid}`, { method: 'POST', body: JSON.stringify({ compliance_status: btn.dataset.csamSt }) }); toast('事件狀態已更新'); await loadAdminData(); render(); } catch (err) { toast(err.message); } };
    });
    const csamPolicyForm = document.getElementById('csam-policy-form');
    if (csamPolicyForm) {
      csamPolicyForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await api('/api/admin/settings', {
            method: 'POST',
            body: JSON.stringify({
              ai_vision_csam_enabled: Number(fd.get('ai_vision_csam_enabled')),
              ai_text_guard_enabled: Number(fd.get('ai_text_guard_enabled')),
              auto_suspend_csam_uploader: Number(fd.get('auto_suspend_csam_uploader')),
              strict_media_pre_review: Number(fd.get('strict_media_pre_review')),
            }),
          });
          toast('CSAM 防護策略已更新');
          await loadAdminData();
          render();
        } catch (err) { toast(err.message); }
      };
    }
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
    const payConfigForm = document.getElementById('payment-config-form');
    if (payConfigForm) {
      payConfigForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await api('/api/admin/payment-config', { method: 'POST', body: JSON.stringify({ header_tip: fd.get('header_tip'), footer_note: fd.get('footer_note') }) });
          toast('付款頁文案已更新');
          await Promise.all([loadAdminData(), loadPaymentMethods()]);
          render();
        } catch (err) { toast(err.message); }
      };
    }
    const btnCancelPm = document.getElementById('btn-cancel-pm-edit');
    if (btnCancelPm) btnCancelPm.onclick = () => { state.editingPaymentId = ''; render(); };
    const payMethodForm = document.getElementById('payment-method-form');
    if (payMethodForm) {
      payMethodForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const isEdit = Boolean(state.editingPaymentId);
        const url = isEdit ? `/api/admin/payment-methods/${state.editingPaymentId}` : '/api/admin/payment-methods';
        try {
          await api(url, { method: isEdit ? 'PUT' : 'POST', body: fd });
          state.editingPaymentId = '';
          toast(isEdit ? '付款方式已更新' : '已新增付款方式');
          await Promise.all([loadAdminData(), loadPaymentMethods()]);
          render();
        } catch (err) { toast(err.message); }
      };
    }
    mainEl.querySelectorAll('[data-edit-pm]').forEach((btn) => {
      btn.onclick = () => { state.editingPaymentId = btn.dataset.editPm; render(); };
    });
    mainEl.querySelectorAll('[data-toggle-pm]').forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/api/admin/payment-methods/${btn.dataset.togglePm}`, { method: 'PATCH', body: JSON.stringify({ enabled: Number(btn.dataset.enabled) }) });
          await Promise.all([loadAdminData(), loadPaymentMethods()]);
          render();
        } catch (err) { toast(err.message); }
      };
    });
    mainEl.querySelectorAll('[data-del-pm]').forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/api/admin/payment-methods/${btn.dataset.delPm}`, { method: 'DELETE' });
          if (state.editingPaymentId === btn.dataset.delPm) state.editingPaymentId = '';
          toast('已刪除付款方式');
          await Promise.all([loadAdminData(), loadPaymentMethods()]);
          render();
        } catch (err) { toast(err.message); }
      };
    });
  }

  document.querySelectorAll('[data-view]').forEach((btn) => (btn.onclick = () => navigate(btn.dataset.view)));
  ['brand-home', 'mobile-brand'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.onclick = () => navigate('files');
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('files'); } };
  });
  window.addEventListener('popstate', initRoute);

  // Global Drag-and-Drop Upload Overlay
  const dropOverlay = document.getElementById('global-drop-overlay');
  const dropOverlaySub = document.getElementById('global-drop-sub');
  let dragDepth = 0;
  const hasFilesDrag = (e) => Array.from(e.dataTransfer?.types || []).includes('Files');
  window.addEventListener('dragenter', (e) => {
    if (!state.user || !hasFilesDrag(e)) return;
    e.preventDefault();
    dragDepth++;
    if (dropOverlay && state.view !== 'upload') {
      if (dropOverlaySub) dropOverlaySub.textContent = `放開後將上傳至「${tierLabel(state.uploadTier)}空間」`;
      dropOverlay.classList.remove('hidden');
    }
  });
  window.addEventListener('dragover', (e) => {
    if (!state.user || !hasFilesDrag(e)) return;
    e.preventDefault();
  });
  window.addEventListener('dragleave', (e) => {
    if (!state.user || !hasFilesDrag(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0 && dropOverlay) dropOverlay.classList.add('hidden');
  });
  window.addEventListener('drop', (e) => {
    if (!state.user || !hasFilesDrag(e)) return;
    const isDropzone = Boolean(e.target?.closest?.('#dropzone'));
    dragDepth = 0;
    if (dropOverlay) dropOverlay.classList.add('hidden');
    if (isDropzone) return;
    e.preventDefault();
    const files = e.dataTransfer?.files;
    if (files && files.length) {
      if (state.view !== 'upload') navigate('upload');
      handleFileUpload(files);
    }
  });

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
    else if (path === '/notifications') state.view = 'notifications';
    else if (path === '/support') state.view = 'support';
    else if (path === '/admin') state.view = 'admin';
    else state.view = 'files';

    const tasks = [];
    if (state.user) tasks.push(loadFiles(), loadBilling(), loadNotifications());
    if (state.adminAuthed) tasks.push(loadAdminData());
    if (tasks.length) Promise.all(tasks).then(render).catch(() => render());
    render();
  }

  // Auto-translate dynamic modal updates (Shield, Email Verify, File Detail, Checkout, Admin)
  let modalObsBusy = false;
  const modalObs = new MutationObserver(() => {
    if (modalObsBusy) return;
    modalObsBusy = true;
    try { i18n.translateTree(modalRoot); } finally { modalObsBusy = false; }
  });
  modalObs.observe(modalRoot, { childList: true, subtree: true, characterData: true });

  i18n.syncChrome();
  i18n.onChange(() => {
    renderAccountChrome();
    render();
    i18n.translateTree(modalRoot);
  });

  initRoute();
})();
