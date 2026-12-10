import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Lora } from "next/font/google";
import { SiteProtection } from "@/components/SiteProtection";
import { AppProvider } from "@/context/AppContext";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "Công nghệ số & Bảo tồn tri thức bản địa | STEM Khối 12 — THCS & THPT Yên Minh",
  description:
    "Gian hàng STEM Trường THCS & THPT Yên Minh – Khối 12: Sa bàn NFC tương tác đa giác quan với ảnh di sản sắc nét, thuyết minh ghi âm song ngữ Việt – Anh, Từ điển Tiếng Mông và Đấu trường Giải đố.",
};

export const viewport: Viewport = {
  themeColor: "#13261C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} ${lora.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProvider>
          <SiteProtection />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
