-- =====================================================================
-- HỘP THƯ RIÊNG CHO MINH (01.01.2027 · Yến Nhi → Hoàng Cao Minh)
-- Chạy một lần trong Supabase Dashboard → SQL Editor (an toàn khi chạy lại)
-- =====================================================================

create extension if not exists pgcrypto;

create table if not exists public.yen_nhi_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  page_moment text not null default '01.01.2027'
    check (char_length(page_moment) between 1 and 40),
  sender_name text not null default 'Yến Nhi'
    check (char_length(trim(sender_name)) between 1 and 80),
  mood_tag text
    check (mood_tag is null or char_length(mood_tag) <= 60),
  message text not null
    check (char_length(trim(message)) between 1 and 4000),
  leave_choice text
    check (leave_choice is null or char_length(leave_choice) <= 120),
  carry_choice text
    check (carry_choice is null or char_length(carry_choice) <= 120),
  custom_wishes jsonb not null default '[]'::jsonb
    check (
      jsonb_typeof(custom_wishes) = 'array'
      and jsonb_array_length(custom_wishes) <= 10
    ),
  is_read boolean not null default false
);

create index if not exists idx_yen_nhi_messages_created_at
  on public.yen_nhi_messages (created_at desc);

-- Bật Row Level Security (bắt buộc)
alter table public.yen_nhi_messages enable row level security;

-- Cấp quyền tối thiểu theo từng cột
revoke all on table public.yen_nhi_messages from anon, authenticated;

-- Khách công khai (Yến Nhi) CHỈ được phép INSERT nội dung thư — KHÔNG SELECT/UPDATE/DELETE
grant insert (
  page_moment,
  sender_name,
  mood_tag,
  message,
  leave_choice,
  carry_choice,
  custom_wishes
) on table public.yen_nhi_messages to anon, authenticated;

-- Tài khoản đã đăng nhập mới có quyền SELECT / đánh dấu đã đọc / xóa
-- (RLS bên dưới khóa cứng chỉ đúng email minhtda9a@gmail.com)
grant select, update (is_read), delete
  on table public.yen_nhi_messages to authenticated;

-- Xóa policy cũ nếu chạy lại migration
drop policy if exists "allow_public_insert_letter" on public.yen_nhi_messages;
drop policy if exists "only_minh_can_select" on public.yen_nhi_messages;
drop policy if exists "only_minh_can_update" on public.yen_nhi_messages;
drop policy if exists "only_minh_can_delete" on public.yen_nhi_messages;

-- 1. Cho phép gửi thư mới (bắt buộc nội dung hợp lệ và is_read = false)
create policy "allow_public_insert_letter"
  on public.yen_nhi_messages
  for insert
  to anon, authenticated
  with check (
    char_length(trim(message)) between 1 and 4000
    and char_length(trim(sender_name)) between 1 and 80
    and is_read = false
  );

-- 2. Chỉ mình Minh (minhtda9a@gmail.com) đăng nhập qua Supabase Auth mới được đọc
create policy "only_minh_can_select"
  on public.yen_nhi_messages
  for select
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'minhtda9a@gmail.com');

-- 3. Chỉ mình Minh mới được đánh dấu đã đọc / chưa đọc
create policy "only_minh_can_update"
  on public.yen_nhi_messages
  for update
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'minhtda9a@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'minhtda9a@gmail.com');

-- 4. Chỉ mình Minh mới được xóa thư
create policy "only_minh_can_delete"
  on public.yen_nhi_messages
  for delete
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'minhtda9a@gmail.com');
