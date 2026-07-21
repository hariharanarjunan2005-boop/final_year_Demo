// Import the implementation directly to avoid pdf-parse's index.js debug shim,
// which tries to read a bundled test file when required at the package root.
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export const SUPPORTED_MIME_TYPES = [
  'application/pdf',
  'text/plain',
] as const;

export function isSupportedMimeType(mimeType: string): boolean {
  return (SUPPORTED_MIME_TYPES as readonly string[]).includes(mimeType);
}

/**
 * Extract plain text from an uploaded file buffer. PDFs are parsed with
 * pdf-parse; plain-text uploads are decoded as UTF-8.
 */
export async function extractText(buffer: Buffer, mimeType: string): Promise<string> {
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (mimeType === 'text/plain') {
    return buffer.toString('utf-8');
  }
  if (mimeType === 'application/pdf') {
    const data = await pdfParse(buffer);
    return data.text ?? '';
  }
  throw new Error(`Unsupported file type: ${mimeType}`);
}
