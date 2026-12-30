const {test, expect} = require('@playwright/test');

test('custom RTL, colour fields and procedure dialog survive Blocks upgrades', async ({page}) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('index.html');
    await page.waitForFunction(() => {
        for (const element of document.querySelectorAll('div,button')) {
            let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
            while (fiber) {
                if (fiber.stateNode?.workspace && fiber.stateNode?.ScratchBlocks) window.blockContainer = fiber.stateNode;
                if (fiber.memoizedProps?.vm) window.vm = fiber.memoizedProps.vm;
                if (fiber.memoizedProps?.store?.getState) window.store = fiber.memoizedProps.store;
                fiber = fiber.return;
            }
        }
        return window.blockContainer && window.store && window.vm?.runtime.targets.length > 1;
    });
    for (const locale of ['fa', 'ar', 'en']) {
        await page.evaluate(value => window.store.dispatch({type: 'scratch-gui/locales/SELECT_LOCALE', locale: value}), locale);
        await page.waitForFunction(value => {
            for (const element of document.querySelectorAll('div,button')) {
                let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
                while (fiber) {
                    if (fiber.stateNode?.workspace?.getParentSvg()?.isConnected && fiber.stateNode.ScratchBlocks) {
                        window.blockContainer = fiber.stateNode;
                    }
                    fiber = fiber.return;
                }
            }
            return window.blockContainer.props.locale === value;
        }, locale);
        for (const theme of ['default', 'cat-blocks']) {
            await page.evaluate(value => window.store.dispatch({type: 'scratch-gui/settings/SET_THEME', theme: value}), theme);
            await page.waitForFunction(() => {
                for (const element of document.querySelectorAll('div,button')) {
                    let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
                    while (fiber) {
                        if (fiber.stateNode?.workspace?.getParentSvg()?.isConnected && fiber.stateNode.ScratchBlocks) {
                            window.blockContainer = fiber.stateNode;
                        }
                        fiber = fiber.return;
                    }
                }
                return window.blockContainer.workspace.rendered &&
                    window.blockContainer.workspace.getParentSvg()?.isConnected;
            });
            await page.waitForTimeout(150);
            const result = await page.evaluate(() => {
                const {workspace, ScratchBlocks: blocks} = window.blockContainer;
                const block = workspace.newBlock('operator_gt');
                block.initSvg();
                block.pathObject.updateSelected(true);
                block.render();
                const mainTransform = block.pathObject.svgPath.getAttribute('transform');
                const outline = block.pathObject.svgRoot.querySelector('.blocklyPathSelected');
                const outlineTransform = outline?.getAttribute('transform');
                const rtl = workspace.RTL;
                const message = blocks.Msg.OPERATORS_GT;
                const meaning = window.vm.runtime.getOpcodeFunction('operator_gt')({OPERAND1: 2, OPERAND2: 1});
                const less = window.vm.runtime.getOpcodeFunction('operator_lt')({OPERAND1: 1, OPERAND2: 2});
                const lessMessage = blocks.Msg.OPERATORS_LT;
                block.dispose(false);
                return {mainTransform, outlineTransform, rtl, message, meaning, less, lessMessage};
            });
            expect(result.outlineTransform || '').toBe(result.mainTransform || '');
            expect(result.rtl).toBe(locale !== 'en');
            expect(result.message).toBe(locale === 'fa' ? '%2 > %1' : '%1 > %2');
            expect(result.meaning).toBe(true);
            expect(result.less).toBe(true);
            expect(result.lessMessage).toBe(locale === 'fa' ? '%2 < %1' : '%1 < %2');
        }
        const color = await page.evaluate(() => {
            const {workspace, ScratchBlocks: blocks} = window.blockContainer;
            const block = workspace.newBlock('colour_picker');
            block.initSvg(); block.render();
            const field = block.getField('COLOUR');
            field.showEditor_();
            const max = Array.from(document.querySelectorAll('input[type=range]')).map(input => input.max);
            const labels = Array.from(document.querySelectorAll('.fieldColourSliderLabel')).map(node => node.textContent);
            blocks.DropDownDiv.hideWithoutAnimation(); block.dispose(false);
            return {max, labels};
        });
        expect(color.max.length).toBeGreaterThan(0);
        expect(color.max.every(value => value === '100')).toBe(true);
        expect(color.labels.length).toBeGreaterThan(0);
    }
    await page.evaluate(() => {
        window.store.dispatch({type: 'scratch-gui/locales/SELECT_LOCALE', locale: 'fa'});
        const mutation = document.createElement('mutation');
        mutation.setAttribute('proccode', 'test'); mutation.setAttribute('argumentids', '[]');
        mutation.setAttribute('argumentnames', '[]'); mutation.setAttribute('argumentdefaults', '[]');
        window.store.dispatch({type: 'scratch-gui/custom-procedures/ACTIVATE_CUSTOM_PROCEDURES', mutator: mutation, callback: () => {}});
    });
    await expect(page.locator('[class*="custom-procedures_workspace"]')).toBeVisible();
    await page.locator('[class*="custom-procedures_button-row"] button').first()
        .click();
    await expect(page.locator('[class*="custom-procedures_workspace"]')).toHaveCount(0);
    await page.waitForTimeout(100);
    expect(errors).toEqual([]);
});
