const { test, expect, skipBootScreen, openDesktop } = require('./fixtures');
const { getAllPosts } = require('../../lib/blog');
const { experiences, profile } = require('../../data/resume');

const appWindow = (page, id) => page.locator(`#${id}.opened-window`);

test.beforeEach(({ page }) => skipBootScreen(page));

test('desktop loads with its icons and self-hosted font', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#app-about-winyan')).toBeVisible();
    await expect(page.locator('#sidebar-terminal')).toBeVisible();
    await expect(page.locator('.opened-window')).toHaveCount(0);
    const fonts = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family);
    });
    expect(fonts.join()).toContain('Ubuntu');
});

for (const id of ['about-winyan', 'terminal', 'files', 'calc', 'settings']) {
    test(`/?app=${id} opens its window`, async ({ page }) => {
        await page.goto(`/?app=${id}`);
        await expect(appWindow(page, id)).toBeVisible();
        await expect(page).toHaveURL('/');
    });
}

test('a window can be dragged by its title bar and closed', async ({ page }) => {
    await openDesktop(page, '/?app=calc');
    const calc = appWindow(page, 'calc');
    await expect(calc).toBeVisible();

    const before = await calc.boundingBox();
    await page.mouse.move(before.x + 40, before.y + 12);
    await page.mouse.down();
    await page.mouse.move(before.x + 240, before.y + 112, { steps: 10 });
    await page.mouse.up();
    const after = await calc.boundingBox();
    expect(after.x - before.x).toBeCloseTo(200, -1);
    expect(after.y - before.y).toBeCloseTo(100, -1);

    await page.locator('#close-calc').click();
    await expect(calc).toHaveCount(0);
});

test('the status menu closes on an outside click', async ({ page }) => {
    await openDesktop(page);
    const lockScreenItem = page.getByText('Lock Screen', { exact: true });
    await expect(lockScreenItem).toBeHidden();

    await page.locator('#status-bar').click();
    await expect(lockScreenItem).toBeVisible();
    await page.mouse.click(400, 400);
    await expect(lockScreenItem).toBeHidden();
});

test('the terminal runs help', async ({ page }) => {
    await openDesktop(page, '/?app=terminal');
    const input = page.locator('#terminal input[type="text"]').first();
    await expect(input).toBeFocused();
    await input.pressSequentially('help');
    await input.press('Enter');
    await expect(appWindow(page, 'terminal')).toContainText('Commands:');
});

test('/about/ renders', async ({ page }) => {
    await page.goto('/about/');
    await expect(page).toHaveTitle(`${profile.name} - ${profile.shortTitle}`);
    await expect(page.locator('#experience')).toContainText(experiences.find((job) => job.current).company);
    await expect(page.locator('#contact')).toBeVisible();
});

test('/blog/ lists posts and a post opens', async ({ page }) => {
    test.skip(getAllPosts().length === 0, 'there are no blog posts');
    await page.goto('/blog/');
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    await page.locator('main a[href^="/blog/"]').first().click();
    await expect(page).toHaveURL(/\/blog\/[\w-]+\/$/);
    await expect(page.locator('article')).toBeVisible();
});

test.describe('phone viewport', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('opens About automatically', async ({ page }) => {
        await page.goto('/');
        await expect(appWindow(page, 'about-winyan')).toBeVisible();
    });
});
