import React, { useLayoutEffect, useRef } from 'react';
import { placeMenu } from '../../lib/context-menu';

const ITEM = 'block w-full text-left cursor-default py-0.5 hover:bg-ub-warm-grey hover:bg-opacity-20 focus-visible:bg-ub-warm-grey focus-visible:bg-opacity-20 mb-1.5';

/** `position` is where it was asked for ({ x, y }), or null while closed. */
export default function ContextMenu({ id, label, position, className, children }) {
    const ref = useRef(null);

    useLayoutEffect(() => {
        if (!position) return undefined;
        const menu = ref.current;
        const previous = document.activeElement;
        const { left, top } = placeMenu(
            position,
            { width: menu.offsetWidth, height: menu.offsetHeight },
            { width: window.innerWidth, height: window.innerHeight },
        );
        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
        menu.focus({ preventScroll: true });
        return () => {
            // Unless the chosen item already moved focus somewhere else
            if (menu.contains(document.activeElement)) previous?.focus({ preventScroll: true });
        };
    }, [position]);

    const onKeyDown = (e) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const items = [...ref.current.querySelectorAll('[role="menuitem"]:not(:disabled)')];
        const index = items.indexOf(document.activeElement);
        const from = index === -1 && step === -1 ? 0 : index;
        items[(from + step + items.length) % items.length]?.focus();
    };

    return (
        <div
            ref={ref}
            id={id}
            role="menu"
            aria-label={label}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            className={`${position ? 'block' : 'hidden'} focus:outline-none focus-visible:outline-none cursor-default w-52 context-menu-bg border text-left border-gray-900 rounded text-white py-4 absolute z-50 text-sm ${className || ''}`}
        >
            {children}
        </div>
    );
}

/** A button, or a link when `href` is given. */
export function MenuItem({ href, className = '', children, ...props }) {
    if (href) {
        return (
            <a role="menuitem" href={href} target="_blank" rel="noreferrer noopener" className={`${ITEM} ${className}`} {...props}>
                {children}
            </a>
        );
    }
    return (
        <button type="button" role="menuitem" className={`${ITEM} ${className}`} {...props}>
            {children}
        </button>
    );
}

export function Divider() {
    return (
        <div role="separator" className="flex justify-center w-full">
            <div className=" border-t border-gray-900 py-1 w-2/5"></div>
        </div>
    );
}
