INSERT OR IGNORE INTO payment_methods (
  id, name, description, image_url, image_storage_backend, image_storage_key,
  link_url, link_label, sort_order, enabled, created_at, updated_at
) VALUES (
  'pm_wechat_default',
  '微信支付',
  '請使用微信掃碼付款，微信支付備註請寫訂單號以幫助確認',
  NULL, NULL, NULL,
  NULL, '前往付款', 0, 1, 1764633600000, 1764633600000
);

UPDATE payment_page_config
SET value = '微信支付備註請寫訂單號以幫助確認；待支付訂單超過 2 小時將自動取消',
    updated_at = 1764633600000
WHERE key = 'header_tip';
