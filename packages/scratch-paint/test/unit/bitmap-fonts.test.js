import reducePaint from '../../src/reducers/scratch-paint-reducer';
import {changeFont} from '../../src/reducers/font';
import {changeFormat} from '../../src/reducers/format';
import {bitmapFonts} from '../../src/lib/bitmap-fonts';
import Fonts from '../../src/lib/fonts';
import Formats from '../../src/lib/format';

test('bitmap fonts cannot become the default font for vector text after conversion or undo', () => {
    let initial;
    for (const {family} of bitmapFonts) {
        const bitmap = reducePaint(initial, changeFormat(Formats.BITMAP));
        const edited = reducePaint(bitmap, changeFont(family));
        expect(edited.font).toBe(family);
        for (const format of [Formats.VECTOR, Formats.VECTOR_SKIP_CONVERT]) {
            const vector = reducePaint(edited, changeFormat(format));
            expect(vector.font).toBe(Fonts.SANS_SERIF);
            expect(reducePaint(vector, changeFont(family)).font).toBe(Fonts.SANS_SERIF);
            expect(reducePaint(vector, changeFont(Fonts.MARKER)).font).toBe(Fonts.MARKER);
        }
    }
});
