const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}) => {
    await page.goto('index.html');
    await page.waitForFunction(() => {
        for (const canvas of document.querySelectorAll('canvas')) {
            const parent = canvas.parentElement;
            let fiber = parent[Object.keys(parent).find(key => key.startsWith('__reactFiber$'))];
            while (fiber) {
                const vm = fiber.memoizedProps?.vm;
                if (vm?.renderer?.canvas === canvas && vm.runtime.targets.length > 1) {
                    window.vm = vm;
                    return true;
                }
                fiber = fiber.return;
            }
        }
        return false;
    });
});

test('sprite deletion near the left edge keeps both choices visible', async ({page}) => {
    await page.evaluate(async () => {
        const vm = window.vm;
        for (let i = 0; i < 3; i++) await vm.duplicateSprite(vm.editingTarget.id);
    });
    await page.locator('button[aria-label="Delete"]').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeInViewport({ratio: 1});
    await expect(dialog.getByRole('button')).toHaveCount(2);
    await dialog.getByRole('button').last()
        .click();
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => window.vm.runtime.targets.length)).toBe(5);
    await page.locator('button[aria-label="Delete"]').click();
    await page.setViewportSize({width: 900, height: 420});
    await expect(dialog).toBeInViewport({ratio: 1});
    await dialog.getByRole('button').first()
        .click();
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => window.vm.runtime.targets.length)).toBe(4);
});

test('dragging an overlapping sprite moves the front layer despite list order', async ({page}) => {
    const point = await page.evaluate(async () => {
        const vm = window.vm;
        const cat = vm.editingTarget;
        await vm.duplicateSprite(cat.id);
        const back = vm.editingTarget;
        back.setXY(0, 0);
        back.setSize(300);
        cat.setXY(0, 0);
        cat.goToFront();
        const renderer = vm.renderer;
        renderer.draw();
        const rect = renderer.canvas.getBoundingClientRect();
        for (let y = 140; y < 220; y += 4) {
            for (let x = 200; x < 280; x += 4) {
                const cx = x * rect.width / 480;
                const cy = y * rect.height / 360;
                if (renderer.pick(cx, cy) === cat.drawableID &&
                    renderer.pick(cx, cy, 1, 1, [back.drawableID]) === back.drawableID) {
                    return {x: rect.left + cx, y: rect.top + cy};
                }
            }
        }
        throw new Error('No opaque overlap on stage');
    });
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await page.mouse.move(point.x + 80, point.y, {steps: 8});
    await page.mouse.up();
    await expect.poll(() => page.evaluate(() => window.vm.runtime.targets[1].x)).toBeGreaterThan(40);
    expect(await page.evaluate(() => window.vm.runtime.targets[2].x)).toBe(0);
});
