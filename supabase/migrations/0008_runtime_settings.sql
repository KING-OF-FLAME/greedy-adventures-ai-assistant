-- AI provider, model and keys, and the admin password, can be changed in /admin.
-- 'ai' holds JSON (keys sealed with AES-256-GCM); 'admin_password' holds a scrypt hash.
-- Empty rows mean the environment variables are used.
alter table public.settings drop constraint if exists settings_key_check;
alter table public.settings add constraint settings_key_check
  check (key in ('notify_email', 'smtp', 'ai', 'admin_password'));
