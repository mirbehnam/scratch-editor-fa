function mountTouchController(vm, config) {
  const element = (tag, className, label) => {
    const node = document.createElement(tag);
    node.className = className;
    if (label) node.setAttribute('aria-label', label);
    if (tag === 'button') node.type = 'button';
    return node;
  };

  const {labels, keyboard} = config;
  const root = element('div', 'sfc');
  root.dir = 'ltr';
  const left = element('div', 'sfc-side sfc-left');
  const right = element('div', 'sfc-side sfc-right');
  const restore = element('button', 'sfc-restore', labels.restore);
  restore.textContent = '🎮';
  restore.hidden = true;
  root.append(left, right, restore);
  document.body.append(root);
  // A controller gesture must not move or release the stage's touch mouse.
  for (const type of ['touchmove', 'touchend']) {
    root.addEventListener(type, event => event.stopPropagation(), {passive: true});
  }
  root.addEventListener('contextmenu', event => event.preventDefault());

  const vectors = [
    ['RIGHT'], ['RIGHT', 'DOWN'], ['DOWN'], ['LEFT', 'DOWN'],
    ['LEFT'], ['LEFT', 'UP'], ['UP'], ['RIGHT', 'UP']
  ];
  const holders = new Map();
  const physical = new Set();
  const gestures = new Set();
  const panels = [];
  const clampPanels = [];

  const send = (id, isDown) => {
    const [key, keyCode] = keyboard[id];
    vm.postIOData('keyboard', {key, keyCode, isDown});
  };

  const hold = (id, source) => {
    if (!holders.has(id)) holders.set(id, new Set());
    holders.get(id).add(source);
    send(id, true);
  };

  const release = (id, source) => {
    const sources = holders.get(id);
    sources.delete(source);
    if (!sources.size) {
      holders.delete(id);
      if (!physical.has(id)) send(id, false);
    }
  };

  // Keep physical and Android-host key releases from interrupting held touch inputs.
  const byKey = new Map(Object.entries(keyboard).map(([id, [key]]) => [key.toUpperCase(), id]));
  document.addEventListener('keydown', event => {
    const id = byKey.get(event.key.toUpperCase());
    if (id && (event.target === document.body || event.target === document)) physical.add(id);
  }, true);
  document.addEventListener('keyup', event => {
    const id = byKey.get(event.key.toUpperCase());
    physical.delete(id);
    if (holders.has(id)) event.stopImmediatePropagation();
  }, true);

  const repeatGroup = (delay) => {
    const source = {};
    let current = [];
    let timer;
    return keys => {
      clearTimeout(timer);
      current.filter(id => !keys.includes(id)).forEach(id => release(id, source));
      keys.filter(id => !current.includes(id)).forEach(id => hold(id, source));
      current = keys;
      if (!keys.length) return;
      const repeat = () => {
        keys.forEach(id => send(id, true));
        timer = setTimeout(repeat, 50);
      };
      timer = setTimeout(repeat, delay);
    };
  };

  const trackPointer = (node, start, move, end) => {
    let pointer = null;
    const cancel = () => {
      if (pointer === null) return;
      const id = pointer;
      pointer = null;
      gestures.delete(cancel);
      if (node.hasPointerCapture(id)) node.releasePointerCapture(id);
      end();
    };
    node.addEventListener('pointerdown', event => {
      if (pointer !== null || event.button !== 0 || !start(event)) return;
      event.preventDefault();
      pointer = event.pointerId;
      node.setPointerCapture(pointer);
      gestures.add(cancel);
    });
    node.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) move(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(type, event => {
        if (event.pointerId === pointer) cancel();
      });
    }
    return cancel;
  };

  const reset = () => {
    for (const id of physical) {
      if (!holders.has(id)) send(id, false);
    }
    physical.clear();
    for (const cancel of gestures) cancel();
  };
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });

  const activateButton = (button, activate) => {
    // A touch immediately after dragging may not produce a compatibility click.
    button.addEventListener('pointerup', event => {
      if (event.pointerType === 'touch' &&
          button.contains(document.elementFromPoint(event.clientX, event.clientY))) activate();
    });
    button.addEventListener('touchend', event => event.preventDefault(), {passive: false});
    button.addEventListener('click', event => {
      if (event.pointerType !== 'touch' && !button.closest('[hidden]')) activate();
    });
  };

  const createPanel = (side, className, label, onClose) => {
    const panel = element('div', 'sfc-panel ' + className, label);
    panel.setAttribute('role', 'group');
    const bar = element('div', 'sfc-bar');
    const grip = element('span', 'sfc-grip');
    grip.textContent = '⠿';
    grip.setAttribute('aria-hidden', 'true');
    const close = element('button', 'sfc-close', labels.close);
    close.textContent = '×';
    bar.append(grip, close);
    panel.append(bar);
    side.append(panel);
    panels.push(panel);

    let x = 0;
    let y = 0;
    let start;
    const setPosition = (nextX, nextY) => {
      if (panel.hidden) return;
      const bounds = root.getBoundingClientRect();
      const rect = panel.getBoundingClientRect();
      const minX = bounds.left - rect.left + x;
      const minY = bounds.top - rect.top + y;
      x = Math.max(minX, Math.min(bounds.right - rect.right + x, nextX));
      y = Math.max(minY, Math.min(bounds.bottom - rect.bottom + y, nextY));
      panel.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    };
    clampPanels.push(() => setPosition(x, y));
    const stopDrag = trackPointer(bar, event => {
      if (event.target === close) return false;
      start = [event.clientX, event.clientY, x, y];
      return true;
    }, event => {
      setPosition(start[2] + event.clientX - start[0], start[3] + event.clientY - start[1]);
    }, () => {});
    activateButton(close, () => {
      stopDrag();
      onClose();
      panel.hidden = true;
      restore.hidden = false;
      if (document.activeElement === close) restore.focus();
      clampPanels.forEach(clamp => clamp());
    });
    return panel;
  };

  const makeStick = (side, label) => {
    const changeKeys = repeatGroup(400);
    let sector = -1;
    let cancel;
    const panel = createPanel(side, 'sfc-stick', label, () => cancel());
    const canvas = element('canvas', 'sfc-wheel', label);
    panel.append(canvas);
    const size = 124;
    const resolution = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(size * resolution);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / size, canvas.height / size);
    const radius = size / 2;
    const step = Math.PI / 4;
    const circle = (x, y, r, fill) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
    };
    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      circle(radius, radius, radius, '#39304f55');
      for (let i = 0; i < 8; i++) {
        const angle = i * step;
        const halfArc = 21.5 * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius, angle - halfArc, angle + halfArc);
        ctx.closePath();
        ctx.fillStyle = sector === i ? '#70dcc2dd' : '#4c426255';
        ctx.fill();
        circle(radius + Math.cos(angle) * radius * .79, radius + Math.sin(angle) * radius * .79,
          radius * .035, sector === i ? '#153d36' : '#bdb1d6');
      }
      circle(radius, radius, radius * .57, '#211b3566');
      ctx.strokeStyle = '#ffffff2e';
      ctx.stroke();
      const angle = sector * step;
      const shift = sector === -1 ? 0 : radius * .32;
      circle(radius + Math.cos(angle) * shift, radius + Math.sin(angle) * shift,
        radius * .25, sector === -1 ? '#e6dff2' : '#70dcc2');
    };
    const select = next => {
      if (sector === next) return;
      sector = next;
      changeKeys(vectors[sector] || []);
      draw();
    };
    const update = event => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      const deadZone = Math.min(rect.width, rect.height) / 2 * .19;
      select(Math.hypot(x, y) <= deadZone ? -1 :
        (Math.floor(Math.atan2(y, x) / step + .5) + 8) % 8);
    };
    cancel = trackPointer(canvas, event => {
      update(event);
      return true;
    }, update, () => select(-1));
    draw();
  };

  const makeActions = () => {
    const clear = [];
    const panel = createPanel(right, 'sfc-actions', labels.actions, () => clear.forEach(cancel => cancel()));
    const grid = element('div', 'sfc-grid');
    panel.append(grid);
    const rows = 1 + Math.floor(Math.max(...config.actions.map(item => item.cell)) / 3);
    const space = config.actions.find(item => item.key === 'SPACE');
    const spaceRow = space ? Math.floor(space.cell / 3) : -1;
    grid.style.gridTemplateRows = Array.from({length: rows}, (_, i) => i === spaceRow ? '31px' : '38px').join(' ');
    for (const {key, cell} of config.actions) {
      const [name, , symbol] = keyboard[key];
      const button = element('button', 'sfc-key', key === 'SPACE' ? labels.space : name);
      button.style.gridRow = String(Math.floor(cell / 3) + 1);
      button.style.gridColumn = key === 'SPACE' ? '1 / -1' : String(cell % 3 + 1);
      if (key === 'SPACE') button.classList.add('sfc-space');
      const direction = ['UP', 'RIGHT', 'DOWN', 'LEFT'].indexOf(key);
      if (direction === -1) {
        button.textContent = symbol;
      } else {
        const glyph = element('span', 'sfc-arrow');
        glyph.style.transform = 'rotate(' + direction * 90 + 'deg)';
        button.append(glyph);
      }
      const changeKeys = repeatGroup(500);
      const press = down => {
        button.classList.toggle('sfc-pressed', down);
        changeKeys(down ? [key] : []);
      };
      const cancel = trackPointer(button, () => {
        press(true);
        return true;
      }, () => {}, () => press(false));
      clear.push(cancel);
      // Only a keyboard/assistive activation needs a click fallback.
      button.addEventListener('click', event => {
        if (event.detail !== 0) return;
        const source = {};
        hold(key, source);
        release(key, source);
      });
      grid.append(button);
    }
  };

  if (config.left) makeStick(left, labels.left);
  if (config.right) makeStick(right, labels.right);
  if (config.actions.length) makeActions();

  activateButton(restore, () => {
    panels.forEach(panel => { panel.hidden = false; });
    restore.hidden = true;
    clampPanels.forEach(clamp => clamp());
  });
  window.addEventListener('resize', () => clampPanels.forEach(clamp => clamp()));
}
