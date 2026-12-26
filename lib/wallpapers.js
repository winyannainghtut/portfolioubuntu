// Desktop wallpapers, shared by the desktop background, the lock screen and Settings
export const DEFAULT_WALLPAPER = 'wall-2';

// `label` names the wallpaper's button in Settings
export const WALLPAPERS = {
    'wall-1': { url: './images/wallpapers/wall-1.webp', label: 'sand dune at night' },
    'wall-2': { url: './images/wallpapers/wall-2.webp', label: 'Focal Fossa cat on purple' },
    'wall-3': { url: './images/wallpapers/wall-3.webp', label: 'suspension bridge in the mountains' },
    'wall-4': { url: './images/wallpapers/wall-4.webp', label: 'subway station platform' },
    'wall-5': { url: './images/wallpapers/wall-5.webp', label: 'table shuffleboard pucks' },
    'wall-6': { url: './images/wallpapers/wall-6.webp', label: 'heron illustration on orange' },
    'wall-7': { url: './images/wallpapers/wall-7.webp', label: 'Focal Fossa cat on grey' },
    'wall-8': { url: './images/wallpapers/wall-8.webp', label: 'sunlit forest by a lake' },
};

/** `name` if it is a known wallpaper, otherwise the default (stored names can be stale). */
export function wallpaperName(name) {
    return Object.prototype.hasOwnProperty.call(WALLPAPERS, name) ? name : DEFAULT_WALLPAPER;
}

export function wallpaperUrl(name) {
    return WALLPAPERS[wallpaperName(name)].url;
}
