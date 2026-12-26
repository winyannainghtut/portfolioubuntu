import { describe, expect, it } from 'vitest';
import { HOME_ADDRESS, HOME_SRC, addressFor, parseAddress, restoreSrc, toWebUrl } from '../../lib/browser-url';

const search = (query) => `https://www.google.com/search?${new URLSearchParams({ igu: '1', q: query })}`;

describe('parseAddress', () => {
    it.each(['google.com', 'www.google.com/', 'https://google.com', 'http://www.google.com/webhp', HOME_SRC])('%s is the home page', (input) => {
        expect(parseAddress(input)).toBe(HOME_SRC);
    });

    it('makes other Google pages frameable', () => {
        expect(parseAddress('google.com/search?q=terraform')).toBe('https://google.com/search?q=terraform&igu=1');
        expect(parseAddress('https://www.google.com/?q=x')).toBe('https://www.google.com/?q=x&igu=1');
    });

    it.each(['https://example.com/?q=google.com', 'https://google.com.example.org/', 'https://news.google.com/'])('does not treat %s as google.com', (input) => {
        expect(parseAddress(input)).toBe(input);
    });

    it.each([
        ['example.com', 'https://example.com/'],
        ['  example.com  ', 'https://example.com/'],
        ['http://example.com', 'http://example.com/'],
        ['localhost:3000', 'https://localhost:3000/'],
        ['192.168.1.1/admin', 'https://192.168.1.1/admin'],
        ['winyan.dev/blog/?a=1#top', 'https://winyan.dev/blog/?a=1#top'],
        ['example.com/a b', 'https://example.com/a%20b'],
        ['https://en.wikipedia.org/wiki/Caf%C3%A9', 'https://en.wikipedia.org/wiki/Caf%C3%A9'],
        ['en.wikipedia.org/wiki/Café', 'https://en.wikipedia.org/wiki/Caf%C3%A9'],
    ])('opens %s as %s', (input, expected) => {
        expect(parseAddress(input)).toBe(expected);
    });

    it.each(['terraform', 'what is kubernetes?', 'c++', 'what is google.com', '1.5', 'me@example.com', 'error: not found'])('searches for %s', (input) => {
        expect(parseAddress(input)).toBe(search(input));
    });

    it.each(['', '   ', 'javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,hi', 'file:///etc/passwd', 'ftp://example.com', 'http://'])('refuses %j', (input) => {
        expect(parseAddress(input)).toBeNull();
    });
});

describe('addressFor', () => {
    it('hides the framing parameter', () => {
        expect(addressFor(HOME_SRC)).toBe(HOME_ADDRESS);
        expect(addressFor(search('a b'))).toBe('https://www.google.com/search?q=a+b');
    });

    it('leaves other sites as they are', () => {
        expect(addressFor('https://example.com/?igu=1')).toBe('https://example.com/?igu=1');
    });
});

describe('restoreSrc', () => {
    it('reuses stored web addresses', () => {
        expect(restoreSrc('https://example.com/')).toBe('https://example.com/');
        expect(restoreSrc(HOME_SRC)).toBe(HOME_SRC);
    });

    it.each([null, '', 'garbage', 'javascript:alert(1)', 'data:text/html,<script></script>', '/relative'])('goes home for %j', (stored) => {
        expect(restoreSrc(stored)).toBe(HOME_SRC);
    });
});

describe('toWebUrl', () => {
    it('only accepts http and https', () => {
        expect(toWebUrl('https://example.com').href).toBe('https://example.com/');
        expect(toWebUrl('mailto:me@example.com')).toBeNull();
    });
});
