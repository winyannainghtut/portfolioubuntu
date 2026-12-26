import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_WALLPAPER, WALLPAPERS, wallpaperName, wallpaperUrl } from '../../lib/wallpapers';

describe('wallpapers', () => {
    it('defaults to one of its wallpapers', () => {
        expect(Object.keys(WALLPAPERS)).toContain(DEFAULT_WALLPAPER);
    });

    it('only lists images that exist in public/, each with a label', () => {
        Object.values(WALLPAPERS).forEach(({ url, label }) => {
            expect(label, url).toBeTruthy();
            expect(existsSync(path.join(process.cwd(), 'public', url)), url).toBe(true);
        });
    });

    it('keeps known names', () => {
        // Not the default, or falling back would pass too
        const other = Object.keys(WALLPAPERS).find((name) => name !== DEFAULT_WALLPAPER);
        expect(wallpaperName(other)).toBe(other);
        expect(wallpaperUrl(other)).toBe(WALLPAPERS[other].url);
    });

    it.each(['wall-99', '', 'toString', '__proto__', null, undefined])('falls back to the default for %s', (name) => {
        expect(wallpaperName(name)).toBe(DEFAULT_WALLPAPER);
        expect(wallpaperUrl(name)).toBe(WALLPAPERS[DEFAULT_WALLPAPER].url);
    });
});
