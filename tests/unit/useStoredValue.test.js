import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useStoredValue, writeStored } from '../../lib/hooks/useStoredValue';

function Value({ name }) {
    return <output>{useStoredValue(name) ?? 'none'}</output>;
}

describe('useStoredValue', () => {
    it('re-renders when the value is written', () => {
        render(<Value name="colour" />);
        expect(screen.getByRole('status').textContent).toBe('none');
        act(() => writeStored('colour', 'orange'));
        expect(screen.getByRole('status').textContent).toBe('orange');
        expect(window.localStorage.getItem('colour')).toBe('orange');
    });

    it('still works when storage is unavailable', () => {
        vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new Error('SecurityError');
        });
        render(<Value name="locked" />);
        act(() => writeStored('locked', true));
        expect(screen.getByRole('status').textContent).toBe('true');
    });
});
