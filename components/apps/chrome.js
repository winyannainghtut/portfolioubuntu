import React, { useState } from 'react';
import { HOME_SRC, addressFor, parseAddress, restoreSrc } from '../../lib/browser-url';
import * as storage from '../../lib/storage';

const TOOL_BUTTON = "shrink-0 flex justify-center items-center rounded-full bg-gray-50 bg-opacity-0 hover:bg-opacity-10";

export function Chrome() {
    const [src, setSrc] = useState(() => restoreSrc(storage.get("chrome-url")));
    const [address, setAddress] = useState(() => addressFor(src));
    // A new key recreates the iframe, which (re)loads it without adding to the tab's history
    const [loadId, setLoadId] = useState(0);

    const reload = () => setLoadId((id) => id + 1);

    const navigate = (nextSrc) => {
        setSrc(nextSrc);
        setAddress(addressFor(nextSrc));
        reload();
        storage.set("chrome-url", nextSrc);
    };

    const handleKeyDown = (event) => {
        if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
        const nextSrc = parseAddress(event.target.value);
        if (!nextSrc) return;
        navigate(nextSrc);
        event.target.blur();
    };

    return (
        <div className="h-full w-full flex flex-col bg-ub-cool-grey">
            <div className="w-full pt-0.5 pb-1 flex justify-start items-center text-white text-sm border-b border-gray-900">
                <button type="button" onClick={reload} aria-label="Reload page" className={`ml-2 mr-1 ${TOOL_BUTTON}`}>
                    <img className="w-5" src="./themes/Yaru/status/chrome_refresh.svg" alt="" />
                </button>
                <button type="button" onClick={() => navigate(HOME_SRC)} aria-label="Home page" className={`mr-2 ml-1 ${TOOL_BUTTON}`}>
                    <img className="w-5" src="./themes/Yaru/status/chrome_home.svg" alt="" />
                </button>
                <input
                    id="chrome-url-bar"
                    type="text"
                    inputMode="url"
                    enterKeyHint="go"
                    aria-label="Address and search bar"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    onKeyDown={handleKeyDown}
                    className="outline-none bg-ub-grey rounded-full pl-3 py-0.5 mr-2 w-5/6 min-w-0 text-gray-300 focus:text-white"
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="none"
                />
                {/* For the many sites that refuse to be framed */}
                <a href={addressFor(src)} target="_blank" rel="noopener noreferrer" aria-label="Open in new tab" title="Open in new tab" className={`mr-2 w-5 h-5 ${TOOL_BUTTON}`}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                        <path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z" />
                    </svg>
                </a>
            </div>
            <iframe
                key={loadId}
                src={src}
                className="flex-grow"
                id="chrome-screen"
                frameBorder="0"
                title="Ubuntu Chrome Browser"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                referrerPolicy="no-referrer-when-downgrade"
                loading="lazy"
            />
        </div>
    );
}

export default Chrome;

export const displayChrome = () => {
    return <Chrome />;
};
