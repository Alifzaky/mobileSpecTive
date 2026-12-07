-- Spective - Setup Lengkap Supabase (Schema + Seed Data)
-- Salin seluruh isi file ini ke Supabase Dashboard -> SQL Editor -> Run.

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

-- 3. Profil & Preferensi Pengguna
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

create index if not exists idx_saved_laptops_client on public.saved_laptops (client_id);
create index if not exists idx_user_devices_client on public.user_devices (client_id);
create index if not exists idx_maintenance_tasks_client_device on public.maintenance_tasks (client_id, device_id);
create index if not exists idx_service_logs_client_device on public.service_logs (client_id, device_id, service_date desc);
create index if not exists idx_diagnosis_history_client on public.diagnosis_history (client_id, created_at desc);
create index if not exists idx_notifications_client on public.app_notifications (client_id, created_at desc);

alter table public.laptops enable row level security;
alter table public.diagnosis_catalog enable row level security;
alter table public.user_profiles enable row level security;
alter table public.saved_laptops enable row level security;
alter table public.user_devices enable row level security;
alter table public.maintenance_tasks enable row level security;
alter table public.service_logs enable row level security;
alter table public.diagnosis_history enable row level security;
alter table public.app_notifications enable row level security;

drop policy if exists "Public read laptops" on public.laptops;
create policy "Public read laptops"
  on public.laptops for select to anon, authenticated using (true);

drop policy if exists "Public read diagnosis catalog" on public.diagnosis_catalog;
create policy "Public read diagnosis catalog"
  on public.diagnosis_catalog for select to anon, authenticated using (true);

drop policy if exists "Anon and auth access profiles" on public.user_profiles;
create policy "Anon and auth access profiles"
  on public.user_profiles for all to anon, authenticated using (true) with check (true);

drop policy if exists "Anon and auth access saved_laptops" on public.saved_laptops;
create policy "Anon and auth access saved_laptops"
  on public.saved_laptops for all to anon, authenticated using (true) with check (true);

drop policy if exists "Anon and auth access user_devices" on public.user_devices;
create policy "Anon and auth access user_devices"
  on public.user_devices for all to anon, authenticated using (true) with check (true);

drop policy if exists "Anon and auth access maintenance_tasks" on public.maintenance_tasks;
create policy "Anon and auth access maintenance_tasks"
  on public.maintenance_tasks for all to anon, authenticated using (true) with check (true);

drop policy if exists "Anon and auth access service_logs" on public.service_logs;
create policy "Anon and auth access service_logs"
  on public.service_logs for all to anon, authenticated using (true) with check (true);

drop policy if exists "Anon and auth access diagnosis_history" on public.diagnosis_history;
create policy "Anon and auth access diagnosis_history"
  on public.diagnosis_history for all to anon, authenticated using (true) with check (true);

drop policy if exists "Anon and auth access notifications" on public.app_notifications;
create policy "Anon and auth access notifications"
  on public.app_notifications for all to anon, authenticated using (true) with check (true);

-- Seed Data Katalog Laptop
insert into public.laptops (
  id, brand, model, category, tags, processor, ram_gb, storage_gb, gpu,
  display, battery_wh, weight_kg, compact_specs, price_idr, base_match_score,
  accent_variant, highlights, description
) values
(
  'asus-zenbook-14-oled', 'ASUS', 'ASUS Zenbook 14 OLED', 'Coding',
  array['Coding', 'Kuliah', 'Desain'], 'AMD Ryzen 7 8840HS', 16, 512,
  'AMD Radeon 780M', '14" 3K OLED 120Hz 100% DCI-P3', 75, 1.20,
  'Ryzen 7 • 16GB • 512GB', 14499000, 96, 'blue',
  array['Layar OLED 120Hz tajam', 'Bobot super ringan 1.2 kg', 'Baterai 75Wh tahan seharian'],
  'Ultrabook ramping dengan layar OLED akurat dan performa tinggi untuk compile kode, multitasking berat, hingga UI/UX.'
),
(
  'lenovo-yoga-slim-7', 'LENOVO', 'Lenovo Yoga Slim 7', 'Coding',
  array['Coding', 'Kuliah', 'Desain'], 'Intel Core Ultra 5 125H', 16, 1024,
  'Intel Arc Graphics', '14" WUXGA OLED 100% DCI-P3', 65, 1.39,
  'Core Ultra 5 • 16GB • 1TB', 15299000, 92, 'purple',
  array['SSD lega 1TB PCIe Gen 4', 'Keyboard ergonomis nyaman', 'NPU AI efisien daya'],
  'Keseimbangan ideal antara kapasitas SSD besar 1TB, kualitas keyboard khas Lenovo, dan efisiensi prosesor Intel Core Ultra.'
),
(
  'macbook-air-m3-13', 'APPLE', 'MacBook Air 13" M3', 'Coding',
  array['Coding', 'Desain', 'Kuliah'], 'Apple M3 8-Core', 16, 512,
  'Apple 10-Core GPU', '13.6" Liquid Retina IPS', 53, 1.24,
  'Apple M3 • 16GB • 512GB', 18999000, 94, 'blue',
  array['Hening tanpa kipas', 'Daya tahan baterai hingga 18 jam', 'Build quality aluminium unibody'],
  'Pilihan favorit developer mobile & web dengan efisiensi baterai luar biasa serta performa single-core sangat kencang.'
),
(
  'lenovo-legion-slim-5', 'LENOVO', 'Lenovo Legion Slim 5', 'Gaming',
  array['Gaming', 'Desain', 'Coding'], 'AMD Ryzen 7 8845HS', 16, 1024,
  'NVIDIA RTX 4060 8GB', '16" WQXGA 165Hz 100% sRGB', 80, 2.30,
  'Ryzen 7 • RTX 4060 • 1TB', 21499000, 95, 'purple',
  array['RTX 4060 TGP penuh 140W', 'Sistem pendingin ColdFront', 'Layar 165Hz akurasi tinggi'],
  'Laptop gaming & kreator serba bisa dengan sistem termal solid dan GPU RTX 4060 untuk gaming AAA maupun rendering 3D.'
),
(
  'asus-rog-zephyrus-g14', 'ASUS', 'ASUS ROG Zephyrus G14', 'Desain',
  array['Desain', 'Gaming', 'Coding'], 'AMD Ryzen 9 8945HS', 32, 1024,
  'NVIDIA RTX 4060 8GB', '14" 3K ROG Nebula OLED 120Hz', 73, 1.50,
  'Ryzen 9 • 32GB • RTX 4060', 26999000, 93, 'emerald',
  array['RAM 32GB siap render 4K', 'Layar Nebula OLED kalibrasi Pantone', 'Sasis CNC aluminium ringkas'],
  'Workstation kreatif dan gaming premium paling ringkas di kelas 14 inci untuk video editing, Blender, dan AI lokal.'
),
(
  'acer-swift-go-14', 'ACER', 'Acer Swift Go 14 AI', 'Kuliah',
  array['Kuliah', 'Coding'], 'Intel Core Ultra 5 125H', 16, 512,
  'Intel Arc Graphics', '14" 2.8K OLED 90Hz', 65, 1.32,
  'Core Ultra 5 • 16GB • 512GB', 12499000, 91, 'blue',
  array['Harga terbaik untuk layar OLED', 'Port lengkap + Thunderbolt 4', 'Kamera QHD 1440p untuk kelas online'],
  'Laptop mahasiswa & pekerja remote dengan value terbaik di kelas Rp12 jutaan, sudah dibekali layar OLED tajam.'
),
(
  'hp-victus-16-rtx4050', 'HP', 'HP Victus 16 Gaming', 'Gaming',
  array['Gaming', 'Desain'], 'Intel Core i5-14450HX', 16, 512,
  'NVIDIA RTX 4050 6GB', '16.1" FHD IPS 144Hz', 70, 2.33,
  'i5-14450HX • RTX 4050 • 512GB', 15799000, 89, 'amber',
  array['Desain kalem cocok ke kampus', 'Slot RAM & SSD dual upgradeable', 'Layar lega 16.1 inci 144Hz'],
  'Laptop gaming bertenaga dengan harga terjangkau dan tampilan minimalis yang tetap pantas dibawa ke ruang kuliah.'
),
(
  'axioo-hype-5-amd', 'AXIOO', 'Axioo Hype 5 AMD X6', 'Kuliah',
  array['Kuliah', 'Coding'], 'AMD Ryzen 5 6600H', 16, 512,
  'AMD Radeon 660M', '14" FHD+ IPS 16:10', 58, 1.38,
  'Ryzen 5 • 16GB • 512GB', 7499000, 88, 'emerald',
  array['Budget ramah mahasiswa', 'RAM DDR5 dual-channel upgradeable', 'Engsel 180 derajat praktis'],
  'Pilihan hemat terbaik di bawah Rp8 juta dengan prosesor seri H kencang dan RAM 16GB bawaan untuk tugas & coding pemula.'
)
on conflict (id) do update set
  brand = excluded.brand,
  model = excluded.model,
  category = excluded.category,
  tags = excluded.tags,
  processor = excluded.processor,
  ram_gb = excluded.ram_gb,
  storage_gb = excluded.storage_gb,
  gpu = excluded.gpu,
  display = excluded.display,
  battery_wh = excluded.battery_wh,
  weight_kg = excluded.weight_kg,
  compact_specs = excluded.compact_specs,
  price_idr = excluded.price_idr,
  base_match_score = excluded.base_match_score,
  accent_variant = excluded.accent_variant,
  highlights = excluded.highlights,
  description = excluded.description;

-- Seed Data Katalog Diagnosa
insert into public.diagnosis_catalog (
  id, symptom_key, icon_name, service_title, service_subtitle,
  min_cost_idr, max_cost_idr, accent_color, possible_cause, quick_action, sort_order
) values
(
  'diag-panas', 'Cepat Panas', 'thermometer', 'Deep Cleaning & Repaste',
  'Termasuk pembersihan menyeluruh', 150000, 300000, 'cyan',
  'Debu menumpuk di heatsink dan thermal paste CPU/GPU sudah mengering.',
  'Gunakan laptop di permukaan datar keras & jadwalkan repaste tiap 12 bulan.', 1
),
(
  'diag-baterai', 'Baterai Boros', 'battery', 'Ganti Baterai Original',
  'Termasuk pemasangan & garansi', 550000, 950000, 'green',
  'Battery wear level tinggi (>25%) atau aplikasi latar belakang menguras daya.',
  'Aktifkan mode penghemat daya, cek health baterai, & batasi charge maksimal 80%.', 2
),
(
  'diag-kipas', 'Kipas Berisik', 'fan', 'Servis & Ganti Fan Bearing',
  'Pembersihan bilah kipas & pelumasan', 200000, 450000, 'cyan',
  'Bearing kipas aus, bilah kotor tidak seimbang, atau kurva kipas agresif akibat suhu tinggi.',
  'Bersihkan ventilasi udara dengan kuas halus dan periksa putaran kipas di BIOS/app.', 3
),
(
  'diag-booting', 'Booting Lambat', 'hourglass', 'Upgrade SSD NVMe & Optimasi OS',
  'Migrasi sistem tanpa hapus data', 350000, 850000, 'amber',
  'Kesehatan SSD/HDD menurun, kapasitas hampir penuh (<10% sisa), atau startup app menumpuk.',
  'Sisakan minimal 15% ruang kosong SSD dan matikan aplikasi startup yang tidak perlu.', 4
),
(
  'diag-layar', 'Layar Bermasalah', 'monitor', 'Servis Flex Cable / Panel LCD',
  'Pengecekan konektor eDP & panel', 250000, 1650000, 'amber',
  'Kabel fleksibel engsel longgar atau kerusakan panel akibat tekanan pada tutup layar.',
  'Sambungkan ke monitor eksternal untuk memastikan apakah kerusakan di panel atau GPU.', 5
),
(
  'diag-keyboard', 'Keyboard Error', 'keyboard', 'Pembersihan / Ganti Keyboard',
  'Pengujian matriks tombol & ganti modul', 250000, 650000, 'cyan',
  'Debu di bawah switch, oksidasi akibat kelembapan/tumpahan, atau kabel ribbon kendor.',
  'Hindari meniup uap lembap dan segera bersihkan sela tombol dengan blower kering.', 6
)
on conflict (id) do update set
  symptom_key = excluded.symptom_key,
  icon_name = excluded.icon_name,
  service_title = excluded.service_title,
  service_subtitle = excluded.service_subtitle,
  min_cost_idr = excluded.min_cost_idr,
  max_cost_idr = excluded.max_cost_idr,
  accent_color = excluded.accent_color,
  possible_cause = excluded.possible_cause,
  quick_action = excluded.quick_action,
  sort_order = excluded.sort_order;
