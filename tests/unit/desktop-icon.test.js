import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import UbuntuApp from '../../components/base/ubuntu_app';

const pointer = (coarse) => {
    window.matchMedia = vi.fn(() => ({ matches: coarse }));
};

const setup = (props) => {
    const openApp = vi.fn();
    const onLaunch = vi.fn();
    render(<UbuntuApp id="trash" name="Trash" icon="trash.png" openApp={openApp} onLaunch={onLaunch} {...props} />);
    return { openApp, onLaunch, icon: screen.getByRole('button', { name: 'Open Trash' }) };
};

describe('desktop and app grid icons', () => {
    it('opens on double-click, not on a single click, with a mouse', () => {
        pointer(false);
        const { openApp, icon } = setup();
        fireEvent.click(icon, { detail: 1 });
        expect(openApp).not.toHaveBeenCalled();
        fireEvent.click(icon, { detail: 2 });
        fireEvent.doubleClick(icon);
        expect(openApp).toHaveBeenCalledTimes(1);
        expect(openApp).toHaveBeenCalledWith('trash');
    });

    it('opens on a single tap with a touch screen, and only once on a double tap', () => {
        pointer(true);
        const { openApp, onLaunch, icon } = setup();
        fireEvent.click(icon, { detail: 1 });
        expect(openApp).toHaveBeenCalledTimes(1);
        fireEvent.click(icon, { detail: 2 });
        fireEvent.doubleClick(icon);
        expect(openApp).toHaveBeenCalledTimes(1);
        expect(onLaunch).toHaveBeenCalledTimes(1);
    });

    it('opens an external link on a single tap', () => {
        pointer(true);
        const openWindow = vi.spyOn(window, 'open').mockReturnValue(null);
        const { openApp, icon } = setup({ isExternalApp: true, url: 'https://example.com' });
        fireEvent.click(icon, { detail: 1 });
        expect(openWindow).toHaveBeenCalledWith('https://example.com', '_blank', 'noopener,noreferrer');
        expect(openApp).not.toHaveBeenCalled();
    });

    it.each(['Enter', ' '])('opens from the keyboard (%j)', (key) => {
        pointer(false);
        const { openApp, icon } = setup();
        fireEvent.keyDown(icon, { key });
        expect(openApp).toHaveBeenCalledTimes(1);
    });

    it('has a DOM id only when given one', () => {
        expect(setup().icon.hasAttribute('id')).toBe(false);
        render(<UbuntuApp domId="app-calc" id="calc" name="Calc" icon="calc.png" />);
        expect(screen.getByRole('button', { name: 'Open Calc' }).id).toBe('app-calc');
    });
});
