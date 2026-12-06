# TASKS.md — Checklist Implementasi & Rilis

## Fase 1: Dokumentasi & Inisialisasi Project
- [x] Menulis `PRD.md` sebagai *source of truth*
- [x] Menulis `ARCHITECTURE.md` dan `AGENTS.md`
- [x] Menulis rencana eksekusi & deployment di `docs/EXECUTION_PLAN.md` dan `docs/DEPLOYMENT_AND_TUNNEL.md`
- [x] Membuat `package.json` dan `.env.example` dengan dependensi (`pdf-lib`, `@pdf-lib/fontkit`, `xlsx`, `jszip`, `nodemailer`)
- [ ] Menjalankan `npm install` dan menyiapkan font `.ttf` di `public/fonts/` serta aset template uji coba
- [x] Menyiapkan repository Git dan push awal ke GitHub (`ddayatdev/certificate-sender`)

## Fase 2: Logika Data & Generator PDF
- [x] Membuat `src/lib/text-formatter.ts` (trim spasi, opsi *Title Case*, identifikasi nama terpanjang)
- [x] Membuat `src/lib/spreadsheet.ts` (baca `.xlsx`/`.csv`, deteksi kolom nama & email, deduplikasi email, flag email tidak valid)
- [x] Membuat `src/lib/certificate-pdf.ts` (render nama ke koordinat X/Y, warna, dan *auto-shrink* sesuai lebar maksimum)
- [x] Membuat `src/lib/zip-exporter.ts` untuk mengunduh semua sertifikat menjadi satu file `.zip`

## Fase 3: UI Single-Page & Endpoint Pengiriman
- [x] Membuat `src/app/api/send-certificate/route.ts` dengan dukungan mode simulasi aman saat kredensial email belum diatur
- [x] Membangun komponen `TemplateControls.tsx` dan `ParticipantUploader.tsx` di kolom kiri
- [x] Membangun komponen `CertificatePreview.tsx` dan `DispatchQueueTable.tsx` di kolom kanan
- [x] Menghubungkan antrean pengiriman berurutan (*sequential queue*), edit cepat per baris, dan *single retry*
- [x] Menambahkan `src/app/layout.tsx` dan `src/app/globals.css`
- [x] Merombak tampilan: `tailwind.config.ts` + `postcss.config.mjs`, panel pengaturan kiri (`RailSection`, `FilePick`), lembar pratinjau dengan zona seret-lepas, saklar `ModeSwitch` (Simulasi / Kirim sungguhan), progres batch, filter status di `DispatchQueueTable`
- [x] Verifikasi hasil rombak: `tsc --noEmit` dan `next build` lolos
- [x] Hardening endpoint kirim: default simulasi (`DEMO_MODE` eksplisit), `requireTLS` SMTP, validasi email/PDF, dan pesan error generik
- [x] Menerapkan patch keamanan dependensi (Next.js 15.5.29)
- [ ] Uji visual hasil rombak di browser dengan data Seminar 1 (template, nama terpanjang, mode Kirim sungguhan)

## Fase 4: Stress-Test Data Seminar 1, Demo & Penawaran Fee
- [ ] Uji coba menggunakan `REGISTRASI SEMINAR 1 RESPONDEN.xlsx` (cek duplikasi, 3 email invalid, dan nama `Cantika Agustin Herintoko Putri`)
- [ ] Menjalankan demo di `localhost` (dan/atau Cloudflare Tunnel) serta deploy versi portofolio ke Vercel
- [x] Deploy produksi ke Vercel dalam mode demo: https://certificate-sender-ten.vercel.app
- [ ] Menyampaikan demo terlebih dahulu kepada Furqon, lalu membahas penawaran fee paket 2 seminar (target Rp500.000, batas bawah Rp400.000)
