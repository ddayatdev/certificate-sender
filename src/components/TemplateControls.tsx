'use client';

import React, { useId } from 'react';
import { CertificateStyleConfig } from '@/lib/certificate-pdf';
import { FilePick } from './FilePick';

interface TemplateControlsProps {
  config: CertificateStyleConfig;
  onChangeConfig: (next: CertificateStyleConfig) => void;
  onTemplateUpload: (file: File) => void;
  onFontUpload: (file: File | null) => void;
  templateName: string;
  fontName: string;
}

interface SliderProps {
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

function Slider({ label, valueText, min, max, step, value, onChange }: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="tabular-nums text-mute">
          {valueText}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

function NumberField({ label, value, min, max, onChange }: NumberFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="field mt-1 tabular-nums"
      />
    </div>
  );
}

export function TemplateControls({
  config,
  onChangeConfig,
  onTemplateUpload,
  onFontUpload,
  templateName,
  fontName,
}: TemplateControlsProps) {
  const colorId = useId();

  return (
    <div className="space-y-5">
      <div className="space-y-4">
        <FilePick
          label="Gambar sertifikat"
          hint="PNG atau JPG"
          accept="image/png,image/jpeg"
          fileName={templateName}
          emptyText="Belum ada gambar"
          onPick={onTemplateUpload}
        />
        <FilePick
          label="Font nama"
          hint="TTF, opsional"
          accept=".ttf,font/ttf"
          fileName={fontName}
          emptyText="Bawaan: Helvetica Bold"
          onPick={(f) => onFontUpload(f)}
          onClear={fontName ? () => onFontUpload(null) : undefined}
        />
      </div>

      <div className="space-y-4">
        <Slider
          label="Posisi horizontal"
          valueText={`${Math.round(config.xRatio * 100)}%`}
          min={0.1}
          max={0.9}
          step={0.005}
          value={config.xRatio}
          onChange={(v) => onChangeConfig({ ...config, xRatio: v })}
        />
        <Slider
          label="Posisi vertikal (dari atas)"
          valueText={`${(config.yFromTopRatio * 100).toFixed(1)}%`}
          min={0.15}
          max={0.8}
          step={0.002}
          value={config.yFromTopRatio}
          onChange={(v) => onChangeConfig({ ...config, yFromTopRatio: v })}
        />

        <div className="grid grid-cols-3 gap-3">
          <NumberField
            label="Ukuran (pt)"
            min={12}
            max={96}
            value={config.fontSize}
            onChange={(v) => onChangeConfig({ ...config, fontSize: v || 34 })}
          />
          <NumberField
            label="Lebar maks (%)"
            min={30}
            max={95}
            value={Math.round(config.maxWidthRatio * 100)}
            onChange={(v) =>
              onChangeConfig({
                ...config,
                maxWidthRatio: Math.min(0.95, Math.max(0.3, (v || 72) / 100)),
              })
            }
          />
          <div>
            <label htmlFor={colorId} className="block text-sm font-medium">
              Warna
            </label>
            <input
              id={colorId}
              type="color"
              value={config.colorHex}
              onChange={(e) => onChangeConfig({ ...config, colorHex: e.target.value })}
              className="mt-1 h-[34px] w-full cursor-pointer rounded-md border border-rule bg-white p-1"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
