import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandmarkDetailView } from "@/components/LandmarkDetailView";
import { getLandmarkBySlug, LANDMARKS } from "@/data/landmarks";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANDMARKS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const landmark = getLandmarkBySlug(slug);

  if (!landmark) {
    return {
      title: "Di tích | Gian hàng STEM Yên Minh",
    };
  }

  return {
    title: `${landmark.name_vi} | Gian hàng STEM Yên Minh`,
    description: landmark.desc_vi,
  };
}

export default async function LandmarkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = LANDMARKS.findIndex((item) => item.slug === slug);

  if (index === -1) {
    notFound();
  }

  const landmark = LANDMARKS[index];
  const prevLandmark =
    LANDMARKS[(index - 1 + LANDMARKS.length) % LANDMARKS.length];
  const nextLandmark = LANDMARKS[(index + 1) % LANDMARKS.length];

  return (
    <LandmarkDetailView
      landmark={landmark}
      prevLandmark={prevLandmark}
      nextLandmark={nextLandmark}
    />
  );
}
