/**
 * MÙA MỚI CỦA KHU VƯỜN NHỎ · 01/01/2027 (NĂM ĐINH MÙI)
 * Dual audio (Web Audio Music-Box ⇄ A Thousand Years),
 * Multi-pattern Midnight Fireworks Theater with lake reflections,
 * Global celebration fireworks overlay, 2026→2027 choices, sky lanterns,
 * 4 seasons, wax-sealed handwritten letter, and accessible Lightbox album.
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

  // --- 1. Shared AudioContext & Gentle SFX ---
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

  const playMusicBoxNote = (freq, startTime, duration = 1.65, volume = 0.085) => {
    const ctx = sharedCtx;
    if (!ctx) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.06);
    osc2.stop(startTime + duration + 0.06);
  };

  const playChordChime = (freqs, step = 0.1, vol = 0.075, dur = 1.15) => {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const base = ctx.currentTime + 0.01;
      freqs.forEach((f, idx) => playMusicBoxNote(f, base + idx * step, dur, vol));
    } catch (_) {
      /* Decorative audio only. */
    }
  };

  const playLanternChime = (stepIdx = 0) => {
    const scale = [
      [523.25, 659.25, 783.99],
      [587.33, 698.46, 880.0],
      [659.25, 783.99, 987.77],
      [698.46, 880.0, 1046.5, 1318.51]
    ];
    playChordChime(scale[stepIdx % scale.length], 0.11, 0.07, 1.4);
  };
  const playFireworkSparkle = () => playChordChime([783.99, 1046.5, 1318.51, 1567.98], 0.065, 0.042, 0.85);
  const playSeasonChime = (idx = 0) => {
    const notes = [523.25, 587.33, 659.25, 698.46];
    const root = notes[idx % notes.length];
    playChordChime([root, root * 1.25], 0.09, 0.065, 1.1);
  };

  // --- 2. Dual Audio Engine: Music-Box Synth (default) ⇄ A Thousand Years ---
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

  if (song) song.volume = 0.4;

  const NOTE = {
    C4: 261.63, D4: 293.66, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0
  };
  const BEAT = 60 / 68;
  const melodySequence = [
    [NOTE.C5, 1, NOTE.F4], [NOTE.F5, 1.5, null], [NOTE.F5, 0.5, null], [NOTE.F5, 1, NOTE.A4],
    [NOTE.A5, 1, NOTE.D4], [NOTE.G5, 1.5, NOTE.Bb4], [NOTE.F5, 0.5, null], [NOTE.G5, 1, NOTE.C4],
    [NOTE.A5, 1, NOTE.F4], [NOTE.F5, 1.5, null], [NOTE.F5, 0.5, null], [NOTE.A5, 1, NOTE.D4],
    [NOTE.C5, 1, NOTE.G4], [NOTE.D5, 2, NOTE.Bb4], [NOTE.C5, 1, NOTE.C4],
    [NOTE.F5, 1.5, NOTE.F4], [NOTE.D5, 0.5, null], [NOTE.C5, 1, NOTE.A4], [NOTE.A4, 1, null],
    [NOTE.Bb4, 1.5, NOTE.Bb4], [NOTE.G4, 0.5, null], [NOTE.A4, 1, NOTE.C4], [NOTE.C5, 1, null],
    [NOTE.D5, 1.5, NOTE.D4], [NOTE.C5, 0.5, null], [NOTE.A4, 1, NOTE.F4], [NOTE.G4, 1, NOTE.C4],
    [NOTE.F4, 2.5, NOTE.F4], [0, 1.5, null]
  ];

  const AudioController = {
    mode: 'musicbox',
    isPlaying: false,
    schedulerId: null,
    noteIdx: 0,
    nextNoteTime: 0,

    rememberSongTime() {
      if (!song || !Number.isFinite(song.currentTime)) return;
      safeStorageSet(sessionStorage, MUSIC_POS_KEY, { time: song.currentTime });
    },

    updateUI() {
      document.body.classList.toggle('music-playing', this.isPlaying);
      musicToggles.forEach((btn) => btn.setAttribute('aria-pressed', String(this.isPlaying)));
      musicLabels.forEach((el) => { el.textContent = this.isPlaying ? 'Tắt nhạc' : 'Bật nhạc'; });
      const isBox = this.mode === 'musicbox';
      trackNames.forEach((el) => { el.textContent = isBox ? 'Hộp nhạc Năm Mới' : 'A Thousand Years'; });
      trackSubtitles.forEach((el) => {
        el.textContent = isBox ? 'Music Box · Tổng hợp dịu êm dành cho 2027' : 'Piano & Cello · Dành riêng cho em';
      });
      trackSwitches.forEach((btn) => {
        if (btn.id === 'nyTrackSwitchBtn') {
          btn.title = isBox ? 'Đổi sang A Thousand Years' : 'Đổi sang Hộp nhạc Năm Mới';
        } else {
          btn.textContent = isBox ? 'Đổi sang A Thousand Years' : 'Đổi sang Hộp nhạc';
        }
      });
      trackSwitchShorts.forEach((el) => { el.textContent = isBox ? 'Hộp nhạc' : '1000 Yrs'; });
      if (this.isPlaying) musicHints.forEach((h) => { h.hidden = true; });
    },

    startMusicBox() {
      const ctx = getAudioCtx();
      if (!ctx) return false;
      this.stopMusicBox();
      this.nextNoteTime = ctx.currentTime + 0.08;
      this.isPlaying = true;
      this.schedulerId = window.setInterval(() => {
        if (document.hidden || !this.isPlaying || this.mode !== 'musicbox' || !sharedCtx) return;
        const horizon = sharedCtx.currentTime + 0.28;
        while (this.nextNoteTime < horizon) {
          const [freq, beats, bass] = melodySequence[this.noteIdx];
          if (freq > 0) playMusicBoxNote(freq, this.nextNoteTime, beats * BEAT * 1.9, 0.085);
          if (bass && bass > 0) playMusicBoxNote(bass, this.nextNoteTime, beats * BEAT * 2.8, 0.042);
          this.nextNoteTime += beats * BEAT;
          this.noteIdx = (this.noteIdx + 1) % melodySequence.length;
        }
      }, 120);
      this.updateUI();
      announce('Đang phát Hộp nhạc Năm Mới 2027.');
      return true;
    },

    stopMusicBox() {
      if (this.schedulerId !== null) {
        clearInterval(this.schedulerId);
        this.schedulerId = null;
      }
    },

    async startThousandYears() {
      if (!song) return false;
      try {
        await song.play();
        this.isPlaying = !song.paused;
        this.updateUI();
        if (this.isPlaying) announce('Đang phát A Thousand Years – Piano & Cello.');
        return this.isPlaying;
      } catch (_) {
        this.isPlaying = false;
        this.updateUI();
        musicHints.forEach((h) => { h.hidden = false; });
        announce('Chạm Bật nhạc để nghe A Thousand Years cùng Minh.');
        return false;
      }
    },

    stopAll() {
      this.stopMusicBox();
      if (song && !song.paused) {
        this.rememberSongTime();
        song.pause();
      }
      this.isPlaying = false;
      this.updateUI();
    },

    async togglePlayback() {
      if (this.isPlaying) {
        this.stopAll();
        announce('Đã tắt nhạc.');
        return;
      }
      if (this.mode === 'musicbox') this.startMusicBox();
      else await this.startThousandYears();
    },

    async switchTrack() {
      const wasPlaying = this.isPlaying;
      this.stopAll();
      this.mode = this.mode === 'musicbox' ? 'thousand-years' : 'musicbox';
      this.updateUI();
      if (wasPlaying) {
        if (this.mode === 'musicbox') this.startMusicBox();
        else await this.startThousandYears();
      } else {
        announce(this.mode === 'musicbox' ? 'Đã chuyển sang Hộp nhạc Năm Mới.' : 'Đã chuyển sang A Thousand Years.');
      }
    }
  };

  musicToggles.forEach((btn) => btn.addEventListener('click', () => { void AudioController.togglePlayback(); }));
  trackSwitches.forEach((btn) => btn.addEventListener('click', () => { void AudioController.switchTrack(); }));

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

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) AudioController.stopMusicBox();
    else if (AudioController.isPlaying && AudioController.mode === 'musicbox') AudioController.startMusicBox();
  });
  addEventListener('pagehide', () => AudioController.rememberSongTime());
  AudioController.updateUI();

  // --- 3. Global Celebration Fireworks Overlay (for dock, lanterns & letter) ---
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
    const count = 44;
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
    if (reducedMotion.matches) {
      announce('Pháo hoa năm mới đã thắp sáng dịu dàng trong khu vườn.');
      return;
    }
    playFireworkSparkle();
    for (let i = 0; i < bursts; i++) {
      window.setTimeout(() => {
        const x = window.innerWidth * (0.18 + Math.random() * 0.64);
        const y = window.innerHeight * (0.15 + Math.random() * 0.34);
        launchOverlayBurst(x, y);
      }, i * 240);
    }
  };

  // --- 4. Midnight Fireworks Theater (Multi-Stage Rockets + 4 Burst Patterns + Lake Reflection) ---
  const theaterCanvas = document.getElementById('theaterFireworksCanvas');
  const theaterStage = document.getElementById('fireworksStage');
  const fwCountEl = document.getElementById('fwCount');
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

  const Theater = (() => {
    const ctx = theaterCanvas?.getContext('2d');
    if (!theaterCanvas || !theaterStage || !ctx) {
      return { launchFinale: () => {}, launchAt: () => {}, setStyle: () => {} };
    }

    let w = 0;
    let h = 0;
    let rockets = [];
    let sparks = [];
    let rafId = null;
    let totalBursts = 0;
    let selectedStyle = 'mix';
    let autoEnabled = !reducedMotion.matches;
    let inView = false;
    let autoTimer = null;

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

    const waterLineY = () => h * 0.77;

    const pickStyle = () => {
      if (selectedStyle !== 'mix') return selectedStyle;
      const pool = ['chrysanthemum', 'willow', 'heart', 'double-ring'];
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const explode = (x, y, style) => {
      totalBursts += 1;
      if (fwCountEl) fwCountEl.textContent = String(totalBursts);

      const palette = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
      const addSpark = (vx, vy, color, size, maxLife, drag, gravity, twinkle = false) => {
        sparks.push({
          x, y, prevX: x, prevY: y, vx, vy, color, size,
          life: 0, maxLife, drag, gravity, twinkle
        });
      };

      if (style === 'heart') {
        const count = 58;
        const scale = Math.min(w, h) * 0.0062;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          addSpark(
            hx * scale * 0.24,
            hy * scale * 0.24,
            i % 2 === 0 ? '#ff7ea5' : '#ffd8e6',
            2.4,
            82 + Math.floor(Math.random() * 20),
            0.968,
            0.028,
            true
          );
        }
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = 0.6 + Math.random() * 1.4;
          addSpark(Math.cos(a) * s, Math.sin(a) * s, '#ffe8a8', 1.8, 52, 0.95, 0.03, true);
        }
      } else if (style === 'willow') {
        const count = 64;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.1;
          const s = 1.6 + Math.random() * 3.1;
          addSpark(
            Math.cos(a) * s,
            Math.sin(a) * s - 0.4,
            i % 3 === 0 ? '#fff0c2' : '#f6c867',
            1.9,
            105 + Math.floor(Math.random() * 38),
            0.956,
            0.072,
            true
          );
        }
      } else if (style === 'double-ring') {
        const outer = 54;
        const inner = 26;
        for (let i = 0; i < outer; i++) {
          const a = (Math.PI * 2 * i) / outer;
          const s = 3.2 + Math.random() * 0.5;
          addSpark(Math.cos(a) * s, Math.sin(a) * s, palette[0], 2.2, 74 + Math.floor(Math.random() * 16), 0.962, 0.04, false);
        }
        for (let i = 0; i < inner; i++) {
          const a = (Math.PI * 2 * i) / inner + 0.08;
          const s = 1.5 + Math.random() * 0.4;
          addSpark(Math.cos(a) * s, Math.sin(a) * s, '#ffe28e', 2.0, 62 + Math.floor(Math.random() * 14), 0.96, 0.036, true);
        }
      } else {
        // Chrysanthemum
        const count = 68;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
          const s = 1.2 + Math.random() * 3.8;
          addSpark(
            Math.cos(a) * s,
            Math.sin(a) * s,
            palette[i % palette.length],
            2.1 + Math.random() * 1.1,
            66 + Math.floor(Math.random() * 28),
            0.964,
            0.048,
            i % 4 === 0
          );
        }
      }
    };

    const launchRocket = (targetX, targetY, style = null) => {
      if (reducedMotion.matches) {
        totalBursts += 1;
        if (fwCountEl) fwCountEl.textContent = String(totalBursts);
        return;
      }
      const startX = targetX + (Math.random() - 0.5) * 60;
      const startY = waterLineY() - 2;
      const tx = Math.max(40, Math.min(w - 40, targetX));
      const ty = Math.max(42, Math.min(waterLineY() - 48, targetY));
      const flightFrames = 26 + Math.floor(Math.random() * 12);
      rockets.push({
        x: startX, y: startY, prevX: startX, prevY: startY,
        vx: (tx - startX) / flightFrames,
        vy: (ty - startY) / flightFrames,
        targetY: ty,
        framesLeft: flightFrames,
        style: style || pickStyle(),
        color: '#ffe4a8'
      });
      ensureLoop();
    };

    const frame = () => {
      const wl = waterLineY();
      // Subtle translucent fade for silky luminous comet trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'lighter';

      // Rockets ascending
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0 || r.y <= r.targetY) {
          explode(r.x, r.y, r.style);
          rockets.splice(i, 1);
        }
      }

      // Sparks & calm mirrored lake reflections
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.life += 1;

        let alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (p.twinkle && p.life > p.maxLife * 0.45 && Math.random() < 0.35) {
          alpha *= 0.25;
        }

        if (p.y < wl) {
          ctx.globalAlpha = alpha * 0.92;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          ctx.globalAlpha = alpha * 0.72;
          ctx.fillStyle = '#fffaf0';
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.8, p.size * 0.55), 0, Math.PI * 2);
          ctx.fill();

          // Lake reflection mirrored across waterLineY
          const refY = wl + (wl - p.y) * 0.34;
          if (refY > wl && refY < h) {
            const ripple = Math.sin(refY * 0.32 + p.life * 0.22) * 3.5;
            ctx.globalAlpha = alpha * 0.24;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(p.x + ripple, refY, p.size * 2.1, p.size * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (p.life >= p.maxLife || p.y > wl + 10) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (rockets.length > 0 || sparks.length > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(frame);
    };

    const launchFinale = () => {
      playFireworkSparkle();
      rotateBlessing();
      const choreography = [
        [0.2, 0.36, 'willow'],
        [0.8, 0.34, 'willow'],
        [0.36, 0.28, 'double-ring'],
        [0.64, 0.28, 'double-ring'],
        [0.5, 0.27, 'heart'],
        [0.5, 0.22, 'chrysanthemum']
      ];
      choreography.forEach(([rx, ry, st], idx) => {
        window.setTimeout(() => launchRocket(w * rx, h * ry, selectedStyle === 'mix' ? st : selectedStyle), idx * 240);
      });
    };

    const syncAutoTimer = () => {
      if (autoTimer !== null) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      if (autoEnabled && inView && !document.hidden && !reducedMotion.matches) {
        autoTimer = window.setInterval(() => {
          launchRocket(w * (0.16 + Math.random() * 0.68), h * (0.18 + Math.random() * 0.3));
        }, 2100);
      }
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const wasInView = inView;
          inView = entry.isIntersecting;
          if (inView && !wasInView && autoEnabled && !reducedMotion.matches) {
            launchRocket(w * 0.34, h * 0.3, 'willow');
            window.setTimeout(() => launchRocket(w * 0.66, h * 0.28, 'heart'), 420);
          }
          syncAutoTimer();
        });
      }, { threshold: 0.2 });
      obs.observe(theaterStage);
    }

    document.addEventListener('visibilitychange', syncAutoTimer);

    theaterStage.addEventListener('click', (event) => {
      const rect = theaterStage.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      launchRocket(x, y);
      playChordChime([698.46, 1046.5], 0.05, 0.032, 0.65);
    });

    fwStyleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStyle = btn.dataset.fwStyle || 'mix';
        fwStyleButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        launchRocket(w * (0.35 + Math.random() * 0.3), h * 0.28, selectedStyle === 'mix' ? 'chrysanthemum' : selectedStyle);
      });
    });

    fwAutoBtn?.addEventListener('click', () => {
      autoEnabled = !autoEnabled;
      fwAutoBtn.setAttribute('aria-pressed', String(autoEnabled));
      syncAutoTimer();
      announce(autoEnabled ? 'Đã bật tự động bắn pháo hoa dịu nhẹ.' : 'Đã tạm dừng tự động bắn pháo hoa.');
    });

    return { launchFinale, launchAt: launchRocket };
  })();

  launchFireworksBtn?.addEventListener('click', () => {
    Theater.launchFinale();
    launchSalvo(3);
  });
  dockFireworksBtn?.addEventListener('click', () => {
    launchSalvo(5);
    rotateBlessing();
  });

  // --- 5. Lantern Garland & Fireflies Toggle ---
  const lanternsBtn = document.getElementById('nyLanternsBtn');
  const lanternsLabel = document.getElementById('nyLanternsLabel');
  document.body.classList.add('lanterns-on');

  lanternsBtn?.addEventListener('click', () => {
    const isNowOn = document.body.classList.toggle('lanterns-on');
    document.body.classList.toggle('fireflies-off', !isNowOn);
    lanternsBtn.setAttribute('aria-pressed', String(isNowOn));
    if (lanternsLabel) lanternsLabel.textContent = isNowOn ? 'Đèn lồng' : 'Bật đèn';
    announce(isNowOn ? 'Đã bật đèn lồng và đom đóm.' : 'Đã tắt đèn lồng và đom đóm.');
  });

  // --- 6. Chapter 2: 2026 -> 2027 Choices + Letter P.S. Sync ---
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
      } else if (leaveMeta) {
        reflectionText.textContent = leaveMeta.reply;
      } else if (carryMeta) {
        reflectionText.textContent = carryMeta.reply;
      } else {
        reflectionText.textContent = 'Em cứ chọn thong thả theo lòng mình hôm nay. Cái nào em muốn bỏ lại thì để khu vườn giữ giúp, còn điều em muốn mang đi, mình gói thật kỹ trên nhành hoa xuân sang năm mới nhé.';
      }
    }

    if (letterPersonalPs) {
      if (leaveMeta && carryMeta) {
        letterPersonalPs.textContent = `${leaveMeta.ps} ${carryMeta.ps}`;
      } else if (leaveMeta) {
        letterPersonalPs.textContent = `${leaveMeta.ps} Chúc những ngày sắp tới của em nhẹ nhõm hơn từng chút một.`;
      } else if (carryMeta) {
        letterPersonalPs.textContent = `${carryMeta.ps} Khu vườn nhỏ luôn mong em bước qua năm 2027 thật êm đềm.`;
      } else {
        letterPersonalPs.textContent = 'Dù em chọn cất lại điều gì ở năm cũ hay mang theo điều gì sang năm mới, chỉ cần em thấy nhẹ nhõm hơn một chút mỗi ngày là anh vui lắm rồi.';
      }
    }
  };

  choiceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.dataset.choiceGroup;
      const id = chip.dataset.choiceId;
      choicesState[group] = choicesState[group] === id ? null : id;
      safeStorageSet(localStorage, CHOICES_KEY, choicesState);
      renderChoices();
      playChordChime(group === 'leave' ? [440, 523.25] : [523.25, 659.25], 0.08, 0.05, 0.9);
    });
  });

  resetChoicesBtn?.addEventListener('click', () => {
    choicesState = { leave: null, carry: null };
    safeStorageSet(localStorage, CHOICES_KEY, choicesState);
    renderChoices();
  });
  renderChoices();

  // --- 7. Chapter 3: Sky Lanterns & Custom Wish Persistence ---
  const interactiveSky = document.getElementById('interactiveSky');
  const releaseBtn = document.getElementById('releaseLanternBtn');
  const releaseLabel = document.getElementById('releaseLanternLabel');
  const lanternIcon = document.getElementById('lanternIcon');
  const lanternText = document.getElementById('lanternText');
  const lanternCount = document.getElementById('lanternCount');
  const lanternDots = [...document.querySelectorAll('#lanternDots .dot')];
  const lanternLayer = document.getElementById('lanternLayer');

  const presetLanterns = [
    {
      icon: '🌤️',
      tag: 'Ngủ ngon & nhẹ lòng',
      text: 'Đèn trời 1: Mong những buổi tối năm Đinh Mùi 2027 của em đều thật êm, giấc ngủ sâu và sớm mai thức dậy nhẹ nhõm.'
    },
    {
      icon: '🌿',
      tag: 'Sức khỏe vững vàng',
      text: 'Đèn trời 2: Mong sau những ngày hồi phục năm cũ, sức khỏe của em ngày một vững vàng, làm gì cũng thong thả.'
    },
    {
      icon: '🤍',
      tag: 'Được lắng nghe dịu dàng',
      text: 'Đèn trời 3: Mong xung quanh em luôn có những người biết lắng nghe sự im lặng và tôn trọng nhịp riêng của em.'
    },
    {
      icon: '🌅',
      tag: 'Bình minh 2027 an lành',
      text: 'Đèn trời 4: Chào bình minh 01/01/2027! Chúc Yến Nhi một năm mới thật an yên, rạng rỡ theo cách của riêng em!'
    }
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

  // Custom wish form (strictly createElement + textContent)
  const WISHES_KEY = 'yn-2027-custom-wishes';
  const MAX_WISHES = 5;
  const customWishForm = document.getElementById('customWishForm');
  const customWishInput = document.getElementById('customWishInput');
  const customWishFeedback = document.getElementById('customWishFeedback');
  const savedWishesWrap = document.getElementById('savedWishesWrap');
  const savedWishesList = document.getElementById('savedWishesList');

  let customWishes = safeStorageGet(localStorage, WISHES_KEY, []);
  if (!Array.isArray(customWishes)) customWishes = [];
  customWishes = customWishes.filter((w) => typeof w === 'string' && w.trim().length > 0).slice(0, MAX_WISHES);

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
        playLanternChime(3);
        if (customWishFeedback) customWishFeedback.textContent = 'Đã thả lại điều ước của em lên bầu trời 2027 rồi nhé!';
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
    playLanternChime(3);
    customWishInput.value = '';
    if (customWishFeedback) customWishFeedback.textContent = 'Chiếc đèn mang điều ước của em đã bay lên bầu trời 2027 rồi ✨';
  });
  renderSavedWishes();

  // --- 8. Chapter 4: Four Seasons Envelopes ---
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

  // --- 9. Wax-Sealed 2027 Letter ---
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

  // --- 10. Accessible Lightbox Album Viewer ---
  const lightbox = document.getElementById('nyLightbox');
  const lbImg = document.getElementById('nyLightboxImg');
  const lbCaption = document.getElementById('nyLightboxCaption');
  const lbClose = document.getElementById('nyLightboxClose');
  const lbPrev = document.getElementById('nyLightboxPrev');
  const lbNext = document.getElementById('nyLightboxNext');
  const triggers = [...document.querySelectorAll('[data-lightbox-src]')];

  // Deduplicate by src so Next/Prev steps cleanly through unique photos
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

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(btn.dataset.lightboxSrc, btn));
  });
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
})();
