// Fantasy Goblin Market World: cobblestone plaza, swaying lanterns, cauldrons, fireflies,
// stacked cottages, and Level 2 shifting arcane stage geometry.

class MarketWorld {
  constructor(width, height) {
    this.w = width;
    this.h = height;

    // Pre-generate cobblestone pattern
    this.stones = [];
    for (let y = 110; y < height - 20; y += 34) {
      const rowOffset = (Math.floor(y / 34) % 2) * 24;
      for (let x = 20; x < width - 20; x += 48) {
        this.stones.push({
          x: x + rowOffset + (Math.random() * 6 - 3),
          y: y + (Math.random() * 4 - 2),
          w: 40 + Math.random() * 6,
          h: 24 + Math.random() * 4,
          shade: Math.random() * 18 - 9,
          moss: Math.random() < 0.16,
        });
      }
    }

    // Floating fireflies & magical spores
    this.fireflies = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 22,
      vy: (Math.random() - 0.5) * 16 - 4,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() < 0.65 ? '#ffd978' : Math.random() < 0.5 ? '#7cffd4' : '#d59bff',
    }));

    // Cauldron bubbles
    this.cauldronBubbles = [];
    for (let i = 0; i < 24; i++) {
      this.cauldronBubbles.push({
        side: i % 2 === 0 ? 'left' : 'right',
        offsetX: (Math.random() - 0.5) * 26,
        y: Math.random() * 45,
        speed: 18 + Math.random() * 22,
        r: 2 + Math.random() * 3.5,
      });
    }

    // Static perimeter props (barrels, crates, lamps)
    this.staticProps = [
      { type: 'barrel', x: 75, y: 245, r: 22 },
      { type: 'barrel', x: 112, y: 265, r: 20 },
      { type: 'crate', x: 1185, y: 255, r: 24 },
      { type: 'crate', x: 1148, y: 280, r: 22 },
      { type: 'cauldron', x: 470, y: 205, color: '#45ff8b', r: 26 },
      { type: 'cauldron', x: 810, y: 205, color: '#b56bff', r: 26 },
      { type: 'lamp', x: 350, y: 235, r: 12 },
      { type: 'lamp', x: 930, y: 235, r: 12 },
      { type: 'lamp', x: 170, y: 520, r: 12 },
      { type: 'lamp', x: 1110, y: 520, r: 12 },
    ];

    // Shifting geometry configurations for Level 2 (3 distinct labyrinth phases)
    this.shiftLayouts = [
      [
        { x: 430, y: 360, w: 120, h: 36, label: 'Arcane Barrier' },
        { x: 730, y: 360, w: 120, h: 36, label: 'Arcane Barrier' },
        { x: 600, y: 485, w: 80, h: 110, label: 'Rune Monolith' },
      ],
      [
        { x: 340, y: 420, w: 40, h: 140, label: 'Arcane Barrier' },
        { x: 900, y: 420, w: 40, h: 140, label: 'Arcane Barrier' },
        { x: 540, y: 310, w: 200, h: 34, label: 'Mist Gate' },
      ],
      [
        { x: 470, y: 295, w: 36, h: 130, label: 'Rune Pillar' },
        { x: 774, y: 295, w: 36, h: 130, label: 'Rune Pillar' },
        { x: 490, y: 500, w: 300, h: 34, label: 'Arcane Wall' },
      ],
    ];
  }

  update(dt) {
    // Update fireflies
    for (const f of this.fireflies) {
      f.x += f.vx * dt + Math.sin(f.phase) * 8 * dt;
      f.y += f.vy * dt;
      f.phase += dt * 2.2;
      if (f.x < -10) f.x = this.w + 10;
      if (f.x > this.w + 10) f.x = -10;
      if (f.y < -10) f.y = this.h + 10;
      if (f.y > this.h + 10) f.y = -10;
    }

    // Update cauldron bubbles
    for (const b of this.cauldronBubbles) {
      b.y += b.speed * dt;
      if (b.y > 52) {
        b.y = 0;
        b.offsetX = (Math.random() - 0.5) * 24;
      }
    }
  }

  drawBackdrop(ctx, time, level) {
    // Deep twilight fantasy sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, this.h);
    if (level === 1) {
      sky.addColorStop(0, '#1d1633');
      sky.addColorStop(0.25, '#2b2245');
      sky.addColorStop(1, '#261e30');
    } else {
      sky.addColorStop(0, '#1a0f2e');
      sky.addColorStop(0.25, '#311842');
      sky.addColorStop(1, '#22142b');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.w, this.h);

    // Moving aurora / magical mist ribbons in the upper sky
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const waveY = 48 + i * 24 + Math.sin(time * 0.6 + i) * 8;
      const grad = ctx.createLinearGradient(0, waveY - 30, this.w, waveY + 30);
      grad.addColorStop(0, 'rgba(110, 220, 255, 0)');
      grad.addColorStop(0.35, level === 1 ? 'rgba(90, 210, 180, 0.12)' : 'rgba(210, 95, 255, 0.15)');
      grad.addColorStop(0.7, 'rgba(255, 190, 110, 0.12)');
      grad.addColorStop(1, 'rgba(110, 220, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, waveY);
      for (let x = 0; x <= this.w; x += 64) {
        ctx.lineTo(x, waveY + Math.sin(x * 0.008 + time * (0.7 + i * 0.2)) * 16);
      }
      ctx.lineTo(this.w, waveY + 42);
      ctx.lineTo(0, waveY + 42);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Cobblestone plaza base
    const floorGrad = ctx.createRadialGradient(this.w / 2, this.h * 0.54, 80, this.w / 2, this.h * 0.54, 650);
    floorGrad.addColorStop(0, '#5a4d47');
    floorGrad.addColorStop(0.6, '#433838');
    floorGrad.addColorStop(1, '#2b2229');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 105, this.w, this.h - 105);

    // Individual cobblestones
    for (const s of this.stones) {
      const base = 68 + s.shade;
      ctx.fillStyle = `rgb(${base + 8}, ${base}, ${base - 4})`;
      this.roundRect(ctx, s.x, s.y, s.w, s.h, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 14, 18, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (s.moss) {
        ctx.fillStyle = 'rgba(72, 130, 74, 0.35)';
        ctx.beginPath();
        ctx.arc(s.x + 8, s.y + 6, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glowing central market rune circle
    ctx.save();
    ctx.translate(this.w / 2, 425);
    const pulse = 0.22 + Math.sin(time * 2) * 0.08;
    ctx.strokeStyle = level === 1 ? `rgba(115, 220, 255, ${pulse})` : `rgba(215, 115, 255, ${pulse + 0.08})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 145, 78, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(time * 0.15);
    ctx.setLineDash([10, 14]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 115, 62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Background fantasy cottages & towers along the upper edge
    this.drawCottage(ctx, 22, 18, 175, 115, '#594238', '#3c5473', time);
    this.drawCottage(ctx, 210, 28, 155, 105, '#4f3a31', '#69405b', time);
    this.drawCottage(ctx, 915, 28, 155, 105, '#4f3a31', '#69405b', time);
    this.drawCottage(ctx, 1085, 18, 175, 115, '#594238', '#3c5473', time);

    // Warm string lights swaying across the top of the market
    this.drawStringLights(ctx, 160, 95, 500, 62, 7, time);
    this.drawStringLights(ctx, 780, 62, 1120, 95, 7, time + 1.2);
  }

  drawCottage(ctx, x, y, w, h, wallColor, roofColor, time) {
    ctx.save();
    // Timber wall
    ctx.fillStyle = wallColor;
    ctx.fillRect(x + 14, y + 42, w - 28, h - 42);
    ctx.strokeStyle = '#2b1b12';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 14, y + 42, w - 28, h - 42);

    // Pitched fantasy roof
    ctx.fillStyle = roofColor;
    ctx.beginPath();
    ctx.moveTo(x, y + 48);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing warm window
    const flicker = 0.8 + Math.sin(time * 5 + x) * 0.15;
    ctx.fillStyle = `rgba(255, 205, 100, ${flicker})`;
    this.roundRect(ctx, x + w / 2 - 14, y + 58, 28, 28, 5);
    ctx.fill();
    ctx.strokeStyle = '#362115';
    ctx.stroke();
    ctx.restore();
  }

  drawStringLights(ctx, x1, y1, x2, y2, count, time) {
    ctx.save();
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2 + 28 + Math.sin(time * 1.8) * 3;
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();

    for (let i = 1; i < count; i++) {
      const t = i / count;
      const lx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
      const ly = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
      const glow = 0.65 + Math.sin(time * 4 + i * 1.3) * 0.25;

      const grad = ctx.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 18);
      grad.addColorStop(0, `rgba(255, 220, 120, ${glow})`);
      grad.addColorStop(1, 'rgba(255, 180, 70, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff3b8';
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawProp(ctx, prop, time) {
    ctx.save();
    if (prop.type === 'barrel') {
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(prop.x, prop.y + 12, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Barrel body
      ctx.fillStyle = '#7b4c28';
      this.roundRect(ctx, prop.x - 16, prop.y - 22, 32, 34, 8);
      ctx.fill();
      ctx.strokeStyle = '#331d0d';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Iron bands
      ctx.strokeStyle = '#5a6270';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(prop.x - 15, prop.y - 12);
      ctx.lineTo(prop.x + 15, prop.y - 12);
      ctx.moveTo(prop.x - 15, prop.y + 2);
      ctx.lineTo(prop.x + 15, prop.y + 2);
      ctx.stroke();
    } else if (prop.type === 'crate') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(prop.x, prop.y + 12, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8b5a32';
      ctx.fillRect(prop.x - 17, prop.y - 20, 34, 32);
      ctx.strokeStyle = '#382010';
      ctx.lineWidth = 2;
      ctx.strokeRect(prop.x - 17, prop.y - 20, 34, 32);
      ctx.beginPath();
      ctx.moveTo(prop.x - 17, prop.y - 20);
      ctx.lineTo(prop.x + 17, prop.y + 12);
      ctx.stroke();
    } else if (prop.type === 'cauldron') {
      // Glow
      const grad = ctx.createRadialGradient(prop.x, prop.y - 12, 4, prop.x, prop.y - 12, 48);
      grad.addColorStop(0, prop.color + '66');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(prop.x, prop.y - 12, 48, 0, Math.PI * 2);
      ctx.fill();

      // Pot
      ctx.fillStyle = '#252630';
      ctx.beginPath();
      ctx.arc(prop.x, prop.y - 4, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111218';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Liquid rim
      ctx.fillStyle = prop.color;
      ctx.beginPath();
      ctx.ellipse(prop.x, prop.y - 16, 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising bubbles
      const sideKey = prop.x < 640 ? 'left' : 'right';
      for (const b of this.cauldronBubbles) {
        if (b.side !== sideKey) continue;
        ctx.fillStyle = prop.color;
        ctx.globalAlpha = Math.max(0, 1 - b.y / 52);
        ctx.beginPath();
        ctx.arc(prop.x + b.offsetX, prop.y - 16 - b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (prop.type === 'lamp') {
      const flicker = 0.75 + Math.sin(time * 6 + prop.x) * 0.2;
      const grad = ctx.createRadialGradient(prop.x, prop.y - 34, 2, prop.x, prop.y - 34, 46);
      grad.addColorStop(0, `rgba(255, 200, 95, ${0.45 * flicker})`);
      grad.addColorStop(1, 'rgba(255, 160, 50, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(prop.x, prop.y - 34, 46, 0, Math.PI * 2);
      ctx.fill();

      // Post
      ctx.fillStyle = '#2b242c';
      ctx.fillRect(prop.x - 3, prop.y - 34, 6, 38);
      // Lantern head
      ctx.fillStyle = '#ffe594';
      this.roundRect(ctx, prop.x - 7, prop.y - 44, 14, 16, 3);
      ctx.fill();
      ctx.strokeStyle = '#2b1b12';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawShiftingObstacle(ctx, obs, time, warningActive) {
    ctx.save();
    // Base shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    this.roundRect(ctx, obs.x + 4, obs.y + 6, obs.w, obs.h, 8);
    ctx.fill();

    // Stone / arcane barrier block
    const pulse = warningActive ? (Math.sin(time * 18) > 0 ? '#ff6a4d' : '#a84dff') : '#8f5cff';
    const bodyGrad = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.h);
    bodyGrad.addColorStop(0, warningActive ? '#5b2848' : '#3a2b54');
    bodyGrad.addColorStop(1, '#201630');
    ctx.fillStyle = bodyGrad;
    this.roundRect(ctx, obs.x, obs.y, obs.w, obs.h, 8);
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = pulse;
    ctx.stroke();

    // Glowing rune markings on the barrier
    ctx.fillStyle = pulse;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', obs.x + obs.w / 2, obs.y + obs.h / 2);
    ctx.restore();
  }

  drawForegroundParticles(ctx, time) {
    ctx.save();
    for (const f of this.fireflies) {
      const alpha = 0.45 + Math.sin(time * 3 + f.phase) * 0.4;
      ctx.globalAlpha = Math.max(0.1, alpha);
      ctx.fillStyle = f.hue;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

window.MarketWorld = MarketWorld;
