# PRD — Auto Certificate Sender & Generator (Demo + Jasa Terima Beres)

> **Status:** Source of Truth (v1.0)  
> **Target Context:** Demo web aplikasi generator & pengirim sertifikat otomatis berbasis nama peserta, digunakan pertama kali untuk layanan *terima beres* 2 batch seminar milik Furqon (rekan Dimas) sekaligus menjadi studi kasus nyata pada portofolio.

---

## 1. Latar Belakang & Tujuan Bisnis

### 1.1 Masalah
Panitia seminar/acara (seperti seminar daring *"From Ideas To Impact"* oleh Fivolve / IKOM Yayasan Sasmita Jaya pada Selasa, 08 Desember 2026) memiliki template desain sertifikat siap pakai dan daftar hadir/registrasi peserta dalam format spreadsheet (`.xlsx` / `.csv`), namun:
- Mengisi nama peserta satu per satu secara manual dan mengirim email satu per satu memakan waktu lama serta rawan *human error*.
- Data mentah dari form registrasi sering mengandung duplikasi, spasi berlebih, kapitalisasi tidak konsisten (`ALL CAPS` / `lowercase`), atau alamat email yang typo/tidak lengkap.
- Dari hasil inspeksi awal file `REGISTRASI SEMINAR 1 RESPONDEN.xlsx` (85 baris, 80 email unik): terdapat 5 pasang duplikasi email, 3 email invalid/typo (`ardhie.firdaus`, `fik`, `hendrasyafrialdi@gmail.con`), 1 baris dengan perbedaan `Email Address` vs `Alamat Email` (`Pernando Nainggolan`), serta nama terpanjang `Cantika Agustin Herintoko Putri` (31 karakter).

### 1.2 Tujuan Produk
1. **Demo Cepat & Siap Pakai:** Menyediakan aplikasi web satu halaman (1-page app) yang fungsional agar demo bisa diperlihatkan terlebih dahulu sebelum negosiasi/penutupan fee.
2. **Eksekusi Terima Beres:** Memudahkan operator memproses 2 batch seminar (estimasi kehadiran ~40–56 peserta per seminar, total ~80–112 sertifikat) dengan alur bersih: *upload template → atur posisi nama → bersihkan data → preview nama terpanjang → kirim email / unduh ZIP*.
3. **Nilai Portofolio Nyata:** Dapat di-deploy ke **Vercel** (sebagai link portofolio aktif 24/7 dengan mode demo/simulasi aman) sekaligus dijalankan di **localhost** (opsional dipublikasikan via **Cloudflare Tunnel / `cloudflared`** saat demo langsung atau eksekusi batch).
4. **Kunci Fee Terukur:** Target penawaran paket terima beres 2 seminar di **Rp500.000** (Rp250.000/seminar), dengan batas bawah negosiasi **Rp400.000** (Rp200.000/seminar).

---

## 2. Ruang Lingkup (Scope)

### 2.1 In-Scope (MVP)
- **Single-Page Web Interface** dengan layout 2 kolom (Panel Kontrol di kiri, Live Preview & Eksekusi/Log di kanan).
- **Template Sertifikat:** Mendukung upload gambar PNG/JPG (resolusi tinggi seperti `3508 x 2480 px`) serta *preset* default yang selaras dengan desain sertifikat seminar (`Nama Lengkap` di tengah horizontal, warna gelap selaras `#142E54`).
- **Tipografi & Penempatan:** Pengaturan koordinat `X` dan `Y`, ukuran font (`fontSize`), warna teks, dan *auto-shrink* otomatis jika nama melebihi lebar batas (`maxWidth`) agar nama panjang tetap rapi.
- **Parser & Cleaner Data (`.xlsx` / `.csv`):** Membaca file spreadsheet langsung di browser, memilih/mendeteksi kolom nama dan email (prioritas `Alamat Email`, fallback `Email Address`), deduplikasi email, menandai email tidak valid, serta tombol 1-klik merapikan nama (*trim* & *Title Case* opsional).
- **Live Preview & Stress-Test:** Pratinjau langsung hasil render PDF/canvas, termasuk tombol cepat untuk menguji nama terpanjang dan nama dengan kapitalisasi ekstrem.
- **Ekspor & Pengiriman:**
  - Unduh seluruh sertifikat dalam satu file `.zip` (`jszip`).
  - Pengiriman email per peserta (`POST /api/send-certificate`) secara berurutan dari sisi klien (*sequential queue* dengan jeda aman) agar tidak terkena *timeout* serverless.
  - Mode Simulasi / Dry-Run aktif secara default saat kredensial SMTP/API belum dikonfigurasi atau saat diakses publik di Vercel, sehingga demo portofolio tetap aman.
- **Log & Retry:** Status per baris (`Pending`, `Sending`, `Sent`, `Skipped/Invalid`, `Failed`), edit cepat nama/email per baris, dan tombol kirim ulang satuan (*single retry*).

### 2.2 Out-of-Scope (Bukan di MVP)
- Penomoran sertifikat otomatis (tidak dibutuhkan pada template saat ini).
- Multi-tenant login/registrasi pengguna umum, billing/payment gateway, atau penyimpanan database cloud permanen.
- Integrasi langsung ke WhatsApp API atau Zoom webhook.

---

## 3. Alur Pengguna Utama (User Flows)

1. **Siapkan Demo / Proyek:** Operator membuka aplikasi di `localhost` atau URL Vercel, memuat gambar template sertifikat, dan mengatur posisi teks nama.
2. **Muat Data Peserta:** Operator mengunggah file `.xlsx` atau `.csv` (misalnya file registrasi untuk uji coba, lalu daftar hadir final saat acara berlangsung).
3. **Sanitasi & Validasi:** Sistem menampilkan ringkasan baris valid, duplikat yang terdeteksi, dan email bermasalah. Operator merapikan nama dan memperbaiki email invalid bila perlu.
4. **Uji Visual:** Operator mengeklik nama terpanjang dan melakukan *test send* (atau *download* sampel PDF) untuk memastikan posisi dan ukuran huruf presisi.
5. **Eksekusi Batch:** Operator menjalankan pengiriman email massal (atau mengunduh paket `.zip` sebagai cadangan/arsip), memantau progres status baris demi baris, lalu melakukan *single retry* jika ada baris yang gagal atau dikoreksi.

---

## 4. Kriteria Keberhasilan (Success Metrics)

- **Kecepatan Setup & Demo:** Demo web dapat dijalankan dan menampilkan *live preview* nama di atas template sertifikat dengan cepat.
- **Akurasi Data:** 100% duplikasi email terdeteksi/ditangani dan 100% email format tidak valid ditandai sebelum proses kirim massal.
- **Ketahanan Pengiriman:** Batch puluhan hingga ±112 email berjalan bertahap tanpa *request timeout* dan mendukung kirim ulang per peserta.
- **Kesiapan Portofolio:** Repo rapi, terdokumentasi (`PRD.md`, `ARCHITECTURE.md`, `TASKS.md`, `AGENTS.md`, `/docs/*`), dan dapat didemonstrasikan baik via Vercel maupun localhost + Cloudflare Tunnel.

---

## 5. Dokumen Pendukung

- `ARCHITECTURE.md` — Arsitektur teknis, stack, alur data browser-ke-API, dan strategi deployment (Vercel vs localhost + Cloudflare Tunnel).
- `TASKS.md` — Daftar tugas implementasi terstruktur dari persiapan hingga demo & serah terima.
- `AGENTS.md` — Panduan kerja dan aturan konsistensi untuk agent/developer saat menulis kode.
- `docs/EXECUTION_PLAN.md` — Rencana bertahap (milestone, checklist uji coba dengan data Seminar 1, dan alur demo + penawaran fee).
- `docs/DEPLOYMENT_AND_TUNNEL.md` — Panduan menjalankan di `localhost`, mempublikasikan lewat Cloudflare Tunnel (`cloudflared`), dan deploy ke Vercel.
