import React, { useRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useClickOutside } from '../../lib/hooks/useClickOutside';
// A component with JSX in a .js file, to cover the test transform
import SmallArrow from '../../components/util/small_arrow';

function Menu({ onOutside }) {
    const ref = useRef(null);
    useClickOutside(ref, onOutside);
    return (
        <>
            <div ref={ref}>
                <button>inside</button>
                <SmallArrow angle="down" />
            </div>
            <button>outside</button>
        </>
    );
}

describe('useClickOutside', () => {
    it('ignores presses inside the element', () => {
        const onOutside = vi.fn();
        render(<Menu onOutside={onOutside} />);
        fireEvent.mouseDown(screen.getByText('inside'));
        fireEvent.touchStart(screen.getByText('inside'));
        expect(onOutside).not.toHaveBeenCalled();
    });

    it('reports mouse and touch presses outside, using the latest handler', () => {
        const first = vi.fn();
        const second = vi.fn();
        const view = render(<Menu onOutside={first} />);
        view.rerender(<Menu onOutside={second} />);
        fireEvent.mouseDown(screen.getByText('outside'));
        fireEvent.touchStart(document.body);
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledTimes(2);
    });

    it('stops listening on unmount', () => {
        const onOutside = vi.fn();
        const view = render(<Menu onOutside={onOutside} />);
        view.unmount();
        fireEvent.mouseDown(document.body);
        expect(onOutside).not.toHaveBeenCalled();
    });
});
