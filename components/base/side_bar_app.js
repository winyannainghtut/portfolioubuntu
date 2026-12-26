import React, { useEffect, useRef, useState } from 'react';

export default function SideBarApp({ id, title, icon, isOpen, isFocused, openApp }) {
    const [showTitle, setShowTitle] = useState(false);
    const [scale, setScale] = useState(false);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const open = () => {
        // Launch animation, only when the app isn't running yet
        if (!isOpen) {
            setScale(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setScale(false), 1000);
        }
        openApp(id);
        setShowTitle(false);
    };

    return (
        <div
            tabIndex="0"
            role="button"
            aria-label={title}
            onClick={open}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    open();
                }
            }}
            onMouseEnter={() => setShowTitle(true)}
            onMouseLeave={() => setShowTitle(false)}
            className={(isFocused ? "bg-white bg-opacity-10 " : "") + " w-auto p-2 outline-none relative transition hover:bg-white hover:bg-opacity-10 rounded m-1"}
            id={"sidebar-" + id}
        >
            <img width="28px" height="28px" className="w-7" src={icon} alt="Ubuntu App Icon" />
            <img className={(scale ? " scale " : "") + " scalable-app-icon w-7 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"} src={icon} alt="" />
            {isOpen && <div className=" w-1 h-1 absolute left-0 top-1/2 bg-ub-orange rounded-sm"></div>}
            <div
                className={
                    (showTitle ? " visible " : " invisible ") +
                    " w-max py-0.5 px-1.5 absolute top-1.5 left-full ml-3 m-1 text-ubt-grey text-opacity-90 text-sm bg-ub-grey bg-opacity-70 border-gray-400 border border-opacity-40 rounded-md"
                }
            >
                {title}
            </div>
        </div>
    );
}
