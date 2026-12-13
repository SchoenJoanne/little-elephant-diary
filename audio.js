/* =========================================================
   《小象成长记》纯本地 Web Audio 音效 + 中文语音朗读模块
   ========================================================= */
(function (global) {
  'use strict';

  const SoundEngine = {
    enabled: true,
    ctx: null,
    lullabyTimer: null,

    ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    tone(freq, duration = 0.14, type = 'sine', gainPeak = 0.16, delay = 0, freqEnd = null) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    playPop(pitchOffset = 0) {
      const base = 420 + pitchOffset * 55;
      this.tone(base, 0.09, 'sine', 0.18, 0, base * 1.65);
    },

    playGulp() {
      this.tone(280, 0.11, 'sine', 0.16, 0, 440);
      this.tone(360, 0.1, 'triangle', 0.12, 0.1, 520);
    },

    playGiggle() {
      this.tone(523, 0.08, 'triangle', 0.15, 0);
      this.tone(659, 0.08, 'triangle', 0.15, 0.08);
      this.tone(784, 0.12, 'triangle', 0.15, 0.16);
    },

    playClick() {
      this.tone(540, 0.055, 'triangle', 0.11, 0, 620);
    },

    playCorrect() {
      this.tone(523.25, 0.11, 'triangle', 0.17, 0);
      this.tone(659.25, 0.11, 'triangle', 0.17, 0.09);
      this.tone(783.99, 0.16, 'triangle', 0.19, 0.18);
      this.tone(1046.5, 0.24, 'sine', 0.17, 0.28);
    },

    playGentleTry() {
      this.tone(340, 0.14, 'sine', 0.12, 0, 290);
      this.tone(290, 0.16, 'sine', 0.1, 0.13, 260);
    },

    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
      const durs = [0.11, 0.11, 0.12, 0.18, 0.12, 0.38];
      notes.forEach((f, i) => {
        this.tone(f, durs[i], 'triangle', 0.2, times[i]);
      });
    },

    playRattle() {
      for (let i = 0; i < 4; i++) {
        this.tone(740 + (i % 2) * 240, 0.05, 'square', 0.045, i * 0.065);
      }
    },

    playBlockDrop(level = 1) {
      const scale = [392, 440, 493.88, 523.25, 587.33, 659.25];
      const f = scale[(level - 1) % scale.length];
      this.tone(f, 0.14, 'triangle', 0.18, 0, f * 1.05);
    },

    playLullaby() {
      this.stopLullaby();
      if (!this.enabled) return;
      // 《小星星》温柔八音盒版
      const melody = [
        [261.6, 0.35], [261.6, 0.35], [392.0, 0.35], [392.0, 0.35],
        [440.0, 0.35], [440.0, 0.35], [392.0, 0.65],
        [349.2, 0.35], [349.2, 0.35], [329.6, 0.35], [329.6, 0.35],
        [293.7, 0.35], [293.7, 0.35], [261.6, 0.7]
      ];
      let offset = 0;
      melody.forEach(([freq, dur]) => {
        this.tone(freq * 2, dur * 0.92, 'sine', 0.085, offset);
        offset += dur;
      });
    },

    stopLullaby() {
      if (this.lullabyTimer) {
        clearTimeout(this.lullabyTimer);
        this.lullabyTimer = null;
      }
    },

    speak(text) {
      if (!this.enabled) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';
        utter.rate = 0.88;
        utter.pitch = 1.15;
        utter.volume = 1;
        window.speechSynthesis.speak(utter);
      } catch (e) {
        // 静默降级
      }
    }
  };

  global.SoundEngine = SoundEngine;
})(window);
