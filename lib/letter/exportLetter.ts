import { File } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { brand, colors } from '@/theme/tokens';
import {
  ensureMediaDirectories,
  letterExportFile,
} from '@/lib/storage/mediaPaths';

import { sanitizeFileStem } from './format';
import { letterRepository } from './LetterRepository';
import type { Letter, LetterAttachment } from './types';

export type ExportResult =
  | { ok: true; method: 'share' | 'download' | 'print' }
  | { ok: false; reason: string };

function buildPlainText(letter: Letter): string {
  const lines = [
    brand.name,
    brand.tagline,
    brand.promise,
    '',
    letter.title,
    letter.recipientLabel ? `To: ${letter.recipientLabel}` : null,
    letter.recipientCategory ? `For: ${letter.recipientCategory}` : null,
    letter.occasion ? `Occasion: ${letter.occasion}` : null,
    `Status: ${letter.status}`,
    '',
    letter.bodyText || '(No letter text yet.)',
    '',
    '—',
    'Saved privately on this device. Not backed up to cloud.',
    'Automatic email, scheduled delivery, and legacy release are not available yet.',
  ];
  return lines.filter((line) => line !== null).join('\n');
}

function buildPrintHtml(letter: Letter): string {
  const escape = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const bodyHtml = escape(letter.bodyText || '(No letter text yet.)').replace(/\n/g, '<br/>');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body {
      font-family: Georgia, "Times New Roman", serif;
      color: ${colors.warmCharcoal};
      background: ${colors.warmIvory};
      padding: 48px;
      line-height: 1.55;
    }
    .brand {
      font-family: Georgia, serif;
      color: ${colors.deepForest};
      font-size: 22px;
      margin: 0 0 4px;
    }
    .tagline {
      color: ${colors.signatureSage};
      font-size: 13px;
      margin: 0 0 24px;
    }
    .meta {
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 12px;
      color: ${colors.deepForest};
      margin-bottom: 20px;
    }
    h1 {
      font-size: 26px;
      color: ${colors.deepForest};
      margin: 0 0 16px;
    }
    .body {
      font-size: 15px;
      white-space: normal;
    }
    .footer {
      margin-top: 36px;
      padding-top: 16px;
      border-top: 1px solid ${colors.signatureSage};
      font-family: "Helvetica Neue", Arial, sans-serif;
      font-size: 11px;
      color: ${colors.signatureSage};
    }
  </style>
</head>
<body>
  <p class="brand">${escape(brand.name)}</p>
  <p class="tagline">${escape(brand.tagline)} · ${escape(brand.promise)}</p>
  <h1>${escape(letter.title)}</h1>
  <div class="meta">
    ${letter.recipientLabel ? `<div>To: ${escape(letter.recipientLabel)}</div>` : ''}
    ${letter.recipientCategory ? `<div>For: ${escape(letter.recipientCategory)}</div>` : ''}
    ${letter.occasion ? `<div>Occasion: ${escape(letter.occasion)}</div>` : ''}
  </div>
  <div class="body">${bodyHtml}</div>
  <div class="footer">
    Private keepsake · Saved on this device · Not backed up to cloud<br/>
    Automatic email, scheduled delivery, and legacy release are not available yet.
  </div>
</body>
</html>`;
}

async function shareOrDownload(
  uri: string,
  fileName: string,
  mimeType: string,
  letterId: string,
): Promise<ExportResult> {
  try {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') {
        return { ok: false, reason: 'Browser download is not available in this environment.' };
      }
      const response = await fetch(uri);
      if (!response.ok) throw new Error('Could not read the export file for download.');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      await letterRepository.markExportStatus(letterId, 'export_completed');
      return { ok: true, method: 'download' };
    }

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      await letterRepository.markExportStatus(letterId, 'export_failed');
      return { ok: false, reason: 'Sharing is not available on this device right now.' };
    }

    await Sharing.shareAsync(uri, {
      mimeType,
      dialogTitle: `Export “${fileName}”`,
      UTI: mimeType === 'application/pdf' ? 'com.adobe.pdf' : 'public.plain-text',
    });
    await letterRepository.markExportStatus(letterId, 'export_completed');
    return { ok: true, method: 'share' };
  } catch (error) {
    await letterRepository.markExportStatus(letterId, 'export_failed');
    const message = error instanceof Error ? error.message : 'Export failed.';
    return { ok: false, reason: message };
  }
}

/** Export letter body as a readable plain-text file. */
export async function exportLetterAsText(letter: Letter): Promise<ExportResult> {
  try {
    ensureMediaDirectories();
    const stem = sanitizeFileStem(letter.title);
    const fileName = `${stem}_${letter.id.slice(-6)}.txt`;
    const file = letterExportFile(fileName);
    if (!file.exists) {
      file.create();
    }
    await file.write(buildPlainText(letter));
    return shareOrDownload(file.uri, fileName, 'text/plain', letter.id);
  } catch (error) {
    await letterRepository.markExportStatus(letter.id, 'export_failed');
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'Text export failed.',
    };
  }
}

/** Export a branded printable PDF of the letter text. */
export async function exportLetterAsPdf(letter: Letter): Promise<ExportResult> {
  try {
    const html = buildPrintHtml(letter);
    if (Platform.OS === 'web') {
      await Print.printAsync({ html });
      await letterRepository.markExportStatus(letter.id, 'export_completed');
      return { ok: true, method: 'print' };
    }

    const result = await Print.printToFileAsync({ html });
    if (!result.uri) {
      await letterRepository.markExportStatus(letter.id, 'export_failed');
      return { ok: false, reason: 'PDF could not be created.' };
    }

    // Copy into durable exports folder when possible
    ensureMediaDirectories();
    const stem = sanitizeFileStem(letter.title);
    const fileName = `${stem}_${letter.id.slice(-6)}.pdf`;
    const dest = letterExportFile(fileName);
    try {
      const source = new File(result.uri);
      if (dest.exists) dest.delete();
      await source.copy(dest);
      return shareOrDownload(dest.uri, fileName, 'application/pdf', letter.id);
    } catch {
      return shareOrDownload(result.uri, fileName, 'application/pdf', letter.id);
    }
  } catch (error) {
    await letterRepository.markExportStatus(letter.id, 'export_failed');
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'PDF export failed.',
    };
  }
}

/** Export an original attachment without modifying the stored file. */
export async function exportLetterAttachment(
  letter: Letter,
  attachment: LetterAttachment,
): Promise<ExportResult> {
  if (!attachment.uri || attachment.fileMissing) {
    return {
      ok: false,
      reason: 'The original attachment file is missing on this device. It cannot be exported.',
    };
  }

  return shareOrDownload(
    attachment.uri,
    attachment.fileName,
    attachment.mimeType,
    letter.id,
  );
}
