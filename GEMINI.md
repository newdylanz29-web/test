# Quy tắc & Ngữ cảnh Dự án — Gian hàng STEM Khối 12 (THCS & THPT Yên Minh)

> File này dùng để lưu trữ quy tắc bắt buộc và ngữ cảnh dự án cho các phiên làm việc tiếp theo. **Không chỉnh sửa `AGENTS.md`** (do Next.js tự quản lý).

---

## 1. Tổng quan dự án

- **Chủ đề:** Gian hàng STEM Trường THCS & THPT Yên Minh – Khối 12: **“Công nghệ số & Bảo tồn tri thức bản địa”**.
- **Tech stack:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `5`, Tailwind CSS v4 (`@tailwindcss/turbopack`), `framer-motion`, `lucide-react`, `three` + `@react-three/fiber` + `@react-three/drei` (mặc định hiển thị ảnh PNG phẳng sắc nét để tải siêu nhanh, bấm nút `360°` khi muốn xoay toàn cảnh tương tác).
- **Cấu hình xuất tĩnh bắt buộc (`next.config.mjs`):**
  - Giữ `output: "export"` (xuất ra thư mục `out/`).
  - Giữ `images: { unoptimized: true }`.
  - Giữ `turbopack.rules` cho `*.css` với `@tailwindcss/turbopack`.
- **Backend & Deploy:** Cloudflare Workers Static Assets (`worker.ts`, `wrangler.toml`) + Cloudflare D1 (`schema.sql`, `functions/api/leaderboard.ts`) cho endpoint `/api/leaderboard` (`binding = "DB"`, `database_name = "stem-yen-minh-leaderboard"`).

---

## 2. Các quy tắc BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM)

1. **KHÔNG dùng giọng đọc AI (TTS / Web Speech API):** 100% phát file ghi âm thật. Luôn ưu tiên kiểm tra `.mp3`, nếu 404 (hoặc server trả về HTML fallback) thì tự động fallback sang `.m4a`:
   - Thuyết minh 6 địa danh (3 ngôn ngữ `vi` | `en` | `hmong`): `/audio/${lang}/${slug}.mp3` → `.m4a` (`hooks/useAudioNarrator.ts`).
   - Phát âm 10 câu Tiếng Mông cơ bản: `/audio/hmong-basic/${id}.mp3` → `.m4a` (`hooks/useHmongAudio.ts`).
   - Nhạc nền toàn trang (bật/tắt + tự giảm âm lượng auto-ducking khi có giọng đọc): `/audio/bgm.mp3` → `.m4a` (`hooks/useBackgroundMusic.ts`, quản lý xuyên trang tại `context/AppContext.tsx`).
2. **Tách biệt hoàn toàn `/tieng-mong` và `/tieng-mong/[id]` với hệ thống ngôn ngữ `VI | EN | Hmoob` của Trang chủ:**
   - Truyền `standaloneVietnamese` cho `Header` (ẩn bộ chuyển đổi ngôn ngữ trong Menu).
   - Trên nhánh Tiếng Mông chỉ hiển thị đúng: 1 ảnh minh họa, 1 nút loa phát âm thanh thật, chữ Tiếng Mông in đậm, phiên âm tiếng Việt và nghĩa tiếng Việt.
   - **Tuyệt đối không hiển thị tiếng Anh, tiếng Tày hay tiếng Dao** trên nhánh này.
3. **Mobile-First & Khả năng chạm (Touch targets):**
   - Header 1 hàng gọn nhẹ: Brand + nút bật/tắt Nhạc nền + **1 nút Menu hợp nhất** (bung ra khi click 1 lần gồm: Tên/Sửa tên, Ngôn ngữ trượt kiểu Liquid, Hành trình Sa bàn, Từ điển Tiếng Mông, Đấu trường Giải đố, công tắc Nhạc nền).
   - Ô nhập tên dùng `text-base` (`16px`) để iOS Safari không tự động phóng to màn hình khi focus.
   - Các nút Header và Quiz tối thiểu `min-h-[48px]`; nút loa chi tiết Tiếng Mông tối thiểu `min-h-[56px]`.
   - Trang chủ và trang `/di-tich/[slug]` giữ `pb-28` trên `<main>` để thanh điều khiển audio cố định dưới đáy (`AudioControlDock`) không che nội dung.
4. **Giữ nguyên vẹn 100% nội dung gốc trong thư mục `data/`:**
   - `data/landmarks.ts`: 6 địa danh (`tan-trao`, `quan-ba`, `yen-minh`, `lung-cu`, `nha-vuong`, `hoang-su-phi`) cùng đúng 6 cặp màu theme `{ bg, accent }`.
   - `data/hmongPhrases.ts`: 10 câu giao tiếp Tiếng Mông (`01`–`10`).
   - `data/quizQuestions.ts`: 15 câu hỏi trắc nghiệm gốc từ file Word.
5. **Quy chuẩn React 19 ESLint & CSS:**
   - Không gọi `setState` đồng bộ trong `useEffect` (`context/AppContext.tsx` dùng `useSyncExternalStore`; `hooks/useAudioNarrator.ts`, `hooks/useBackgroundMusic.ts`, `components/QuizArena.tsx` dùng `queueMicrotask`).
   - Giữ `body { background-color: transparent; }` và `overflow-x: clip;` trong `app/globals.css` để lớp nền chuyển màu cố định `-z-10` không bị che khuất và không tràn ngang trên di động.
   - Tuân thủ hướng dẫn của Next.js 16 trong `node_modules/next/dist/docs/` (khi cài `node_modules`) trước khi viết/chỉnh sửa mã Next.js.

---

## 3. Cấu trúc chính của Workspace

- `app/page.tsx` → `components/JourneyExperience.tsx`, `LandmarkSection.tsx`, `LandmarkPanoramaViewer.tsx`, `Panorama360Canvas.tsx`, `LiquidLanguageSwitcher.tsx`, `WelcomeModal.tsx`, `EditNameModal.tsx`, `AudioControlDock.tsx`, `Header.tsx`.
- `app/di-tich/[slug]/page.tsx` (`generateStaticParams()` cho 6 địa danh) → `components/LandmarkDetailView.tsx`.
- `app/tieng-mong/page.tsx` & `app/tieng-mong/[id]/page.tsx` (`generateStaticParams()` cho `01`..`10`, `dynamicParams = false`) → `components/HmongPhraseDetail.tsx`, `HmongIllustration.tsx`.
- `app/giai-do/page.tsx` → `components/QuizArena.tsx`, `LeaderboardTable.tsx`.
- `context/AppContext.tsx`: Quản lý `playerName`, `lang` (`vi` | `en` | `hmong`), `audioUnlocked`, `isEditNameOpen`, và nhạc nền xuyên trang (`bgmEnabled`, `bgmPlaying`, `toggleBgm`, `setBgmDucked`).
- `hooks/`: `useAudioNarrator.ts`, `useHmongAudio.ts`, `useBackgroundMusic.ts`.
- `data/`: `landmarks.ts`, `hmongPhrases.ts`, `quizQuestions.ts`, `i18n.ts`.
- `functions/api/leaderboard.ts`, `worker.ts`, `schema.sql`, `wrangler.toml`: API Cloudflare D1 (`GET` Top 50 theo `score DESC, time_seconds ASC, id ASC`; `POST` lưu điểm) và static assets worker.

---

## 4. Trạng thái tài nguyên media hiện tại

- **Ảnh 6 địa danh (`public/images/`):** Đủ 6/6 file (`tan-trao.png`, `quan-ba.png`, `yen-minh.png`, `lung-cu.png`, `nha-vuong.png`, `hoang-su-phi.png`), mặc định hiển thị `png`, bấm nút `360°` để bật toàn cảnh.
- **Thuyết minh 3 ngôn ngữ:**
  - `public/audio/vi/`: Đủ 6/6 file `.m4a`.
  - `public/audio/en/`: Đủ 6/6 file (`.m4a` / `.mp3`).
  - `public/audio/hmong/`: Đủ 6/6 file `.m4a`.
- **Từ điển Tiếng Mông:**
  - `public/audio/hmong-basic/`: Đã có `01`–`05`, `07`–`10` `.m4a` (còn thiếu `06.m4a`).
  - `public/images/hmong-basic/`: Đã có `05.png`–`10.png` (còn thiếu `01.png`–`04.png`, hiện hiển thị SVG thổ cẩm fallback).
- **Nhạc nền (`public/audio/bgm.mp3` hoặc `bgm.m4a`):** Chờ bổ sung file `.mp3` thật.
