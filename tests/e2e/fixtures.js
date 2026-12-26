const { test: base, expect } = require('@playwright/test');

// Every test fails on uncaught page errors and console errors. Third-party requests are
// blocked so results don't depend on the network (embeds, badge images).
const test = base.extend({
    // Playwright calls this callback `use`; renamed so it isn't linted as a React hook
    page: async ({ page }, provide) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
            if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
                errors.push(message.text());
            }
        });
        await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
        await provide(page);
        expect(errors).toEqual([]);
    },
});

// Returning visitors (this key is set) skip the 2 s boot screen. Init scripts also run in
// iframes, where blocked embeds have no storage.
const skipBootScreen = (page) => page.addInitScript(() => {
    if (window === window.top) localStorage.setItem('booting_screen', 'false');
});

// Even when skipped, the boot screen covers the desktop while it fades out, swallowing clicks
const openDesktop = async (page, path = '/') => {
    await page.goto(path);
    await expect(page.getByAltText('Ubuntu Logo')).toBeHidden();
};

module.exports = { test, expect, skipBootScreen, openDesktop };
