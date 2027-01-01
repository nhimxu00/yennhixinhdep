/**
 * Supabase Edge Function: notify-minh
 * Được gọi tự động bởi Database Webhook mỗi khi có dòng INSERT mới
 * trong bảng `public.yen_nhi_messages`, gửi email thông báo tới minhtda9a@gmail.com
 * qua Resend API (zero secrets trên GitHub Pages).
 *
 * Biến môi trường cần thiết (Edge Function Secrets):
 * - RESEND_API_KEY   : API key từ resend.com (bắt buộc)
 * - WEBHOOK_SECRET   : chuỗi bí mật dùng chung với header `x-webhook-secret` (bắt buộc)
 * - MINH_EMAIL       : mặc định 'minhtda9a@gmail.com'
 * - RESEND_FROM      : mặc định 'Khu Vườn Nhỏ 2027 <onboarding@resend.dev>'
 * - INBOX_URL        : mặc định 'https://nhimxu00.github.io/yennhixinhdep/hop-thu-minh.html'
 */

interface LetterRecord {
  id?: string;
  created_at?: string;
  page_moment?: string;
  sender_name?: string;
  mood_tag?: string | null;
  message?: string;
  leave_choice?: string | null;
  carry_choice?: string | null;
  custom_wishes?: unknown;
}

interface WebhookPayload {
  type?: string;
  table?: string;
  schema?: string;
  record?: LetterRecord;
}

const LEAVE_LABELS: Record<string, string> = {
  sleep: 'Những đêm khó ngủ',
  strong: 'Áp lực phải cố tỏ ra ổn',
  silence: 'Những điều chưa kịp cất lời',
  recovery: 'Sự mệt mỏi của những ngày hồi phục',
};

const CARRY_LABELS: Record<string, string> = {
  lightness: 'Những buổi sáng nhẹ lòng',
  'own-pace': 'Nhịp đi chậm rãi của riêng em',
  'ordinary-peace': 'Những ngày bình thường mà bình yên',
  bloom: 'Tự do nở hoa vào mùa em chọn',
};

const escapeHtml = (input: string): string =>
  input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const timingSafeEqual = (a: string, b: string): boolean => {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i += 1) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
};

const formatVietnamTime = (iso?: string): string => {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return 'Vừa xong';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const webhookSecret = Deno.env.get('WEBHOOK_SECRET') ?? '';
  if (!webhookSecret) {
    console.error('WEBHOOK_SECRET is not configured');
    return jsonResponse({ error: 'Webhook secret not configured' }, 500);
  }

  const providedSecret = req.headers.get('x-webhook-secret') ?? '';
  if (!providedSecret || !timingSafeEqual(providedSecret, webhookSecret)) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY') ?? '';
  if (!resendApiKey) {
    console.error('RESEND_API_KEY is not configured');
    return jsonResponse({ error: 'RESEND_API_KEY not configured' }, 500);
  }

  let payload: WebhookPayload;
  try {
    payload = (await req.json()) as WebhookPayload;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  if (payload.type && payload.type !== 'INSERT') {
    return jsonResponse({ ok: true, skipped: `Ignored event ${payload.type}` });
  }
  if (payload.table && payload.table !== 'yen_nhi_messages') {
    return jsonResponse({ ok: true, skipped: `Ignored table ${payload.table}` });
  }

  const record = payload.record;
  if (!record || typeof record.message !== 'string' || !record.message.trim()) {
    return jsonResponse({ error: 'Missing message record' }, 400);
  }

  const toEmail = Deno.env.get('MINH_EMAIL') || 'minhtda9a@gmail.com';
  const fromEmail =
    Deno.env.get('RESEND_FROM') || 'Khu Vườn Nhỏ 2027 <onboarding@resend.dev>';
  const inboxUrl =
    Deno.env.get('INBOX_URL') ||
    'https://nhimxu00.github.io/yennhixinhdep/hop-thu-minh.html';

  const sender = (record.sender_name || 'Yến Nhi').trim().slice(0, 80);
  const pageMoment = (record.page_moment || '01.01.2027').trim().slice(0, 40);
  const mood = record.mood_tag ? record.mood_tag.trim().slice(0, 60) : '';
  const message = record.message.trim().slice(0, 4000);
  const sentAt = formatVietnamTime(record.created_at);

  const leaveLabel = record.leave_choice
    ? LEAVE_LABELS[record.leave_choice] || record.leave_choice
    : '';
  const carryLabel = record.carry_choice
    ? CARRY_LABELS[record.carry_choice] || record.carry_choice
    : '';
  const wishes = Array.isArray(record.custom_wishes)
    ? record.custom_wishes
        .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
        .slice(0, 10)
        .map((w) => w.trim().slice(0, 160))
    : [];

  const subject = `💌 Lời nhắn mới từ ${sender} (${pageMoment})`;

  const textParts = [
    `Có một lời nhắn mới trên Khu Vườn Nhỏ (${pageMoment}):`,
    `Người gửi: ${sender}`,
    `Thời gian: ${sentAt}`,
    mood ? `Tâm trạng: ${mood}` : '',
    '',
    'Nội dung:',
    message,
    '',
    leaveLabel ? `Muốn cất lại ở 2026: ${leaveLabel}` : '',
    carryLabel ? `Muốn mang sang 2027: ${carryLabel}` : '',
    wishes.length > 0 ? `Điều ước trên đèn trời:\n- ${wishes.join('\n- ')}` : '',
    '',
    `Mở hộp thư riêng: ${inboxUrl}`,
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const safeSender = escapeHtml(sender);
  const safeMoment = escapeHtml(pageMoment);
  const safeMood = escapeHtml(mood);
  const safeMessage = escapeHtml(message).replaceAll('\n', '<br>');
  const safeSentAt = escapeHtml(sentAt);
  const safeInboxUrl = escapeHtml(inboxUrl);

  const extrasRows: string[] = [];
  if (leaveLabel) {
    extrasRows.push(
      `<p style="margin:0 0 8px;color:#5d4d63;font-size:14px;"><strong>Cất lại ở 2026:</strong> ${escapeHtml(leaveLabel)}</p>`
    );
  }
  if (carryLabel) {
    extrasRows.push(
      `<p style="margin:0 0 8px;color:#5d4d63;font-size:14px;"><strong>Mang sang 2027:</strong> ${escapeHtml(carryLabel)}</p>`
    );
  }
  if (wishes.length > 0) {
    const wishItems = wishes
      .map((w) => `<li style="margin:4px 0;">${escapeHtml(w)}</li>`)
      .join('');
    extrasRows.push(
      `<div style="margin-top:8px;color:#5d4d63;font-size:14px;"><strong>Điều ước trên đèn trời:</strong><ul style="margin:6px 0 0;padding-left:20px;">${wishItems}</ul></div>`
    );
  }

  const extrasBlock = extrasRows.length
    ? `<div style="margin-top:18px;padding:14px 16px;background:#fff6e8;border:1px dashed #e2bd7c;border-radius:12px;">${extrasRows.join('')}</div>`
    : '';

  const moodBadge = safeMood
    ? `<span style="display:inline-block;margin-left:8px;padding:3px 10px;border-radius:999px;background:#fde9ee;color:#a54f74;font-size:12px;">${safeMood}</span>`
    : '';

  const html = `<!doctype html>
<html lang="vi">
<body style="margin:0;padding:24px;background:#12152b;font-family:'Be Vietnam Pro',Arial,sans-serif;color:#3d3247;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#fffdf9;border-radius:18px;overflow:hidden;border:1px solid #f0d7a8;">
    <tr>
      <td style="padding:24px 28px;background:linear-gradient(135deg,#1d2144 0%,#2d244f 100%);color:#fff5e6;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#f6c867;">Hộp thư riêng · ${safeMoment}</p>
        <h1 style="margin:0;font-size:22px;font-weight:700;">Lời nhắn mới từ ${safeSender}</h1>
        <p style="margin:8px 0 0;font-size:13px;color:#ded7ec;">${safeSentAt}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <p style="margin:0 0 14px;font-size:14px;color:#6d5c75;">
          Người gửi: <strong>${safeSender}</strong>${moodBadge}
        </p>
        <div style="padding:18px 20px;background:#fff9f4;border-left:3px solid #e6b25e;border-radius:0 12px 12px 0;font-size:16px;line-height:1.85;color:#4a3b55;">
          ${safeMessage}
        </div>
        ${extrasBlock}
        <div style="margin-top:24px;text-align:center;">
          <a href="${safeInboxUrl}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#1e2246;color:#f9e2b3;text-decoration:none;font-weight:600;font-size:14px;">
            Mở hộp thư riêng của Minh →
          </a>
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:#8c7d94;text-align:center;">
          Email này chỉ gửi riêng về hộp thư của bạn. Dữ liệu vẫn được bảo vệ bằng Supabase RLS.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject,
      html,
      text: textParts.join('\n'),
    }),
  });

  const resendBody = await resendRes.json().catch(() => ({}));
  if (!resendRes.ok) {
    console.error('Resend API error:', resendRes.status, resendBody);
    return jsonResponse(
      { error: 'Failed to send email via Resend', status: resendRes.status },
      502
    );
  }

  return jsonResponse({
    ok: true,
    id: (resendBody as { id?: string }).id ?? null,
  });
});
