import { describe, expect, it } from 'vitest';
import { SITE_URL, isExternalUrl } from '../../lib/site';

describe('isExternalUrl', () => {
    it.each(['https://example.com/a', 'http://gitlab.com', '//cdn.example.com/x.js', 'HTTPS://EXAMPLE.COM'])('%s is external', (href) => {
        expect(isExternalUrl(href)).toBe(true);
    });

    it.each([`${SITE_URL}/blog/`, '/about/', './other-post/', '#section', 'mailto:someone@example.com', '', undefined])('%j is not', (href) => {
        expect(isExternalUrl(href)).toBe(false);
    });
});
