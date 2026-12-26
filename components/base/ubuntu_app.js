import React from 'react';
import { isCoarsePointer } from '../../lib/pointer';

export const openExternal = (url) => window.open(url, '_blank', 'noopener,noreferrer');

/** An icon on the desktop or in the app grid. */
export default function UbuntuApp({ domId, id, name, icon, openApp, isExternalApp, url, onLaunch }) {
    const open = () => {
        if (isExternalApp && url) openExternal(url);
        else openApp(id);
        onLaunch?.();
    };

    // Double-click opens with the mouse, one tap on a touch screen (which often delivers no
    // double-click). Enter or Space opens the focused icon from the keyboard.
    const handleClick = (e) => {
        // detail 2 is the second half of a double tap: don't open twice
        if (isCoarsePointer() && e.detail <= 1) open();
    };
    const handleDoubleClick = () => {
        if (!isCoarsePointer()) open();
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
        }
    };

    return (
        <div
            role="button"
            aria-label={`Open ${name}`}
            onKeyDown={handleKeyDown}
            className="
                desktop-icon p-2 m-px z-10
                bg-white/0 hover:bg-white/10
                focus:bg-ub-orange/50 focus:ring-2 focus:ring-ub-orange/50
                border border-transparent
                outline-none rounded-lg
                select-none w-24 h-24
                flex flex-col justify-center items-center
                text-center text-xs font-normal text-white
                relative cursor-pointer
                transition-all duration-200
                group
            "
            id={domId}
            onClick={handleClick}
            onDoubleClick={handleDoubleClick}
            tabIndex={0}
        >
            {/* Icon Container */}
            <div className="relative mb-2 transform group-hover:scale-110 transition-transform duration-200">
                <img
                    width="48px"
                    height="48px"
                    className="w-12 drop-shadow-lg"
                    src={icon}
                    alt={"Ubuntu " + name}
                />
                {isExternalApp && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-md">
                        {/* The arrow file is white: darkened so it shows on the white badge */}
                        <img
                            src="./themes/Yaru/status/arrow-up-right.svg"
                            alt="External Link"
                            className="w-2.5 h-2.5 brightness-0"
                        />
                    </div>
                )}
            </div>

            {/* App Name */}
            <span className="
                text-white text-xs font-medium
                leading-tight max-w-full
                px-1 py-0.5 rounded
                bg-black/30 backdrop-blur-sm
                group-hover:bg-black/50
                transition-colors duration-200
                truncate
            ">
                {name}
            </span>
        </div>
    );
}
