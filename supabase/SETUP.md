# Hướng dẫn bật Hộp Thư Riêng (Supabase + Email `minhtda9a@gmail.com`)

Chỉ mất khoảng **5 phút** để kích hoạt trọn bộ:
- Lời nhắn Yến Nhi gửi từ `nam-moi.html#gui-minh` được lưu vào **Supabase Postgres** (quyền `anon` chỉ được **ghi**, không ai đọc trộm được).
- Chỉ tài khoản **`minhtda9a@gmail.com`** đăng nhập mới xem / đánh dấu đã đọc / xóa được trong trang riêng **`hop-thu-minh.html`**.
- Mỗi khi có lời nhắn mới, **Supabase Edge Function** sẽ tự động gửi email thông báo tới **`minhtda9a@gmail.com`** qua Resend (miễn phí 3.000 mail/tháng, **không lộ bất kỳ secret nào** trên GitHub Pages).

---

## Bước 1 — Tạo project Supabase miễn phí
1. Vào [https://supabase.com](https://supabase.com) và đăng nhập.
2. Nhấn **New project**, chọn region **Singapore (ap-southeast-1)** cho nhanh ở Việt Nam.
3. Đặt Database Password và chờ project khởi tạo (~1 phút).

## Bước 2 — Chạy SQL tạo bảng & khóa bảo mật RLS
1. Trong Supabase Dashboard → **SQL Editor** → **New query**.
2. Dán toàn bộ nội dung file [`schema.sql`](./schema.sql) rồi bấm **Run**.
3. Kiểm tra **Table Editor**: bảng `yen_nhi_messages` đã xuất hiện với biểu tượng ổ khóa **RLS Enabled**.

## Bước 3 — Tạo tài khoản riêng của Minh & khóa đăng ký công khai
1. Vào **Authentication → Users → Add user → Create new user**.
   - **Email:** `minhtda9a@gmail.com`
   - **Password:** đặt mật khẩu mạnh của riêng bạn
   - Bật **Auto Confirm User** → nhấn **Create user**.
2. Vào **Authentication → Sign In / Providers** → **tắt** mục **Allow new users to sign up** để người ngoài không bao giờ tạo được tài khoản.
3. Vào **Authentication → URL Configuration**:
   - **Site URL:** `https://nhimxu00.github.io/yennhixinhdep/`
   - **Redirect URLs:** thêm cả 2 dòng:
     - `https://nhimxu00.github.io/yennhixinhdep/hop-thu-minh.html`
     - `http://localhost:8088/hop-thu-minh.html`

## Bước 4 — Bật gửi email tự động tới `minhtda9a@gmail.com` (Resend)
1. Đăng ký tài khoản miễn phí tại [https://resend.com](https://resend.com) bằng chính email **`minhtda9a@gmail.com`**.
   > Gói miễn phí gửi được bằng địa chỉ mặc định `onboarding@resend.dev` tới chính email tài khoản đã xác minh (`minhtda9a@gmail.com`) mà **không cần mua tên miền riêng**.
2. Vào **API Keys → Create API Key** → copy mã `re_...`.
3. Tạo một chuỗi bí mật ngẫu nhiên làm `WEBHOOK_SECRET` (ví dụ chạy `openssl rand -hex 24`).
4. Triển khai Edge Function `notify-minh`:
   - **Cách A — Trên Dashboard (không cần cài CLI):**
     - Vào **Edge Functions → Deploy a new function → Via Editor**.
     - Đặt tên function là **`notify-minh`**, dán nội dung file [`functions/notify-minh/index.ts`](./functions/notify-minh/index.ts) rồi bấm **Deploy**.
     - Trong tab **Details / Settings**, **tắt** `Verify JWT` (vì Database Webhook xác thực bằng header bí mật `x-webhook-secret`).
     - Vào **Edge Functions → Secrets**, thêm 3 secret:
       - `RESEND_API_KEY` = mã `re_...` từ Resend
       - `WEBHOOK_SECRET` = chuỗi bí mật bạn vừa tạo
       - `MINH_EMAIL` = `minhtda9a@gmail.com`
   - **Cách B — Bằng Supabase CLI:**
     ```bash
     supabase login
     supabase link --project-ref <PROJECT_REF>
     supabase secrets set RESEND_API_KEY=re_xxx WEBHOOK_SECRET=xxx MINH_EMAIL=minhtda9a@gmail.com
     supabase functions deploy notify-minh --no-verify-jwt
     ```
5. Tạo Database Webhook:
   - Vào **Database → Webhooks → Create a new hook**.
   - **Name:** `notify-minh-on-letter`
   - **Table:** `public.yen_nhi_messages`
   - **Events:** chỉ tick **Insert**
   - **Type:** `Supabase Edge Functions` → chọn **`notify-minh`** (hoặc HTTP POST tới `https://<PROJECT_REF>.supabase.co/functions/v1/notify-minh`)
   - **HTTP Headers:** thêm:
     - `Content-Type`: `application/json`
     - `x-webhook-secret`: đúng giá trị `WEBHOOK_SECRET` ở bước trên
   - Nhấn **Create webhook**.

## Bước 5 — Điền khóa công khai vào website
1. Trong Supabase Dashboard → **Project Settings → API**:
   - Copy **Project URL** (`https://xxxx.supabase.co`)
   - Copy **`anon` `public` key**
   > **TUYỆT ĐỐI KHÔNG** copy hoặc dán `service_role` key hay `RESEND_API_KEY` vào mã nguồn web!
2. Mở file [`../js/supabase-config.js`](../js/supabase-config.js) và thay:
   ```js
   url: 'https://xxxx.supabase.co',
   anonKey: 'eyJ...',
   ```
3. Commit và push lên GitHub khi bạn sẵn sàng đưa lên trang chính.

## Bước 6 — Kiểm tra đầu-cuối
1. Mở `nam-moi.html#gui-minh`, viết thử một lời nhắn rồi nhấn **Gửi riêng cho Minh**.
2. Kiểm tra Gmail **`minhtda9a@gmail.com`** (xem cả mục Spam lần đầu nếu có).
3. Mở **`hop-thu-minh.html`**, đăng nhập bằng `minhtda9a@gmail.com` (mật khẩu hoặc Magic Link) → thấy lời nhắn xuất hiện, thử đánh dấu đã đọc và xóa thư thử.
