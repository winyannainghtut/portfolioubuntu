// The plain pages (/about/, /blog/..., 404), their head tags, and the About and Blog apps
const { test, expect, skipBootScreen, openDesktop } = require('./fixtures');
const { getAllPosts } = require('../../lib/blog');
const { SITE_URL } = require('../../lib/site');
const { profile } = require('../../data/resume');

// The newest post stands in for all of them
const [post] = getAllPosts();
const postPath = `/blog/${post?.slug}/`;
const needsPost = (path = postPath) => test.skip(!post && path === postPath, 'there are no blog posts');

test.beforeEach(({ page }) => skipBootScreen(page));

// The last one matches the /blog/[slug] route, which the client router treats differently
for (const path of ['/nope/', '/a/very/deep/missing/page', '/blog/no-such-post/']) {
    test(`404 page works from ${path}`, async ({ page }) => {
        const broken = [];
        page.on('response', (response) => {
            const { hostname, pathname } = new URL(response.url());
            if (hostname === 'localhost' && response.status() >= 400 && pathname !== path) broken.push(pathname);
        });

        const response = await page.goto(path);
        expect(response.status()).toBe(404);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('404: Page not found');
        await expect(page.locator('main')).toContainText(`bash: cd: ${path}: No such file or directory`);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
        await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
        await expect.poll(() => page.locator('header img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);

        const main = page.getByRole('main');
        await expect(main.getByRole('link', { name: 'Open desktop' })).toHaveAttribute('href', '/');
        await expect(main.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog/');
        await main.getByRole('link', { name: 'About' }).click();
        await expect(page).toHaveURL('/about/');
        await expect(page.locator('#experience')).toBeVisible();
        expect(broken).toEqual([]);
    });
}

for (const path of ['/', '/about/', '/blog/', postPath, '/missing/']) {
    test(`${path} has exactly one h1`, async ({ page }) => {
        needsPost(path);
        await page.goto(path);
        await expect(page.locator('h1')).toHaveCount(1);
    });
}

for (const path of ['/', '/about/', '/blog/', postPath]) {
    test(`${path} has a canonical URL and a 1200x630 social card`, async ({ page, request }) => {
        needsPost(path);
        await page.goto(path);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_URL}${path}`);
        await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE_URL}/images/og.png`);

        const image = await request.get('/images/og.png');
        expect(image.ok()).toBe(true);
        const png = await image.body();
        // Width and height sit at fixed offsets in the PNG's first (IHDR) chunk
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
        expect(png.length).toBeLessThan(300 * 1024);
    });
}

for (const [path, types] of [['/', ['Person', 'WebSite']], ['/about/', ['Person']], [postPath, ['BlogPosting']]]) {
    test(`${path} has JSON-LD that parses`, async ({ page }) => {
        needsPost(path);
        await page.goto(path);
        const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        expect(data['@context']).toBe('https://schema.org');
        expect((data['@graph'] || [data]).map((node) => node['@type'])).toEqual(types);
    });
}

test('the desktop’s h1 gives the name and title to screen readers', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${profile.name}, ${profile.shortTitle}`);
});

test('a keyboard user can skip the header', async ({ page }) => {
    await page.goto('/about/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
});

test('the About app menu works from the keyboard', async ({ page }) => {
    await openDesktop(page, '/?app=about-winyan');
    const about = page.locator('#about-winyan');
    const item = (name) => about.getByRole('button', { name });
    const experience = about.getByRole('heading', { name: 'Work Experience' });

    await item('About Me').focus();
    await page.keyboard.press('Tab');
    await expect(item('Experience')).toBeFocused();
    // Tabbing past an item must not flip the screen
    await expect(experience).toHaveCount(0);

    await page.keyboard.press('Enter');
    await expect(experience).toBeVisible();
    await expect(item('Experience')).toHaveAttribute('aria-current', 'page');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(about.getByRole('heading', { name: 'Projects' })).toBeVisible();
});

test('a post opens from the Blog app with the keyboard', async ({ page }) => {
    needsPost();
    await openDesktop(page, '/?app=blog');
    const blog = page.locator('#blog');
    await blog.getByRole('button', { name: post.title }).first().focus(); // newest first
    await page.keyboard.press('Enter');
    await expect(blog.getByRole('heading', { level: 1 })).toHaveText(post.title);
    await expect(blog.getByRole('button', { name: 'Back to Posts' })).toBeFocused();
});

test.describe('phone width', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    for (const path of ['/about/', '/blog/', postPath, '/missing/']) {
        test(`${path} does not scroll sideways`, async ({ page }) => {
            needsPost(path);
            await page.goto(path);
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
        });
    }

    test('the About app menu button opens, chooses and closes', async ({ page }) => {
        await openDesktop(page, '/?app=about-winyan');
        const about = page.locator('#about-winyan');
        const toggle = about.getByRole('button', { name: 'Sections menu' });
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');

        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');

        await expect(about.getByRole('heading', { name: 'Work Experience' })).toBeVisible();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle).toBeFocused();
    });
});
