/**
 * Student / Gen Z style demo nicknames for the STEM booth TV leaderboard.
 * Max score is capped at 14/15 so real visitors always have the chance to claim #1 with 15/15.
 */
export const DEMO_NICKNAMES: readonly string[] = [
  "rickroll",
  "công chúa phòng trọ",
  "anh xtanh",
  "Tài enzo",
  "Linh",
  "Nhi",
  "Khang Rồng",
  "210",
  "người qua đường",
  "siêu nhân gao",
  "trà sữa ít đường",
  "Huy",
  "Trang",
  "Bảo",
  "404 not found",
  "chúa tể bản địa",
  "bánh mì trứng",
  "Tú",
  "Duy",
  "top 1 server",
  "ai đó",
  "Quân",
  "Thư",
  "007",
  "mất gốc sử",
  "kẻ hủy diệt quiz",
];

export interface DemoSubmissionPayload {
  name: string;
  score: number;
  total: number;
  time_seconds: number;
  is_demo: 1;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates up to `count` unique demo player payloads whose names do not collide
 * with any name already present in `existingNames`.
 * - score: random integer 9..14 (out of 15)
 * - time_seconds: random integer 42..95
 */
export function generateDemoBatch(
  count: number,
  existingNames: Iterable<string>
): DemoSubmissionPayload[] {
  const taken = new Set<string>();
  for (const raw of existingNames) {
    taken.add(raw.trim().toLowerCase());
  }

  const available = shuffleArray(DEMO_NICKNAMES).filter(
    (nickname) => !taken.has(nickname.trim().toLowerCase())
  );

  const chosen = available.slice(0, Math.max(0, count));

  return chosen.map((name) => ({
    name,
    score: randomInt(9, 14),
    total: 15,
    time_seconds: randomInt(42, 95),
    is_demo: 1,
  }));
}

export function generateSingleDemoPlayer(
  existingNames: Iterable<string>
): DemoSubmissionPayload | null {
  const batch = generateDemoBatch(1, existingNames);
  return batch[0] ?? null;
}
