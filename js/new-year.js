/**
 * MÙA MỚI CỦA KHU VƯỜN NHỎ · 01/01/2027
 * Dual audio (Web Audio Music-Box ⇄ A Thousand Years), Pastel Fireworks Canvas,
 * 2026→2027 gentle choices, sky lanterns + custom wishes, 4 seasons & wax letter.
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
      /* Audio is decorative only. */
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
  const playFireworkSparkle = () => playChordChime([783.99, 1046.5, 1318.51, 1567.98], 0.07, 0.045, 0.85);
  const playSeasonChime = (idx = 0) => {
    const notes = [523.25, 587.33, 659.25, 698.46];
    const root = notes[idx % notes.length];
    playChordChime([root, root * 1.25], 0.09, 0.065, 1.1);
  };

  // --- 2. Dual Audio Engine: Music-Box Synth (default) ⇄ A Thousand Years MP3 ---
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

  // Serene gentle New Year music-box lullaby (F-major pentatonic / Auld Lang Syne inspired)
  const NOTE = {
    C4: 261.63, D4: 293.66, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0
  };
  const BEAT = 60 / 68; // ~68 BPM slow dreamy pace
  const melodySequence = [
    // [melodyFreq, beats, optionalBassFreq]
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
    mode: 'musicbox', // 'musicbox' | 'thousand-years'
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
      musicLabels.forEach((el) => {
        el.textContent = this.isPlaying ? 'Tắt nhạc' : 'Bật nhạc';
      });
      const isBox = this.mode === 'musicbox';
      trackNames.forEach((el) => {
        el.textContent = isBox ? 'Hộp nhạc Năm Mới' : 'A Thousand Years';
      });
      trackSubtitles.forEach((el) => {
        el.textContent = isBox
          ? 'Music Box · Tổng hợp dịu êm dành cho 2027'
          : 'Piano & Cello · Dành riêng cho em';
      });
      trackSwitches.forEach((btn) => {
        if (btn.id === 'nyTrackSwitchBtn') {
          btn.title = isBox ? 'Đổi sang A Thousand Years' : 'Đổi sang Hộp nhạc Năm Mới';
        } else {
          btn.textContent = isBox ? 'Đổi sang A Thousand Years' : 'Đổi sang Hộp nhạc';
        }
      });
      trackSwitchShorts.forEach((el) => {
        el.textContent = isBox ? 'Hộp nhạc' : '1000 Yrs';
      });
      if (this.isPlaying) {
        musicHints.forEach((h) => { h.hidden = true; });
      }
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
      if (this.mode === 'musicbox') {
        this.startMusicBox();
      } else {
        await this.startThousandYears();
      }
    },

    async switchTrack() {
      const wasPlaying = this.isPlaying;
      this.stopAll();
      this.mode = this.mode === 'musicbox' ? 'thousand-years' : 'musicbox';
      this.updateUI();
      if (wasPlaying) {
        if (this.mode === 'musicbox') {
          this.startMusicBox();
        } else {
          await this.startThousandYears();
        }
      } else {
        announce(this.mode === 'musicbox'
          ? 'Đã chuyển sang Hộp nhạc Năm Mới.'
          : 'Đã chuyển sang A Thousand Years.');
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
    if (document.hidden) {
      AudioController.stopMusicBox();
    } else if (AudioController.isPlaying && AudioController.mode === 'musicbox') {
      AudioController.startMusicBox();
    }
  });
  addEventListener('pagehide', () => AudioController.rememberSongTime());
  AudioController.updateUI();

  // --- 3. Pastel Fireworks Canvas Engine ---
  const fwCanvas = document.getElementById('fireworksCanvas');
  const fwCtx = fwCanvas?.getContext('2d');
  const fwPalette = ['#f77f98', '#ffb5c5', '#f6c867', '#b8a7ea', '#ffd6ba', '#fffaf3'];
  let fwParticles = [];
  let fwRafId = null;

  const resizeFireworks = () => {
    if (!fwCanvas || !fwCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fwCanvas.width = Math.floor(window.innerWidth * dpr);
    fwCanvas.height = Math.floor(window.innerHeight * dpr);
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', resizeFireworks, { passive: true });
  resizeFireworks();

  const animateFireworks = () => {
    if (!fwCtx) return;
    fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.968;
      p.vy = p.vy * 0.968 + 0.055;
      p.life += 1;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);

      fwCtx.save();
      fwCtx.globalAlpha = alpha;
      fwCtx.strokeStyle = p.color;
      fwCtx.lineWidth = p.size;
      fwCtx.lineCap = 'round';
      fwCtx.beginPath();
      fwCtx.moveTo(p.prevX, p.prevY);
      fwCtx.lineTo(p.x, p.y);
      fwCtx.stroke();

      fwCtx.fillStyle = '#fffaf3';
      fwCtx.globalAlpha = alpha * 0.65;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, Math.max(0.8, p.size * 0.55), 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.restore();

      if (p.life >= p.maxLife) fwParticles.splice(i, 1);
    }

    if (fwParticles.length > 0) {
      fwRafId = requestAnimationFrame(animateFireworks);
    } else {
      fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      fwRafId = null;
    }
  };

  const launchFirework = (originX, originY) => {
    if (!fwCtx || reducedMotion.matches) return;
    const baseColor = fwPalette[Math.floor(Math.random() * fwPalette.length)];
    const accentColor = fwPalette[Math.floor(Math.random() * fwPalette.length)];
    const count = 38;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 2.4 + Math.random() * 4.4;
      fwParticles.push({
        x: originX,
        y: originY,
        prevX: originX,
        prevY: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 2.2,
        color: i % 3 === 0 ? accentColor : baseColor,
        life: 0,
        maxLife: 48 + Math.floor(Math.random() * 34)
      });
    }
    if (!fwRafId) fwRafId = requestAnimationFrame(animateFireworks);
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
        const y = window.innerHeight * (0.16 + Math.random() * 0.34);
        launchFirework(x, y);
      }, i * 260);
    }
  };

  // --- 4. Lantern Garland & Fireflies Toggle ---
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

  // --- 5. Chapter 2: Gentle 2026 -> 2027 Choices + Dynamic Letter P.S. ---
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
      const group = chip.dataset.choiceGroup;
      const id = chip.dataset.choiceId;
      const active = choicesState[group] === id;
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
        reflectionText.textContent = 'Em cứ chọn thong thả theo lòng mình hôm nay. Cái nào em muốn bỏ lại thì để khu vườn giữ giúp, còn điều em muốn mang đi, mình gói thật kỹ sang năm mới nhé.';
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

  // --- 6. Chapter 3: Sky Lanterns & Custom Wish Persistence ---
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
      text: 'Đèn trời 1: Mong những buổi tối năm 2027 của em đều thật êm, giấc ngủ sâu và sớm mai thức dậy nhẹ nhõm.'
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
      lanternText.textContent = 'Chạm nút bên dưới để thả chiếc đèn trời đầu tiên của năm 2027 nhé...';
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

  // Custom wish form (strictly textContent + createElement, ZERO innerHTML)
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
    if (customWishFeedback) {
      customWishFeedback.textContent = 'Chiếc đèn mang điều ước của em đã bay lên bầu trời 2027 rồi ✨';
    }
  });
  renderSavedWishes();

  // --- 7. Chapter 4: Four Seasons Envelopes ---
  const seasonCards = [...document.querySelectorAll('.season-card')];
  const seasonsProgress = document.getElementById('seasonsProgress');
  const seasonsComplete = document.getElementById('seasonsComplete');
  const openedSeasons = new Set();

  seasonCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      const noteId = card.getAttribute('aria-controls');
      const noteEl = noteId ? document.getElementById(noteId) : null;
      const stateEl = card.querySelector('.season-card__state');
      const willOpen = !card.classList.contains('is-open');

      card.classList.toggle('is-open', willOpen);
      card.setAttribute('aria-expanded', String(willOpen));
      if (noteEl) noteEl.hidden = !willOpen;
      if (stateEl) stateEl.textContent = willOpen ? 'Thu gọn' : 'Mở';

      if (willOpen) {
        openedSeasons.add(card.dataset.season || String(idx));
        playSeasonChime(idx);
      }

      if (seasonsProgress) {
        seasonsProgress.textContent = `${openedSeasons.size} / 4 mùa đã mở`;
      }
      if (seasonsComplete && openedSeasons.size === 4) {
        seasonsComplete.hidden = false;
      }
    });
  });

  // --- 8. Chapter 5: Fireworks Stage ---
  const launchFireworksBtn = document.getElementById('launchFireworksBtn');
  const dockFireworksBtn = document.getElementById('nyFireworksBtn');
  const fireworksToast = document.getElementById('fireworksToast');
  const blessings = [
    'Chúc Yến Nhi năm 2027 ngủ thật ngon, thức dậy thật nhẹ lòng! ✨',
    'Chúc mọi điều bình an khẽ gõ cửa nhà em trong cả bốn mùa! 🌸',
    'Chúc sức khỏe của em ngày một vững vàng, cười nhiều hơn âu lo! 🌤️',
    'Không cần vội nở đâu — năm mới cứ dịu dàng đi theo nhịp của riêng em nhé! 🤍'
  ];
  let blessingIdx = 0;

  const triggerCelebrationFireworks = () => {
    launchSalvo(5);
    if (fireworksToast) {
      fireworksToast.textContent = blessings[blessingIdx % blessings.length];
      blessingIdx += 1;
    }
  };
  launchFireworksBtn?.addEventListener('click', triggerCelebrationFireworks);
  dockFireworksBtn?.addEventListener('click', triggerCelebrationFireworks);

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

  if (letterHashes.includes(location.hash)) {
    openLetter(false);
  }
  openButton?.addEventListener('click', () => openLetter(true));
  document.querySelectorAll('a[href="#thu-2027"], a[href="#letter-title"]').forEach((link) => {
    link.addEventListener('click', () => openLetter(false));
  });
  addEventListener('hashchange', () => {
    if (letterHashes.includes(location.hash)) openLetter(false);
  });
})();
