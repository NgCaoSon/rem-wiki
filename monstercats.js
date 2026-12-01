// Phân loại quái theo nội dung chơi. Phần lớn suy từ tên, họ quái và bảng phần thưởng, KHÔNG phải cột trong file game
// (bảng quái không có cột "thuộc nội dung nào"). Mức chắc chắn ghi trong MONCAT_NOTE.
const MONCAT_RANGES = [
  [126, 127, "11 World Boss"], [159, 160, "11 World Boss"], [153, 153, "10 Ảo ảnh Ma vương"], [164, 164, "05 Field Boss và đệ"],
  [0, 44, "01 Quái thường theo độ khó (Dễ đến Ác Mộng)"],
  [55, 64, "02 Hầm ngục (Slime, Goblin)"],
  [132, 152, "03 Quái Chaos"],
  [161, 182, "04 Quái Abyss"],
  [45, 54, "05 Field Boss và đệ"], [80, 85, "05 Field Boss và đệ"], [98, 101, "05 Field Boss và đệ"], [108, 111, "05 Field Boss và đệ"],
  [113, 117, "05 Field Boss và đệ"], [122, 125, "05 Field Boss và đệ"], [131, 131, "05 Field Boss và đệ"], [164, 164, "05 Field Boss và đệ"],
  [65, 69, "06 Sân trước Thành Ma Vương"], [75, 79, "06 Sân trước Thành Ma Vương"],
  [86, 94, "07 Thành Ma Vương: nhân viên và biến thể trang phục"], [186, 194, "07 Thành Ma Vương: nhân viên và biến thể trang phục"],
  [95, 96, "08 Răng hàm và đệ"],
  [128, 130, "09 Răng khôn và chó"],
  [153, 153, "10 Ảo ảnh Ma vương"],
  [126, 127, "11 World Boss"], [159, 160, "11 World Boss"],
];
const monCat = (m) => {
  const i = ((m.variants || [])[0] || {}).idx;
  const r = MONCAT_RANGES.find(([a, b]) => i >= a && i <= b);
  return r ? r[2] : "12 Chưa phân loại";
};
const MONCAT_NOTE = `<div class="note">Nhóm theo nội dung do wiki tự xếp theo tên và họ quái, không phải dữ liệu game (bảng quái không có cột nội dung). Chắc chắn: quái độ khó thường (9 họ, mỗi họ 5 cấp), Chaos, Abyss, World Boss, Răng hàm (The Molar và tay sai), Răng khôn (The Wisdom Tooth và tay sai thuộc tộc Thú), Ảo ảnh Ma vương (Prince of Darkness' Ghost). Field Boss: Titan, Beholder, Baphomet, Balrog, Hắc Long cùng tay sai là các boss của nút Field boss; các bản "khởi thủy" và rồng nguyên thủy, các thiên thần sa ngã (Gabriel, Uriel, Raphael, Seraphim) xếp vào đây vì mỗi thiên thần có loại Xu riêng cùng tên và Seraphim Sa ngã là boss thấy trong game ở Abyss Boost Lv.30. Sân trước Thành Ma Vương: lính của Ma Vương (Auger lửa, Lính Khiên, Lính Tinh nhuệ, Chó săn địa ngục, Ác Mộng) và nhân viên thành (quản gia, hầu gái, đầu bếp, thợ làm bánh, vệ binh) em xếp theo tên, chưa có bằng chứng từ bảng game; các biến thể trang phục (Viking Titan, Balrog Hầu Gái, Rồng Quản Gia...) cũng chỉ xếp theo chủ đề. Golden Goblin và Hell Guard để ở "Chưa phân loại" vì chưa có căn cứ.</div>`;
