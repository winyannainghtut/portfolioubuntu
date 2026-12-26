// The "all applications" grid: search and the Frequent tab

export const FREQUENT_KEY = 'frequentApps';

export function searchApps(apps, query) {
    const needle = query.trim().toLowerCase();
    return needle ? apps.filter((app) => app.title.toLowerCase().includes(needle)) : apps;
}

/** `records` ([{ id, frequency }]) with one more launch of `id`, most frequent first. */
export function recordLaunch(records, id) {
    const list = Array.isArray(records) ? records : [];
    const next = list.some((record) => record.id === id)
        ? list.map((record) => (record.id === id ? { id, frequency: record.frequency + 1 } : record))
        : [...list, { id, frequency: 1 }];
    return next.sort((a, b) => b.frequency - a.frequency);
}

export function frequentApps(apps, records) {
    if (!Array.isArray(records)) return [];
    return records.map((record) => apps.find((app) => app.id === record.id)).filter(Boolean);
}
