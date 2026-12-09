// Synthesized fantasy sound effects using Web Audio API (zero external assets needed)
class FantasyAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration, type = 'sine', volume = 0.14, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTradeSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.15, null, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.15, null, 0.07);
    this.playTone(783.99, 0.22, 'sine', 0.16, null, 0.14);
  }

  playTradeFail() {
    this.playTone(220, 0.14, 'sawtooth', 0.09, 170, 0);
    this.playTone(165, 0.2, 'sawtooth', 0.09, 120, 0.1);
  }

  playPickup() {
    this.playTone(587.33, 0.1, 'sine', 0.12, 880, 0);
  }

  playShiftWarning() {
    this.playTone(310, 0.18, 'triangle', 0.1, 260, 0);
  }

  playGeometryShift() {
    this.playTone(110, 0.35, 'sawtooth', 0.12, 65, 0);
    this.playTone(220, 0.28, 'triangle', 0.1, 140, 0.05);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.32, 'triangle', 0.16, null, idx * 0.1);
    });
  }

  playLose() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.3, 'sawtooth', 0.1, null, idx * 0.13);
    });
  }
}

window.fantasyAudio = new FantasyAudio();
