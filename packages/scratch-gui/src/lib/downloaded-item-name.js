const examples = {
    'iran-cat.sprite3': {en: 'Iran Cat', fa: 'گربه ایران', ar: 'قط إيران'},
    'persepolis.png': {en: 'Persepolis', fa: 'تخت جمشید', ar: 'تخت جمشيد'}
};
export const localizeDownloadedItem = (item, locale) => {
    const names = item.displayNames || examples[(item.fileName || '').toLowerCase()] || {};
    const language = (locale || 'en').split('-')[0];
    const fallback = item.fileName ? item.fileName.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ') : item.name;
    return {...item,
        name: typeof names[language] === 'string' ? names[language] :
            typeof names.en === 'string' ? names.en : fallback};
};

export const downloadedFirst = items => (items ?
    [...items.filter(item => item.downloadedSpriteUrl), ...items.filter(item => !item.downloadedSpriteUrl)] : items);
