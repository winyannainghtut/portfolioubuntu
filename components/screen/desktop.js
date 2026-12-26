import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import BackgroundImage from '../util/background-image';
import SideBar from './side_bar';
import AllApplications from './all-applications';
import FolderNameDialog from './folder_name_dialog';
import apps from '../../apps.config';
import Window from '../base/window';
import UbuntuApp, { openExternal } from '../base/ubuntu_app';
import DesktopMenu from '../context-menus/desktop-menu';
import DefaultMenu from '../context-menus/default';
import { trackPage, trackEvent } from '../../lib/analytics';
import * as storage from '../../lib/storage';
import { setPendingPost } from '../../lib/deep-link';
import { dockObstructions, focusedWindow, initialWindows, windowReducer, zIndexOf } from '../../lib/window-manager';
import { FOLDERS_KEY, addFolder, readFolders } from '../../lib/desktop-folders';
import { FREQUENT_KEY, recordLaunch } from '../../lib/app-grid';
import { shortcutFor } from '../../lib/keyboard';
import { usesNativeContextMenu } from '../../lib/context-menu';
import { readStored, useStoredValue, writeStored } from '../../lib/hooks/useStoredValue';

// Desktop folders can't be opened, only shown
const folderApp = ({ id, name }) => ({
    id,
    title: name,
    icon: './themes/Yaru/system/folder.png',
    disabled: true,
    favourite: false,
    desktop_shortcut: true,
});

export default function Desktop({ ref, active, bgImageName, changeBackgroundImage, allAppsView, setAllAppsView }) {
    const [windowState, dispatch] = useReducer(windowReducer, initialWindows);
    const storedFolders = useStoredValue(FOLDERS_KEY);
    const allApps = useMemo(() => [...apps, ...readFolders(storedFolders).map(folderApp)], [storedFolders]);
    const [menu, setMenu] = useState(null); // { name, x, y }
    const [namingFolder, setNamingFolder] = useState(false);
    const superPressedAlone = useRef(false);
    const focused = focusedWindow(windowState);

    // openApp stays the same function for the life of the desktop, so it reads the state from here
    const latestState = useRef(windowState);
    useLayoutEffect(() => {
        latestState.current = windowState;
    });

    const openApp = useCallback((id) => {
        trackEvent("Open App", `Opened ${id} window`);

        const app = apps.find((a) => a.id === id);
        if (!app || app.disabled) return;
        if (app.isExternalApp) {
            openExternal(app.url);
            return;
        }

        if (!latestState.current.windows[id]) {
            storage.setJSON(FREQUENT_KEY, recordLaunch(storage.getJSON(FREQUENT_KEY, []), id));
        }
        // Phones: windows open full-screen; there's no room to drag them around
        dispatch({ type: 'open', id, maximised: window.innerWidth < 768 });
        setAllAppsView(false);
    }, [setAllAppsView]);

    useImperativeHandle(ref, () => ({ openApp }), [openApp]);

    const createFolder = useCallback((name) => {
        const folders = addFolder(readFolders(readStored(FOLDERS_KEY)), name);
        writeStored(FOLDERS_KEY, JSON.stringify(folders));
    }, []);

    const toggleAllApps = useCallback(() => setAllAppsView((open) => !open), [setAllAppsView]);

    // Deep links (/?post=<slug>, /?app=<id>), or the About app on phone-sized screens
    useEffect(() => {
        trackPage("/desktop", "Desktop");

        // Read now: pages/index.js removes the query from the URL once the router is ready
        const params = new URLSearchParams(window.location.search);
        const post = params.get('post');
        const linked = apps.find((a) => a.id === params.get('app') && !a.isExternalApp);
        let startup = linked?.id;
        if (post) startup = 'blog';
        else if (!startup && window.innerWidth < 768) startup = 'about-winyan';
        if (!startup) return undefined;

        // Deferred so that Strict Mode's extra mount doesn't open (and count) it twice
        const timer = setTimeout(() => {
            if (post) setPendingPost(post);
            openApp(startup);
        }, 0);
        return () => clearTimeout(timer);
    }, [openApp]);

    useEffect(() => {
        if (!active) return undefined;

        const onKeyDown = (e) => {
            const shortcut = shortcutFor(e);
            if (shortcut === 'open-terminal') {
                e.preventDefault();
                openApp('terminal');
            } else if (shortcut === 'close-window' && focused) {
                e.preventDefault();
                dispatch({ type: 'close', id: focused });
            } else if (shortcut === 'toggle-apps') {
                e.preventDefault();
                toggleAllApps();
            } else if (shortcut === 'escape') {
                if (menu) setMenu(null);
                else if (namingFolder) setNamingFolder(false);
                else setAllAppsView(false);
            }

            // Super pressed and released on its own toggles the app grid
            superPressedAlone.current = e.key === 'Meta';
        };
        const onKeyUp = (e) => {
            if (e.key === 'Meta' && superPressedAlone.current) toggleAllApps();
            superPressedAlone.current = false;
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keyup', onKeyUp);
        };
    }, [active, focused, menu, namingFolder, openApp, toggleAllApps, setAllAppsView]);

    useEffect(() => {
        if (!active) return undefined;

        const onContextMenu = (e) => {
            if (usesNativeContextMenu(e, window.getSelection())) {
                setMenu(null);
                return;
            }
            e.preventDefault();
            if (e.target.closest('[role="menu"]')) return;

            const name = e.target.dataset.context === 'desktop-area' ? 'desktop' : 'default';
            trackEvent("Context Menu", `Opened ${name === 'desktop' ? 'Desktop' : 'Default'} Context Menu`);
            setMenu({ name, x: e.clientX, y: e.clientY });
        };
        const hideMenu = () => setMenu(null);

        document.addEventListener('contextmenu', onContextMenu);
        document.addEventListener('click', hideMenu);
        return () => {
            document.removeEventListener('contextmenu', onContextMenu);
            document.removeEventListener('click', hideMenu);
        };
    }, [active]);

    const openMenu = active ? menu : null;

    return (
        <div className={" h-full w-full flex flex-col items-end justify-start content-start flex-wrap-reverse pt-8 bg-transparent relative overflow-hidden overscroll-none window-parent"}>

            {/* Window Area. Windows stay in app order in the DOM (moving a node would reload its
                iframe); z-index does the stacking. */}
            <div className="absolute h-full w-full bg-transparent" data-context="desktop-area">
                {apps.filter((app) => windowState.windows[app.id]).map((app) => {
                    const { minimised, maximised, closing } = windowState.windows[app.id];
                    return (
                        <Window
                            key={app.id}
                            app={app}
                            zIndex={zIndexOf(windowState, app.id)}
                            focused={focused === app.id}
                            minimised={minimised}
                            maximised={maximised}
                            closing={closing}
                            dispatch={dispatch}
                            openApp={openApp}
                            addFolder={createFolder}
                            changeBackgroundImage={changeBackgroundImage}
                            bgImageName={bgImageName}
                        />
                    );
                })}
            </div>

            {/* Background Image */}
            <BackgroundImage img={bgImageName} />

            {/* Ubuntu Side Menu Bar */}
            <SideBar
                apps={apps}
                windows={windowState.windows}
                focused={focused}
                obstructions={dockObstructions(windowState).join()}
                allAppsView={allAppsView}
                showAllApps={toggleAllApps}
                openApp={openApp}
            />

            {/* Desktop Apps */}
            {allApps.filter((app) => app.desktop_shortcut).map((app) => (
                <UbuntuApp
                    key={app.id}
                    domId={`app-${app.id}`}
                    id={app.id}
                    name={app.title}
                    icon={app.icon}
                    openApp={openApp}
                    isExternalApp={app.isExternalApp}
                    url={app.url}
                />
            ))}

            {/* Context Menus */}
            <DesktopMenu position={openMenu?.name === 'desktop' ? openMenu : null} openApp={openApp} addNewFolder={() => setNamingFolder(true)} />
            <DefaultMenu position={openMenu?.name === 'default' ? openMenu : null} />

            {namingFolder && (
                <FolderNameDialog
                    onCreate={(name) => {
                        createFolder(name);
                        setNamingFolder(false);
                    }}
                    onCancel={() => setNamingFolder(false)}
                />
            )}

            {allAppsView && <AllApplications apps={allApps} openApp={openApp} onClose={() => setAllAppsView(false)} />}
        </div>
    );
}
