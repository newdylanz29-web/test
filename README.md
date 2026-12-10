# Gian hàng STEM Trường THCS & THPT Yên Minh – Khối 12
## “Công nghệ số & Bảo tồn tri thức bản địa”

Ứng dụng web tĩnh Next.js (App Router, TypeScript, Tailwind CSS) hiển thị **ảnh PNG phẳng sắc nét (mặc định)** kèm nút chuyển sang **toàn cảnh 360° tương tác**, hiệu ứng **Scrollytelling (`framer-motion`)**, **thẻ NFC sa bàn**, **thuyết minh ghi âm thật 3 ngôn ngữ Việt – Anh – Mông (`.mp3` / `.m4a`)**, **nhạc nền bật/tắt**, **Từ điển Tiếng Mông (`/tieng-mong`, `/tieng-mong/01`–`/tieng-mong/10`)**, và **Đấu trường Giải đố (`/giai-do`)** lưu Bảng xếp hạng Top 50 trên **Cloudflare D1**.

---

## 1. Khởi chạy & Xuất tĩnh

```bash
npm install
npm run dev
npm run build
```

Cấu hình xuất tĩnh trong `next.config.mjs`: `output: "export"` và `images: { unoptimized: true }` (xuất ra thư mục `out/`).

---

## 2. Triển khai Cloudflare (Workers Static Assets hoặc Pages) + D1

1. Tạo cơ sở dữ liệu D1 trên Cloudflare Dashboard (`Storage & Databases → D1 SQL Database`) và chạy SQL từ `schema.sql` trong tab **Console**.
2. Điền đúng `name`, `database_name`, `database_id` trong `wrangler.toml`.
3. Kết nối repo GitHub trên Cloudflare:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy` *(Workers Static Assets)* hoặc **Build output directory**: `out` *(Cloudflare Pages)*.

---

## 3. Liên kết thẻ NFC & Mã QR riêng cho từng địa danh trên sa bàn

| STT | Địa danh | Đường dẫn NFC (Trang chủ) | Đường dẫn QR riêng | Màu nền / Accent |
| --- | --- | --- | --- | --- |
| 1 | Khu di tích lịch sử Tân Trào | `/?place=tan-trao` | `/di-tich/tan-trao` | `#13261C` / `#EAB308` |
| 2 | Núi đôi Quản Bạ | `/?place=quan-ba` | `/di-tich/quan-ba` | `#0F292E` / `#38BDF8` |
| 3 | Đồi thông Yên Minh | `/?place=yen-minh` | `/di-tich/yen-minh` | `#112A24` / `#34D399` |
| 4 | Cột cờ Lũng Cú | `/?place=lung-cu` | `/di-tich/lung-cu` | `#2B1114` / `#FACC15` |
| 5 | Dinh thự họ Vương – Nhà Vương | `/?place=nha-vuong` | `/di-tich/nha-vuong` | `#1E2026` / `#D97706` |
| 6 | Ruộng bậc thang Hoàng Su Phì | `/?place=hoang-su-phi` | `/di-tich/hoang-su-phi` | `#291D12` / `#F59E0B` |

---

## 4. Thay ảnh 360° / PNG & Thêm âm thanh ghi âm thật (`.mp3` / `.m4a`)

- Ảnh 6 địa danh (chế độ mặc định **Ảnh PNG** phẳng sắc nét để tải nhanh, bấm nút **360°** để chuyển sang khối cầu tương tác `SphereGeometry` `THREE.BackSide`): đặt tại `public/images/[slug].png` (tự động fallback sang `.jpg` / `.webp`).
- File thuyết minh ghi âm thật 100% (tuyệt đối không dùng AI TTS):
  - Tiếng Việt: `public/audio/vi/[slug].mp3` (tự động thử `.m4a` nếu 404).
  - Tiếng Anh: `public/audio/en/[slug].mp3` (tự động thử `.m4a` nếu 404).
  - Tiếng Mông (Lug Hmoob): `public/audio/hmong/[slug].mp3` (tự động thử `.m4a` nếu 404).
- Từ điển 10 câu Tiếng Mông cơ bản (`/tieng-mong/01` đến `/tieng-mong/10`):
  - Ảnh minh họa: `public/images/hmong-basic/01.png`–`10.png` (tự dò `.png` → `.jpg` → `.jpeg` → `.webp`).
  - Âm thanh: `public/audio/hmong-basic/01.mp3`–`10.mp3` (fallback `.m4a`).
