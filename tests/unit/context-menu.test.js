import { describe, expect, it } from 'vitest';
import { placeMenu, usesNativeContextMenu } from '../../lib/context-menu';

const element = (html) => {
    document.body.innerHTML = html;
    return document.getElementById('target');
};

const selection = (rect, text = 'some text') => ({
    isCollapsed: false,
    rangeCount: 1,
    getRangeAt: () => ({ getClientRects: () => [rect] }),
    toString: () => text,
});

const click = (target, x = 10, y = 10) => ({ target, clientX: x, clientY: y });

describe('usesNativeContextMenu', () => {
    it.each([
        ['a text input', '<input id="target">'],
        ['a textarea', '<textarea id="target"></textarea>'],
        ['a link', '<a href="/x" id="target">x</a>'],
        ['something inside a link', '<a href="/x"><span id="target">x</span></a>'],
        ['editable text', '<div contenteditable="true"><b id="target">x</b></div>'],
    ])('leaves the browser menu on %s', (_, html) => {
        expect(usesNativeContextMenu(click(element(html)), null)).toBe(true);
    });

    it('uses the desktop menus elsewhere', () => {
        expect(usesNativeContextMenu(click(element('<div id="target">x</div>')), null)).toBe(false);
        expect(usesNativeContextMenu(click(element('<div contenteditable="false" id="target">x</div>')), null)).toBe(false);
    });

    it('leaves the browser menu on selected text, but not next to it', () => {
        const target = element('<p id="target">some text</p>');
        const selected = selection({ left: 0, right: 100, top: 0, bottom: 20 });
        expect(usesNativeContextMenu(click(target, 50, 10), selected)).toBe(true);
        expect(usesNativeContextMenu(click(target, 50, 200), selected)).toBe(false);
        expect(usesNativeContextMenu(click(target, 50, 10), selection({ left: 0, right: 100, top: 0, bottom: 20 }, '  '))).toBe(false);
    });
});

describe('placeMenu', () => {
    const size = { width: 200, height: 300 };
    const viewport = { width: 1000, height: 600 };

    it('opens at the pointer when it fits', () => {
        expect(placeMenu({ x: 100, y: 100 }, size, viewport)).toEqual({ left: 100, top: 100 });
    });

    it('flips to the other side of the pointer near the right and bottom edges', () => {
        expect(placeMenu({ x: 950, y: 590 }, size, viewport)).toEqual({ left: 750, top: 290 });
    });

    it('never leaves a viewport that fits neither side', () => {
        const short = { width: 1000, height: 400 };
        expect(placeMenu({ x: 100, y: 200 }, size, short)).toEqual({ left: 100, top: 0 });
        expect(placeMenu({ x: 100, y: 5 }, { width: 200, height: 500 }, short)).toEqual({ left: 100, top: 0 });
    });
});
