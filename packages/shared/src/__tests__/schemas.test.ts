import { describe, expect, it } from 'vitest';
import { ScanRequestSchema, defangUrl, extractDefangedUrls } from '../index.js';

describe('shared schemas & defang', () => {
  it('validates a valid text scan request and rejects unknown fields', () => {
    const valid = ScanRequestSchema.safeParse({
      type: 'text',
      content: 'Your UPI account will be blocked. Share OTP 482910.',
      language: 'en',
    });
    expect(valid.success).toBe(true);

    const unknownField = ScanRequestSchema.safeParse({
      type: 'text',
      content: 'Hello',
      extra: 'malicious',
    });
    expect(unknownField.success).toBe(false);
  });

  it('defangs http and https URLs safely', () => {
    expect(defangUrl('https://evil-upi.example.com/pay')).toBe(
      'hxxps://evil-upi[.]example[.]com/pay',
    );
    expect(defangUrl('http://192.168.1.1/login')).toBe('hxxp://192[.]168[.]1[.]1/login');
  });

  it('extracts unique defanged URLs from text', () => {
    const urls = extractDefangedUrls(
      'Visit https://a.com/x and http://b.org/y or https://a.com/x again.',
    );
    expect(urls).toEqual(['hxxps://a[.]com/x', 'hxxp://b[.]org/y']);
  });
});
