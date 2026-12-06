import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface SendRequestBody {
  to: string;
  recipientName: string;
  subject: string;
  message: string;
  pdfBase64: string;
  fileName: string;
  forceDemo?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SendRequestBody;
    const { to, recipientName, subject, message, pdfBase64, fileName, forceDemo } = body;

    if (!to || !recipientName || !pdfBase64) {
      return NextResponse.json(
        { ok: false, error: 'Data penerima atau PDF tidak lengkap.' },
        { status: 400 }
      );
    }

    const isDemoForced = forceDemo === true || process.env.DEMO_MODE === 'true';
    const provider = (process.env.MAIL_PROVIDER || '').toLowerCase();

    if (isDemoForced || !provider) {
      await new Promise((r) => setTimeout(r, 150));
      return NextResponse.json({
        ok: true,
        mode: 'demo',
        message: `Simulasi terkirim ke ${to} (belum ada konfigurasi SMTP/Resend).`,
      });
    }

    const pdfBuffer = Buffer.from(pdfBase64, 'base64');
    const resolvedSubject = subject || 'Sertifikat Partisipasi Seminar';
    const resolvedMessage =
      message ||
      `Halo ${recipientName},\n\nTerima kasih telah berpartisipasi. Terlampir sertifikat Anda.`;

    if (provider === 'resend') {
      const apiKey = process.env.RESEND_API_KEY;
      const from = process.env.MAIL_FROM;
      if (!apiKey || !from) {
        return NextResponse.json(
          { ok: false, error: 'RESEND_API_KEY atau MAIL_FROM belum diatur di .env.local.' },
          { status: 500 }
        );
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject: resolvedSubject,
          text: resolvedMessage,
          attachments: [
            {
              filename: fileName || 'Sertifikat.pdf',
              content: pdfBase64,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { ok: false, error: `Resend gagal: ${errText}` },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: 'resend',
        message: `Terkirim ke ${to}`,
      });
    }

    if (provider === 'smtp') {
      const host = process.env.SMTP_HOST;
      const port = Number(process.env.SMTP_PORT || '587');
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;
      const from = process.env.MAIL_FROM || user;

      if (!host || !user || !pass || !from) {
        return NextResponse.json(
          { ok: false, error: 'Konfigurasi SMTP belum lengkap di .env.local.' },
          { status: 500 }
        );
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from,
        to,
        subject: resolvedSubject,
        text: resolvedMessage,
        attachments: [
          {
            filename: fileName || 'Sertifikat.pdf',
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });

      return NextResponse.json({
        ok: true,
        mode: 'smtp',
        message: `Terkirim ke ${to}`,
      });
    }

    return NextResponse.json(
      { ok: false, error: `Provider email tidak dikenal: ${provider}` },
      { status: 400 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Kesalahan tak terduga';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
