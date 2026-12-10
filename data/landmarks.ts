export type Language = "vi" | "en" | "hmong";

export type ViewMode = "360" | "png";

export type LandmarkSlug =
  | "tan-trao"
  | "quan-ba"
  | "yen-minh"
  | "lung-cu"
  | "nha-vuong"
  | "hoang-su-phi";

export interface LandmarkTheme {
  bg: string;
  accent: string;
}

export interface Landmark {
  slug: LandmarkSlug;
  order: number;
  defaultView: ViewMode;
  imageSrc: string;
  theme: LandmarkTheme;
  name_vi: string;
  name_en: string;
  name_hmong: string;
  desc_vi: string;
  desc_en: string;
  desc_hmong: string;
  location_vi: string;
  location_en: string;
  location_hmong: string;
  category_vi: string;
  category_en: string;
  category_hmong: string;
  elevation: string;
  coordinates: string;
}

export const LANDMARKS: Landmark[] = [
  {
    slug: "tan-trao",
    order: 1,
    defaultView: "360",
    imageSrc: "/images/tan-trao.png",
    theme: {
      bg: "#13261C",
      accent: "#EAB308",
    },
    name_vi: "1. Khu di tích lịch sử Tân Trào",
    name_en: "1. Tân Trào Historical Relic Site",
    name_hmong: "1. Chaw Keeb Kwm Lij Xwm Tân Trào",
    desc_vi:
      "Tọa lạc tại huyện Sơn Dương (Tuyên Quang), Tân Trào được mệnh danh là “Thủ đô Khu giải phóng”. Nơi đây gắn liền với những sự kiện lịch sử trọng đại của cách mạng Việt Nam năm 1945 như Lán Nà Nưa – nơi Chủ tịch Hồ Chí Minh ở và làm việc, Cây đa Tân Trào và Đình Tân Trào – nơi họp Quốc dân Đại hội thông qua lệnh Tổng khởi nghĩa tháng Tám.",
    desc_en:
      "Located in Son Duong District (Tuyen Quang Province), Tan Trao is renowned as the “Capital of the Liberated Zone.” It is associated with pivotal events of the 1945 Vietnamese Revolution, featuring Na Nua Shack where President Ho Chi Minh lived and worked, the historic Tan Trao Banyan Tree, and Tan Trao Communal House where the National Congress approved the General Uprising Order.",
    desc_hmong:
      "Nyob rau hauv cheeb tsam Sơn Dương (Tuyên Quang), Tân Trào raug hu ua “Lub Nroog Tseem Ceeb ntawm Cheeb Tsam Tso Plig”. Qhov chaw no txuas nrog cov xwm txheej keeb kwm tseem ceeb ntawm Nyab Laj lub kiv puag ncig xyoo 1945 xws li Tsev Pheeb Suab Nà Nưa – qhov chaw Thawj Tswj Hwm Hồ Chí Minh nyob thiab ua haujlwm, Tsob Ntoo Pjais Tân Trào thiab Tsev Hais Plaub Tân Trào.",
    location_vi: "Sơn Dương, Tuyên Quang",
    location_en: "Son Duong, Tuyen Quang",
    location_hmong: "Sơn Dương, Tuyên Quang",
    category_vi: "Di tích lịch sử Quốc gia đặc biệt",
    category_en: "Special National Historical Relic",
    category_hmong: "Chaw Keeb Kwm Tshwj Xeeb Hauv Tebchaws",
    elevation: "~180 m",
    coordinates: "21.7717° N, 105.4519° E",
  },
  {
    slug: "quan-ba",
    order: 2,
    defaultView: "360",
    imageSrc: "/images/quan-ba.png",
    theme: {
      bg: "#0F292E",
      accent: "#38BDF8",
    },
    name_vi: "2. Núi đôi Quản Bạ",
    name_en: "2. Quan Ba Twin Mountains",
    name_hmong: "2. Ob Lub Roob Ntxaib Quản Bạ",
    desc_vi:
      "Nằm ở cửa ngõ Công viên địa chất toàn cầu Cao nguyên đá Đồng Văn, Núi đôi Quản Bạ là kỳ quan thiên nhiên độc đáo được hình thành từ quá trình vận động kiến tạo địa chất hàng triệu năm trước. Hai ngọn núi tròn trịa, cân đối nhô lên giữa thung lũng ruộng bậc thang xanh mướt, gắn với truyền thuyết cảm động về tình mẫu tử của nàng tiên Hoa Đào.",
    desc_en:
      "Situated at the gateway to the Dong Van Karst Plateau UNESCO Global Geopark, Quan Ba Twin Mountains are a unique geological wonder formed by tectonic movements millions of years ago. Two symmetrical, dome-shaped peaks rise gracefully amidst lush terraced valleys, intertwined with a touching local legend of maternal love.",
    desc_hmong:
      "Nyob ntawm lub qhov rooj nkag mus rau Dong Van Karst Plateau UNESCO Global Geopark, Ob Lub Roob Ntxaib Quản Bạ yog ib qho chaw zoo nkauj tshwj xeeb uas tsim los ntawm kev hloov pauv ntawm lub ntiaj teb ntau lab xyoo dhau los. Ob lub roob kheej zoo sib npaug sawv ntsug nruab nrab ntawm lub hav liaj ntsuab xiab, txuas nrog zaj dab neeg hais txog niam txoj kev hlub ntawm ntxhais fuabtais Hoa Đào.",
    location_vi: "Quản Bạ, Hà Giang",
    location_en: "Quan Ba, Ha Giang",
    location_hmong: "Quản Bạ, Hà Giang",
    category_vi: "Di sản địa chất UNESCO",
    category_en: "UNESCO Global Geopark Heritage",
    category_hmong: "Chaw Quav Ntuj UNESCO",
    elevation: "~1.100 m",
    coordinates: "23.0631° N, 104.9912° E",
  },
  {
    slug: "yen-minh",
    order: 3,
    defaultView: "360",
    imageSrc: "/images/yen-minh.png",
    theme: {
      bg: "#112A24",
      accent: "#34D399",
    },
    name_vi: "3. Đồi thông Yên Minh",
    name_en: "3. Yen Minh Pine Forest",
    name_hmong: "3. Hav Zoov Ntoo Thuv Yên Minh",
    desc_vi:
      "Được ví như “Đà Lạt thu nhỏ” giữa vùng cao nguyên đá, Đồi thông Yên Minh trải dài trên các sườn đồi thoai thoải với những hàng thông cao vút, xanh ngắt quanh năm. Không chỉ tạo nên cảnh quan thơ mộng và khí hậu trong lành, rừng thông còn giữ vai trò quan trọng trong việc chống xói mòn đất, điều hòa nguồn nước và bảo vệ hệ sinh thái vùng cao.",
    desc_en:
      "Often dubbed the “Mini Da Lat” of the rocky plateau, Yen Minh Pine Forest stretches across gentle hills with towering, evergreen pine trees. Beyond offering a poetic landscape and crisp climate, the forest plays a vital ecological role in preventing soil erosion, regulating water resources, and protecting the highland environment.",
    desc_hmong:
      "Raug hu ua “Đà Lạt Me” nyob nruab nrab ntawm toj roob pob zeb, Hav Zoov Ntoo Thuv Yên Minh nthuav dav rau saum cov toj siab nrog cov ntoo thuv siab thiab ntsuab tag nrho ib xyoos. Tsis tsuas yog tsim kom muaj toj roob hauv pes zoo nkauj thiab huab cua ntshiab xwb, hav zoov ntoo thuv tseem pab tiv thaiv av yaig, tswj dej thiab tiv thaiv ib puag ncig toj siab.",
    location_vi: "Yên Minh, Hà Giang",
    location_en: "Yen Minh, Ha Giang",
    location_hmong: "Yeej Mees, Hà Giang",
    category_vi: "Hệ sinh thái rừng vùng cao",
    category_en: "Highland Forest Ecosystem",
    category_hmong: "Hav Zoov & Ib Puag Ncig Toj Siab",
    elevation: "~1.200 m",
    coordinates: "23.1186° N, 105.1404° E",
  },
  {
    slug: "lung-cu",
    order: 4,
    defaultView: "360",
    imageSrc: "/images/lung-cu.png",
    theme: {
      bg: "#2B1114",
      accent: "#FACC15",
    },
    name_vi: "4. Cột cờ Lũng Cú",
    name_en: "4. Lung Cu Flagpole",
    name_hmong: "4. Tus Ncej Chij Lũng Cú",
    desc_vi:
      "Tọa lạc trên đỉnh núi Rồng ở độ cao khoảng 1.470 m so với mực nước biển tại xã Lũng Cú, huyện Đồng Văn, đây là công trình thiêng liêng đánh dấu điểm cực Bắc của Tổ quốc. Thân cột hình bát giác lấy cảm hứng từ trống đồng Đông Sơn, trên đỉnh tung bay lá cờ đỏ sao vàng rộng 54 m² tượng trưng cho 54 dân tộc anh em Việt Nam.",
    desc_en:
      "Standing atop Dragon Mountain at an elevation of approximately 1,470 meters above sea level in Lung Cu Commune, Dong Van District, this sacred landmark marks Vietnam's northernmost point. Inspired by Dong Son bronze drums, the octagonal tower flies a 54-square-meter national flag symbolizing the unity of Vietnam’s 54 ethnic groups.",
    desc_hmong:
      "Sawv saum lub roob Zaj nyob rau qhov siab txog 1,470 meters saum nruab deg hauv Lũng Cú, Đồng Văn, qhov no yog lub cim tseem ceeb qhia txog thaj chaw sab qaum teb kawg nkaus ntawm tebchaws Nyab Laj. Tus ncej yim fab tau tsim raws li nruas tooj Đông Sơn, thiab saum toj muaj tus chij liab hnub qub daj loj 54 square meters sawv cev rau 54 haiv neeg nyob hauv Nyab Laj.",
    location_vi: "Lũng Cú, Đồng Văn",
    location_en: "Lung Cu, Dong Van",
    location_hmong: "Lũng Cú, Đồng Văn",
    category_vi: "Biểu tượng chủ quyền Cực Bắc",
    category_en: "Northernmost Sovereignty Landmark",
    category_hmong: "Lub Cim Sab Qaum Teb Kawg Nkaus",
    elevation: "1.470 m",
    coordinates: "23.3636° N, 105.3189° E",
  },
  {
    slug: "nha-vuong",
    order: 5,
    defaultView: "360",
    imageSrc: "/images/nha-vuong.png",
    theme: {
      bg: "#1E2026",
      accent: "#D97706",
    },
    name_vi: "5. Dinh thự họ Vương – Nhà Vương",
    name_en: "5. Vuong Family Mansion",
    name_hmong: "5. Tsev Loj Xeem Vương (Nhà Vương)",
    desc_vi:
      "Nằm trong thung lũng Sà Phìn (huyện Đồng Văn), khu dinh thự gần 100 năm tuổi này là công trình kiến trúc độc đáo kết hợp tinh hoa giữa ba nền văn hóa: Mông, Pháp và Trung Hoa. Được xây dựng hoàn toàn bằng đá xanh, gỗ thông và ngói âm dương, nơi đây lưu giữ dấu ấn lịch sử về chế độ thổ ty vùng cao và nghệ thuật chạm khắc thủ công tinh xảo.",
    desc_en:
      "Nestled in the Sa Phin Valley (Dong Van District), this nearly century-old mansion showcases a remarkable architectural blend of Hmong, French, and Chinese influences. Built entirely of blue stone, pine wood, and yin-yang tiles, it preserves the historical legacy of the highland chieftain era and exquisite local craftsmanship.",
    desc_hmong:
      "Nyob hauv lub hav Sà Phìn (Đồng Văn), lub tsev loj uas muaj hnub nyoog ze li 100 xyoo no yog ib lub tsev tshwj xeeb uas sib xyaw peb kab lis kev cai: Hmoob, Fab Kis thiab Suav. Tsim tag nrho los ntawm pob zeb xiav, ntoo thuv thiab vuas yin-yang, nws khaws cia keeb kwm ntawm cov thawj coj toj siab thiab txuj ci txua pob zeb zoo kawg nkaus.",
    location_vi: "Sà Phìn, Đồng Văn",
    location_en: "Sa Phin, Dong Van",
    location_hmong: "Sà Phìn, Đồng Văn",
    category_vi: "Di tích kiến trúc nghệ thuật",
    category_en: "Architectural Heritage Relic",
    category_hmong: "Chaw Keeb Kwm Tsev & Txuj Ci",
    elevation: "~1.450 m",
    coordinates: "23.2588° N, 105.2665° E",
  },
  {
    slug: "hoang-su-phi",
    order: 6,
    defaultView: "360",
    imageSrc: "/images/hoang-su-phi.png",
    theme: {
      bg: "#291D12",
      accent: "#F59E0B",
    },
    name_vi: "6. Ruộng bậc thang Hoàng Su Phì",
    name_en: "6. Hoang Su Phi Terraced Rice Fields",
    name_hmong: "6. Liaj Teb Ua Theem Hoàng Su Phì",
    desc_vi:
      "Được xếp hạng Di tích Quốc gia, Ruộng bậc thang Hoàng Su Phì là kiệt tác kiến trúc nông nghiệp do đồng bào các dân tộc Dao, La Chí, Nùng, Mông kiến tạo qua hàng trăm năm. Những thửa ruộng uốn lượn mềm mại theo triền núi dốc đứng là minh chứng sống động cho tri thức bản địa trong việc giữ nước, canh tác lúa nước và thích ứng hài hòa với thiên nhiên khắc nghiệt.",
    desc_en:
      "Recognized as a National Relic, Hoang Su Phi Terraced Rice Fields are an agricultural masterpiece carved over centuries by the Dao, La Chi, Nung, and Hmong ethnic communities. Winding gracefully along steep mountain slopes, these terraces stand as a living testament to indigenous knowledge in water conservation, wet-rice farming, and sustainable adaptation to rugged terrain.",
    desc_hmong:
      "Raug lees paub tias yog Lub Chaw Keeb Kwm Hauv Tebchaws, Liaj Teb Ua Theem Hoàng Su Phì yog ib qho txuj ci ua liaj ua teb uas cov neeg Dao, La Chi, Nung thiab Hmoob tau tsim los tau ntau pua xyoo. Cov liaj teb uas nkhaus zoo nkauj raws li cov toj siab yog pov thawj qhia txog cov neeg hauv zos txoj kev txawj ntse hauv kev khaws dej thiab ua liaj ua teb.",
    location_vi: "Hoàng Su Phì, Hà Giang",
    location_en: "Hoang Su Phi, Ha Giang",
    location_hmong: "Hoàng Su Phì, Hà Giang",
    category_vi: "Danh thắng Quốc gia · Tri thức bản địa",
    category_en: "National Scenic Heritage · Indigenous Knowledge",
    category_hmong: "Chaw Keeb Kwm Hauv Tebchaws · Kev Txawj Ntse",
    elevation: "800 – 1.600 m",
    coordinates: "22.7420° N, 104.6778° E",
  },
];

export function isValidLanguage(value: string | null | undefined): value is Language {
  return value === "vi" || value === "en" || value === "hmong";
}

export function isValidLandmarkSlug(
  value: string | null | undefined
): value is LandmarkSlug {
  if (!value) return false;
  return LANDMARKS.some((item) => item.slug === value);
}

export function getLandmarkBySlug(slug: string): Landmark | undefined {
  return LANDMARKS.find((item) => item.slug === slug);
}

export function getLandmarkName(landmark: Landmark, lang: Language): string {
  if (lang === "en") return landmark.name_en;
  if (lang === "hmong") return landmark.name_hmong;
  return landmark.name_vi;
}

export function getLandmarkDescription(landmark: Landmark, lang: Language): string {
  if (lang === "en") return landmark.desc_en;
  if (lang === "hmong") return landmark.desc_hmong;
  return landmark.desc_vi;
}

export function getLandmarkLocation(landmark: Landmark, lang: Language): string {
  if (lang === "en") return landmark.location_en;
  if (lang === "hmong") return landmark.location_hmong;
  return landmark.location_vi;
}

export function getLandmarkCategory(landmark: Landmark, lang: Language): string {
  if (lang === "en") return landmark.category_en;
  if (lang === "hmong") return landmark.category_hmong;
  return landmark.category_vi;
}
