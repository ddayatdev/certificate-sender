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

const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const MAX_PDF_BYTES = 10 * 1024 * 1024;
const MAX_PDF_BASE64_LENGTH = Math.ceil((MAX_PDF_BYTES * 4) / 3) + 4;
const GENERIC_SEND_ERROR = 'Gagal mengirim email. Silakan coba lagi.';

export async function POST(req: NextRequest) {
  let body: SendRequestBody;

  try {
    body = (await req.json()) as SendRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Format permintaan tidak valid.' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { ok: false, error: 'Format permintaan tidak valid.' },
      { status: 400 }
    );
  }

  try {
    const { to, recipientName, subject, message, pdfBase64, fileName, forceDemo } = body;

    if (
      typeof to !== 'string' ||
      typeof recipientName !== 'string' ||
      typeof pdfBase64 !== 'string' ||
      !to.trim() ||
      !recipientName.trim() ||
      !pdfBase64
    ) {
      return NextResponse.json(
        { ok: false, error: 'Data penerima atau PDF tidak lengkap.' },
        { status: 400 }
      );
    }

    const recipient = to.trim();
    if (recipient.length > 254 || !EMAIL_PATTERN.test(recipient)) {
      return NextResponse.json(
        { ok: false, error: 'Alamat email penerima tidak valid.' },
        { status: 400 }
      );
    }

    if (pdfBase64.length > MAX_PDF_BASE64_LENGTH) {
      return NextResponse.json(
        { ok: false, error: 'Lampiran PDF melebihi batas 10 MB.' },
        { status: 413 }
      );
    }

    const pdfBuffer = Buffer.from(pdfBase64, 'base64');
    if (
      pdfBuffer.length === 0 ||
      pdfBuffer.length > MAX_PDF_BYTES ||
      pdfBuffer.subarray(0, 5).toString('latin1') !== '%PDF-'
    ) {
      return NextResponse.json(
        { ok: false, error: 'Lampiran PDF tidak valid.' },
        { status: 400 }
      );
    }

    // Pengiriman sungguhan hanya aktif bila server secara eksplisit
    // menetapkan DEMO_MODE=false. Env kosong/tidak diset = simulasi aman.
    const realSendEnabled = process.env.DEMO_MODE === 'false';
    const isDemoForced = forceDemo === true || !realSendEnabled;
    const provider = (process.env.MAIL_PROVIDER || '').toLowerCase();

    if (isDemoForced || !provider) {
      await new Promise((r) => setTimeout(r, 150));
      return NextResponse.json({
        ok: true,
        mode: 'demo',
        message: `Simulasi terkirim ke ${recipient} (mode demo aktif).`,
      });
    }

    const resolvedSubject =
      typeof subject === 'string' && subject.trim()
        ? subject
        : 'Sertifikat Partisipasi Seminar';
    const resolvedMessage =
      typeof message === 'string' && message.trim()
        ? message
        : `Halo ${recipientName},\n\nTerima kasih telah berpartisipasi. Terlampir sertifikat Anda.`;
    const attachmentName =
      typeof fileName === 'string' && fileName.trim() ? fileName : 'Sertifikat.pdf';

    if (provider === 'resend') {
      const apiKey = process.env.RESEND_API_KEY;
      const from = process.env.MAIL_FROM;
      if (!apiKey || !from) {
        console.error('[send-certificate] Konfigurasi Resend belum lengkap.');
        return NextResponse.json(
          { ok: false, error: GENERIC_SEND_ERROR },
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
          to: [recipient],
          subject: resolvedSubject,
          text: resolvedMessage,
          attachments: [
            {
              filename: attachmentName,
              content: pdfBase64,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error('[send-certificate] Resend gagal:', res.status, errText);
        return NextResponse.json(
          { ok: false, error: GENERIC_SEND_ERROR },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: 'resend',
        message: `Terkirim ke ${recipient}`,
      });
    }

    if (provider === 'smtp') {
      const host = process.env.SMTP_HOST;
      const port = Number(process.env.SMTP_PORT || '587');
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;
      const from = process.env.MAIL_FROM || user;

      if (!host || !user || !pass || !from) {
        console.error('[send-certificate] Konfigurasi SMTP belum lengkap.');
        return NextResponse.json(
          { ok: false, error: GENERIC_SEND_ERROR },
          { status: 500 }
        );
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        requireTLS: true,
        auth: { user, pass },
        tls: { minVersion: 'TLSv1.2' },
      });

      await transporter.sendMail({
        from,
        to: recipient,
        subject: resolvedSubject,
        text: resolvedMessage,
        attachments: [
          {
            filename: attachmentName,
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });

      return NextResponse.json({
        ok: true,
        mode: 'smtp',
        message: `Terkirim ke ${recipient}`,
      });
    }

    console.error('[send-certificate] Provider email tidak dikenal:', provider);
    return NextResponse.json(
      { ok: false, error: GENERIC_SEND_ERROR },
      { status: 500 }
    );
  } catch (err) {
    console.error('[send-certificate] Gagal memproses permintaan:', err);
    return NextResponse.json(
      { ok: false, error: GENERIC_SEND_ERROR },
      { status: 500 }
    );
  }
}
