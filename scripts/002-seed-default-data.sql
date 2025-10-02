-- Seed default system options
INSERT INTO "options" ("name", "value") VALUES
('site_name', '贴吧云签到系统'),
('site_url', 'http://localhost:3000'),
('site_description', '百度贴吧自动签到系统'),
('site_keywords', '贴吧,签到,自动签到'),
('registration_enabled', 'true'),
('captcha_enabled', 'false'),
('max_baidu_accounts', '5'),
('max_tieba_count', '100'),
('signin_start_hour', '0'),
('signin_interval_ms', '1000'),
('signin_retry_count', '3'),
('signin_batch_size', '10');

-- Seed default cron jobs
INSERT INTO "cron" ("name", "orde", "file", "no", "desc", "freq", "lastdo") VALUES
('daily_signin', 1, 'daily-signin', false, '每日自动签到任务', 86400, 0),
('retry_failed', 2, 'retry-failed', false, '签到失败重试任务', 3600, 0),
('refresh_tieba', 3, 'refresh-tieba', false, '自动刷新贴吧列表任务', 86400, 0),
('cloud_review', 4, 'cloud-review', true, '云审查任务', 3600, 0),
('cloud_ban', 5, 'cloud-ban', true, '云封禁任务', 3600, 0);
