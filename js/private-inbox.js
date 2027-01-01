/**
 * Hộp lời nhắn riêng trên nam-moi.html (#gui-minh)
 * - Gửi trực tiếp tới Supabase PostgREST với quyền INSERT-only cho `anon`.
 * - Bắt buộc gửi `Prefer: return=minimal` để không bị lỗi RLS 42501 khi INSERT.
 * - Zero `innerHTML` — toàn bộ nội dung động render qua `textContent`.
 */
(() => {
  'use strict';

  const form = document.getElementById('privateReplyForm');
  if (!form) return;

  const CHOICES_KEY = 'yn-2027-choices';
  const WISHES_KEY = 'yn-2027-custom-wishes';
  const MAX_LEN = 4000;
  const COOLDOWN_MS = 15000;

  const senderInput = document.getElementById('replySender');
  const messageInput = document.getElementById('replyMessage');
  const charCountEl = document.getElementById('replyCharCount');
  const moodButtons = [...form.querySelectorAll('[data-reply-mood]')];
  const extrasWrap = document.getElementById('replyExtrasWrap');
  const includeExtrasCheckbox = document.getElementById('replyIncludeExtras');
  const extrasPreview = document.getElementById('replyExtrasPreview');
  const honeypotInput = document.getElementById('replyWebsite');
  const submitBtn = document.getElementById('replySubmitBtn');
  const submitLabel = document.getElementById('replySubmitLabel');
  const statusEl = document.getElementById('replyStatus');
  const successBox = document.getElementById('replySuccessBox');
  const successText = document.getElementById('replySuccessText');
  const sendAnotherBtn = document.getElementById('replySendAnotherBtn');

  let selectedMood = '';
  let lastSentAt = 0;
  let isSubmitting = false;

  const getConfig = () => window.YN_SUPABASE_CONFIG || null;

  const safeReadJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };

  const setStatus = (text, tone = 'info') => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
    statusEl.hidden = !text;
  };

  const getSavedExtras = () => {
    const rawChoices = safeReadJson(CHOICES_KEY, {});
    const choices = rawChoices && typeof rawChoices === 'object' ? rawChoices : {};
    const leaveChoice = typeof choices.leave === 'string' && choices.leave ? choices.leave : null;
    const carryChoice = typeof choices.carry === 'string' && choices.carry ? choices.carry : null;

    const rawWishes = safeReadJson(WISHES_KEY, []);
    const customWishes = Array.isArray(rawWishes)
      ? rawWishes
          .filter((item) => typeof item === 'string' && item.trim().length > 0)
          .slice(0, 10)
          .map((item) => item.trim().slice(0, 120))
      : [];

    return { leaveChoice, carryChoice, customWishes };
  };

  const renderExtrasPreview = () => {
    if (!extrasWrap || !extrasPreview) return;
    const cfg = getConfig();
    const { leaveChoice, carryChoice, customWishes } = getSavedExtras();
    const hasExtras = Boolean(leaveChoice || carryChoice || customWishes.length);

    extrasWrap.hidden = !hasExtras;
    extrasPreview.textContent = '';

    if (!hasExtras) {
      if (includeExtrasCheckbox) includeExtrasCheckbox.checked = false;
      return;
    }

    const leaveMap = cfg?.choiceLabels?.leave || {};
    const carryMap = cfg?.choiceLabels?.carry || {};

    if (leaveChoice) {
      const li = document.createElement('li');
      const label = leaveMap[leaveChoice] || leaveChoice;
      li.textContent = `Cất lại ở 2026: ${label}`;
      extrasPreview.appendChild(li);
    }

    if (carryChoice) {
      const li = document.createElement('li');
      const label = carryMap[carryChoice] || carryChoice;
      li.textContent = `Mang sang 2027: ${label}`;
      extrasPreview.appendChild(li);
    }

    if (customWishes.length > 0) {
      const li = document.createElement('li');
      li.textContent = `Điều ước đèn trời (${customWishes.length}): ${customWishes.join(' · ')}`;
      extrasPreview.appendChild(li);
    }
  };

  const updateCharCount = () => {
    if (!messageInput || !charCountEl) return;
    const len = messageInput.value.length;
    charCountEl.textContent = `${len} / ${MAX_LEN}`;
    charCountEl.classList.toggle('is-near-limit', len >= MAX_LEN - 200);
  };

  const setMood = (mood) => {
    selectedMood = selectedMood === mood ? '' : mood;
    moodButtons.forEach((btn) => {
      const isSelected = btn.dataset.replyMood === selectedMood;
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  };

  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setMood(btn.dataset.replyMood || '');
    });
  });

  messageInput?.addEventListener('input', () => {
    updateCharCount();
    if (statusEl?.dataset.tone === 'error') setStatus('');
  });

  const showSuccess = (noteText) => {
    form.hidden = true;
    if (successBox) {
      successBox.hidden = false;
      if (successText && noteText) successText.textContent = noteText;
    }
    if (messageInput) messageInput.value = '';
    if (includeExtrasCheckbox) includeExtrasCheckbox.checked = false;
    selectedMood = '';
    moodButtons.forEach((btn) => btn.setAttribute('aria-pressed', 'false'));
    updateCharCount();
    setStatus('');
    window.dispatchEvent(new CustomEvent('ny:reply-sent'));
  };

  sendAnotherBtn?.addEventListener('click', () => {
    if (successBox) successBox.hidden = true;
    form.hidden = false;
    setStatus('');
    messageInput?.focus();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    // Honeypot chống bot: im lặng giả lập gửi thành công, không gọi DB
    if (honeypotInput && honeypotInput.value.trim().length > 0) {
      showSuccess('Lời nhắn của em đã được cất vào hộp thư riêng của Minh rồi nhé.');
      return;
    }

    const message = (messageInput?.value || '').trim();
    if (!message) {
      setStatus('Em viết vài dòng nhỏ trước khi gửi nhé (hoặc bỏ qua cũng không sao đâu).', 'error');
      messageInput?.focus();
      return;
    }
    if (message.length > MAX_LEN) {
      setStatus(`Lời nhắn tối đa ${MAX_LEN} ký tự thôi nhé.`, 'error');
      messageInput?.focus();
      return;
    }

    const now = Date.now();
    if (lastSentAt > 0 && now - lastSentAt < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (now - lastSentAt)) / 1000);
      setStatus(`Minh vừa nhận lời nhắn trước rồi. Em chờ khoảng ${waitSec} giây rồi gửi thêm nhé.`, 'info');
      return;
    }

    const cfg = getConfig();
    if (!cfg || !cfg.isConfigured()) {
      setStatus(
        'Hộp thư riêng chưa được nối khóa Supabase trong js/supabase-config.js (xem hướng dẫn ở supabase/SETUP.md). Khi kết nối xong, lời nhắn sẽ đi thẳng tới hộp thư riêng và email của Minh.',
        'info'
      );
      return;
    }

    const senderName = (senderInput?.value || '').trim().slice(0, 80) || 'Yến Nhi';
    const extras = includeExtrasCheckbox?.checked
      ? getSavedExtras()
      : { leaveChoice: null, carryChoice: null, customWishes: [] };

    const payload = {
      page_moment: cfg.pageMoment || '01.01.2027',
      sender_name: senderName,
      mood_tag: selectedMood || null,
      message,
      leave_choice: extras.leaveChoice,
      carry_choice: extras.carryChoice,
      custom_wishes: extras.customWishes,
    };

    isSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Đang gửi riêng cho Minh…';
    setStatus('Đang niêm phong và gửi về hộp thư riêng của Minh…', 'info');

    try {
      const endpoint = `${cfg.url.replace(/\/+$/, '')}/rest/v1/${encodeURIComponent(cfg.table || 'yen_nhi_messages')}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${cfg.anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errDetail = await response.text().catch(() => '');
        console.error('Supabase insert failed:', response.status, errDetail);
        throw new Error(`HTTP ${response.status}`);
      }

      lastSentAt = Date.now();
      showSuccess(
        'Lời nhắn của em đã đi thẳng vào hộp thư riêng của Minh — không ai khác đọc được đâu. Cảm ơn em đã chia sẻ thật nhẹ nhàng nhé.'
      );
    } catch (error) {
      console.error('Private reply submit error:', error);
      setStatus(
        'Chưa gửi được lúc này vì đường truyền hơi chập chờn. Em thử lại sau một chút nhé, nội dung em viết vẫn còn nguyên ở đây.',
        'error'
      );
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Gửi riêng cho Minh ✦';
    }
  });

  window.addEventListener('ny:state-changed', renderExtrasPreview);
  window.addEventListener('storage', (event) => {
    if (event.key === CHOICES_KEY || event.key === WISHES_KEY || event.key === null) {
      renderExtrasPreview();
    }
  });

  updateCharCount();
  renderExtrasPreview();
})();
