import React, { useState } from 'react';
import UbuntuApp, { openExternal } from '../base/ubuntu_app';
import { FREQUENT_KEY, frequentApps, searchApps } from '../../lib/app-grid';
import * as storage from '../../lib/storage';

export default function AllApplications({ apps, openApp, onClose }) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const [launches] = useState(() => storage.getJSON(FREQUENT_KEY, []));
    const results = searchApps(category === 'all' ? apps : frequentApps(apps, launches), query);

    const openFirstResult = (e) => {
        const first = results.find((app) => !app.disabled);
        if (e.key !== 'Enter' || !first) return;
        if (first.isExternalApp) openExternal(first.url);
        else openApp(first.id);
        onClose();
    };

    return (
        // Above every window, below the dock
        <div role="dialog" aria-label="All applications" className={"absolute top-7 bottom-0 w-full z-[35] flex flex-col pl-12 md:pl-20 border-black border-opacity-60 bg-black bg-opacity-70"}>
            <div className={"flex shrink-0 md:pr-20 pt-5 align-center justify-center"}>
                <div className={"flex w-2/3 h-full items-center pl-2 pr-2 bg-white border-black border-width-2 rounded-xl overflow-hidden md:w-1/3 "}>
                    <img className={"w-5 h-5"} alt="search icon" src={'./images/logos/search.png'} />
                    <input className={"w-3/4 p-1 bg-transparent focus:outline-none"}
                        placeholder="Type to Search "
                        aria-label="Search applications"
                        autoFocus={true}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={openFirstResult} />
                </div>
            </div>
            {/* Only the icons scroll, between the search field and the tabs */}
            <div data-testid="app-grid-scroller" className="flex-1 min-h-0 overflow-y-auto overscroll-contain windowMainScreen">
                <div className={"grid md:grid-cols-6 md:grid-rows-3 grid-cols-3 grid-rows-6 md:gap-4 gap-1 md:px-20 px-5 pt-10 justify-center"}>
                    {results.map((app) => (
                        <UbuntuApp
                            key={app.id}
                            id={app.id}
                            name={app.title}
                            icon={app.icon}
                            openApp={openApp}
                            isExternalApp={app.isExternalApp}
                            url={app.url}
                            onLaunch={app.disabled ? undefined : onClose}
                        />
                    ))}
                    {results.length === 0 && <p className="col-span-full text-center text-sm text-gray-300">No applications found</p>}
                </div>
            </div>
            <div className={"flex shrink-0 align-center justify-center w-full pr-8 md:pr-0"}>
                <CategoryTab label="Frequent" selected={category === 'frequent'} onSelect={() => setCategory('frequent')} />
                <CategoryTab label="All" selected={category === 'all'} onSelect={() => setCategory('all')} />
            </div>
        </div>
    );
}

function CategoryTab({ label, selected, onSelect }) {
    return (
        <button type="button" aria-pressed={selected} className={"w-1/4 text-center group text-white bg-transparent cursor-pointer items-center"} onClick={onSelect}>
            <span className="block">{label}</span>
            <span className={`block h-1 mt-1 ${selected ? 'bg-ub-orange' : 'bg-transparent group-hover:bg-white'}`} />
        </button>
    );
}
