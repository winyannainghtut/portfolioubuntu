import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_WALLPAPER, WALLPAPERS, wallpaperName, wallpaperUrl } from '../../lib/wallpapers';

describe('wallpapers', () => {
    it('defaults to wall-2', () => {
        expect(DEFAULT_WALLPAPER).toBe('wall-2');
        expect(WALLPAPERS).toHaveProperty(DEFAULT_WALLPAPER);
    });

    it('only lists images that exist in public/, each with a label', () => {
        Object.values(WALLPAPERS).forEach(({ url, label }) => {
            expect(label, url).toBeTruthy();
            expect(existsSync(path.join(process.cwd(), 'public', url)), url).toBe(true);
        });
    });

    it('keeps known names', () => {
        expect(wallpaperName('wall-5')).toBe('wall-5');
        expect(wallpaperUrl('wall-5')).toBe('./images/wallpapers/wall-5.webp');
    });

    it.each(['wall-99', '', 'toString', '__proto__', null, undefined])('falls back to the default for %s', (name) => {
        expect(wallpaperName(name)).toBe(DEFAULT_WALLPAPER);
        expect(wallpaperUrl(name)).toBe(WALLPAPERS[DEFAULT_WALLPAPER].url);
    });
});
