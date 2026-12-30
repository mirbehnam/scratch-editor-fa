const bitmapFonts = [
    {family: 'BYekan', name: 'ب یکان'},
    {family: 'PaintVazirmatn', name: 'وزیرمتن'},
    {family: 'PaintSahel', name: 'ساحل'},
    {family: 'PaintShabnam', name: 'شبنم'}
];

const isBitmapFont = family => bitmapFonts.some(font => font.family === family);

export {bitmapFonts, isBitmapFont};
