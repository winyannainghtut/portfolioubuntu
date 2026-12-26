import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import Meta from '../../components/SEO/Meta';
import PageMeta from '../../components/SEO/PageMeta';
import { homeJsonLd, personJsonLd, serializeJsonLd } from '../../components/SEO/structured-data';
import { SITE_URL } from '../../lib/site';

// next/head only collects tags inside a Next app; render them in place instead
vi.mock('next/head', () => ({ default: ({ children }) => children }));
vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '/sub' }) }));

const parse = (element) => new DOMParser().parseFromString(renderToStaticMarkup(element), 'text/html');
const content = (doc, selector) => doc.querySelector(selector)?.getAttribute('content');

describe('structured data', () => {
    it('escapes "<" so a value cannot close the script element', () => {
        const value = { headline: '</script><script>alert(1)</script>' };
        const json = serializeJsonLd(value);
        expect(json).not.toContain('<');
        expect(JSON.parse(json)).toEqual(value);
    });

    it('describes the person once and reuses it on the home page', () => {
        const [person, website] = homeJsonLd()['@graph'];
        expect(person).toEqual(personJsonLd());
        expect(website).toMatchObject({ '@type': 'WebSite', url: `${SITE_URL}/`, author: { '@id': person['@id'] } });
    });
});

describe('home page head', () => {
    const doc = parse(<Meta />);

    it('has a canonical URL with a trailing slash, matching the sitemap', () => {
        expect(doc.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(`${SITE_URL}/`);
        expect(content(doc, 'meta[property="og:url"]')).toBe(`${SITE_URL}/`);
    });

    it('shares the 1200x630 card', () => {
        expect(content(doc, 'meta[property="og:image"]')).toBe(`${SITE_URL}/images/og.png`);
        expect(content(doc, 'meta[name="twitter:image"]')).toBe(`${SITE_URL}/images/og.png`);
        expect(content(doc, 'meta[property="og:image:width"]')).toBe('1200');
        expect(content(doc, 'meta[property="og:image:height"]')).toBe('630');
    });

    it('has no legacy or duplicate tags', () => {
        expect(doc.querySelectorAll('meta[name="title"], meta[name="language"], meta[name="image"], meta[http-equiv], [itemprop]')).toHaveLength(0);
        const names = [...doc.querySelectorAll('meta')].map((meta) => meta.getAttribute('name') || meta.getAttribute('property'));
        expect(names.filter((name, i) => name && names.indexOf(name) !== i)).toEqual([]);
        const { description, socialDescription } = Meta().props;
        expect(content(doc, 'meta[name="description"]')).toBe(description);
        expect(content(doc, 'meta[property="og:description"]')).toBe(socialDescription);
    });

    it('links the icons and feed under basePath', () => {
        expect(doc.querySelector('link[rel="icon"]').getAttribute('href')).toBe('/sub/images/logos/fevicon.svg');
        expect(doc.querySelector('link[type="application/rss+xml"]').getAttribute('href')).toBe('/sub/rss.xml');
    });

    it('embeds parseable JSON-LD', () => {
        const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
        expect(data['@graph'].map((node) => node['@type'])).toEqual(['Person', 'WebSite']);
    });
});

describe('noindex pages', () => {
    it('have no canonical URL', () => {
        const doc = parse(<PageMeta title="Missing" description="Nothing here" noindex />);
        expect(content(doc, 'meta[name="robots"]')).toBe('noindex');
        expect(doc.querySelector('link[rel="canonical"], meta[property="og:url"]')).toBeNull();
    });
});
