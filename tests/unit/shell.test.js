import { describe, expect, it } from 'vitest';
import { COMMAND_NAMES } from '../../components/apps/terminal-commands';
import { NEW_LINE, browseHistory, completeLine, experienceAge } from '../../lib/shell';
import { experiences } from '../../data/resume';

describe('browseHistory', () => {
    // Presses a sequence of arrows from `line`, the way the Terminal does
    const press = (history, line, ...arrows) => arrows.reduce((current, arrow) => {
        const move = browseHistory(history, current.state, current.line, arrow === 'up' ? -1 : 1);
        return move || current;
    }, { state: NEW_LINE, line });

    const history = ['one', 'two', 'three'];

    it('walks back one command per Up and stops at the oldest', () => {
        expect(press(history, '', 'up').line).toBe('three');
        expect(press(history, '', 'up', 'up').line).toBe('two');
        expect(press(history, '', 'up', 'up', 'up', 'up', 'up').line).toBe('one');
    });

    it('lands where bash does after up, up, down', () => {
        expect(press(history, '', 'up', 'up', 'down').line).toBe('three');
    });

    it('restores the half-typed line at the bottom', () => {
        expect(press(history, 'half', 'up', 'down').line).toBe('half');
        expect(press(history, 'half', 'up', 'up', 'down', 'down', 'down').line).toBe('half');
        expect(press(history, 'half', 'up', 'up', 'up', 'up', 'down', 'up').line).toBe('one');
    });

    it('has nowhere to go without history or below the new line', () => {
        expect(browseHistory([], NEW_LINE, 'x', -1)).toBeNull();
        expect(browseHistory(history, NEW_LINE, 'x', 1)).toBeNull();
    });
});

describe('completeLine', () => {
    const complete = (line, cwd = []) => completeLine(line, cwd, COMMAND_NAMES);

    it('completes a single command match and adds a space', () => {
        expect(complete('neo').line).toBe('neofetch ');
        expect(complete('  neo').line).toBe('  neofetch ');
    });

    it('fills in the common prefix of several matches and returns them', () => {
        expect(complete('te')).toEqual({ line: 'ter', matches: ['terraform', 'terminal'] });
        expect(complete('c').line).toBe('c');
        expect(complete('c').matches).toEqual(expect.arrayContaining(['cd', 'cat', 'clear', 'calc', 'chrome', 'code']));
    });

    it('completes paths, marking directories with a slash', () => {
        expect(complete('cd proj').line).toBe('cd projects/');
        expect(complete('cat resume.t').line).toBe('cat resume.txt ');
        expect(complete('cat resu')).toEqual({ line: 'cat resume.', matches: ['resume.txt', 'resume.pdf'] });
        // The shortest start of the first job's file name that no other job shares
        const [{ id }] = experiences;
        const start = [...id].map((_, i) => id.slice(0, i + 1))
            .find((prefix) => experiences.every((job) => job.id === id || !job.id.startsWith(prefix))) ?? `${id}.`;
        expect(complete(`cat experience/${start}`).line).toBe(`cat experience/${id}.txt `);
        expect(complete(`cat ${start}`, ['experience']).line).toBe(`cat ${id}.txt `);
        expect(complete('ls ').matches).toContain('projects/');
    });

    it.each(['zzz', 'cd nope/', 'cat zzz', 'ls personal-documents/', 'cat resume.txt/'])('leaves %s alone', (line) => {
        expect(complete(line)).toEqual({ line, matches: [] });
    });
});

describe('experienceAge', () => {
    it('counts months inclusively', () => {
        expect(experienceAge('2023-02', '2023-12')).toBe('11m');
        expect(experienceAge('2021-04', '2023-01')).toBe('1y10m');
        expect(experienceAge('2020-01', '2020-12')).toBe('1y');
    });

    it('counts up to now for a current role', () => {
        expect(experienceAge('2024-01', null, new Date(2026, 11, 26))).toBe('3y');
    });
});
