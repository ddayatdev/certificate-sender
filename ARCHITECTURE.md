# ARCHITECTURE.md — Auto Certificate Sender & Generator

## 1. Gambaran Arsitektur

Aplikasi dirancang sebagai **Next.js (App Router + TypeScript + Tailwind CSS)** *single-page application* dengan pendekatan **client-heavy PDF rendering** dan **lightweight server email dispatch**:

- **Client (Browser):** Menangani upload template gambar (PNG/JPG), pembacaan spreadsheet (`.xlsx` / `.csv`), sanitasi & validasi data peserta, pengaturan koordinat/font/warna, *live preview* interaktif, pembuatan file PDF per peserta menggunakan `pdf-lib` + `@pdf-lib/fontkit`, pengemasan arsip `.zip` menggunakan `jszip`, serta orkestrasi antrean pengiriman berurutan (*sequential client queue*).
- **Server (Next.js Route Handler `/api/send-certificate`):** Menerima payload satu sertifikat (PDF *base64*/bytes + email tujuan + nama peserta + subject/body), memvalidasi input, dan mengirim email melalui **Nodemailer** (SMTP) atau **Resend API**—atau mengembalikan respons simulasi (`mode: 