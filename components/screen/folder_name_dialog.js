import React, { useState } from 'react';

const BUTTON = 'w-1/2 px-4 py-2 border border-gray-900 border-opacity-50 hover:bg-ub-warm-grey hover:bg-opacity-10 hover:border-opacity-50';

export default function FolderNameDialog({ onCreate, onCancel }) {
    const [name, setName] = useState('');
    const [blank, setBlank] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        if (name.trim()) onCreate(name);
        else setBlank(true);
    };

    return (
        <div role="dialog" aria-label="New folder" className="absolute rounded-md top-1/2 left-1/2 text-center text-white font-light text-sm bg-ub-cool-grey transform -translate-y-1/2 -translate-x-1/2 sm:w-96 w-3/4 z-50">
            <form onSubmit={submit}>
                <div className="w-full flex flex-col justify-around items-start pl-6 pb-8 pt-6">
                    <label htmlFor="folder-name-input">New folder name</label>
                    <input
                        id="folder-name-input"
                        className="outline-none mt-5 px-1 w-10/12  context-menu-bg border-2 border-yellow-700 rounded py-0.5"
                        type="text"
                        autoComplete="off"
                        spellCheck="false"
                        autoFocus={true}
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            setBlank(false);
                        }}
                    />
                    {blank && <span role="alert" className="mt-2 text-xs text-ub-orange">Enter a folder name</span>}
                </div>
                <div className="flex">
                    <button type="submit" className={`${BUTTON} border-r-0`}>Create</button>
                    <button type="button" className={BUTTON} onClick={onCancel}>Cancel</button>
                </div>
            </form>
        </div>
    );
}
