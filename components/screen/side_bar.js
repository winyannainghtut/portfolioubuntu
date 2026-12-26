import React, { useEffect, useRef, useState } from 'react';
import SideBarApp from '../base/side_bar_app';

const HIDE_DELAY_MS = 2000;

/** `obstructions` identifies the windows covering the dock's side ("" if none). */
export default function SideBar({ apps, windows, focused, obstructions, allAppsView, showAllApps, openApp }) {
    // What the pointer revealed the dock over: a newly maximised window hides it again
    const [revealedOver, setRevealedOver] = useState(null);
    const timer = useRef(null);
    const hide = obstructions !== '' && revealedOver !== obstructions && !allAppsView;

    useEffect(() => () => clearTimeout(timer.current), []);

    const reveal = () => {
        clearTimeout(timer.current);
        setRevealedOver(obstructions);
    };

    const conceal = () => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setRevealedOver(null), HIDE_DELAY_MS);
    };

    return (
        <>
            <div
                className={`
                    ${hide ? " -translate-x-full " : ""}
                    absolute transform duration-300 ease-out select-none z-40
                    left-0 top-0 h-full pt-8 w-auto
                    flex flex-col justify-start items-center
                    bg-black/60 backdrop-blur-md
                    border-r border-white/5
                `}
            >
                {/* App Icons: favourites, plus anything running */}
                <div className="flex flex-col gap-1 px-1">
                    {apps.filter((app) => app.favourite || windows[app.id]).map((app) => (
                        <SideBarApp
                            key={app.id}
                            id={app.id}
                            title={app.title}
                            icon={app.icon}
                            isOpen={Boolean(windows[app.id])}
                            isFocused={focused === app.id}
                            openApp={openApp}
                        />
                    ))}
                </div>

                {/* All Apps Button at bottom */}
                <AllApps showApps={showAllApps} isOpen={allAppsView} />
            </div>

            {/* Hover trigger area */}
            <div
                data-testid="dock-trigger"
                onMouseEnter={reveal}
                onMouseLeave={conceal}
                className="w-1 h-full absolute top-0 left-0 bg-transparent z-50"
            />
        </>
    );
}

export function AllApps({ showApps, isOpen }) {
    const [title, setTitle] = useState(false);

    return (
        <button
            type="button"
            aria-label="Show Applications"
            aria-expanded={isOpen}
            className="
                w-12 h-12 rounded-xl m-2
                hover:bg-white/10
                flex items-center justify-center
                cursor-pointer transition-all duration-200
                hover:scale-105 active:scale-95
                group
            "
            style={{ marginTop: 'auto', marginBottom: '1rem' }}
            onMouseEnter={() => setTitle(true)}
            onMouseLeave={() => setTitle(false)}
            onClick={showApps}
        >
            <span className="relative">
                <img
                    width="28"
                    height="28"
                    className="w-7 opacity-80 group-hover:opacity-100 transition-opacity"
                    src="./themes/Yaru/system/view-app-grid-symbolic.svg"
                    alt="Show Applications"
                />
                {/* Tooltip */}
                <span
                    className={`
                        ${title ? "visible opacity-100 translate-x-0" : "invisible opacity-0 -translate-x-2"}
                        block w-max py-1.5 px-3 absolute top-1/2 -translate-y-1/2 left-full ml-4
                        text-white text-sm font-medium
                        bg-ub-grey/95 backdrop-blur-sm
                        border border-white/10 rounded-lg shadow-xl
                        transition-all duration-200
                    `}
                >
                    Show Applications
                </span>
            </span>
        </button>
    );
}
