export type HmongPhraseId =
  | "01"
  | "02"
  | "03"
  | "04"
  | "05"
  | "06"
  | "07"
  | "08"
  | "09"
  | "10";

export interface HmongPhrase {
  id: HmongPhraseId;
  hmong: string;
  phonetic: string;
  vi: string;
}

export const HMONG_PHRASE_IDS: HmongPhraseId[] = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
];

export const HMONG_PHRASES: HmongPhrase[] = [
  {
    id: "01",
    hmong: "Nyob zoo",
    phonetic: "Nhó dông",
    vi: "Xin chào / Chào bạn",
  },
  {
    id: "02",
    hmong: "Ua tsaug ntau",
    phonetic: "Ua trấu đao",
    vi: "Cảm ơn rất nhiều",
  },
  {
    id: "03",
    hmong: "Tuaj hauv tsev haus dej",
    phonetic: "Tua hầu chế hầu đế",
    vi: "Mời vào nhà uống nước",
  },
  {
    id: "04",
    hmong: "Los peb ua ke noj mov",
    phonetic: "Lo pê ua kê no mó",
    vi: "Mời cùng ăn cơm",
  },
  {
    id: "05",
    hmong: "Peb yog ib tsev neeg",
    phonetic: "Pê do í chế nênh",
    vi: "Chúng ta là anh em một nhà",
  },
  {
    id: "06",
    hmong: "Sib ntsib dua",
    phonetic: "Si chi đua",
    vi: "Tạm biệt & Hẹn gặp lại",
  },
  {
    id: "07",
    hmong: "Thov kom noj qab nyob zoo",
    phonetic: "Tho co nọ cạ nhó dông",
    vi: "Chúc sức khỏe & Bình an",
  },
  {
    id: "08",
    hmong: "Hnub no ntuj zoo heev",
    phonetic: "Nụ no đù dông hê",
    vi: "Hôm nay trời đẹp quá",
  },
  {
    id: "09",
    hmong: "Koj mus qhov twg?",
    phonetic: "Co mù khọ tư?",
    vi: "Bạn đi đâu đấy?",
  },
  {
    id: "10",
    hmong: "Yeej Mees zoo nkauj heev",
    phonetic: "Dêng Mênh dông câu hê",
    vi: "Vùng cao Yên Minh rất đẹp",
  },
];

export function getHmongPhraseById(id: string): HmongPhrase | undefined {
  return HMONG_PHRASES.find((item) => item.id === id);
}
