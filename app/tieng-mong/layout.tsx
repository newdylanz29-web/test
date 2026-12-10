import type { Metadata } from "next";

export const metadata: Metadata = {
  title:
    "Từ điển Tiếng Mông — 10 câu giao tiếp cơ bản | STEM Khối 12 Yên Minh",
  description:
    "10 câu giao tiếp Tiếng Mông cơ bản kèm hình ảnh minh họa, phiên âm tiếng Việt, nghĩa tiếng Việt và âm thanh phát âm ghi âm thật — Gian hàng STEM Trường THCS & THPT Yên Minh.",
};

export default function HmongDictionaryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
