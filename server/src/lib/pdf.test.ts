import { describe, it, expect } from 'vitest';
import { extractText, isSupportedMimeType } from './pdf';

describe('isSupportedMimeType', () => {
  it('accepts pdf and plain text', () => {
    expect(isSupportedMimeType('application/pdf')).toBe(true);
    expect(isSupportedMimeType('text/plain')).toBe(true);
  });

  it('rejects other types', () => {
    expect(isSupportedMimeType('application/msword')).toBe(false);
    expect(isSupportedMimeType('image/png')).toBe(false);
  });
});

describe('extractText', () => {
  it('decodes plain-text buffers as UTF-8', async () => {
    const buf = Buffer.from('Héllo résumé', 'utf-8');
    await expect(extractText(buf, 'text/plain')).resolves.toBe('Héllo résumé');
  });

  it('throws on empty buffers', async () => {
    await expect(extractText(Buffer.alloc(0), 'text/plain')).rejects.toThrow(/empty/i);
  });

  it('throws on unsupported mime types', async () => {
    await expect(extractText(Buffer.from('x'), 'image/png')).rejects.toThrow(/Unsupported/i);
  });
});
