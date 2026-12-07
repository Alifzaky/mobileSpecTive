# Spective - Fitur Kamera untuk Diagnosa Laptop

## Fitur yang ditambahkan

- Tombol `Pindai Kondisi Laptop` pada halaman `Diagnosa Kendala`.
- Permintaan izin kamera menggunakan `useCameraPermissions()` dari `expo-camera`.
- Preview kamera langsung menggunakan `CameraView`.
- Pergantian kamera depan dan belakang.
- Pengambilan foto, pratinjau, foto ulang, dan penggunaan foto.
- Foto ditampilkan sebagai referensi pada halaman Diagnosa selama sesi aplikasi berjalan.
- Tampilan mengikuti tema gelap/terang, warna, dan font Inter yang sudah digunakan Spective.

## Instalasi

Buka terminal di folder utama project `mobileSpecTive`, lalu jalankan:

```bash
npm install
npx expo install expo-camera
```

Perintah `npx expo install` memilih versi `expo-camera` yang sesuai dengan Expo SDK project.

## Menjalankan aplikasi

```bash
npx expo start --go
```

Buka Expo Go pada ponsel Android, lalu pindai QR code dari terminal. Gunakan perangkat fisik agar kamera dapat diuji secara langsung.

## File yang ditambahkan atau diubah

- Baru: `src/screens/CameraDiagnosisScreen.tsx`
- Diubah: `App.tsx`
- Diubah: `src/screens/DiagnosaScreen.tsx`
- Diubah: `src/components/Icon.tsx`
- Diubah: `src/types/lapify.ts`
- Diubah: `app.json`

## Alur fitur

1. Pengguna membuka tab Diagnosa.
2. Pengguna menekan kartu Pindai Kondisi Laptop.
3. Aplikasi memeriksa izin kamera.
4. Jika izin belum diberikan, aplikasi menampilkan tombol untuk meminta izin.
5. Jika izin diberikan, aplikasi menampilkan live preview `CameraView`.
6. Pengguna dapat mengganti kamera depan/belakang.
7. Pengguna mengambil foto, meninjau hasil, lalu memilih Foto Ulang atau Gunakan Foto.
8. Foto tampil pada halaman Diagnosa sebagai referensi.
9. Pengguna memilih gejala untuk melihat analisa awal dan estimasi servis yang sudah tersedia di Spective.

## Pengujian demo

- Izin kamera diberikan.
- Izin kamera ditolak dan tombol izin ditampilkan kembali.
- Izin yang ditolak permanen diarahkan ke pengaturan perangkat.
- Preview kamera belakang muncul.
- Tombol Balik Kamera dapat digunakan beberapa kali untuk berpindah depan/belakang.
- Tombol Ambil Foto menghasilkan pratinjau.
- Tombol Foto Ulang membuka preview kembali.
- Tombol Gunakan Foto mengembalikan foto ke halaman Diagnosa.
- Aplikasi tidak crash saat halaman kamera ditutup.

## Batasan implementasi saat ini

`expo-camera` menyediakan akses kamera dan pengambilan gambar. Versi ini belum menjalankan analisis gambar otomatis atau model AI untuk mendeteksi kerusakan laptop. Foto hanya menjadi referensi sesi, sedangkan rekomendasi diagnosis masih memakai pilihan gejala dan katalog diagnosis yang sudah ada. Analisis visual otomatis membutuhkan integrasi model AI/backend tambahan.

## Kesesuaian dengan Modul 5

Implementasi mengikuti bagian Camera Access dan Codelab-3: `useCameraPermissions()`, pengecekan `permission.granted`, `CameraView`, ukuran tampilan kamera, dan pergantian kamera depan/belakang. Fitur ini memenuhi kriteria penggunaan setidaknya satu library Expo Device Access yang dibahas pada modul, yaitu `expo-camera`.
