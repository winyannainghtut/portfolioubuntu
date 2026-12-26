import { describe, expect, it } from 'vitest';
import { formatPostDate } from '../../lib/format';

describe('formatPostDate', () => {
    it('formats a front matter date without shifting the day', () => {
        expect(formatPostDate('2026-02-13')).toBe('February 13, 2026');
        expect(formatPostDate('2026-01-01')).toBe('January 1, 2026');
    });

    it('returns an empty string without a date', () => {
        expect(formatPostDate('')).toBe('');
        expect(formatPostDate(undefined)).toBe('');
    });

    it('returns unparseable input unchanged', () => {
        expect(formatPostDate('soon')).toBe('soon');
    });
});
