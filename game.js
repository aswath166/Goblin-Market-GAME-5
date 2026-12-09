// Main Goblin Market Game Engine: Anime Adventurer, Leaf Collection near Street Shops,
// Big Trading Stalls, Living Persons, Collisions, and Levels 1 & 2.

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

    this.player = {
      x: 735,
      y: 550,
      r: 16,
      speed: 230,
      facing: 1,
      walkPhase: 0,
      moving: false,
    };
    this.inventory = {};
    this.stalls = [];
    this.leaves = [];
    this.livingPersons = [];
    this.particles = [];
    this.floatingTexts = [];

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

    // Click on nearby stall, leaf patch, or street shop
    this.canvas.addEventListener('click', (e) => {
      if (this.state !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      for (const leaf of this.leaves) {
        if (leaf.isAvailable() && Math.hypot(mx - leaf.x, my - leaf.y) < 38 && Math.hypot(this.player.x - leaf.x, this.player.y - leaf.y) <= 75) {
          this.collectLeaf(leaf);
          return;
        }
      }

      for (const s of this.stalls) {
        if (Math.hypot(mx - s.x, my - s.y) < 95 && Math.hypot(this.player.x - s.x, this.player.y - s.y) <= s.interactRadius + 20) {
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

    this.player.x = 735;
    this.player.y = 540;
    this.player.moving = false;

    if (levelNum === 1) {
      this.timeLeft = 180;
      this.inventory = { herbs: 1, mushroom: 1 };
      this.elLevelTitle.textContent = 'LEVEL 1: GOBLIN MARKET - TRADING TRAINING';
      this.elObjective.textContent = 'Collect leaves near shops & trade for the ASTRAL AMULET!';
      this.elHint.textContent = 'Herbs (2x) → Rune → Ember → Key → ASTRAL AMULET';

      // Collectible Moonleaf Herb bushes planted near the Vegetable & Fruit Street Shops
      this.leaves = [
        new window.CollectibleLeaf(178, 286, 15),
        new window.CollectibleLeaf(64, 326, 15),
        new window.CollectibleLeaf(1102, 286, 15),
        new window.CollectibleLeaf(1212, 326, 15),
      ];

      this.stalls = [
        new window.MerchantStall({
          id: 'alchemy',
          name: 'Alchemy & Relics',
          x: 195,
          y: 425,
          w: 184,
          h: 102,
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
          x: 440,
          y: 288,
          w: 170,
          h: 96,
          roofColor: '#b54a32',
          npcStyle: 'mystic',
          giveItem: 'rune',
          giveCount: 1,
          getItem: 'ember',
          getCount: 1,
          pedestalItem: 'rune',
          pedestalOffsetX: 102,
        }),
        new window.MerchantStall({
          id: 'elder',
          name: 'Goblin Elder Shrine',
          x: 680,
          y: 185,
          w: 210,
          h: 106,
          roofColor: '#2c5973',
          npcStyle: 'elder',
          giveItem: 'key',
          giveCount: 1,
          getItem: 'amulet',
          getCount: 1,
          isGoal: true,
          interactRadius: 136,
        }),
        new window.MerchantStall({
          id: 'tinker',
          name: 'Tinker & Keys',
          x: 1035,
          y: 410,
          w: 184,
          h: 102,
          roofColor: '#2d6e58',
          npcStyle: 'tinker',
          giveItem: 'ember',
          giveCount: 1,
          getItem: 'key',
          getCount: 1,
          pedestalItem: 'amulet',
          pedestalOffsetX: -112,
        }),
        new window.MerchantStall({
          id: 'peddler',
          name: 'Shady Peddler',
          x: 245,
          y: 605,
          w: 162,
          h: 86,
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
          name: 'Curio Cart',
          x: 595,
          y: 605,
          w: 166,
          h: 86,
          roofColor: '#8c3932',
          npcStyle: 'peddler',
          giveItem: 'skull',
          giveCount: 1,
          getItem: 'herbs',
          getCount: 1,
        }),
      ];

      // Living anime villagers & goblins strolling the streets and browsing fruit/veggie shops
      this.livingPersons = [
        new window.LivingPerson({
          x: 130,
          y: 320,
          species: 'human',
          outfitColor: '#3a668a',
          hairColor: '#c47b3b',
          waypoints: [{ x: 130, y: 320 }, { x: 420, y: 420 }, { x: 640, y: 420 }, { x: 260, y: 340 }],
          tip: 'Pick fresh Moonleaf Herbs growing right beside the Veggie & Fruit street shops!',
        }),
        new window.LivingPerson({
          x: 1120,
          y: 315,
          species: 'goblin',
          outfitColor: '#2f6b4e',
          waypoints: [{ x: 1120, y: 315 }, { x: 880, y: 440 }, { x: 650, y: 440 }, { x: 960, y: 315 }],
          tip: 'Vegetable & Fruit shops are browse-only—trade your leaves at Alchemy & Relics!',
        }),
        new window.LivingPerson({
          x: 530,
          y: 475,
          species: 'human',
          outfitColor: '#7a455e',
          hairColor: '#452b22',
          waypoints: [{ x: 530, y: 475 }, { x: 820, y: 475 }, { x: 820, y: 320 }, { x: 560, y: 320 }],
          tip: 'Avoid trading Mushrooms for Bone Totems at the Shady Peddler!',
        }),
      ];

      this.showToast('Pick Moonleaf Herbs near the street shops, then trade at the big stalls!');
    } else {
      // LEVEL 2: Shifting Stage Geometry + Countdown Constraint
      this.timeLeft = 105;
      this.shiftIndex = 0;
      this.shiftTimer = this.shiftInterval;
      this.shiftWarned = false;
      this.inventory = { herbs: 1, mushroom: 1, gear: 1 };

      this.elLevelTitle.textContent = 'LEVEL 2: SHIFTING STREET LABYRINTH (HARD)';
      this.elObjective.textContent = 'Collect leaves, weave through shifting walls & claim the AMULET!';
      this.elHint.textContent = 'Herbs (2x) → Potion → Void → Ember → Rune → Key → AMULET';

      this.leaves = [
        new window.CollectibleLeaf(178, 286, 18),
        new window.CollectibleLeaf(1102, 286, 18),
        new window.CollectibleLeaf(640, 460, 20),
      ];

      this.stalls = [
        new window.MerchantStall({
          id: 'alchemy',
          name: 'Alchemy & Relics',
          x: 185,
          y: 415,
          w: 178,
          h: 98,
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
          x: 1085,
          y: 410,
          w: 178,
          h: 98,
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
          x: 425,
          y: 265,
          w: 164,
          h: 90,
          roofColor: '#b54a32',
          npcStyle: 'mystic',
          giveItem: 'voidshard',
          giveCount: 1,
          getItem: 'ember',
          getCount: 1,
          pedestalItem: 'ember',
          pedestalOffsetX: 98,
        }),
        new window.MerchantStall({
          id: 'fence',
          name: 'Shadow Fence',
          x: 935,
          y: 255,
          w: 164,
          h: 90,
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
          x: 990,
          y: 595,
          w: 174,
          h: 92,
          roofColor: '#2d6e58',
          npcStyle: 'tinker',
          giveItem: 'rune',
          giveCount: 1,
          getItem: 'key',
          getCount: 1,
          pedestalItem: 'amulet',
          pedestalOffsetX: -108,
        }),
        new window.MerchantStall({
          id: 'elder',
          name: 'Goblin Elder Shrine',
          x: 680,
          y: 185,
          w: 210,
          h: 106,
          roofColor: '#2c5973',
          npcStyle: 'elder',
          giveItem: 'key',
          giveCount: 1,
          getItem: 'amulet',
          getCount: 1,
          isGoal: true,
          interactRadius: 136,
        }),
        new window.MerchantStall({
          id: 'shady',
          name: 'Crooked Tinker',
          x: 240,
          y: 605,
          w: 158,
          h: 86,
          roofColor: '#752932',
          npcStyle: 'tinker',
          giveItem: 'gear',
          giveCount: 1,
          getItem: 'skull',
          getCount: 1,
          isTrap: true,
        }),
        new window.MerchantStall({
          id: 'salvage',
          name: 'Botanist Cart',
          x: 595,
          y: 605,
          w: 158,
          h: 86,
          roofColor: '#3e7346',
          npcStyle: 'peddler',
          giveItem: 'mushroom',
          giveCount: 1,
          getItem: 'herbs',
          getCount: 1,
        }),
      ];

      this.livingPersons = [
        new window.LivingPerson({
          x: 410,
          y: 435,
          species: 'goblin',
          outfitColor: '#2f6b4e',
          waypoints: [{ x: 410, y: 435 }, { x: 880, y: 435 }],
          tip: 'Arcane street barriers shift every 9 seconds—watch the bar!',
        }),
        new window.LivingPerson({
          x: 840,
          y: 540,
          species: 'human',
          outfitColor: '#734229',
          hairColor: '#2d243b',
          waypoints: [{ x: 840, y: 540 }, { x: 440, y: 540 }],
          tip: 'Need leaves fast? Trade your Glowcap Shroom at the Botanist Cart!',
        }),
      ];

      this.showToast('Level 2: Collect leaves near shops & beat the shifting streets!');
    }

    this.renderInventoryHUD(true);
    this.updateHUDStats();
  }

  getActiveObstacles() {
    if (this.level !== 2) return [];
    return this.world.shiftLayouts[this.shiftIndex];
  }

  tryInteract() {
    // 1. Check nearby Collectible Leaf bushes first
    for (const leaf of this.leaves) {
      if (leaf.isAvailable() && Math.hypot(this.player.x - leaf.x, this.player.y - leaf.y) <= 68) {
        this.collectLeaf(leaf);
        return;
      }
    }

    // 2. Check nearby Artifact Merchant Stalls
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

    // 3. Check nearby Vegetable / Fruit Street Shops (browse-only!)
    for (const shop of this.world.streetShops) {
      if (Math.hypot(this.player.x - shop.x, this.player.y - shop.y) <= shop.interactRadius) {
        window.fantasyAudio.playTone(392, 0.08, 'sine', 0.09);
        this.showToast(`${shop.name}: Browse only! Pick leaves nearby & trade at Artifact Stalls.`);
        this.addFloatingText(shop.x, shop.y - 36, 'Browse Only!', '#ffd984');
        return;
      }
    }

    // 4. Check nearby Living Persons on the street
    for (const p of this.livingPersons) {
      if (Math.hypot(this.player.x - p.x, this.player.y - p.y) <= 68) {
        p.chatTimer = 2.2;
        window.fantasyAudio.playTone(460, 0.08, 'sine', 0.08);
        this.showToast(`Market Resident: "${p.tip}"`);
        return;
      }
    }
  }

  collectLeaf(leaf) {
    leaf.collect();
    this.inventory.herbs = (this.inventory.herbs || 0) + 1;
    this.score += 50;
    window.fantasyAudio.playPickup();
    this.spawnBurst(leaf.x, leaf.y - 8, '#62f589');
    this.addFloatingText(leaf.x, leaf.y - 28, '+1 Moonleaf 🌿 (+50)', '#84ffb0');
    this.showToast('Collected Moonleaf Herbs near the street shop!');
    this.renderInventoryHUD(true);
    this.updateHUDStats();
  }

  executeStallTrade(stall) {
    const owned = this.inventory[stall.giveItem] || 0;
    if (owned < stall.giveCount) {
      window.fantasyAudio.playTradeFail();
      const neededName = window.ITEMS[stall.giveItem].name;
      this.showToast(`Need ${stall.giveCount}x ${neededName} for ${stall.name}!`);
      this.addFloatingText(stall.x, stall.y - 42, 'Missing Item!', '#ff7676');
      return;
    }

    this.inventory[stall.giveItem] -= stall.giveCount;
    if (this.inventory[stall.giveItem] <= 0) delete this.inventory[stall.giveItem];

    this.inventory[stall.getItem] = (this.inventory[stall.getItem] || 0) + stall.getCount;
    stall.tradeFlash = 1.0;

    if (stall.isTrap) {
      window.fantasyAudio.playTradeFail();
      this.score = Math.max(0, this.score - 100);
      this.spawnBurst(stall.x, stall.y - 10, '#ff6666');
      this.addFloatingText(stall.x, stall.y - 46, 'Crooked Trade! -100', '#ff7a7a');
      this.showToast(`Tricked! Received ${window.ITEMS[stall.getItem].name}!`);
    } else {
      window.fantasyAudio.playTradeSuccess();
      const pts = stall.isGoal ? 1000 : 250;
      this.score += pts;
      this.spawnBurst(stall.x, stall.y - 10, window.ITEMS[stall.getItem].color);
      this.addFloatingText(stall.x, stall.y - 46, `+${stall.getCount} ${window.ITEMS[stall.getItem].icon} (+${pts})`, '#8cffb3');
      this.showToast(`Traded for ${window.ITEMS[stall.getItem].name}!`);
    }

    this.renderInventoryHUD(true);
    this.updateHUDStats();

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
      this.elModalSubtitle.textContent = 'You mastered the Goblin Market streets!';
      this.elModalBody.innerHTML = `<p>You unlocked the <b>Astral Amulet</b> from the Goblin Elder! Next up: Level 2 with shifting arcane walls and a tight countdown.</p>`;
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
      this.elModalBody.innerHTML = `<p>You navigated shifting street barriers, gathered herbs by the shops, and claimed the <b>Astral Amulet</b> on Hard Mode!</p>`;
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
    this.elModalBody.innerHTML = `<p>Twilight mist swept over the Goblin Market before you could obtain the <b>Astral Amulet</b>. Try another route!</p>`;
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
    this.floatingTexts.push({ x, y, text, color, life: 1.35 });
  }

  showToast(msg) {
    this.elToast.textContent = msg;
    this.elToast.classList.remove('hidden');
    this.toastTimer = 3.4;
  }

  renderInventoryHUD(pulse = false) {
    this.elInventory.innerHTML = '';
    const entries = Object.entries(this.inventory).filter(([, c]) => c > 0);
    for (let i = 0; i < 5; i++) {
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

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.updateHUDStats();
      this.handleLose();
      return;
    }
    this.updateHUDStats();

    if (this.level === 2) {
      this.shiftTimer -= dt;
      if (this.shiftTimer <= 2.5 && !this.shiftWarned) {
        this.shiftWarned = true;
        window.fantasyAudio.playShiftWarning();
        this.showToast('Arcane street barriers shifting soon!');
      }
      if (this.shiftTimer <= 0) {
        this.shiftTimer = this.shiftInterval;
        this.shiftWarned = false;
        this.shiftIndex = (this.shiftIndex + 1) % this.world.shiftLayouts.length;
        window.fantasyAudio.playGeometryShift();
        this.resolvePlayerOverlap();
      }
    }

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

    for (const leaf of this.leaves) leaf.update(dt);
    for (const s of this.stalls) {
      const near = Math.hypot(this.player.x - s.x, this.player.y - s.y) <= s.interactRadius;
      s.update(dt, near);
    }
    for (const p of this.livingPersons) p.update(dt);
  }

  collidesAt(x, y) {
    const r = this.player.r;
    if (x < 32 + r || x > this.canvas.width - 32 - r || y < 145 + r || y > this.canvas.height - 32 - r) {
      return true;
    }
    for (const s of this.stalls) {
      const c = s.getCollider();
      if (this.circleRectCollide(x, y, r, c.x, c.y, c.w, c.h)) return true;
    }
    for (const shop of this.world.streetShops) {
      if (this.circleRectCollide(x, y, r, shop.x - shop.w / 2 + 8, shop.y - shop.h / 2 + 16, shop.w - 16, shop.h - 14)) {
        return true;
      }
    }
    for (const p of this.world.staticProps) {
      if (Math.hypot(x - p.x, y - p.y) < r + p.r * 0.72) return true;
    }
    for (const obs of this.getActiveObstacles()) {
      if (this.circleRectCollide(x, y, r, obs.x, obs.y, obs.w, obs.h)) return true;
    }
    return false;
  }

  resolvePlayerOverlap() {
    if (!this.collidesAt(this.player.x, this.player.y)) return;
    for (let dist = 16; dist <= 170; dist += 16) {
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

  // Anime-style Adventurer matching the reference image (spiky brown hair, green tunic, scroll pack, ledger)
  drawPlayer(ctx) {
    const p = this.player;
    const hop = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 4 : Math.sin(this.globalTime * 3) * 1.2;

    ctx.save();
    ctx.translate(p.x, p.y - hop);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 19 + hop, 16, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Large Adventurer Backpack + Rolled Parchment Scrolls
    ctx.fillStyle = '#7d4d28';
    this.world.roundRect(ctx, -p.facing * 13 - 6, -9, 12, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#26140c';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#efe0c0';
    ctx.fillRect(-p.facing * 15 - 5, -15, 10, 6);
    ctx.strokeRect(-p.facing * 15 - 5, -15, 10, 6);

    // Boots
    ctx.fillStyle = '#472c1a';
    ctx.fillRect(-7, 13, 6, 6);
    ctx.fillRect(1, 13, 6, 6);

    // Green Tunic + Beige Collar
    ctx.fillStyle = '#2e7d5a';
    ctx.beginPath();
    ctx.moveTo(-12, 15);
    ctx.lineTo(-9, -4);
    ctx.lineTo(9, -4);
    ctx.lineTo(12, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red-brown scarf
    ctx.fillStyle = '#bd4740';
    ctx.fillRect(-8, -6, 16, 5);
    ctx.strokeRect(-8, -6, 16, 5);

    // Open Trade Ledger when idle
    if (!p.moving) {
      ctx.fillStyle = '#f5e8cc';
      ctx.fillRect(p.facing * 6 - 4, 2, 9, 8);
      ctx.strokeRect(p.facing * 6 - 4, 2, 9, 8);
    }

    // Anime Face
    ctx.fillStyle = '#fad0b6';
    ctx.beginPath();
    ctx.arc(0, -15, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spiky Anime Brown Hair
    ctx.fillStyle = '#754626';
    ctx.beginPath();
    ctx.arc(0, -18, 12.5, Math.PI * 0.88, Math.PI * 2.12);
    ctx.lineTo(14, -22);
    ctx.lineTo(7, -26);
    ctx.lineTo(2, -31);
    ctx.lineTo(-4, -27);
    ctx.lineTo(-12, -23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Expressive Anime Eyes with white gleam
    ctx.fillStyle = '#1f1512';
    ctx.beginPath();
    ctx.arc(p.facing * 2.5 - 3.5, -14, 2.3, 0, Math.PI * 2);
    ctx.arc(p.facing * 2.5 + 3.5, -14, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.facing * 2.5 - 4.2, -14.8, 0.9, 0, Math.PI * 2);
    ctx.arc(p.facing * 2.5 + 2.8, -14.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Anime Streets, Cottages & String Lights
    this.world.drawBackdrop(ctx, this.globalTime, this.level);

    // 2. Depth-sorted ("Stacked") Drawables
    const drawables = [];

    for (const prop of this.world.staticProps) {
      drawables.push({
        sortY: prop.y,
        draw: () => this.world.drawProp(ctx, prop, this.globalTime),
      });
    }

    for (const shop of this.world.streetShops) {
      const near = this.state === 'playing' && Math.hypot(this.player.x - shop.x, this.player.y - shop.y) <= shop.interactRadius;
      drawables.push({
        sortY: shop.y + shop.h / 2,
        draw: () => this.world.drawStreetShop(ctx, shop, this.globalTime, near),
      });
    }

    for (const leaf of this.leaves) {
      const near = this.state === 'playing' && Math.hypot(this.player.x - leaf.x, this.player.y - leaf.y) <= 68;
      drawables.push({
        sortY: leaf.y + 4,
        draw: () => leaf.draw(ctx, this.globalTime, near),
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

    for (const person of this.livingPersons) {
      const near = this.state === 'playing' && Math.hypot(this.player.x - person.x, this.player.y - person.y) <= 68;
      drawables.push({
        sortY: person.y + 15,
        draw: () => person.draw(ctx, this.globalTime, near),
      });
    }

    drawables.push({
      sortY: this.player.y + 17,
      draw: () => this.drawPlayer(ctx),
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawables) {
      item.draw();
    }

    // 3. Foreground Crowd, Magical Fireflies, Bursts & Floating Texts
    this.world.drawForegroundCrowd(ctx, this.globalTime);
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

    // Level 2 Shift Countdown Bar
    if (this.level === 2 && this.state === 'playing') {
      ctx.save();
      const barW = 190;
      const bx = this.canvas.width / 2 - barW / 2;
      const by = 14;
      const ratio = Math.max(0, this.shiftTimer / this.shiftInterval);

      ctx.fillStyle = 'rgba(22, 12, 32, 0.88)';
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
