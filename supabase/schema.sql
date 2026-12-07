-- Spective - Supabase PostgreSQL Schema
-- Jalankan file ini di Supabase Dashboard -> SQL Editor (lalu jalankan seed.sql)
-- Atau jalankan supabase/setup_all.sql sekaligus.

create extension if not exists pgcrypto;

-- 1. Katalog Laptop Rekomendasi
create table if not exists public.laptops (
  id text primary key,
  brand text not null,
  model text not null,
  category text not null check (category in ('Coding', 'Gaming', 'Desain', 'Kuliah')),
  tags text[] not null default '{}',
  processor text not null,
  ram_gb integer not null,
  storage_gb integer not null,
  gpu text not null,
  display text not null,
  battery_wh integer not null,
  weight_kg numeric(4, 2) not null,
  compact_specs text not null,
  price_idr integer not null,
  base_match_score integer not null default 90,
  accent_variant text not null default 'blue' check (accent_variant in ('blue', 'purple', 'emerald', 'amber')),
  highlights text[] not null default '{}',
  description text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Katalog Gejala & Estimasi Biaya Servis
create table if not exists public.diagnosis_catalog (
  id text primary key,
  symptom_key text not null unique,
  icon_name text not null,
  service_title text not null,
  service_subtitle text not null,
  min_cost_idr integer not null,
  max_cost_idr integer not null,
  accent_color text not null default 'cyan' check (accent_color in ('cyan', 'green', 'amber')),
  possible_cause text not null,
  quick_action text not null,
  sort_order integer not null default 0
);

-- 3. Profil & Preferensi Pengguna (per client_id atau akun terautentikasi)
create table if not exists public.user_profiles (
  client_id text primary key,
  auth_user_id uuid,
  full_name text not null default 'Pengguna Spective',
  email text not null default '',
  theme_mode text not null default 'dark' check (theme_mode in ('dark', 'light', 'system')),
  preferred_category text not null default 'Coding',
  budget_tier text not null default '10-15jt',
  priority text not null default 'portability',
  screen_pref text not null default 'compact',
  haptics_enabled boolean not null default true,
  reminders_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 4. Laptop Tersimpan & Daftar Perbandingan
create table if not exists public.saved_laptops (
  id uuid primary key default gen_random_uuid(),
  client_id text not null,
  laptop_id text not null references public.laptops(id) on delete cascade,
  is_bookmarked boolean not null default false,
  is_compared boolean not null default false,
  created_at timestamptz not null default now(),
  unique (client_id, laptop_id)
);

-- 5. Perangkat Laptop Milik Pengguna ("Laptopku")
create table if not exists public.user_devices (
  id text primary key,
  client_id text not null,
  brand text not null,
  model text not null,
  registered_since text not null,
  warranty_months_left integer not null default 0,
  battery_health integer not null default 100 check (battery_health between 0 and 100),
  last_service_label text not null default 'Belum pernah',
  processor text not null default '',
  ram_label text not null default '',
  storage_label text not null default '',
  serial_number text not null default '',
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Jadwal Perawatan Berkala
create table if not exists public.maintenance_tasks (
  id text primary key,
  client_id text not null,
  device_id text not null references public.user_devices(id) on delete cascade,
  title text not null,
  subtitle text not null,
  status_badge text,
  completed boolean not null default false,
  completed_at timestamptz,
  interval_months integer not null default 6,
  created_at timestamptz not null default now()
);

-- 7. Riwayat Log Servis & Upgrade
create table if not exists public.service_logs (
  id text primary key,
  client_id text not null,
  device_id text not null references public.user_devices(id) on delete cascade,
  title text not null,
  provider text not null,
  cost_idr integer not null default 0,
  service_date date not null default current_date,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 8. Riwayat Diagnosa Kendala
create table if not exists public.diagnosis_history (
  id text primary key,
  client_id text not null,
  device_id text,
  device_name text not null,
  selected_symptoms text[] not null default '{}',
  estimated_min_idr integer not null default 0,
  estimated_max_idr integer not null default 0,
  summary_note text not null default '',
  created_at timestamptz not null default now()
);

-- 9. Notifikasi Aplikasi
create table if not exists public.app_notifications (
  id text primary key,
  client_id text not null,
  title text not null,
  message text not null,
  time_label text not null,
  is_read boolean not null default false,
  kind text not null default 'info' check (kind in ('info', 'warning', 'success')),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_saved_laptops_client on public.saved_laptops (client_id);
create index if not exists idx_user_devices_client on public.user_devices (client_id);
create index if not exists idx_maintenance_tasks_client_device on public.maintenance_tasks (client_id, device_id);
create index if not exists idx_service_logs_client_device on public.service_logs (client_id, device_id, service_date desc);
create index if not exists idx_diagnosis_history_client on public.diagnosis_history (client_id, created_at desc);
create index if not exists idx_notifications_client on public.app_notifications (client_id, created_at desc);

-- Row Level Security (RLS)
alter table public.laptops enable row level security;
alter table public.diagnosis_catalog enable row level security;
alter table public.user_profiles enable row level security;
alter table public.saved_laptops enable row level security;
alter table public.user_devices enable row level security;
alter table public.maintenance_tasks enable row level security;
alter table public.service_logs enable row level security;
alter table public.diagnosis_history enable row level security;
alter table public.app_notifications enable row level security;

-- Kebijakan akses katalog publik (baca untuk semua pengguna aplikasi)
drop policy if exists "Public read laptops" on public.laptops;
create policy "Public read laptops"
  on public.laptops for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read diagnosis catalog" on public.diagnosis_catalog;
create policy "Public read diagnosis catalog"
  on public.diagnosis_catalog for select
  to anon, authenticated
  using (true);

-- Kebijakan akses data perangkat/pengguna untuk mode Expo Go (client_id scoped).
-- Catatan produksi: jika mengaktifkan Supabase Auth wajib, ganti kondisi menjadi auth.uid() = auth_user_id.
drop policy if exists "Anon and auth access profiles" on public.user_profiles;
create policy "Anon and auth access profiles"
  on public.user_profiles for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anon and auth access saved_laptops" on public.saved_laptops;
create policy "Anon and auth access saved_laptops"
  on public.saved_laptops for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anon and auth access user_devices" on public.user_devices;
create policy "Anon and auth access user_devices"
  on public.user_devices for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anon and auth access maintenance_tasks" on public.maintenance_tasks;
create policy "Anon and auth access maintenance_tasks"
  on public.maintenance_tasks for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anon and auth access service_logs" on public.service_logs;
create policy "Anon and auth access service_logs"
  on public.service_logs for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anon and auth access diagnosis_history" on public.diagnosis_history;
create policy "Anon and auth access diagnosis_history"
  on public.diagnosis_history for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anon and auth access notifications" on public.app_notifications;
create policy "Anon and auth access notifications"
  on public.app_notifications for all
  to anon, authenticated
  using (true)
  with check (true);
