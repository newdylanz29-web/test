# Gian hàng STEM Trường THCS & THPT Yên Minh – Khối 12
## “Công nghệ số & Bảo tồn tri thức bản địa”

Ứng dụng web tĩnh Next.js (App Router, TypeScript, Tailwind CSS) sử dụng **ảnh tư liệu sắc nét + `framer-motion` Scrollytelling** (không dùng Three.js/3D để tải siêu nhanh trên điện thoại), hỗ trợ **thẻ NFC sa bàn**, **thuyết minh ghi âm thật đa ngôn ngữ (`.mp3` / `.m4a`)**, **Từ điển Tiếng Mông (`/tieng-mong`)**, và **Đấu trường Giải đố (`/giai-do`)** lưu Bảng xếp hạng Top 50 trên **Cloudflare D1**.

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

## 3. Liên kết thẻ NFC trên sa bàn

| STT | Địa danh | Đường dẫn NFC | Màu nền / Accent |
| --- | --- | --- | --- |
| 1 | Khu di tích lịch sử Tân Trào | `/?place=tan-trao` | `#13261C` / `#EAB308` |
| 2 | Núi đôi Quản Bạ | `/?place=quan-ba` | `#0F292E` / `#38BDF8` |
| 3 | Đồi thông Yên Minh | `/?place=yen-minh` | `#112A24` / `#34D399` |
| 4 | Cột cờ Lũng Cú | `/?place=lung-cu` | `#2B1114` / `#FACC15` |
| 5 | Dinh thự họ Vương – Nhà Vương | `/?place=nha-vuong` | `#1E2026` / `#D97706` |
| 6 | Ruộng bậc thang Hoàng Su Phì | `/?place=hoang-su-phi` | `#291D12` / `#F59E0B` |

---

## 4. Thay ảnh & Thêm âm thanh ghi âm thật (`.mp3` / `.m4a`)

- Ảnh 6 địa danh: đặt tại `public/images/[slug].png`.
- File thuyết minh ghi âm thật (không dùng TTS):
  - Tiếng Việt: `public/audio/vi/[slug].mp3` (tự động thử `.m4a` nếu 404).
  - Tiếng Anh: `public/audio/en/[slug].mp3` (tự động thử `.m4a` nếu 404).
