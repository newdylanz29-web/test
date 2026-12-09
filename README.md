# Gian hàng STEM Trường THCS & THPT Yên Minh – Khối 12
## “Công nghệ số & Bảo tồn tri thức bản địa”

Ứng dụng web tĩnh Next.js (App Router, TypeScript, Tailwind CSS) tích hợp **Three.js (`@react-three/fiber`, `@react-three/drei`)**, **thẻ NFC sa bàn**, **thuyết minh tự động song ngữ Việt – Anh**, và **Đấu trường Quizizz “CHINH PHỤC TRI THỨC BẢN ĐỊA”** kết nối **Cloudflare Pages Functions + Cloudflare D1**.

---

## 1. Khởi chạy cục bộ (Local Development)

```bash
npm install
npm run dev
```

Build xuất tĩnh (tạo thư mục `out/`):

```bash
npm run build
```

---

## 2. Triển khai Cloudflare Pages & Cloudflare D1 (Bảng xếp hạng Top 50)

### Bước A: Tạo cơ sở dữ liệu Cloudflare D1 và khởi tạo bảng `leaderboard`

```bash
npx wrangler d1 create stem-yen-minh-leaderboard
```

Sao chép `database_id` vào file `wrangler.toml`, sau đó chạy schema:

```bash
npx wrangler d1 execute stem-yen-minh-leaderboard --remote --file=./schema.sql
```

### Bước B: Cấu hình Cloudflare Pages từ GitHub

- **Framework preset**: `Next.js (Static HTML Export)`
- **Build command**: `npm run build`
- **Build output directory**: `out`
- **Node.js version**: `20` hoặc `22`
- **D1 Database Binding** (Settings → Functions → D1 database bindings):
  - **Variable name**: `DB`
  - **D1 database**: `stem-yen-minh-leaderboard`

Cloudflare Pages tự động triển khai `functions/api/leaderboard.ts` thành API:
- `GET /api/leaderboard` — Lấy Top 50 người chơi (`score DESC, time_seconds ASC`).
- `POST /api/leaderboard` — Lưu `{ name, score, total, time_seconds }`.

### Chạy thử cục bộ cả trang tĩnh lẫn Cloudflare D1 + Functions:

```bash
npm run build
npx wrangler d1 execute stem-yen-minh-leaderboard --local --file=./schema.sql
npx wrangler pages dev out --d1 DB=stem-yen-minh-leaderboard
```

---

## 3. Liên kết thẻ NFC trên sa bàn

| STT | Địa danh | Đường dẫn NFC |
| --- | --- | --- |
| 1 | Khu di tích lịch sử Tân Trào | `/?place=tan-trao` |
| 2 | Núi đôi Quản Bạ | `/?place=quan-ba` |
| 3 | Đồi thông Yên Minh | `/?place=yen-minh` |
| 4 | Cột cờ Lũng Cú | `/?place=lung-cu` |
| 5 | Dinh thự họ Vương – Nhà Vương | `/?place=nha-vuong` |
| 6 | Ruộng bậc thang Hoàng Su Phì | `/?place=hoang-su-phi` |

---

## 4. Thay đổi chế độ hiển thị (`3d` / `png` / `360`) và ảnh PNG

Mở `data/landmarks.ts`, chỉnh `displayMode` (`'3d' | 'png' | '360'`) hoặc thay thế các file ảnh PNG trong `public/images/[slug].png`. Người dùng cũng có thể chuyển nhanh `3D` | `Ảnh 360°` | `PNG` ngay tại góc khung hình.

---

## 5. Thêm file âm thanh thuyết minh đa ngôn ngữ (`.mp3` / `.m4a`)

- Tiếng Việt: `public/audio/vi/[slug].mp3` (tự động thử `.m4a` nếu không có `.mp3`)
- Tiếng Anh: `public/audio/en/[slug].mp3` (tự động thử `.m4a` nếu không có `.mp3`)
