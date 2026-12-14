import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatDistanceToNow } from './dateUtils';

describe('formatDistanceToNow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-16T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('handles invalid dates cleanly', () => {
    expect(formatDistanceToNow(new Date('not-a-date'))).toBe('unknown');
  });

  it('formats seconds, hours, days, weeks, and months accurately', () => {
    expect(formatDistanceToNow(new Date('2026-11-16T11:59:30Z'))).toBe('just now');
    expect(formatDistanceToNow(new Date('2026-11-16T10:00:00Z'))).toBe('2 hours ago');
    expect(formatDistanceToNow(new Date('2026-11-15T12:00:00Z'))).toBe('1 day ago');
    expect(formatDistanceToNow(new Date('2026-11-02T12:00:00Z'))).toBe('2 weeks ago');
    expect(formatDistanceToNow(new Date('2026-08-16T12:00:00Z'))).toBe('3 months ago');
    expect(formatDistanceToNow(new Date('2025-11-20T12:00:00Z'))).toBe('12 months ago');
    expect(formatDistanceToNow(new Date('2024-11-01T12:00:00Z'))).toBe('2 years ago');
  });
});
