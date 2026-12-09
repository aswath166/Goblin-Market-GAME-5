// Magical items catalog with anime cel-shaded vector icons drawn directly on canvas + emoji HUD fallback
window.ITEMS = {
  herbs: {
    id: 'herbs',
    name: 'Moonleaf Herbs',
    icon: '🌿',
    color: '#2ac455',
    glow: 'rgba(82, 232, 125, 0.55)',
  },
  mushroom: {
    id: 'mushroom',
    name: 'Glowcap Shroom',
    icon: '🍄',
    color: '#d866ff',
    glow: 'rgba(216, 102, 255, 0.55)',
  },
  potion: {
    id: 'potion',
    name: 'Elixir of Sight',
    icon: '🧪',
    color: '#45e5ff',
    glow: 'rgba(69, 229, 255, 0.6)',
  },
  ember: {
    id: 'ember',
    name: 'Dragon Ember',
    icon: '🔥',
    color: '#c72422',
    glow: 'rgba(255, 122, 56, 0.65)',
  },
  skull: {
    id: 'skull',
    name: 'Bone Totem',
    icon: '💀',
    color: '#e6dfd3',
    glow: 'rgba(230, 223, 211, 0.45)',
  },
  gear: {
    id: 'gear',
    name: 'Clockwork Cog',
    icon: '⚙️',
    color: '#d99e52',
    glow: 'rgba(217, 158, 82, 0.5)',
  },
  rune: {
    id: 'rune',
    name: 'Arcane Rune',
    icon: '💠',
    color: '#5db9ff',
    glow: 'rgba(93, 185, 255, 0.72)',
  },
  voidshard: {
    id: 'voidshard',
    name: 'Void Shard',
    icon: '🪨',
    color: '#b47cff',
    glow: 'rgba(180, 124, 255, 0.65)',
  },
  key: {
    id: 'key',
    name: 'Astral Key',
    icon: '🗝️',
    color: '#ffd659',
    glow: 'rgba(255, 214, 89, 0.75)',
  },
  amulet: {
    id: 'amulet',
    name: 'Astral Amulet',
    icon: '🔮',
    color: '#c78cff',
    glow: 'rgba(199, 140, 255, 0.92)',
  },
};

// Crisp anime cel-shaded item icon drawing (used in speech bubbles, pedestals, and drops)
window.drawItemIcon = function (ctx, itemId, x, y, size = 14, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 14;
  ctx.scale(s, s);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#24140e';
  ctx.lineJoin = 'round';

  if (itemId === 'herbs') {
    // 3 green anime leaf blades
    for (const [ang, len, col] of [[-0.45, 11, '#39b85b'], [0.45, 11, '#4cd96e'], [0, 13, '#64f085']]) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(-5, -2, 0, -len);
      ctx.quadraticCurveTo(5, -2, 0, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (itemId === 'mushroom') {
    // Stem
    ctx.fillStyle = '#f2e8d5';
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 7, 10, 2);
    ctx.fill();
    ctx.stroke();
    // Purple cap + spots
    ctx.fillStyle = '#a84de3';
    ctx.beginPath();
    ctx.arc(0, 0, 10, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7d9ff';
    ctx.beginPath();
    ctx.arc(-4, -4, 1.8, 0, Math.PI * 2);
    ctx.arc(3, -5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'skull') {
    ctx.fillStyle = '#ede6dc';
    ctx.beginPath();
    ctx.arc(0, -2, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-4.5, 4, 9, 5);
    ctx.strokeRect(-4.5, 4, 9, 5);
    ctx.fillStyle = '#2c1e26';
    ctx.beginPath();
    ctx.arc(-3, -2, 2, 0, Math.PI * 2);
    ctx.arc(3, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'rune') {
    // Glowing blue diamond crystal
    ctx.fillStyle = '#4bb2ff';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(8, -2);
    ctx.lineTo(5, 11);
    ctx.lineTo(-5, 11);
    ctx.lineTo(-8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b5e8ff';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(4, -2);
    ctx.lineTo(0, 5);
    ctx.lineTo(-4, -2);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'ember') {
    // Fiery red-orange dragon stone/egg
    ctx.fillStyle = '#ff602b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd257';
    ctx.beginPath();
    ctx.ellipse(-2, -3, 3.2, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'key') {
    // Ornate golden astral key
    ctx.save();
    ctx.rotate(-0.55);
    ctx.fillStyle = '#ffd44d';
    ctx.beginPath();
    ctx.arc(-6, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-1, -2, 13, 4);
    ctx.strokeRect(-1, -2, 13, 4);
    ctx.fillRect(7, 2, 3, 4);
    ctx.strokeRect(7, 2, 3, 4);
    ctx.restore();
  } else if (itemId === 'amulet') {
    // Ornate Astral Amulet (gold rim + starlight violet core)
    const glow = 0.8 + Math.sin(time * 4) * 0.2;
    ctx.fillStyle = `rgba(170, 115, 255, ${0.45 * glow})`;
    ctx.beginPath();
    ctx.arc(0, 1, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd159';
    ctx.beginPath();
    ctx.arc(0, 1, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5d38c9';
    ctx.beginPath();
    ctx.arc(0, 1, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright star
    ctx.fillStyle = '#c4f1ff';
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.lineTo(1.8, -0.5);
    ctx.lineTo(5.5, 1);
    ctx.lineTo(1.8, 2.5);
    ctx.lineTo(0, 6.5);
    ctx.lineTo(-1.8, 2.5);
    ctx.lineTo(-5.5, 1);
    ctx.lineTo(-1.8, -0.5);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'potion') {
    ctx.fillStyle = '#6cf0ff';
    ctx.beginPath();
    ctx.arc(0, 3, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c9faff';
    ctx.fillRect(-3, -9, 6, 6);
    ctx.strokeRect(-3, -9, 6, 6);
    ctx.fillStyle = '#a86532';
    ctx.fillRect(-3.5, -12, 7, 3);
    ctx.strokeRect(-3.5, -12, 7, 3);
  } else if (itemId === 'voidshard') {
    ctx.fillStyle = '#8b4be3';
    ctx.beginPath();
    ctx.moveTo(-2, -11);
    ctx.lineTo(8, -4);
    ctx.lineTo(6, 9);
    ctx.lineTo(-7, 8);
    ctx.lineTo(-9, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (itemId === 'gear') {
    ctx.fillStyle = '#d99e52';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#33241c';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
};

window.drawItemBadge = function (ctx, itemId, x, y, radius = 14, time = 0) {
  const item = window.ITEMS[itemId];
  if (!item) return;
  ctx.save();
  const pulse = 1 + Math.sin(time * 4 + x * 0.05) * 0.08;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.15 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = item.glow;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#24182e';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = item.color;
  ctx.stroke();

  window.drawItemIcon(ctx, itemId, x, y, radius * 0.88, time);
  ctx.restore();
};
