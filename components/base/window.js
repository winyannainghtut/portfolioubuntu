import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import ErrorBoundary from '../ErrorBoundary';
import { trackPage } from '../../lib/analytics';
import { usePointerDrag } from '../../lib/hooks/usePointerDrag';
import { initialGeometry, keepOnScreen, moveWindow, overlapsDock, resizeWindow, restoreUnderPointer } from '../../lib/window-geometry';

const CLOSE_ANIMATION_MS = 300;
const DRAG_THRESHOLD = 3;

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });

function Window({ app, zIndex, focused, minimised, maximised, closing, dispatch, openApp, addFolder, changeBackgroundImage, bgImageName }) {
    const { id, title } = app;
    const nodeRef = useRef(null);
    const lastFocused = useRef(null);
    const [geometry, setGeometry] = useState(() => initialGeometry(app, window.innerWidth));
    const [interaction, setInteraction] = useState(null); // "move" or "resize" while dragging
    const [minimiseY, setMinimiseY] = useState(0);
    const overlapping = overlapsDock(geometry);

    useEffect(() => {
        trackPage(`/${id}`, title);
        return () => trackPage('/desktop', 'Desktop');
    }, [id, title]);

    useEffect(() => {
        dispatch({ type: 'overlap', id, overlaps: overlapping });
    }, [dispatch, id, overlapping]);

    useEffect(() => {
        const onViewportResize = () => setGeometry((current) => keepOnScreen(current, viewport()));
        window.addEventListener('resize', onViewportResize);
        return () => window.removeEventListener('resize', onViewportResize);
    }, []);

    // Keyboard focus follows window focus, going back to where it was inside this window
    useEffect(() => {
        const node = nodeRef.current;
        if (!focused || node.contains(document.activeElement)) return;
        const previous = lastFocused.current;
        const target = previous?.isConnected ? previous : node.querySelector('[data-autofocus]') ?? node;
        target.focus({ preventScroll: true });
    }, [focused]);

    useEffect(() => {
        if (!closing) return undefined;
        const timer = setTimeout(() => dispatch({ type: 'remove', id }), CLOSE_ANIMATION_MS);
        return () => clearTimeout(timer);
    }, [closing, dispatch, id]);

    const closeWindow = useCallback(() => dispatch({ type: 'close', id }), [dispatch, id]);

    const minimise = () => {
        // The window shrinks towards its dock icon
        const icon = document.getElementById(`sidebar-${id}`);
        setMinimiseY(icon ? icon.getBoundingClientRect().y - 240 : 0);
        dispatch({ type: 'minimise', id });
    };

    const toggleMaximise = () => dispatch({ type: maximised ? 'unmaximise' : 'maximise', id });

    const moveHandlers = usePointerDrag({
        onStart: () => ({ geometry, maximised, moved: false }),
        onMove: ({ dx, dy, startX }, drag) => {
            if (!drag.moved) {
                if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                drag.moved = true;
                if (drag.maximised) {
                    drag.geometry = restoreUnderPointer(drag.geometry, startX, viewport());
                    dispatch({ type: 'unmaximise', id });
                }
                setInteraction('move');
            }
            setGeometry(moveWindow(drag.geometry, { dx, dy }, viewport()));
        },
        onEnd: () => setInteraction(null),
    });

    const resizeHandlers = usePointerDrag({
        onStart: (event) => {
            setInteraction('resize');
            return { geometry, edges: event.currentTarget.dataset.edges };
        },
        onMove: (delta, drag) => setGeometry(resizeWindow(drag.geometry, delta, drag.edges, viewport())),
        onEnd: () => setInteraction(null),
    });

    const x = maximised ? '-1pt' : `${geometry.x}px`;
    const y = maximised ? '-2pt' : `${geometry.y}px`;
    const style = {
        zIndex,
        width: maximised ? '100.2%' : `${geometry.width}%`,
        height: maximised ? '96.3%' : `${geometry.height}%`,
        transform: minimised
            ? `translate(${maximised ? -510 : -310}px, ${minimiseY}px) scale(0.2)`
            : `translate(${x}, ${y})`,
        // Read by the closing animation
        '--window-transform-x': x,
        '--window-transform-y': y,
    };

    // Visibility only transitions while hiding: a window being restored must be focusable at once
    const motion = minimised
        ? 'transition-[transform,width,height,opacity,visibility] duration-200'
        : 'transition-[transform,width,height,opacity] duration-300';

    const className = [
        'opened-window main-window absolute window-shadow border-black border-opacity-40 border border-t-0',
        'focus:outline-none focus-visible:outline-none',
        interaction === 'move' ? 'cursor-move' : 'cursor-default',
        maximised ? 'rounded-none' : 'rounded-lg rounded-b-none',
        focused || closing || minimised ? '' : 'notFocused',
        closing ? 'closed-window' : '',
        minimised ? 'opacity-0 invisible' : '',
        interaction ? 'select-none' : motion,
    ].filter(Boolean).join(' ');

    return (
        <div
            ref={nodeRef}
            id={id}
            role="dialog"
            aria-label={title}
            tabIndex={-1}
            className={className}
            style={style}
            onPointerDownCapture={() => dispatch({ type: 'focus', id })}
            onFocus={(event) => {
                // Not the title bar buttons, or restoring would put focus back on "Minimize"
                if (event.target !== nodeRef.current && !event.target.closest('[data-window-controls]')) {
                    lastFocused.current = event.target;
                }
            }}
            onKeyUp={(event) => {
                if (event.key === 'Tab') dispatch({ type: 'focus', id });
            }}
        >
            <div className="flex h-full w-full flex-col overflow-clip rounded-[inherit]">
                <WindowTopBar title={title} {...moveHandlers} onDoubleClick={toggleMaximise} />
                <WindowEditButtons id={id} isMaximised={maximised} minimize={minimise} maximize={toggleMaximise} close={closeWindow} />
                <div className={`group/content relative flex min-h-0 w-full flex-grow flex-col ${interaction ? 'pointer-events-none' : ''}`}>
                    <WindowContent
                        title={title}
                        Screen={app.screen}
                        openApp={openApp}
                        addFolder={addFolder}
                        closeWindow={closeWindow}
                        changeBackgroundImage={changeBackgroundImage}
                        currBgImgName={bgImageName}
                    />
                    {/* Clicks inside an iframe never reach the page: catch the one that focuses the window */}
                    {!focused && <div aria-hidden="true" data-testid="focus-catcher" className="absolute inset-0 z-30 hidden group-has-[iframe]/content:block" />}
                </div>
            </div>
            {!maximised && !minimised && (
                <>
                    <div aria-hidden="true" data-edges="e" {...resizeHandlers} className="absolute -right-1.5 top-0 z-40 h-full w-2 cursor-ew-resize touch-none" />
                    <div aria-hidden="true" data-edges="s" {...resizeHandlers} className="absolute -bottom-1.5 left-0 z-40 h-2 w-full cursor-ns-resize touch-none" />
                    <div aria-hidden="true" data-edges="es" {...resizeHandlers} className="absolute -bottom-2 -right-2 z-40 h-4 w-4 cursor-nwse-resize touch-none" />
                </>
            )}
        </div>
    );
}

export default memo(Window);

export function WindowTopBar({ title, ...handlers }) {
    return (
        <div {...handlers} className="relative bg-ub-window-title border-t-2 border-white border-opacity-5 py-1.5 px-3 text-white w-full select-none rounded-b-none touch-none">
            <div className="flex justify-center text-sm font-bold">{title}</div>
        </div>
    );
}

export function WindowEditButtons({ id, isMaximised, minimize, maximize, close }) {
    const plain = 'bg-white bg-opacity-0 hover:bg-opacity-10 rounded-full flex justify-center mt-1 h-5 w-5 items-center cursor-default';
    return (
        <div data-window-controls className="absolute select-none right-0 top-0 mt-1 mr-1 flex justify-center items-center">
            <button type="button" aria-label="Minimize window" className={`mx-1.5 ${plain}`} onClick={minimize}>
                <img src="./themes/Yaru/window/window-minimize-symbolic.svg" alt="ubuntu window minimize" className="h-5 w-5 inline" />
            </button>
            <button type="button" aria-label={isMaximised ? 'Restore window' : 'Maximize window'} className={`mx-2 ${plain}`} onClick={maximize}>
                <img
                    src={`./themes/Yaru/window/window-${isMaximised ? 'restore' : 'maximize'}-symbolic.svg`}
                    alt={`ubuntu window ${isMaximised ? 'restore' : 'maximize'}`}
                    className="h-5 w-5 inline"
                />
            </button>
            <button type="button" aria-label="Close window" id={`close-${id}`} className="mx-1.5 cursor-default bg-ub-orange bg-opacity-90 hover:bg-opacity-100 rounded-full flex justify-center mt-1 h-5 w-5 items-center" onClick={close}>
                <img src="./themes/Yaru/window/window-close-symbolic.svg" alt="ubuntu window close" className="h-5 w-5 inline" />
            </button>
        </div>
    );
}

// Memoised so dragging or resizing a window doesn't re-render the app inside it
const WindowContent = memo(function WindowContent({ title, Screen, ...screenProps }) {
    const [darkBackground, setDarkBackground] = useState(false);

    // Delayed so the colour doesn't flash while the window opens
    useEffect(() => {
        const timer = setTimeout(() => setDarkBackground(true), 3000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div data-testid="window-content" className={`w-full flex-grow z-20 max-h-full overflow-y-auto windowMainScreen ${darkBackground ? 'bg-ub-drk-abrgn' : 'bg-ub-cool-grey'}`}>
            <ErrorBoundary fallbackMessage={`${title} ran into a problem.`}>
                <Screen {...screenProps} />
            </ErrorBoundary>
        </div>
    );
});
