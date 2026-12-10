import type { Metadata } from "next";

export const metadata: Metadata = {
  title:
    "Ống Kính AI Nhận Diện Dược Liệu Bản Địa Yên Minh | STEM Khối 12",
  description:
    "Ống kính AI Teachable Machine nhận diện 12 loại dược liệu bản địa vùng cao Yên Minh kèm hoạt chất hóa học, bài thuốc dân gian và lưu ý an toàn.",
};

export default function HerbAiLensLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
