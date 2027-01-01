/**
 * MÙA MỚI CỦA KHU VƯỜN NHỎ · 01/01/2027 (NĂM ĐINH MÙI)
 * - Default Music: Giai Điệu Xuân Việt (Vietnamese D-major pentatonic Đàn Tranh + spring bells)
 * - Alternate Music: A Thousand Years (MP3 synced via sessionStorage)
 * - 42-second Interactive 5-Scene Short Film: Year-End → Sky Lanterns → 00:00 → Fireworks → Sunrise
 * - Global sparkle fireworks overlay, 2026→2027 choices, Chapter 3 lanterns, 4 seasons,
 *   wax-sealed handwritten letter, and accessible Lightbox album.
 */

(() => {
  'use strict';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const statusEl = document.querySelector('[data-ny-status]');
  const announce = (msg) => {
    if (statusEl) statusEl.textContent = msg;
  };

  const safeStorageGet = (storage, key, fallback) => {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const safeStorageSet = (storage, key, value) => {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch (_) {
      /* Storage is optional in private browsing. */
    }
  };

  // --- 1. Shared AudioContext & Vietnamese Đàn Tranh Synthesis ---
  let sharedCtx = null;
  const getAudioCtx = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!sharedCtx) sharedCtx = new AudioCtx();
      if (sharedCtx.state === 'suspended') {
        void sharedCtx.resume().catch(() => {});
      }
      return sharedCtx;
    } catch (_) {
      return null;
    }
  };

  // Crisp warm Vietnamese zither (Đàn Tranh) pluck with optional "luyến" grace slide
  const playDanTranhNote = (freq, startTime, duration = 0.72, volume = 0.088, slideFrom = null) => {
    const ctx = sharedCtx;
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const osc2Gain = ctx.createGain();
    const osc3Gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc3.type = 'sine';

    if (slideFrom && slideFrom > 0) {
      osc1.frequency.setValueAtTime(slideFrom, startTime);
      osc1.frequency.exponentialRampToValueAtTime(freq, startTime + 0.065);
      osc2.frequency.setValueAtTime(slideFrom * 2, startTime);
      osc2.frequency.exponentialRampToValueAtTime(freq * 2, startTime + 0.065);
      osc3.frequency.setValueAtTime(slideFrom * 3, startTime);
      osc3.frequency.exponentialRampToValueAtTime(freq * 3, startTime + 0.065);
    } else {
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      osc3.frequency.setValueAtTime(freq * 3, startTime);
    }

    osc2Gain.gain.setValueAtTime(0.24, startTime);
    osc3Gain.gain.setValueAtTime(0.08, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4800, startTime);
    filter.frequency.exponentialRampToValueAtTime(1250, startTime + Math.min(duration, 0.52));

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    osc3.connect(osc3Gain);
    osc3Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    const stopAt = startTime + duration + 0.05;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  };

  const playSpringBell = (freq, startTime, duration = 1.05, volume = 0.045) => {
    const ctx = sharedCtx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  };

  const playChordChime = (freqs, step = 0.09, vol = 0.068, dur = 1.0) => {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const base = ctx.currentTime + 0.01;
      freqs.forEach((f, idx) => playDanTranhNote(f, base + idx * step, dur, vol));
    } catch (_) {
      /* Audio is decorative only. */
    }
  };

  const playLanternChime = (stepIdx = 0) => {
    const scale = [
      [587.33, 739.99, 880.0],
      [659.25, 880.0, 987.77],
      [739.99, 880.0, 1174.66],
      [587.33, 739.99, 880.0, 1174.66]
    ];
    playChordChime(scale[stepIdx % scale.length], 0.09, 0.065, 1.25);
  };
  const playFireworkSparkle = () => playChordChime([880.0, 1174.66, 1318.51, 1479.98], 0.06, 0.042, 0.9);
  const playSeasonChime = (idx = 0) => {
    const notes = [587.33, 659.25, 739.99, 880.0];
    const root = notes[idx % notes.length];
    playChordChime([root, root * 1.25], 0.08, 0.06, 1.0);
  };

  // --- 1b. Realistic Stereo-Panned Fireworks SFX Engine (with Limiter) ---
  const sfxToggles = [...document.querySelectorAll('[data-ny-sfx-toggle]')];
  const sfxLabels = [...document.querySelectorAll('[data-ny-sfx-label]')];
  const nyAudioStats = { launches: 0, bursts: 0, miniBursts: 0, bells: 0 };
  window.__nyAudioStats = nyAudioStats;

  const FireworksSFX = (() => {
    let enabled = true;
    let sfxMaster = null;
    let compressor = null;
    let whiteBuf = null;
    let brownBuf = null;
    let lastLaunchMs = 0;
    let lastBurstMs = 0;

    const ensureGraph = () => {
      const ctx = getAudioCtx();
      if (!ctx) return null;
      if (!sfxMaster || sfxMaster.context !== ctx) {
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, ctx.currentTime);
        compressor.knee.setValueAtTime(16, ctx.currentTime);
        compressor.ratio.setValueAtTime(6, ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, ctx.currentTime);
        compressor.release.setValueAtTime(0.16, ctx.currentTime);

        sfxMaster = ctx.createGain();
        sfxMaster.gain.setValueAtTime(0.88, ctx.currentTime);
        sfxMaster.connect(compressor);
        compressor.connect(ctx.destination);
      }
      if (!whiteBuf || whiteBuf.sampleRate !== ctx.sampleRate) {
        const len = Math.floor(ctx.sampleRate * 2.5);
        whiteBuf = ctx.createBuffer(2, len, ctx.sampleRate);
        brownBuf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const wData = whiteBuf.getChannelData(ch);
          const bData = brownBuf.getChannelData(ch);
          let last = 0;
          for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            wData[i] = w;
            last = (last + 0.032 * w) / 1.032;
            bData[i] = Math.max(-1, Math.min(1, last * 3.1));
          }
        }
      }
      return ctx;
    };

    const connectPanned = (ctx, node, xNorm = 0.5) => {
      const clamped = Math.max(-0.8, Math.min(0.8, (xNorm - 0.5) * 1.6));
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(clamped, ctx.currentTime);
        node.connect(panner);
        panner.connect(sfxMaster);
      } else {
        node.connect(sfxMaster);
      }
    };

    const updateUI = () => {
      sfxToggles.forEach((btn) => btn.setAttribute('aria-pressed', String(enabled)));
      sfxLabels.forEach((el) => { el.textContent = enabled ? 'Tiếng pháo' : 'Tắt tiếng pháo'; });
    };

    const canPlay = (force = false) => {
      if (!enabled || document.hidden) return false;
      if (force) return true;
      return Boolean(sharedCtx && sharedCtx.state === 'running');
    };

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        updateUI();
        if (enabled) {
          ensureGraph();
          this.playMiniBurst(0.5, true);
          announce('Đã bật tiếng pháo hoa.');
        } else {
          announce('Đã tắt tiếng pháo hoa.');
        }
      },
      prime() {
        if (enabled) ensureGraph();
      },
      updateUI,
      playLaunch(xNorm = 0.5) {
        if (!canPlay()) return;
        const nowMs = performance.now();
        if (nowMs - lastLaunchMs < 130) return;
        lastLaunchMs = nowMs;
        try {
          const ctx = ensureGraph();
          if (!ctx || !whiteBuf) return;
          nyAudioStats.launches += 1;
          const now = ctx.currentTime;

          // Rising whoosh noise
          const noise = ctx.createBufferSource();
          noise.buffer = whiteBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.setValueAtTime(2.6, now);
          bp.frequency.setValueAtTime(560, now);
          bp.frequency.exponentialRampToValueAtTime(2350, now + 0.34);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, now);
          ng.gain.linearRampToValueAtTime(0.065, now + 0.08);
          ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.39);
          noise.connect(bp);
          bp.connect(ng);
          connectPanned(ctx, ng, xNorm);
          noise.start(now, Math.random() * 1.2, 0.42);

          // Delicate rocket whistle sweep
          const osc = ctx.createOscillator();
          const wg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1320 + Math.random() * 240, now);
          osc.frequency.exponentialRampToValueAtTime(2280 + Math.random() * 220, now + 0.22);
          osc.frequency.exponentialRampToValueAtTime(1680, now + 0.36);
          wg.gain.setValueAtTime(0.0001, now);
          wg.gain.linearRampToValueAtTime(0.024, now + 0.045);
          wg.gain.exponentialRampToValueAtTime(0.0006, now + 0.36);
          osc.connect(wg);
          connectPanned(ctx, wg, xNorm);
          osc.start(now);
          osc.stop(now + 0.38);
        } catch (_) {}
      },
      playBurst(xNorm = 0.5, style = 'cluster', isFinale = false) {
        if (!canPlay()) return;
        const nowMs = performance.now();
        if (!isFinale && nowMs - lastBurstMs < 85) return;
        lastBurstMs = nowMs;
        try {
          const ctx = ensureGraph();
          if (!ctx || !whiteBuf || !brownBuf) return;
          nyAudioStats.bursts += 1;
          const now = ctx.currentTime;
          const heavy = ['cluster', 'brocade-crown', 'willow'].includes(style) || isFinale;
          const boomScale = heavy ? 1.0 : 0.78;
          const decay = heavy ? 1.18 : 0.78;

          // 1. Sub-bass chest thump
          const sub = ctx.createOscillator();
          const subG = ctx.createGain();
          sub.type = 'sine';
          sub.frequency.setValueAtTime(heavy ? 136 : 122, now);
          sub.frequency.exponentialRampToValueAtTime(34, now + 0.34);
          subG.gain.setValueAtTime(0.0001, now);
          subG.gain.linearRampToValueAtTime(0.42 * boomScale, now + 0.008);
          subG.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
          sub.connect(subG);
          connectPanned(ctx, subG, xNorm);
          sub.start(now);
          sub.stop(now + 0.4);

          // 2. Explosive low-pass brown noise boom
          const boom = ctx.createBufferSource();
          boom.buffer = brownBuf;
          const blp = ctx.createBiquadFilter();
          blp.type = 'lowpass';
          blp.frequency.setValueAtTime(heavy ? 1480 : 1220, now);
          blp.frequency.exponentialRampToValueAtTime(135, now + decay);
          const bg = ctx.createGain();
          bg.gain.setValueAtTime(0.0001, now);
          bg.gain.linearRampToValueAtTime(0.55 * boomScale, now + 0.012);
          bg.gain.exponentialRampToValueAtTime(0.001, now + decay);
          boom.connect(blp);
          blp.connect(bg);
          connectPanned(ctx, bg, xNorm);
          boom.start(now, Math.random() * 0.9, decay + 0.05);

          // 3. Distant lake-echo rolling rumble
          const echo = ctx.createBufferSource();
          echo.buffer = brownBuf;
          const elp = ctx.createBiquadFilter();
          elp.type = 'lowpass';
          elp.frequency.setValueAtTime(320, now + 0.14);
          elp.frequency.exponentialRampToValueAtTime(95, now + decay + 0.65);
          const eg = ctx.createGain();
          eg.gain.setValueAtTime(0.0001, now + 0.14);
          eg.gain.linearRampToValueAtTime(0.18 * boomScale, now + 0.24);
          eg.gain.exponentialRampToValueAtTime(0.0008, now + decay + 0.65);
          echo.connect(elp);
          elp.connect(eg);
          connectPanned(ctx, eg, 0.5 + (xNorm - 0.5) * 0.4);
          echo.start(now + 0.14, Math.random() * 0.7, decay + 0.55);

          // 4. Sparkling starburst crackle & golden glitter sizzle
          const crackleCount = heavy ? 12 : 7;
          for (let i = 0; i < crackleCount; i++) {
            const offset = 0.09 + Math.random() * (heavy ? 0.62 : 0.42);
            const crack = ctx.createBufferSource();
            crack.buffer = whiteBuf;
            const hp = ctx.createBiquadFilter();
            hp.type = 'bandpass';
            hp.Q.setValueAtTime(1.8 + Math.random() * 1.4, now + offset);
            hp.frequency.setValueAtTime(2400 + Math.random() * 4400, now + offset);
            const cg = ctx.createGain();
            cg.gain.setValueAtTime(0.0001, now + offset);
            cg.gain.linearRampToValueAtTime(0.075 + Math.random() * 0.055, now + offset + 0.004);
            cg.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.045 + Math.random() * 0.04);
            crack.connect(hp);
            hp.connect(cg);
            connectPanned(ctx, cg, Math.max(0.05, Math.min(0.95, xNorm + (Math.random() - 0.5) * 0.35)));
            crack.start(now + offset, Math.random() * 1.8, 0.1);
          }

          // 5. Soft magical shimmer chord on heart / double-ring blooms
          if (style === 'heart' || style === 'double-ring') {
            [880.0, 1174.66, 1479.98].forEach((f, idx) => playSpringBell(f, now + 0.05 + idx * 0.05, 0.9, 0.02));
          }
        } catch (_) {}
      },
      playMiniBurst(xNorm = 0.5, force = false) {
        if (!canPlay(force)) return;
        try {
          const ctx = ensureGraph();
          if (!ctx || !whiteBuf) return;
          nyAudioStats.miniBursts += 1;
          const now = ctx.currentTime;
          const src = ctx.createBufferSource();
          src.buffer = whiteBuf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.setValueAtTime(1.2, now);
          bp.frequency.setValueAtTime(1850 + Math.random() * 950, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.14, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
          src.connect(bp);
          bp.connect(g);
          connectPanned(ctx, g, xNorm);
          src.start(now, Math.random() * 1.6, 0.16);
        } catch (_) {}
      },
      playLanternLift(xNorm = 0.5) {
        if (!canPlay()) return;
        try {
          const ctx = ensureGraph();
          if (!ctx || !whiteBuf) return;
          const now = ctx.currentTime;
          const src = ctx.createBufferSource();
          src.buffer = whiteBuf;
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(420, now);
          lp.frequency.exponentialRampToValueAtTime(980, now + 0.35);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.032, now + 0.14);
          g.gain.exponentialRampToValueAtTime(0.0006, now + 0.55);
          src.connect(lp);
          lp.connect(g);
          connectPanned(ctx, g, xNorm);
          src.start(now, Math.random() * 1.1, 0.6);
        } catch (_) {}
      },
      playBell(isMidnight = false) {
        if (!canPlay()) return;
        try {
          const ctx = ensureGraph();
          if (!ctx) return;
          nyAudioStats.bells += 1;
          const now = ctx.currentTime + 0.01;
          const freqs = isMidnight ? [293.66, 440.0, 587.33, 739.99, 880.0] : [587.33];
          freqs.forEach((baseFreq, i) => {
            const start = now + (isMidnight ? i * 0.055 : 0);
            const partials = [[1.0, 0.085, 2.2], [2.0, 0.036, 1.4], [2.76, 0.022, 1.0], [4.07, 0.012, 0.65]];
            partials.forEach(([ratio, vol, dur]) => {
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(baseFreq * ratio, start);
              g.gain.setValueAtTime(0.0001, start);
              g.gain.linearRampToValueAtTime(isMidnight ? vol * 0.78 : vol, start + 0.008);
              g.gain.exponentialRampToValueAtTime(0.0005, start + dur);
              osc.connect(g);
              connectPanned(ctx, g, 0.5 + (i - 2) * 0.1);
              osc.start(start);
              osc.stop(start + dur + 0.05);
            });
          });
        } catch (_) {}
      }
    };
  })();

  sfxToggles.forEach((btn) => btn.addEventListener('click', () => FireworksSFX.toggle()));
  FireworksSFX.updateUI();

  const playCountdownBell = (isMidnight = false) => FireworksSFX.playBell(isMidnight);

  // --- 2. Dual MP3 Audio Engine: Khúc Đêm Giao Thừa 2027 ⇄ A Thousand Years ---
  const newYearSong = document.getElementById('newYearSong');
  const song = document.getElementById('momentSong');
  const musicToggles = [...document.querySelectorAll('[data-ny-music-toggle]')];
  const musicLabels = [...document.querySelectorAll('[data-ny-music-label]')];
  const trackSwitches = [...document.querySelectorAll('[data-ny-track-switch]')];
  const trackSwitchShorts = [...document.querySelectorAll('[data-ny-track-switch-short]')];
  const trackNames = [...document.querySelectorAll('[data-ny-track-name]')];
  const trackSubtitles = [...document.querySelectorAll('[data-ny-track-subtitle]')];
  const musicHints = [...document.querySelectorAll('[data-ny-music-hint]')];

  const MUSIC_POS_KEY = 'nhi-a-thousand-years-position';
  const savedSongPos = safeStorageGet(sessionStorage, MUSIC_POS_KEY, null);
  let lastSavedPos = 0;
  let userPausedMusic = false;
  let manualTrackOverrideInScene = false;
  let getCurrentFilmTime = () => 0;

  const NY_TARGET_VOL = 0.58;
  const TY_TARGET_VOL = 0.4;
  if (newYearSong) newYearSong.volume = NY_TARGET_VOL;
  if (song) song.volume = TY_TARGET_VOL;

  const fadeAudio = (el, targetVol, durationMs = 280, onDone = null) => {
    if (!el) {
      if (onDone) onDone();
      return;
    }
    const startVol = el.volume;
    const startTs = performance.now();
    const step = (ts) => {
      const p = Math.min(1, (ts - startTs) / durationMs);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * p));
      if (p < 1) requestAnimationFrame(step);
      else if (onDone) onDone();
    };
    requestAnimationFrame(step);
  };

  const AudioController = {
    mode: 'new-year', // 'new-year' (dem-giao-thua-2027.mp3) | 'thousand-years' (a-thousand-years.mp3)
    isPlaying: false,

    getActiveEl() {
      return this.mode === 'new-year' ? newYearSong : song;
    },

    rememberSongTime() {
      if (!song || !Number.isFinite(song.currentTime)) return;
      safeStorageSet(sessionStorage, MUSIC_POS_KEY, { time: song.currentTime });
    },

    updateUI() {
      document.body.classList.toggle('music-playing', this.isPlaying);
      musicToggles.forEach((btn) => btn.setAttribute('aria-pressed', String(this.isPlaying)));
      musicLabels.forEach((el) => { el.textContent = this.isPlaying ? 'Tắt nhạc' : 'Bật nhạc'; });
      const isNY = this.mode === 'new-year';
      document.querySelectorAll('[data-ny-audio-cta-label]').forEach((el) => {
        el.textContent = this.isPlaying ? (isNY ? 'Đang phát' : '1000 Yrs') : 'Nhạc Giao Thừa';
      });
      trackNames.forEach((el) => { el.textContent = isNY ? 'Khúc Đêm Giao Thừa 2027' : 'A Thousand Years'; });
      trackSubtitles.forEach((el) => {
        el.textContent = isNY
          ? 'Hòa tấu Xuân · Piano, Đàn Tranh, Sáo Trúc & Pháo Hoa'
          : 'Piano & Cello · Dành riêng cho em';
      });
      trackSwitches.forEach((btn) => {
        if (btn.id === 'nyTrackSwitchBtn') {
          btn.title = isNY ? 'Đổi sang A Thousand Years' : 'Đổi sang Khúc Đêm Giao Thừa 2027';
        } else if (!btn.querySelector('[data-ny-track-switch-short]')) {
          btn.textContent = isNY ? 'Đổi sang A Thousand Years' : 'Đổi sang Nhạc Giao Thừa';
        }
      });
      trackSwitchShorts.forEach((el) => { el.textContent = isNY ? 'Nhạc Giao Thừa' : '1000 Yrs'; });
      if (this.isPlaying) musicHints.forEach((h) => { h.hidden = true; });
    },

    syncToFilmTime(filmSec = 0) {
      if (!newYearSong || this.mode !== 'new-year') return;
      if (!Number.isFinite(filmSec) || newYearSong.readyState < 1 || !Number.isFinite(newYearSong.duration)) return;
      const target = Math.max(0, Math.min(newYearSong.duration - 0.1, filmSec % newYearSong.duration));
      if (Math.abs(newYearSong.currentTime - target) > 1.2) {
        try { newYearSong.currentTime = target; } catch (_) {}
      }
    },

    async playTrack(mode, syncFilmSec = null) {
      const targetEl = mode === 'new-year' ? newYearSong : song;
      const otherEl = mode === 'new-year' ? song : newYearSong;
      const targetVol = mode === 'new-year' ? NY_TARGET_VOL : TY_TARGET_VOL;
      this.mode = mode;

      if (otherEl && !otherEl.paused) {
        if (otherEl === song) this.rememberSongTime();
        fadeAudio(otherEl, 0, 220, () => {
          if (this.mode !== (otherEl === newYearSong ? 'new-year' : 'thousand-years')) otherEl.pause();
        });
      }

      if (!targetEl) {
        this.isPlaying = false;
        this.updateUI();
        return false;
      }

      if (mode === 'new-year' && syncFilmSec !== null) {
        this.syncToFilmTime(syncFilmSec);
      }

      FireworksSFX.prime();
      targetEl.volume = targetVol;
      try {
        await targetEl.play();
        this.isPlaying = !targetEl.paused;
        this.updateUI();
        if (this.isPlaying) {
          announce(mode === 'new-year'
            ? 'Đang phát Khúc Đêm Giao Thừa 2027.'
            : 'Đang phát A Thousand Years – Piano & Cello.');
        }
        return this.isPlaying;
      } catch (_) {
        this.isPlaying = false;
        this.updateUI();
        musicHints.forEach((h) => { h.hidden = false; });
        return false;
      }
    },

    enterCelebrationScene(filmSec = 0) {
      if (userPausedMusic) return;
      if (this.mode !== 'new-year' && !manualTrackOverrideInScene) {
        void this.playTrack('new-year', filmSec);
        return;
      }
      if (!this.isPlaying) {
        void this.playTrack(this.mode, this.mode === 'new-year' ? filmSec : null);
      } else if (this.mode === 'new-year') {
        this.syncToFilmTime(filmSec);
      }
    },

    ensurePlayingForFilm() {
      this.enterCelebrationScene(getCurrentFilmTime());
    },

    stopAll() {
      if (newYearSong && !newYearSong.paused) newYearSong.pause();
      if (song && !song.paused) {
        this.rememberSongTime();
        song.pause();
      }
      this.isPlaying = false;
      this.updateUI();
    },

    async togglePlayback() {
      if (this.isPlaying) {
        userPausedMusic = true;
        this.stopAll();
        announce('Đã tắt nhạc.');
        return;
      }
      userPausedMusic = false;
      await this.playTrack(this.mode, this.mode === 'new-year' ? getCurrentFilmTime() : null);
    },

    async switchTrack() {
      const wasPlaying = this.isPlaying;
      const nextMode = this.mode === 'new-year' ? 'thousand-years' : 'new-year';
      manualTrackOverrideInScene = nextMode === 'thousand-years';
      if (wasPlaying) {
        await this.playTrack(nextMode, nextMode === 'new-year' ? getCurrentFilmTime() : null);
      } else {
        this.mode = nextMode;
        this.updateUI();
        announce(nextMode === 'new-year' ? 'Đã chuyển sang Khúc Đêm Giao Thừa 2027.' : 'Đã chuyển sang A Thousand Years.');
      }
    }
  };

  musicToggles.forEach((btn) => btn.addEventListener('click', () => { void AudioController.togglePlayback(); }));
  trackSwitches.forEach((btn) => btn.addEventListener('click', () => { void AudioController.switchTrack(); }));

  if (newYearSong) {
    newYearSong.addEventListener('loadedmetadata', () => {
      AudioController.syncToFilmTime(getCurrentFilmTime());
    }, { once: true });
    newYearSong.addEventListener('pause', () => {
      if (AudioController.mode === 'new-year') {
        AudioController.isPlaying = false;
        AudioController.updateUI();
      }
    });
    newYearSong.addEventListener('play', () => {
      if (AudioController.mode === 'new-year') {
        AudioController.isPlaying = true;
        AudioController.updateUI();
      }
    });
  }

  if (song) {
    song.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(savedSongPos?.time) && savedSongPos.time > 0 && Number.isFinite(song.duration)) {
        song.currentTime = savedSongPos.time % song.duration;
      }
    }, { once: true });
    song.addEventListener('timeupdate', () => {
      if (Date.now() - lastSavedPos > 5000) {
        AudioController.rememberSongTime();
        lastSavedPos = Date.now();
      }
    });
    song.addEventListener('pause', () => {
      if (AudioController.mode === 'thousand-years') {
        AudioController.isPlaying = false;
        AudioController.updateUI();
      }
    });
    song.addEventListener('play', () => {
      if (AudioController.mode === 'thousand-years') {
        AudioController.isPlaying = true;
        AudioController.updateUI();
      }
    });
  }

  // Unlock AudioContext + New Year soundtrack on first user gesture (unless explicitly paused)
  const startAudioOnFirstGesture = (event) => {
    FireworksSFX.prime();
    if (userPausedMusic || AudioController.isPlaying) return;
    if (event.target?.closest?.('[data-ny-music-toggle], [data-ny-track-switch], [data-ny-sfx-toggle]')) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    AudioController.ensurePlayingForFilm();
  };
  document.addEventListener('pointerdown', startAudioOnFirstGesture, { capture: true, passive: true });
  document.addEventListener('keydown', startAudioOnFirstGesture, { capture: true });
  addEventListener('pagehide', () => AudioController.rememberSongTime());
  AudioController.updateUI();

  // --- 3. Shared Custom Wishes Loader (for Chapter 3 & Cinema Scene 2) ---
  const WISHES_KEY = 'yn-2027-custom-wishes';
  const MAX_WISHES = 5;
  let customWishes = safeStorageGet(localStorage, WISHES_KEY, []);
  if (!Array.isArray(customWishes)) customWishes = [];
  customWishes = customWishes.filter((w) => typeof w === 'string' && w.trim().length > 0).slice(0, MAX_WISHES);

  // --- 4. Global Celebration Fireworks Overlay ---
  const fwCanvas = document.getElementById('fireworksCanvas');
  const fwCtx = fwCanvas?.getContext('2d');
  const fwPalettes = [
    ['#ff9eb9', '#ffe0eb', '#ffd07d'],
    ['#ffd77a', '#fff4cc', '#ffae8c'],
    ['#cdb8ff', '#ff9ec2', '#fff8f0'],
    ['#ffb396', '#ffe3a8', '#ff87ac']
  ];
  let fwParticles = [];
  let fwRafId = null;

  const resizeGlobalFw = () => {
    if (!fwCanvas || !fwCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fwCanvas.width = Math.floor(window.innerWidth * dpr);
    fwCanvas.height = Math.floor(window.innerHeight * dpr);
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', resizeGlobalFw, { passive: true });
  resizeGlobalFw();

  const animateGlobalFw = () => {
    if (!fwCtx) return;
    fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    fwCtx.save();
    fwCtx.globalCompositeOperation = 'lighter';

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.968;
      p.vy = p.vy * 0.968 + 0.06;
      p.life += 1;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);

      fwCtx.globalAlpha = alpha * 0.85;
      fwCtx.strokeStyle = p.color;
      fwCtx.lineWidth = p.size;
      fwCtx.lineCap = 'round';
      fwCtx.beginPath();
      fwCtx.moveTo(p.prevX, p.prevY);
      fwCtx.lineTo(p.x, p.y);
      fwCtx.stroke();

      fwCtx.globalAlpha = alpha * 0.7;
      fwCtx.fillStyle = '#fff9ee';
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, Math.max(0.9, p.size * 0.55), 0, Math.PI * 2);
      fwCtx.fill();

      if (p.life >= p.maxLife) fwParticles.splice(i, 1);
    }
    fwCtx.restore();

    if (fwParticles.length > 0) fwRafId = requestAnimationFrame(animateGlobalFw);
    else {
      fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      fwRafId = null;
    }
  };

  const launchOverlayBurst = (originX, originY) => {
    if (!fwCtx || reducedMotion.matches) return;
    const palette = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
    const count = 42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 2.6 + Math.random() * 4.8;
      fwParticles.push({
        x: originX, y: originY, prevX: originX, prevY: originY,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 2.2,
        color: palette[i % palette.length],
        life: 0, maxLife: 50 + Math.floor(Math.random() * 34)
      });
    }
    if (!fwRafId) fwRafId = requestAnimationFrame(animateGlobalFw);
  };

  const launchSalvo = (bursts = 4) => {
    if (reducedMotion.matches) return;
    playFireworkSparkle();
    for (let i = 0; i < bursts; i++) {
      window.setTimeout(() => {
        launchOverlayBurst(window.innerWidth * (0.18 + Math.random() * 0.64), window.innerHeight * (0.15 + Math.random() * 0.34));
      }, i * 240);
    }
  };

  // --- 5. 42-Second Interactive 5-Scene Short Film Player (Sky Lanterns + Fireworks) ---
  const theaterCanvas = document.getElementById('theaterFireworksCanvas');
  const theaterStage = document.getElementById('fireworksStage');
  const fwCountEl = document.getElementById('fwCount');
  const cinemaLanternCountEl = document.getElementById('cinemaLanternCount');
  const sceneBadgeEl = document.getElementById('cinemaSceneBadge');
  const clockEl = document.getElementById('cinemaClock');
  const subtitleEl = document.getElementById('cinemaSubtitle');
  const countdownEl = document.getElementById('cinemaCountdown');
  const countdownNumEl = document.getElementById('cinemaCountdownNum');
  const countdownLabelEl = document.getElementById('cinemaCountdownLabel');
  const posterEl = document.getElementById('cinemaPoster');
  const posterPlayBtn = document.getElementById('cinemaPosterPlay');
  const endCardEl = document.getElementById('cinemaEndCard');
  const endReplayBtn = document.getElementById('cinemaEndReplay');
  const playBtn = document.getElementById('cinemaPlayBtn');
  const playIcon = document.getElementById('cinemaPlayIcon');
  const playLabel = document.getElementById('cinemaPlayLabel');
  const replayBtn = document.getElementById('cinemaReplayBtn');
  const scrubInput = document.getElementById('cinemaScrub');
  const chapButtons = [...document.querySelectorAll('[data-cinema-seek]')];
  const addLanternBtn = document.getElementById('cinemaAddLanternBtn');
  const fwStyleButtons = [...document.querySelectorAll('[data-fw-style]')];
  const fwAutoBtn = document.getElementById('fwAutoBtn');
  const launchFireworksBtn = document.getElementById('launchFireworksBtn');
  const dockFireworksBtn = document.getElementById('nyFireworksBtn');
  const fireworksToast = document.getElementById('fireworksToast');

  const blessings = [
    'Chúc Yến Nhi năm Đinh Mùi 2027 ngủ thật ngon, thức dậy thật nhẹ lòng! ✨',
    'Chúc mọi điều bình an khẽ gõ cửa nhà em trong suốt cả bốn mùa! 🌸',
    'Chúc sức khỏe của em ngày một vững vàng, nụ cười dịu dàng hơn âu lo! 🌤️',
    'Không cần vội nở đâu — năm mới cứ thong thả đi theo nhịp của riêng em nhé! 🤍',
    'Cảm ơn em vì đã đi qua năm cũ thật can đảm. Bình minh đẹp đang đợi phía trước! 🎆'
  ];
  let blessingIdx = 0;
  const rotateBlessing = () => {
    if (!fireworksToast) return;
    fireworksToast.textContent = blessings[blessingIdx % blessings.length];
    blessingIdx += 1;
  };

  const FILM_DURATION = 60;
  const MAX_SPARKS = 860;
  const sceneMeta = [
    { id: 1, start: 0, end: 9, badge: '✦ CẢNH 01 / 05 · ĐÊM CUỐI NĂM' },
    { id: 2, start: 9, end: 25, badge: '🏮 CẢNH 02 / 05 · BIỂN ĐÈN TRỜI' },
    { id: 3, start: 25, end: 30, badge: '⏳ CẢNH 03 / 05 · ĐẾM NGƯỢC 00:00' },
    { id: 4, start: 30, end: 50, badge: '🎆 CẢNH 04 / 05 · PHÁO HOA CHÙM' },
    { id: 5, start: 50, end: 60, badge: '🌅 CẢNH 05 / 05 · BÌNH MINH ĐINH MÙI' }
  ];
  const subtitles = [
    [0, 4.5, 'Đêm cuối năm 2026 dịu êm — ngồi lại bên hiên trà ấm cùng bé dê bông nhỏ nhé.'],
    [4.5, 9, 'Cảm ơn em vì đã đi qua cả những ngày mưa lẫn những ngày hồi phục thật can đảm.'],
    [9, 14, 'Cả một biển đèn trời ước nguyện đang khẽ bay lên giữa đêm sao Đinh Mùi…'],
    [14, 20, 'Mỗi chiếc đèn mang một lời chúc lành: ngủ thật ngon, khỏe khoắn và luôn nhẹ lòng.'],
    [20, 25, 'Ánh đèn lồng vàng hồng trải dài qua mặt hồ — giữ trọn bình yên cho năm mới.'],
    [25, 29, 'Cùng đếm ngược sang khoảnh khắc giao thừa 2027 nhé…'],
    [29, 30, '00:00 — Chúc Mừng Năm Mới Đinh Mùi 2027, Yến Nhi! ✨'],
    [30, 36, 'Những chùm pháo hoa vàng hồng đồng loạt bung nở, soi sáng mặt hồ đêm đầu năm.'],
    [36, 43, 'Pháo liễu vàng, vương miện kim tuyến và trái tim đôi gửi riêng nụ cười dịu dàng của em.'],
    [43, 50, 'Không cần vội nở đâu — năm mới cứ thong thả theo nhịp riêng của em thôi nhé.'],
    [50, 60, 'Bình minh đầu tiên của 2027 đã lên rồi. Chào năm mới thật an lành, Yến Nhi ✦']
  ];

  // Rich 60-second choreography: ~45+ depth-layered lanterns + 14 multi-cluster fireworks cues
  const filmCues = [
    [9.2, 'lantern-wave-lush'],
    [11.0, 'lantern-custom-hero'],
    [12.8, 'lantern-wave-mid'],
    [14.8, 'lantern-wave-lush'],
    [16.8, 'lantern-wave-far'],
    [18.8, 'lantern-wave-mid'],
    [20.8, 'lantern-wave-lush'],
    [22.8, 'lantern-wave-final'],
    [25.0, 'count-3'],
    [26.2, 'count-2'],
    [27.4, 'count-1'],
    [28.6, 'count-0'],
    [30.1, 'fw-open-willows'],
    [31.8, 'fw-cluster-center'],
    [33.5, 'fw-fan-sweep'],
    [35.4, 'fw-twin-brocade'],
    [37.2, 'fw-palm-pair'],
    [38.8, 'fw-cluster-sides'],
    [40.4, 'fw-double-heart'],
    [42.2, 'fw-triple-peony'],
    [44.0, 'fw-willow-rain'],
    [45.5, 'fw-grand-finale-1'],
    [46.8, 'fw-grand-finale-2'],
    [48.2, 'fw-grand-finale-3'],
    [50.2, 'dawn-petals'],
    [53.5, 'dawn-petals']
  ];

  const filmWishTags = [
    'Bình an 2027', 'Ngủ thật ngon', 'Khỏe mạnh nhé', 'Nhẹ lòng thôi', 'Tự do nở hoa', 'Đinh Mùi ấm áp', 'Nắng dịu mỗi sớm'
  ];

  const formatClock = (sec) => {
    const clamped = Math.max(0, Math.min(FILM_DURATION, Math.floor(sec)));
    const mm = String(Math.floor(clamped / 60)).padStart(2, '0');
    const ss = String(clamped % 60).padStart(2, '0');
    return `${mm}:${ss} / 01:00`;
  };

  const Cinema = (() => {
    const ctx = theaterCanvas?.getContext('2d');
    if (!theaterCanvas || !theaterStage || !ctx) {
      return { launchFinale: () => {}, addLantern: () => {} };
    }

    let w = 0;
    let h = 0;
    let currentTime = 0;
    let isPlaying = false;
    let hasStarted = false;
    let lastFrameTs = 0;
    let lastScene = 1;
    let firedCues = new Set();
    let totalBursts = 0;
    let totalLanterns = 0;
    let selectedStyle = 'mix';
    let autoEnabled = !reducedMotion.matches;
    let inView = false;
    let autoTimer = null;

    const rockets = [];
    const sparks = [];
    const flashes = [];
    const lanterns = [];
    const ambientMotes = [];
    let filmWishIdx = 0;

    const resize = () => {
      const rect = theaterStage.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      theaterCanvas.width = Math.floor(w * dpr);
      theaterCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize, { passive: true });

    const waterLineY = () => h * 0.78;

    const pickStyle = () => {
      if (selectedStyle !== 'mix') return selectedStyle;
      const pool = ['cluster', 'brocade-crown', 'willow', 'heart', 'double-ring', 'palm', 'chrysanthemum'];
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const spawnLantern = (xRatio = null, label = '', sizeScale = null, custom = false, depth = null) => {
      totalLanterns += 1;
      if (cinemaLanternCountEl) cinemaLanternCountEl.textContent = String(totalLanterns);
      const tier = depth || (custom ? 'near' : ['far', 'mid', 'mid', 'near'][Math.floor(Math.random() * 4)]);
      const scale = sizeScale ?? (tier === 'far' ? 0.42 + Math.random() * 0.2 : tier === 'mid' ? 0.72 + Math.random() * 0.24 : 1.0 + Math.random() * 0.28);
      lanterns.push({
        x: w * (xRatio ?? (0.06 + Math.random() * 0.88)),
        y: h * (0.78 + Math.random() * 0.16),
        vy: (tier === 'far' ? 14 : tier === 'mid' ? 24 : 34) + Math.random() * 14,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: (tier === 'far' ? 6 : 12) + Math.random() * 10,
        scale,
        depth: tier,
        custom,
        label: label ? label.slice(0, 26) : '',
        flickerPhase: Math.random() * Math.PI * 2,
        tone: custom ? 'rose' : (Math.random() > 0.32 ? 'gold' : 'peach')
      });
    };

    const spawnPetals = (count = 20) => {
      for (let i = 0; i < count; i++) {
        ambientMotes.push({
          type: 'petal',
          x: Math.random() * w,
          y: -15 - Math.random() * h * 0.3,
          vx: 16 + Math.random() * 26,
          vy: 18 + Math.random() * 24,
          size: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 2.2,
          alpha: 0.75 + Math.random() * 0.25
        });
      }
    };

    const spawnStardust = (count = 14) => {
      for (let i = 0; i < count; i++) {
        ambientMotes.push({
          type: 'dust',
          x: Math.random() * w,
          y: h * (0.3 + Math.random() * 0.65),
          vx: (Math.random() - 0.5) * 14,
          vy: -(8 + Math.random() * 14),
          size: 1.5 + Math.random() * 2.2,
          rot: 0,
          rotSpeed: 0,
          alpha: 0.45 + Math.random() * 0.5,
          life: 0,
          maxLife: 4 + Math.random() * 4
        });
      }
    };

    const addSpark = (x, y, vx, vy, color, size, maxLife, drag, gravity, twinkle = false) => {
      if (sparks.length >= MAX_SPARKS) return;
      sparks.push({ x, y, vx, vy, color, size, life: 0, maxLife, drag, gravity, twinkle, trail: [[x, y]] });
    };

    const spawnMiniCluster = (cx, cy, color) => {
      if (inView) FireworksSFX.playMiniBurst(cx / Math.max(1, w));
      for (let i = 0; i < 24; i++) {
        const a = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.18;
        const s = 0.9 + Math.random() * 2.2;
        addSpark(cx, cy, Math.cos(a) * s, Math.sin(a) * s, i % 3 === 0 ? '#fff6dc' : color, 1.8 + Math.random() * 0.7, 48 + Math.floor(Math.random() * 18), 0.96, 0.044, true);
      }
      flashes.push({ x: cx, y: cy, radius: 52, color, life: 0, maxLife: 12 });
    };

    const explode = (x, y, style) => {
      totalBursts += 1;
      if (fwCountEl) fwCountEl.textContent = String(totalBursts);
      if (inView) FireworksSFX.playBurst(x / Math.max(1, w), style, currentTime >= 45.5 && currentTime < 50.5);

      const palette = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
      flashes.push({ x, y, radius: style === 'cluster' ? 115 : 82, color: palette[0], life: 0, maxLife: 14 });

      if (style === 'cluster') {
        // Grand multi-cluster bouquet: core bloom + 5 delayed perimeter sub-clusters!
        for (let i = 0; i < 48; i++) {
          const a = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.1;
          const s = 1.4 + Math.random() * 3.1;
          addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, palette[i % palette.length], 2.2, 62 + Math.floor(Math.random() * 20), 0.964, 0.045, i % 3 === 0);
        }
        const subColors = ['#ff8fb4', '#ffd878', '#cdb8ff', '#ffb48c', '#ffe8f0'];
        for (let c = 0; c < 5; c++) {
          const ang = (Math.PI * 2 * c) / 5 + (Math.random() - 0.5) * 0.25;
          const dist = Math.min(w, h) * (0.11 + Math.random() * 0.05);
          const cx = Math.max(38, Math.min(w - 38, x + Math.cos(ang) * dist));
          const cy = Math.max(38, Math.min(waterLineY() - 40, y + Math.sin(ang) * dist * 0.85));
          const col = subColors[c % subColors.length];
          window.setTimeout(() => spawnMiniCluster(cx, cy, col), 290 + c * 68);
        }
      } else if (style === 'brocade-crown') {
        for (let i = 0; i < 74; i++) {
          const a = (Math.PI * 2 * i) / 74 + (Math.random() - 0.5) * 0.08;
          const s = 1.5 + Math.random() * 3.4;
          addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s - 0.3, i % 3 === 0 ? '#fff5cf' : '#f6c867', 2.0, 96 + Math.floor(Math.random() * 28), 0.958, 0.064, true);
        }
      } else if (style === 'palm') {
        const fronds = 10;
        for (let f = 0; f < fronds; f++) {
          const baseA = (Math.PI * 2 * f) / fronds - Math.PI / 2;
          for (let k = 0; k < 5; k++) {
            const s = 2.0 + k * 0.45;
            addSpark(x, y, Math.cos(baseA) * s, Math.sin(baseA) * s - 0.5, k < 2 ? '#fff4d4' : '#ffaa8a', 2.6 - k * 0.2, 76 + k * 6, 0.96, 0.072, k === 4);
          }
        }
      } else if (style === 'heart') {
        const count = 56;
        const scaleOuter = Math.min(w, h) * 0.0066;
        const scaleInner = Math.min(w, h) * 0.0036;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          addSpark(x, y, hx * scaleOuter * 0.24, hy * scaleOuter * 0.24, i % 2 === 0 ? '#ff7ea5' : '#ffd8e6', 2.4, 88, 0.968, 0.025, true);
          if (i % 2 === 0) {
            addSpark(x, y, hx * scaleInner * 0.24, hy * scaleInner * 0.24, '#ffe59f', 1.9, 72, 0.968, 0.024, true);
          }
        }
      } else if (style === 'willow') {
        for (let i = 0; i < 64; i++) {
          const a = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.1;
          const s = 1.6 + Math.random() * 3.1;
          addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s - 0.4, i % 3 === 0 ? '#fff0c2' : '#f6c867', 2.0, 112 + Math.floor(Math.random() * 30), 0.956, 0.072, true);
        }
      } else if (style === 'double-ring') {
        for (let i = 0; i < 54; i++) {
          const a = (Math.PI * 2 * i) / 54;
          addSpark(x, y, Math.cos(a) * (3.2 + Math.random() * 0.4), Math.sin(a) * (3.2 + Math.random() * 0.4), palette[0], 2.2, 76, 0.962, 0.04, false);
        }
        for (let i = 0; i < 28; i++) {
          const a = (Math.PI * 2 * i) / 28 + 0.08;
          addSpark(x, y, Math.cos(a) * 1.65, Math.sin(a) * 1.65, '#ffe28e', 2.0, 64, 0.96, 0.036, true);
        }
      } else {
        for (let i = 0; i < 72; i++) {
          const a = (Math.PI * 2 * i) / 72 + (Math.random() - 0.5) * 0.12;
          const s = 1.2 + Math.random() * 3.8;
          addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, palette[i % palette.length], 2.1 + Math.random(), 70 + Math.floor(Math.random() * 24), 0.964, 0.048, i % 4 === 0);
        }
      }
    };

    const launchRocket = (targetX, targetY, style = null) => {
      if (reducedMotion.matches) {
        totalBursts += 1;
        if (fwCountEl) fwCountEl.textContent = String(totalBursts);
        return;
      }
      const startX = targetX + (Math.random() - 0.5) * 55;
      const startY = waterLineY() - 2;
      const tx = Math.max(36, Math.min(w - 36, targetX));
      const ty = Math.max(38, Math.min(waterLineY() - 44, targetY));
      const frames = 24 + Math.floor(Math.random() * 12);
      if (inView) FireworksSFX.playLaunch(tx / Math.max(1, w));
      rockets.push({
        x: startX, y: startY, prevX: startX, prevY: startY,
        vx: (tx - startX) / frames,
        vy: (ty - startY) / frames,
        targetY: ty, framesLeft: frames,
        style: style || pickStyle(), color: '#ffe4a8'
      });
    };

    const launchFinale = () => {
      if (inView) FireworksSFX.playBurst(0.5, 'cluster', true);
      rotateBlessing();
      [
        [0.16, 0.34, 'willow'],
        [0.84, 0.34, 'willow'],
        [0.34, 0.28, 'cluster'],
        [0.66, 0.28, 'cluster'],
        [0.5, 0.24, 'heart'],
        [0.24, 0.24, 'brocade-crown'],
        [0.76, 0.24, 'brocade-crown'],
        [0.5, 0.2, 'double-ring']
      ].forEach(([rx, ry, st], idx) => {
        window.setTimeout(() => launchRocket(w * rx, h * ry, selectedStyle === 'mix' ? st : selectedStyle), idx * 200);
      });
    };

    const triggerCue = (action) => {
      switch (action) {
        case 'lantern-wave-lush':
          spawnLantern(0.12, '', null, false, 'far');
          spawnLantern(0.28, filmWishTags[filmWishIdx++ % filmWishTags.length], 0.9, false, 'mid');
          spawnLantern(0.48, '', null, false, 'far');
          spawnLantern(0.68, '', null, false, 'mid');
          spawnLantern(0.86, '', null, false, 'far');
          if (inView) FireworksSFX.playLanternLift(0.5);
          playLanternChime(0);
          break;
        case 'lantern-custom-hero': {
          const wish = customWishes[0] || 'Bình an nhé Yến Nhi';
          spawnLantern(0.5, wish, 1.24, true, 'near');
          spawnLantern(0.22, customWishes[1] || filmWishTags[1], 0.96, Boolean(customWishes[1]), 'mid');
          spawnLantern(0.78, customWishes[2] || filmWishTags[2], 0.92, Boolean(customWishes[2]), 'mid');
          spawnLantern(0.38, '', null, false, 'far');
          spawnLantern(0.62, '', null, false, 'far');
          playLanternChime(1);
          break;
        }
        case 'lantern-wave-mid':
          spawnLantern(0.18, filmWishTags[filmWishIdx++ % filmWishTags.length], 0.95, false, 'near');
          spawnLantern(0.44, '', null, false, 'mid');
          spawnLantern(0.74, filmWishTags[filmWishIdx++ % filmWishTags.length], 0.85, false, 'mid');
          spawnLantern(0.9, '', null, false, 'far');
          break;
        case 'lantern-wave-far':
          for (let i = 0; i < 6; i++) spawnLantern(0.1 + i * 0.16 + Math.random() * 0.05, '', null, false, i % 2 === 0 ? 'far' : 'mid');
          playLanternChime(2);
          break;
        case 'lantern-wave-final':
          spawnLantern(0.26, filmWishTags[4], 1.1, false, 'near');
          spawnLantern(0.56, filmWishTags[5], 1.05, false, 'near');
          spawnLantern(0.78, filmWishTags[6], 0.88, false, 'mid');
          spawnLantern(0.12, '', null, false, 'far');
          spawnLantern(0.88, '', null, false, 'far');
          playLanternChime(3);
          break;
        case 'count-3':
          showCountdown('3', 'Đếm ngược sang năm Đinh Mùi 2027', false);
          playCountdownBell(false);
          break;
        case 'count-2':
          showCountdown('2', 'Sẵn sàng đón pháo hoa chùm nhé…', false);
          playCountdownBell(false);
          break;
        case 'count-1':
          showCountdown('1', 'Ước một điều thật dịu dàng!', false);
          playCountdownBell(false);
          break;
        case 'count-0':
          showCountdown('00:00 · 2027', 'Chúc Mừng Năm Mới Yến Nhi! ✨', true);
          playCountdownBell(true);
          launchRocket(w * 0.5, h * 0.28, 'heart');
          break;
        case 'fw-open-willows':
          hideCountdown();
          launchRocket(w * 0.22, h * 0.3, 'willow');
          launchRocket(w * 0.78, h * 0.3, 'willow');
          break;
        case 'fw-cluster-center':
          launchRocket(w * 0.5, h * 0.26, 'cluster');
          break;
        case 'fw-fan-sweep':
          [0.14, 0.32, 0.5, 0.68, 0.86].forEach((rx, idx) => {
            window.setTimeout(() => launchRocket(w * rx, h * (0.34 - Math.abs(rx - 0.5) * 0.14), 'chrysanthemum'), idx * 140);
          });
          break;
        case 'fw-twin-brocade':
          launchRocket(w * 0.28, h * 0.26, 'brocade-crown');
          launchRocket(w * 0.72, h * 0.26, 'brocade-crown');
          break;
        case 'fw-palm-pair':
          launchRocket(w * 0.22, h * 0.32, 'palm');
          launchRocket(w * 0.78, h * 0.32, 'palm');
          break;
        case 'fw-cluster-sides':
          launchRocket(w * 0.3, h * 0.27, 'cluster');
          window.setTimeout(() => launchRocket(w * 0.7, h * 0.27, 'cluster'), 240);
          break;
        case 'fw-double-heart':
          launchRocket(w * 0.38, h * 0.27, 'heart');
          window.setTimeout(() => launchRocket(w * 0.62, h * 0.27, 'heart'), 220);
          rotateBlessing();
          break;
        case 'fw-triple-peony':
          launchRocket(w * 0.2, h * 0.28, 'double-ring');
          launchRocket(w * 0.5, h * 0.22, 'cluster');
          launchRocket(w * 0.8, h * 0.28, 'double-ring');
          break;
        case 'fw-willow-rain':
          [0.2, 0.4, 0.6, 0.8].forEach((rx, idx) => {
            window.setTimeout(() => launchRocket(w * rx, h * 0.25, 'willow'), idx * 180);
          });
          break;
        case 'fw-grand-finale-1':
          launchRocket(w * 0.26, h * 0.28, 'cluster');
          launchRocket(w * 0.74, h * 0.28, 'cluster');
          break;
        case 'fw-grand-finale-2':
          launchRocket(w * 0.16, h * 0.32, 'brocade-crown');
          launchRocket(w * 0.5, h * 0.24, 'heart');
          launchRocket(w * 0.84, h * 0.32, 'brocade-crown');
          break;
        case 'fw-grand-finale-3':
          launchFinale();
          break;
        case 'dawn-petals':
          spawnPetals(30);
          playLanternChime(3);
          break;
      }
    };

    const showCountdown = (num, label, isMidnight) => {
      if (!countdownEl || !countdownNumEl || !countdownLabelEl) return;
      countdownEl.hidden = false;
      countdownNumEl.textContent = num;
      countdownNumEl.classList.toggle('is-midnight', isMidnight);
      countdownNumEl.style.animation = 'none';
      void countdownNumEl.offsetWidth;
      countdownNumEl.style.animation = '';
      countdownLabelEl.textContent = label;
    };
    const hideCountdown = () => {
      if (countdownEl) countdownEl.hidden = true;
    };

    const syncTimelineUI = (t) => {
      const scene = sceneMeta.find((s) => t >= s.start && t < s.end) || sceneMeta[sceneMeta.length - 1];
      theaterStage.dataset.scene = String(scene.id);
      if (sceneBadgeEl) sceneBadgeEl.textContent = scene.badge;
      if (clockEl) clockEl.textContent = formatClock(t);
      if (scrubInput) scrubInput.value = String(t.toFixed(1));
      chapButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.cinemaScene) === scene.id));
      });
      if (subtitleEl) {
        const line = subtitles.find(([s, e]) => t >= s && t < e) || subtitles[subtitles.length - 1];
        if (subtitleEl.textContent !== line[2]) subtitleEl.textContent = line[2];
      }
      if (scene.id !== 3) hideCountdown();
      if (endCardEl) endCardEl.hidden = t < 57.5;
      if (scene.id !== lastScene) {
        lastScene = scene.id;
        if (scene.id === 1 && !reducedMotion.matches) spawnStardust(16);
        if (scene.id === 5 && !reducedMotion.matches) spawnPetals(26);
      }
    };

    const seekTo = (sec, autoPlay = true) => {
      const target = Math.max(0, Math.min(FILM_DURATION, sec));
      currentTime = target;
      hasStarted = true;
      if (target === 0) manualTrackOverrideInScene = false;
      if (posterEl) posterEl.hidden = true;
      firedCues = new Set(filmCues.filter(([ct]) => ct < target - 0.1).map(([ct]) => ct));
      syncTimelineUI(currentTime);
      AudioController.syncToFilmTime(currentTime);

      if (target >= 9 && target < 25) {
        spawnLantern(0.24, customWishes[0] || filmWishTags[0], 1.12, Boolean(customWishes[0]), 'near');
        spawnLantern(0.68, filmWishTags[2], 0.9, false, 'mid');
        spawnLantern(0.45, '', null, false, 'far');
        spawnLantern(0.84, '', null, false, 'far');
        spawnLantern(0.14, '', null, false, 'mid');
      } else if (target >= 25 && target < 30) {
        const rem = Math.max(0, Math.ceil(28.6 - target));
        if (rem >= 1 && rem <= 3) showCountdown(String(rem), 'Đếm ngược sang năm Đinh Mùi 2027', false);
        else showCountdown('00:00 · 2027', 'Chúc Mừng Năm Mới Yến Nhi! ✨', true);
      } else if (target >= 30 && target < 50) {
        launchRocket(w * 0.3, h * 0.28, 'cluster');
        launchRocket(w * 0.7, h * 0.28, 'brocade-crown');
      } else if (target >= 50) {
        spawnPetals(26);
      }

      if (autoPlay) setPlaying(true);
    };

    const setPlaying = (playing) => {
      isPlaying = playing;
      theaterStage.classList.toggle('is-playing', isPlaying);
      if (playIcon) playIcon.textContent = isPlaying ? '⏸' : '▶';
      if (playLabel) playLabel.textContent = isPlaying ? 'Tạm dừng' : 'Phát';
      if (isPlaying) {
        hasStarted = true;
        if (posterEl) posterEl.hidden = true;
        AudioController.enterCelebrationScene(currentTime);
      }
      syncAutoTimer();
    };
    getCurrentFilmTime = () => currentTime;

    const syncAutoTimer = () => {
      if (autoTimer !== null) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      // Subtle ambient fireworks only when film hasn't taken over or paused in Scene 4
      if (autoEnabled && inView && !document.hidden && !reducedMotion.matches && (!hasStarted || (!isPlaying && lastScene === 4))) {
        autoTimer = window.setInterval(() => {
          launchRocket(w * (0.18 + Math.random() * 0.64), h * (0.18 + Math.random() * 0.28));
        }, 2300);
      }
    };

    // Ornate multi-layered silk lantern with ribs, gold rims, swaying tassel & lake reflection
    const drawLantern = (l, nowSec) => {
      const sway = Math.sin(nowSec * 1.15 + l.swayPhase);
      const swayX = sway * l.swayAmp;
      const lx = l.x + swayX;
      const ly = l.y;
      const flicker = 0.86 + Math.sin(nowSec * 7.2 + l.flickerPhase) * 0.14;
      const bw = 22 * l.scale;
      const bh = 29 * l.scale;

      // Soft multi-stop radial bloom halo
      const haloR = bh * (l.custom ? 2.25 : 1.95);
      const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, haloR);
      if (l.tone === 'rose') {
        halo.addColorStop(0, `rgba(255, 224, 240, ${0.65 * flicker})`);
        halo.addColorStop(0.45, `rgba(247, 150, 185, ${0.26 * flicker})`);
        halo.addColorStop(1, 'rgba(247, 127, 152, 0)');
      } else if (l.tone === 'peach') {
        halo.addColorStop(0, `rgba(255, 232, 198, ${0.58 * flicker})`);
        halo.addColorStop(0.45, `rgba(255, 168, 124, ${0.24 * flicker})`);
        halo.addColorStop(1, 'rgba(255, 140, 100, 0)');
      } else {
        halo.addColorStop(0, `rgba(255, 234, 158, ${0.6 * flicker})`);
        halo.addColorStop(0.45, `rgba(246, 190, 92, ${0.24 * flicker})`);
        halo.addColorStop(1, 'rgba(235, 150, 72, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Swaying silk tassel beneath near/mid lanterns
      if (l.depth !== 'far') {
        const tasselEndX = lx - sway * 3.8 * l.scale;
        ctx.strokeStyle = l.tone === 'rose' ? 'rgba(255, 190, 212, 0.85)' : 'rgba(246, 200, 103, 0.85)';
        ctx.lineWidth = Math.max(1, 1.4 * l.scale);
        ctx.beginPath();
        ctx.moveTo(lx, ly + bh * 0.52);
        ctx.quadraticCurveTo(lx - sway * 1.6, ly + bh * 0.72, tasselEndX, ly + bh * 0.96);
        ctx.stroke();
        ctx.fillStyle = '#ffd98a';
        ctx.beginPath();
        ctx.arc(tasselEndX, ly + bh * 0.98, Math.max(1.2, 2.2 * l.scale), 0, Math.PI * 2);
        ctx.fill();
      }

      // Tapered silk body
      const bodyGrad = ctx.createLinearGradient(lx, ly - bh / 2, lx, ly + bh / 2);
      if (l.tone === 'rose') {
        bodyGrad.addColorStop(0, '#fff2f7');
        bodyGrad.addColorStop(0.5, '#ffb7d0');
        bodyGrad.addColorStop(1, '#f4a964');
      } else if (l.tone === 'peach') {
        bodyGrad.addColorStop(0, '#fff5e4');
        bodyGrad.addColorStop(0.52, '#ffbe8e');
        bodyGrad.addColorStop(1, '#e67d68');
      } else {
        bodyGrad.addColorStop(0, '#fffbe0');
        bodyGrad.addColorStop(0.55, '#f9c868');
        bodyGrad.addColorStop(1, '#e87e58');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(lx - bw / 2, ly - bh / 2, bw, bh, [bw * 0.45, bw * 0.45, bw * 0.3, bw * 0.3]);
      ctx.fill();

      // Subtle inner silk ribs
      if (l.scale > 0.58) {
        ctx.strokeStyle = 'rgba(195, 110, 62, 0.28)';
        ctx.lineWidth = Math.max(0.7, 0.9 * l.scale);
        ctx.beginPath();
        ctx.ellipse(lx, ly, bw * 0.25, bh * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Decorative gold top & bottom rims
        ctx.fillStyle = '#e5a94c';
        ctx.fillRect(lx - bw * 0.34, ly - bh * 0.52, bw * 0.68, Math.max(1.5, 2.2 * l.scale));
        ctx.fillRect(lx - bw * 0.28, ly + bh * 0.48, bw * 0.56, Math.max(1.5, 2.2 * l.scale));
      }

      // Warm candle flame core
      ctx.fillStyle = `rgba(255, 253, 232, ${0.98 * flicker})`;
      ctx.beginPath();
      ctx.arc(lx, ly + bh * 0.22, Math.max(1.8, bw * 0.17), 0, Math.PI * 2);
      ctx.fill();

      // Optional floating wish label
      if (l.label) {
        ctx.font = `500 ${Math.max(10, Math.round(11 * Math.min(1.15, l.scale)))}px "Be Vietnam Pro", sans-serif`;
        const metrics = ctx.measureText(l.label);
        const padX = 8;
        const tw = metrics.width + padX * 2;
        const th = 19;
        ctx.fillStyle = 'rgba(11, 13, 27, 0.74)';
        ctx.beginPath();
        ctx.roundRect(lx - tw / 2, ly + bh / 2 + 8, tw, th, 9);
        ctx.fill();
        ctx.fillStyle = '#fff6dc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(l.label, lx, ly + bh / 2 + 8 + th / 2);
      }

      // Soft lake reflection
      const wl = waterLineY();
      if (ly < wl) {
        const refY = wl + (wl - ly) * 0.24;
        if (refY < h) {
          ctx.fillStyle = `rgba(255, 198, 120, ${0.18 * flicker})`;
          ctx.beginPath();
          ctx.ellipse(lx, refY, bw * 0.95, 3.6 * l.scale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const renderLoop = (ts) => {
      if (!lastFrameTs) lastFrameTs = ts;
      const dt = Math.min(0.1, (ts - lastFrameTs) / 1000);
      lastFrameTs = ts;
      const nowSec = ts / 1000;

      // Advance film timeline when playing
      if (isPlaying && !document.hidden) {
        currentTime += dt;
        filmCues.forEach(([cueTime, action]) => {
          if (currentTime >= cueTime && !firedCues.has(cueTime)) {
            firedCues.add(cueTime);
            triggerCue(action);
          }
        });
        if (currentTime >= FILM_DURATION) {
          currentTime = FILM_DURATION;
          setPlaying(false);
        }
        syncTimelineUI(currentTime);
      }

      // Clear canvas cleanly so illustrated backdrops remain crisp & vibrant
      ctx.clearRect(0, 0, w, h);

      // Ambient stardust & dawn petals
      for (let i = ambientMotes.length - 1; i >= 0; i--) {
        const m = ambientMotes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.rot += m.rotSpeed * dt;
        if (m.type === 'petal') {
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rot);
          ctx.globalAlpha = m.alpha;
          ctx.fillStyle = '#ffc7dc';
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size, m.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          if (m.y > h + 20 || m.x > w + 25) ambientMotes.splice(i, 1);
        } else {
          m.life += dt;
          const a = m.alpha * Math.max(0, 1 - m.life / m.maxLife);
          ctx.globalAlpha = a;
          ctx.fillStyle = '#ffeab8';
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
          ctx.fill();
          if (m.life >= m.maxLife) ambientMotes.splice(i, 1);
        }
      }
      ctx.globalAlpha = 1;

      // Drifting sky lanterns
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        l.y -= l.vy * dt;
        drawLantern(l, nowSec);
        if (l.y < -80) lanterns.splice(i, 1);
      }

      // Sky flash halos & Fireworks (silky 6-point trails + additive glow + lake reflections)
      const wl = waterLineY();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += 1;
        const fa = Math.max(0, 1 - f.life / f.maxLife);
        const fg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * (1 + f.life * 0.04));
        fg.addColorStop(0, `rgba(255, 245, 224, ${fa * 0.42})`);
        fg.addColorStop(0.5, `rgba(255, 188, 210, ${fa * 0.16})`);
        fg.addColorStop(1, 'rgba(255, 160, 180, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * (1 + f.life * 0.04), 0, Math.PI * 2);
        ctx.fill();
        if (f.life >= f.maxLife) flashes.splice(i, 1);
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        ctx.globalAlpha = 0.94;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0 || r.y <= r.targetY) {
          explode(r.x, r.y, r.style);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.trail.push([p.x, p.y]);
        if (p.trail.length > 6) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.life += 1;

        let alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.twinkle && p.life > p.maxLife * 0.42 && Math.random() < 0.35) alpha *= 0.25;

        if (p.y < wl) {
          if (p.trail.length > 1) {
            ctx.strokeStyle = p.color;
            ctx.lineCap = 'round';
            for (let k = 1; k < p.trail.length; k++) {
              const frac = k / p.trail.length;
              ctx.globalAlpha = alpha * frac * 0.85;
              ctx.lineWidth = p.size * frac;
              ctx.beginPath();
              ctx.moveTo(p.trail[k - 1][0], p.trail[k - 1][1]);
              ctx.lineTo(p.trail[k][0], p.trail[k][1]);
              ctx.stroke();
            }
          }

          ctx.globalAlpha = alpha * 0.85;
          ctx.fillStyle = '#fffaf0';
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.9, p.size * 0.62), 0, Math.PI * 2);
          ctx.fill();

          const refY = wl + (wl - p.y) * 0.34;
          if (refY > wl && refY < h) {
            const ripple = Math.sin(refY * 0.34 + p.life * 0.22) * 3.8;
            ctx.globalAlpha = alpha * 0.3;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(p.x + ripple, refY, p.size * 2.4, p.size * 0.8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (p.life >= p.maxLife || p.y > wl + 12) sparks.splice(i, 1);
      }
      ctx.restore();

      requestAnimationFrame(renderLoop);
    };

    if (!reducedMotion.matches) {
      spawnStardust(16);
    }
    syncTimelineUI(0);
    requestAnimationFrame(renderLoop);

    // Controls wiring
    const startOrRestart = () => {
      if (currentTime >= FILM_DURATION - 0.5) seekTo(0, true);
      else setPlaying(true);
    };

    posterPlayBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      seekTo(0, true);
    });
    playBtn?.addEventListener('click', () => {
      if (isPlaying) setPlaying(false);
      else startOrRestart();
    });
    const replayAll = () => {
      lanterns.length = 0;
      rockets.length = 0;
      sparks.length = 0;
      seekTo(0, true);
    };
    replayBtn?.addEventListener('click', replayAll);
    endReplayBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      replayAll();
    });

    scrubInput?.addEventListener('input', () => {
      seekTo(Number(scrubInput.value), isPlaying);
    });

    chapButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        seekTo(Number(btn.dataset.cinemaSeek || 0), true);
      });
    });

    addLanternBtn?.addEventListener('click', () => {
      const pool = [...customWishes, ...filmWishTags];
      const wish = pool[filmWishIdx % pool.length];
      const isCustom = filmWishIdx < customWishes.length;
      filmWishIdx += 1;
      if (posterEl && !posterEl.hidden) posterEl.hidden = true;
      // Release a lush 3-lantern mini-wave (hero wish + 2 ornate companions)
      const baseX = 0.25 + Math.random() * 0.5;
      spawnLantern(baseX, wish, isCustom ? 1.22 : 1.02, isCustom, 'near');
      spawnLantern(Math.max(0.08, baseX - 0.14), '', null, false, 'mid');
      spawnLantern(Math.min(0.92, baseX + 0.14), '', null, false, 'far');
      playLanternChime(filmWishIdx);
      rotateBlessing();
    });

    theaterStage.addEventListener('click', (event) => {
      if (event.target.closest('button, a, .cinema-poster, .cinema-endcard')) return;
      const rect = theaterStage.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (lastScene === 2) {
        spawnLantern(x / Math.max(1, w), filmWishTags[filmWishIdx % filmWishTags.length], 0.95, true);
        filmWishIdx += 1;
        playLanternChime(2);
      } else {
        launchRocket(x, y);
        playChordChime([739.99, 1174.66], 0.05, 0.032, 0.65);
      }
    });

    fwStyleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStyle = btn.dataset.fwStyle || 'mix';
        fwStyleButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (posterEl && !posterEl.hidden) posterEl.hidden = true;
        launchRocket(w * (0.35 + Math.random() * 0.3), h * 0.28, selectedStyle === 'mix' ? 'chrysanthemum' : selectedStyle);
      });
    });

    fwAutoBtn?.addEventListener('click', () => {
      autoEnabled = !autoEnabled;
      fwAutoBtn.setAttribute('aria-pressed', String(autoEnabled));
      syncAutoTimer();
      announce(autoEnabled ? 'Đã bật tự động bắn pháo hoa dịu nhẹ.' : 'Đã tạm dừng tự động bắn pháo hoa.');
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
          if (inView && !isPlaying && !hasStarted && !reducedMotion.matches) {
            // Automatically start Đêm Giao Thừa 2027 & its orchestral soundtrack when entering view
            seekTo(0, true);
          } else if (inView) {
            AudioController.enterCelebrationScene(currentTime);
          } else if (!inView) {
            manualTrackOverrideInScene = false;
            if (isPlaying) setPlaying(false);
          }
          syncAutoTimer();
        });
      }, { threshold: 0.3 });
      obs.observe(theaterStage);
    }
    document.addEventListener('visibilitychange', syncAutoTimer);

    return {
      launchFinale: () => {
        if (posterEl && !posterEl.hidden) posterEl.hidden = true;
        launchFinale();
      },
      spawnCustomLantern: (text) => {
        spawnLantern(0.5, text, 1.15, true);
      }
    };
  })();

  launchFireworksBtn?.addEventListener('click', () => {
    Cinema.launchFinale();
    launchSalvo(3);
  });
  dockFireworksBtn?.addEventListener('click', () => {
    launchSalvo(5);
    rotateBlessing();
  });

  // --- 6. Automatic Lantern Garland & Fireflies ---
  document.body.classList.add('lanterns-on');

  // --- 7. Chapter 2: 2026 -> 2027 Choices + Letter P.S. Sync ---
  const CHOICES_KEY = 'yn-2027-choices';
  const leaveResponses = {
    sleep: {
      short: 'những đêm khó ngủ & nghĩ suy dồn nén',
      ps: 'Để lại sau lưng những đêm khó ngủ của năm cũ nhé.',
      reply: 'Những đêm khó ngủ cứ cất lại góc nhỏ của 2026 đi em. Năm mới mong giấc ngủ đến với em dịu và sâu hơn nhiều.'
    },
    strong: {
      short: 'nỗi áp lực phải cố tỏ ra ổn',
      ps: 'Cũng chẳng cần lúc nào cũng cố tỏ ra ổn đâu em.',
      reply: 'Anh thương cả những lúc em mệt mà vẫn cố gượng. Cứ để lại áp lực ấy ở 2026 nhé — bên khu vườn này, em không cần gồng lên.'
    },
    silence: {
      short: 'những điều muốn nói mà chưa cất lời',
      ps: 'Những điều chưa kịp cất lời, mình cứ từ tốn chờ lúc lòng em sẵn sàng.',
      reply: 'Điều nào chưa cất lời được thì cứ cất nhẹ lại ở năm cũ, chẳng phải ép mình đâu. Sự im lặng của em luôn được tôn trọng.'
    },
    recovery: {
      short: 'sự mệt mỏi của những ngày hồi phục',
      ps: 'Mong cơ thể em bước sang năm mới nhẹ nhõm và khỏe khoắn dần mỗi ngày.',
      reply: 'Mệt mỏi của những ngày hồi phục xứng đáng được khép lại cùng 2026 rồi. Cảm ơn em đã kiên nhẫn với chính mình.'
    }
  };
  const carryResponses = {
    lightness: {
      short: 'những buổi sáng thức dậy thật nhẹ lòng',
      ps: 'Mong những buổi sáng đầu năm của em đều bắt đầu thật nhẹ lòng.',
      reply: 'Mong sáng nào mở mắt trong năm 2027, điều đầu tiên chạm đến em là một cảm giác nhẹ nhõm, chẳng nặng nề điều cũ.'
    },
    'own-pace': {
      short: 'nhịp đi chậm rãi của riêng em',
      ps: 'Và cứ đi theo đúng nhịp chậm rãi của riêng em thôi nhé.',
      reply: 'Nhịp riêng của em là nhịp đẹp nhất rồi. Chậm cũng được, nghỉ giữa đường cũng được — miễn là em thấy dễ chịu.'
    },
    'ordinary-peace': {
      short: 'những ngày bình thường mà bình yên',
      ps: 'Mong em có thật nhiều ngày bình thường mà thật bình yên.',
      reply: 'Những ngày bình thường mà lòng yên ổn thực ra lại quý nhất. Chúc năm 2027 của em đầy ắp những ngày dịu dàng như thế.'
    },
    bloom: {
      short: 'can đảm tự do nở hoa vào mùa em chọn',
      ps: 'Rồi một ngày đủ nắng ấm, đóa hoa Yến Nhi sẽ nở theo cách em tự chọn.',
      reply: 'Mùa nào em thấy đủ ấm, đóa hoa Yến Nhi hãy nở theo cách của riêng em. Không ai hối thúc em cả.'
    }
  };

  let choicesState = safeStorageGet(localStorage, CHOICES_KEY, { leave: null, carry: null });
  if (!choicesState || typeof choicesState !== 'object') choicesState = { leave: null, carry: null };

  const choiceChips = [...document.querySelectorAll('[data-choice-group]')];
  const reflectionText = document.getElementById('choiceReflectionText');
  const resetChoicesBtn = document.getElementById('resetChoicesBtn');
  const letterPersonalPs = document.getElementById('letterPersonalPs');

  const renderChoices = () => {
    const leaveMeta = choicesState.leave ? leaveResponses[choicesState.leave] : null;
    const carryMeta = choicesState.carry ? carryResponses[choicesState.carry] : null;

    choiceChips.forEach((chip) => {
      const active = choicesState[chip.dataset.choiceGroup] === chip.dataset.choiceId;
      chip.setAttribute('aria-pressed', String(active));
    });
    if (resetChoicesBtn) resetChoicesBtn.hidden = !(leaveMeta || carryMeta);

    if (reflectionText) {
      if (leaveMeta && carryMeta) {
        reflectionText.textContent = `Anh nghe rồi: cất lại ${leaveMeta.short} ở 2026, và gói theo ${carryMeta.short} sang năm mới. Anh cũng ghi khẽ điều này vào dòng tái bút trong lá thư đầu năm cho em rồi nhé.`;
      } else if (leaveMeta) reflectionText.textContent = leaveMeta.reply;
      else if (carryMeta) reflectionText.textContent = carryMeta.reply;
      else reflectionText.textContent = 'Em cứ chọn thong thả theo lòng mình hôm nay. Cái nào em muốn bỏ lại thì để khu vườn giữ giúp, còn điều em muốn mang đi, mình gói thật kỹ trên nhành hoa xuân sang năm mới nhé.';
    }

    if (letterPersonalPs) {
      if (leaveMeta && carryMeta) letterPersonalPs.textContent = `${leaveMeta.ps} ${carryMeta.ps}`;
      else if (leaveMeta) letterPersonalPs.textContent = `${leaveMeta.ps} Chúc những ngày sắp tới của em nhẹ nhõm hơn từng chút một.`;
      else if (carryMeta) letterPersonalPs.textContent = `${carryMeta.ps} Khu vườn nhỏ luôn mong em bước qua năm 2027 thật êm đềm.`;
      else letterPersonalPs.textContent = 'Dù em chọn cất lại điều gì ở năm cũ hay mang theo điều gì sang năm mới, chỉ cần em thấy nhẹ nhõm hơn một chút mỗi ngày là anh vui lắm rồi.';
    }
    window.dispatchEvent(new CustomEvent('ny:state-changed'));
  };

  choiceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.dataset.choiceGroup;
      const id = chip.dataset.choiceId;
      choicesState[group] = choicesState[group] === id ? null : id;
      safeStorageSet(localStorage, CHOICES_KEY, choicesState);
      renderChoices();
      playChordChime(group === 'leave' ? [440, 587.33] : [587.33, 739.99], 0.08, 0.05, 0.9);
    });
  });
  resetChoicesBtn?.addEventListener('click', () => {
    choicesState = { leave: null, carry: null };
    safeStorageSet(localStorage, CHOICES_KEY, choicesState);
    renderChoices();
  });
  renderChoices();

  // --- 8. Chapter 3: Sky Lanterns & Custom Wish Form ---
  const interactiveSky = document.getElementById('interactiveSky');
  const releaseBtn = document.getElementById('releaseLanternBtn');
  const releaseLabel = document.getElementById('releaseLanternLabel');
  const lanternIcon = document.getElementById('lanternIcon');
  const lanternText = document.getElementById('lanternText');
  const lanternCount = document.getElementById('lanternCount');
  const lanternDots = [...document.querySelectorAll('#lanternDots .dot')];
  const lanternLayer = document.getElementById('lanternLayer');

  const presetLanterns = [
    { icon: '🌤️', tag: 'Ngủ ngon & nhẹ lòng', text: 'Đèn trời 1: Mong những buổi tối năm Đinh Mùi 2027 của em đều thật êm, giấc ngủ sâu và sớm mai thức dậy nhẹ nhõm.' },
    { icon: '🌿', tag: 'Sức khỏe vững vàng', text: 'Đèn trời 2: Mong sau những ngày hồi phục năm cũ, sức khỏe của em ngày một vững vàng, làm gì cũng thong thả.' },
    { icon: '🤍', tag: 'Được lắng nghe dịu dàng', text: 'Đèn trời 3: Mong xung quanh em luôn có những người biết lắng nghe sự im lặng và tôn trọng nhịp riêng của em.' },
    { icon: '🌅', tag: 'Bình minh 2027 an lành', text: 'Đèn trời 4: Chào bình minh 01/01/2027! Chúc Yến Nhi một năm mới thật an yên, rạng rỡ theo cách của riêng em!' }
  ];

  const spawnFloatingLantern = (tagText, isCustom = false) => {
    if (!lanternLayer || reducedMotion.matches) return;
    const node = document.createElement('div');
    node.className = isCustom ? 'sky-lantern sky-lantern--custom' : 'sky-lantern';
    node.style.left = `${12 + Math.random() * 52}%`;
    node.style.setProperty('--drift-x', `${(Math.random() - 0.5) * 38}px`);

    const glow = document.createElement('div');
    glow.className = 'sky-lantern__glow';
    glow.textContent = isCustom ? '✦' : '♡';

    const tag = document.createElement('span');
    tag.className = 'sky-lantern__tag';
    tag.textContent = tagText;

    node.appendChild(glow);
    node.appendChild(tag);
    lanternLayer.appendChild(node);
    window.setTimeout(() => node.remove(), 6500);
  };

  let lanternIdx = 0;
  const dawnSteps = [0.25, 0.52, 0.78, 1];

  releaseBtn?.addEventListener('click', () => {
    if (!interactiveSky || !lanternText || !lanternIcon || !lanternCount || !releaseLabel) return;
    if (lanternIdx >= presetLanterns.length) {
      lanternIdx = 0;
      interactiveSky.style.setProperty('--dawn', '0');
      lanternText.textContent = 'Chạm nút bên dưới để thả chiếc đèn trời đầu tiên của năm Đinh Mùi 2027 nhé...';
      lanternIcon.textContent = '🏮';
      lanternCount.textContent = '0';
      lanternDots.forEach((d) => d.classList.remove('is-filled'));
      releaseLabel.textContent = 'Thả một chiếc đèn trời';
      return;
    }
    const item = presetLanterns[lanternIdx];
    playLanternChime(lanternIdx);
    spawnFloatingLantern(item.tag, false);
    lanternIdx += 1;
    lanternText.textContent = item.text;
    lanternIcon.textContent = item.icon;
    lanternCount.textContent = String(lanternIdx);
    lanternDots.forEach((d, idx) => d.classList.toggle('is-filled', idx < lanternIdx));
    interactiveSky.style.setProperty('--dawn', String(dawnSteps[lanternIdx - 1]));
    if (lanternIdx === presetLanterns.length) {
      releaseLabel.textContent = 'Bình minh đã lên rồi 🌅 (Thả lại)';
      launchSalvo(4);
    } else {
      releaseLabel.textContent = `Thả chiếc đèn tiếp theo (${lanternIdx}/4)`;
    }
  });

  const customWishForm = document.getElementById('customWishForm');
  const customWishInput = document.getElementById('customWishInput');
  const customWishFeedback = document.getElementById('customWishFeedback');
  const savedWishesWrap = document.getElementById('savedWishesWrap');
  const savedWishesList = document.getElementById('savedWishesList');

  const renderSavedWishes = () => {
    if (!savedWishesWrap || !savedWishesList) return;
    savedWishesList.textContent = '';
    savedWishesWrap.hidden = customWishes.length === 0;
    customWishes.forEach((wishText, index) => {
      const li = document.createElement('li');
      li.className = 'saved-wish-tag';
      const textSpan = document.createElement('span');
      textSpan.className = 'saved-wish-tag__text';
      textSpan.textContent = wishText;

      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.title = 'Thả lại chiếc đèn này';
      replayBtn.setAttribute('aria-label', `Thả lại điều ước: ${wishText}`);
      replayBtn.textContent = '↑';
      replayBtn.addEventListener('click', () => {
        spawnFloatingLantern(wishText, true);
        Cinema.spawnCustomLantern(wishText);
        playLanternChime(3);
        if (customWishFeedback) customWishFeedback.textContent = 'Đã thả lại điều ước của em lên trời và vào Đêm Giao Thừa 2027 rồi nhé!';
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.title = 'Xóa điều ước khỏi danh sách';
      deleteBtn.setAttribute('aria-label', `Xóa điều ước: ${wishText}`);
      deleteBtn.textContent = '×';
      deleteBtn.addEventListener('click', () => {
        customWishes.splice(index, 1);
        safeStorageSet(localStorage, WISHES_KEY, customWishes);
        renderSavedWishes();
        if (customWishFeedback) customWishFeedback.textContent = 'Đã gỡ điều ước khỏi thiết bị.';
      });

      li.appendChild(textSpan);
      li.appendChild(replayBtn);
      li.appendChild(deleteBtn);
      savedWishesList.appendChild(li);
    });
    window.dispatchEvent(new CustomEvent('ny:state-changed'));
  };

  customWishForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!customWishInput) return;
    const text = customWishInput.value.trim();
    if (!text) {
      if (customWishFeedback) customWishFeedback.textContent = 'Em viết vài chữ nho nhỏ rồi thả đèn nhé (hoặc bỏ qua cũng được).';
      customWishInput.focus();
      return;
    }
    const cleanText = text.slice(0, 120);
    customWishes = [cleanText, ...customWishes.filter((w) => w !== cleanText)].slice(0, MAX_WISHES);
    safeStorageSet(localStorage, WISHES_KEY, customWishes);
    renderSavedWishes();
    spawnFloatingLantern(cleanText, true);
    Cinema.spawnCustomLantern(cleanText);
    playLanternChime(3);
    customWishInput.value = '';
    if (customWishFeedback) customWishFeedback.textContent = 'Chiếc đèn của em đã bay lên bầu trời và vào Đêm Giao Thừa 2027 rồi ✨';
  });
  renderSavedWishes();

  // --- 9. Chapter 4: Four Seasons Envelopes ---
  const seasonCards = [...document.querySelectorAll('.season-card')];
  const seasonsProgress = document.getElementById('seasonsProgress');
  const seasonsComplete = document.getElementById('seasonsComplete');
  const openAllSeasonsBtn = document.getElementById('openAllSeasonsBtn');
  const openedSeasons = new Set();

  const setSeasonState = (card, idx, open) => {
    const noteId = card.getAttribute('aria-controls');
    const noteEl = noteId ? document.getElementById(noteId) : null;
    const stateEl = card.querySelector('.season-card__state');
    card.classList.toggle('is-open', open);
    card.setAttribute('aria-expanded', String(open));
    if (noteEl) noteEl.hidden = !open;
    if (stateEl) stateEl.textContent = open ? 'Thu gọn' : 'Mở';
    if (open) openedSeasons.add(card.dataset.season || String(idx));
  };
  const updateSeasonsUI = () => {
    if (seasonsProgress) seasonsProgress.textContent = `${openedSeasons.size} / 4 mùa đã mở`;
    if (seasonsComplete && openedSeasons.size === 4) seasonsComplete.hidden = false;
  };
  seasonCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      const willOpen = !card.classList.contains('is-open');
      setSeasonState(card, idx, willOpen);
      if (willOpen) playSeasonChime(idx);
      updateSeasonsUI();
    });
  });
  openAllSeasonsBtn?.addEventListener('click', () => {
    seasonCards.forEach((card, idx) => setSeasonState(card, idx, true));
    playLanternChime(3);
    updateSeasonsUI();
  });

  // --- 10. Wax-Sealed 2027 Letter ---
  const paper = document.getElementById('letter-paper');
  const content = document.getElementById('letter-content');
  const invitation = document.getElementById('envelope-invitation');
  const openButton = document.getElementById('open-letter');
  const letterHashes = ['#thu-2027', '#letter-title'];

  const openLetter = (shouldFocus = false) => {
    if (!paper || !content || !invitation || !openButton) return;
    const wasClosed = content.hidden;
    content.hidden = false;
    invitation.hidden = true;
    paper.classList.remove('is-sealed');
    paper.classList.add('is-open');
    openButton.setAttribute('aria-expanded', 'true');
    if (wasClosed) {
      launchSalvo(2);
      playLanternChime(3);
    }
    if (shouldFocus) {
      const title = document.getElementById('letter-title');
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
      }
    }
    window.dispatchEvent(new Event('moment:opened'));
  };
  if (letterHashes.includes(location.hash)) openLetter(false);
  openButton?.addEventListener('click', () => openLetter(true));
  document.querySelectorAll('a[href="#thu-2027"], a[href="#letter-title"]').forEach((link) => {
    link.addEventListener('click', () => openLetter(false));
  });
  addEventListener('hashchange', () => {
    if (letterHashes.includes(location.hash)) openLetter(false);
  });

  // --- 11. Accessible Lightbox Album Viewer ---
  const lightbox = document.getElementById('nyLightbox');
  const lbImg = document.getElementById('nyLightboxImg');
  const lbCaption = document.getElementById('nyLightboxCaption');
  const lbClose = document.getElementById('nyLightboxClose');
  const lbPrev = document.getElementById('nyLightboxPrev');
  const lbNext = document.getElementById('nyLightboxNext');
  const triggers = [...document.querySelectorAll('[data-lightbox-src]')];

  const uniqueSlides = [];
  const srcIndexMap = new Map();
  triggers.forEach((btn) => {
    const src = btn.dataset.lightboxSrc;
    if (!src) return;
    if (!srcIndexMap.has(src)) {
      srcIndexMap.set(src, uniqueSlides.length);
      uniqueSlides.push({ src, caption: btn.dataset.lightboxCaption || '' });
    }
  });

  let activeSlideIdx = 0;
  let lastTriggerEl = null;
  const showSlide = (idx) => {
    if (!uniqueSlides.length || !lbImg || !lbCaption) return;
    activeSlideIdx = (idx + uniqueSlides.length) % uniqueSlides.length;
    const slide = uniqueSlides[activeSlideIdx];
    lbImg.src = slide.src;
    lbImg.alt = slide.caption;
    lbCaption.textContent = slide.caption;
  };
  const openLightbox = (src, triggerEl) => {
    if (!lightbox) return;
    lastTriggerEl = triggerEl || null;
    showSlide(srcIndexMap.get(src) ?? 0);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose?.focus();
  };
  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    lastTriggerEl?.focus();
  };

  triggers.forEach((btn) => btn.addEventListener('click', () => openLightbox(btn.dataset.lightboxSrc, btn)));
  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => showSlide(activeSlideIdx - 1));
  lbNext?.addEventListener('click', () => showSlide(activeSlideIdx + 1));
  document.querySelectorAll('[data-lightbox-close]').forEach((el) => el.addEventListener('click', closeLightbox));
  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    else if (event.key === 'ArrowLeft') showSlide(activeSlideIdx - 1);
    else if (event.key === 'ArrowRight') showSlide(activeSlideIdx + 1);
  });

  window.addEventListener('ny:reply-sent', () => {
    launchSalvo(2);
    playLanternChime(3);
  });
})();
