import type { Metadata } from 'next';
import { Fraunces, Hanken_Grotesk } from 'next/font/google';
import './globals.css';

const display = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const ui = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Pengirim Sertifikat',
  description:
    'Buat sertifikat PDF dari daftar peserta, lalu unduh sebagai ZIP atau kirim lewat email satu per satu.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${ui.variable}`}>
      <body>{children}</body>
    </html>
  );
}
