import type { Metadata } from "next";

export const metadata: Metadata = {
  title:
    "CHINH PHỤC TRI THỨC BẢN ĐỊA | Đấu trường giải đố — STEM Khối 12 Yên Minh",
  description:
    "Đấu trường Quizizz 15 câu hỏi “CHINH PHỤC TRI THỨC BẢN ĐỊA” kèm bảng xếp hạng Top 50 trực tuyến — Gian hàng STEM Trường THCS & THPT Yên Minh Khối 12.",
};

export default function QuizArenaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
