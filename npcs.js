// Merchant Stalls (with animated NPC actions & trade bubbles) and Roaming Goblin Patrons

class MerchantStall {
  constructor(config) {
    this.id = config.id;
    this.name = config.name;
    this.x = config.x;
    this.y = config.y;
    this.w = config.w || 138;
    this.h = config.h || 82;
    this.roofColor = config.roofColor || '#7a3348';
    this.trimColor = config.trimColor || '#e2b15c';
    this.npcStyle = config.npcStyle || 'alchemist'; // alchemist, mystic, tinker, elder, peddler, fence
    this.giveItem = config.giveItem;
    this.giveCount = config.giveCount || 1;
    this.getItem = config.getItem;
    this.getCount = config.getCount || 1;
    this.isGoal = !!config.isGoal;
    this.isTrap = !!config.isTrap;
    this.actionTimer = Math.random() * 5;
    this.tradeFlash = 0; // > 0 when a trade just happened
    this.interactRadius = config.interactRadius || 105;
  }

  getCollider() {
    return {
      x: this.x - this.w / 2 + 8,
      y: this.y - this.h / 2 + 12,
      w: this.w - 16,
      h: this.h - 14,
    };
  }

  update(dt, playerNear) {
    this.actionTimer += dt * (playerNear ? 1.8 : 1.0);
    if (this.tradeFlash > 0) {
      this.tradeFlash = Math.max(0, this.tradeFlash - dt * 2.2);
    }
  }

  draw(ctx, time, playerNear, canAfford) {
    ctx.save();
    const left = this.x - this.w / 2;
    const top = this.y - this.h / 2;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + this.h / 2 + 6, this.w * 0.54, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Highlight ring if player is in interaction range
    if (playerNear) {
      ctx.save();
      ctx.strokeStyle = canAfford ? '#6dff9b' : '#ffd269';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + this.h / 2 + 4, this.w * 0.62, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Wooden stall back posts
    ctx.fillStyle = '#4a2b16';
    ctx.fillRect(left + 6, top - 34, 8, this.h + 24);
    ctx.fillRect(left + this.w - 14, top - 34, 8, this.h + 24);

    // Draw the animated Goblin NPC behind the counter!
    this.drawGoblinNPC(ctx, this.x, this.y - 16, time, playerNear);

    // Front wooden counter
    const counterGrad = ctx.createLinearGradient(left, this.y, left, this.y + this.h / 2);
    counterGrad.addColorStop(0, '#8d572c');
    counterGrad.addColorStop(1, '#543015');
    ctx.fillStyle = counterGrad;
    this.roundRect(ctx, left, this.y - 2, this.w, this.h / 2 + 4, 6);
    ctx.fill();
    ctx.strokeStyle = '#2d180a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tablecloth / runner
    ctx.fillStyle = this.roofColor;
    ctx.fillRect(this.x - 26, this.y - 2, 52, this.h / 2 + 2);
    ctx.strokeStyle = this.trimColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(this.x - 26, this.y - 2, 52, this.h / 2 + 2);

    // Props on counter based on NPC style
    this.drawCounterProps(ctx, time);

    // Striped fantasy awning / roof
    this.drawAwning(ctx, left - 6, top - 44, this.w + 12, 34);

    // Stall nameplate
    ctx.fillStyle = '#2b180c';
    this.roundRect(ctx, this.x - 54, top - 16, 108, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#c88c46';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#ffe5a3';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.name, this.x, top - 7);

    // Trade Bubble above stall (Input -> Output)
    this.drawTradeBubble(ctx, time, canAfford);

    // Floating [E] TRADE prompt when player is nearby
    if (playerNear) {
      const bob = Math.sin(time * 6) * 3;
      ctx.save();
      ctx.fillStyle = canAfford ? 'rgba(20, 75, 42, 0.94)' : 'rgba(65, 32, 18, 0.92)';
      this.roundRect(ctx, this.x - 52, this.y + this.h / 2 + 12 + bob, 104, 22, 11);
      ctx.fill();
      ctx.strokeStyle = canAfford ? '#7dffb3' : '#ffb869';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(canAfford ? '[E] TRADE' : `NEED ${window.ITEMS[this.giveItem].icon}`, this.x, this.y + this.h / 2 + 23 + bob);
      ctx.restore();
    }

    // Trade success flash ring
    if (this.tradeFlash > 0) {
      ctx.strokeStyle = `rgba(120, 255, 180, ${this.tradeFlash})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 10, 45 + (1 - this.tradeFlash) * 35, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawGoblinNPC(ctx, gx, gy, time, playerNear) {
    const bob = Math.sin(this.actionTimer * 3.2) * 2.2;
    const armWave = Math.sin(this.actionTimer * 4.5) * 6;
    ctx.save();
    ctx.translate(gx, gy + bob);

    // Robe / torso
    ctx.fillStyle = this.isGoal ? '#732945' : '#4a3d52';
    ctx.beginPath();
    ctx.moveTo(-16, 18);
    ctx.lineTo(-12, -4);
    ctx.lineTo(12, -4);
    ctx.lineTo(16, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f1624';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pointy goblin ears
    ctx.fillStyle = '#73a857';
    ctx.beginPath();
    ctx.moveTo(-11, -12);
    ctx.lineTo(-24, -18);
    ctx.lineTo(-11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(11, -12);
    ctx.lineTo(24, -18);
    ctx.lineTo(11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Goblin head
    ctx.fillStyle = '#7eb85e';
    ctx.beginPath();
    ctx.arc(0, -12, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes (blink occasionally)
    const blink = Math.sin(this.actionTimer * 1.1) > 0.96;
    ctx.fillStyle = blink ? '#3d5e2b' : '#ffe47a';
    ctx.beginPath();
    ctx.arc(-4.5, -13, blink ? 1.5 : 2.5, 0, Math.PI * 2);
    ctx.arc(4.5, -13, blink ? 1.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Style-specific hats & animated actions!
    if (this.npcStyle === 'alchemist') {
      // Spectacles + magnifying glass action
      ctx.strokeStyle = '#ffd76b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-4.5, -13, 4, 0, Math.PI * 2);
      ctx.arc(4.5, -13, 4, 0, Math.PI * 2);
      ctx.stroke();
      // Magnifying glass moving
      ctx.strokeStyle = '#d9b566';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(14, -2 + armWave * 0.5, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.npcStyle === 'mystic') {
      // Turban + jewel
      ctx.fillStyle = '#f2e8cf';
      ctx.beginPath();
      ctx.ellipse(0, -21, 14, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff597b';
      ctx.beginPath();
      ctx.arc(0, -21, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.npcStyle === 'elder') {
      // Elder crown & beard
      ctx.fillStyle = '#e8e2d5';
      ctx.beginPath();
      ctx.moveTo(-7, -3);
      ctx.lineTo(0, 8);
      ctx.lineTo(7, -3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd452';
      ctx.fillRect(-10, -25, 20, 5);
    } else if (this.npcStyle === 'tinker') {
      // Brass goggles on forehead
      ctx.fillStyle = '#d49a45';
      ctx.fillRect(-10, -23, 20, 5);
      ctx.fillStyle = '#6cf0ff';
      ctx.beginPath();
      ctx.arc(-5, -20.5, 3, 0, Math.PI * 2);
      ctx.arc(5, -20.5, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.npcStyle === 'fence') {
      // Hooded cloak
      ctx.fillStyle = '#332447';
      ctx.beginPath();
      ctx.arc(0, -14, 14, Math.PI, 0);
      ctx.fill();
    }

    // Animated waving/working hands
    ctx.fillStyle = '#7eb85e';
    ctx.beginPath();
    ctx.arc(-15, 6 + (playerNear ? armWave * 0.8 : 0), 4, 0, Math.PI * 2);
    ctx.arc(15, 6 - armWave * 0.6, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCounterProps(ctx, time) {
    if (this.isGoal) {
      // Floating Astral Amulet shrine display
      const hover = Math.sin(time * 3) * 4;
      window.drawItemBadge(ctx, 'amulet', this.x, this.y - 4 + hover, 15, time);
    } else {
      // Small preview of what this merchant gives
      window.drawItemBadge(ctx, this.getItem, this.x + 36, this.y + 8, 10, time);
    }
  }

  drawAwning(ctx, x, y, w, h) {
    const stripes = 6;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? this.roofColor : '#f2dfc2';
      ctx.beginPath();
      ctx.moveTo(x + i * sw, y);
      ctx.lineTo(x + (i + 1) * sw, y);
      ctx.lineTo(x + (i + 1) * sw, y + h);
      ctx.quadraticCurveTo(x + (i + 0.5) * sw, y + h + 6, x + i * sw, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2d180a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  drawTradeBubble(ctx, time, canAfford) {
    const bx = this.x;
    const by = this.y - 84 + Math.sin(time * 2.5 + this.x) * 2.5;
    const bw = 96;
    const bh = 36;

    ctx.save();
    // Speech bubble body
    ctx.fillStyle = canAfford ? '#fff8e6' : '#f0e4cc';
    this.roundRect(ctx, bx - bw / 2, by - bh / 2, bw, bh, 10);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = this.isGoal ? '#ffd34d' : this.isTrap ? '#d96b6b' : '#5e391c';
    ctx.stroke();

    // Pointer triangle
    ctx.fillStyle = canAfford ? '#fff8e6' : '#f0e4cc';
    ctx.beginPath();
    ctx.moveTo(bx - 6, by + bh / 2 - 1);
    ctx.lineTo(bx + 6, by + bh / 2 - 1);
    ctx.lineTo(bx, by + bh / 2 + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Give Item -> Get Item
    window.drawItemBadge(ctx, this.giveItem, bx - 25, by, 12, time);
    if (this.giveCount > 1) {
      ctx.fillStyle = '#2b1608';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(`${this.giveCount}x`, bx - 40, by + 10);
    }

    ctx.fillStyle = this.isTrap ? '#b32d2d' : '#2f8c4a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('➔', bx, by + 1);

    window.drawItemBadge(ctx, this.getItem, bx + 25, by, 12, time);
    if (this.getCount > 1) {
      ctx.fillStyle = '#2b1608';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(`${this.getCount}x`, bx + 40, by + 10);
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

class RoamingGoblin {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.waypoints = config.waypoints;
    this.wpIndex = 0;
    this.speed = config.speed || 48;
    this.color = config.color || '#6ca653';
    this.hatColor = config.hatColor || '#4d3a6e';
    this.tip = config.tip || 'Watch out for crooked trades!';
    this.giftItem = config.giftItem || null;
    this.giftGiven = false;
    this.pauseTimer = 0;
    this.walkPhase = Math.random() * 10;
    this.facing = 1;
    this.chatTimer = 0;
  }

  update(dt) {
    if (this.chatTimer > 0) this.chatTimer -= dt;
    if (this.pauseTimer > 0) {
      this.pauseTimer -= dt;
      return;
    }

    const target = this.waypoints[this.wpIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 6) {
      this.wpIndex = (this.wpIndex + 1) % this.waypoints.length;
      this.pauseTimer = 1.2 + Math.random() * 1.5;
    } else {
      this.x += (dx / dist) * this.speed * dt;
      this.y += (dy / dist) * this.speed * dt;
      this.facing = dx >= 0 ? 1 : -1;
      this.walkPhase += dt * 9;
    }
  }

  draw(ctx, time, playerNear) {
    ctx.save();
    const hop = this.pauseTimer > 0 ? 0 : Math.abs(Math.sin(this.walkPhase)) * 3;
    ctx.translate(this.x, this.y - hop);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 14 + hop, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cloak
    ctx.fillStyle = this.hatColor;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(-7, -2);
    ctx.lineTo(7, -2);
    ctx.lineTo(10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1b1424';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Ears
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.lineTo(-17, -14);
    ctx.lineTo(-8, -5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -10);
    ctx.lineTo(17, -14);
    ctx.lineTo(8, -5);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(0, -10, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#ffe585';
    ctx.beginPath();
    ctx.arc(this.facing * 2 - 3, -11, 1.8, 0, Math.PI * 2);
    ctx.arc(this.facing * 2 + 3, -11, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Gift / Talk indicator
    if (playerNear || this.chatTimer > 0) {
      ctx.fillStyle = 'rgba(28, 17, 10, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-42, -44, 84, 20, 8);
      ctx.fill();
      ctx.strokeStyle = '#e5af5c';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.fillStyle = '#ffe8b5';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        !this.giftGiven && this.giftItem ? '[E] GIFT!' : '[E] CHAT',
        0,
        -34
      );
    } else if (!this.giftGiven && this.giftItem) {
      const bob = Math.sin(time * 4) * 2;
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌿', 0, -26 + bob);
    }

    ctx.restore();
  }
}

window.MerchantStall = MerchantStall;
window.RoamingGoblin = RoamingGoblin;
