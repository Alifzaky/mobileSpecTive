# Spective — Asisten Rekomendasi & Perawatan Laptop (Expo Go)

Aplikasi mobile React Native (Expo Go) yang dikonversi dari desain awal **Spective** dengan tambahan **Tema Terang (Light Mode)**, **Pengaturan Tema Sistem**, dan **Integrasi Database Supabase PostgreSQL**.

## Fitur Utama

1. **Eksplorasi & Rekomendasi Laptop**
   - Pencarian real-time berdasarkan merek, seri, prosesor, GPU, atau kategori.
   - Filter cepat (`Semua`, `Coding`, `Gaming`, `Desain`, `Kuliah`).
   - **Quiz Rekomendasi 4 Langkah** untuk menghitung skor kecocokan dinamis.
   - **Perbandingan Laptop** side-by-side & **Simpan / Bookmark**.
2. **Laptopku (Perawatan & Riwayat Servis)**
   - Kartu perangkat aktif (status garansi, kesehatan baterai, servis terakhir).
   - Manajemen multi-perangkat (daftar, edit baterai/garansi, tambah perangkat baru).
   - Checklist **Jadwal Perawatan Berkala** + tambah jadwal kustom.
   - **Log Servis & Upgrade** + tambah catatan servis.
3. **Diagnosa Kendala**
   - Pemilihan multi-gejala interaktif (`Cepat Panas`, `Baterai Boros`, `Kipas Berisik`, `Booting Lambat`, `Layar Bermasalah`, `Keyboard Error`).
   - Analisa penyebab, tips cepat, estimasi biaya servis dinamis, dan simpan riwayat diagnosa ke Supabase.
4. **Profil, Tema & Database**
   - Switcher tema **Gelap** (default), **Terang**, dan **Ikuti Sistem**, plus tombol ganti cepat di setiap header.
   - Status koneksi Supabase, sinkronisasi manual, dan modal **Konfigurasi Supabase** langsung di dalam aplikasi.

## Menjalankan di Expo Go

```bash
cd "C:\Users\Reyhan Aditya\.gemini\antigravity\scratch\lapify-app"
npx expo start
```

Lalu scan QR code menggunakan aplikasi **Expo Go** di Android/iOS (pastikan HP & komputer berada di jaringan Wi-Fi yang sama, atau gunakan `npx expo start --tunnel`).

## Integrasi Database Supabase

1. Buka [Supabase Dashboard](https://supabase.com) dan buat/pilih proyek Anda.
2. Masuk ke **SQL Editor**, lalu jalankan isi file `supabase/setup_all.sql` (atau jalankan `supabase/schema.sql` lalu `supabase/seed.sql`).
3. Salin `.env.example` menjadi `.env` dan isi:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
   *Alternatif:* Anda juga dapat memasukkan URL & Anon Key langsung di dalam aplikasi lewat tab **Profil → Konfigurasi**.
4. Jika `.env` belum diisi atau perangkat sedang offline, aplikasi otomatis berjalan menggunakan cache lokal (`AsyncStorage`) & data awal tanpa crash.

## Autentikasi

- Aplikasi menampilkan form **Masuk/Daftar** sebelum membuka fitur utama. Pendaftaran menggunakan email, kata sandi (minimal 6 karakter), dan nama panggilan sebagai metadata Supabase.
- Supabase dapat meminta konfirmasi email sebelum pengguna bisa masuk, sesuai pengaturan Authentication pada proyek Supabase.
- Sesi dipulihkan otomatis saat aplikasi dibuka kembali. Di Android/iOS, token sesi disimpan melalui `expo-secure-store`; logout tersedia di tab **Profil**.
- Jika koneksi belum diatur, pilih **Atur Koneksi Supabase** dari layar autentikasi atau isi variabel `.env` di atas.
