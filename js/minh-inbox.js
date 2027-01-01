/**
 * Trang đọc thư riêng của Minh (hop-thu-minh.html)
 * - Xác thực qua Supabase GoTrue Auth (/auth/v1/*), lưu session trong sessionStorage.
 * - Dữ liệu chỉ được trả về khi RLS xác nhận JWT email === 'minhtda9a@gmail.com'.
 * - Zero `innerHTML` — toàn bộ tin nhắn render qua `textContent` chống XSS tuyệt đối.
 */
(() => {
  'use strict';

  const SESSION_KEY = 'yn-minh-inbox-session';
  const SELECT_COLUMNS =
    'id,created_at,page_moment,sender_name,mood_tag,message,leave_choice,carry_choice,custom_wishes,is_read';

  const setupNotice = document.getElementById('inboxSetupNotice');
  const authView = document.getElementById('inboxAuthView');
  const mainView = document.getElementById('inboxMainView');
  const loginForm = document.getElementById('inboxLoginForm');
  const emailInput = document.getElementById('inboxEmail');
  const passwordInput = document.getElementById('inboxPassword');
  const loginBtn = document.getElementById('inboxLoginBtn');
  const magicLinkBtn = document.getElementById('inboxMagicLinkBtn');
  const authStatus = document.getElementById('inboxAuthStatus');

  const userEmailEl = document.getElementById('inboxUserEmail');
  const refreshBtn = document.getElementById('inboxRefreshBtn');
  const logoutBtn = document.getElementById('inboxLogoutBtn');
  const totalCountEl = document.getElementById('inboxTotalCount');
  const unreadCountEl = document.getElementById('inboxUnreadCount');
  const filterButtons = [...document.querySelectorAll('[data-inbox-filter]')];
  const dataStatus = document.getElementById('inboxDataStatus');
  const emptyBox = document.getElementById('inboxEmpty');
  const emptyTitle = document.getElementById('inboxEmptyTitle');
  const emptyDesc = document.getElementById('inboxEmptyDesc');
  const listEl = document.getElementById('inboxList');

  let session = null;
  let messages = [];
  let activeFilter = 'all';
  let pendingDeleteId = null;

  const getConfig = () => window.YN_SUPABASE_CONFIG || null;
  const baseUrl = () => (getConfig()?.url || '').replace(/\/+$/, '');
  const anonKey = () => getConfig()?.anonKey || '';
  const tableName = () => encodeURIComponent(getConfig()?.table || 'yen_nhi_messages');

  const setStatus = (el, text, tone = 'info') => {
    if (!el) return;
    el.textContent = text;
    el.dataset.tone = tone;
    el.hidden = !text;
  };

  const readStoredSession = () => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  };

  const saveSession = (nextSession) => {
    session = nextSession;
    try {
      if (nextSession) sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {
      /* sessionStorage optional */
    }
  };

  const formatDateTime = (iso) => {
    const date = iso ? new Date(iso) : null;
    if (!date || Number.isNaN(date.getTime())) return 'Không rõ thời gian';
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(date);
  };

  const authHeaders = (token = session?.access_token) => ({
    apikey: anonKey(),
    Authorization: `Bearer ${token || anonKey()}`,
    'Content-Type': 'application/json',
  });

  const showAuthView = (message = '', tone = 'info') => {
    if (authView) authView.hidden = false;
    if (mainView) mainView.hidden = true;
    setStatus(authStatus, message, tone);
  };

  const showMainView = () => {
    if (authView) authView.hidden = true;
    if (mainView) mainView.hidden = false;
    if (userEmailEl) userEmailEl.textContent = session?.user?.email || getConfig()?.recipientEmail || 'minhtda9a@gmail.com';
    setStatus(authStatus, '');
  };

  const parseMagicLinkHash = () => {
    const hash = window.location.hash;
    if (!hash || !hash.includes('access_token=')) return null;
    const params = new URLSearchParams(hash.slice(1));
    const accessToken = params.get('access_token');
    if (!accessToken) return null;
    const refreshToken = params.get('refresh_token') || '';
    const expiresIn = Number(params.get('expires_in') || 3600);
    // Xóa token khỏi URL bar ngay lập tức
    history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: Math.floor(Date.now() / 1000) + expiresIn,
      user: null,
    };
  };

  const verifyUser = async (accessToken) => {
    const res = await fetch(`${baseUrl()}/auth/v1/user`, {
      headers: {
        apikey: anonKey(),
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return null;
    return res.json();
  };

  const refreshAccessToken = async () => {
    if (!session?.refresh_token) return false;
    try {
      const res = await fetch(`${baseUrl()}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          apikey: anonKey(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: session.refresh_token }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data?.access_token) return false;
      saveSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token || session.refresh_token,
        expires_at: data.expires_at || Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
        user: data.user || session.user,
      });
      return true;
    } catch (_) {
      return false;
    }
  };

  const fetchWithAuth = async (url, options = {}) => {
    let res = await fetch(url, {
      ...options,
      headers: {
        ...authHeaders(session?.access_token),
        ...(options.headers || {}),
      },
    });
    if (res.status === 401 && (await refreshAccessToken())) {
      res = await fetch(url, {
        ...options,
        headers: {
          ...authHeaders(session?.access_token),
          ...(options.headers || {}),
        },
      });
    }
    return res;
  };

  const renderMessages = () => {
    if (!listEl || !emptyBox) return;
    const cfg = getConfig();
    const leaveMap = cfg?.choiceLabels?.leave || {};
    const carryMap = cfg?.choiceLabels?.carry || {};

    const total = messages.length;
    const unread = messages.filter((m) => !m.is_read).length;
    if (totalCountEl) totalCountEl.textContent = String(total);
    if (unreadCountEl) unreadCountEl.textContent = String(unread);

    filterButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.inboxFilter === activeFilter));
    });

    const visible = activeFilter === 'unread' ? messages.filter((m) => !m.is_read) : messages;
    listEl.textContent = '';

    if (visible.length === 0) {
      emptyBox.hidden = false;
      if (emptyTitle) {
        emptyTitle.textContent =
          activeFilter === 'unread' && total > 0
            ? 'Bạn đã đọc hết lời nhắn rồi'
            : 'Chưa có lời nhắn nào ở đây';
      }
      if (emptyDesc) {
        emptyDesc.textContent =
          activeFilter === 'unread' && total > 0
            ? 'Chuyển sang mục "Tất cả" để xem lại những lời nhắn trước đó.'
            : 'Khi Yến Nhi gửi lời nhắn từ trang năm mới, thư sẽ hiện ngay ở đây và gửi thông báo về Gmail của bạn.';
      }
      return;
    }

    emptyBox.hidden = true;

    visible.forEach((item) => {
      const card = document.createElement('article');
      card.className = item.is_read ? 'msg-card' : 'msg-card msg-card--unread';

      const top = document.createElement('div');
      top.className = 'msg-card__top';

      const senderRow = document.createElement('div');
      senderRow.className = 'msg-card__sender-row';

      const senderEl = document.createElement('strong');
      senderEl.className = 'msg-card__sender';
      senderEl.textContent = item.sender_name || 'Yến Nhi';
      senderRow.appendChild(senderEl);

      if (!item.is_read) {
        const newBadge = document.createElement('span');
        newBadge.className = 'msg-badge msg-badge--new';
        newBadge.textContent = 'Mới';
        senderRow.appendChild(newBadge);
      }

      if (item.mood_tag) {
        const moodBadge = document.createElement('span');
        moodBadge.className = 'msg-badge msg-badge--mood';
        moodBadge.textContent = item.mood_tag;
        senderRow.appendChild(moodBadge);
      }

      if (item.page_moment) {
        const momentBadge = document.createElement('span');
        momentBadge.className = 'msg-badge msg-badge--moment';
        momentBadge.textContent = item.page_moment;
        senderRow.appendChild(momentBadge);
      }

      const timeEl = document.createElement('time');
      timeEl.className = 'msg-card__time';
      if (item.created_at) timeEl.dateTime = item.created_at;
      timeEl.textContent = formatDateTime(item.created_at);

      top.appendChild(senderRow);
      top.appendChild(timeEl);
      card.appendChild(top);

      const bodyEl = document.createElement('p');
      bodyEl.className = 'msg-card__body';
      bodyEl.textContent = item.message || '';
      card.appendChild(bodyEl);

      const wishes = Array.isArray(item.custom_wishes)
        ? item.custom_wishes.filter((w) => typeof w === 'string' && w.trim().length > 0)
        : [];
      if (item.leave_choice || item.carry_choice || wishes.length > 0) {
        const extrasBox = document.createElement('div');
        extrasBox.className = 'msg-card__extras';

        if (item.leave_choice) {
          const p = document.createElement('p');
          p.textContent = `Cất lại ở 2026: ${leaveMap[item.leave_choice] || item.leave_choice}`;
          extrasBox.appendChild(p);
        }
        if (item.carry_choice) {
          const p = document.createElement('p');
          p.textContent = `Mang sang 2027: ${carryMap[item.carry_choice] || item.carry_choice}`;
          extrasBox.appendChild(p);
        }
        if (wishes.length > 0) {
          const title = document.createElement('p');
          title.textContent = 'Điều ước trên đèn trời:';
          extrasBox.appendChild(title);
          const ul = document.createElement('ul');
          wishes.forEach((wish) => {
            const li = document.createElement('li');
            li.textContent = wish;
            ul.appendChild(li);
          });
          extrasBox.appendChild(ul);
        }
        card.appendChild(extrasBox);
      }

      const actions = document.createElement('div');
      actions.className = 'msg-card__actions';

      const toggleReadBtn = document.createElement('button');
      toggleReadBtn.type = 'button';
      toggleReadBtn.className = 'msg-action-btn';
      toggleReadBtn.textContent = item.is_read ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc';
      toggleReadBtn.addEventListener('click', () => handleToggleRead(item, toggleReadBtn));
      actions.appendChild(toggleReadBtn);

      if (pendingDeleteId === item.id) {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'msg-action-btn';
        cancelBtn.textContent = 'Hủy';
        cancelBtn.addEventListener('click', () => {
          pendingDeleteId = null;
          renderMessages();
        });

        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'msg-action-btn msg-action-btn--confirm';
        confirmBtn.textContent = 'Xác nhận xóa';
        confirmBtn.addEventListener('click', () => handleDelete(item.id, confirmBtn));

        actions.appendChild(cancelBtn);
        actions.appendChild(confirmBtn);
      } else {
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'msg-action-btn msg-action-btn--danger';
        deleteBtn.textContent = 'Xóa';
        deleteBtn.addEventListener('click', () => {
          pendingDeleteId = item.id;
          renderMessages();
        });
        actions.appendChild(deleteBtn);
      }

      card.appendChild(actions);
      listEl.appendChild(card);
    });
  };

  const loadMessages = async () => {
    setStatus(dataStatus, 'Đang tải lời nhắn…', 'info');
    try {
      const endpoint = `${baseUrl()}/rest/v1/${tableName()}?select=${SELECT_COLUMNS}&order=created_at.desc`;
      const res = await fetchWithAuth(endpoint, { method: 'GET' });
      if (res.status === 401 || res.status === 403) {
        saveSession(null);
        showAuthView('Phiên đăng nhập đã hết hạn hoặc tài khoản không có quyền xem thư.', 'error');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      messages = Array.isArray(rows) ? rows : [];
      pendingDeleteId = null;
      setStatus(dataStatus, '');
      renderMessages();
    } catch (error) {
      console.error('Load inbox error:', error);
      setStatus(dataStatus, 'Không tải được lời nhắn lúc này. Bạn nhấn "Làm mới" thử lại nhé.', 'error');
    }
  };

  const handleToggleRead = async (item, btn) => {
    btn.disabled = true;
    const nextRead = !item.is_read;
    try {
      const endpoint = `${baseUrl()}/rest/v1/${tableName()}?id=eq.${encodeURIComponent(item.id)}`;
      const res = await fetchWithAuth(endpoint, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ is_read: nextRead }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      item.is_read = nextRead;
      renderMessages();
    } catch (error) {
      console.error('Toggle read error:', error);
      setStatus(dataStatus, 'Không cập nhật được trạng thái đọc. Vui lòng thử lại.', 'error');
    } finally {
      btn.disabled = false;
    }
  };

  const handleDelete = async (id, btn) => {
    btn.disabled = true;
    try {
      const endpoint = `${baseUrl()}/rest/v1/${tableName()}?id=eq.${encodeURIComponent(id)}`;
      const res = await fetchWithAuth(endpoint, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      messages = messages.filter((m) => m.id !== id);
      pendingDeleteId = null;
      setStatus(dataStatus, 'Đã xóa lời nhắn khỏi hộp thư.', 'info');
      renderMessages();
    } catch (error) {
      console.error('Delete error:', error);
      setStatus(dataStatus, 'Không xóa được lời nhắn. Vui lòng thử lại.', 'error');
    } finally {
      btn.disabled = false;
    }
  };

  loginForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const cfg = getConfig();
    if (!cfg || !cfg.isConfigured()) {
      setStatus(authStatus, 'Chưa cấu hình Supabase trong js/supabase-config.js (xem supabase/SETUP.md).', 'error');
      return;
    }

    const email = (emailInput?.value || '').trim();
    const password = passwordInput?.value || '';
    if (!email || !password) {
      setStatus(authStatus, 'Nhập đủ email và mật khẩu (hoặc dùng nút Gửi Magic Link bên dưới).', 'error');
      return;
    }

    if (loginBtn) loginBtn.disabled = true;
    setStatus(authStatus, 'Đang xác thực…', 'info');

    try {
      const res = await fetch(`${baseUrl()}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          apikey: anonKey(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.access_token) {
        setStatus(authStatus, 'Email hoặc mật khẩu chưa đúng. Bạn kiểm tra lại hoặc dùng Magic Link nhé.', 'error');
        return;
      }

      saveSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token || '',
        expires_at: data.expires_at || Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
        user: data.user || { email },
      });
      if (passwordInput) passwordInput.value = '';
      showMainView();
      await loadMessages();
    } catch (error) {
      console.error('Login error:', error);
      setStatus(authStatus, 'Không kết nối được tới Supabase Auth lúc này.', 'error');
    } finally {
      if (loginBtn) loginBtn.disabled = false;
    }
  });

  magicLinkBtn?.addEventListener('click', async () => {
    const cfg = getConfig();
    if (!cfg || !cfg.isConfigured()) {
      setStatus(authStatus, 'Chưa cấu hình Supabase trong js/supabase-config.js (xem supabase/SETUP.md).', 'error');
      return;
    }

    const email = (emailInput?.value || '').trim();
    if (!email) {
      setStatus(authStatus, 'Hãy nhập email minhtda9a@gmail.com trước nhé.', 'error');
      return;
    }

    magicLinkBtn.disabled = true;
    setStatus(authStatus, 'Đang gửi Magic Link về email của bạn…', 'info');

    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const res = await fetch(`${baseUrl()}/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
        method: 'POST',
        headers: {
          apikey: anonKey(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, create_user: false }),
      });
      if (!res.ok) {
        setStatus(authStatus, 'Không gửi được Magic Link. Hãy kiểm tra Redirect URL trong Supabase Auth.', 'error');
        return;
      }
      setStatus(authStatus, `Đã gửi liên kết đăng nhập về ${email}. Mở Gmail và bấm vào liên kết để vào hộp thư.`, 'info');
    } catch (error) {
      console.error('Magic link error:', error);
      setStatus(authStatus, 'Không kết nối được tới Supabase lúc này.', 'error');
    } finally {
      magicLinkBtn.disabled = false;
    }
  });

  refreshBtn?.addEventListener('click', () => loadMessages());

  logoutBtn?.addEventListener('click', async () => {
    const token = session?.access_token;
    saveSession(null);
    messages = [];
    pendingDeleteId = null;
    if (listEl) listEl.textContent = '';
    if (token && getConfig()?.isConfigured()) {
      await fetch(`${baseUrl()}/auth/v1/logout`, {
        method: 'POST',
        headers: authHeaders(token),
      }).catch(() => {});
    }
    showAuthView('Bạn đã đăng xuất an toàn.', 'info');
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.inboxFilter || 'all';
      renderMessages();
    });
  });

  const init = async () => {
    const cfg = getConfig();
    const configured = Boolean(cfg && cfg.isConfigured());
    if (setupNotice) setupNotice.hidden = configured;

    const hashSession = parseMagicLinkHash();
    const stored = hashSession || readStoredSession();

    if (!configured || !stored?.access_token) {
      showAuthView();
      return;
    }

    session = stored;
    const user = await verifyUser(session.access_token).catch(() => null);
    if (!user) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        saveSession(null);
        showAuthView('Phiên đăng nhập trước đó đã hết hạn. Vui lòng đăng nhập lại.', 'info');
        return;
      }
    } else {
      session.user = user;
      saveSession(session);
    }

    showMainView();
    await loadMessages();
  };

  init();
})();
