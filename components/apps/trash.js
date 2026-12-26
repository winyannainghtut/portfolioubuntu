import React, { useState } from 'react';
import * as storage from '../../lib/storage';

const TRASH_ITEMS = [
    { name: "php", icon: "./themes/filetypes/php.png" },
    { name: "Angular.js", icon: "./themes/filetypes/js.png" },
    { name: "node_modules", icon: "./themes/Yaru/system/folder.png" },
    { name: "abandoned project", icon: "./themes/Yaru/system/folder.png" },
    { name: "running-config-backup-FINAL.zip", icon: "./themes/filetypes/zip.png" },
    { name: "project final", icon: "./themes/Yaru/system/folder.png" },
    { name: "project ultra-final", icon: "./themes/Yaru/system/folder.png" },
];

const BUTTON = "border border-black bg-black bg-opacity-50 px-3 py-1 my-1 mx-1 rounded";
const buttonClass = (enabled) => `${BUTTON} ${enabled ? "hover:bg-opacity-80" : "text-gray-300"}`;

export function Trash() {
    const [empty, setEmpty] = useState(() => storage.get("trash-empty") === "true");

    const update = (next) => {
        setEmpty(next);
        storage.set("trash-empty", next);
    };

    return (
        <div className="w-full h-full flex flex-col bg-ub-cool-grey text-white select-none">
            <div className="flex items-center justify-between w-full bg-ub-warm-grey bg-opacity-40 text-sm">
                <span className="font-bold ml-2">Trash</span>
                <div className="flex">
                    <button type="button" disabled={!empty} onClick={() => update(false)} className={buttonClass(empty)}>Restore</button>
                    <button type="button" disabled={empty} onClick={() => update(true)} className={buttonClass(!empty)}>Empty</button>
                </div>
            </div>
            {empty ? (
                <div className="flex-grow flex flex-col justify-center items-center">
                    <img className=" w-24" src="./themes/Yaru/status/user-trash-symbolic.svg" alt="" />
                    <span className="font-bold mt-4 text-xl px-1 text-gray-400">Trash is Empty</span>
                </div>
            ) : (
                <div className="flex-grow ml-4 flex flex-wrap items-start content-start justify-start overflow-y-auto windowMainScreen">
                    {TRASH_ITEMS.map((item) => (
                        <div key={item.name} tabIndex={0} className="group flex flex-col items-center text-sm outline-none w-16 my-2 mx-4">
                            <div className="w-16 h-16 flex items-center justify-center group-focus:opacity-60">
                                <img src={item.icon} alt="" />
                            </div>
                            <span className="text-center rounded px-0.5 group-focus:bg-ub-orange">{item.name}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Trash;

export const displayTrash = () => {
    return <Trash />;
};
