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

- `app/page.tsx` → `components/JourneyExperience.tsx`, `LandmarkSection.tsx`, `LandmarkPanoramaViewer.tsx`, `Panorama360Canvas.tsx`, `LiquidLanguageSwitcher.tsx`, `StationProgressBar.tsx`, `BrocadeDivider.tsx`, `SiteFooter.tsx`, `ClickParticleBurst.tsx`, `SnowfallOverlay.tsx`, `SiteProtection.tsx`, `WelcomeModal.tsx`, `EditNameModal.tsx`, `AudioControlDock.tsx`, `Header.tsx`.
- `app/di-tich/[slug]/page.tsx` (`generateStaticParams()` cho 6 địa danh) → `components/LandmarkDetailView.tsx`.
- `app/tieng-mong/page.tsx` & `app/tieng-mong/[id]/page.tsx` (`generateStaticParams()` cho `01`..`10`, `dynamicParams = false`) → `components/HmongPhraseDetail.tsx`, `HmongIllustration.tsx`.
- `app/duoc-lieu/page.tsx` → `components/HerbAiLens.tsx` & `data/herbDatabase.ts` (Ống kính AI Teachable Machine `MEuLmywXN` nhận diện 12 dược liệu bản địa Yên Minh).
- `app/giai-do/page.tsx` → `components/QuizArena.tsx` (bọc `useSearchParams()` trong `<Suspense>` cho `?tv=1`), `LeaderboardTable.tsx`, `TvLeaderboardView.tsx`, `lib/qrcode.ts`, `data/demoPlayers.ts`.
- `context/AppContext.tsx`: Quản lý `playerName`, `lang` (`vi` | `en` | `hmong`), `audioUnlocked`, `isEditNameOpen`, hiệu ứng tuyết rơi (`snowEnabled`, `toggleSnow`), và nhạc nền xuyên trang (`bgmEnabled`, `bgmPlaying`, `toggleBgm`, `setBgmDucked`).
- `hooks/`: `useAudioNarrator.ts`, `useHmongAudio.ts`, `useBackgroundMusic.ts`.
- `data/`: `landmarks.ts`, `hmongPhrases.ts`, `quizQuestions.ts`, `demoPlayers.ts`, `i18n.ts`.
- `functions/api/leaderboard.ts`, `worker.ts`, `schema.sql`, `wrangler.toml`: API Cloudflare D1 (`GET` Top 50 + `total_count`; `POST` lưu `{ name, score, total, time_seconds, is_demo }` và tự `ALTER TABLE ADD COLUMN is_demo`; `DELETE /api/leaderboard?demo=1` chỉ xóa dữ liệu mẫu `is_demo = 1`).

---

## 4. Trạng thái tài nguyên media hiện tại

- **Ảnh 6 địa danh (`public/images/`):** Đủ 6/6 file (`tan-trao.png`, `quan-ba.png`, `yen-minh.png`, `lung-cu.png`, `nha-vuong.png`, `hoang-su-phi.png`), mặc định hiển thị `png`, bấm nút `360°` để bật toàn cảnh.
- **Thuyết minh 3 ngôn ngữ:**
  - `public/audio/vi/`: Đủ 6/6 file `.m4a`.
  - `public/audio/en/`: Đủ 6/6 file (`.m4a` / `.mp3`).
  - `public/audio/hmong/`: Đủ 6/6 file `.m4a`.
- **Từ điển Tiếng Mông:**
  - `public/audio/hmong-basic/`: Đủ 10/10 file `01.m4a`–`10.m4a`.
  - `public/images/hmong-basic/`: Đủ 10/10 ảnh chân dung `3:4` (`01.png`–`10.png`), hiển thị `aspect-[3/4]` + `object-contain` trên nền thẻ giấy kem `#FAF6EE` không bị cắt ảnh trên điện thoại.
- **Nhạc nền (`public/audio/bgm.mp3`):** Đã có sẵn file thật (`~3 MB`), phát lặp êm dịu và auto-ducking khi có giọng đọc.

---

## 5. Hệ thống thiết kế & Tính năng nâng cao

- **Font chính:** `Be Vietnam Pro` đồng bộ toàn trang (`app/layout.tsx`, `app/globals.css`) cho tiếng Việt & tiếng Mông sắc nét.
- **Họa tiết bản địa:** `<BrocadeDivider />` (SVG thổ cẩm hình thoi, răng cưa đỏ trầm/chàm/vàng nghệ) ở đầu thẻ nội dung và chân trang `<SiteFooter />` (kèm dòng **Credit by Duy Lâm 12A1**).
- **Hiệu ứng tương tác & Bảo vệ:** `<SnowfallOverlay />` tuyết rơi toàn trang có nút bật/tắt trên Header, Menu và màn hình TV; `<ClickParticleBurst />` bắn hạt thổ cẩm/công nghệ khi click toàn trang; `<SiteProtection />` chặn bôi đen, chuột phải & DevTools (giữ ngoại lệ cho ô nhập tên).
- **Trang chủ & `/di-tich/[slug]`:** Thẻ kính mờ `bg-white/10 backdrop-blur-md border-white/15 rounded-3xl shadow-2xl`, thanh tiến độ 6 trạm `<StationProgressBar />`, và thanh audio dạng viên thuốc nổi (`AudioControlDock`) có 4 thanh sóng âm.
- **Nhánh `/tieng-mong`:** Thẻ in truyền thống nền giấy kem `#FAF6EE`, viền thổ cẩm, chữ đỏ nâu `#5C1D16`, nút loa đỏ nâu/vàng đồng.
- **Trang `/giai-do` & Màn hình TV (`/giai-do?tv=1`):** 4 thẻ lựa chọn A/B/C/D nổi có huy hiệu chữ cái, nút **Xem bảng xếp hạng ngay** (trực tiếp + popup giữa bài), huy hiệu Vàng/Bạc/Đồng cho Top 1-2-3 và tự tô sáng dòng của `playerName`. Chế độ TV `?tv=1` hiển thị Top 10 trượt mượt (`framer-motion` `layout` + `"MỚI"` nhấp nháy), mã QR tới `https://stem.yasakiyuka29.workers.dev/giai-do`, tự refresh 10s, bộ 26 biệt danh mẫu học sinh/Gen Z (`9–14/15`, `42–95s`, không trùng), cùng thanh điều khiển nạp 8 người mẫu / tự động nhảy điểm 20–35s / xóa dữ liệu mẫu (`DELETE /api/leaderboard?demo=1`).
