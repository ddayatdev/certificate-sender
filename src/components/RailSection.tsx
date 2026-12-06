import React from 'react';

interface RailSectionProps {
  index: number;
  title: string;
  done: boolean;
  hint?: string;
  children: React.ReactNode;
}

export function RailSection({ index, title, done, hint, children }: RailSectionProps) {
  return (
    <section className="border-b border-rule px-5 py-5 last:border-b-0">
      <header className="mb-4 flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${
            done ? 'bg-go text-white' : 'border border-rule bg-white text-mute'
          }`}
        >
          {done ? '✓' : index}
        </span>
        <h2 className="font-display text-lg font-semibold leading-none">{title}</h2>
        <span className="sr-only">{done ? 'selesai' : 'belum selesai'}</span>
        {hint && <span className="ml-auto text-xs text-mute">{hint}</span>}
      </header>
      {children}
    </section>
  );
}
