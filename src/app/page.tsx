'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CertificateStyleConfig,
  DEFAULT_CERT_CONFIG,
  generateCertificatePdfBytes,
} from '@/lib/certificate-pdf';
import { ParticipantRow, parseSpreadsheetFile } from '@/lib/spreadsheet';
import { isValidEmail, sanitizeFileName, toTitleCaseName } from '@/lib/text-formatter';
import { exportCertificatesToZip } from '@/lib/zip-exporter';
import { TemplateControls } from '@/components/TemplateControls';
import { ParticipantUploader } from '@/components/ParticipantUploader';
import { CertificatePreview } from '@/components/CertificatePreview';
import { DispatchQueueTable } from '@/components/DispatchQueueTable';
import { ModeSwitch } from '@/components/ModeSwitch';
import { RailSection } from '@/components/RailSection';

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export default function HomePage() {
  const [config, setConfig] = useState<CertificateStyleConfig>(DEFAULT_CERT_CONFIG);
  const [templateBytes, setTemplateBytes] = useState<Uint8Array | null>(null);
  const [templateMime, setTemplateMime] = useState<string>('image/png');
  const [templateName, setTemplateName] = useState<string>('');

  const [fontBytes, setFontBytes] = useState<Uint8Array | null>(null);
  const [fontName, setFontName] = useState<string>('');

  const [spreadsheetFile, setSpreadsheetFile] = useState<File | null>(null);
  const [spreadsheetName, setSpreadsheetName] = useState<string>('');
  const [titleCaseNames, setTitleCaseNames] = useState<boolean>(true);
  const [deduplicateByEmail, setDeduplicateByEmail] = useState<boolean>(true);
  const [rows, setRows] = useState<ParticipantRow[]>([]);
  const [duplicateCount, setDuplicateCount] = useState<number>(0);

  const [sampleName, setSampleName] = useState<string>('Cantika Agustin Herintoko Putri');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [subject, setSubject] = useState<string>('Sertifikat Partisipasi Seminar');
  const [messageBody, setMessageBody] = useState<string>(
    'Halo {{nama}},\n\nTerima kasih telah mengikuti acara seminar. Terlampir sertifikat partisipasi Anda.'
  );
  const [forceDemo, setForceDemo] = useState<boolean>(true);

  const [isGeneratingZip, setIsGeneratingZip] = useState<boolean>(false);
  const [isSendingBatch, setIsSendingBatch] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const [statusBanner, setStatusBanner] = useState<string>('');

  const longestName = useMemo(() => {
    if (rows.length === 0) return 'Cantika Agustin Herintoko Putri';
    return [...rows].sort((a, b) => b.name.length - a.name.length)[0]?.name;
  }, [rows]);

  const validRows = useMemo(() => rows.filter((r) => r.isValidEmail), [rows]);
  const invalidCount = useMemo(() => rows.filter((r) => !r.isValidEmail).length, [rows]);

  const handleTemplateUpload = async (file: File) => {
    const buf = new Uint8Array(await file.arrayBuffer());
    setTemplateBytes(buf);
    setTemplateMime(file.type || 'image/png');
    setTemplateName(file.name);
  };

  const handleFontUpload = async (file: File | null) => {
    if (!file) {
      setFontBytes(null);
      setFontName('');
      return;
    }
    setFontBytes(new Uint8Array(await file.arrayBuffer()));
    setFontName(file.name);
  };

  const loadSpreadsheet = async (file: File, tc: boolean, dedup: boolean) => {
    const res = await parseSpreadsheetFile(file, { titleCaseNames: tc, deduplicateByEmail: dedup });
    setRows(res.rows);
    setDuplicateCount(res.duplicateCount);
    if (res.rows.length > 0) {
      setSampleName(res.rows[0].name);
    }
    setStatusBanner(
      `Memuat ${res.rows.length} baris dari ${file.name} (duplikat: ${res.duplicateCount}, email salah: ${res.invalidCount}).`
    );
  };

  const handleFileSelect = async (file: File) => {
    setSpreadsheetFile(file);
    setSpreadsheetName(file.name);
    await loadSpreadsheet(file, titleCaseNames, deduplicateByEmail);
  };

  const handleToggleTitleCase = async (val: boolean) => {
    setTitleCaseNames(val);
    if (spreadsheetFile) await loadSpreadsheet(spreadsheetFile, val, deduplicateByEmail);
  };

  const handleToggleDeduplicate = async (val: boolean) => {
    setDeduplicateByEmail(val);
    if (spreadsheetFile) await loadSpreadsheet(spreadsheetFile, titleCaseNames, val);
  };

  const handleNormalizeExistingNames = () => {
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        name: toTitleCaseName(r.name),
      }))
    );
    setStatusBanner('Semua nama di tabel sudah dirapikan.');
  };

  const handleUpdateRow = (id: string, patch: Partial<ParticipantRow>) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, ...patch };
        if (patch.email !== undefined) {
          const valid = isValidEmail(patch.email);
          updated.isValidEmail = valid;
          updated.status = valid ? 'pending' : 'invalid';
          updated.message = valid ? undefined : 'Format email tidak valid';
        }
        return updated;
      })
    );
  };

  useEffect(() => {
    if (!templateBytes) {
      setPreviewUrl(null);
      return;
    }

    let active = true;
    let objectUrl: string | null = null;

    const timer = setTimeout(async () => {
      try {
        const pdfBytes = await generateCertificatePdfBytes(
          templateBytes,
          templateMime,
          sampleName || 'Nama Peserta',
          config,
          fontBytes
        );
        if (!active) return;
        const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      } catch {
        if (active) setPreviewUrl(null);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [templateBytes, templateMime, sampleName, config, fontBytes]);

  const handleDownloadZip = async () => {
    if (!templateBytes || validRows.length === 0) return;
    setIsGeneratingZip(true);
    setStatusBanner(`Menyiapkan ${validRows.length} file PDF dalam ZIP...`);
    try {
      const items = [];
      for (const row of validRows) {
        const pdfBytes = await generateCertificatePdfBytes(
          templateBytes,
          templateMime,
          row.name,
          config,
          fontBytes
        );
        items.push({ name: row.name, pdfBytes });
      }
      await exportCertificatesToZip(items);
      setStatusBanner(`ZIP untuk ${items.length} peserta sudah diunduh.`);
    } catch (err) {
      setStatusBanner(err instanceof Error ? err.message : 'Gagal membuat ZIP.');
    } finally {
      setIsGeneratingZip(false);
    }
  };

  const sendSingleParticipant = async (row: ParticipantRow) => {
    if (!templateBytes || !row.isValidEmail) return;
    handleUpdateRow(row.id, { status: 'sending', message: undefined });

    try {
      const pdfBytes = await generateCertificatePdfBytes(
        templateBytes,
        templateMime,
        row.name,
        config,
        fontBytes
      );
      const personalizedMessage = messageBody.replace(/\{\{nama\}\}/gi, row.name);
      const fileName = `Sertifikat_${sanitizeFileName(row.name)}.pdf`;

      const res = await fetch('/api/send-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: row.email.trim(),
          recipientName: row.name,
          subject,
          message: personalizedMessage,
          pdfBase64: uint8ToBase64(pdfBytes),
          fileName,
          forceDemo,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        handleUpdateRow(row.id, {
          status: 'failed',
          message: data.error || 'Gagal mengirim',
        });
        return;
      }

      handleUpdateRow(row.id, {
        status: 'sent',
        message: data.message || 'Terkirim',
      });
    } catch (err) {
      handleUpdateRow(row.id, {
        status: 'failed',
        message: err instanceof Error ? err.message : 'Error jaringan',
      });
    }
  };

  const handleStartBatchSend = async () => {
    if (!templateBytes || validRows.length === 0) return;
    const queue = [...validRows];
    setIsSendingBatch(true);
    setBatchProgress({ done: 0, total: queue.length });
    setStatusBanner(`Memulai pengiriman berurutan untuk ${queue.length} peserta.`);

    for (let i = 0; i < queue.length; i++) {
      const target = queue[i];
      setStatusBanner(`Mengirim ${i + 1} dari ${queue.length}: ${target.name} (${target.email})`);
      await sendSingleParticipant(target);
      setBatchProgress({ done: i + 1, total: queue.length });
      await new Promise((r) => setTimeout(r, 400));
    }

    setIsSendingBatch(false);
    setBatchProgress(null);
    setStatusBanner(`Selesai. ${queue.length} peserta sudah diproses, cek kolom status di antrean kirim.`);
  };

  const live = !forceDemo;
  const emailReady = subject.trim().length > 0 && messageBody.trim().length > 0;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-rule bg-white px-5">
        <h1 className="font-display text-xl font-semibold">Pengirim Sertifikat</h1>
        <ModeSwitch live={live} onChange={(l) => setForceDemo(!l)} disabled={isSendingBatch} />
      </header>

      {live && (
        <div role="alert" className="border-b border-bad bg-bad-wash px-5 py-2 text-sm text-bad">
          Mode kirim sungguhan aktif. Jika kredensial email sudah diatur di server, pesan akan sampai ke penerima.
        </div>
      )}

      <div className="lg:grid lg:grid-cols-[23rem_minmax(0,1fr)]">
        <aside
          aria-label="Pengaturan"
          className="border-b border-rule bg-white lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r"
        >
          <RailSection index={1} title="Template" done={Boolean(templateBytes)}>
            <TemplateControls
              config={config}
              onChangeConfig={setConfig}
              onTemplateUpload={handleTemplateUpload}
              onFontUpload={handleFontUpload}
              templateName={templateName}
              fontName={fontName}
            />
          </RailSection>

          <RailSection index={2} title="Peserta" done={validRows.length > 0}>
            <ParticipantUploader
              fileName={spreadsheetName}
              totalCount={rows.length}
              validCount={validRows.length}
              invalidCount={invalidCount}
              duplicateCount={duplicateCount}
              titleCaseNames={titleCaseNames}
              deduplicateByEmail={deduplicateByEmail}
              onToggleTitleCase={handleToggleTitleCase}
              onToggleDeduplicate={handleToggleDeduplicate}
              onFileSelect={handleFileSelect}
              onNormalizeExistingNames={handleNormalizeExistingNames}
            />
          </RailSection>

          <RailSection index={3} title="Email" done={emailReady}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email-subject" className="block text-sm font-medium">
                  Subjek
                </label>
                <input
                  id="email-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="field mt-1"
                />
              </div>
              <div>
                <label htmlFor="email-body" className="block text-sm font-medium">
                  Isi pesan
                </label>
                <textarea
                  id="email-body"
                  rows={5}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  className="field mt-1 resize-y"
                />
                <p className="mt-1 text-xs text-mute">
                  Tulis {'{{nama}}'} untuk menyisipkan nama peserta.
                </p>
              </div>
            </div>
          </RailSection>
        </aside>

        <main className="min-w-0 space-y-8 px-5 py-6 lg:px-8">
          {statusBanner && (
            <p role="status" className="border-l-2 border-ink pl-3 text-sm text-mute">
              {statusBanner}
            </p>
          )}

          <CertificatePreview
            previewUrl={previewUrl}
            sampleName={sampleName}
            longestName={longestName}
            onSelectSampleName={setSampleName}
            onTemplateUpload={handleTemplateUpload}
            onDownloadZip={handleDownloadZip}
            onStartBatchSend={handleStartBatchSend}
            isGeneratingZip={isGeneratingZip}
            isSendingBatch={isSendingBatch}
            validRecipientCount={validRows.length}
            live={live}
            progress={batchProgress}
          />

          <DispatchQueueTable
            rows={rows}
            onUpdateRow={handleUpdateRow}
            onRetryRow={sendSingleParticipant}
            onPreviewRow={setSampleName}
            disabledActions={isSendingBatch || isGeneratingZip}
          />
        </main>
      </div>
    </div>
  );
}
