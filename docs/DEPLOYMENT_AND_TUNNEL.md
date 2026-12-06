# Panduan Localhost, Cloudflare Tunnel & Vercel

## 1. Menjalankan di Localhost
1. Install dependensi proyek (`npm install`).
2. Siapkan `.env.local` bila ingin mengaktifkan pengiriman email sungguhan (SMTP / Resend). Jika belum diisi, aplikasi berjalan dalam mode simulasi/demo yang aman.
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Akses aplikasi di `http://localhost:3000`.

## 2. Publikasi Sementara via Cloudflare Tunnel (`cloudflared`)
Cocok saat ingin memperlihatkan demo langsung dari mesin lokal tanpa deploy ulang setiap kali mengutak-atik:
```bash
cloudflared tunnel --url http://localhost:3000
```
- Cloudflare akan memberikan URL `https://*.trycloudflare.com` sementara yang bisa dibagikan untuk demo.
- Hentikan proses (`Ctrl + C`) setelah sesi demo selesai.

## 3. Deploy ke Vercel (Portofolio)
1. Push repository ke GitHub.
2. Impor proyek ke **Vercel** (framework terdeteksi otomatis sebagai Next.js).
3. Biarkan variabel lingkungan email kosong (atau atur ke mode demo) untuk tautan portofolio publik agar aman dari penyalahgunaan kuota email.
4. Gunakan URL `.vercel.app` sebagai tautan demo portofolio yang aktif 24/7.
