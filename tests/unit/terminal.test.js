import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Terminal } from '../../components/apps/terminal';

const open = (props) => {
    const view = render(<Terminal {...props} />);
    const input = screen.getByRole('textbox', { name: 'Terminal input' });
    const type = (value) => fireEvent.change(input, { target: { value } });
    const press = (key, options) => fireEvent.keyDown(input, { key, ...options });
    const enter = (value) => {
        type(value);
        press('Enter');
    };
    const log = screen.getByRole('log');
    const cursor = () => view.container.querySelector('[data-cursor]');
    return { ...view, input, type, press, enter, log, cursor };
};

describe('Terminal', () => {
    it('focuses its input and prints output above the next prompt', () => {
        const { input, enter, log } = open();
        expect(document.activeElement).toBe(input);
        enter('echo hello');
        expect(log.textContent).toBe('winyan@Dell:~$echo hellohello');
        expect(input.value).toBe('');
    });

    it('prints a new prompt for an empty line', () => {
        const { press, log } = open();
        press('Enter');
        press('Enter');
        expect(log.textContent).toBe('winyan@Dell:~$'.repeat(2));
    });

    it('shows the working directory in the prompt, keeping earlier prompts', () => {
        const { enter, log, container } = open();
        enter('cd projects');
        expect(log.textContent).toBe('winyan@Dell:~$cd projects');
        expect(container.textContent).toContain('winyan@Dell:~/projects$');
    });

    it('browses history like bash and restores the half-typed line', () => {
        const { input, type, press, enter } = open();
        enter('echo one');
        press('Enter'); // blank lines are not remembered
        enter('echo two');
        type('half');
        press('ArrowUp');
        press('ArrowUp');
        expect(input.value).toBe('echo one');
        press('ArrowDown');
        expect(input.value).toBe('echo two');
        press('ArrowDown');
        expect(input.value).toBe('half');
        press('ArrowDown');
        expect(input.value).toBe('half');
    });

    it('cancels the line with Ctrl+C', () => {
        const { input, type, press, log } = open();
        type('echo nope');
        press('c', { ctrlKey: true });
        expect(log.textContent).toBe('winyan@Dell:~$echo nope^C');
        expect(input.value).toBe('');
    });

    it('leaves Ctrl+C alone when there is a selection to copy', () => {
        const { input, type, press, log } = open();
        type('copy me');
        input.setSelectionRange(0, 4);
        expect(press('c', { ctrlKey: true })).toBe(true); // not prevented
        expect(input.value).toBe('copy me');
        expect(log.textContent).toBe('');
    });

    it('clears the screen with Ctrl+L, keeping the line', () => {
        const { input, type, press, enter, log } = open();
        enter('echo hi');
        type('draft');
        press('l', { ctrlKey: true });
        expect(log.textContent).toBe('');
        expect(input.value).toBe('draft');
    });

    it('keeps history through clear', () => {
        const { enter, log } = open();
        enter('echo hi');
        enter('clear');
        expect(log.textContent).toBe('');
        enter('history');
        expect(log.textContent).toContain('1  echo hi\n   2  clear\n   3  history');
    });

    it('completes on Tab and lists the choices when stuck', () => {
        const { input, type, press, log } = open();
        type('cd proj');
        press('Tab');
        expect(input.value).toBe('cd projects/');
        type('c');
        press('Tab');
        expect(input.value).toBe('c');
        expect(log.textContent).toContain('cd');
        expect(log.textContent).toContain('chrome');
    });

    it('completes the word before the caret and keeps the rest', () => {
        const { input, type, press } = open();
        type('ca proj');
        input.setSelectionRange(2, 2);
        press('Tab');
        expect(input.value).toBe('ca proj'); // cat or calc: nothing more to add
        type('cd proj x');
        input.setSelectionRange(7, 7);
        press('Tab');
        expect(input.value).toBe('cd projects/ x');
        expect(input.selectionStart).toBe(12);
    });

    it('lets Shift+Tab move focus away', () => {
        const { press } = open();
        expect(press('Tab', { shiftKey: true })).toBe(true);
    });

    it('puts the cursor at the caret', () => {
        const { input, type, cursor } = open();
        type('hello');
        expect(cursor().textContent).toBe('');
        input.setSelectionRange(1, 1);
        fireEvent.keyUp(input, { key: 'ArrowLeft' });
        expect(cursor().textContent).toBe('e');
    });

    it('blinks the cursor only while focused', () => {
        vi.useFakeTimers();
        try {
            const { input, cursor } = open();
            act(() => vi.advanceTimersByTime(500));
            expect(cursor().style.visibility).toBe('hidden');
            act(() => input.blur());
            expect(cursor().style.visibility).toBe('visible');
            act(() => vi.advanceTimersByTime(500));
            expect(cursor().style.visibility).toBe('visible');
        } finally {
            vi.useRealTimers();
        }
    });

    it('focuses on click, but not while text is selected', () => {
        const { input, log, enter } = open();
        enter('echo hi');
        input.blur();
        const selection = vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'hi' });
        fireEvent.click(log);
        expect(document.activeElement).not.toBe(input);
        selection.mockRestore();
        fireEvent.click(log);
        expect(document.activeElement).toBe(input);
    });

    it('focuses on a plain click inside an older selection', () => {
        const { input, log, enter } = open();
        enter('echo hi');
        input.blur();
        vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'hi' });
        fireEvent.mouseDown(log);
        fireEvent.click(log);
        expect(document.activeElement).toBe(input);
    });

    it('creates folders and opens apps through its props', () => {
        const addFolder = vi.fn();
        const openApp = vi.fn();
        const { enter } = open({ addFolder, openApp });
        enter('mkdir one two');
        enter('code .');
        expect(addFolder.mock.calls.map(([name]) => name)).toEqual(['one', 'two']);
        expect(openApp).toHaveBeenCalledWith('vscode');
    });

    it('works without any props', () => {
        const { enter, log } = open();
        enter('mkdir one');
        enter('chrome');
        enter('exit');
        expect(log.textContent).toContain('exit');
    });

    it('closes with closeWindow, else the window close button', () => {
        const closeWindow = vi.fn();
        open({ closeWindow }).enter('exit');
        expect(closeWindow).toHaveBeenCalled();
    });

    it('clicks the close button when closeWindow is not given', () => {
        const button = document.body.appendChild(document.createElement('button'));
        button.id = 'close-terminal';
        const clicked = vi.fn();
        button.addEventListener('click', clicked);
        try {
            open().enter('exit');
            expect(clicked).toHaveBeenCalled();
        } finally {
            button.remove();
        }
    });
});
