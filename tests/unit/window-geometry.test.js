import { describe, expect, it } from 'vitest';
import {
    MIN_HEIGHT, MIN_WIDTH, initialGeometry, keepOnScreen, moveWindow, overlapsDock, resizeWindow, restoreUnderPointer, sizeInPixels,
} from '../../lib/window-geometry';

const viewport = { width: 1000, height: 800 };
const start = { x: 100, y: 50, width: 50, height: 50 }; // 500 x 400 px

const pixels = (geometry) => sizeInPixels(geometry, viewport);

describe('initialGeometry', () => {
    it('depends on the viewport width', () => {
        expect(initialGeometry({}, 1280)).toEqual({ x: 60, y: 10, width: 60, height: 85 });
        expect(initialGeometry({}, 390)).toEqual({ x: 60, y: 10, width: 85, height: 60 });
    });

    it('uses an app’s own size, at least a quarter of the screen', () => {
        expect(initialGeometry({ windowWidth: 22, windowHeight: 50 }, 1280)).toMatchObject({ width: 25, height: 50 });
    });
});

describe('resizeWindow', () => {
    it('shrinks and grows from the right edge only horizontally', () => {
        expect(pixels(resizeWindow(start, { dx: -100, dy: -100 }, 'e', viewport))).toEqual({ width: 400, height: 400 });
        expect(pixels(resizeWindow(start, { dx: 100, dy: 100 }, 'e', viewport))).toEqual({ width: 600, height: 400 });
    });

    it('shrinks and grows from the bottom edge only vertically', () => {
        expect(pixels(resizeWindow(start, { dx: 50, dy: -100 }, 's', viewport))).toEqual({ width: 500, height: 300 });
        expect(pixels(resizeWindow(start, { dx: 50, dy: 100 }, 's', viewport))).toEqual({ width: 500, height: 500 });
    });

    it('does both from the corner and keeps the position', () => {
        const next = resizeWindow(start, { dx: -100, dy: 80 }, 'es', viewport);
        expect(pixels(next)).toEqual({ width: 400, height: 480 });
        expect(next).toMatchObject({ x: 100, y: 50 });
    });

    it('stops at the minimum size', () => {
        const size = pixels(resizeWindow(start, { dx: -5000, dy: -5000 }, 'es', viewport));
        expect(size.width).toBeCloseTo(MIN_WIDTH);
        expect(size.height).toBeCloseTo(MIN_HEIGHT);
    });

    it('stops at the viewport', () => {
        const size = pixels(resizeWindow(start, { dx: 5000, dy: 5000 }, 'es', viewport));
        expect(size.width).toBeCloseTo(1000 - 100);
        expect(size.height).toBeCloseTo(800 - 28 - 50);
    });

    it('does not inflate a window that starts below the minimum', () => {
        const small = { x: 0, y: 0, width: 10, height: 10 };
        expect(pixels(resizeWindow(small, { dx: -20, dy: -20 }, 'es', viewport))).toEqual({ width: 100, height: 80 });
    });
});

describe('moveWindow', () => {
    it('moves within the viewport', () => {
        expect(moveWindow(start, { dx: 30, dy: 20 }, viewport)).toEqual({ ...start, x: 130, y: 70 });
        expect(moveWindow(start, { dx: -5000, dy: -5000 }, viewport)).toMatchObject({ x: 0, y: 0 });
        expect(moveWindow(start, { dx: 5000, dy: 5000 }, viewport)).toMatchObject({ x: 500, y: 372 });
    });

    it('pins a window bigger than the viewport to the left', () => {
        expect(moveWindow({ ...start, width: 120 }, { dx: 50, dy: 0 }, viewport).x).toBe(0);
    });
});

describe('keepOnScreen', () => {
    it('returns the same object for a window that fits', () => {
        expect(keepOnScreen(start, viewport)).toBe(start);
    });

    it('brings a stranded window back without resizing it', () => {
        expect(keepOnScreen({ ...start, x: 900, y: 700 }, viewport)).toEqual({ ...start, x: 500, y: 372 });
    });
});

describe('restoreUnderPointer', () => {
    it('keeps the size and the pointer’s relative place on the title bar', () => {
        const next = restoreUnderPointer(start, 800, viewport);
        expect(next).toEqual({ ...start, x: 400, y: 0 });
        expect((800 - next.x) / 500).toBeCloseTo(0.8);
    });
});

it('overlapsDock near the left edge', () => {
    expect(overlapsDock({ x: 49 })).toBe(true);
    expect(overlapsDock({ x: 50 })).toBe(false);
});
