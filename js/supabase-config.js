/**
 * Cấu hình công khai Supabase cho Hộp Thư Riêng (Yến Nhi → Minh)
 *
 * LƯU Ý BẢO MẬT:
 * - Chỉ điền Project URL và `anon` public key (dành cho trình duyệt).
 * - TUYỆT ĐỐI KHÔNG dán `service_role` key hay `RESEND_API_KEY` vào đây.
 * - Quyền đọc/xóa được khóa cứng bằng Supabase Auth + Postgres RLS cho duy nhất
 *   email `minhtda9a@gmail.com` (xem `supabase/schema.sql` và `supabase/SETUP.md`).
 */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://wjeeitmvfzzfjgebwrwg.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqZWVpdG12Znp6ZmpnZWJ3cndnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg3NzA0MzcsImV4cCI6MjExNDM0NjQzN30.yOWRWJLcgf_K28ssH4EC5PtXCULlwxaMIPCdDFORbOc';

  const isValidProjectUrl = (value) =>
    typeof value === 'string' &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(value.trim()) &&
    !value.includes('YOUR_PROJECT_REF');

  const isValidAnonKey = (value) =>
    typeof value === 'string' &&
    value.trim().length > 20 &&
    !value.includes('YOUR_SUPABASE_ANON_KEY');

  window.YN_SUPABASE_CONFIG = {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
    table: 'yen_nhi_messages',
    recipientEmail: 'minhtda9a@gmail.com',
    pageMoment: '01.01.2027',
    isConfigured() {
      return isValidProjectUrl(this.url) && isValidAnonKey(this.anonKey);
    },
    choiceLabels: {
      leave: {
        sleep: 'Những đêm khó ngủ',
        strong: 'Áp lực phải cố tỏ ra ổn',
        silence: 'Những điều chưa kịp cất lời',
        recovery: 'Sự mệt mỏi của những ngày hồi phục',
      },
      carry: {
        lightness: 'Những buổi sáng nhẹ lòng',
        'own-pace': 'Nhịp đi chậm rãi của riêng em',
        'ordinary-peace': 'Những ngày bình thường mà bình yên',
        bloom: 'Tự do nở hoa vào mùa em chọn',
      },
    },
  };
})();
