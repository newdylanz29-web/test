# Quy tắc & Ngữ cảnh Dự án — Gian hàng STEM Khối 12 (THCS & THPT Yên Minh)

> File này dùng để lưu trữ quy tắc bắt buộc và ngữ cảnh dự án cho các phiên làm việc tiếp theo. **Không chỉnh sửa `AGENTS.md`** (do Next.js tự quản lý).

---

## 1. Tổng quan dự án

- **Chủ đề:** Gian hàng STEM Trường THCS & THPT Yên Minh – Khối 12: **“Công nghệ số & Bảo tồn tri thức bản địa”**.
- **Tech stack:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `5`, Tailwind CSS v4 (`@tailwindcss/turbopack`), `framer-motion`, `lucide-react`.
- **Cấu hình xuất tĩnh bắt buộc (`next.config.mjs`):**
  - Giữ `output: "export"` (xuất ra thư mục `out/`).
  - Giữ `images: { unoptimized: true }`.
  - Giữ `turbopack.rules` cho `*.css` với `@tailwindcss/turbopack`.
- **Backend & Deploy:** Cloudflare Workers Static Assets (`worker.ts`, `wrangler.toml`) + Cloudflare D1 (`schema.sql`, `functions/api/leaderboard.ts`) cho endpoint `/api/leaderboard` (`binding = "DB"`, `database_name = "stem-yen-minh-leaderboard"`).

---

## 2. Các quy tắc BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM)

1. **KHÔNG dùng Three.js hay bất kỳ thư viện 3D nào:** Đã gỡ bỏ hoàn toàn 3D theo yêu cầu để tối ưu tốc độ tải trên di động. Chỉ dùng ảnh tĩnh sắc nét kết hợp `framer-motion`.
2. **KHÔNG dùng giọng đọc AI (TTS / Web Speech API):** 100% phát file ghi âm thật. Luôn ưu tiên kiểm tra `.mp3`, nếu 404 (hoặc server trả về HTML fallback) thì tự động fallback sang `.m4a`:
   - Thuyết minh 6 địa danh: `/audio/${lang}/${slug}.mp3` → `.m4a` (`hooks/useAudioNarrator.ts`).
   - Phát âm Tiếng Mông: `/audio/hmong-basic/${id}.mp3` → `.m4a` (`hooks/useHmongAudio.ts`).
3. **Tách biệt hoàn toàn `/tieng-mong` và `/tieng-mong/[id]` với hệ thống ngôn ngữ `VI | EN` của Trang chủ:**
   - Truyền `standaloneVietnamese` cho `Header` (ẩn bộ chuyển đổi `VI | EN`).
   - Trên nhánh Tiếng Mông chỉ hiển thị đúng: 1 ảnh minh họa, 1 nút loa phát âm thanh thật, chữ Tiếng Mông in đậm, phiên âm tiếng Việt và nghĩa tiếng Việt.
   - **Tuyệt đối không hiển thị tiếng Anh, tiếng Tày hay tiếng Dao** trên nhánh này.
4. **Mobile-First & Khả năng chạm (Touch targets):**
   - Ô nhập tên dùng `text-base` (`16px`) để iOS Safari không tự động phóng to màn hình khi focus.
   - Các nút Header và Quiz tối thiểu `min-h-[48px]`; nút loa chi tiết Tiếng Mông tối thiểu `min-h-[56px]`.
   - Trang chủ giữ `pb-28` trên `<main>` để thanh điều khiển audio cố định dưới đáy (`AudioControlDock`) không che nội dung.
5. **Giữ nguyên vẹn 100% nội dung gốc trong thư mục `data/`:**
   - `data/landmarks.ts`: 6 địa danh (`tan-trao`, `quan-ba`, `yen-minh`, `lung-cu`, `nha-vuong`, `hoang-su-phi`) cùng đúng 6 cặp màu theme `{ bg, accent }`.
   - `data/hmongPhrases.ts`: 10 câu giao tiếp Tiếng Mông (`01`–`10`).
   - `data/quizQuestions.ts`: 15 câu hỏi trắc nghiệm gốc từ file Word.
6. **Quy chuẩn React 19 ESLint & CSS:**
   - Không gọi `setState` đồng bộ trong `useEffect` (`context/AppContext.tsx` dùng `useSyncExternalStore`; `hooks/useAudioNarrator.ts` và `components/QuizArena.tsx` dùng `queueMicrotask`).
   - Giữ `body { background-color: transparent; }` trong `app/globals.css` để lớp nền chuyển màu cố định `-z-10` không bị che khuất.
   - Tuân thủ hướng dẫn của Next.js 16 trong `node_modules/next/dist/docs/` trước khi viết/chỉnh sửa mã Next.js.

---

## 3. Cấu trúc chính của Workspace

- `app/page.tsx` → `components/JourneyExperience.tsx`, `LandmarkSection.tsx`, `WelcomeModal.tsx`, `EditNameModal.tsx`, `AudioControlDock.tsx`, `Header.tsx`.
- `app/tieng-mong/page.tsx` & `app/tieng-mong/[id]/page.tsx` (`generateStaticParams()` cho `01`..`10`, `dynamicParams = false`) → `components/HmongPhraseDetail.tsx`, `HmongIllustration.tsx`.
- `app/giai-do/page.tsx` → `components/QuizArena.tsx`, `LeaderboardTable.tsx`.
- `context/AppContext.tsx`: Quản lý `playerName`, `lang` (`vi` | `en`), trạng thái `audioUnlocked`, `isEditNameOpen`.
- `hooks/useAudioNarrator.ts` & `hooks/useHmongAudio.ts`: Phát ghi âm thật kèm crossfade / fallback `.mp3` → `.m4a`.
- `data/`: `landmarks.ts`, `hmongPhrases.ts`, `quizQuestions.ts`, `i18n.ts`.
- `functions/api/leaderboard.ts`, `worker.ts`, `schema.sql`, `wrangler.toml`: API Cloudflare D1 (`GET` Top 50 theo `score DESC, time_seconds ASC, id ASC`; `POST` lưu điểm) và static assets worker.
- `public/images/`: Đã có 6 ảnh địa danh (`.png`); `public/images/hmong-basic/` chờ ảnh `01`–`10` (fallback `.png` → `.jpg` → `.webp` → SVG thổ cẩm).
- `public/audio/`: Thư mục `vi/`, `en/`, `hmong-basic/` chờ file ghi âm thật `.mp3` / `.m4a`.

---

## 4. Tiến độ đã hoàn thành & kiểm thử (`tsc`, `eslint`, `next build`, trình duyệt)

- **Bước 1 – Trang chủ (`/`):**
  - Welcome Modal lưu `playerName` và `lang` (`vi` | `en`) vào `localStorage`; Header có `VI | EN`, sửa tên, nút `/tieng-mong`, `/giai-do`.
  - Hỗ trợ thẻ NFC `/?place=[slug]` qua `Suspense` (nếu đã có `playerName` thì bỏ qua modal và cuộn mượt tới đúng địa danh).
  - Scrollytelling 6 địa danh dùng `IntersectionObserver`, lớp nền cố định chuyển màu `900ms`, hiệu ứng `framer-motion` (`scale: 0.94 -> 1`, stagger `80ms`, mục không active dịu xuống `opacity: 0.45`).
  - Thuyết minh ghi âm thật tự động `/audio/${lang}/${slug}.mp3` → `.m4a`, có nút **“Phát thuyết minh ngay”** khi trình duyệt di động chặn autoplay + thanh điều khiển đáy.
- **Bước 2 – Từ điển Tiếng Mông (`/tieng-mong` & `/tieng-mong/01`–`10`):**
  - Đã cấu hình xuất tĩnh 10 trang chi tiết để gắn QR/NFC trên poster.
  - Ảnh `/images/hmong-basic/[id].png` (fallback `.jpg` → `.webp` → SVG thổ cẩm), âm thanh `/audio/hmong-basic/[id].mp3` → `.m4a`, điều hướng `← Câu trước`, `Xem tất cả 10 câu`, `Câu tiếp theo →`.
- **Bước 3 – Đấu trường Giải đố (`/giai-do`) & Cloudflare D1 (`/api/leaderboard`):**
  - 15 câu trắc nghiệm, đếm giây trực tiếp, tô xanh/đỏ + hộp Giải thích nhanh + nút Câu tiếp theo, tự động `POST /api/leaderboard` và tải Top 50 từ `GET /api/leaderboard`.
  - Đã có sẵn `schema.sql`, `functions/api/leaderboard.ts`, `worker.ts`, và `wrangler.toml`.

---

## 5. Trạng thái tài nguyên media hiện tại

- **Đã có:** 6 ảnh địa danh trong `public/images/` (`tan-trao.png`, `quan-ba.png`, `yen-minh.png`, `lung-cu.png`, `nha-vuong.png`, `hoang-su-phi.png`).
- **Chưa bổ sung file thật:**
  - `public/audio/vi/` và `public/audio/en/` (6 file `.mp3`/`.m4a` mỗi ngôn ngữ).
  - `public/audio/hmong-basic/` (10 file `01`–`10` `.mp3`/`.m4a`).
  - `public/images/hmong-basic/` (10 ảnh `01`–`10` `.png`/`.jpg`/`.webp` — hiện đang hiển thị SVG thổ cẩm fallback).
