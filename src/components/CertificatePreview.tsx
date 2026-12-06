'use client';

import React, { useEffect, useId, useState } from 'react';

interface CertificatePreviewProps {
  previewUrl: string | null;
  sampleName: string;
  longestName?: string;
  onSelectSampleName: (name: string) => void;
  onTemplateUpload: (file: File) => void;
  onDownloadZip: () => void;
  onStartBatchSend: () => void;
  isGeneratingZip: boolean;
  isSendingBatch: boolean;
  validRecipientCount: number;
  live: boolean;
  progress: { done: number; total: number } | null;
}

export function CertificatePreview({
  previewUrl,
  sampleName,
  longestName,
  onSelectSampleName,
  onTemplateUpload,
  onDownloadZip,
  onStartBatchSend,
  isGeneratingZip,
  isSendingBatch,
  validRecipientCount,
  live,
  progress,
}: CertificatePreviewProps) {
  const nameId = useId();
  const [dragging, setDragging] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setConfirming(false);
  }, [live, isSendingBatch, validRecipientCount]);

  const busy = isGeneratingZip || isSendingBatch;
  const canAct = Boolean(previewUrl) && validRecipientCount > 0 && !busy;
  const percent = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  const handleSend = () => {
    if (live && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    onStartBatchSend();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f && /^image\/(png|jpe?g)$/i.test(f.type)) onTemplateUpload(f);
  };

  const sendLabel = isSendingBatch
    ? 'Mengirim...'
    : confirming
      ? `Ya, kirim ${validRecipientCount} email sungguhan`
      : live
        ? `Kirim ${validRecipientCount} email`
        : `Simulasikan kirim (${validRecipientCount})`;

  return (
    <section aria-label="Pratinjau sertifikat" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 className="font-display text-2xl font-semibold">Pratinjau</h2>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label htmlFor={nameId} className="block text-sm font-medium">
              Nama untuk uji
            </label>
            <input
              id={nameId}
              type="text"
              value={sampleName}
              onChange={(e) => onSelectSampleName(e.target.value)}
              placeholder="Ketik nama peserta"
              className="field mt-1 w-72 max-w-full"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {longestName && (
              <button
                type="button"
                onClick={() => onSelectSampleName(longestName)}
                className="btn btn-quiet px-2.5 py-1.5"
              >
                Nama terpanjang
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectSampleName(sampleName.toUpperCase())}
              className="btn btn-quiet px-2.5 py-1.5"
            >
              Huruf kapital semua
            </button>
            <button
              type="button"
              onClick={() => onSelectSampleName(sampleName.toLowerCase())}
              className="btn btn-quiet px-2.5 py-1.5"
            >
              Huruf kecil semua
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4">
        <div className="relative mx-auto aspect-[1.414/1] w-full max-w-4xl bg-white shadow-proof">
          <span className="mark mark-tl" aria-hidden="true" />
          <span className="mark mark-tr" aria-hidden="true" />
          <span className="mark mark-bl" aria-hidden="true" />
          <span className="mark mark-br" aria-hidden="true" />

          {previewUrl ? (
            <iframe
              src={`${previewUrl}#toolbar=0&navpanes=0&view=Fit`}
              title="Pratinjau sertifikat"
              className="absolute inset-0 h-full w-full bg-white"
            />
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed p-6 text-center transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink-soft ${
                dragging ? 'border-ink bg-ink-wash' : 'border-rule bg-paper hover:bg-white'
              }`}
            >
              <span className="font-display text-xl font-semibold">Seret gambar sertifikat ke sini</span>
              <span className="max-w-sm text-sm text-mute">
                Atau klik untuk memilih file. PNG atau JPG, makin besar resolusinya makin tajam hasilnya.
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onTemplateUpload(f);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-[14rem] flex-1 text-sm">
          {progress ? (
            <div>
              <div className="flex justify-between">
                <span>
                  Mengirim {progress.done} dari {progress.total}
                </span>
                <span className="tabular-nums text-mute">{percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-label="Progres pengiriman"
                aria-valuemin={0}
                aria-valuemax={progress.total}
                aria-valuenow={progress.done}
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rule"
              >
                <div
                  className="h-full bg-ink transition-[width] duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-mute">
              {validRecipientCount > 0
                ? `${validRecipientCount} sertifikat siap dibuat.`
                : 'Muat daftar peserta untuk mengaktifkan unduhan dan pengiriman.'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canAct}
            onClick={onDownloadZip}
            className="btn btn-quiet"
          >
            {isGeneratingZip ? 'Menyiapkan ZIP...' : `Unduh ZIP (${validRecipientCount})`}
          </button>
          {confirming && (
            <button type="button" onClick={() => setConfirming(false)} className="btn btn-quiet">
              Batal
            </button>
          )}
          <button
            type="button"
            disabled={!canAct}
            onClick={handleSend}
            className={`btn ${confirming ? 'bg-bad text-white hover:bg-bad/90' : 'btn-primary'}`}
          >
            {sendLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
