import React, { useReducer } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Window from '../../components/base/window';
import { focusedWindow, initialWindows, windowReducer, zIndexOf } from '../../lib/window-manager';

const noop = () => {};

// The windows of `apps`, wired to the reducer the way the desktop does it
function Windows({ apps }) {
    const [state, dispatch] = useReducer(windowReducer, apps.reduce(
        (current, app) => windowReducer(current, { type: 'open', id: app.id }),
        initialWindows,
    ));
    const focused = focusedWindow(state);
    return apps.filter((app) => state.windows[app.id]).map((app) => (
        <Window
            key={app.id}
            app={app}
            {...state.windows[app.id]}
            zIndex={zIndexOf(state, app.id)}
            focused={focused === app.id}
            dispatch={dispatch}
            openApp={noop}
            addFolder={noop}
            changeBackgroundImage={noop}
        />
    ));
}

const Calm = () => <p>still here</p>;
const Broken = () => {
    throw new Error('boom');
};

describe('Window', () => {
    it('contains a crashing app: the other windows keep working and it can be closed', () => {
        vi.spyOn(console, 'error').mockImplementation(noop);
        render(<Windows apps={[{ id: 'calm', title: 'Calm', screen: Calm }, { id: 'broken', title: 'Broken', screen: Broken }]} />);

        expect(screen.getByText('Broken ran into a problem.')).toBeTruthy();
        expect(screen.getByText('still here')).toBeTruthy();

        vi.useFakeTimers();
        fireEvent.click(document.getElementById('close-broken'));
        React.act(() => vi.advanceTimersByTime(400));
        vi.useRealTimers();
        expect(screen.queryByRole('dialog', { name: 'Broken' })).toBeNull();
        expect(screen.getByRole('dialog', { name: 'Calm' })).toBeTruthy();
    });

    it('returns to exactly the same size and position after being maximised', () => {
        render(<Windows apps={[{ id: 'calc', title: 'Calc', screen: Calm, windowWidth: 30, windowHeight: 40 }]} />);
        const calc = screen.getByRole('dialog', { name: 'Calc' });
        const geometry = () => [calc.style.width, calc.style.height, calc.style.transform];
        const before = geometry();

        fireEvent.click(screen.getByRole('button', { name: 'Maximize window' }));
        expect(geometry()).not.toEqual(before);
        fireEvent.click(screen.getByRole('button', { name: 'Restore window' }));
        expect(geometry()).toEqual(before);
    });

    it('only covers the content of unfocused windows, to catch clicks meant for iframes', () => {
        render(<Windows apps={[{ id: 'a', title: 'A', screen: Calm }, { id: 'b', title: 'B', screen: Calm }]} />);
        const catcher = (name) => screen.getByRole('dialog', { name }).querySelector('[data-testid="focus-catcher"]');

        expect(catcher('A')).toBeTruthy();
        expect(catcher('B')).toBeNull();
        fireEvent.pointerDown(catcher('A'), { button: 0 });
        expect(catcher('A')).toBeNull();
        expect(catcher('B')).toBeTruthy();
    });
});
