// Magical items catalog with colors, icons, and custom canvas rendering helpers
window.ITEMS = {
  herbs: {
    id: 'herbs',
    name: 'Moonleaf Herbs',
    icon: '🌿',
    color: '#4de37e',
    glow: 'rgba(77, 227, 126, 0.55)',
  },
  mushroom: {
    id: 'mushroom',
    name: 'Glowcap Shroom',
    icon: '🍄',
    color: '#e56bff',
    glow: 'rgba(229, 107, 255, 0.55)',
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
    color: '#ff7d3b',
    glow: 'rgba(255, 125, 59, 0.65)',
  },
  skull: {
    id: 'skull',
    name: 'Bone Totem',
    icon: '💀',
    color: '#d8d2c7',
    glow: 'rgba(216, 210, 199, 0.45)',
  },
  gear: {
    id: 'gear',
    name: 'Clockwork Cog',
    icon: '⚙️',
    color: '#d79e52',
    glow: 'rgba(215, 158, 82, 0.5)',
  },
  rune: {
    id: 'rune',
    name: 'Arcane Rune',
    icon: '💠',
    color: '#6bb8ff',
    glow: 'rgba(107, 184, 255, 0.7)',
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
    color: '#d99dff',
    glow: 'rgba(217, 157, 255, 0.9)',
  },
};

window.drawItemBadge = function (ctx, itemId, x, y, radius = 14, time = 0) {
  const item = window.ITEMS[itemId];
  if (!item) return;

  ctx.save();
  // Soft magical aura
  const pulse = 1 + Math.sin(time * 4 + x * 0.05) * 0.1;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.15 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = item.glow;
  ctx.fill();

  // Dark medallion backing
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#1f1429';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = item.color;
  ctx.stroke();

  // Item emoji / symbol
  ctx.font = `${Math.round(radius * 1.25)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(item.icon, x, y + 1);
  ctx.restore();
};
