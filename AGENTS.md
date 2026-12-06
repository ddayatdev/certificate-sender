# AGENTS.md — Pedoman Pengembangan

## Sumber Kebenaran
- Selalu rujuk ke `PRD.md` untuk ruang lingkup, fitur MVP, dan batasan fitur.
- Rujuk ke `ARCHITECTURE.md` untuk struktur folder, pembagian tanggung jawab client/server, dan konfigurasi environment.
- Perbarui `TASKS.md` setiap kali menyelesaikan atau menambah tugas.

## Prinsip Teknis
1. **Sederhana & Fokus MVP:** Utamakan halaman tunggal yang jelas dan responsif daripada abstraksi berlebih atau fitur di luar MVP.
2. **Render PDF di Client:** Proses pembuatan PDF per peserta dan bundling ZIP dilakukan di browser agar server tetap ringan dan terhindar dari *timeout*.
3. **Pengiriman Bertahap & Aman:** Kirim email satu per satu melalui antrean klien dengan jeda singkat; jangan pernah mengirim seluruh batch dalam satu request monolitik.
4. **Keamanan Kredensial & Mode Demo:** Jangan pernah meng-hardcode kredensial SMTP/API atau memaksa pengiriman email sungguhan saat konfigurasi belum lengkap; gunakan mode simulasi/dry-run secara aman.
5. **Kualitas Data:** Tangani spasi berlebih, kapitalisasi ekstrem, duplikasi email, dan alamat email tidak valid secara eksplisit sebelum proses kirim.
