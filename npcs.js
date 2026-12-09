// Big Anime Merchant Stalls, Collectible Leaf Bushes near Shops, and Living Street Persons

class MerchantStall {
  constructor(config) {
    this.id = config.id;
    this.name = config.name;
    this.x = config.x;
    this.y = config.y;
    this.w = config.w || 172;
    this.h = config.h || 96;
    this.roofColor = config.roofColor || '#7a3348';
    this.trimColor = config.trimColor || '#e8b964';
    this.npcStyle = config.npcStyle || 'alchemist'; // alchemist, mystic, tinker, elder, peddler, fence
    this.giveItem = config.giveItem;
    this.giveCount = config.giveCount || 1;
    this.getItem = config.getItem;
    this.getCount = config.getCount || 1;
    this.isGoal = !!config.isGoal;
    this.isTrap = !!config.isTrap;
    this.pedestalItem = config.pedestalItem || null;
    this.pedestalOffsetX = config.pedestalOffsetX || 0;
    this.actionTimer = Math.random() * 5;
    this.tradeFlash = 0;
    this.interactRadius = config.interactRadius || 124;
  }

  getCollider() {
    return {
      x: this.x - this.w / 2 + 10,
      y: this.y - this.h / 2 + 18,
      w: this.w - 20,
      h: this.h - 18,
    };
  }

  update(dt, playerNear) {
    this.actionTimer += dt * (playerNear ? 1.85 : 1.0);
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
    ctx.ellipse(this.x, this.y + this.h / 2 + 7, this.w * 0.56, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden plank deck floor (matches reference stalls!)
    ctx.fillStyle = '#855530';
    this.roundRect(ctx, left - 6, this.y + 8, this.w + 12, this.h / 2 + 6, 5);
    ctx.fill();
    ctx.strokeStyle = '#2d180a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Highlight ring if player is in interaction range
    if (playerNear) {
      ctx.save();
      ctx.strokeStyle = canAfford ? '#6dff9b' : '#ffd269';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(this.x, this.y + this.h / 2 + 6, this.w * 0.62, 23, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.isGoal) {
      this.drawElderShrine(ctx, time, left, top);
    } else {
      this.drawStandardStall(ctx, time, left, top, playerNear);
    }

    // Optional crystal display pedestal next to stall (matches image!)
    if (this.pedestalItem) {
      this.drawPedestal(ctx, this.x + this.pedestalOffsetX, this.y + 16, this.pedestalItem, time);
    }

    // Trade speech bubble above stall (Input -> Output)
    this.drawTradeBubble(ctx, time, canAfford);

    // Floating [E] PRESS TO TRADE with green double-arrow (exact match to image!)
    if (playerNear) {
      const bob = Math.sin(time * 6) * 3;
      ctx.save();
      const py = this.y + this.h / 2 + 24 + bob;

      // Green double arrow icon above text if affordable
      if (canAfford) {
        ctx.fillStyle = '#55eb78';
        ctx.strokeStyle = '#1b3d22';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x - 18, py - 18);
        ctx.lineTo(this.x - 7, py - 26);
        ctx.lineTo(this.x - 7, py - 21);
        ctx.lineTo(this.x + 7, py - 21);
        ctx.lineTo(this.x + 7, py - 26);
        ctx.lineTo(this.x + 18, py - 18);
        ctx.lineTo(this.x + 7, py - 10);
        ctx.lineTo(this.x + 7, py - 15);
        ctx.lineTo(this.x - 7, py - 15);
        ctx.lineTo(this.x - 7, py - 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = canAfford ? 'rgba(20, 72, 42, 0.95)' : 'rgba(65, 32, 18, 0.94)';
      this.roundRect(ctx, this.x - 62, py - 6, 124, 24, 11);
      ctx.fill();
      ctx.strokeStyle = canAfford ? '#7dffb3' : '#ffb869';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        canAfford ? 'PRESS [E] TO TRADE' : `NEED ${window.ITEMS[this.giveItem].name}`,
        this.x,
        py + 6
      );
      ctx.restore();
    }

    // Trade burst flash ring
    if (this.tradeFlash > 0) {
      ctx.strokeStyle = `rgba(120, 255, 180, ${this.tradeFlash})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 10, 50 + (1 - this.tradeFlash) * 40, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawElderShrine(ctx, time, left, top) {
    // Ornate Carved Archway & Teal Pagoda Roof
    ctx.fillStyle = '#365873';
    ctx.beginPath();
    ctx.moveTo(left - 18, top - 16);
    ctx.lineTo(this.x, top - 78);
    ctx.lineTo(left + this.w + 18, top - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#24140e';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Gold decorative arch frame
    ctx.fillStyle = '#c48c47';
    this.roundRect(ctx, left + 4, top - 28, this.w - 8, this.h + 10, 12);
    ctx.fill();
    ctx.stroke();

    // Inner dark shrine alcove + red curtains
    ctx.fillStyle = '#211829';
    this.roundRect(ctx, left + 16, top - 10, this.w - 32, this.h - 14, 8);
    ctx.fill();
    ctx.stroke();

    // Red velvet curtains left & right
    ctx.fillStyle = '#992d3b';
    ctx.beginPath();
    ctx.moveTo(left + 16, top - 10);
    ctx.lineTo(left + 46, top - 10);
    ctx.quadraticCurveTo(left + 26, this.y, left + 16, this.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(left + this.w - 16, top - 10);
    ctx.lineTo(left + this.w - 46, top - 10);
    ctx.quadraticCurveTo(left + this.w - 26, this.y, left + this.w - 16, this.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Emerald gem crest on top
    ctx.fillStyle = '#40e889';
    ctx.beginPath();
    ctx.arc(this.x, top - 44, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sign plaque: GOBLIN ELDER: REQUIRED ARTIFACT
    ctx.fillStyle = '#e8cf9b';
    this.roundRect(ctx, this.x - 84, top - 34, 168, 28, 6);
    ctx.fill();
    ctx.strokeStyle = '#5c361a';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#2b160a';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOBLIN ELDER:', this.x, top - 24);
    ctx.fillText('REQUIRED ARTIFACT', this.x, top - 13);

    // Draw Goblin Elder behind counter
    this.drawGoblinNPC(ctx, this.x - 42, this.y - 6, time, true);

    // Stone counter
    ctx.fillStyle = '#a89172';
    this.roundRect(ctx, left + 8, this.y + 4, this.w - 16, this.h / 2 - 4, 6);
    ctx.fill();
    ctx.strokeStyle = '#2b1a10';
    ctx.stroke();

    // Glowing Astral Amulet + Golden Down Arrow + Padlock
    const hover = Math.sin(time * 3.2) * 3;
    window.drawItemBadge(ctx, 'amulet', this.x + 8, this.y - 6 + hover, 18, time);

    // Golden down arrow above amulet
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = '#3b220c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(this.x + 3, top + 2);
    ctx.lineTo(this.x + 13, top + 2);
    ctx.lineTo(this.x + 13, top + 12);
    ctx.lineTo(this.x + 18, top + 12);
    ctx.lineTo(this.x + 8, top + 22);
    ctx.lineTo(this.x - 2, top + 12);
    ctx.lineTo(this.x + 3, top + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Padlock on front of counter
    ctx.fillStyle = '#9aa6b8';
    this.roundRect(ctx, this.x - 8, this.y + 18, 16, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(this.x, this.y + 18, 5, Math.PI, 0);
    ctx.stroke();
  }

  drawStandardStall(ctx, time, left, top, playerNear) {
    // Wooden stall pillars
    ctx.fillStyle = '#523018';
    ctx.fillRect(left + 8, top - 34, 9, this.h + 24);
    ctx.fillRect(left + this.w - 17, top - 34, 9, this.h + 24);

    // Animated Goblin Merchant behind counter
    this.drawGoblinNPC(ctx, this.x, this.y - 16, time, playerNear);

    // Front wooden counter
    const counterGrad = ctx.createLinearGradient(left, this.y, left, this.y + this.h / 2);
    counterGrad.addColorStop(0, '#965d30');
    counterGrad.addColorStop(1, '#593317');
    ctx.fillStyle = counterGrad;
    this.roundRect(ctx, left, this.y - 2, this.w, this.h / 2 + 4, 6);
    ctx.fill();
    ctx.strokeStyle = '#2d180a';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Colored cloth runner on counter
    ctx.fillStyle = this.roofColor;
    ctx.fillRect(this.x - 32, this.y - 2, 64, this.h / 2 + 2);
    ctx.strokeStyle = this.trimColor;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(this.x - 32, this.y - 2, 64, this.h / 2 + 2);

    // Counter wares (potions, gems, astrolabe, output badge)
    this.drawCounterWares(ctx, time);

    // Striped anime awning roof
    this.drawAwning(ctx, left - 8, top - 44, this.w + 16, 36);

    // Warm hanging corner lantern
    const lx = left + this.w - 10;
    const ly = top - 2;
    const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 24);
    lg.addColorStop(0, 'rgba(255, 215, 110, 0.55)');
    lg.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe994';
    ctx.fillRect(lx - 4, ly - 5, 8, 10);
    ctx.strokeStyle = '#2d180a';
    ctx.strokeRect(lx - 4, ly - 5, 8, 10);

    // Wooden sign plaque
    ctx.fillStyle = '#331d0f';
    this.roundRect(ctx, this.x - 62, top - 16, 124, 19, 4);
    ctx.fill();
    ctx.strokeStyle = '#d49a50';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#ffe7ad';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.name, this.x, top - 6.5);
  }

  drawCounterWares(ctx, time) {
    if (this.npcStyle === 'alchemist') {
      // Glowing potion bottles on left & right of counter
      window.drawItemIcon(ctx, 'potion', this.x - 46, this.y + 8, 11, time);
      window.drawItemIcon(ctx, 'herbs', this.x - 28, this.y + 14, 10, time);
      window.drawItemBadge(ctx, this.getItem, this.x + 48, this.y + 10, 11, time);
    } else if (this.npcStyle === 'mystic') {
      window.drawItemIcon(ctx, 'rune', this.x - 42, this.y + 10, 10, time);
      window.drawItemBadge(ctx, this.getItem, this.x + 46, this.y + 10, 11, time);
    } else {
      window.drawItemBadge(ctx, this.getItem, this.x + 46, this.y + 10, 11, time);
    }
  }

  drawPedestal(ctx, px, py, itemId, time) {
    ctx.save();
    ctx.fillStyle = '#8f775d';
    ctx.fillRect(px - 12, py - 10, 24, 28);
    ctx.strokeStyle = '#2b1b12';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(px - 12, py - 10, 24, 28);
    const hover = Math.sin(time * 3 + px) * 3;
    window.drawItemBadge(ctx, itemId, px, py - 20 + hover, 13, time);
    ctx.restore();
  }

  drawGoblinNPC(ctx, gx, gy, time, playerNear) {
    const bob = Math.sin(this.actionTimer * 3.1) * 2.2;
    const armWave = Math.sin(this.actionTimer * 4.5) * 6;
    ctx.save();
    ctx.translate(gx, gy + bob);

    // Coat / Robe
    ctx.fillStyle = this.isGoal ? '#7d2846' : '#523f5e';
    ctx.beginPath();
    ctx.moveTo(-18, 18);
    ctx.lineTo(-13, -5);
    ctx.lineTo(13, -5);
    ctx.lineTo(18, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#21130e';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Pointy goblin ears
    ctx.fillStyle = '#79b359';
    ctx.beginPath();
    ctx.moveTo(-11, -13);
    ctx.lineTo(-26, -19);
    ctx.lineTo(-11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(11, -13);
    ctx.lineTo(26, -19);
    ctx.lineTo(11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#84bf62';
    ctx.beginPath();
    ctx.arc(0, -13, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Anime eyes + sparkle
    const blink = Math.sin(this.actionTimer * 1.1) > 0.96;
    ctx.fillStyle = blink ? '#3d5e2b' : '#ffe885';
    ctx.beginPath();
    ctx.arc(-4.8, -14, blink ? 1.5 : 2.8, 0, Math.PI * 2);
    ctx.arc(4.8, -14, blink ? 1.5 : 2.8, 0, Math.PI * 2);
    ctx.fill();
    if (!blink) {
      ctx.fillStyle = '#1f1612';
      ctx.beginPath();
      ctx.arc(-4.5, -14, 1.3, 0, Math.PI * 2);
      ctx.arc(5.1, -14, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Style-specific hats & animated actions
    if (this.npcStyle === 'alchemist') {
      ctx.strokeStyle = '#ffd76b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-4.8, -14, 4.4, 0, Math.PI * 2);
      ctx.arc(4.8, -14, 4.4, 0, Math.PI * 2);
      ctx.stroke();
      // Magnifying glass inspecting potions
      ctx.strokeStyle = '#e0b865';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(16, -2 + armWave * 0.5, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.npcStyle === 'mystic') {
      ctx.fillStyle = '#f5ebd6';
      ctx.beginPath();
      ctx.ellipse(0, -23, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38d97c';
      ctx.beginPath();
      ctx.arc(0, -23, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.npcStyle === 'elder') {
      ctx.fillStyle = '#ece6da';
      ctx.beginPath();
      ctx.moveTo(-8, -3);
      ctx.lineTo(0, 9);
      ctx.lineTo(8, -3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd452';
      ctx.fillRect(-11, -27, 22, 6);
    } else if (this.npcStyle === 'tinker') {
      ctx.fillStyle = '#d99e45';
      ctx.fillRect(-11, -25, 22, 5);
      ctx.fillStyle = '#6cf0ff';
      ctx.beginPath();
      ctx.arc(-5, -22.5, 3.2, 0, Math.PI * 2);
      ctx.arc(5, -22.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hands
    ctx.fillStyle = '#84bf62';
    ctx.beginPath();
    ctx.arc(-17, 6 + (playerNear ? armWave * 0.8 : 0), 4.2, 0, Math.PI * 2);
    ctx.arc(17, 6 - armWave * 0.6, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawAwning(ctx, x, y, w, h) {
    const stripes = 6;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? this.roofColor : '#f4e2c6';
      ctx.beginPath();
      ctx.moveTo(x + i * sw, y);
      ctx.lineTo(x + (i + 1) * sw, y);
      ctx.lineTo(x + (i + 1) * sw, y + h);
      ctx.quadraticCurveTo(x + (i + 0.5) * sw, y + h + 7, x + i * sw, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2d180a';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  drawTradeBubble(ctx, time, canAfford) {
    const bx = this.x;
    const by = this.y - (this.isGoal ? 105 : 90) + Math.sin(time * 2.5 + this.x) * 2.5;
    const bw = 110;
    const bh = 40;

    ctx.save();
    ctx.fillStyle = canAfford ? '#fff9eb' : '#f2e6cf';
    this.roundRect(ctx, bx - bw / 2, by - bh / 2, bw, bh, 11);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = this.isGoal ? '#ffd34d' : this.isTrap ? '#d95757' : '#5e391c';
    ctx.stroke();

    // Pointer triangle
    ctx.fillStyle = canAfford ? '#fff9eb' : '#f2e6cf';
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + bh / 2 - 1);
    ctx.lineTo(bx + 7, by + bh / 2 - 1);
    ctx.lineTo(bx, by + bh / 2 + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    window.drawItemBadge(ctx, this.giveItem, bx - 29, by, 13, time);
    if (this.giveCount > 1) {
      ctx.fillStyle = '#2b1608';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(`${this.giveCount}x`, bx - 46, by + 11);
    }

    ctx.fillStyle = this.isTrap ? '#c92e2e' : '#32a852';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('➔', bx, by + 1);

    window.drawItemBadge(ctx, this.getItem, bx + 29, by, 13, time);
    if (this.getCount > 1) {
      ctx.fillStyle = '#2b1608';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(`${this.getCount}x`, bx + 46, by + 11);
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

// Collectible Moonleaf Herb patches growing near the Vegetable & Fruit Street Shops
class CollectibleLeaf {
  constructor(x, y, respawnTime = 16) {
    this.x = x;
    this.y = y;
    this.respawnTime = respawnTime;
    this.cooldown = 0;
  }

  update(dt) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
  }

  isAvailable() {
    return this.cooldown <= 0;
  }

  collect() {
    this.cooldown = this.respawnTime;
  }

  draw(ctx, time, playerNear) {
    ctx.save();
    // Wooden planter / mossy patch
    ctx.fillStyle = '#476e37';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 4, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#213619';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    if (this.isAvailable()) {
      const hover = Math.sin(time * 4 + this.x) * 3;
      // Glowing aura
      const grad = ctx.createRadialGradient(this.x, this.y - 6 + hover, 2, this.x, this.y - 6 + hover, 24);
      grad.addColorStop(0, 'rgba(92, 255, 136, 0.55)');
      grad.addColorStop(1, 'rgba(92, 255, 136, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 6 + hover, 24, 0, Math.PI * 2);
      ctx.fill();

      window.drawItemIcon(ctx, 'herbs', this.x, this.y - 6 + hover, 15, time);

      if (playerNear) {
        ctx.fillStyle = 'rgba(20, 72, 42, 0.94)';
        ctx.beginPath();
        ctx.roundRect(this.x - 46, this.y - 40 + hover, 92, 20, 9);
        ctx.fill();
        ctx.strokeStyle = '#7dffb3';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('[E] PICK LEAF', this.x, this.y - 30 + hover);
      }
    } else {
      ctx.fillStyle = 'rgba(220, 240, 210, 0.65)';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Growing...', this.x, this.y - 6);
    }
    ctx.restore();
  }
}

// Living Anime Persons & Goblins strolling the streets
class LivingPerson {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.waypoints = config.waypoints;
    this.wpIndex = 0;
    this.speed = config.speed || 50;
    this.species = config.species || 'goblin'; // 'goblin' or 'human'
    this.skinColor = config.skinColor || (this.species === 'goblin' ? '#79b55c' : '#f7cbb2');
    this.outfitColor = config.outfitColor || '#4d3a6e';
    this.hairColor = config.hairColor || '#6e4326';
    this.tip = config.tip || 'Fresh leaves grow near the vegetable & fruit shops!';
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
      this.pauseTimer = 1.4 + Math.random() * 1.8;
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
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 15 + hop, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outfit / Cloak
    ctx.fillStyle = this.outfitColor;
    ctx.beginPath();
    ctx.moveTo(-10, 15);
    ctx.lineTo(-8, -3);
    ctx.lineTo(8, -3);
    ctx.lineTo(10, 15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f1410';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (this.species === 'goblin') {
      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.moveTo(-8, -11);
      ctx.lineTo(-18, -15);
      ctx.lineTo(-8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -11);
      ctx.lineTo(18, -15);
      ctx.lineTo(8, -6);
      ctx.closePath();
      ctx.fill();
    }

    // Head
    ctx.fillStyle = this.skinColor;
    ctx.beginPath();
    ctx.arc(0, -11, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (this.species === 'human') {
      ctx.fillStyle = this.hairColor;
      ctx.beginPath();
      ctx.arc(0, -14, 10, Math.PI * 0.85, Math.PI * 2.15);
      ctx.fill();
    }

    // Anime eyes
    ctx.fillStyle = '#1f1512';
    ctx.beginPath();
    ctx.arc(this.facing * 2 - 3, -11, 1.9, 0, Math.PI * 2);
    ctx.arc(this.facing * 2 + 3, -11, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.facing * 2 - 3.5, -11.7, 0.7, 0, Math.PI * 2);
    ctx.arc(this.facing * 2 + 2.5, -11.7, 0.7, 0, Math.PI * 2);
    ctx.fill();

    if (playerNear || this.chatTimer > 0) {
      ctx.fillStyle = 'rgba(28, 17, 10, 0.92)';
      ctx.beginPath();
      ctx.roundRect(-38, -42, 76, 19, 8);
      ctx.fill();
      ctx.strokeStyle = '#e5af5c';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#ffe8b5';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('[E] CHAT', 0, -32.5);
    }
    ctx.restore();
  }
}

window.MerchantStall = MerchantStall;
window.CollectibleLeaf = CollectibleLeaf;
window.LivingPerson = LivingPerson;
