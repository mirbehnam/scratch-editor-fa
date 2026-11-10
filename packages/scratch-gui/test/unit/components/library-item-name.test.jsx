jest.mock('../../../src/components/library-item/library-item.css', () => ({
    libraryItemName: 'name', libraryItemNameWrapped: 'wrapped',
    libraryItemNameText: 'text', libraryItemNameMeasure: 'measure'
}));
import React from 'react';
import {render, act} from '@testing-library/react';
import LibraryItemName from '../../../src/components/library-item/library-item-name.jsx';

test('long names wrap and return to normal when text fits', async () => {
    let resize;
    let width = 60;
    global.ResizeObserver = class {
        constructor (callback) { resize = callback; }
        observe () {}
        disconnect () {}
    };
    Object.defineProperty(document, 'fonts', {configurable: true, value: {ready: Promise.resolve()}});
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
    jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => width);
    const {container, rerender, unmount} = render(<LibraryItemName name="Cat" />);
    expect(container.firstChild.className).not.toContain('wrapped');
    width = 180;
    await act(async () => { resize(); });
    expect(container.firstChild.className).toContain('wrapped');
    rerender(<LibraryItemName name="نام طولانی شکلک دانلود شده" />);
    expect(container.firstChild.title).toBe('نام طولانی شکلک دانلود شده');
    width = 50;
    await act(async () => { resize(); });
    expect(container.firstChild.className).not.toContain('wrapped');
    unmount();
    await act(async () => { resize(); });
    jest.restoreAllMocks();
    delete global.ResizeObserver;
});

