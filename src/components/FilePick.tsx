'use client';

import React from 'react';

interface FilePickProps {
  label: string;
  hint?: string;
  accept: string;
  fileName: string;
  emptyText: string;
  onPick: (file: File) => void;
  onClear?: () => void;
}

export function FilePick({
  label,
  hint,
  accept,
  fileName,
  emptyText,
  onPick,
  onClear,
}: FilePickProps) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="font-medium">{label}</span>
        {hint && <span className="text-xs text-mute">{hint}</span>}
      </div>
      <div className="flex items-center gap-2">
        <label className="btn btn-quiet cursor-pointer px-3 py-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink-soft">
          {fileName ? 'Ganti' : 'Pilih file'}
          <input
            type="file"
            accept={accept}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onPick(f);
              e.target.value = '';
            }}
          />
        </label>
        <span
          className={`min-w-0 flex-1 truncate text-sm ${fileName ? 'text-ink' : 'text-mute'}`}
          title={fileName || undefined}
        >
          {fileName || emptyText}
        </span>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm text-mute underline underline-offset-2 hover:text-ink"
          >
            Hapus
          </button>
        )}
      </div>
    </div>
  );
}
