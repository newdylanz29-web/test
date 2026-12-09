import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Từ điển Tiếng Mông | STEM Khối 12 — THCS & THPT Yên Minh",
  description:
    "Từ điển Tiếng Mông – Tiếng Việt – Tiếng Anh giúp bảo tồn ngôn ngữ bản địa vùng cao nguyên đá Đồng Văn – Yên Minh.",
};

export default function HmongDictionaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
