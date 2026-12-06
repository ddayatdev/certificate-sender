'use client';

import React from 'react';
import { FilePick } from './FilePick';

interface ParticipantUploaderProps {
  fileName: string;
  totalCount: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  titleCaseNames: boolean;
  deduplicateByEmail: boolean;
  onToggleTitleCase: (val: boolean) => void;
  onToggleDeduplicate: (val: boolean) => void;
  onFileSelect: (file: File) => void;
  onNormalizeExistingNames: () => void;
}

export function ParticipantUploader({
  fileName,
  totalCount,
  validCount,
  invalidCount,
  duplicateCount,
  titleCaseNames,
  deduplicateByEmail,
  onToggleTitleCase,
  onToggleDeduplicate,
  onFileSelect,
  onNormalizeExistingNames,
}: ParticipantUploaderProps) {
  const stats = [
    { label: 'Total', value: totalCount, tone: 'text-ink' },
    { label: 'Siap kirim', value: validCount, tone: 'text-go' },
    { label: 'Duplikat', value: duplicateCount, tone: 'text-brass' },
    { label: 'Email salah', value: invalidCount, tone: 'text-bad' },
  ];

  return (
    <div className="space-y-4">
      <FilePick
        label="Daftar peserta"
        hint="XLSX, XLS, atau CSV"
        accept=".xlsx,.xls,.csv"
        fileName={fileName}
        emptyText="Belum ada file"
        onPick={onFileSelect}
      />

      <dl className="grid grid-cols-4 divide-x divide-rule rounded-md border border-rule bg-paper py-2 text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse px-1">
            <dt className="text-xs text-mute">{s.label}</dt>
            <dd className={`text-lg font-semibold tabular-nums ${s.tone}`}>{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-3">
        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={titleCaseNames}
            onChange={(e) => onToggleTitleCase(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-ink"
          />
          <span>
            <span className="font-medium">Rapikan nama</span>
            <span className="block text-xs text-mute">
              Hapus spasi berlebih dan ubah huruf pertama tiap kata jadi kapital.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={deduplicateByEmail}
            onChange={(e) => onToggleDeduplicate(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-ink"
          />
          <span>
            <span className="font-medium">Saring email kembar</span>
            <span className="block text-xs text-mute">
              Hanya baris pertama untuk tiap alamat email yang dipakai.
            </span>
          </span>
        </label>
      </div>

      {totalCount > 0 && (
        <button type="button" onClick={onNormalizeExistingNames} className="btn btn-quiet w-full">
          Rapikan semua nama di tabel
        </button>
      )}
    </div>
  );
}
