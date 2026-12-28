(function () {
  const STORAGE_KEY = 'wd_lang';
  const SUPPORTED = ['zh-Hant', 'zh-Hans', 'en'];

  function detectDefaultLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch {}
    const nav = String(navigator.language || 'zh-Hant').toLowerCase();
    if (nav.startsWith('zh-cn') || nav.startsWith('zh-sg') || nav.includes('hans')) return 'zh-Hans';
    if (nav.startsWith('zh')) return 'zh-Hant';
    return 'en';
  }

  let currentLang = detectDefaultLang();

  // Traditional -> Simplified idiomatic phrase overrides (applied before char map)
  const HANS_PHRASES = [
    ['檔案', '文件'],
    ['單檔', '单文件'],
    ['大檔', '大文件'],
    ['小檔', '小文件'],
    ['檔名', '文件名'],
    ['副檔名', '扩展名'],
    ['預設', '默认'],
    ['伺服器', '服务器'],
    ['網路', '网络'],
    ['連結', '链接'],
    ['資訊', '信息'],
    ['佇列', '队列'],
    ['硬碟', '硬盘'],
    ['軟體', '软件'],
    ['滑塊', '滑块'],
    ['行動導覽', '移动导航'],
    ['主導覽', '主导航'],
    ['重新整理', '刷新'],
    ['帳號', '账号'],
    ['帳戶', '账户'],
    ['電子郵件', '电子邮件'],
    ['電郵', '邮箱'],
    ['紀錄', '记录'],
    ['設定', '设置'],
    ['啟用', '启用'],
    ['停用', '停用'],
    ['複製', '复制'],
    ['已複製', '已复制'],
    ['登入', '登录'],
    ['登出', '退出登录'],
    ['註冊', '注册'],
    ['舉報', '举报'],
    ['審核', '审核'],
    ['隔離', '隔离'],
    ['核准', '批准'],
    ['駁回', '驳回'],
    ['雜湊', '哈希'],
    ['憑證', '凭证'],
    ['視窗', '窗口'],
    ['貼上', '粘贴'],
    ['點選', '点击'],
    ['點擊', '点击'],
    ['選填', '选填'],
    ['組合', '套餐'],
    ['帳單', '账单'],
    ['計費', '计费'],
    ['餘額', '余额'],
    ['預充值', '预充值'],
    ['自定義', '自定义'],
    ['自訂', '自定义'],
    ['執行者', '执行人'],
    ['操作日誌', '操作日志'],
    ['來源網站', '来源网站'],
    ['來源地區', '来源地区'],
    ['獨立訪客', '独立访客'],
    ['直連', '直连'],
    ['壓縮包', '压缩包'],
    ['可執行檔', '可执行文件'],
    ['偽裝副檔名', '伪装扩展名'],
    ['補掃', '补扫'],
    ['全庫重掃', '全库重扫'],
    ['詳情與預覽', '详情与预览'],
    ['詳情與處置', '详情与处置'],
    ['詳情與權限', '详情与权限'],
    ['支援', '支持'],
  ];

  // Comprehensive Traditional -> Simplified single-character map covering all UI & backend chars
  const T2S_FROM = '並為偽傳僅優儲允兒內兩冊准切別刪制則剝剩動勢區協單嚴圖執報塊填增夠奪奧審寫寶封將尋對導層嵌帳幣幫序庫廢建彙影復徹態憑應截戶掃授排接推描提換援搜擁擇擊操擎據攔收改敗數斷於時暫會來條標機檔檢檻權款歸氣洩流消涉淆溫準無煩熔獨現產當登發確碼禁移稱積空窗競筆策算管篩簡籤糊紀紋級累細組結絡統經網緊線編緩總繫罩置義聯舉舊薦藏處虛號衝補裝製複規視覺覽觸訂計訊記訪設許註評詞試詳誌認說請證護變買費貼資購超趨跡軌軟載輯輸轉這進逾運過達違遮選郵配釣鈕錄鍵鎖鑰門閉開間關防限除隊隔隨險隱雜離雲電需響頁頂項須預題額類顯風餘駁驗體魚黑點齊';
  const T2S_TO   = '并为伪传仅优储允儿内两册准切别删制则剥剩动势区协单严图执报块填增够夺奥审写宝封将寻对导层嵌帐币帮序库废建汇影复彻态凭应截户扫授排接推描提换援搜拥择击操擎据拦收改败数断于时暂会来条标机档检槛权款归气泄流消涉淆温准无烦熔独现产当登发确码禁移称积空窗竞笔策算管筛简签糊纪纹级累细组结络统经网紧线编缓总系罩置义联举旧荐藏处虚号冲补装制复规视觉览触订计讯记访设许注评词试详志认说请证护变买费贴资购超趋迹轨软载辑输转这进逾运过达违遮选邮配钓钮录键锁钥门闭开间关防限除队隔随险隐杂离云电需响页顶项须预题额类显风余驳验体鱼黑点齐';
  const T2S_MAP = {};
  for (let i = 0; i < T2S_FROM.length; i++) T2S_MAP[T2S_FROM[i]] = T2S_TO[i];

  function toHans(str) {
    let out = String(str);
    for (let i = 0; i < HANS_PHRASES.length; i++) {
      const [k, v] = HANS_PHRASES[i];
      if (out.includes(k)) out = out.split(k).join(v);
    }
    let res = '';
    for (let i = 0; i < out.length; i++) {
      const ch = out[i];
      res += T2S_MAP[ch] || ch;
    }
    return res;
  }

  // Exact English translations for UI chrome, views, modals, labels, buttons, statuses, and errors
  const EN_EXACT = {
    // Nav & Chrome
    '檔案': 'Files',
    '上傳': 'Upload',
    '下載': 'Download',
    '計費': 'Billing',
    '通知': 'Alerts',
    '支援': 'Support',
    '登入以檢視通知面板': 'Sign in to view notifications',
    '即時接收檔案審核狀態、安全掃描攔截原因與帳號提醒': 'Receive real-time file review status and security scan alerts.',
    '全部標為已讀': 'Mark all read',
    '清除已讀': 'Clear read',
    '未讀': 'Unread',
    '審核中': 'Reviewing',
    '不通過': 'Rejected',
    '審核不通過': 'Rejected',
    '目前沒有通知': 'No notifications yet',
    '當檔案進入審核、通過或因安全／違規原因未通過時，系統會在此通知您': 'You will be notified here when a file enters review, is approved, or is rejected.',
    '檢視檔案': 'View file',
    '已讀': 'Mark read',
    '已全部標為已讀': 'All marked as read',
    '已清除已讀通知': 'Cleared read notifications',
    '文件審核中': 'File Under Review',
    '文件審核不通過': 'File Rejected',
    '文件審核通過': 'File Approved',
    '原因：惡意代碼': 'Reason: Malicious code',
    '原因：嚴重違規內容': 'Reason: Severe policy violation',
    '原因：敏感內容': 'Reason: Sensitive content',
    '原因：版權侵權': 'Reason: Copyright infringement',
    '原因：內容違規': 'Reason: Policy violation',
    '原因：媒體安全複審': 'Reason: Media safety review',
    '原因：可疑代碼特徵待複審': 'Reason: Suspicious code pending review',
    '原因：內容安全檢查': 'Reason: Content safety check',
    '原因：已恢復正常存取': 'Reason: Access restored',
    '管理': 'Admin',
    '登入 / 註冊': 'Sign in / Sign up',
    '登入': 'Sign in',
    '註冊': 'Sign up',
    '登出': 'Sign out',
    '已登出': 'Signed out',
    '已更新': 'Refreshed',
    '關閉': 'Close',
    '取消': 'Cancel',
    '重試': 'Retry',
    '複製': 'Copy',
    '已複製': 'Copied',
    '編輯': 'Edit',
    '刪除': 'Delete',
    '儲存': 'Save',
    '確認刪除': 'Delete file',
    '載入中…': 'Loading…',
    '放開即可上傳至 Wusper Drive': 'Drop files to upload to Wusper Drive',
    '將自動上傳至當前選擇的空間': 'Files will upload to your selected storage tier',

    // Files View
    '免登入下載': 'Guest Download',
    '重新整理': 'Refresh',
    '上傳檔案': 'Upload Files',
    '登入以管理雲端檔案': 'Sign in to manage your files',
    '上傳與管理檔案需要帳號，下載則免登入': 'An account is required to upload and manage files. Downloads require no sign-in.',
    '到期後仍可下載 1 天（緩和）；接著 2 天無法下載，只能充值保留（緩衝）；緩衝結束後系統會刪除檔案，且無法復原。永久檔案不受影響。':
      'After expiry: 1-day grace period (still downloadable) → 2-day buffer (downloads paused; retain via top-up) → permanently purged. Permanent files never expire.',
    '全部': 'All',
    '永久': 'Permanent',
    '30天': '30 Days',
    '7天': '7 Days',
    '最新上傳': 'Newest',
    '檔案大小': 'File size',
    '下載次數': 'Downloads',
    '檔名排序': 'Name A–Z',
    '搜尋檔名或提取碼': 'Search filename or code',
    '尚無檔案': 'No files yet',
    '上傳後將自動產生免登入提取連結，也可以直接把檔案拖進視窗': 'Upload files to generate a guest share link, or drag and drop files anywhere.',
    '立即上傳': 'Upload now',
    '找不到符合條件的檔案': 'No matching files',
    '清除篩選': 'Clear filters',
    '詳情': 'Details',
    '媒體預覽': 'Media Preview',
    '預覽': 'Preview',
    '預覽媒體': 'Preview media',
    '載入預覽中…': 'Loading preview…',
    '檔案詳情': 'File Details',
    '已開啟媒體預覽': 'Media preview enabled',
    '已關閉媒體預覽': 'Media preview off',
    '連結': 'Link',
    '複製連結': 'Copy link',
    '已複製提取連結': 'Share link copied',
    '充值保留': 'Retain',
    '本人下載': 'Download',
    '使用中': 'Active',
    '緩和期': 'Grace',
    '緩衝期': 'Buffer',
    '永久有效': 'Never expires',
    '已過期': 'Expired',
    '緩和期 · 仍可下載': 'Grace · Downloadable',
    '緩衝期 · 需充值保留': 'Buffer · Retain required',
    '已逾緩衝期': 'Purge pending',
    '私有': 'Private',
    '公開': 'Public',
    '已達上限': 'Limit reached',
    '正常': 'Approved',
    '待審核': 'Pending',
    '已隔離': 'Quarantined',
    '已下架': 'Removed',
    '確認刪除檔案': 'Delete File',
    '檔案名稱': 'Filename',
    '提取碼': 'Share code',
    '刪除後將立即移除雲端物件與分享連結，且無法復原。': 'This permanently deletes the cloud object and share link. This action cannot be undone.',
    '已刪除檔案': 'File deleted',
    '開始下載': 'Download started',

    // File Detail & Analytics Modal
    '檔案詳細管理': 'File Details & Management',
    '詳情與權限': 'Details & Access',
    '單檔流量分析': 'Share Analytics',
    '大小 / 保存週期': 'Size / Tier',
    '到期狀態': 'Expiry',
    '累計下載 / 流量': 'Downloads / Traffic',
    '建立時間': 'Created',
    'SHA-256 指紋': 'SHA-256 Hash',
    '存取權限（公開 / 私有）': 'Visibility (Public / Private)',
    '公開分享': 'Public Share',
    '任何擁有提取碼或連結的人均可驗證下載': 'Anyone with the share code or link can verify and download.',
    '僅本人私有': 'Private (Owner Only)',
    '關閉公開提取頁與下載連結，僅擁有者本人可存取': 'Disables public share page and links. Only you can download.',
    '單檔下載次數上限（達上限自動隱藏／停用連結，留空或 0 表示不限）': 'Max downloads limit (auto-disables link when reached; blank or 0 = unlimited)',
    '例如 50（留空不限）': 'e.g. 50 (blank = unlimited)',
    '儲存權限設定': 'Save settings',
    '重置提取碼': 'Reset code',
    '已設為僅本人私有': 'Set to Private (Owner Only)',
    '已儲存檔案權限設定': 'File settings saved',
    '累計下載': 'Total Downloads',
    '累計流量': 'Total Traffic',
    '今日下載 / 流量': 'Today',
    '近 7 日獨立訪客': '7d Unique Visitors',
    '提取碼 7 日趨勢': '7-Day Share Trend',
    '次數': 'Count',
    '流量 (MB)': 'Traffic (MB)',
    '來源地區': 'Top Regions',
    '尚無下載地區紀錄': 'No region data yet',
    '來源網站': 'Top Referrers',
    '尚無來源網站紀錄': 'No referrer data yet',
    '時間': 'Time',
    '地區': 'Region',
    '來源': 'Referrer',
    '流量': 'Traffic',
    '訪客': 'Visitor',
    '尚無下載紀錄': 'No download events yet',
    '直接存取': 'Direct',
    '站內提取頁': 'Drive Share Page',

    // Upload View
    '登入以上傳檔案': 'Sign in to upload files',
    '支援 15GB 永久、25GB 30天、60GB 7天免費空間': 'Includes 15 GB Permanent, 25 GB 30-day, and 60 GB 7-day free storage.',
    '查看額度': 'View quota',
    '永久空間': 'Permanent',
    '15 GB 免費': '15 GB free',
    '30 天空間': '30 Days',
    '25 GB 免費': '25 GB free',
    '7 天空間': '7 Days',
    '60 GB 免費': '60 GB free',
    '上傳後僅本人可檢視與下載，不開放提取碼公開存取': 'Private after upload — only you can view and download.',
    '上傳後產生免登入提取碼，可於檔案詳情隨時改為私有或設下載上限': 'Generates a guest share code. You can switch to private or cap downloads anytime.',
    '拖放檔案至此，或點擊選擇': 'Drag & drop files here, or click to browse',
    '清除已完成': 'Clear finished',
    '排隊中…': 'Queued…',
    '等待安全驗證…': 'Waiting for security check…',
    '正在上傳…': 'Uploading…',
    '伺服器掃描與寫入中…': 'Scanning & saving…',
    '正在並列上傳…': 'Uploading in parallel…',
    '寫入雲端中…': 'Saving to cloud…',
    '正在合併雲端分片…': 'Finalizing chunks…',
    '6 線程加速準備中…': 'Starting 6-thread download…',
    '正在合併儲存…': 'Saving file…',
    '下載完成': 'Download complete',
    '已取消下載': 'Download cancelled',
    '已上傳 · 背景審核中（完成前不公開）': 'Uploaded · Auditing in background (private until cleared)',
    '上傳完成': 'Completed',
    '已取消上傳': 'Upload cancelled',
    '已觸發安全隔離，暫停公開存取': 'Quarantined by security scan',
    '已上傳，正等待內容審核': 'Uploaded · Pending review',

    // Download View
    '舉報檔案': 'Report File',
    '輸入 6 位提取碼或貼上連結': 'Enter 6-char share code or paste link',
    '提取': 'Retrieve',
    '保存週期': 'Retention',
    '累計下載': 'Downloads',
    '此檔案處於緩和期（到期後 1 天），目前仍可下載。': 'This file is in its 1-day grace period and can still be downloaded.',
    '立即下載': 'Download Now',
    '舉報': 'Report',
    '近期下載': 'Recent Downloads',
    '清除': 'Clear',

    // Billing View
    '登入以檢視計費面板': 'Sign in to view billing',
    '管理 100GB 免費分層額度、上下傳次數與計費組合': 'Manage your 100 GB free tiered quota, usage, packages, and circuit breakers.',
    '更新數據': 'Refresh',
    '超額結算': 'Settle Overage',
    '圖表總覽': 'Overview',
    '明細清單': 'Breakdown',
    '計費組合': 'Packages',
    '帳單紀錄': 'Orders',
    '熔斷設置': 'Circuit Breaker',
    '帳戶餘額': 'Account Balance',
    '超額計費預設扣除餘額': 'Overage defaults to balance',
    '已用空間': 'Storage Used',
    '免費額度 100 GB': '100 GB free quota',
    '每小時被下載': 'Hourly Downloads',
    '超出 ¥0.1 / 100次': 'Overage ¥0.10 / 100',
    '今日上傳': 'Daily Uploads',
    '超出 ¥0.7 / 100次': 'Overage ¥0.70 / 100',
    '待結算超額': 'Pending Overage',
    '預設使用帳戶餘額結算': 'Settled from balance by default',
    '空間分層分佈': 'Storage Tier Distribution',
    '100 GB 免費': '100 GB Free',
    '永久免費': 'Permanent Free',
    '30天免費': '30-Day Free',
    '7天免費': '7-Day Free',
    '7 日用量趨勢': '7-Day Usage Trend',
    '項目': 'Item',
    '免費額度': 'Free Quota',
    '已使用': 'Used',
    '超出計費標準': 'Overage Rate',
    '預估費用': 'Est. Cost',
    '永久免費儲存空間': 'Permanent Free Storage',
    '30 天免費儲存空間': '30-Day Free Storage',
    '7 天免費儲存空間': '7-Day Free Storage',
    '免費每小時被下載次數（含本人）': 'Free Hourly Downloads (incl. owner)',
    '免費每日上傳次數': 'Free Daily Uploads',
    '預充值自定義金額': 'Custom Balance Top-Up',
    '金額（人民幣）': 'Amount (CNY)',
    '例如 50.00': 'e.g. 50.00',
    '建立預充值訂單': 'Create Top-Up Order',
    '已支付金額將計入帳戶預充值餘額。': 'Paid amounts are credited to your account balance.',
    '推薦': 'Popular',
    '立即購買': 'Purchase',
    '目前尚未啟用上傳組合': 'No active upload packages',
    '生效中': 'Active',
    '點擊任一筆訂單可查看詳情與付款資訊，待支付訂單超過 2 小時將自動取消。': 'Click any order to view details and payment info. Unpaid orders expire after 2 hours.',
    '尚無訂單紀錄': 'No orders yet',
    '查看詳情': 'View details',
    '待支付': 'Pending',
    '已支付': 'Paid',
    '已取消': 'Cancelled',
    '超額結算': 'Overage',
    '預充值': 'Top-Up',
    '微信支付': 'WeChat Pay',
    '支付寶': 'Alipay',
    '帳戶餘額': 'Balance',
    '訂單詳情': 'Order Details',
    '訂單編號': 'Order No.',
    '類型': 'Type',
    '項目代碼': 'Item Code',
    '金額': 'Amount',
    '支付方式': 'Payment Method',
    '狀態': 'Status',
    '相關檔案': 'Related File',
    '無': 'None',
    '支付時間': 'Paid At',
    '複製單號': 'Copy ID',
    '已複製訂單號': 'Order ID copied',
    '選擇購買方式': 'Choose Payment Method',
    '組合名稱': 'Package',
    '額度內容': 'Allowance',
    '應付金額': 'Total Due',
    '使用帳戶餘額購買': 'Pay with Balance',
    '使用付款方式支付': 'Pay Online',
    '建立訂單並使用微信支付等收款方式': 'Create order and pay via WeChat Pay or other methods',
    '目前無待結算超額費用': 'No pending overage charges',
    '正在建立訂單…': 'Creating order…',
    '正在建立保留訂單…': 'Creating retain order…',
    '請稍候，切勿重複點擊': 'Please wait…',

    // Circuit Breaker Panel
    '嚴格零超額熔斷模式': 'Strict Zero-Overage Circuit Breaker',
    '目前已有規則觸發熔斷': 'Circuit Tripped',
    '保護運行中': 'Active Protection',
    '未啟用': 'Inactive',
    '開啟後，達每小時 30 次免費下載時將自動暫停所有公開提取碼下載；達每日 60 次免費上傳（且無生效組合）時自動攔截上傳，徹底防止提取碼外洩被刷而產生超額費用。本人於檔案頁直接下載不受影響。':
      'When enabled, public share downloads pause automatically at 30/hr free quota, and uploads stop at 60/day when no active package covers them—preventing unexpected overage fees from leaked links. Owner direct downloads remain unaffected.',
    '每日公開下載上限': 'Daily Public Download Cap',
    '每日公開流量上限': 'Daily Public Traffic Cap',
    '每日上傳次數上限': 'Daily Upload Cap',
    '已觸發熔斷': 'Tripped',
    '不限': 'Unlimited',
    '填 0 表示不限制': '0 = Unlimited',
    '自訂每日次數上限（次 / 日）': 'Custom daily limit (downloads / day)',
    '自訂每日出網流量上限（GB，0 為不限）': 'Custom daily traffic cap (GB, 0 = unlimited)',
    '自訂每日上傳次數上限（次 / 日）': 'Custom daily limit (uploads / day)',
    '熔斷設置立即生效，每日計數於 UTC+8 零點自動歸零。': 'Changes take effect immediately. Daily counters reset at 00:00 UTC+8.',
    '儲存熔斷設置': 'Save Circuit Breaker',
    '熔斷設置已儲存並生效': 'Circuit breaker settings saved',

    // Auth & Personal Email Verification & Shield
    '註冊帳號': 'Create Account',
    '登入帳號': 'Sign In',
    '帳號名稱': 'Username',
    '輸入使用者名稱': 'Enter username',
    '個人郵箱真人驗證': 'Personal Email Verification',
    '待驗證': 'Pending',
    '等待收信': 'Awaiting email',
    '已驗證': 'Verified',
    '名稱已佔用': 'Taken',
    '寄送至': 'Send to',
    '郵件標題': 'Subject',
    '請先輸入上方帳號名稱': 'Enter username above first',
    '開啟郵件寄送': 'Open Mail App',
    '檢查驗證狀態': 'Check Status',
    '密碼': 'Password',
    '至少 8 個字元': 'At least 8 characters',
    '輸入密碼': 'Enter password',
    '建立帳號': 'Create Account',
    '立即登入': 'Sign In',
    '或': 'or',
    '使用 Google 登入': 'Continue with Google',
    '已有帳號？前往登入': 'Already have an account? Sign in',
    '沒有帳號？立即註冊': "Don't have an account? Sign up",
    '安全驗證': 'Security Check',
    '正在驗證您不是機器人…': 'Verifying you are human…',
    '請拖動方塊完成人機驗證': 'Slide to complete verification',
    '請輸入圖形驗證碼並拖動方塊': 'Enter the code and slide to verify',
    '輸入上方 4 位驗證碼': 'Enter 4-character code',
    '輸入驗證碼後，拖動方塊對齊虛線框': 'Enter code, then slide to align',
    '換一張': 'Refresh',
    '正在核驗安全憑證…': 'Verifying security credentials…',
    '請先輸入上方 4 位圖形驗證碼再拖動滑塊': 'Enter the 4-character code before sliding',
    '拖動黑色方塊對齊虛線框': 'Drag square into dashed box',
    '正在核驗操作軌跡…': 'Verifying interaction…',
    '已通過安全驗證': 'Verification passed',
    '隱私安全驗證': 'Privacy-first verification',
    '已取消驗證': 'Verification cancelled',
    '已複製收件地址': 'Verification email copied',
    '已複製郵件標題（用戶名稱）': 'Subject (username) copied',
    '個人郵箱驗證已通過': 'Personal email verified',
    '此帳號名稱已被使用，請更換其他名稱後再寄信驗證': 'Username is already taken. Choose another name before emailing.',
    '尚未收到對應的個人郵箱驗證信，請確認收件地址與標題完全相符': 'No matching email received yet. Check recipient and exact subject.',
    '請先輸入至少 2 個字元的帳號名稱': 'Enter a username of at least 2 characters first',
    '登入成功': 'Signed in',
    '註冊並登入成功': 'Account created & signed in',
    '請先完成安全驗證': 'Please complete security verification first',
    '請先完成個人郵箱真人驗證': 'Please complete personal email verification first',
    '登入憑證已過期，請重新登入': 'Session expired, please sign in again',

    // Report Modal
    '舉報違規檔案': 'Report File',
    '檔案提取碼或連結': 'Share code or link',
    '違規類別': 'Category',
    '補充說明': 'Details',
    '簡述違規原因（選填）': 'Describe the issue (optional)',
    '聯絡信箱（選填）': 'Contact email (optional)',
    '接收處置進度通知': 'For status updates',
    '提交舉報': 'Submit Report',

    // Admin Panel
    '管理員密鑰驗證': 'Admin Key Verification',
    '獨立授權': 'Standalone Auth',
    '管理員密鑰（不經由帳密系統）': 'Admin Access Key',
    '驗證並進入面板': 'Verify & Enter',
    '全庫重掃': 'Full Rescan',
    '更新': 'Refresh',
    '鎖定': 'Lock',
    '待審核檔案': 'Pending Review',
    '已隔離檔案': 'Quarantined',
    '待處理舉報': 'Open Reports',
    'CSAM 待通報': 'Pending CSAM',
    '審核佇列': 'Review Queue',
    '舉報中心': 'Reports',
    'CSAM 防護': 'CSAM Shield',
    '策略與規則': 'Policies & Rules',
    '付款頁': 'Payments',
    '操作日誌': 'Audit Logs',
    '需處理': 'Needs Action',
    '已通過': 'Approved',
    '佇列已清空': 'Queue is clear',
    '目前沒有待審核項目': 'No items awaiting review',
    '詳情與預覽': 'Inspect',
    '補掃': 'Rescan',
    '核准': 'Approve',
    '隔離': 'Quarantine',
    '下架': 'Remove',

    // Common Backend Errors
    '找不到此檔案或連結已失效': 'File not found or link expired',
    '找不到檔案': 'File not found',
    '此檔案已設為私有，僅擁有者本人可存取': 'This file is private and only accessible by its owner',
    '此分享連結已達設定的下載次數上限，已自動停用': 'This share link reached its download limit and has been disabled',
    '檔案擁有者已啟用免費額度熔斷保護，今日公開下載已暫停': 'Public downloads paused by owner’s free-tier circuit breaker',
    '檔案擁有者已啟用每日下載次數熔斷上限，今日公開下載已暫停': 'Public downloads paused by owner’s daily download limit',
    '檔案擁有者已啟用每日流量熔斷上限，今日公開下載已暫停': 'Public downloads paused by owner’s daily traffic limit',
    '此檔案因違反安全與合規政策，已停止存取': 'Access restricted due to safety & compliance policy',
    '此檔案正在審核中，暫時無法提取': 'This file is under review and temporarily unavailable',
    '帳號或密碼錯誤': 'Invalid username or password',
    '此帳號名稱已被使用': 'Username is already taken',
    '操作失敗': 'Operation failed',
    '網路連線異常，上傳中斷': 'Network error, upload interrupted',

    // Support View
    '登入以提交支援工單': 'Sign in to submit a support ticket',
    '選擇問題類型並詳細描述遇到的狀況，系統會記錄您的用戶名稱以便管理員追蹤與回覆':
      'Choose an issue category and describe the problem in detail. Your username will be recorded so admins can track and reply.',
    '遇到檔案審核、上傳下載、付款或帳號問題時，可在此提交工單由管理員處理。':
      'Submit a ticket for admin assistance with file reviews, uploads/downloads, billing, or account issues.',
    '提交新工單': 'Submit a New Ticket',
    '提交工單將會記錄您的用戶名稱（': 'Submitting a ticket will record your username (',
    '），以便管理員核對帳號狀態並回覆處理進度。': ') so administrators can verify your account and follow up.',
    '問題類型 *': 'Issue Category *',
    '檔案審核／誤封申訴': 'File Review / Appeal',
    '上傳／下載異常': 'Upload / Download Issue',
    '付款／套餐問題': 'Billing / Package Issue',
    '帳號與登入': 'Account & Sign-in',
    '其他': 'Other',
    '關聯分享碼或訂單號（選填）': 'Related Share Code or Order No. (Optional)',
    '例如 8ZWDYP 或 WD2026...': 'e.g. 8ZWDYP or WD2026...',
    '詳細描述遇到的問題 *': 'Describe the Issue in Detail *',
    '請詳細描述發生時間、操作步驟、錯誤訊息或希望協助的內容（至少 5 字）…':
      'Include timing, steps taken, error messages, or what you need help with (at least 5 characters)…',
    '管理員回覆後，除了顯示於下方紀錄，也會同步發送站內通知。':
      'Admin replies appear below and are also sent as in-app alerts.',
    '提交工單': 'Submit Ticket',
    '提交中…': 'Submitting…',
    '載入工單紀錄中…': 'Loading tickets…',
    '目前尚無工單紀錄，若遇到問題可由上方表單提交。':
      'No tickets yet. Use the form above if you need help.',
    '關聯編號：': 'Reference: ',
    '管理員回覆': 'Admin Reply',
    '待處理': 'Open',
    '處理中': 'In Progress',
    '已回覆': 'Replied',
    '已解決': 'Resolved',
    '已關閉': 'Closed',
    '已更新工單紀錄': 'Tickets refreshed',
    '載入失敗': 'Failed to load',
    '提交失敗': 'Submission failed',
    '請詳細描述問題（至少 5 個字）': 'Please describe the issue in detail (at least 5 characters)',
    '請詳細描述您遇到的問題（至少 5 個字）': 'Please describe the issue in detail (at least 5 characters)',
    '問題描述不可超過 3000 字': 'Description cannot exceed 3,000 characters',
    '一小時內最多可提交 5 筆工單，請稍後再試': 'You can submit up to 5 tickets per hour. Please try again later.',
    '找不到工單': 'Ticket not found',
  };

  // Regex pattern rules for parameterized English strings
  const EN_PATTERNS = [
    [/^使用中 · 剩餘 (\d+) 天$/, 'Active · $1d left'],
    [/^上傳中 (\d+)%( · .+)?$/, (_, p, sp) => `Uploading ${p}%${sp || ''}`],
    [/^6 線程上傳中 (\d+)%( · .+)?$/, (_, p, sp) => `6-Thread Upload ${p}%${sp || ''}`],
    [/^6 線程下載中 (\d+)%$/, '6-Thread Download $1%'],
    [/^每日 60 次免費上傳 · 當前目標：(.+)空間 · (.+)$/, (_, t, v) => `60 free uploads/day · Target: ${EN_EXACT[t] || t} · ${v === '私有模式' ? 'Private' : 'Public'}`],
    [/^放開後將上傳至「(.+)空間」$/, (_, t) => `Drop to upload to ${EN_EXACT[t] || t}`],
    [/^上傳佇列 \((\d+)\)$/, 'Upload Queue ($1)'],
    [/^限 (\d+) 次$/, 'Max $1'],
    [/^(\d+) \/ (\d+) 次$/, '$1 / $2'],
    [/^(\d+) 次$/, '$1×'],
    [/^今日已用 (\d+) 次$/, 'Used $1 today'],
    [/^本月已用 (\d+) 次$/, 'Used $1 this month'],
    [/^上限 (\d+) 次$/, 'Limit $1'],
    [/^上限 ([\d.]+) GB$/, 'Limit $1 GB'],
    [/^今日流量 (.+)$/, 'Today $1'],
    [/^近 7 日 (\d+) 次$/, '$1 in 7d'],
    [/^近 7 日 (.+)$/, '$1 in 7d'],
    [/^提取碼 ([A-Z0-9]+)$/, 'Code $1'],
    [/^原因：(.+)$/, 'Reason: $1'],
    [/^已收到個人郵箱驗證（(.+)）$/, 'Verified via personal email ($1)'],
    [/^已重置提取碼為 ([A-Z0-9]+)，舊連結立即失效$/, 'Share code reset to $1; old link invalidated'],
    [/^已上傳 (.+)$/, 'Uploaded $1'],
    [/^待支付 (\d+) 筆 · ¥([\d.]+)$/, '$1 pending · ¥$2'],
    [/^已支付 (\d+) 筆 · ¥([\d.]+)$/, '$1 paid · ¥$2'],
    [/^生效中的組合 \((\d+)\)$/, 'Active Packages ($1)'],
    [/^帳戶餘額 ¥([\d.]+)$/, 'Balance ¥$1'],
    [/^(\d+) 次上傳額度$/, '$1 upload quota'],
    [/^總上傳體積上限 (\d+) GB$/, 'Up to $1 GB total volume'],
    [/^購買後 (\d+) 天內有效$/, 'Valid for $1 days'],
    [/^請使用個人郵箱（.+）發信至上方地址.+$/, 'Send an email from a personal provider (Gmail, iCloud, Outlook, QQ, 163, Yahoo, Proton, etc. — no custom domains) to the address above with the exact username as Subject. One email per registration.'],
    [/^目前篩選或關鍵字「(.+)」沒有匹配結果$/, 'No files match "$1"'],
    [/^請先使用個人郵箱寄信至 (.+)，且郵件標題須為「(.+)」完成真人驗證$/, 'Please email $1 from a personal inbox with exact subject "$2" first'],
    [/^我的工單紀錄（(\d+)）$/, 'My Tickets ($1)'],
    [/^工單已提交（(.*)）$/, 'Ticket submitted ($1)'],
    [/^管理員回覆 · (.+)$/, 'Admin Reply · $1'],
    [/^支援工單回覆（([A-Z0-9]+)）$/, 'Support Ticket Reply ($1)'],
  ];

  function translateString(raw, lang = currentLang) {
    if (!raw || lang === 'zh-Hant') return raw;
    const str = String(raw);
    if (!/[\u4e00-\u9fff]/.test(str)) return str;
    if (lang === 'zh-Hans') return toHans(str);

    // English
    const trimmed = str.trim();
    if (EN_EXACT[trimmed]) {
      return str.replace(trimmed, EN_EXACT[trimmed]);
    }
    for (let i = 0; i < EN_PATTERNS.length; i++) {
      const [re, rep] = EN_PATTERNS[i];
      if (re.test(trimmed)) {
        return str.replace(trimmed, trimmed.replace(re, rep));
      }
    }
    // Partial composite string translation (e.g. " · 流量 12 MB · 使用中 · 剩餘 7 天")
    let out = str;
    const inlinePairs = [
      ['緩和期 · 仍可下載', 'Grace · Downloadable'],
      ['緩衝期 · 需充值保留', 'Buffer · Retain required'],
      ['已逾緩衝期', 'Purge pending'],
      ['永久有效', 'Never expires'],
      ['流量 ', 'Traffic '],
      ['檔)', ' files)'],
      [' / 日', ' / day'],
      [' / 月', ' / mo'],
      [' / 31天', ' / 31d'],
      ['30 次 / 小時', '30 / hr'],
      ['60 次 / 日', '60 / day'],
      ['¥0.1 / 100 次', '¥0.10 / 100'],
      ['¥0.7 / 100 次（或使用組合）', '¥0.70 / 100 (or package)'],
      ['¥0.02 / GB / 日', '¥0.02 / GB / day'],
    ];
    for (let i = 0; i < inlinePairs.length; i++) {
      if (out.includes(inlinePairs[i][0])) out = out.split(inlinePairs[i][0]).join(inlinePairs[i][1]);
    }
    out = out.replace(/使用中 · 剩餘 (\d+) 天/g, 'Active · $1d left');
    out = out.replace(/(\d+) 次/g, '$1×');
    return out;
  }

  const origTextMap = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label'];

  function translateTree(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE' || parent.tagName === 'CODE' || parent.classList.contains('lang-btn')) {
        continue;
      }
      const val = node.nodeValue;
      if (!val || !val.trim()) continue;
      if (!origTextMap.has(node)) origTextMap.set(node, val);
      const orig = origTextMap.get(node);
      const next = currentLang === 'zh-Hant' ? orig : translateString(orig, currentLang);
      if (node.nodeValue !== next) node.nodeValue = next;
    }

    const els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
    els.forEach((el) => {
      if (el.classList?.contains('lang-btn')) return;
      for (const attr of ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const key = `i18nOrig_${attr.replace('-', '_')}`;
        if (!(key in el.dataset)) el.dataset[key] = el.getAttribute(attr);
        const orig = el.dataset[key];
        const next = currentLang === 'zh-Hant' ? orig : translateString(orig, currentLang);
        if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
      }
    });
  }

  function renderSwitcherHtml(compact = false) {
    const items = [
      { id: 'zh-Hant', label: '繁' },
      { id: 'zh-Hans', label: '简' },
      { id: 'en', label: 'EN' },
    ];
    return `<div class="lang-switcher ${compact ? 'compact' : ''}" role="group" aria-label="Language">
      ${items.map((it) => `<button type="button" class="lang-btn ${currentLang === it.id ? 'active' : ''}" data-set-lang="${it.id}">${it.label}</button>`).join('')}
    </div>`;
  }

  function syncChrome() {
    document.documentElement.lang = currentLang;
    const sideSlot = document.getElementById('sidebar-lang');
    const mobSlot = document.getElementById('mobile-lang');
    if (sideSlot) sideSlot.innerHTML = renderSwitcherHtml(false);
    if (mobSlot) mobSlot.innerHTML = renderSwitcherHtml(true);
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.onclick = () => setLang(btn.dataset.setLang);
    });
    translateTree(document.getElementById('app'));
    translateTree(document.getElementById('global-drop-overlay'));
    translateTree(document.getElementById('modal-root'));
  }

  let onChangeCb = null;
  function setLang(lang) {
    if (!SUPPORTED.includes(lang) || lang === currentLang) return;
    currentLang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
    syncChrome();
    if (typeof onChangeCb === 'function') onChangeCb(lang);
  }

  window.WD_I18N = {
    getLang: () => currentLang,
    setLang,
    tr: (s) => translateString(s, currentLang),
    translateTree,
    syncChrome,
    onChange: (cb) => { onChangeCb = cb; },
  };
})();
