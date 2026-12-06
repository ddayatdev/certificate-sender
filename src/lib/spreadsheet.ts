import * as XLSX from 'xlsx';
import { isValidEmail, normalizeWhitespace, toTitleCaseName } from './text-formatter';

export type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'invalid';

export interface ParticipantRow {
  id: string;
  rowNumber: number;
  name: string;
  email: string;
  isValidEmail: boolean;
  duplicateOfRow?: number;
  status: DeliveryStatus;
  message?: string;
}

export interface ParseResult {
  rows: ParticipantRow[];
  headers: string[];
  detectedNameCol: string;
  detectedEmailCol: string;
  duplicateCount: number;
  invalidCount: number;
}

function pickColumn(headers: string[], candidates: string[]): string {
  const lowerMap = new Map(headers.map((h) => [h.toLowerCase().trim(), h]));
  for (const cand of candidates) {
    const found = lowerMap.get(cand.toLowerCase());
    if (found) return found;
  }
  for (const h of headers) {
    const lh = h.toLowerCase();
    if (candidates.some((c) => lh.includes(c.toLowerCase()))) return h;
  }
  return headers[0] ?? '';
}

export async function parseSpreadsheetFile(
  file: File,
  options?: { titleCaseNames?: boolean; deduplicateByEmail?: boolean }
): Promise<ParseResult> {
  const titleCase = options?.titleCaseNames ?? true;
  const dedup = options?.deduplicateByEmail ?? true;

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheet];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  const headers = rawRows.length > 0 ? Object.keys(rawRows[0]) : [];
  const detectedNameCol = pickColumn(headers, ['Nama Lengkap', 'Nama', 'Name', 'Peserta']);
  const detectedEmailCol = pickColumn(headers, ['Alamat Email', 'Email Address', 'Email', 'E-mail']);

  const seenEmails = new Map<string, number>();
  let duplicateCount = 0;
  let invalidCount = 0;
  const parsed: ParticipantRow[] = [];

  rawRows.forEach((raw, idx) => {
    const rowNumber = idx + 2;
    const rawName = String(raw[detectedNameCol] ?? '');
    let rawEmail = String(raw[detectedEmailCol] ?? '').trim();

    if (!rawEmail && raw['Email Address']) {
      rawEmail = String(raw['Email Address']).trim();
    }

    const name = titleCase ? toTitleCaseName(rawName) : normalizeWhitespace(rawName);
    if (!name && !rawEmail) return;

    const emailKey = rawEmail.toLowerCase();
    let duplicateOfRow: number | undefined;

    if (emailKey && seenEmails.has(emailKey)) {
      duplicateOfRow = seenEmails.get(emailKey);
      duplicateCount += 1;
      if (dedup) return;
    } else if (emailKey) {
      seenEmails.set(emailKey, rowNumber);
    }

    const valid = isValidEmail(rawEmail);
    if (!valid) invalidCount += 1;

    parsed.push({
      id: `${rowNumber}-${emailKey || 'no-email'}-${idx}`,
      rowNumber,
      name: name || '(Tanpa Nama)',
      email: rawEmail,
      isValidEmail: valid,
      duplicateOfRow,
      status: valid ? 'pending' : 'invalid',
      message: valid ? undefined : 'Format email tidak valid',
    });
  });

  return {
    rows: parsed,
    headers,
    detectedNameCol,
    detectedEmailCol,
    duplicateCount,
    invalidCount,
  };
}
