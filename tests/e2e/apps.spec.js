const { test, expect, skipBootScreen, openDesktop } = require('./fixtures');
const { projects } = require('../../data/resume');
const { SUGGESTIONS } = require('../../lib/tars');
const { DEFAULT_WALLPAPER, WALLPAPERS } = require('../../lib/wallpapers');

const appWindow = (page, id) => page.locator(`#${id}.opened-window`);

test.beforeEach(({ page }) => skipBootScreen(page));

test.describe('terminal', () => {
    const openTerminal = async (page) => {
        await openDesktop(page, '/?app=terminal');
        const input = page.getByRole('textbox', { name: 'Terminal input' });
        await expect(input).toBeFocused();
        const run = async (command) => {
            await input.pressSequentially(command);
            await input.press('Enter');
        };
        return { input, run, log: page.getByRole('log', { name: 'Terminal output' }), cursor: page.locator('#terminal [data-cursor]') };
    };

    test('edits the line like a shell', async ({ page }) => {
        const { input, run, log, cursor } = await openTerminal(page);
        await run('echo one');
        await run('echo two');
        await input.pressSequentially('half');
        await input.press('ArrowUp');
        await input.press('ArrowUp');
        await input.press('ArrowDown');
        await expect(input).toHaveValue('echo two');
        await input.press('ArrowDown');
        await expect(input).toHaveValue('half');

        await input.press('ArrowLeft');
        await expect(cursor).toHaveText('f');

        await input.press('Control+c');
        await expect(input).toHaveValue('');
        await expect(log).toContainText('half^C');

        await input.press('Control+l');
        await expect(log).toBeEmpty();

        await input.pressSequentially('cd proj');
        await input.press('Tab');
        await expect(input).toHaveValue('cd projects/');
        await input.press('Control+c');
        await input.pressSequentially('cd p');
        await input.press('Tab');
        await expect(log).toContainText('personal-documents/');
        await expect(input).toHaveValue('cd p');
        await expect(input).toBeFocused();
    });

    test('scrolls to new output and leaves it selectable', async ({ page }) => {
        const { input, run, log } = await openTerminal(page);
        await run('terraform plan');
        await run('echo selectable-output');
        await expect(input).toBeInViewport();

        const box = await log.getByText('selectable-output', { exact: true }).last().boundingBox();
        await page.mouse.move(box.x + 1, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + 120, box.y + box.height / 2, { steps: 8 });
        await page.mouse.up();
        expect(await page.evaluate(() => window.getSelection().toString())).toContain('select');
        await expect(input).not.toBeFocused();

        await log.getByText('selectable-output', { exact: true }).last().click();
        await expect(input).toBeFocused();
    });

    test('creates desktop folders, opens apps and exits', async ({ page }) => {
        const { run } = await openTerminal(page);
        await run('mkdir alpha beta');
        await expect(page.locator('#app-new-folder-alpha')).toBeVisible();
        await expect(page.locator('#app-new-folder-beta')).toBeVisible();

        await run('calc');
        await expect(appWindow(page, 'calc')).toBeVisible();

        await page.getByRole('textbox', { name: 'Terminal input' }).focus();
        await run('exit');
        await expect(appWindow(page, 'terminal')).toHaveCount(0);
    });
});

test('calc takes the keyboard after a button click', async ({ page }) => {
    await openDesktop(page, '/?app=calc');
    const calc = appWindow(page, 'calc');
    await calc.getByRole('button', { name: '7' }).click();
    await page.keyboard.type('+3=');
    await expect(calc.getByRole('status')).toHaveText('10');
});

test('chrome searches for plain words without showing its framing parameter', async ({ page }) => {
    await openDesktop(page, '/?app=chrome');
    const bar = page.getByRole('textbox', { name: 'Address and search bar' });
    await bar.fill('what is terraform');
    await bar.press('Enter');
    await expect(page.locator('#chrome-screen')).toHaveAttribute('src', 'https://www.google.com/search?igu=1&q=what+is+terraform');
    await expect(bar).toHaveValue('https://www.google.com/search?q=what+is+terraform');
    await expect(page.getByRole('link', { name: 'Open in new tab' })).toHaveAttribute('href', 'https://www.google.com/search?q=what+is+terraform');
});

test('trash can be emptied and restored', async ({ page }) => {
    await openDesktop(page, '/?app=trash');
    const trash = appWindow(page, 'trash');
    await trash.getByRole('button', { name: 'Empty' }).click();
    await expect(trash).toContainText('Trash is Empty');
    await trash.getByRole('button', { name: 'Restore' }).click();
    await expect(trash).toContainText('node_modules');
});

test('tabbing through wallpapers does not change them', async ({ page }) => {
    const ids = Object.keys(WALLPAPERS);
    const nameOf = (id) => `Wallpaper: ${WALLPAPERS[id].label}`;
    // The last one that isn't selected already, so Enter has something to change
    const target = ids.findLast((id) => id !== DEFAULT_WALLPAPER);

    await openDesktop(page, '/?app=settings');
    const settings = appWindow(page, 'settings');
    const selected = settings.locator('button[aria-pressed="true"]');
    const wallpaper = (id) => settings.getByRole('button', { name: nameOf(id), exact: true });
    await expect(selected).toHaveAccessibleName(nameOf(DEFAULT_WALLPAPER));

    await wallpaper(ids[0]).focus();
    for (let i = 0; i < ids.indexOf(target); i += 1) await page.keyboard.press('Tab');
    await expect(wallpaper(target)).toBeFocused();
    await expect(selected).toHaveAccessibleName(nameOf(DEFAULT_WALLPAPER));

    await page.keyboard.press('Enter');
    await expect(selected).toHaveAccessibleName(nameOf(target));
    expect(await page.evaluate(() => localStorage.getItem('bg-image'))).toBe(target);
});

// Every app that has a window, on a screen big enough that a short app doesn't fill it by itself
test.describe('app windows', () => {
    test.use({ viewport: { width: 1920, height: 1080 } });

    for (const id of ['about-winyan', 'blog', 'calc', 'chrome', 'files', 'settings', 'spotify', 'tars', 'terminal', 'trash', 'vscode']) {
        test(`${id} fills its window`, async ({ page }) => {
            await openDesktop(page, `/?app=${id}`);
            const content = appWindow(page, id).getByTestId('window-content');
            await expect(content).toBeVisible();
            await expect(content.getByRole('status', { name: 'Loading' })).toHaveCount(0);
            // How far the app stops short of (or sticks out below) the window's content area
            await expect.poll(() => content.evaluate((area) => Math.round(
                area.getBoundingClientRect().bottom - area.firstElementChild.getBoundingClientRect().bottom,
            ))).toBe(0);
            // So only the app scrolls: never a second scrollbar around it
            expect(await content.evaluate((area) => area.scrollHeight - area.clientHeight)).toBe(0);
        });
    }
});

test('Settings previews the current wallpaper in the top third of its window', async ({ page }) => {
    await openDesktop(page, '/?app=settings');
    const content = appWindow(page, 'settings').getByTestId('window-content');
    const preview = content.getByTestId('wallpaper-preview');
    await expect(preview).toBeAttached();
    await expect.poll(async () => {
        const [area, box] = [await content.boundingBox(), await preview.boundingBox()];
        return box ? Math.abs(Math.round(box.height - area.height / 3)) : null;
    }).toBe(0);
    expect((await preview.boundingBox()).height).toBeGreaterThan(150);
});

test('TARS answers a suggestion with links', async ({ page }) => {
    await openDesktop(page, '/?app=tars');
    const tars = appWindow(page, 'tars');
    await tars.getByRole('button', { name: SUGGESTIONS.at(-1) }).click(); // the contact question
    await expect(tars.getByRole('log').locator('a[href^="mailto:"]')).toBeVisible();
});

test.describe('touch screen', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('a single tap opens a folder in Files', async ({ page }) => {
        await openDesktop(page, '/?app=files');
        const files = appWindow(page, 'files');
        await files.locator('[data-name="projects"]').tap();
        await expect(files.locator(`[data-name="${projects[0].repo}"]`)).toBeVisible();
    });
});
