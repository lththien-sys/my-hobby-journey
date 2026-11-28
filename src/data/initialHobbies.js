
const TARGET_HOURS = 500;

const categoryColors = {
  creative: "#E9B7C4",
  sports: "#B7C9B0",
  learning: "#B8C5DF",
  entertainment: "#D6BCE5",
  exploration: "#E8C99E",
  handcraft: "#E6B8A8",
  personal: "#D8B7C7",
};


const createHobby = (id, name, categoryId) => ({
  id,
  name,
  categoryId,
  description: "",
  targetHours: TARGET_HOURS,
  completedHours: 0,
  startDate: null,
  status: "not-started",
  color: categoryColors[categoryId],
});


export const initialHobbies = [
  // =====================================
  // 4 SỞ THÍCH CŨ – GIỮ NGUYÊN DỮ LIỆU
  // =====================================
  {
    id: "hobby-1",
    name: "Thiên văn học",
    categoryId: "learning",
    description: "Tìm hiểu vũ trụ, các hành tinh, ngôi sao và chòm sao.",
    targetHours: 500,
    completedHours: 125,
    startDate: "2026-01-01",
    status: "not-started",
    color: "#B8C5DF",
  },
  {
    id: "hobby-2",
    name: "Học tiếng Trung",
    categoryId: "learning",
    description: "Học từ vựng, ngữ pháp và giao tiếp tiếng Trung.",
    targetHours: 500,
    completedHours: 85,
    startDate: "2026-02-01",
    status: "active",
    color: "#D6BCE5",
  },
  {
    id: "hobby-3",
    name: "Vẽ màu nước",
    categoryId: "creative",
    description: "Luyện tập vẽ tranh màu nước và phát triển khả năng sáng tạo.",
    targetHours: 500,
    completedHours: 40,
    startDate: "2026-03-01",
    status: "not-started",
    color: "#E9B7C4",
  },
  {
    id: "hobby-4",
    name: "Yoga",
    categoryId: "sports",
    description: "Rèn luyện sự dẻo dai và cân bằng cơ thể.",
    targetHours: 500,
    completedHours: 60,
    startDate: "2026-04-01",
    status: "not-started",
    color: "#B7C9B0",
  },

  // =====================================
  // SỞ THÍCH BỔ SUNG BAN ĐẦU
  // =====================================
  createHobby("english", "Học tiếng Anh", "learning"), 
  createHobby("piano-organ", "Chơi đàn piano/organ", "creative"),
  createHobby("running-gym", "Chạy bộ & Gym", "sports"),
  createHobby("production-process", "Quy trình sản xuất mọi thứ trên đời", "learning"),
  createHobby("vietnamese-culture", "Văn hóa & Lịch sử Việt Nam", "learning"),
  createHobby("japanese", "Học tiếng Nhật", "learning"),
  createHobby("russian", "Học tiếng Nga", "learning"),

  // =====================================
  // 1. NGHỆ THUẬT VÀ SÁNG TẠO
  // =====================================
  createHobby("pencil-drawing", "Vẽ tranh chì (Drawing)", "creative"),
  createHobby("digital-art", "Vẽ điện tử (Illustrator)", "creative"),
  createHobby("photography", "Nhiếp ảnh (Photography)", "creative"),
  createHobby("crafting", "Làm đồ thủ công (Crafting)", "creative"),
  createHobby("knitting", "Đan len (Knitting)", "creative"),
  createHobby("crochet", "Móc len (Crochet)", "creative"),
  createHobby("pottery", "Làm gốm (Pottery)", "creative"),
  createHobby("writing", "Viết lách (Truyện/Tiểu thuyết)", "creative"),
  createHobby("poetry", "Làm thơ (Poetry)", "creative"),
  createHobby("sewing", "May đồ", "creative"),
  createHobby("ukulele", "Chơi đàn ukulele", "creative"),
  createHobby("kalimba", "Chơi đàn kalimba", "creative"),
  createHobby("violin", "Chơi đàn Violin", "creative"),
  createHobby("flute", "Thổi sáo", "creative"),
  createHobby("drums", "Chơi trống", "creative"),
  createHobby("fashion-design", "Thiết kế thời trang (Designing)", "creative"),
  createHobby("music-composition", "Sáng tác nhạc", "creative"),
  createHobby("sculpting", "Điêu khắc (Sculpting)", "creative"),
  createHobby("handwriting", "Viết chữ đẹp", "creative"),
  createHobby("calligraphy", "Thư pháp (Calligraphy)", "creative"),
  createHobby("antiques", "Đồ cổ/Đồ hiệu (Antique)", "creative"),
  createHobby("cosplay", "Cosplay", "creative"),
  createHobby("photo-posing", "Tạo dáng chụp ảnh", "creative"),
  createHobby("podcast", "Làm podcast", "creative"),

  // =====================================
  // 2. THỂ THAO VÀ VẬN ĐỘNG
  // =====================================
  createHobby("hiking", "Leo núi (Mountaineering/Hiking)", "sports"),
  createHobby("pilates", "Pilates", "sports"),
  createHobby("swimming", "Bơi lội (Swimming)", "sports"),
  createHobby("dancing", "Khiêu vũ/Nhảy (Dancing)", "sports"),
  createHobby("archery-shooting", "Bắn cung/súng", "sports"),
  createHobby("martial-arts", "Võ thuật", "sports"),

  // =====================================
  // 3. HỌC TẬP VÀ TRÍ TUỆ
  // =====================================
  createHobby("sign-language", "Thủ ngữ", "learning"),
  createHobby("world-history", "Lịch sử thế giới", "learning"),
  createHobby("finance", "Tài chính", "learning"),
  createHobby("psychology", "Tâm lý", "learning"),
  createHobby("morse", "Morse", "learning"),
  createHobby("french", "Học tiếng Pháp", "learning"),
  createHobby("arabic", "Học tiếng Ả Rập", "learning"),
  createHobby("spanish", "Học tiếng Tây Ban Nha", "learning"),
  createHobby("portuguese", "Học tiếng Bồ Đào Nha", "learning"),
  createHobby("german", "Học tiếng Đức", "learning"),
  createHobby("hindi", "Học tiếng Hindi", "learning"),
  createHobby("bengali", "Học tiếng Bengali", "learning"),
  createHobby("urdu", "Học tiếng Urdu", "learning"),
  createHobby("buddhist-knowledge", "Kiến thức Phật giáo", "learning"),
  createHobby("go", "Chơi cờ vây", "learning"),
  createHobby("xiangqi", "Chơi cờ tướng", "learning"),
  createHobby("chess", "Chơi cờ vua", "learning"),
  createHobby("mental-math", "Luyện tính nhanh", "learning"),
  createHobby("puzzles", "Giải đố (Puzzles)", "learning"),
  createHobby("philosophy", "Triết học (Philosophy)", "learning"),
  createHobby("sudoku", "Luyện sudoku", "learning"),

  // =====================================
  // 4. GIẢI TRÍ VÀ THƯ GIÃN
  // =====================================
  createHobby("film-analysis", "Phân tích phim/Kịch", "entertainment"),
  createHobby("video-games", "Chơi game (Video Games)", "entertainment"),
  createHobby("music-analysis", "Phân tích nhạc (Music)", "entertainment"),
  createHobby("gardening", "Làm vườn (Gardening)", "entertainment"),
  createHobby("cooking", "Nấu ăn (Cooking)", "entertainment"),
  createHobby("baking", "Làm bánh (Baking)", "entertainment"),
  createHobby("mixology", "Pha chế (Mixology)", "entertainment"),
  createHobby("travelling", "Du lịch (Travelling)", "entertainment"),
  createHobby("voice-training", "Luyện voice", "entertainment"),
  createHobby("speech", "Speech", "entertainment"),
  createHobby("karaoke", "Karaoke", "entertainment"),



  // =====================================
  // 5. KHÁM PHÁ VÀ TRẢI NGHIỆM
  // =====================================
  createHobby("vietnam-travel", "Khám phá các tỉnh thành Việt Nam", "exploration"),
  createHobby("international-travel", "Du lịch nước ngoài", "exploration"),
  createHobby("historical-sites", "Khám phá di tích lịch sử", "exploration"),
  createHobby("museum-visits", "Tham quan bảo tàng và triển lãm", "exploration"),
  createHobby("architecture", "Khám phá kiến trúc", "exploration"),
  createHobby("camping", "Cắm trại (Camping)", "exploration"),
  createHobby("nature-observation", "Quan sát thiên nhiên", "exploration"),
  createHobby("birdwatching", "Quan sát chim (Birdwatching)", "exploration"),
  createHobby("diving", "Lặn biển (Diving)", "exploration"),
  createHobby("cave-exploration", "Khám phá hang động", "exploration"),
  createHobby("world-cultures", "Tìm hiểu văn hóa các quốc gia", "exploration"),
  createHobby("local-culture", "Trải nghiệm văn hóa địa phương", "exploration"),
  createHobby("regional-cuisine", "Khám phá ẩm thực vùng miền", "exploration"),
  createHobby("travel-collections", "Sưu tầm trải nghiệm du lịch", "exploration"),
  createHobby("travel-photography", "Chụp ảnh khám phá (Travel Photography)", "exploration"),

  // =====================================
  // 6. THỦ CÔNG VÀ KỸ NĂNG THỰC HÀNH
  // =====================================
  createHobby("woodworking", "Làm đồ gỗ (Woodworking)", "handcraft"),
  createHobby("embroidery", "Thêu tay (Embroidery)", "handcraft"),
  createHobby("jewelry-making", "Làm trang sức thủ công", "handcraft"),
  createHobby("candle-making", "Làm nến thơm", "handcraft"),
  createHobby("soap-making", "Làm xà phòng handmade", "handcraft"),
  createHobby("origami", "Gấp giấy nghệ thuật (Origami)", "handcraft"),
  createHobby("model-making", "Làm mô hình (Model Making)", "handcraft"),
  createHobby("diy-decoration", "Trang trí nhà cửa (DIY Decoration)", "handcraft"),
  createHobby("flower-arranging", "Cắm hoa nghệ thuật", "handcraft"),
  createHobby("restoration", "Phục chế đồ vật cũ", "handcraft"),
  createHobby("leather-craft", "Làm đồ da (Leather Craft)", "handcraft"),
  createHobby("home-repair", "Sửa chữa vật dụng gia đình", "handcraft"),
  createHobby("electronics-assembly", "Lắp ráp thiết bị điện tử", "handcraft"),
  createHobby("plant-care", "Trồng và chăm sóc cây cảnh", "handcraft"),
  createHobby("upcycling", "Làm đồ tái chế (Upcycling)", "handcraft"),

  // =====================================
  // 7. PHÁT TRIỂN BẢN THÂN VÀ ĐỜI SỐNG TINH THẦN
  // =====================================
  createHobby("meditation", "Thiền định (Meditation)", "personal"),
  createHobby("mindfulness", "Chánh niệm (Mindfulness)", "personal"),
  createHobby("reading", "Đọc sách (Reading)", "personal"),
  createHobby("journaling", "Viết nhật ký cá nhân (Journaling)", "personal"),
  createHobby("positive-thinking", "Luyện tập tư duy tích cực", "personal"),
  createHobby("time-management", "Quản lý thời gian", "personal"),
  createHobby("habit-building", "Xây dựng thói quen tốt", "personal"),
  createHobby("memory-training", "Rèn luyện trí nhớ", "personal"),
  createHobby("emotional-intelligence", "Phát triển trí tuệ cảm xúc (EQ)", "personal"),
  createHobby("confidence", "Rèn luyện sự tự tin", "personal"),
  createHobby("communication-skills", "Kỹ năng giao tiếp", "personal"),
  createHobby("leadership-skills", "Kỹ năng lãnh đạo", "personal"),
  createHobby("first-aid", "Kỹ năng sơ cứu và chăm sóc sức khỏe cơ bản", "personal"),
  createHobby("volunteering", "Hoạt động thiện nguyện", "personal"),
  createHobby("life-philosophy", "Tìm hiểu các trường phái triết lý sống", "personal"),
  createHobby("gratitude", "Thực hành lòng biết ơn", "personal"),
  createHobby("minimalism", "Tìm hiểu và thực hành lối sống tối giản", "personal"),
  createHobby("personal-development", "Xây dựng kế hoạch phát triển cá nhân", "personal"),
]; 
