export interface QuizQuestion {
  id: number;
  topic_vi: string;
  topic_en: string;
  question_vi: string;
  question_en: string;
  options_vi: [string, string, string, string];
  options_en: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation_vi: string;
  explanation_en: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    topic_vi: "Khu di tích Tân Trào",
    topic_en: "Tan Trao Historical Relic Site",
    question_vi:
      "Địa danh nào được mệnh danh là “Thủ đô Khu giải phóng”, nơi diễn ra Quốc dân Đại hội thông qua lệnh Tổng khởi nghĩa tháng Tám năm 1945?",
    question_en:
      "Which landmark is renowned as the “Capital of the Liberated Zone,” where the National Congress approved the August 1945 General Uprising Order?",
    options_vi: [
      "Dinh thự họ Vương",
      "Khu di tích lịch sử Tân Trào",
      "Cột cờ Lũng Cú",
      "Đồi thông Yên Minh",
    ],
    options_en: [
      "Vuong Family Mansion",
      "Tân Trào Historical Relic Site",
      "Lung Cu Flagpole",
      "Yen Minh Pine Forest",
    ],
    correctIndex: 1,
    explanation_vi:
      "Tân Trào (Sơn Dương, Tuyên Quang) gắn liền với Lán Nà Nưa, Cây đa và Đình Tân Trào lịch sử.",
    explanation_en:
      "Tan Trao (Son Duong, Tuyen Quang) is closely tied to Na Nua Shack, the historic Banyan Tree, and Tan Trao Communal House.",
  },
  {
    id: 2,
    topic_vi: "Lán Nà Nưa · Tân Trào",
    topic_en: "Na Nua Shack · Tan Trao",
    question_vi:
      "Nơi Chủ tịch Hồ Chí Minh đã ở và làm việc từ cuối tháng 5 đến ngày 22/8/1945 để lãnh đạo Cách mạng tháng Tám tại Tân Trào là công trình nào?",
    question_en:
      "Where did President Ho Chi Minh live and work from late May to August 22, 1945, to lead the August Revolution in Tan Trao?",
    options_vi: [
      "Lán Nà Nưa",
      "Nhà trình tường Sà Phìn",
      "Dinh thự họ Vương",
      "Đền Pác Bó",
    ],
    options_en: [
      "Na Nua Shack",
      "Sa Phin Rammed-Earth House",
      "Vuong Family Mansion",
      "Pac Bo Temple",
    ],
    correctIndex: 0,
    explanation_vi:
      "Lán Nà Nưa được dựng đơn sơ bằng tre nứa trên sườn núi Nà Nưa theo lời dặn của Bác: “Gần nước, gần dân, xa đường quốc lộ, thuận đường tiến, tiện đường thoái”.",
    explanation_en:
      "Na Nua Shack was built simply from bamboo on the slope of Na Nua Mountain following President Ho Chi Minh’s guidance: near water and local people, away from the highway, convenient to advance or retreat.",
  },
  {
    id: 3,
    topic_vi: "Cột cờ Lũng Cú",
    topic_en: "Lung Cu Flagpole",
    question_vi:
      "Lá cờ đỏ sao vàng tung bay trên đỉnh Cột cờ Lũng Cú có diện tích là bao nhiêu, và con số này mang ý nghĩa gì?",
    question_en:
      "What is the area of the national flag flying atop Lung Cu Flagpole, and what does this number symbolize?",
    options_vi: [
      "45 m² – Kỷ niệm năm 1945",
      "54 m² – Tượng trưng cho 54 dân tộc anh em Việt Nam",
      "63 m² – Tượng trưng cho các tỉnh thành",
      "100 m² – Khẳng định chủ quyền toàn vẹn",
    ],
    options_en: [
      "45 m² – Commemorating the year 1945",
      "54 m² – Symbolizing Vietnam’s 54 ethnic groups",
      "63 m² – Representing the provinces and cities",
      "100 m² – Affirming territorial integrity",
    ],
    correctIndex: 1,
    explanation_vi:
      "Cột cờ Lũng Cú nằm trên đỉnh núi Rồng ở độ cao khoảng 1.470 m, đánh dấu điểm cực Bắc thiêng liêng của Tổ quốc.",
    explanation_en:
      "Standing atop Dragon Mountain at about 1,470 m above sea level, Lung Cu Flagpole marks Vietnam’s sacred northernmost point.",
  },
  {
    id: 4,
    topic_vi: "Kiến trúc Cột cờ Lũng Cú",
    topic_en: "Lung Cu Architecture",
    question_vi:
      "Thân Cột cờ Lũng Cú được thiết kế hình bát giác với các phù điêu hoa văn lấy cảm hứng từ di sản văn hóa nào?",
    question_en:
      "The octagonal shaft and sculpted reliefs of Lung Cu Flagpole are inspired by which Vietnamese cultural heritage?",
    options_vi: [
      "Hoa văn trên váy lanh người Mông",
      "Trống đồng Đông Sơn",
      "Kiến trúc chùa Một Cột",
      "Chạm khắc đá Nhà Vương",
    ],
    options_en: [
      "Hmong linen skirt motifs",
      "Dong Son Bronze Drums",
      "One Pillar Pagoda architecture",
      "Vuong Mansion stone carvings",
    ],
    correctIndex: 1,
    explanation_vi:
      "Hình tượng trống đồng Đông Sơn khẳng định cội nguồn văn hiến lâu đời của dân tộc Việt Nam nơi địa đầu Tổ quốc.",
    explanation_en:
      "The Dong Son bronze drum motif affirms Vietnam’s ancient cultural heritage at the northernmost frontier of the country.",
  },
  {
    id: 5,
    topic_vi: "Địa chất Quản Bạ",
    topic_en: "Quan Ba Geology",
    question_vi:
      "Kỳ quan thiên nhiên Núi đôi Quản Bạ được hình thành chủ yếu do yếu tố nào?",
    question_en:
      "What primarily formed the natural wonder of Quan Ba Twin Mountains?",
    options_vi: [
      "Bàn tay đắp đất của con người thời cổ đại",
      "Quá trình vận động kiến tạo địa chất hàng triệu năm",
      "Sự bồi tụ phù sa của sông Lô",
      "Dung nham núi lửa phun trào gần đây",
    ],
    options_en: [
      "Ancient human earthwork construction",
      "Tectonic geological movements over millions of years",
      "Alluvial silt deposition from the Lo River",
      "Recent volcanic lava eruptions",
    ],
    correctIndex: 1,
    explanation_vi:
      "Hai ngọn núi tròn trịa, cân đối nằm ngay cửa ngõ Công viên địa chất toàn cầu Cao nguyên đá Đồng Văn.",
    explanation_en:
      "These two symmetrical dome-shaped peaks sit right at the gateway of the Dong Van Karst Plateau UNESCO Global Geopark.",
  },
  {
    id: 6,
    topic_vi: "Truyền thuyết Quản Bạ",
    topic_en: "Quan Ba Legend",
    question_vi:
      "Theo truyền thuyết dân gian vùng cao, sự tích Núi đôi Quản Bạ gắn liền với câu chuyện cảm động nào?",
    question_en:
      "According to highland folklore, Quan Ba Twin Mountains are tied to which touching legend?",
    options_vi: [
      "Tình mẫu tử thiêng liêng của nàng tiên Hoa Đào",
      "Cuộc chiến chống giặc ngoại xâm của người Tày",
      "Sự tích cây lúa nước vùng cao",
      "Lễ hội nhảy lửa của người Pà Thẻn",
    ],
    options_en: [
      "The sacred maternal love of Fairy Hoa Dao",
      "The Tay people’s battle against invaders",
      "The origin legend of highland wet rice",
      "The Fire-Jumping Festival of the Pa Then people",
    ],
    correctIndex: 0,
    explanation_vi:
      "Nàng tiên Hoa Đào đã để lại bầu sữa của mình hóa thành hai ngọn núi để nuôi dưỡng đứa con thơ nơi trần thế.",
    explanation_en:
      "Fairy Hoa Dao left behind her nurturing breasts, which transformed into the twin peaks to care for her young child on earth.",
  },
  {
    id: 7,
    topic_vi: "Đồi thông Yên Minh",
    topic_en: "Yen Minh Pine Forest",
    question_vi:
      "Đồi thông Yên Minh được khách du lịch ví von là gì giữa vùng cao nguyên đá?",
    question_en:
      "What nickname do travelers often give to Yen Minh Pine Forest amidst the rocky karst plateau?",
    options_vi: [
      "“Sapa thứ hai”",
      "“Đà Lạt thu nhỏ”",
      "“Vịnh Hạ Long trên cạn”",
      "“Nóc nhà Đông Dương”",
    ],
    options_en: [
      "“The Second Sa Pa”",
      "“Mini Da Lat”",
      "“Inland Ha Long Bay”",
      "“Roof of Indochina”",
    ],
    correctIndex: 1,
    explanation_vi:
      "Những rừng thông xanh ngắt, cao vút mang lại khí hậu mát mẻ và giúp giữ đất, chống xói mòn hiệu quả cho vùng đồi dốc Yên Minh.",
    explanation_en:
      "Towering evergreen pine hills bring a cool climate while stabilizing soil and preventing erosion across Yen Minh’s slopes.",
  },
  {
    id: 8,
    topic_vi: "Sinh thái Đồi thông Yên Minh",
    topic_en: "Yen Minh Forest Ecology",
    question_vi:
      "Ngoài giá trị cảnh quan du lịch, rừng thông Yên Minh còn đóng vai trò khoa học quan trọng nào đối với địa hình đồi núi?",
    question_en:
      "Beyond its scenic appeal, what crucial scientific and ecological role does Yen Minh Pine Forest serve on mountainous terrain?",
    options_vi: [
      "Chống xói mòn, giữ nước và hạn chế sạt lở đất",
      "Cung cấp nguyên liệu làm giấy công nghiệp",
      "Làm tăng độ chua của đất đá vôi",
      "Ngăn cản ánh sáng mặt trời chiếu xuống thung lũng",
    ],
    options_en: [
      "Preventing soil erosion, retaining water, and reducing landslides",
      "Supplying industrial paper pulp",
      "Increasing the acidity of limestone soil",
      "Blocking sunlight from reaching valleys",
    ],
    correctIndex: 0,
    explanation_vi:
      "Hệ rễ cọc và rễ chùm đan xen của cây thông giúp gia cố liên kết đất trên các sườn dốc.",
    explanation_en:
      "The interwoven taproots and fibrous roots of pine trees reinforce soil stability across steep highland hillsides.",
  },
  {
    id: 9,
    topic_vi: "Dinh thự họ Vương",
    topic_en: "Vuong Family Mansion",
    question_vi:
      "Kiến trúc độc đáo của Dinh thự họ Vương (Nhà Vương) tại thung lũng Sà Phìn là sự giao thoa của 3 nền văn hóa nào?",
    question_en:
      "The remarkable architecture of Vuong Family Mansion in Sa Phin Valley blends influences from which three cultures?",
    options_vi: [
      "Việt – Lào – Campuchia",
      "Mông – Pháp – Trung Hoa",
      "Tày – Dao – Thái",
      "Nhật – Pháp – Việt",
    ],
    options_en: [
      "Vietnamese – Lao – Cambodian",
      "Hmong – French – Chinese",
      "Tay – Dao – Thai",
      "Japanese – French – Vietnamese",
    ],
    correctIndex: 1,
    explanation_vi:
      "Công trình gần 100 năm tuổi này kết hợp bố cục tứ hợp viện Trung Hoa, lò sưởi/cửa vòm Pháp và vật liệu đá xanh – gỗ thông – ngói âm dương bản địa.",
    explanation_en:
      "This nearly century-old estate unites a Chinese courtyard plan, French fireplaces and arches, and local blue stone, pine wood, and yin-yang tiles.",
  },
  {
    id: 10,
    topic_vi: "Vật liệu Nhà Vương",
    topic_en: "Vuong Mansion Materials",
    question_vi:
      "Ba loại vật liệu tự nhiên chủ đạo được dùng để xây dựng Dinh thự họ Vương là gì?",
    question_en:
      "What three primary natural materials were used to construct Vuong Family Mansion?",
    options_vi: [
      "Gạch nung, xi măng và tôn kẽm",
      "Đá xanh, gỗ thông và ngói âm dương",
      "Tre nứa, đất trình tường và lá cọ",
      "Đá ong, gỗ lim và gạch Bát Tràng",
    ],
    options_en: [
      "Fired brick, cement, and corrugated zinc",
      "Blue stone, pine wood, and yin-yang tiles",
      "Bamboo, rammed earth, and palm leaves",
      "Laterite stone, ironwood, and Bat Trang tiles",
    ],
    correctIndex: 1,
    explanation_vi:
      "Mái ngói âm dương giúp điều hòa nhiệt độ tự nhiên: mát mẻ vào mùa hè và giữ ấm vào mùa đông khắc nghiệt vùng cao.",
    explanation_en:
      "Yin-yang clay roof tiles naturally regulate indoor temperature—keeping interiors cool in summer and insulated during harsh highland winters.",
  },
  {
    id: 11,
    topic_vi: "Ruộng bậc thang Hoàng Su Phì",
    topic_en: "Hoang Su Phi Terraces",
    question_vi:
      "Ruộng bậc thang Hoàng Su Phì đã được Bộ Văn hóa, Thể thao và Du lịch xếp hạng là gì?",
    question_en:
      "What official designation has Vietnam’s Ministry of Culture, Sports and Tourism granted to Hoang Su Phi Terraced Rice Fields?",
    options_vi: [
      "Di tích Danh thắng Quốc gia",
      "Khu dự trữ sinh quyển thế giới",
      "Di sản văn hóa phi vật thể đại diện nhân loại",
      "Vườn quốc gia bảo tồn nguồn gen",
    ],
    options_en: [
      "National Scenic Relic",
      "World Biosphere Reserve",
      "Intangible Cultural Heritage of Humanity",
      "National Genetic Conservation Park",
    ],
    correctIndex: 0,
    explanation_vi:
      "Được công nhận Di tích Quốc gia từ năm 2012, đây là kiệt tác canh tác lúa nước trên sườn núi dốc của đồng bào Dao, La Chí, Nùng, Mông.",
    explanation_en:
      "Recognized as a National Scenic Relic since 2012, these terraces are a centuries-old wet-rice farming masterpiece crafted by the Dao, La Chi, Nung, and Hmong communities.",
  },
  {
    id: 12,
    topic_vi: "Tri thức canh tác vùng cao",
    topic_en: "Indigenous Farming Knowledge",
    question_vi:
      "Tri thức bản địa quan trọng nhất giúp đồng bào tạo nên những thửa ruộng bậc thang Hoàng Su Phì màu mỡ trên sườn núi dốc là gì?",
    question_en:
      "What key indigenous engineering technique enables highland communities to maintain fertile terraced rice fields on steep mountain slopes in Hoang Su Phi?",
    options_vi: [
      "Sử dụng máy bơm công suất lớn từ chân núi",
      "Kỹ thuật dẫn nước tự chảy theo đường đồng mức từ khe suối trên cao",
      "Phủ bạt nilon giữ nước dưới đáy ruộng",
      "Trồng lúa không cần nước tưới",
    ],
    options_en: [
      "Pumping water up from the valley with high-power pumps",
      "Gravity-fed irrigation channeling high mountain streams along contour lines",
      "Lining terrace beds with plastic tarps",
      "Growing rice completely without irrigation",
    ],
    correctIndex: 1,
    explanation_vi:
      "Đồng bào lợi dụng thế năng trọng trường để dẫn nước từ nguồn suối cao chảy tràn tuần tự từ bậc ruộng trên xuống bậc ruộng dưới.",
    explanation_en:
      "Farmers harness gravitational potential energy to guide highland spring water gracefully downward from upper terraces to lower tiers.",
  },
  {
    id: 13,
    topic_vi: "Dược liệu bản địa · Hóa học",
    topic_en: "Indigenous Medicinal Plants",
    question_vi:
      "Trong các loại dược liệu bản địa vùng cao, hoạt chất chính tạo nên mùi thơm đặc trưng và tính kháng khuẩn của Hoa Hồi là gì?",
    question_en:
      "Among highland medicinal plants, what is the primary active compound giving Star Anise (Hoa Hoi) its signature aroma and antibacterial properties?",
    options_vi: ["Anethole", "Curcumin", "Capsaicin", "Cafein"],
    options_en: ["Anethole", "Curcumin", "Capsaicin", "Caffeine"],
    correctIndex: 0,
    explanation_vi:
      "Tinh dầu hồi chứa tới 85–90% trans-Anethole, được đồng bào sao vàng ngâm rượu xoa bóp hoặc đun nước xông giải cảm.",
    explanation_en:
      "Star anise essential oil contains 85–90% trans-Anethole, traditionally roasted for herbal rubs or steamed in cold-relief infusions.",
  },
  {
    id: 14,
    topic_vi: "Cảnh báo sạt lở · STEM Khối 12",
    topic_en: "Landslide Early Warning · STEM",
    question_vi:
      "Dấu hiệu tự nhiên nào sau đây là kinh nghiệm dân gian của đồng bào vùng cao dùng để nhận biết sớm nguy cơ sạt lở đất, lũ quét?",
    question_en:
      "Which natural warning sign reflects traditional highland knowledge for detecting early landslide and flash-flood danger?",
    options_vi: [
      "Trời xuất hiện cầu vồng sau mưa",
      "Mưa lớn kéo dài, nước suối đột ngột chuyển đục ngàu và cây trên sườn đồi nghiêng dần",
      "Gió thổi nhẹ và độ ẩm không khí giảm thấp",
      "Chim én bay cao trên bầu trời",
    ],
    options_en: [
      "A rainbow appearing after rain",
      "Prolonged heavy rain, stream water suddenly turning muddy, and hillside trees gradually tilting",
      "Light breezes and falling air humidity",
      "Swallows flying high in the sky",
    ],
    correctIndex: 1,
    explanation_vi:
      "Đây chính là tri thức bản địa được Khối 12 số hóa thành các ngưỡng cảm biến độ ẩm, độ nghiêng và độ đục nước trên mô hình cảnh báo sạt lở.",
    explanation_en:
      "Grade 12 students digitized this exact indigenous wisdom into soil-moisture, tilt, and water-turbidity sensor thresholds on their landslide warning prototype.",
  },
  {
    id: 15,
    topic_vi: "Công nghệ NFC · Vật lí",
    topic_en: "NFC Technology · Physics",
    question_vi:
      "Công nghệ NFC được ứng dụng trên bản đồ sa bàn của gian hàng STEM Khối 12 hoạt động dựa trên nguyên lí Vật lí nào?",
    question_en:
      "Which physical principle powers the NFC tags integrated into the Grade 12 STEM Booth interactive diorama?",
    options_vi: [
      "Phản xạ toàn phần của tia laser",
      "Cảm ứng điện từ trường gần (tần số 13,56 MHz)",
      "Sóng siêu âm tần số cao",
      "Bức xạ tia hồng ngoại",
    ],
    options_en: [
      "Total internal reflection of laser beams",
      "Near-field electromagnetic induction (13.56 MHz frequency)",
      "High-frequency ultrasonic waves",
      "Infrared radiation",
    ],
    correctIndex: 1,
    explanation_vi:
      "Chỉ cần chạm nhẹ điện thoại vào thẻ NFC gắn tại từng địa danh trên sa bàn, sóng điện từ tầm ngắn sẽ kích hoạt ngay thông tin và giọng thuyết minh di sản.",
    explanation_en:
      "Simply tapping a smartphone on an NFC tag placed at each diorama landmark uses short-range electromagnetic induction to open its heritage profile and narration immediately.",
  },
];
