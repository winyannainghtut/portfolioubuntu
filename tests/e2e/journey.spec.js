// One visit through the parts that meet: dock, terminal, desktop folders, a second app and focus
const { test, expect, skipBootScreen, openDesktop } = require('./fixtures');

test('terminal, desktop and calculator work together', async ({ page }) => {
    const appWindow = (id) => page.locator(`#${id}.opened-window`);
    await skipBootScreen(page);
    await openDesktop(page);

    await page.locator('#sidebar-terminal').click();
    const input = page.getByRole('textbox', { name: 'Terminal input' });
    await expect(input).toBeFocused();
    const run = async (command) => {
        await input.pressSequentially(command);
        await input.press('Enter');
    };

    await run('mkdir demo');
    await expect(page.locator('#app-new-folder-demo')).toBeVisible();

    await run('calc');
    const calc = appWindow('calc');
    await expect(calc.locator('[data-autofocus]')).toBeFocused();
    await page.keyboard.type('7*6=');
    await expect(calc.getByRole('status')).toHaveText('42');

    // A part of the terminal the calculator doesn't cover
    const box = await appWindow('terminal').boundingBox();
    await page.mouse.click(box.x + box.width - 40, box.y + box.height - 40);
    await expect(input).toBeFocused();

    await run('exit');
    await expect(appWindow('terminal')).toHaveCount(0);
    await expect(calc.getByRole('status')).toHaveText('42');
    await expect(page.locator('#app-new-folder-demo')).toBeVisible();
});
