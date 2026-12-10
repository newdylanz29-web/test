export interface HerbProfile {
  key: string;
  name: string;
  ethnic: string;
  chem: string;
  folk: string;
  warn: string;
}

export const HERB_MODEL_URL =
  "https://teachablemachine.withgoogle.com/models/MEuLmywXN/";

export const HERB_CONF_THRESHOLD = 0.85;
export const HERB_HOLD_MS = 1500;
export const HERB_CLEAR_MS = 1200;
export const HERB_BACKGROUND_CLASS = "Nen_Trong";

export const HERB_DATABASE: Record<string, HerbProfile> = {
  Hoa_Hoi: {
    key: "Hoa_Hoi",
    name: "Hoa Hồi (Đại hồi)",
    ethnic: "Tên bản địa: Pác các (Tày) • Thu hái mùa thu tại Yên Minh",
    chem: "Chứa 85–90% trans-Anethole cùng các hợp chất terpenoid có tính kháng khuẩn, kháng nấm và kích thích tiêu hóa mạnh.",
    folk: "Đồng bào vùng cao Yên Minh sao vàng hoa hồi ngâm rượu xoa bóp giảm đau nhức xương khớp khi trời trở lạnh, hoặc đun nước xông giải cảm.",
    warn: "Không dùng tinh dầu hồi nguyên chất trực tiếp cho trẻ nhỏ dưới 2 tuổi và phụ nữ mang thai.",
  },
  Thao_Qua: {
    key: "Thao_Qua",
    name: "Quả Thảo Quả",
    ethnic: "Tên bản địa: Mác hâu (Mông) • Đặc sản dưới tán rừng già",
    chem: "Giàu tinh dầu 1,8-Cineole, alpha-Pinene và Geraniol giúp làm ấm tỳ vị, tiêu thực, kháng viêm đường hô hấp.",
    folk: "Người Mông và Dao sấy khô thảo quả trên gác bếp, giã dập pha nước ấm uống trị đầy bụng do ăn đồ lạnh, hoặc làm gia vị khử mùi trong món thắng cố.",
    warn: "Người có cơ địa nhiệt, hay khô miệng không nên dùng liều cao kéo dài.",
  },
  La_Sa: {
    key: "La_Sa",
    name: "Cây Sả Chanh",
    ethnic: "Tên bản địa: Khinh chè (Tày) • Trồng phổ biến quanh nương",
    chem: "Thành phần chính là Citral (70–80%) và Myrcene, có tác dụng sát khuẩn không khí, xua đuổi côn trùng và thư giãn thần kinh.",
    folk: "Kết hợp lá sả với lá bưởi, hương nhu đun nồi nước xông giải cảm phong hàn; bã sau chưng cất tinh dầu phơi khô làm túi thơm chống muỗi.",
    warn: "Tinh dầu sả nguyên chất cần pha loãng với dầu nền trước khi thoa lên da.",
  },
  Ngai_Cuu: {
    key: "Ngai_Cuu",
    name: "Cây Ngải Cứu",
    ethnic: "Tên bản địa: Nhả ngải (Tày) • Thu hái vào sáng sớm",
    chem: "Chứa Cineole, Thujone, Flavonoid và Tanin giúp điều hòa tuần hoàn máu, giảm đau cơ và kháng viêm tự nhiên.",
    folk: "Người dân bản địa giã nát ngải cứu tươi sao nóng với muối hạt để chườm lưng, chườm khớp gối khi đau mỏi do lao động nương rẫy.",
    warn: "Không lạm dụng nước sắc ngải cứu đặc liên tục quá 2 tuần.",
  },
  Vo_Que: {
    key: "Vo_Que",
    name: "Vỏ Quế Rừng",
    ethnic: "Tên bản địa: Mạy quế • Dược liệu quý vùng núi đá",
    chem: "Hàm lượng Cinnamaldehyde cao (65–75%) tạo mùi thơm ấm đặc trưng, hỗ trợ ổn định đường huyết và làm ấm cơ thể.",
    folk: "Bóc vỏ vào mùa xuân – hạ, cạo sạch lớp vỏ thô bên ngoài rồi phơi râm. Dùng hãm trà gừng uống buổi sáng mùa đông để giữ ấm phổi.",
    warn: "Tránh dùng cho người đang sốt cao hoặc bị xuất huyết.",
  },
  Nghe_Tuoi: {
    key: "Nghe_Tuoi",
    name: "Củ Nghệ vàng",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Thu hoạch củ vào mùa đông",
    chem: "Chứa nhóm curcuminoid (chủ yếu Curcumin) tạo màu vàng đặc trưng, cùng tinh dầu turmerone; có tác dụng kháng viêm và chống oxy hóa.",
    folk: "Theo kinh nghiệm dân gian, nghệ tươi giã nhuyễn trộn mật ong để uống hỗ trợ dạ dày, hoặc đắp ngoài da chỗ vết thương nhỏ, mau lành sẹo.",
    warn: "Người bị sỏi mật, tắc mật, đang dùng thuốc chống đông máu hoặc sắp phẫu thuật cần hỏi ý kiến thầy thuốc trước khi dùng nhiều.",
  },
  Gung_Gio: {
    key: "Gung_Gio",
    name: "Gừng gió (Ngải mặt trời)",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Mọc hoang dưới tán rừng ẩm",
    chem: "Thân rễ chứa tinh dầu giàu Zerumbone, có tác dụng kháng viêm, giảm đau và kháng khuẩn trong các nghiên cứu dược học.",
    folk: "Theo kinh nghiệm dân gian vùng cao, thân rễ gừng gió giã nhỏ ngâm rượu để xoa bóp khi đau mỏi xương khớp, hoặc sắc nước uống khi đau bụng lạnh.",
    warn: "Phụ nữ có thai không tự ý sử dụng. Thử một ít trên da trước khi xoa rượu ngâm.",
  },
  La_Trau: {
    key: "La_Trau",
    name: "Lá Trầu không",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Trồng leo quanh nhà, hàng rào",
    chem: "Chứa Hydroxychavicol, Eugenol và Chavicol, các hợp chất phenol có tác dụng sát khuẩn, kháng nấm tại chỗ.",
    folk: "Theo kinh nghiệm dân gian, đun nước lá trầu không để rửa vết loét, mẩn ngứa ngoài da hoặc súc miệng khi hôi miệng, viêm lợi nhẹ.",
    warn: "Không nhai trầu thường xuyên lâu dài, vì làm tăng nguy cơ bệnh răng miệng. Không thay thế thuốc khi có nhiễm trùng nặng.",
  },
  La_Que: {
    key: "La_Que",
    name: "Lá Quế",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Hái quanh năm từ cây quế",
    chem: "Lá chứa tinh dầu Cinnamaldehyde cùng Eugenol, tạo mùi thơm ấm, có tính sát khuẩn nhẹ và kích thích tiêu hóa.",
    folk: "Theo kinh nghiệm dân gian, lá quế dùng làm gia vị khử mùi trong món hầm, hoặc cho vào nồi nước xông, nước tắm để giữ ấm cơ thể khi trời rét.",
    warn: "Không dùng tinh dầu nguyên chất trực tiếp lên da. Không dùng liều cao kéo dài vì chứa Coumarin ảnh hưởng gan.",
  },
  Tam_That: {
    key: "Tam_That",
    name: "Củ Tam thất",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Dược liệu quý vùng núi cao Hà Giang",
    chem: "Chứa nhiều Saponin nhóm Ginsenoside và Notoginsenoside, cùng acid amin Dencichine có liên quan đến tác dụng cầm máu.",
    folk: "Theo kinh nghiệm dân gian, củ sấy khô được tán bột hoặc thái lát hầm gà để bồi bổ sau khi ốm; bột tam thất cũng được rắc ngoài lên vết thương nhỏ.",
    warn: "Phụ nữ có thai, người đang chảy máu hoặc dùng thuốc chống đông cần hỏi thầy thuốc. Không dùng quá liều.",
  },
  Day_Dau_Xuong: {
    key: "Day_Dau_Xuong",
    name: "Dây Đau xương",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Dây leo, thường dùng làm lá tắm, ngâm rượu",
    chem: "Chứa các alkaloid như Berberine và Palmatine cùng Flavonoid, có tác dụng kháng viêm, giảm đau cơ xương khớp.",
    folk: "Theo kinh nghiệm dân gian, thân dây thái lát phơi khô để sắc nước uống, ngâm rượu hoặc nấu nước tắm khi đau mỏi xương khớp.",
    warn: "Phụ nữ có thai không dùng. Không dùng kéo dài khi chưa có chỉ dẫn của thầy thuốc.",
  },
  La_Cham: {
    key: "La_Cham",
    name: "Cây Chàm (Lá chàm)",
    ethnic:
      "Tên bản địa: đang cập nhật cùng người dân địa phương • Lá dùng nhuộm vải chàm truyền thống",
    chem: "Chứa các chất Indigo và Indirubin, là hoạt chất tạo màu chàm và được nghiên cứu về tác dụng kháng viêm.",
    folk: "Ngoài dùng nhuộm vải thổ cẩm, theo kinh nghiệm dân gian lá chàm tươi giã đắp ngoài da chỗ sưng tấy, mụn nhọt, rôm sảy.",
    warn: "Chỉ dùng ngoài da và thử trước trên vùng da nhỏ. Không tự uống khi chưa có hướng dẫn của thầy thuốc.",
  },
};

export const HERB_LIST: HerbProfile[] = Object.values(HERB_DATABASE);

export function getHerbFriendlyName(className: string): string {
  if (className === HERB_BACKGROUND_CLASS) return "Nền trống";
  return HERB_DATABASE[className]?.name ?? className;
}
