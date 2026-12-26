// Desktop wallpapers, shared by the desktop background, the lock screen and Settings
export const DEFAULT_WALLPAPER = 'wall-2';

export const WALLPAPERS = {
    'wall-1': './images/wallpapers/wall-1.webp',
    'wall-2': './images/wallpapers/wall-2.webp',
    'wall-3': './images/wallpapers/wall-3.webp',
    'wall-4': './images/wallpapers/wall-4.webp',
    'wall-5': './images/wallpapers/wall-5.webp',
    'wall-6': './images/wallpapers/wall-6.webp',
    'wall-7': './images/wallpapers/wall-7.webp',
    'wall-8': './images/wallpapers/wall-8.webp',
};

/** `name` if it is a known wallpaper, otherwise the default (stored names can be stale). */
export function wallpaperName(name) {
    return Object.prototype.hasOwnProperty.call(WALLPAPERS, name) ? name : DEFAULT_WALLPAPER;
}

export function wallpaperUrl(name) {
    return WALLPAPERS[wallpaperName(name)];
}
