// Finds web addresses and email addresses in plain text so they can be rendered as links.
// Only http(s) and mailto links are ever produced.
const LINK = /(https?:\/\/[^\s<>()[\]"'`]*[^\s<>()[\]"'`.,;:!?*])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

/** `text` split into strings and `{ text, href }` links, in order. */
export function linkify(text) {
    const parts = [];
    let end = 0;
    for (const match of text.matchAll(LINK)) {
        const [found, , email] = match;
        if (match.index > end) parts.push(text.slice(end, match.index));
        parts.push({ text: found, href: email ? `mailto:${found}` : found });
        end = match.index + found.length;
    }
    if (end < text.length) parts.push(text.slice(end));
    return parts;
}
