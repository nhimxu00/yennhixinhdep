# 🌸 Những Khoảnh Khắc Dành Cho Yến Nhi

> Dòng thời gian lưu giữ những câu chuyện Chibi dịu dàng, lời chúc và lá thư Hoàng Cao Minh dành riêng cho Yến Nhi.

🌐 **Website Demo / Trực tiếp:** [https://nhimxu00.github.io/yennhixinhdep/](https://nhimxu00.github.io/yennhixinhdep/)

---

## 📅 Các dấu mốc
- **10/09/2026 · `sinh-nhat.html`** — *Đóa Hoa Không Vội Nở* (Sinh nhật tuổi 22): 5 chương truyện Chibi, dàn đèn lung linh, thả bóng bay chữ, khu vườn tương tác 4 điều ước, bánh kem 3D thổi nến và thư niêm phong sáp.
- **25/10/2026 · `binh-yen.html`** — *Em cứ yên tâm, anh ở đây*: Lá thư viết tay trước ca phẫu thuật, bộ ảnh Polaroid kỷ niệm, nút *“Nắm tay anh một chút”* và nhạc nền *A Thousand Years*.
- **01/01/2027 · `nam-moi.html`** — *Mùa Mới Của Khu Vườn Nhỏ* (Phần II cốt truyện Chibi Năm Đinh Mùi):
  - **5 chương truyện tiếp nối** cùng **8 tranh minh họa Chibi năm Đinh Mùi 2027** (bé dê bông nhỏ đồng hành) với bố cục riêng biệt: hiên trà cuối năm, dây ước nguyện xuân, cầu gỗ đèn trời, con đường bốn mùa, biển mây bình minh, pháo bông giao thừa, phố đèn lồng và bàn trà sáng mùng Một.
  - **Lựa chọn nhẹ 2026 → 2027:** Chọn điều muốn cất lại năm cũ và điều muốn mang sang năm mới (lưu `localStorage` và cá nhân hóa dòng tái bút trong lá thư).
  - **Thả đèn trời 00:00:** 4 đèn trời lời chúc chuyển dần bầu trời đêm sang bình minh, kèm ô tự gõ điều ước riêng của em (lưu cục bộ trên thiết bị).
  - **Bốn mùa 2027:** 4 chiếc phong bì **Xuân · Hạ · Thu · Đông** có nút mở từng mùa hoặc mở cả 4 mùa.
  - **Đêm Giao Thừa 2027 (60 giây · 5 cảnh):** Biển đèn trời lụa vàng hồng nhiều tầng (kèm điều ước riêng của em), đếm ngược `3 · 2 · 1 · 00:00`, màn **pháo hoa chùm** 7 kiểu (*Pháo chùm*, *Vương miện kim tuyến*, *Cây cọ*, *Trái tim đôi*, *Liễu vàng*, *Đóa hoa đôi*, *Hoa cúc*) vệt sáng dài phản chiếu mặt hồ và bình minh đầu năm; đồng bộ **nhạc hòa tấu riêng `dem-giao-thua-2027.mp3`** cùng **âm thanh pháo hoa chân thực** (vút phóng, tiếng nổ trầm vang mặt hồ, tiếng nổ lách tách chùm con, chuông đếm ngược).
  - **Khúc Đêm Giao Thừa 2027 (`assets/audio/dem-giao-thua-2027.mp3`):** Bản hòa tấu 62 giây (Piano, Đàn Tranh, Sáo Trúc, Dàn dây, Chuông ống & Bộ gõ lễ hội) làm nhạc nền riêng của cảnh Đêm Giao Thừa, có nút bật/tắt tiếng pháo riêng và chuyển mượt sang *A Thousand Years (Piano & Cello)*.
  - **Lá thư đầu năm niêm phong sáp `27` kèm Polaroid & Album Sắc Màu Năm Mới (Lightbox phóng to ảnh):** Trình bày kiểu thư viết tay (`Mali` + `Dancing Script`).
  - **Hộp thư riêng (`#gui-minh` → Supabase RLS + Email `minhtda9a@gmail.com`):** Cho phép Yến Nhi gửi lời nhắn riêng tư (có thể tùy chọn đính kèm lựa chọn 2026 → 2027 và điều ước đèn trời). Dữ liệu dùng **Supabase Postgres RLS** (`anon` chỉ được `INSERT`, cấm đọc), trang đọc riêng `hop-thu-minh.html` (khóa bằng Supabase Auth chỉ cho `minhtda9a@gmail.com`, `noindex`), và **Edge Function `notify-minh`** gửi email thông báo tự động qua Resend. Xem hướng dẫn bật 5 phút tại [`supabase/SETUP.md`](supabase/SETUP.md).

---

## 🛠️ Công nghệ sử dụng
- **HTML5 & Vanilla CSS3** (Custom Design System, Pastel Color Tokens, Responsive Animations)
- **Modern Vanilla JavaScript** (Web Audio API Music-Box Synthesizer, Embedded Canvas Confetti & Pastel Fireworks Engines, `localStorage` / `sessionStorage` Persistence)
- **Google Fonts Vietnamese** (Be Vietnam Pro, Comfortaa, Quicksand, Mali, Dancing Script, Caveat)
- **Hosting:** GitHub Pages
