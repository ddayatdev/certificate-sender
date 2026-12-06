'use client';

import React from 'react';

interface ModeSwitchProps {
  live: boolean;
  onChange: (live: boolean) => void;
  disabled?: boolean;
}

export function ModeSwitch({ live, onChange, disabled }: ModeSwitchProps) {
  const base =
    'rounded px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div
      role="radiogroup"
      aria-label="Mode pengiriman"
      className="inline-flex rounded-md border border-rule bg-paper p-0.5"
    >
      <button
        type="button"
        role="radio"
        aria-checked={!live}
        disabled={disabled}
        onClick={() => onChange(false)}
        className={`${base} ${!live ? 'bg-white text-ink shadow-sm' : 'text-mute hover:text-ink'}`}
      >
        Simulasi
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={live}
        disabled={disabled}
        onClick={() => onChange(true)}
        className={`${base} ${live ? 'bg-bad text-white' : 'text-mute hover:text-ink'}`}
      >
        Kirim sungguhan
      </button>
    </div>
  );
}
