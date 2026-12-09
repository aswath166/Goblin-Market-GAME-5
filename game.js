// Main Goblin Market Game Engine: Player, Collisions, Levels 1 & 2, HUD, and Loop

class GoblinMarketGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.world = new window.MarketWorld(this.canvas.width, this.canvas.height);

    // DOM HUD references
    this.elLevelTitle = document.getElementById('level-title');
    this.elObjective = document.getElementById('objective-text');
    this.elInventory = document.getElementById('inventory-slots');
    this.elHint = document.getElementById('trade-hint-text');
    this.elScore = document.getElementById('score-value');
    this.elTimer = document.getElementById('timer-value');
    this.elTimerBox = document.getElementById('timer-box');
    this.elToast = document.getElementById('toast-banner');

    // Modal references
    this.elModal = document.getElementById('overlay-modal');
    this.elModalEmblem = document.getElementById('modal-emblem');
    this.elModalTitle = document.getElementById('modal-title');
    this.elModalSubtitle = document.getElementById('modal-subtitle');
    this.elModalBody = document.getElementById('modal-body');
    this.elModalStats = document.getElementById('modal-stats');
    this.elPrimaryBtn = document.getElementById('modal-primary-btn');
    this.elSecondaryBtn = document.getElementById('modal-secondary-btn');

    // Game state
    this.state = 'menu'; // 'menu', 'playing', 'level_clear', 'won', 'lost'
    this.level = 1;
    this.score = 0;
    this.timeLeft = 180;
    this.globalTime = 0;
    this.toastTimer = 0;

    // Level 2 shifting geometry state
    this.shiftIndex = 0;
    this.shiftTimer = 9.0;
    this.shiftInterval = 9.0;
    this.shiftWarned = false;

    // Entities
    this.player = {
      x: 640,
      y: 595,
      r: 16,
      speed: 225,
      facing: 1,
      walkPhase: 0,
      moving: false,
    };
    this.inventory = {};
    this.stalls = [];
    this.roamingGoblins = [];
    this.particles = [];
    this.floatingTexts = [];

    // Input tracking
    this.keys = {};
    this.bindEvents();
    this.renderInventoryHUD();

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if ((k === 'e' || k === ' ') && this.state === 'playing') {
        e.preventDefault();
        this.tryInteract();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    // Click on canvas to interact with nearby stall
    this.canvas.addEventListener('click', (e) => {
      if (this.state !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      for (const s of this.stalls) {
        if (Math.hypot(mx - s.x, my - s.y) < 85 && Math.hypot(this.player.x - s.x, this.player.y - s.y) <= s.interactRadius + 20) {
          this.executeStallTrade(s);
          return;
        }
      }
      this.tryInteract();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
      window.fantasyAudio.init();
      this.startLevel(this.state === 'menu' ? 1 : this.level);
    });

    document.getElementById('sound-btn').addEventListener('click', (e) => {
      const on = window.fantasyAudio.toggle();
      e.target.textContent = on ? '🔊' : '🔇';
    });

    this.elPrimaryBtn.addEventListener('click', () => {
      window.fantasyAudio.init();
      if (this.state === 'menu') {
        this.score = 0;
        this.startLevel(1);
      } else if (this.state === 'level_clear') {
        this.startLevel(2);
      } else if (this.state === 'won' || this.state === 'lost') {
        this.score = 0;
        this.startLevel(1);
      }
    });

    this.elSecondaryBtn.addEventListener('click', () => {
      window.fantasyAudio.init();
      this.startLevel(this.level);
    });
  }

  startLevel(levelNum) {
    this.level = levelNum;
    this.state = 'playing';
    this.elModal.classList.add('hidden');
    this.elTimerBox.classList.remove('urgent');
    this.particles = [];
    this.floatingTexts = [];

    // Reset player position in front plaza
    this.player.x = 640;
    this.player.y = 585;
    this.player.moving = false;

    if (levelNum === 1) {
      this.timeLeft = 180;
      this.inventory = { herbs: 3, mushroom: 1 };
      this.elLevelTitle.textContent = 'LEVEL 1: GOBLIN MARKET - TRADING TRAINING';
      this.elObjective.textContent = 'Trade magical items to obtain the ASTRAL AMULET!';
      this.elHint.textContent = 'Herbs → Rune → Ember → Key → ASTRAL AMULET (Avoid Skull trap!)';

      this.stalls = [
        new window.MerchantStall({
          id: 'alchemy',
          name: 'Alchemy & Relics',
          x: 205,
          y: 355,
          roofColor: '#5e3c78',
          npcStyle: 'alchemist',
          giveItem: 'herbs',
          giveCount: 2,
          getItem: 'rune',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'mystic',
          name: 'Turban Mystic',
          x: 455,
          y: 280,
          roofColor: '#b34b32',
          npcStyle: 'mystic',
          giveItem: 'rune',
          giveCount: 1,
          getItem: 'ember',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'elder',
          name: 'Goblin Elder Shrine',
          x: 705,
          y: 205,
          w: 162,
          h: 92,
          roofColor: '#2c5973',
          npcStyle: 'elder',
          giveItem: 'key',
          giveCount: 1,
          getItem: 'amulet',
          getCount: 1,
          isGoal: true,
          interactRadius: 118,
        }),
        new window.MerchantStall({
          id: 'tinker',
          name: 'Tinker & Keys',
          x: 1030,
          y: 355,
          roofColor: '#2d6e58',
          npcStyle: 'tinker',
          giveItem: 'ember',
          giveCount: 1,
          getItem: 'key',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'peddler',
          name: 'Shady Peddler',
          x: 235,
          y: 530,
          roofColor: '#752932',
          npcStyle: 'fence',
          giveItem: 'mushroom',
          giveCount: 1,
          getItem: 'skull',
          getCount: 1,
          isTrap: true,
        }),
        new window.MerchantStall({
          id: 'curio',
          name: 'Curio Recycler',
          x: 985,
          y: 530,
          roofColor: '#78562b',
          npcStyle: 'peddler',
          giveItem: 'skull',
          giveCount: 1,
          getItem: 'herbs',
          getCount: 1,
        }),
      ];

      this.roamingGoblins = [
        new window.RoamingGoblin({
          x: 470,
          y: 440,
          waypoints: [{ x: 470, y: 440 }, { x: 790, y: 440 }, { x: 760, y: 310 }, { x: 500, y: 310 }],
          hatColor: '#2f6b4e',
          giftItem: 'herbs',
          tip: 'Spare Moonleaf Herbs! Watch out—Bone Totems are a trick!',
        }),
        new window.RoamingGoblin({
          x: 840,
          y: 495,
          waypoints: [{ x: 840, y: 495 }, { x: 410, y: 495 }, { x: 410, y: 390 }],
          hatColor: '#693b6e',
          tip: 'The Turban Mystic loves Arcane Runes!',
        }),
      ];

      this.showToast('Welcome to Level 1! Walk up to stalls and press [E] to trade.');
    } else {
      // LEVEL 2: Shifting Stage Geometry + Countdown Constraint
      this.timeLeft = 100;
      this.shiftIndex = 0;
      this.shiftTimer = this.shiftInterval;
      this.shiftWarned = false;
      this.inventory = { herbs: 3, mushroom: 1, gear: 1 };

      this.elLevelTitle.textContent = 'LEVEL 2: SHIFTING LABYRINTH (HARD)';
      this.elObjective.textContent = 'Master the shifting market before time runs out!';
      this.elHint.textContent = 'Herbs → Potion → Void Shard → Ember → Rune → Key → AMULET';

      this.stalls = [
        new window.MerchantStall({
          id: 'alchemy',
          name: 'Alchemy & Relics',
          x: 175,
          y: 340,
          roofColor: '#5e3c78',
          npcStyle: 'alchemist',
          giveItem: 'herbs',
          giveCount: 2,
          getItem: 'potion',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'curio',
          name: 'Void Curios',
          x: 1095,
          y: 340,
          roofColor: '#4c3273',
          npcStyle: 'peddler',
          giveItem: 'potion',
          giveCount: 1,
          getItem: 'voidshard',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'mystic',
          name: 'Turban Mystic',
          x: 345,
          y: 215,
          roofColor: '#b34b32',
          npcStyle: 'mystic',
          giveItem: 'voidshard',
          giveCount: 1,
          getItem: 'ember',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'fence',
          name: 'Shadow Fence',
          x: 935,
          y: 215,
          roofColor: '#36274d',
          npcStyle: 'fence',
          giveItem: 'ember',
          giveCount: 1,
          getItem: 'rune',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'tinker',
          name: 'Tinker & Keys',
          x: 1045,
          y: 545,
          roofColor: '#2d6e58',
          npcStyle: 'tinker',
          giveItem: 'rune',
          giveCount: 1,
          getItem: 'key',
          getCount: 1,
        }),
        new window.MerchantStall({
          id: 'elder',
          name: 'Goblin Elder Shrine',
          x: 640,
          y: 185,
          w: 162,
          h: 92,
          roofColor: '#2c5973',
          npcStyle: 'elder',
          giveItem: 'key',
          giveCount: 1,
          getItem: 'amulet',
          getCount: 1,
          isGoal: true,
          interactRadius: 118,
        }),
        new window.MerchantStall({
          id: 'shady',
          name: 'Crooked Tinker',
          x: 215,
          y: 545,
          roofColor: '#752932',
          npcStyle: 'tinker',
          giveItem: 'gear',
          giveCount: 1,
          getItem: 'skull',
          getCount: 1,
          isTrap: true,
        }),
      ];

      this.roamingGoblins = [
        new window.RoamingGoblin({
          x: 640,
          y: 425,
          waypoints: [{ x: 390, y: 425 }, { x: 890, y: 425 }],
          hatColor: '#2f6b4e',
          giftItem: 'herbs',
          tip: 'Arcane walls shift every 9 seconds! Plan your path!',
        }),
        new window.RoamingGoblin({
          x: 420,
          y: 560,
          waypoints: [{ x: 420, y: 560 }, { x: 850, y: 560 }],
          hatColor: '#734229',
          tip: 'Void Curios on the East side trades Elixirs for Void Shards!',
        }),
      ];

      this.showToast('Level 2: Shifting walls & 100s countdown! Go!');
    }

    this.renderInventoryHUD(true);
    this.updateHUDStats();
  }

  getActiveObstacles() {
    if (this.level !== 2) return [];
    return this.world.shiftLayouts[this.shiftIndex];
  }

  tryInteract() {
    // 1. Check nearby merchant stalls first
    let bestStall = null;
    let bestDist = Infinity;
    for (const s of this.stalls) {
      const d = Math.hypot(this.player.x - s.x, this.player.y - s.y);
      if (d <= s.interactRadius && d < bestDist) {
        bestDist = d;
        bestStall = s;
      }
    }
    if (bestStall) {
      this.executeStallTrade(bestStall);
      return;
    }

    // 2. Check nearby roaming goblins
    for (const g of this.roamingGoblins) {
      if (Math.hypot(this.player.x - g.x, this.player.y - g.y) <= 68) {
        g.chatTimer = 2.0;
        if (!g.giftGiven && g.giftItem) {
          g.giftGiven = true;
          this.inventory[g.giftItem] = (this.inventory[g.giftItem] || 0) + 1;
          window.fantasyAudio.playPickup();
          this.spawnBurst(g.x, g.y - 12, '#6dff9b');
          this.addFloatingText(g.x, g.y - 26, `+1 ${window.ITEMS[g.giftItem].icon}`, '#7dffb3');
          this.score += 50;
          this.renderInventoryHUD(true);
          this.updateHUDStats();
        } else {
          window.fantasyAudio.playTone(440, 0.08, 'sine', 0.08);
        }
        this.showToast(`Goblin Patron: "${g.tip}"`);
        return;
      }
    }
  }

  executeStallTrade(stall) {
    const owned = this.inventory[stall.giveItem] || 0;
    if (owned < stall.giveCount) {
      window.fantasyAudio.playTradeFail();
      const neededName = window.ITEMS[stall.giveItem].name;
      this.showToast(`Need ${stall.giveCount}x ${neededName} for ${stall.name}!`);
      this.addFloatingText(stall.x, stall.y - 40, 'Missing Item!', '#ff7676');
      return;
    }

    // Deduct input, grant output
    this.inventory[stall.giveItem] -= stall.giveCount;
    if (this.inventory[stall.giveItem] <= 0) delete this.inventory[stall.giveItem];

    this.inventory[stall.getItem] = (this.inventory[stall.getItem] || 0) + stall.getCount;
    stall.tradeFlash = 1.0;

    if (stall.isTrap) {
      window.fantasyAudio.playTradeFail();
      this.score = Math.max(0, this.score - 100);
      this.spawnBurst(stall.x, stall.y - 10, '#ff6666');
      this.addFloatingText(stall.x, stall.y - 45, 'Crooked Trade! -100', '#ff7a7a');
      this.showToast(`Tricked! Received ${window.ITEMS[stall.getItem].name}!`);
    } else {
      window.fantasyAudio.playTradeSuccess();
      const pts = stall.isGoal ? 1000 : 250;
      this.score += pts;
      this.spawnBurst(stall.x, stall.y - 10, window.ITEMS[stall.getItem].color);
      this.addFloatingText(stall.x, stall.y - 45, `+${stall.getCount} ${window.ITEMS[stall.getItem].icon} (+${pts})`, '#8cffb3');
      this.showToast(`Traded for ${window.ITEMS[stall.getItem].name}!`);
    }

    this.renderInventoryHUD(true);
    this.updateHUDStats();

    // Check Victory Condition
    if (stall.isGoal && (this.inventory.amulet || 0) > 0) {
      const timeBonus = Math.round(this.timeLeft * 10);
      this.score += timeBonus;
      this.updateHUDStats();
      this.handleLevelWin(timeBonus);
    }
  }

  handleLevelWin(timeBonus) {
    window.fantasyAudio.playWin();
    if (this.level === 1) {
      this.state = 'level_clear';
      this.elModalEmblem.textContent = '🔮';
      this.elModalTitle.textContent = 'LEVEL 1 COMPLETE!';
      this.elModalSubtitle.textContent = 'You mastered the Goblin Market basics!';
      this.elModalBody.innerHTML = `<p>You unlocked the <b>Astral Amulet</b> from the Goblin Elder! Prepare for Level 2: shifting arcane walls and a strict 100-second countdown.</p>`;
      this.elModalStats.innerHTML = `
        <div class="modal-stat-item"><span>Time Bonus</span><strong>+${timeBonus}</strong></div>
        <div class="modal-stat-item"><span>Total Score</span><strong>${this.score}</strong></div>
      `;
      this.elModalStats.classList.remove('hidden');
      this.elPrimaryBtn.textContent = 'START LEVEL 2';
      this.elSecondaryBtn.classList.remove('hidden');
      this.elSecondaryBtn.textContent = 'REPLAY LEVEL 1';
      this.elModal.classList.remove('hidden');
    } else {
      this.state = 'won';
      this.elModalEmblem.textContent = '👑';
      this.elModalTitle.textContent = 'GRAND VICTORY!';
      this.elModalSubtitle.textContent = 'Master of the Shifting Goblin Market';
      this.elModalBody.innerHTML = `<p>Against shifting arcane barriers and a ticking clock, you claimed the <b>Astral Amulet</b> and conquered Hard Mode!</p>`;
      this.elModalStats.innerHTML = `
        <div class="modal-stat-item"><span>Time Left</span><strong>${Math.ceil(this.timeLeft)}s</strong></div>
        <div class="modal-stat-item"><span>Final Score</span><strong>${this.score}</strong></div>
      `;
      this.elModalStats.classList.remove('hidden');
      this.elPrimaryBtn.textContent = 'PLAY AGAIN';
      this.elSecondaryBtn.classList.add('hidden');
      this.elModal.classList.remove('hidden');
    }
  }

  handleLose() {
    this.state = 'lost';
    window.fantasyAudio.playLose();
    this.elModalEmblem.textContent = '⏳';
    this.elModalTitle.textContent = 'MARKET VANISHED!';
    this.elModalSubtitle.textContent = `Time ran out on Level ${this.level}`;
    this.elModalBody.innerHTML = `<p>The twilight mist swallowed the Goblin Market before you could claim the <b>Astral Amulet</b>. Refine your route and try again!</p>`;
    this.elModalStats.innerHTML = `
      <div class="modal-stat-item"><span>Level Reached</span><strong>${this.level}</strong></div>
      <div class="modal-stat-item"><span>Score</span><strong>${this.score}</strong></div>
    `;
    this.elModalStats.classList.remove('hidden');
    this.elPrimaryBtn.textContent = 'RESTART GAME';
    this.elSecondaryBtn.classList.remove('hidden');
    this.elSecondaryBtn.textContent = `RETRY LEVEL ${this.level}`;
    this.elModal.classList.remove('hidden');
  }

  spawnBurst(x, y, color) {
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.2;
      const spd = 50 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.7 + Math.random() * 0.3,
        maxLife: 1.0,
        color,
        r: 2.5 + Math.random() * 2.5,
      });
    }
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({ x, y, text, color, life: 1.3 });
  }

  showToast(msg) {
    this.elToast.textContent = msg;
    this.elToast.classList.remove('hidden');
    this.toastTimer = 3.2;
  }

  renderInventoryHUD(pulse = false) {
    this.elInventory.innerHTML = '';
    const entries = Object.entries(this.inventory).filter(([, c]) => c > 0);
    const totalSlots = 5;

    for (let i = 0; i < totalSlots; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      if (i < entries.length) {
        const [itemId, count] = entries[i];
        const item = window.ITEMS[itemId];
        slot.classList.add('filled');
        if (pulse) slot.classList.add('pulse');
        slot.title = `${item.name} (${count}x)`;
        slot.innerHTML = `<span>${item.icon}</span><span class="inv-count">${count}x</span>`;
      }
      this.elInventory.appendChild(slot);
    }
  }

  updateHUDStats() {
    this.elScore.textContent = this.score.toLocaleString();
    const secs = Math.max(0, Math.ceil(this.timeLeft));
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    this.elTimer.textContent = `${m}:${s}`;
    if (secs <= 20 && this.state === 'playing') {
      this.elTimerBox.classList.add('urgent');
    } else {
      this.elTimerBox.classList.remove('urgent');
    }
  }

  update(dt) {
    this.globalTime += dt;
    this.world.update(dt);

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.elToast.classList.add('hidden');
    }

    // Update particles & floating texts even during overlays
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    if (this.state !== 'playing') return;

    // Timer countdown
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.updateHUDStats();
      this.handleLose();
      return;
    }
    this.updateHUDStats();

    // Level 2 Shifting Stage Geometry
    if (this.level === 2) {
      this.shiftTimer -= dt;
      if (this.shiftTimer <= 2.5 && !this.shiftWarned) {
        this.shiftWarned = true;
        window.fantasyAudio.playShiftWarning();
        this.showToast('Arcane barriers shifting soon!');
      }
      if (this.shiftTimer <= 0) {
        this.shiftTimer = this.shiftInterval;
        this.shiftWarned = false;
        this.shiftIndex = (this.shiftIndex + 1) % this.world.shiftLayouts.length;
        window.fantasyAudio.playGeometryShift();
        this.resolvePlayerOverlap();
      }
    }

    // Player movement
    let vx = 0;
    let vy = 0;
    if (this.keys['w'] || this.keys['arrowup']) vy -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) vy += 1;
    if (this.keys['a'] || this.keys['arrowleft']) vx -= 1;
    if (this.keys['d'] || this.keys['arrowright']) vx += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      if (vx !== 0) this.player.facing = vx > 0 ? 1 : -1;
      this.player.moving = true;
      this.player.walkPhase += dt * 12;

      const nx = this.player.x + vx * this.player.speed * dt;
      if (!this.collidesAt(nx, this.player.y)) {
        this.player.x = nx;
      }
      const ny = this.player.y + vy * this.player.speed * dt;
      if (!this.collidesAt(this.player.x, ny)) {
        this.player.y = ny;
      }
    } else {
      this.player.moving = false;
    }

    // Update stalls & roaming goblins
    for (const s of this.stalls) {
      const near = Math.hypot(this.player.x - s.x, this.player.y - s.y) <= s.interactRadius;
      s.update(dt, near);
    }
    for (const g of this.roamingGoblins) {
      g.update(dt);
    }
  }

  collidesAt(x, y) {
    const r = this.player.r;
    if (x < 35 + r || x > this.canvas.width - 35 - r || y < 135 + r || y > this.canvas.height - 30 - r) {
      return true;
    }
    // Stall colliders
    for (const s of this.stalls) {
      const c = s.getCollider();
      if (this.circleRectCollide(x, y, r, c.x, c.y, c.w, c.h)) return true;
    }
    // Static prop colliders
    for (const p of this.world.staticProps) {
      if (Math.hypot(x - p.x, y - p.y) < r + p.r * 0.72) return true;
    }
    // Level 2 shifting obstacles
    for (const obs of this.getActiveObstacles()) {
      if (this.circleRectCollide(x, y, r, obs.x, obs.y, obs.w, obs.h)) return true;
    }
    return false;
  }

  resolvePlayerOverlap() {
    // If a shifting barrier appears on top of the player, nudge them safely out
    if (!this.collidesAt(this.player.x, this.player.y)) return;
    for (let dist = 16; dist <= 160; dist += 16) {
      const dirs = [
        [0, -1], [0, 1], [-1, 0], [1, 0],
        [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7],
      ];
      for (const [dx, dy] of dirs) {
        const tx = this.player.x + dx * dist;
        const ty = this.player.y + dy * dist;
        if (!this.collidesAt(tx, ty)) {
          this.player.x = tx;
          this.player.y = ty;
          return;
        }
      }
    }
  }

  circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    return Math.hypot(cx - closestX, cy - closestY) < cr;
  }

  drawPlayer(ctx) {
    const p = this.player;
    const hop = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 4 : Math.sin(this.globalTime * 3) * 1.2;

    ctx.save();
    ctx.translate(p.x, p.y - hop);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 18 + hop, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Adventurer Backpack & Rolled Scrolls
    ctx.fillStyle = '#734625';
    ctx.fillRect(-p.facing * 12 - 5, -8, 10, 18);
    ctx.fillStyle = '#e8d7b5';
    ctx.fillRect(-p.facing * 13 - 4, -13, 8, 5);

    // Green Tunic Body
    ctx.fillStyle = '#2d7a58';
    ctx.beginPath();
    ctx.moveTo(-11, 16);
    ctx.lineTo(-9, -4);
    ctx.lineTo(9, -4);
    ctx.lineTo(11, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#182b22';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Scarf
    ctx.fillStyle = '#c94c4c';
    ctx.fillRect(-8, -5, 16, 5);

    // Head
    ctx.fillStyle = '#f7cbb2';
    ctx.beginPath();
    ctx.arc(0, -14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b2419';
    ctx.stroke();

    // Hair
    ctx.fillStyle = '#6e4326';
    ctx.beginPath();
    ctx.arc(0, -17, 11.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#1f1612';
    ctx.beginPath();
    ctx.arc(p.facing * 3 - 3, -13, 1.8, 0, Math.PI * 2);
    ctx.arc(p.facing * 3 + 3, -13, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Moving Fantasy Backdrop & Cobblestones
    this.world.drawBackdrop(ctx, this.globalTime, this.level);

    // 2. Gather all 2.5D depth-sorted drawables ("stacked" look)
    const drawables = [];

    for (const prop of this.world.staticProps) {
      drawables.push({
        sortY: prop.y,
        draw: () => this.world.drawProp(ctx, prop, this.globalTime),
      });
    }

    for (const obs of this.getActiveObstacles()) {
      drawables.push({
        sortY: obs.y + obs.h,
        draw: () => this.world.drawShiftingObstacle(ctx, obs, this.globalTime, this.shiftWarned),
      });
    }

    for (const s of this.stalls) {
      const near = this.state === 'playing' && Math.hypot(this.player.x - s.x, this.player.y - s.y) <= s.interactRadius;
      const canAfford = (this.inventory[s.giveItem] || 0) >= s.giveCount;
      drawables.push({
        sortY: s.y + s.h / 2,
        draw: () => s.draw(ctx, this.globalTime, near, canAfford),
      });
    }

    for (const g of this.roamingGoblins) {
      const near = this.state === 'playing' && Math.hypot(this.player.x - g.x, this.player.y - g.y) <= 68;
      drawables.push({
        sortY: g.y + 14,
        draw: () => g.draw(ctx, this.globalTime, near),
      });
    }

    drawables.push({
      sortY: this.player.y + 16,
      draw: () => this.drawPlayer(ctx),
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawables) {
      item.draw();
    }

    // 3. Foreground fireflies, trade burst particles, and floating text
    this.world.drawForegroundParticles(ctx, this.globalTime);

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Level 2 Shift Countdown Bar at top-center
    if (this.level === 2 && this.state === 'playing') {
      ctx.save();
      const barW = 190;
      const bx = this.canvas.width / 2 - barW / 2;
      const by = 14;
      const ratio = Math.max(0, this.shiftTimer / this.shiftInterval);

      ctx.fillStyle = 'rgba(22, 12, 32, 0.85)';
      this.world.roundRect(ctx, bx, by, barW, 22, 11);
      ctx.fill();
      ctx.strokeStyle = this.shiftWarned ? '#ff6959' : '#b275ff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = this.shiftWarned ? '#ff6959' : '#9b5cff';
      this.world.roundRect(ctx, bx + 4, by + 4, (barW - 8) * ratio, 14, 7);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`WALL SHIFT: ${this.shiftTimer.toFixed(1)}s`, this.canvas.width / 2, by + 11);
      ctx.restore();
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.goblinGame = new GoblinMarketGame();
});
