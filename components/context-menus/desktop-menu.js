import React, { useSyncExternalStore } from 'react';
import ContextMenu, { Divider, MenuItem } from './context-menu';

const subscribeFullScreen = (listener) => {
    document.addEventListener('fullscreenchange', listener);
    return () => document.removeEventListener('fullscreenchange', listener);
};

function toggleFullScreen() {
    // Not available in every browser or context (e.g. iPhone, sandboxed iframes)
    const request = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.();
    request?.catch((error) => console.warn('Fullscreen not available:', error.message));
}

export default function DesktopMenu({ position, openApp, addNewFolder }) {
    const isFullScreen = useSyncExternalStore(subscribeFullScreen, () => Boolean(document.fullscreenElement), () => false);

    return (
        <ContextMenu id="desktop-menu" label="Desktop" position={position} className="font-light">
            <MenuItem onClick={addNewFolder}>
                <span className="ml-5">New Folder</span>
            </MenuItem>
            <Divider />
            <MenuItem disabled className="text-gray-400">
                <span className="ml-5">Paste</span>
            </MenuItem>
            <Divider />
            <MenuItem disabled className="text-gray-400">
                <span className="ml-5">Show Desktop in Files</span>
            </MenuItem>
            <MenuItem onClick={() => openApp("terminal")}>
                <span className="ml-5">Open in Terminal</span>
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => openApp("settings")}>
                <span className="ml-5">Change Background...</span>
            </MenuItem>
            <Divider />
            <MenuItem disabled className="text-gray-400">
                <span className="ml-5">Display Settings</span>
            </MenuItem>
            <MenuItem onClick={() => openApp("settings")}>
                <span className="ml-5">Settings</span>
            </MenuItem>
            <Divider />
            <MenuItem onClick={toggleFullScreen}>
                <span className="ml-5">{isFullScreen ? "Exit" : "Enter"} Full Screen</span>
            </MenuItem>
        </ContextMenu>
    );
}
