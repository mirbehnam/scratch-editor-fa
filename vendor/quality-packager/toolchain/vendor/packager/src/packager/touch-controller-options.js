const arrowKeys = {
  LEFT: ['ArrowLeft', 37, '←'],
  UP: ['ArrowUp', 38, '↑'],
  RIGHT: ['ArrowRight', 39, '→'],
  DOWN: ['ArrowDown', 40, '↓']
};

export const controllerKeys = ['SPACE', ...Object.keys(arrowKeys), ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'];
export const keyLabel = key => arrowKeys[key] ? arrowKeys[key][2] : key;

export const defaultController = () => ({
  enabled: false,
  left: true,
  right: false,
  actions: false,
  keys: [
    {key: 'E', cell: 3}, {key: 'F', cell: 5}, {key: 'W', cell: 7},
    {key: 'A', cell: 9}, {key: 'S', cell: 10}, {key: 'D', cell: 11},
    {key: 'SPACE', cell: 12}
  ]
});

const cellsFor = (key, cell) => key === 'SPACE' ? [cell, cell + 1, cell + 2] : [cell];
const freeCell = (key, cell, occupied) => Number.isInteger(cell) && cell >= 0 && cell < 18 &&
  (key !== 'SPACE' || cell % 3 === 0) && cellsFor(key, cell).every(index => !occupied.has(index));
const occupiedCells = keys => new Set([].concat(...keys.map(({key, cell}) => cellsFor(key, cell))));

export const addControllerKey = (keys, key) => {
  if (!controllerKeys.includes(key) || keys.length >= 10 || keys.some(item => item.key === key)) return keys;
  const occupied = occupiedCells(keys);
  const cell = Array.from({length: 18}, (_, i) => i).find(i => freeCell(key, i, occupied));
  return cell === undefined ? keys : [...keys, {key, cell}];
};

export const normalizeControllerKeys = entries => {
  if (!Array.isArray(entries)) return defaultController().keys;
  const keys = [];
  const used = new Set();
  const occupied = new Set();
  for (const entry of entries) {
    if (keys.length === 10) break;
    if (!entry || !controllerKeys.includes(entry.key) || used.has(entry.key) ||
        !freeCell(entry.key, entry.cell, occupied)) continue;
    const {key, cell} = entry;
    keys.push({key, cell});
    used.add(key);
    cellsFor(key, cell).forEach(index => occupied.add(index));
  }
  return keys;
};

export const getTouchController = (options, labels = {
  left: 'Left joystick',
  right: 'Right joystick',
  actions: 'Action buttons',
  close: 'Hide controller panel',
  restore: 'Show hidden controllers',
  space: 'Space'
}) => {
  if (!options || options.enabled !== true) return null;
  const left = options.left === true;
  const right = options.right === true;
  const keys = options.actions === true ? normalizeControllerKeys(options.keys) : [];
  if (!left && !right && !keys.length) return null;
  const keyboard = {...arrowKeys};
  for (const {key} of keys) {
    if (!keyboard[key]) keyboard[key] = key === 'SPACE' ? [' ', 32, 'SPACE'] : [key, key.charCodeAt(0), key];
  }
  return {left, right, labels, actions: keys, keyboard};
};
