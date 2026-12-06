import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

export interface CertificateStyleConfig {
  /** Posisi X relatif lebar halaman (0..1, default 0.5 = tengah) */
  xRatio: number;
  /** Posisi Y dari ATAS halaman (0..1, default 0.365) */
  yFromTopRatio: number;
  /** Ukuran font dasar dalam points */
  fontSize: number;
  /** Lebar maksimum teks relatif lebar halaman (0..1, default 0.72) */
  maxWidthRatio: number;
  /** Warna hex seperti #142E54 */
  colorHex: string;
  /** Perataan teks */
  align: 'center' | 'left';
}

export const DEFAULT_CERT_CONFIG: CertificateStyleConfig = {
  xRatio: 0.5,
  yFromTopRatio: 0.365,
  fontSize: 34,
  maxWidthRatio: 0.72,
  colorHex: '#142E54',
  align: 'center',
};

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return rgb(0.08, 0.18, 0.33);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(
    Number.isNaN(r) ? 0.08 : r,
    Number.isNaN(g) ? 0.18 : g,
    Number.isNaN(b) ? 0.33 : b
  );
}

export async function generateCertificatePdfBytes(
  templateBytes: Uint8Array,
  templateMimeType: string,
  participantName: string,
  config: CertificateStyleConfig,
  customFontBytes?: Uint8Array | null
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const isPng =
    templateMimeType.toLowerCase().includes('png') ||
    (templateBytes[0] === 0x89 && templateBytes[1] === 0x50);

  const embeddedImage = isPng
    ? await pdfDoc.embedPng(templateBytes)
    : await pdfDoc.embedJpg(templateBytes);

  const pageWidth = embeddedImage.width;
  const pageHeight = embeddedImage.height;
  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  page.drawImage(embeddedImage, {
    x: 0,
    y: 0,
    width: pageWidth,
    height: pageHeight,
  });

  const font = customFontBytes
    ? await pdfDoc.embedFont(customFontBytes)
    : await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const scaleFactor = pageHeight / 595;
  let activeFontSize = config.fontSize * scaleFactor;
  const maxTextWidth = pageWidth * config.maxWidthRatio;

  let textWidth = font.widthOfTextAtSize(participantName, activeFontSize);
  if (textWidth > maxTextWidth && textWidth > 0) {
    activeFontSize = Math.max(10 * scaleFactor, activeFontSize * (maxTextWidth / textWidth));
    textWidth = font.widthOfTextAtSize(participantName, activeFontSize);
  }

  const anchorX = pageWidth * config.xRatio;
  const drawX = config.align === 'center' ? anchorX - textWidth / 2 : anchorX;
  const drawY = pageHeight * (1 - config.yFromTopRatio) - activeFontSize * 0.35;

  page.drawText(participantName, {
    x: drawX,
    y: drawY,
    size: activeFontSize,
    font,
    color: hexToRgb(config.colorHex),
  });

  return pdfDoc.save();
}
