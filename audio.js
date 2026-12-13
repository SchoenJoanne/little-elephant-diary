/* =========================================================
   《小象成长记》纯本地 Web Audio 音效 + 儿童友好中文语音朗读模块
   ========================================================= */
(function (global) {
  'use strict';

  const SoundEngine = {
    enabled: true,
    ctx: null,
    notes: new Set(),
    melody: new Set(),
    zhVoice: null,
    unlocked: false,
    onSpeakStateChange: null,

    initVoices() {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const pick = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        if (!voices.length) return;
        const mandarin = voices.filter(v => /^zh[-_](CN|Hans)/i.test(v.lang));
        this.zhVoice = mandarin.find(v => /晓双|Xiaoshuang|晓悠|Xiaoyou/i.test(v.name))
          || mandarin.find(v => /Xiaoyi|晓伊|Xiaoxiao|Ting|普通话/i.test(v.name))
          || mandarin[0] || null;
      };
      pick();
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = pick;
      }
    },

    unlock() {
      if (this.unlocked) { this.ensureCtx(); return; }
      this.unlocked = true;
      this.ensureCtx();
      this.initVoices();
    },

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
      this.notes.add(osc);
      osc.onended = () => { this.notes.delete(osc); this.melody.delete(osc); };
      osc.start(now);
      osc.stop(now + duration + 0.02);
      return osc;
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
      const melody = [
        [261.6, 0.35], [261.6, 0.35], [392.0, 0.35], [392.0, 0.35],
        [440.0, 0.35], [440.0, 0.35], [392.0, 0.65],
        [349.2, 0.35], [349.2, 0.35], [329.6, 0.35], [329.6, 0.35],
        [293.7, 0.35], [293.7, 0.35], [261.6, 0.7]
      ];
      let offset = 0;
      melody.forEach(([freq, dur]) => {
        const note = this.tone(freq * 2, dur * 0.92, 'sine', 0.085, offset);
        if (note) this.melody.add(note);
        offset += dur;
      });
    },

    stopLullaby() {
      for (const note of this.melody) note.stop();
      this.melody.clear();
    },

    silence() {
      this.stopSpeak();
      for (const note of this.notes) note.stop();
      this.notes.clear();
      this.melody.clear();
    },

    /**
     * 清理表情符号与冗余符号，避免语音朗读出奇怪的图标名称
     */
    cleanForSpeech(raw) {
      if (!raw) return '';
      return String(raw)
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
        .replace(/[【】「」\[\]★☆➜]/g, ' ')
        .replace(/\(\s*当前.*?\)/g, '')
        .replace(/第\s*(\d+)\s*\/\s*(\d+)\s*轮/g, '第$1轮，共$2轮')
        .replace(/\s+/g, ' ')
        .trim();
    },

    // 优先播放随游戏提供的普通话童声。整句匹配，不上传玩家数据。
    clipFor(text) {
      const key = this.cleanForSpeech(text)
        .replace(/（[^）]*）/g, '').replace(/——/g, '，').replace(/\s/g, '');
      const clips = global.ElephantVoices || {};
      return clips[key] || clips[key.replace(/！$/, '')];
    },

    stopSpeak() {
      this.currentLine?.cancel?.();
      this.currentLine = null;
      if (this.source) {
        this.source.onended = null;
        this.source.stop();
        this.source = null;
      }
      if (this.utterance) {
        this.utterance = null;
        global.speechSynthesis?.cancel();
      }
      this.onSpeakStateChange?.(false);
    },

    speak(text, next = '') {
      this.stopSpeak();
      if (!this.enabled || !text) return;
      const line = {};
      this.currentLine = line;
      this.playLine(line, text, next);
    },

    async playLine(line, text, next) {
      const active = () => this.currentLine === line && this.enabled;
      const finish = () => {
        if (!active()) return;
        this.source = this.utterance = null;
        if (next) { this.playLine(line, next); return; }
        this.currentLine = null;
        this.onSpeakStateChange?.(false);
      };
      const url = this.clipFor(text);
      if (url) {
        const controller = new AbortController();
        line.cancel = () => controller.abort();
        const timer = setTimeout(line.cancel, 4500);
        try {
          const ctx = this.ensureCtx();
          const response = await fetch(url, {signal: controller.signal});
          if (!response.ok) throw new Error('audio unavailable');
          const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
          if (!active()) return;
          if (ctx.state !== 'running') throw new Error('audio suspended');
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.onended = finish;
          source.start();
          this.source = source;
          this.onSpeakStateChange?.(true);
          return;
        } catch {
          if (!active()) return;
        } finally {
          clearTimeout(timer);
          line.cancel = null;
        }
      }
      // 首次联网较慢、资源缺失或设备不支持解码时保留系统朗读。
      try {
        const utter = new SpeechSynthesisUtterance(this.cleanForSpeech(text));
        utter.lang = 'zh-CN';
        if (this.zhVoice) utter.voice = this.zhVoice;
        utter.rate = 0.92;
        utter.pitch = 1.32;
        utter.onstart = () => { if (active()) this.onSpeakStateChange?.(true); };
        utter.onend = utter.onerror = finish;
        this.utterance = utter;
        global.speechSynthesis.speak(utter);
      } catch { finish(); }
    }
  };

  global.addEventListener('pagehide', () => SoundEngine.silence());
  SoundEngine.initVoices();
  global.SoundEngine = SoundEngine;
})(window);
