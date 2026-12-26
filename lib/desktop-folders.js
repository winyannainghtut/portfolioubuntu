// Folders the visitor creates on the desktop, stored as [{ id, name }] under "new_folders"

export const FOLDERS_KEY = 'new_folders';
const ID_PREFIX = 'new-folder-';

// "name", "name (2)", "name (3)"...
function unique(base, taken, suffix) {
    let candidate = base;
    for (let n = 2; taken.has(candidate); n++) candidate = suffix(base, n);
    return candidate;
}

/** `folders` with a new one called `name` appended; the same array if the name is blank. */
export function addFolder(folders, name) {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed) return folders;

    const finalName = unique(trimmed, new Set(folders.map((folder) => folder.name)), (base, n) => `${base} (${n})`);
    // Different names can share a slug ("a b" and "a-b"), and ids must stay unique
    const id = unique(
        ID_PREFIX + finalName.replace(/\s+/g, '-').toLowerCase(),
        new Set(folders.map((folder) => folder.id)),
        (base, n) => `${base}-${n}`,
    );
    return [...folders, { id, name: finalName }];
}

/**
 * Parses the stored string. Ids are rebuilt from the names, so data written with or without
 * the "new-folder-" prefix loads the same way.
 */
export function readFolders(raw) {
    let stored;
    try {
        stored = JSON.parse(raw);
    } catch {
        return [];
    }
    if (!Array.isArray(stored)) return [];
    return stored.reduce((folders, entry) => addFolder(folders, entry?.name), []);
}
