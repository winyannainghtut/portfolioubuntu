// What the Chrome app does with the address bar. google.com only allows itself to be framed
// with ?igu=1, so that parameter is added to the iframe `src` and hidden from the address.
export const HOME_SRC = 'https://www.google.com/webhp?igu=1';
export const HOME_ADDRESS = 'https://www.google.com';

// Things that are a web address without a scheme: host.tld, localhost or an IP, then port/path
const LOOKS_LIKE_HOST = /^(localhost|\d{1,3}(\.\d{1,3}){3}|\[[\da-f:.]+\]|([^\s./\\?#:@]+\.)+([a-z]{2,}|xn--[a-z\d-]+|[^\x00-\x7f]{2,})\.?)(:\d{1,5})?([/?#].*)?$/i;
const HAS_SCHEME = /^([a-z][a-z\d+.-]*:\/\/|(about|blob|chrome|data|file|javascript|mailto|tel|vbscript|view-source):)/i;

/** A URL object for an absolute http(s) address, otherwise null. */
export function toWebUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
    } catch {
        return null;
    }
}

const isGoogle = (url) => url.hostname === 'google.com' || url.hostname === 'www.google.com';

function frameSrc(url) {
    if (!isGoogle(url)) return url.href;

    const onFrontPage = url.pathname === '/' || url.pathname === '/webhp';
    if (onFrontPage && [...url.searchParams.keys()].every((key) => key === 'igu')) return HOME_SRC;

    url.protocol = 'https:';
    url.searchParams.set('igu', '1');
    return url.href;
}

/** The address bar text for an iframe `src`. */
export function addressFor(src) {
    if (src === HOME_SRC) return HOME_ADDRESS;
    const url = toWebUrl(src);
    if (!url || !isGoogle(url)) return src;
    url.searchParams.delete('igu');
    return url.href;
}

/**
 * The iframe `src` for what was typed: a web address, or a Google search for anything else.
 * Null for empty input and for addresses that aren't http(s).
 */
export function parseAddress(input) {
    const text = input.trim();
    if (!text) return null;

    if (HAS_SCHEME.test(text)) {
        const url = toWebUrl(text);
        return url ? frameSrc(url) : null;
    }
    const url = LOOKS_LIKE_HOST.test(text) ? toWebUrl(`https://${text}`) : null;
    return url ? frameSrc(url) : `https://www.google.com/search?${new URLSearchParams({ igu: '1', q: text })}`;
}

/** A stored `src` is only reused if it is still a web address. */
export function restoreSrc(stored) {
    const url = stored ? toWebUrl(stored) : null;
    return url ? frameSrc(url) : HOME_SRC;
}
