import JSZip from 'jszip';
import { sanitizeFileName } from './text-formatter';

export interface GeneratedCertItem {
  name: string;
  pdfBytes: Uint8Array;
}

export async function exportCertificatesToZip(
  items: GeneratedCertItem[],
  zipFileName = 'sertifikat-peserta.zip'
): Promise<void> {
  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of items) {
    const base = sanitizeFileName(item.name);
    const count = (usedNames.get(base) ?? 0) + 1;
    usedNames.set(base, count);
    const fileName = count > 1 ? `Sertifikat_${base}_${count}.pdf` : `Sertifikat_${base}.pdf`;
    zip.file(fileName, item.pdfBytes);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = zipFileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
