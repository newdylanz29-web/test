export type Language = "vi" | "en";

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
  imageSrc: string;
  theme: LandmarkTheme;
  name_vi: string;
  name_en: string;
  desc_vi: string;
  desc_en: string;
  location_vi: string;
  location_en: string;
  category_vi: string;
  category_en: string;
  elevation: string;
  coordinates: string;
}

export const LANDMARKS: Landmark[] = [
  {
    slug: "tan-trao",
    order: 1,
    imageSrc: "/images/tan-trao.png",
    theme: {
      bg: "#13261C",
      accent: "#EAB308",
    },
    name_vi: "1. Khu di tích lịch sử Tân Trào",
    name_en: "1. Tân Trào Historical Relic Site",
    desc_vi:
      "Tọa lạc tại huyện Sơn Dương (Tuyên Quang), Tân Trào được mệnh danh là “Thủ đô Khu giải phóng”. Nơi đây gắn liền với những sự kiện lịch sử trọng đại của cách mạng Việt Nam năm 1945 như Lán Nà Nưa – nơi Chủ tịch Hồ Chí Minh ở và làm việc, Cây đa Tân Trào và Đình Tân Trào – nơi họp Quốc dân Đại hội thông qua lệnh Tổng khởi nghĩa tháng Tám.",
    desc_en:
      "Located in Son Duong District (Tuyen Quang Province), Tan Trao is renowned as the “Capital of the Liberated Zone.” It is associated with pivotal events of the 1945 Vietnamese Revolution, featuring Na Nua Shack where President Ho Chi Minh lived and worked, the historic Tan Trao Banyan Tree, and Tan Trao Communal House where the National Congress approved the General Uprising Order.",
    location_vi: "Sơn Dương, Tuyên Quang",
    location_en: "Son Duong, Tuyen Quang",
    category_vi: "Di tích lịch sử Quốc gia đặc biệt",
    category_en: "Special National Historical Relic",
    elevation: "~180 m",
    coordinates: "21.7717° N, 105.4519° E",
  },
  {
    slug: "quan-ba",
    order: 2,
    imageSrc: "/images/quan-ba.png",
    theme: {
      bg: "#0F292E",
      accent: "#38BDF8",
    },
    name_vi: "2. Núi đôi Quản Bạ",
    name_en: "2. Quan Ba Twin Mountains",
    desc_vi:
      "Nằm ở cửa ngõ Công viên địa chất toàn cầu Cao nguyên đá Đồng Văn, Núi đôi Quản Bạ là kỳ quan thiên nhiên độc đáo được hình thành từ quá trình vận động kiến tạo địa chất hàng triệu năm trước. Hai ngọn núi tròn trịa, cân đối nhô lên giữa thung lũng ruộng bậc thang xanh mướt, gắn với truyền thuyết cảm động về tình mẫu tử của nàng tiên Hoa Đào.",
    desc_en:
      "Situated at the gateway to the Dong Van Karst Plateau UNESCO Global Geopark, Quan Ba Twin Mountains are a unique geological wonder formed by tectonic movements millions of years ago. Two symmetrical, dome-shaped peaks rise gracefully amidst lush terraced valleys, intertwined with a touching local legend of maternal love.",
    location_vi: "Quản Bạ, Hà Giang",
    location_en: "Quan Ba, Ha Giang",
    category_vi: "Di sản địa chất UNESCO",
    category_en: "UNESCO Global Geopark Heritage",
    elevation: "~1.100 m",
    coordinates: "23.0631° N, 104.9912° E",
  },
  {
    slug: "yen-minh",
    order: 3,
    imageSrc: "/images/yen-minh.png",
    theme: {
      bg: "#112A24",
      accent: "#34D399",
    },
    name_vi: "3. Đồi thông Yên Minh",
    name_en: "3. Yen Minh Pine Forest",
    desc_vi:
      "Được ví như “Đà Lạt thu nhỏ” giữa vùng cao nguyên đá, Đồi thông Yên Minh trải dài trên các sườn đồi thoai thoải với những hàng thông cao vút, xanh ngắt quanh năm. Không chỉ tạo nên cảnh quan thơ mộng và khí hậu trong lành, rừng thông còn giữ vai trò quan trọng trong việc chống xói mòn đất, điều hòa nguồn nước và bảo vệ hệ sinh thái vùng cao.",
    desc_en:
      "Often dubbed the “Mini Da Lat” of the rocky plateau, Yen Minh Pine Forest stretches across gentle hills with towering, evergreen pine trees. Beyond offering a poetic landscape and crisp climate, the forest plays a vital ecological role in preventing soil erosion, regulating water resources, and protecting the highland environment.",
    location_vi: "Yên Minh, Hà Giang",
    location_en: "Yen Minh, Ha Giang",
    category_vi: "Hệ sinh thái rừng vùng cao",
    category_en: "Highland Forest Ecosystem",
    elevation: "~1.200 m",
    coordinates: "23.1186° N, 105.1404° E",
  },
  {
    slug: "lung-cu",
    order: 4,
    imageSrc: "/images/lung-cu.png",
    theme: {
      bg: "#2B1114",
      accent: "#FACC15",
    },
    name_vi: "4. Cột cờ Lũng Cú",
    name_en: "4. Lung Cu Flagpole",
    desc_vi:
      "Tọa lạc trên đỉnh núi Rồng ở độ cao khoảng 1.470 m so với mực nước biển tại xã Lũng Cú, huyện Đồng Văn, đây là công trình thiêng liêng đánh dấu điểm cực Bắc của Tổ quốc. Thân cột hình bát giác lấy cảm hứng từ trống đồng Đông Sơn, trên đỉnh tung bay lá cờ đỏ sao vàng rộng 54 m² tượng trưng cho 54 dân tộc anh em Việt Nam.",
    desc_en:
      "Standing atop Dragon Mountain at an elevation of approximately 1,470 meters above sea level in Lung Cu Commune, Dong Van District, this sacred landmark marks Vietnam's northernmost point. Inspired by Dong Son bronze drums, the octagonal tower flies a 54-square-meter national flag symbolizing the unity of Vietnam’s 54 ethnic groups.",
    location_vi: "Lũng Cú, Đồng Văn",
    location_en: "Lung Cu, Dong Van",
    category_vi: "Biểu tượng chủ quyền Cực Bắc",
    category_en: "Northernmost Sovereignty Landmark",
    elevation: "1.470 m",
    coordinates: "23.3636° N, 105.3189° E",
  },
  {
    slug: "nha-vuong",
    order: 5,
    imageSrc: "/images/nha-vuong.png",
    theme: {
      bg: "#1E2026",
      accent: "#D97706",
    },
    name_vi: "5. Dinh thự họ Vương – Nhà Vương",
    name_en: "5. Vuong Family Mansion",
    desc_vi:
      "Nằm trong thung lũng Sà Phìn (huyện Đồng Văn), khu dinh thự gần 100 năm tuổi này là công trình kiến trúc độc đáo kết hợp tinh hoa giữa ba nền văn hóa: Mông, Pháp và Trung Hoa. Được xây dựng hoàn toàn bằng đá xanh, gỗ thông và ngói âm dương, nơi đây lưu giữ dấu ấn lịch sử về chế độ thổ ty vùng cao và nghệ thuật chạm khắc thủ công tinh xảo.",
    desc_en:
      "Nestled in the Sa Phin Valley (Dong Van District), this nearly century-old mansion showcases a remarkable architectural blend of Hmong, French, and Chinese influences. Built entirely of blue stone, pine wood, and yin-yang tiles, it preserves the historical legacy of the highland chieftain era and exquisite local craftsmanship.",
    location_vi: "Sà Phìn, Đồng Văn",
    location_en: "Sa Phin, Dong Van",
    category_vi: "Di tích kiến trúc nghệ thuật",
    category_en: "Architectural Heritage Relic",
    elevation: "~1.450 m",
    coordinates: "23.2588° N, 105.2665° E",
  },
  {
    slug: "hoang-su-phi",
    order: 6,
    imageSrc: "/images/hoang-su-phi.png",
    theme: {
      bg: "#291D12",
      accent: "#F59E0B",
    },
    name_vi: "6. Ruộng bậc thang Hoàng Su Phì",
    name_en: "6. Hoang Su Phi Terraced Rice Fields",
    desc_vi:
      "Được xếp hạng Di tích Quốc gia, Ruộng bậc thang Hoàng Su Phì là kiệt tác kiến trúc nông nghiệp do đồng bào các dân tộc Dao, La Chí, Nùng, Mông kiến tạo qua hàng trăm năm. Những thửa ruộng uốn lượn mềm mại theo triền núi dốc đứng là minh chứng sống động cho tri thức bản địa trong việc giữ nước, canh tác lúa nước và thích ứng hài hòa với thiên nhiên khắc nghiệt.",
    desc_en:
      "Recognized as a National Relic, Hoang Su Phi Terraced Rice Fields are an agricultural masterpiece carved over centuries by the Dao, La Chi, Nung, and Hmong ethnic communities. Winding gracefully along steep mountain slopes, these terraces stand as a living testament to indigenous knowledge in water conservation, wet-rice farming, and sustainable adaptation to rugged terrain.",
    location_vi: "Hoàng Su Phì, Hà Giang",
    location_en: "Hoang Su Phi, Ha Giang",
    category_vi: "Danh thắng Quốc gia · Tri thức bản địa",
    category_en: "National Scenic Heritage · Indigenous Knowledge",
    elevation: "800 – 1.600 m",
    coordinates: "22.7420° N, 104.6778° E",
  },
];

export function isValidLandmarkSlug(
  value: string | null | undefined
): value is LandmarkSlug {
  if (!value) return false;
  return LANDMARKS.some((item) => item.slug === value);
}

export function getLandmarkBySlug(slug: string): Landmark | undefined {
  return LANDMARKS.find((item) => item.slug === slug);
}
