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
  const playCountdownBell = (isMidnight = false) => {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime + 0.01;
      if (isMidnight) {
        [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, i) => playSpringBell(f, now + i * 0.075, 1.8, 0.06));
      } else {
        playSpringBell(987.77, now, 0.55, 0.055);
      }
    } catch (_) {}
  };
  const playSeasonChime = (idx = 0) => {
    const notes = [587.33, 659.25, 739.99, 880.0];
    const root = notes[idx % notes.length];
    playChordChime([root, root * 1.25], 0.08, 0.06, 1.0);
  };

  // --- 2. Dual Audio Engine: Nhạc Xuân Việt (default) ⇄ A Thousand Years ---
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

  // Authentic Vietnamese Spring Pentatonic (D Major Ngũ Cung Xuân: D, E, F#, A, B)
  const N = {
    D3: 146.83, E3: 164.81, Fs3: 185.0, G3: 196.0, A3: 220.0, B3: 246.94,
    D4: 293.66, E4: 329.63, Fs4: 369.99, A4: 440.0, B4: 493.88,
    D5: 587.33, E5: 659.25, Fs5: 739.99, A5: 880.0, B5: 987.77,
    D6: 1174.66
  };
  const BEAT = 60 / 98; // Warm joyful Vietnamese spring tempo (~98 BPM)
  // [melodyFreq, beats, bassFreq, slideFromFreq, bellAccentFreq]
  const vnSpringMelody = [
    // Phrase 1 — Rộn ràng đón xuân
    [N.A4, 0.5, N.D3, null, null], [N.B4, 0.5, null, null, null], [N.D5, 1, null, N.B4, N.D6],
    [N.E5, 0.5, N.A3, null, null], [N.Fs5, 0.5, null, N.E5, null], [N.E5, 0.5, null, null, null], [N.D5, 0.5, null, null, null],
    [N.B4, 1, N.G3, N.A4, null], [N.A4, 0.5, null, null, null], [N.B4, 0.5, null, null, null], [N.D5, 1.5, N.D3, null, N.A5], [0, 0.5, null, null, null],

    // Phrase 2 — Hoa mai hoa đào khoe sắc
    [N.Fs5, 0.5, N.D3, N.E5, N.D6], [N.A5, 0.5, null, null, null], [N.Fs5, 1, null, null, null],
    [N.E5, 0.5, N.A3, null, null], [N.Fs5, 0.5, null, null, null], [N.E5, 1, null, N.D5, null],
    [N.D5, 0.5, N.B3, null, null], [N.B4, 0.5, null, null, null], [N.A4, 0.5, null, null, null], [N.Fs4, 0.5, null, null, null],
    [N.A4, 1.5, N.A3, N.Fs4, N.E5], [0, 0.5, null, null, null],

    // Phrase 3 — Nâng niu dịu dàng ngày đầu năm
    [N.D5, 1, N.D3, N.B4, N.D6], [N.E5, 0.5, null, null, null], [N.Fs5, 0.5, null, null, null],
    [N.A5, 1, N.Fs3, N.Fs5, N.A5], [N.B5, 0.5, null, N.A5, null], [N.A5, 0.5, null, null, null],
    [N.Fs5, 1, N.G3, null, null], [N.E5, 0.5, null, null, null], [N.D5, 0.5, null, null, null],
    [N.E5, 1.5, N.A3, N.D5, N.A5], [0, 0.5, null, null, null],

    // Phrase 4 — Chúc bình an bốn mùa
    [N.A5, 0.5, N.D3, null, N.D6], [N.Fs5, 0.5, null, null, null], [N.E5, 0.5, null, null, null], [N.D5, 0.5, null, null, null],
    [N.B4, 1, N.G3, N.A4, null], [N.D5, 1, N.A3, null, null],
    [N.Fs5, 0.5, N.D3, N.E5, null], [N.E5, 0.5, null, null, null], [N.D5, 2, N.D3, null, N.D6], [0, 1, null, null, null]
  ];

  const AudioController = {
    mode: 'vn-spring', // 'vn-spring' | 'thousand-years'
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
      document.querySelectorAll('[data-ny-audio-cta-label]').forEach((el) => {
        el.textContent = this.isPlaying ? 'Đang phát' : 'Bật nhạc Xuân';
      });
      const isSpring = this.mode === 'vn-spring';
      trackNames.forEach((el) => { el.textContent = isSpring ? 'Giai Điệu Xuân Việt' : 'A Thousand Years'; });
      trackSubtitles.forEach((el) => {
        el.textContent = isSpring
          ? 'Nhạc Xuân Việt · Đàn Tranh & Hộp nhạc Tết'
          : 'Piano & Cello · Dành riêng cho em';
      });
      trackSwitches.forEach((btn) => {
        if (btn.id === 'nyTrackSwitchBtn') {
          btn.title = isSpring ? 'Đổi sang A Thousand Years' : 'Đổi sang Giai Điệu Xuân Việt';
        } else {
          btn.textContent = isSpring ? 'Đổi sang A Thousand Years' : 'Đổi sang Nhạc Xuân Việt';
        }
      });
      trackSwitchShorts.forEach((el) => { el.textContent = isSpring ? 'Nhạc Xuân' : '1000 Yrs'; });
      if (this.isPlaying) musicHints.forEach((h) => { h.hidden = true; });
    },

    startVnSpring() {
      const ctx = getAudioCtx();
      if (!ctx) return false;
      this.stopSynth();
      this.nextNoteTime = ctx.currentTime + 0.06;
      this.isPlaying = true;
      this.schedulerId = window.setInterval(() => {
        if (document.hidden || !this.isPlaying || this.mode !== 'vn-spring' || !sharedCtx) return;
        const horizon = sharedCtx.currentTime + 0.28;
        while (this.nextNoteTime < horizon) {
          const [freq, beats, bass, slideFrom, bell] = vnSpringMelody[this.noteIdx];
          if (freq > 0) playDanTranhNote(freq, this.nextNoteTime, Math.max(0.45, beats * BEAT * 1.45), 0.088, slideFrom);
          if (bass && bass > 0) playDanTranhNote(bass, this.nextNoteTime, Math.max(0.85, beats * BEAT * 2.1), 0.048, null);
          if (bell && bell > 0) playSpringBell(bell, this.nextNoteTime, 1.15, 0.036);
          this.nextNoteTime += beats * BEAT;
          this.noteIdx = (this.noteIdx + 1) % vnSpringMelody.length;
        }
      }, 110);
      this.updateUI();
      announce('Đang phát Giai Điệu Xuân Việt – Đàn Tranh và hộp nhạc Tết.');
      return true;
    },

    stopSynth() {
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

    ensurePlayingForFilm() {
      if (this.isPlaying) return;
      if (this.mode === 'vn-spring') this.startVnSpring();
      else void this.startThousandYears();
    },

    stopAll() {
      this.stopSynth();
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
      if (this.mode === 'vn-spring') this.startVnSpring();
      else await this.startThousandYears();
    },

    async switchTrack() {
      const wasPlaying = this.isPlaying;
      this.stopAll();
      this.mode = this.mode === 'vn-spring' ? 'thousand-years' : 'vn-spring';
      this.updateUI();
      if (wasPlaying) {
        if (this.mode === 'vn-spring') this.startVnSpring();
        else await this.startThousandYears();
      } else {
        announce(this.mode === 'vn-spring' ? 'Đã chuyển sang Giai Điệu Xuân Việt.' : 'Đã chuyển sang A Thousand Years.');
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
    if (document.hidden) AudioController.stopSynth();
    else if (AudioController.isPlaying && AudioController.mode === 'vn-spring') AudioController.startVnSpring();
  });
  // Softly auto-start Vietnamese Spring music on first user gesture (unless user explicitly paused)
  let userPausedMusic = false;
  musicToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      userPausedMusic = AudioController.isPlaying;
    }, { capture: true });
  });
  const startAudioOnFirstGesture = (event) => {
    if (userPausedMusic || AudioController.isPlaying) return;
    if (event.target?.closest?.('[data-ny-music-toggle], [data-ny-track-switch]')) return;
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

  const FILM_DURATION = 42;
  const sceneMeta = [
    { id: 1, start: 0, end: 8, badge: '✦ CẢNH 01 / 05 · ĐÊM CUỐI NĂM' },
    { id: 2, start: 8, end: 18, badge: '🏮 CẢNH 02 / 05 · THẢ ĐÈN TRỜI' },
    { id: 3, start: 18, end: 22, badge: '⏳ CẢNH 03 / 05 · ĐẾM NGƯỢC 00:00' },
    { id: 4, start: 22, end: 34, badge: '🎆 CẢNH 04 / 05 · PHÁO HOA GIAO THỪA' },
    { id: 5, start: 34, end: 42, badge: '🌅 CẢNH 05 / 05 · BÌNH MINH ĐINH MÙI' }
  ];
  const subtitles = [
    [0, 4, 'Đêm cuối năm 2026 dịu êm — ngồi lại một chút bên hiên trà ấm cùng bé dê bông nhỏ nhé.'],
    [4, 8, 'Cảm ơn em vì đã đi qua cả những ngày mưa giông lẫn những ngày hồi phục thật can đảm.'],
    [8, 13, 'Bây giờ, cùng thả lên trời những chiếc đèn ước nguyện đầu tiên của năm Đinh Mùi…'],
    [13, 18, 'Mong giấc ngủ sâu hơn, lòng nhẹ nhõm hơn, và những buổi sáng thật bình yên.'],
    [18, 21, 'Cùng đếm ngược sang khoảnh khắc giao thừa 2027 nhé…'],
    [21, 22, '00:00 — Chúc Mừng Năm Mới Đinh Mùi 2027, Yến Nhi! ✨'],
    [22, 28, 'Màn pháo hoa trên mặt hồ đêm thắp sáng riêng cho nụ cười dịu dàng của em.'],
    [28, 34, 'Không cần vội nở đâu — năm mới cứ thong thả theo nhịp riêng của em thôi nhé.'],
    [34, 42, 'Bình minh đầu tiên của 2027 đã lên rồi. Chào năm mới thật an lành, Yến Nhi ✦']
  ];

  // Timed choreographed film events [timestampSec, action]
  const filmCues = [
    [8.2, 'lantern-wave-1'],
    [9.6, 'lantern-custom'],
    [10.8, 'lantern-wave-2'],
    [12.4, 'lantern-wave-3'],
    [14.0, 'lantern-wave-2'],
    [15.6, 'lantern-wave-1'],
    [17.0, 'lantern-wave-3'],
    [18.0, 'count-3'],
    [19.0, 'count-2'],
    [20.0, 'count-1'],
    [21.0, 'count-0'],
    [22.1, 'fw-pair-willow'],
    [23.8, 'fw-center-double'],
    [25.4, 'fw-left-right-chrys'],
    [27.0, 'fw-willow-cascade'],
    [28.6, 'fw-heart-center'],
    [30.2, 'fw-twin-peony'],
    [31.6, 'fw-finale-salvo'],
    [34.2, 'dawn-petals']
  ];

  const filmWishTags = [
    'Bình an 2027', 'Ngủ thật ngon', 'Khỏe mạnh nhé', 'Nhẹ lòng thôi', 'Tự do nở hoa', 'Đinh Mùi ấm áp'
  ];

  const formatClock = (sec) => {
    const clamped = Math.max(0, Math.min(FILM_DURATION, Math.floor(sec)));
    const mm = String(Math.floor(clamped / 60)).padStart(2, '0');
    const ss = String(clamped % 60).padStart(2, '0');
    return `${mm}:${ss} / 00:42`;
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
      const pool = ['chrysanthemum', 'willow', 'heart', 'double-ring'];
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const spawnLantern = (xRatio = null, label = '', sizeScale = null, custom = false) => {
      totalLanterns += 1;
      if (cinemaLanternCountEl) cinemaLanternCountEl.textContent = String(totalLanterns);
      const scale = sizeScale ?? (0.65 + Math.random() * 0.65);
      lanterns.push({
        x: w * (xRatio ?? (0.1 + Math.random() * 0.8)),
        y: h * (0.78 + Math.random() * 0.14),
        vy: (24 + Math.random() * 20) * (0.75 + scale * 0.35),
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 8 + Math.random() * 14,
        scale,
        custom,
        label: label ? label.slice(0, 26) : '',
        flickerPhase: Math.random() * Math.PI * 2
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

    const explode = (x, y, style) => {
      totalBursts += 1;
      if (fwCountEl) fwCountEl.textContent = String(totalBursts);

      const palette = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
      const addSpark = (vx, vy, color, size, maxLife, drag, gravity, twinkle = false) => {
        sparks.push({ x, y, prevX: x, prevY: y, vx, vy, color, size, life: 0, maxLife, drag, gravity, twinkle });
      };

      if (style === 'heart') {
        const count = 58;
        const scale = Math.min(w, h) * 0.0064;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          addSpark(hx * scale * 0.24, hy * scale * 0.24, i % 2 === 0 ? '#ff7ea5' : '#ffd8e6', 2.4, 86, 0.968, 0.026, true);
        }
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = 0.6 + Math.random() * 1.4;
          addSpark(Math.cos(a) * s, Math.sin(a) * s, '#ffe8a8', 1.8, 52, 0.95, 0.03, true);
        }
      } else if (style === 'willow') {
        for (let i = 0; i < 64; i++) {
          const a = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.1;
          const s = 1.6 + Math.random() * 3.1;
          addSpark(Math.cos(a) * s, Math.sin(a) * s - 0.4, i % 3 === 0 ? '#fff0c2' : '#f6c867', 1.9, 110 + Math.floor(Math.random() * 32), 0.956, 0.072, true);
        }
      } else if (style === 'double-ring') {
        for (let i = 0; i < 54; i++) {
          const a = (Math.PI * 2 * i) / 54;
          addSpark(Math.cos(a) * (3.2 + Math.random() * 0.4), Math.sin(a) * (3.2 + Math.random() * 0.4), palette[0], 2.2, 76, 0.962, 0.04, false);
        }
        for (let i = 0; i < 26; i++) {
          const a = (Math.PI * 2 * i) / 26 + 0.08;
          addSpark(Math.cos(a) * 1.6, Math.sin(a) * 1.6, '#ffe28e', 2.0, 62, 0.96, 0.036, true);
        }
      } else {
        for (let i = 0; i < 68; i++) {
          const a = (Math.PI * 2 * i) / 68 + (Math.random() - 0.5) * 0.12;
          const s = 1.2 + Math.random() * 3.8;
          addSpark(Math.cos(a) * s, Math.sin(a) * s, palette[i % palette.length], 2.1 + Math.random(), 70 + Math.floor(Math.random() * 24), 0.964, 0.048, i % 4 === 0);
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
      rockets.push({
        x: startX, y: startY, prevX: startX, prevY: startY,
        vx: (tx - startX) / frames,
        vy: (ty - startY) / frames,
        targetY: ty, framesLeft: frames,
        style: style || pickStyle(), color: '#ffe4a8'
      });
    };

    const launchFinale = () => {
      playFireworkSparkle();
      rotateBlessing();
      [
        [0.2, 0.34, 'willow'],
        [0.8, 0.34, 'willow'],
        [0.36, 0.27, 'double-ring'],
        [0.64, 0.27, 'double-ring'],
        [0.5, 0.26, 'heart'],
        [0.5, 0.2, 'chrysanthemum']
      ].forEach(([rx, ry, st], idx) => {
        window.setTimeout(() => launchRocket(w * rx, h * ry, selectedStyle === 'mix' ? st : selectedStyle), idx * 220);
      });
    };

    const triggerCue = (action) => {
      switch (action) {
        case 'lantern-wave-1':
          spawnLantern(0.18, filmWishTags[0], 0.85, false);
          spawnLantern(0.78, '', 0.72, false);
          spawnLantern(0.42, '', 0.65, false);
          playLanternChime(0);
          break;
        case 'lantern-custom': {
          const wish = customWishes[0] || 'Bình an nhé Yến Nhi';
          spawnLantern(0.5, wish, 1.18, true);
          spawnLantern(0.28, filmWishTags[1], 0.88, false);
          playLanternChime(1);
          break;
        }
        case 'lantern-wave-2':
          spawnLantern(0.25, '', 0.75, false);
          spawnLantern(0.62, filmWishTags[2], 0.92, false);
          spawnLantern(0.84, '', 0.68, false);
          break;
        case 'lantern-wave-3':
          spawnLantern(0.35, filmWishTags[3], 0.85, false);
          spawnLantern(0.68, filmWishTags[4], 0.9, false);
          spawnLantern(0.14, '', 0.66, false);
          playLanternChime(2);
          break;
        case 'count-3':
          showCountdown('3', 'Đếm ngược sang năm Đinh Mùi 2027', false);
          playCountdownBell(false);
          break;
        case 'count-2':
          showCountdown('2', 'Sẵn sàng đón bình minh mới nhé…', false);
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
        case 'fw-pair-willow':
          hideCountdown();
          launchRocket(w * 0.24, h * 0.32, 'willow');
          launchRocket(w * 0.76, h * 0.32, 'willow');
          break;
        case 'fw-center-double':
          launchRocket(w * 0.5, h * 0.25, 'double-ring');
          break;
        case 'fw-left-right-chrys':
          launchRocket(w * 0.2, h * 0.28, 'chrysanthemum');
          launchRocket(w * 0.8, h * 0.26, 'chrysanthemum');
          break;
        case 'fw-willow-cascade':
          launchRocket(w * 0.35, h * 0.24, 'willow');
          launchRocket(w * 0.65, h * 0.26, 'willow');
          break;
        case 'fw-heart-center':
          launchRocket(w * 0.5, h * 0.26, 'heart');
          rotateBlessing();
          break;
        case 'fw-twin-peony':
          launchRocket(w * 0.26, h * 0.3, 'double-ring');
          launchRocket(w * 0.74, h * 0.3, 'double-ring');
          break;
        case 'fw-finale-salvo':
          launchFinale();
          break;
        case 'dawn-petals':
          spawnPetals(28);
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
      if (endCardEl) endCardEl.hidden = t < 40.5;
      if (scene.id !== lastScene) {
        lastScene = scene.id;
        if (scene.id === 1 && !reducedMotion.matches) spawnStardust(12);
        if (scene.id === 5 && !reducedMotion.matches) spawnPetals(18);
      }
    };

    const seekTo = (sec, autoPlay = true) => {
      const target = Math.max(0, Math.min(FILM_DURATION, sec));
      currentTime = target;
      hasStarted = true;
      if (posterEl) posterEl.hidden = true;
      firedCues = new Set(filmCues.filter(([ct]) => ct < target - 0.1).map(([ct]) => ct));
      syncTimelineUI(currentTime);

      // Immediately populate fitting visual life for scrubbed scenes
      if (target >= 8 && target < 18) {
        spawnLantern(0.28, customWishes[0] || filmWishTags[0], 0.96, Boolean(customWishes[0]));
        spawnLantern(0.72, filmWishTags[2], 0.8, false);
        spawnLantern(0.5, '', 0.72, false);
      } else if (target >= 18 && target < 22) {
        const rem = Math.max(0, Math.ceil(21 - target));
        if (rem >= 1 && rem <= 3) showCountdown(String(rem), 'Đếm ngược sang năm Đinh Mùi 2027', false);
        else showCountdown('00:00 · 2027', 'Chúc Mừng Năm Mới Yến Nhi! ✨', true);
      } else if (target >= 22 && target < 34) {
        launchRocket(w * 0.32, h * 0.3, 'willow');
        launchRocket(w * 0.68, h * 0.28, 'heart');
      } else if (target >= 34) {
        spawnPetals(22);
      }

      if (autoPlay) setPlaying(true);
    };

    const setPlaying = (playing) => {
      isPlaying = playing;
      theaterStage.classList.toggle('is-playing', isPlaying);
      if (playIcon) playIcon.textContent = isPlaying ? '⏸' : '▶';
      if (playLabel) playLabel.textContent = isPlaying ? 'Tạm dừng' : 'Xem phim';
      if (isPlaying) {
        hasStarted = true;
        if (posterEl) posterEl.hidden = true;
        AudioController.ensurePlayingForFilm();
      }
      syncAutoTimer();
    };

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

    // Main continuous render loop
    const drawLantern = (l, nowSec) => {
      const swayX = Math.sin(nowSec * 1.15 + l.swayPhase) * l.swayAmp;
      const lx = l.x + swayX;
      const ly = l.y;
      const flicker = 0.88 + Math.sin(nowSec * 6.5 + l.flickerPhase) * 0.12;
      const bw = 20 * l.scale;
      const bh = 26 * l.scale;

      // Soft outer halo
      const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, bh * 1.85);
      halo.addColorStop(0, l.custom ? `rgba(255, 224, 238, ${0.55 * flicker})` : `rgba(255, 210, 128, ${0.46 * flicker})`);
      halo.addColorStop(1, 'rgba(255, 160, 100, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, bh * 1.85, 0, Math.PI * 2);
      ctx.fill();

      // Paper lantern body
      const bodyGrad = ctx.createLinearGradient(lx, ly - bh / 2, lx, ly + bh / 2);
      if (l.custom) {
        bodyGrad.addColorStop(0, '#ffeef5');
        bodyGrad.addColorStop(0.55, '#ffc2d6');
        bodyGrad.addColorStop(1, '#f6b95b');
      } else {
        bodyGrad.addColorStop(0, '#fff7d6');
        bodyGrad.addColorStop(0.6, '#f9c066');
        bodyGrad.addColorStop(1, '#ea8262');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(lx - bw / 2, ly - bh / 2, bw, bh, [bw * 0.44, bw * 0.44, bw * 0.28, bw * 0.28]);
      ctx.fill();

      // Warm candle core
      ctx.fillStyle = `rgba(255, 252, 230, ${0.95 * flicker})`;
      ctx.beginPath();
      ctx.arc(lx, ly + bh * 0.24, Math.max(2, bw * 0.16), 0, Math.PI * 2);
      ctx.fill();

      // Optional floating wish label
      if (l.label) {
        ctx.font = `500 ${Math.max(10, Math.round(11 * l.scale))}px "Be Vietnam Pro", sans-serif`;
        const metrics = ctx.measureText(l.label);
        const padX = 7;
        const tw = metrics.width + padX * 2;
        const th = 19;
        ctx.fillStyle = 'rgba(11, 13, 27, 0.72)';
        ctx.beginPath();
        ctx.roundRect(lx - tw / 2, ly + bh / 2 + 5, tw, th, 9);
        ctx.fill();
        ctx.fillStyle = '#fff5dc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(l.label, lx, ly + bh / 2 + 5 + th / 2);
      }

      // Soft lake reflection
      const wl = waterLineY();
      if (ly < wl) {
        const refY = wl + (wl - ly) * 0.24;
        if (refY < h) {
          ctx.fillStyle = `rgba(255, 198, 120, ${0.14 * flicker})`;
          ctx.beginPath();
          ctx.ellipse(lx, refY, bw * 0.9, 3.2 * l.scale, 0, 0, Math.PI * 2);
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

      // Fireworks (additive glow + lake reflections)
      const wl = waterLineY();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0 || r.y <= r.targetY) {
          explode(r.x, r.y, r.style);
          rockets.splice(i, 1);
        }
      }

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
        if (p.twinkle && p.life > p.maxLife * 0.45 && Math.random() < 0.35) alpha *= 0.25;

        if (p.y < wl) {
          ctx.globalAlpha = alpha * 0.95;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          ctx.globalAlpha = alpha * 0.78;
          ctx.fillStyle = '#fffaf0';
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.9, p.size * 0.58), 0, Math.PI * 2);
          ctx.fill();

          const refY = wl + (wl - p.y) * 0.32;
          if (refY > wl && refY < h) {
            const ripple = Math.sin(refY * 0.34 + p.life * 0.22) * 3.5;
            ctx.globalAlpha = alpha * 0.28;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(p.x + ripple, refY, p.size * 2.2, p.size * 0.75, 0, 0, Math.PI * 2);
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
      spawnLantern(0.2 + Math.random() * 0.6, wish, isCustom ? 1.15 : 0.92, isCustom);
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
            // Automatically start the 42s New Year film the moment it enters view
            seekTo(0, true);
          } else if (!inView && isPlaying) {
            setPlaying(false);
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
        if (customWishFeedback) customWishFeedback.textContent = 'Đã thả lại điều ước của em lên trời và vào thước phim rồi nhé!';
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
    Cinema.spawnCustomLantern(cleanText);
    playLanternChime(3);
    customWishInput.value = '';
    if (customWishFeedback) customWishFeedback.textContent = 'Chiếc đèn của em đã bay lên bầu trời và vào thước phim 2027 rồi ✨';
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
})();
