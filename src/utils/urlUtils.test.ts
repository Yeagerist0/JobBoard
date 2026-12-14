import { describe, expect, it } from 'vitest';
import { safeExternalUrl } from './urlUtils';

describe('safeExternalUrl', () => {
  it('accepts http and https URLs and trims surrounding whitespace', () => {
    expect(safeExternalUrl('  https://example.com/jobs/123  ')).toBe(
      'https://example.com/jobs/123'
    );
    expect(safeExternalUrl('HTTP://careers.acme.test/apply')).toBe(
      'http://careers.acme.test/apply'
    );
  });

  it('rejects dangerous schemes, empty strings, and malformed URLs', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(safeExternalUrl('  data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeExternalUrl('vbscript:msgbox(1)')).toBeNull();
    expect(safeExternalUrl('/relative/path')).toBeNull();
    expect(safeExternalUrl('')).toBeNull();
    expect(safeExternalUrl(null)).toBeNull();
  });
});
