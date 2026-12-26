// Line-editing helpers for the Terminal: history browsing and Tab completion
import { resolvePath } from '../data/filesystem';

/** `position` is null while a new line is being edited; `draft` keeps that line meanwhile. */
export const NEW_LINE = Object.freeze({ position: null, draft: '' });

/**
 * One Up (`step` -1) or Down (`step` 1) press, bash style. Returns the next `state` and the
 * `line` to show, or null when there is nowhere further to go.
 */
export function browseHistory(history, state, line, step) {
    const { position, draft } = state;
    if (step < 0) {
        if (history.length === 0 || position === 0) return null;
        const previous = position === null ? history.length - 1 : position - 1;
        return {
            state: { position: previous, draft: position === null ? line : draft },
            line: history[previous],
        };
    }
    if (position === null) return null;
    if (position >= history.length - 1) return { state: NEW_LINE, line: draft };
    return { state: { position: position + 1, draft }, line: history[position + 1] };
}

function commonPrefix(words) {
    return words.reduce((prefix, word) => {
        let i = 0;
        while (i < prefix.length && prefix[i] === word[i]) i++;
        return prefix.slice(0, i);
    });
}

/**
 * Completes the last word of `line`: command names for the first word, paths after that.
 * Returns `line` with as much filled in as is unambiguous, plus the matching names
 * (directories end in "/") so the caller can list them.
 */
export function completeLine(line, cwd, commandNames) {
    const words = line.split(' ');
    const last = words[words.length - 1];
    const unchanged = { line, matches: [] };
    let base = '';
    let prefix = last;
    let candidates;

    if (words.slice(0, -1).every((word) => word === '')) {
        candidates = commandNames.map((name) => ({ name, label: name, suffix: ' ' }));
    } else {
        const slash = last.lastIndexOf('/');
        base = last.slice(0, slash + 1);
        prefix = last.slice(slash + 1);
        const resolved = resolvePath(cwd, base || '.');
        if (!resolved || resolved.node.type !== 'dir' || resolved.node.locked) return unchanged;
        candidates = resolved.node.children.map(({ name, type }) => (
            type === 'dir' ? { name, label: `${name}/`, suffix: '/' } : { name, label: name, suffix: ' ' }
        ));
    }

    const matches = candidates.filter((candidate) => candidate.name.startsWith(prefix));
    if (matches.length === 0) return unchanged;

    words[words.length - 1] = base + (matches.length === 1
        ? matches[0].name + matches[0].suffix
        : commonPrefix(matches.map((match) => match.name)));
    return { line: words.join(' '), matches: matches.map((match) => match.label) };
}

/** Inclusive months from "YYYY-MM" to "YYYY-MM" (or `now`), formatted like kubectl's AGE column */
export function experienceAge(start, end, now = new Date()) {
    const [startYear, startMonth] = start.split('-').map(Number);
    const [endYear, endMonth] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
    const months = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
    const years = Math.floor(months / 12);
    const rest = months % 12;
    return years ? `${years}y${rest ? `${rest}m` : ''}` : `${rest}m`;
}
