'use client';

import React, { useMemo, useState } from 'react';
import { ParticipantRow } from '@/lib/spreadsheet';

interface DispatchQueueTableProps {
  rows: ParticipantRow[];
  onUpdateRow: (id: string, patch: Partial<ParticipantRow>) => void;
  onRetryRow: (row: ParticipantRow) => void;
  onPreviewRow: (name: string) => void;
  disabledActions?: boolean;
}

type Filter = 'all' | 'pending' | 'sent' | 'problem';

const statusLabel: Record<ParticipantRow['status'], string> = {
  pending: 'Menunggu',
  sending: 'Mengirim',
  sent: 'Terkirim',
  failed: 'Gagal',
  invalid: 'Dilewati',
};

const badgeStyles: Record<ParticipantRow['status'], string> = {
  pending: 'bg-paper text-mute ring-1 ring-inset ring-rule',
  sending: 'bg-ink-wash text-ink',
  sent: 'bg-go-wash text-go',
  failed: 'bg-bad-wash text-bad',
  invalid: 'bg-brass-wash text-brass',
};

const matchers: Record<Filter, (r: ParticipantRow) => boolean> = {
  all: () => true,
  pending: (r) => r.status === 'pending' || r.status === 'sending',
  sent: (r) => r.status === 'sent',
  problem: (r) => r.status === 'failed' || r.status === 'invalid',
};

const filterLabels: Record<Filter, string> = {
  all: 'Semua',
  pending: 'Menunggu',
  sent: 'Terkirim',
  problem: 'Perlu dicek',
};

export function DispatchQueueTable({
  rows,
  onUpdateRow,
  onRetryRow,
  onPreviewRow,
  disabledActions,
}: DispatchQueueTableProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(() => {
    const result = { all: 0, pending: 0, sent: 0, problem: 0 } as Record<Filter, number>;
    (Object.keys(matchers) as Filter[]).forEach((key) => {
      result[key] = rows.filter(matchers[key]).length;
    });
    return result;
  }, [rows]);

  const visible = useMemo(() => rows.filter(matchers[filter]), [rows, filter]);

  if (rows.length === 0) {
    return (
      <section aria-label="Antrean kirim" className="border-t border-rule pt-6">
        <h2 className="font-display text-2xl font-semibold">Antrean kirim</h2>
        <p className="mt-2 max-w-md text-sm text-mute">
          Muat file peserta di panel kiri. Daftar nama, status kirim, dan tombol kirim ulang akan muncul di sini.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Antrean kirim" className="space-y-4 border-t border-rule pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">Antrean kirim</h2>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(filterLabels) as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`rounded-md px-2.5 py-1 text-sm transition-colors ${
                filter === key
                  ? 'bg-ink text-white'
                  : 'border border-rule bg-white text-mute hover:text-ink'
              }`}
            >
              {filterLabels[key]}{' '}
              <span className="tabular-nums opacity-80">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[28rem] overflow-auto border border-rule bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-paper text-mute">
            <tr className="border-b border-rule">
              <th scope="col" className="w-14 px-3 py-2 font-medium">
                Baris
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Nama
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Email
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Status
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-mute">
                  Tidak ada baris dengan status ini.
                </td>
              </tr>
            )}
            {visible.map((row) => (
              <tr key={row.id} className="align-top hover:bg-paper/70">
                <td className="px-3 py-2 tabular-nums text-mute">{row.rowNumber}</td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    aria-label={`Nama baris ${row.rowNumber}`}
                    value={row.name}
                    onChange={(e) => onUpdateRow(row.id, { name: e.target.value })}
                    className="w-full min-w-[12rem] rounded border border-transparent px-1.5 py-1 hover:border-rule focus:border-ink-soft"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    aria-label={`Email baris ${row.rowNumber}`}
                    aria-invalid={!row.isValidEmail}
                    value={row.email}
                    onChange={(e) => onUpdateRow(row.id, { email: e.target.value })}
                    className={`w-full min-w-[14rem] rounded border px-1.5 py-1 ${
                      row.isValidEmail
                        ? 'border-transparent hover:border-rule focus:border-ink-soft'
                        : 'border-bad bg-bad-wash text-bad'
                    }`}
                  />
                  {row.duplicateOfRow !== undefined && (
                    <span className="mt-0.5 block px-1.5 text-xs text-brass">
                      Kembar dengan baris {row.duplicateOfRow}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${badgeStyles[row.status]}`}
                  >
                    {statusLabel[row.status]}
                  </span>
                  {row.message && (
                    <span className="mt-1 block max-w-[14rem] text-xs text-mute">{row.message}</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onPreviewRow(row.name)}
                      className="btn btn-quiet px-2.5 py-1 text-xs"
                    >
                      Lihat
                    </button>
                    <button
                      type="button"
                      disabled={!row.isValidEmail || disabledActions}
                      onClick={() => onRetryRow(row)}
                      className="btn btn-primary px-2.5 py-1 text-xs"
                    >
                      {row.status === 'sent' || row.status === 'failed' ? 'Kirim ulang' : 'Kirim'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
