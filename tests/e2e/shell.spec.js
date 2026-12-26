// The desktop shell: windows, app grid, menus, folders, lock and power screens
const { test, expect, skipBootScreen, openDesktop } = require('./fixtures');
const { getAllPosts } = require('../../lib/blog');
const apps = require('../../apps.config').default;

const [post] = getAllPosts();

const appWindow = (page, id) => page.locator(`#${id}.opened-window`);
const appGrid = (page) => page.getByRole('dialog', { name: 'All applications' });

async function drag(page, x, y, dx, dy) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 8 });
    await page.mouse.up();
}

const dragTitleBar = async (page, id, dx, dy) => {
    const box = await appWindow(page, id).boundingBox();
    await drag(page, box.x + 40, box.y + 12, dx, dy);
};

// Windows animate, so compare positions only once they have settled
const roundedBox = async (locator) => {
    const box = await locator.boundingBox();
    return box && Object.fromEntries(Object.entries(box).map(([key, value]) => [key, Math.round(value)]));
};
const expectBox = (locator, box) => expect.poll(() => roundedBox(locator)).toEqual(box);

// Name of the window (or grid) painted at a point
const onTopAt = (page, x, y) => page.evaluate(
    ([px, py]) => document.elementFromPoint(px, py)?.closest('[role="dialog"]')?.getAttribute('aria-label') ?? null,
    [x, y],
);

const statusMenuItem = (page, name) => page.getByRole('group', { name: 'System menu' }).getByRole('button', { name });

const openFromStatusMenu = async (page, item) => {
    await page.locator('#status-bar').click();
    await statusMenuItem(page, item).click();
};

// Every icon of the app grid can be scrolled to where nothing covers it
async function expectAllReachable(page, count) {
    const grid = appGrid(page);
    const icons = grid.getByRole('button', { name: /^Open / });
    await expect(icons).toHaveCount(count);
    for (const icon of await icons.all()) {
        await icon.scrollIntoViewIfNeeded();
        await expect.poll(() => icon.evaluate((element) => {
            const { left, right, top, bottom } = element.getBoundingClientRect();
            const [x, y] = [(left + right) / 2, (top + bottom) / 2];
            return [[x, top + 4], [x, y], [x, bottom - 4]].every((point) => element.contains(document.elementFromPoint(...point)));
        })).toBe(true);
    }
    await expect(grid.getByRole('textbox')).toBeInViewport({ ratio: 1 });
    await expect(grid.getByRole('button', { name: 'Frequent' })).toBeInViewport({ ratio: 1 });
}

test.describe('returning visitor', () => {
    test.beforeEach(({ page }) => skipBootScreen(page));

    test('windows resize from the right edge, bottom edge and corner, both ways', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const calc = appWindow(page, 'calc');
        const start = await calc.boundingBox();
        // Just outside the window, where the handles are
        const right = (box) => [box.x + box.width + 2, box.y + box.height / 2];
        const bottom = (box) => [box.x + box.width / 2, box.y + box.height + 2];
        const corner = (box) => [box.x + box.width + 3, box.y + box.height + 3];
        const resize = async (handle, dx, dy) => {
            await drag(page, ...handle(await calc.boundingBox()), dx, dy);
            return calc.boundingBox();
        };

        let box = await resize(right, 200, 100);
        expect(box.width).toBeCloseTo(start.width + 200, -1);
        expect(box.height).toBeCloseTo(start.height, 0);

        box = await resize(right, -150, 0);
        expect(box.width).toBeCloseTo(start.width + 50, -1);

        box = await resize(bottom, 100, 120);
        expect(box.height).toBeCloseTo(start.height + 120, -1);
        expect(box.width).toBeCloseTo(start.width + 50, -1);

        box = await resize(bottom, 0, -200);
        expect(box.height).toBeCloseTo(start.height - 80, -1);

        box = await resize(corner, -2000, -2000);
        expect(box.width).toBeCloseTo(240, -1);
        expect(box.height).toBeCloseTo(160, -1);
        expect(box).toMatchObject({ x: start.x, y: start.y });

        box = await resize(corner, 3000, 3000);
        const viewport = page.viewportSize();
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);
    });

    test('clicking inside a background window raises it', async ({ page }) => {
        await openDesktop(page, '/?app=terminal');
        await expect(page.locator('#terminal input[type="text"]')).toBeFocused();
        await dragTitleBar(page, 'terminal', 300, 0);
        await page.locator('#sidebar-calc').click();
        await expect(appWindow(page, 'calc')).toBeVisible();
        const overlap = [370, 200];
        await expect.poll(() => onTopAt(page, ...overlap)).toBe('Calc');

        await page.mouse.click(800, 400);
        await expect.poll(() => onTopAt(page, ...overlap)).toBe('Terminal');

        await page.mouse.click(200, 350);
        await expect.poll(() => onTopAt(page, ...overlap)).toBe('Calc');
    });

    test('clicking a background window’s iframe raises it', async ({ page }) => {
        await openDesktop(page, '/?app=spotify');
        const spotify = appWindow(page, 'spotify');
        await expect(spotify.locator('iframe')).toBeVisible();
        await page.locator('#sidebar-calc').click();
        await expect.poll(() => onTopAt(page, 200, 200)).toBe('Calc');
        const catcher = spotify.getByTestId('focus-catcher');
        await expect(catcher).toBeVisible();

        await page.mouse.click(600, 400);
        await expect.poll(() => onTopAt(page, 200, 200)).toBe('Spotify');
        await expect(catcher).toHaveCount(0);

        // Resizing across the iframe must not lose the pointer to it
        const box = await spotify.boundingBox();
        await drag(page, box.x + box.width + 2, box.y + 300, -300, 0);
        await expect.poll(async () => (await spotify.boundingBox()).width).toBeCloseTo(box.width - 300, -1);
    });

    test('keyboard focus follows the focused window', async ({ page }) => {
        await openDesktop(page, '/?app=terminal');
        const input = page.locator('#terminal input[type="text"]');
        await expect(input).toBeFocused();

        await page.locator('#sidebar-about-winyan').click();
        await expect(appWindow(page, 'about-winyan')).toBeVisible();
        await expect(input).not.toBeFocused();

        await page.keyboard.press('Control+Alt+t');
        await expect(input).toBeFocused();
    });

    test('double-clicking a dock icon opens one window', async ({ page }) => {
        await openDesktop(page);
        await page.locator('#sidebar-calc').dblclick();
        await expect(appWindow(page, 'calc')).toHaveCount(1);
        await page.locator('#close-calc').click();
        await expect(page.locator('.opened-window')).toHaveCount(0);
        await expect(page.locator('#sidebar-calc .bg-ub-orange')).toHaveCount(0);
    });

    test('restoring a maximised window returns it to its size and position', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const calc = appWindow(page, 'calc');
        await dragTitleBar(page, 'calc', 300, 80);
        const before = await calc.boundingBox();
        await drag(page, before.x + before.width + 3, before.y + before.height + 3, 60, 40);
        const custom = await roundedBox(calc);
        expect(custom.width).toBeGreaterThan(before.width + 40);

        await page.getByRole('button', { name: 'Maximize window' }).click();
        await expect.poll(async () => (await calc.boundingBox()).width).toBeGreaterThan(1270);
        await page.getByRole('button', { name: 'Restore window' }).click();
        await expectBox(calc, custom);

        // Double-clicking the title bar does the same
        const title = calc.locator('.bg-ub-window-title');
        await title.dblclick();
        await expect(page.getByRole('button', { name: 'Restore window' })).toBeVisible();
        await expect.poll(async () => (await calc.boundingBox()).width).toBeGreaterThan(1270);
        await title.dblclick({ position: { x: 300, y: 12 } });
        await expectBox(calc, custom);
    });

    test('dragging a maximised window restores it under the pointer', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const calc = appWindow(page, 'calc');
        const size = await roundedBox(calc);
        await page.getByRole('button', { name: 'Maximize window' }).click();
        await expect.poll(async () => (await calc.boundingBox()).width).toBeGreaterThan(1270);

        await drag(page, 640, 46, 100, 200);
        await expect.poll(async () => (await calc.boundingBox()).width).toBeCloseTo(size.width, -1);
        const box = await calc.boundingBox();
        expect(box.x).toBeLessThan(740);
        expect(box.x + box.width).toBeGreaterThan(740);
        expect(box.y).toBeGreaterThan(200);
    });

    test('a minimised window comes back from the dock where it was', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const calc = appWindow(page, 'calc');
        await dragTitleBar(page, 'calc', 200, 50);
        const before = await roundedBox(calc);
        await page.getByRole('button', { name: 'Minimize window' }).click();
        await expect(calc).toBeHidden();
        await page.locator('#sidebar-calc').click();
        await expectBox(calc, before);
        // Enter must not minimise it again
        await expect(page.getByRole('button', { name: 'Minimize window' })).not.toBeFocused();
        await expect(calc.locator(':focus')).toHaveCount(1);
    });

    test('the dock hides for windows over it and comes back', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const dockIcon = page.locator('#sidebar-terminal');
        await dragTitleBar(page, 'calc', -200, 0);
        await expect(dockIcon).not.toBeInViewport();
        await page.getByTestId('dock-trigger').hover();
        await expect(dockIcon).toBeInViewport();
        await dragTitleBar(page, 'calc', 300, 0);
        await expect(dockIcon).toBeInViewport();
    });

    test('Ctrl+Alt+W closes the focused window', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        await expect(appWindow(page, 'calc')).toBeVisible();
        await page.locator('#app-trash').dblclick();
        await expect(appWindow(page, 'trash')).toBeVisible();
        await page.keyboard.press('Control+Alt+w');
        await expect(appWindow(page, 'trash')).toHaveCount(0);
        await expect(appWindow(page, 'calc')).toBeVisible();
    });

    test('the app grid covers windows and searches from the query', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        await expect(appWindow(page, 'calc')).toBeVisible();
        await page.getByRole('button', { name: 'Show Applications' }).click();
        const grid = appGrid(page);
        const results = grid.getByRole('button', { name: /^Open / });
        await expect(grid).toBeVisible();
        await expect.poll(() => onTopAt(page, 200, 300)).toBe('All applications');

        const search = grid.getByRole('textbox');
        await expect(search).toBeFocused();
        await search.pressSequentially('term');
        await expect(results).toHaveCount(1);
        for (let i = 0; i < 3; i++) await search.press('Backspace');
        await expect(grid.getByRole('button', { name: 'Open Trash' })).toBeVisible();
        await expect(grid.getByRole('button', { name: 'Open Terminal' })).toBeVisible();

        await search.fill('zzz');
        await expect(grid.getByText('No applications found')).toBeVisible();

        await grid.getByRole('button', { name: 'Frequent' }).click();
        await search.fill('');
        await expect(results).toHaveCount(1);
        await search.fill('term');
        await expect(results).toHaveCount(0);

        await grid.getByRole('button', { name: 'All' }).click();
        await search.press('Enter');
        await expect(appWindow(page, 'terminal')).toBeVisible();
        await expect(grid).toHaveCount(0);
    });

    test('Activities, Escape and Alt+F1 toggle the app grid', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        await page.getByRole('button', { name: 'Maximize window' }).click();
        const activities = page.getByRole('button', { name: 'Activities' });

        await activities.click();
        await expect(appGrid(page)).toBeVisible();
        // The dock is reachable from the grid even over a maximised window
        await expect(page.locator('#sidebar-terminal')).toBeInViewport();
        await activities.click();
        await expect(appGrid(page)).toHaveCount(0);

        await page.keyboard.press('Alt+F1');
        await expect(appGrid(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(appGrid(page)).toHaveCount(0);
    });

    test('the status menu toggles and Settings opens', async ({ page }) => {
        await openDesktop(page);
        const button = page.getByRole('button', { name: 'System status menu' });
        const lock = page.getByRole('button', { name: 'Lock Screen' });

        await button.click();
        await expect(lock).toBeVisible();
        await button.click();
        await expect(lock).toBeHidden();
        await button.click();
        await expect(lock).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(lock).toBeHidden();
        await expect(button).toBeFocused();
        await button.press('Enter');
        await expect(lock).toBeVisible();

        await statusMenuItem(page, 'Settings').click();
        await expect(appWindow(page, 'settings')).toBeVisible();
        await expect(lock).toBeHidden();
    });

    test('desktop folders survive a reload, and names are checked', async ({ page }) => {
        await openDesktop(page);
        const dialog = page.getByRole('dialog', { name: 'New folder' });
        const input = page.getByLabel('New folder name');
        const newFolder = async () => {
            await page.mouse.click(600, 400, { button: 'right' });
            await page.getByRole('menuitem', { name: 'New Folder' }).click();
            await expect(input).toBeFocused();
        };

        await newFolder();
        await input.press('Enter');
        await expect(dialog.getByRole('alert')).toBeVisible();
        await input.fill('My Docs');
        await input.press('Enter');
        await expect(dialog).toHaveCount(0);
        await expect(page.locator('#app-new-folder-my-docs')).toBeVisible();

        await newFolder();
        await input.fill('My Docs');
        await dialog.getByRole('button', { name: 'Create' }).click();
        await expect(page.getByRole('button', { name: 'Open My Docs (2)' })).toBeVisible();

        await newFolder();
        await input.fill('never');
        await input.press('Escape');
        await expect(dialog).toHaveCount(0);

        await page.reload();
        await expect(page.locator('[id^="app-new-folder-"]')).toHaveCount(2);
        await expect(page.locator('#app-new-folder-my-docs')).toBeVisible();
        await expect(page.locator('[id^="app-new-folder-new-folder-"]')).toHaveCount(0);
    });

    test('folders stored by the previous version load', async ({ page }) => {
        await page.addInitScript(() => {
            if (window === window.top) localStorage.setItem('new_folders', '[{"id":"new-folder-old","name":"old"},{"id":"bare","name":"bare"}]');
        });
        await openDesktop(page);
        await expect(page.locator('#app-new-folder-old')).toBeVisible();
        await expect(page.locator('#app-new-folder-bare')).toBeVisible();
        await expect(page.locator('[id^="app-new-folder-new-folder-"]')).toHaveCount(0);
    });

    test('the browser menu is kept for text fields, links and selected text', async ({ page }) => {
        await openDesktop(page, '/?app=about-winyan');
        await expect(page.locator('#about-winyan h1')).toBeVisible();
        await page.evaluate(() => window.addEventListener('contextmenu', (event) => {
            window.keptNativeMenu = !event.defaultPrevented;
        }));
        const keptNative = () => page.evaluate(() => window.keptNativeMenu);
        const customMenu = page.getByRole('menu');

        await page.mouse.click(1000, 400, { button: 'right' });
        expect(await keptNative()).toBe(false);
        await expect(page.locator('#desktop-menu')).toBeVisible();

        const heading = page.locator('#about-winyan h1');
        await heading.click({ button: 'right' });
        expect(await keptNative()).toBe(false);
        await expect(page.locator('#default-menu')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(customMenu).toHaveCount(0);

        await page.locator('#about-winyan a[href]').first().click({ button: 'right' });
        expect(await keptNative()).toBe(true);

        await page.locator('#sidebar-terminal').click();
        await page.locator('#terminal input[type="text"]').click({ button: 'right' });
        expect(await keptNative()).toBe(true);
        await expect(customMenu).toHaveCount(0);
    });

    test('the browser menu is kept on selected text', async ({ page }) => {
        test.skip(!post, 'there are no blog posts');
        await openDesktop(page, `/?post=${post.slug}`);
        await appWindow(page, 'blog').getByRole('heading', { level: 1, name: post.title }).selectText();
        await page.evaluate(() => window.addEventListener('contextmenu', (event) => {
            window.keptNativeMenu = !event.defaultPrevented;
        }));
        const firstLine = await page.evaluate(() => getSelection().getRangeAt(0).getClientRects()[0].toJSON());
        await page.mouse.click(firstLine.x + 5, firstLine.y + firstLine.height / 2, { button: 'right' });
        expect(await page.evaluate(() => window.keptNativeMenu)).toBe(true);
        await expect(page.getByRole('menu')).toHaveCount(0);
    });

    test('context menus stay on screen and work from the keyboard', async ({ page }) => {
        await openDesktop(page);
        const viewport = page.viewportSize();
        for (const [x, y] of [[900, 715], [1275, 10], [100, 500]]) {
            await page.mouse.click(x, y, { button: 'right' });
            const menu = page.getByRole('menu');
            await expect(menu).toBeVisible();
            const box = await menu.boundingBox();
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.y).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
            expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
            await page.keyboard.press('Escape');
            await expect(menu).toHaveCount(0);
        }

        await page.mouse.click(600, 300, { button: 'right' });
        await page.keyboard.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'New Folder' })).toBeFocused();
        await page.keyboard.press('ArrowDown');
        // Disabled items are skipped
        await expect(page.getByRole('menuitem', { name: 'Open in Terminal' })).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(appWindow(page, 'terminal')).toBeVisible();
        await expect(page.getByRole('menu')).toHaveCount(0);
    });

    test('the lock screen keeps keys and shortcuts to itself', async ({ page }) => {
        await openDesktop(page, '/?app=terminal');
        const input = page.locator('#terminal input[type="text"]');
        const lockScreen = page.locator('#ubuntu-lock-screen');
        await expect(input).toBeFocused();

        await openFromStatusMenu(page, 'Lock Screen');
        await expect(lockScreen).toBeVisible();
        await expect(input).not.toBeFocused();
        await page.keyboard.press('Control+Alt+w');
        await page.keyboard.press('Alt+F1');
        await page.keyboard.press('Shift');
        await expect(lockScreen).toBeVisible();

        await page.keyboard.press('x');
        await expect(lockScreen).toBeHidden();
        await expect(input).toHaveValue('');
        await expect(appWindow(page, 'terminal')).toBeVisible();
        await expect(appGrid(page)).toHaveCount(0);

        // A locked screen is remembered, and a click unlocks it
        await openFromStatusMenu(page, 'Lock Screen');
        await expect(lockScreen).toBeVisible();
        await page.reload();
        await expect(lockScreen).toBeVisible();
        await page.mouse.click(400, 300);
        await expect(lockScreen).toBeHidden();
    });

    test('the external link badge is visible on its white circle', async ({ page }) => {
        await openDesktop(page);
        for (const id of ['github', 'linkedin']) {
            await expect(page.locator(`#app-${id} img[alt="External Link"]`)).toHaveCSS('filter', /brightness\(0\)/);
        }
    });

    test('window controls work from the keyboard', async ({ page }) => {
        await openDesktop(page, '/?app=trash');
        const trash = page.getByRole('dialog', { name: 'Trash' });
        const minimise = trash.getByRole('button', { name: 'Minimize window' });
        await expect(trash).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(minimise).toBeFocused();
        await expect(minimise).toHaveCSS('outline-style', 'solid');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(trash.getByRole('button', { name: 'Close window' })).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(trash).toHaveCount(0);
    });

    test('icons need a double-click with a mouse', async ({ page }) => {
        await openDesktop(page);
        await page.locator('#app-trash').click();
        await expect(page.locator('#app-trash')).toBeFocused();
        await expect(page.locator('.opened-window')).toHaveCount(0);
        await page.locator('#app-trash').dblclick();
        await expect(appWindow(page, 'trash')).toBeVisible();
    });

    test('windows stay on screen when the browser window shrinks', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const calc = appWindow(page, 'calc');
        await expect(calc).toBeVisible();
        await dragTitleBar(page, 'calc', 800, 300);
        const dragged = { x: 860, y: 342, width: 320, height: 360 };
        await expectBox(calc, dragged);

        // Still in the same corner, at its new size (a share of the viewport)
        await page.setViewportSize({ width: 700, height: 500 });
        await expectBox(calc, { x: 525, y: 250, width: 175, height: 250 });
    });

    test('a window at the bottom keeps its bottom resize handle', async ({ page }) => {
        await openDesktop(page, '/?app=calc');
        const calc = appWindow(page, 'calc');
        await expect(calc).toBeVisible();
        await dragTitleBar(page, 'calc', 0, 600);
        await expectBox(calc, { x: 60, y: 360, width: 320, height: 360 });

        await drag(page, 220, 719, 0, -100);
        await expectBox(calc, { x: 60, y: 360, width: 320, height: 260 });
    });

    test('the desktop never scrolls, even to show something near its edge', async ({ page }) => {
        await openDesktop(page, '/?app=about-winyan');
        const about = appWindow(page, 'about-winyan');
        await expect(about.getByRole('button', { name: 'Experience' })).toBeVisible();
        await dragTitleBar(page, 'about-winyan', 1160, 640); // to the bottom-right corner

        // Scrolls every element into view and returns the containers that moved for it. Apps' own
        // content and the app grid's icon area may scroll; the sr-only links are invisible anyway.
        const scrollEverythingIntoView = () => page.evaluate(() => {
            const moved = new Set();
            const check = (element) => {
                for (let box = element.parentElement; box; box = box.parentElement) {
                    if (box.closest('[data-testid="window-content"], [data-testid="app-grid-scroller"], .sr-only')) continue;
                    if (box.scrollTop || box.scrollLeft) moved.add(`${box.tagName}#${box.id} ${box.getAttribute('class')}`);
                }
            };
            for (const element of document.querySelectorAll('#__next *')) {
                element.scrollIntoView();
                check(element);
                element.scrollIntoView({ block: 'end', inline: 'end' });
                check(element);
            }
            return [...moved];
        });
        const expectStill = async () => {
            expect(await page.evaluate(() => [...document.querySelectorAll('*')]
                .filter((box) => !box.closest('[data-testid="window-content"], [data-testid="app-grid-scroller"], .sr-only') && (box.scrollTop || box.scrollLeft))
                .map((box) => `${box.tagName}#${box.id} ${box.getAttribute('class')}`))).toEqual([]);
            expect((await page.locator('.main-navbar-vp').boundingBox()).y).toBe(0);
        };

        expect(await scrollEverythingIntoView()).toEqual([]);
        await expectStill();
        for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
        await expectStill();

        await page.getByRole('button', { name: 'Activities' }).click();
        await expect(appGrid(page)).toBeVisible();
        expect(await scrollEverythingIntoView()).toEqual([]);
        await expectStill();
    });

    test('the app grid repeats no DOM ids of the desktop icons', async ({ page }) => {
        await openDesktop(page);
        await page.getByRole('button', { name: 'Show Applications' }).click();
        await expect(appGrid(page).getByRole('button', { name: 'Open Trash' })).toBeVisible();
        await expect(page.locator('#app-trash')).toHaveCount(1);
        const repeated = await page.evaluate(() => {
            const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
            return ids.filter((id, index) => ids.indexOf(id) !== index);
        });
        expect(repeated).toEqual([]);
    });

    test('an app that loads late does not take focus from another window', async ({ page }) => {
        await openDesktop(page, '/?app=trash');
        const trash = page.getByRole('dialog', { name: 'Trash' });
        await expect(trash.getByRole('button', { name: 'Empty' })).toBeVisible();
        let release;
        const gate = new Promise((resolve) => { release = resolve; });
        await page.route('**/_next/static/**/*.js', async (route) => {
            await gate;
            await route.continue();
        });

        await page.locator('#sidebar-terminal').click();
        await expect(appWindow(page, 'terminal').getByRole('status', { name: 'Loading' })).toBeVisible();
        await page.locator('#sidebar-trash').click();
        await expect(trash).toBeFocused();
        release();
        const input = page.getByRole('textbox', { name: 'Terminal input' });
        await expect(input).toBeAttached();
        await expect(trash).toBeFocused();

        await page.locator('#sidebar-terminal').click();
        await expect(input).toBeFocused();
    });

    // Next gives up hydrating when this file takes over 3.8 s, unless pages/_document.js has
    // already answered for it
    test('a deep link opens even if the middleware manifest never arrives', async ({ page }) => {
        await page.route('**/_clientMiddlewareManifest.js', () => {});
        await page.goto('/?app=terminal', { waitUntil: 'commit' });
        await expect(appWindow(page, 'terminal')).toBeVisible();
        await expect(page.getByAltText('Ubuntu Logo')).toBeHidden();
        await expect(page).toHaveURL('/');
    });

    // Anything that transitions `visibility` is still hidden when its window hands focus back
    for (const [name, id, find] of [
        ['a Calc key', 'calc', (win) => win.getByRole('button', { name: '7', exact: true })],
        ['an About section button', 'about-winyan', (win) => win.getByRole('button', { name: 'Skills' })],
        ['an About link', 'about-winyan', (win) => win.locator('a.btn-primary')],
        ['a TARS suggestion', 'tars', (win) => win.locator('button.skill-badge').first()],
    ]) {
        test(`restoring a window puts focus back on ${name}`, async ({ page }) => {
            await openDesktop(page, `/?app=${id}`);
            const win = appWindow(page, id);
            const target = find(win);
            await target.focus();
            await win.getByRole('button', { name: 'Minimize window' }).click();
            await expect(target).toBeHidden();
            await page.locator(`#sidebar-${id}`).click();
            await expect(target).toBeFocused();
        });
    }

    test('/?post= opens that post in the Blog app', async ({ page }) => {
        test.skip(!post, 'there are no blog posts');
        await page.goto(`/?post=${post.slug}`);
        await expect(appWindow(page, 'blog').getByRole('heading', { level: 1 })).toHaveText(post.title);
        await expect(appWindow(page, 'blog').getByRole('button', { name: 'Back to Posts' })).toBeVisible();
        await expect(page).toHaveURL('/');
    });
});

test('the fading boot screen lets clicks through, also after power off and on', async ({ page }) => {
    // Resolves in the first frame after the boot screen starts to fade
    const whileFading = () => page.waitForFunction(() => {
        const boot = document.getElementById('boot-screen');
        if (!boot?.classList.contains('invisible')) return false;
        const icon = document.getElementById('app-trash').getBoundingClientRect();
        const hit = document.elementFromPoint(icon.x + icon.width / 2, icon.y + icon.height / 2);
        return { fading: getComputedStyle(boot).visibility === 'visible', blocked: boot.contains(hit) };
    }).then((handle) => handle.jsonValue());
    const powerButton = page.getByRole('button', { name: 'Power Button' });

    await page.goto('/');
    expect(await whileFading()).toEqual({ fading: true, blocked: false });

    await openFromStatusMenu(page, 'Power Off');
    await expect(powerButton).toBeVisible();
    await page.keyboard.press('Control+Alt+t');
    await page.reload();
    await expect(powerButton).toBeVisible();
    await expect(page.locator('.opened-window')).toHaveCount(0);

    await powerButton.click();
    await expect(page.locator('#boot-screen')).not.toHaveClass(/invisible/);
    expect(await whileFading()).toEqual({ fading: true, blocked: false });
    await page.locator('#app-trash').dblclick();
    await expect(appWindow(page, 'trash')).toBeVisible();
});

test.describe('app grid on a short screen', () => {
    test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    test.beforeEach(({ page }) => skipBootScreen(page));

    test('swipes to every app and opens one with a tap', async ({ page }) => {
        await openDesktop(page);
        await page.getByRole('button', { name: 'Activities' }).tap();
        const blog = appGrid(page).getByRole('button', { name: 'Open Blog' });
        await expect(blog).not.toBeInViewport({ ratio: 1 });

        // A real finger swipe: unlike scrollIntoView, it can't move a box the visitor can't
        const cdp = await page.context().newCDPSession(page);
        const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 500, y }] });
        await touch('touchStart', 320);
        for (let y = 300; y >= 100; y -= 20) await touch('touchMove', y);
        await touch('touchEnd');
        await expect(blog).toBeInViewport({ ratio: 1 });

        await expectAllReachable(page, apps.length);
        await blog.tap();
        await expect(appWindow(page, 'blog')).toBeVisible();
        await expect(appGrid(page)).toHaveCount(0);
    });
});

test.describe('app grid with many folders', () => {
    test.use({ viewport: { width: 1440, height: 900 } });
    test.beforeEach(({ page }) => skipBootScreen(page));

    test('scrolls to every app and folder', async ({ page }) => {
        await page.addInitScript(() => {
            const folders = Array.from({ length: 30 }, (_, i) => ({ id: `new-folder-${i}`, name: `folder ${i}` }));
            if (window === window.top) localStorage.setItem('new_folders', JSON.stringify(folders));
        });
        await openDesktop(page);
        await page.getByRole('button', { name: 'Show Applications' }).click();
        const last = appGrid(page).getByRole('button', { name: 'Open folder 29' });
        await expect(last).not.toBeInViewport();

        await page.mouse.move(700, 450);
        await page.mouse.wheel(0, 3000);
        await expect(last).toBeInViewport({ ratio: 1 });
        await expectAllReachable(page, apps.length + 30);
    });
});

test.describe('phone viewport', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    test.beforeEach(({ page }) => skipBootScreen(page));

    test('a single tap opens desktop and app grid icons', async ({ page }) => {
        await openDesktop(page);
        const close = (id) => appWindow(page, id).getByRole('button', { name: 'Close window' }).tap();
        await close('about-winyan');
        await expect(page.locator('.opened-window')).toHaveCount(0);

        await page.locator('#app-trash').tap();
        await expect(appWindow(page, 'trash')).toBeVisible();
        await close('trash');
        await expect(page.locator('.opened-window')).toHaveCount(0);

        await page.getByRole('button', { name: 'Activities' }).tap();
        await appGrid(page).getByRole('button', { name: 'Open Calc' }).tap();
        await expect(appWindow(page, 'calc')).toBeVisible();
        await expect(appGrid(page)).toHaveCount(0);
    });

    test('the desktop is exactly the size of the screen', async ({ page }) => {
        await openDesktop(page);
        expect(await page.evaluate(() => [
            [window.innerWidth, window.innerHeight],
            [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
        ])).toEqual([[390, 844], [390, 844]]);
    });

    test('the plain pages still scroll', async ({ page }) => {
        await page.goto('/about/');
        await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
        expect(await page.evaluate(() => window.scrollY)).toBe(300);
    });

    test('windows open full-screen', async ({ page }) => {
        await openDesktop(page);
        const about = appWindow(page, 'about-winyan');
        await expect(about).toBeVisible();
        expect((await about.boundingBox()).width).toBeGreaterThanOrEqual(390);
        await expect(page.locator('#sidebar-terminal')).not.toBeInViewport();

        await page.getByRole('button', { name: 'Activities' }).tap();
        const grid = appGrid(page);
        await grid.getByRole('textbox').fill('calc');
        await grid.getByRole('textbox').press('Enter');
        await expect.poll(async () => (await appWindow(page, 'calc').boundingBox()).width).toBeGreaterThanOrEqual(390);
    });
});
