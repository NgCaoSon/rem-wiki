// Tab "Cân bằng và cấu hình": hằng số cân bằng của game (bảng organize, 1.415) xếp lại thành bảng đọc được.
// Mỗi mục ghi nguồn. Phần cộng đồng nằm ở balance-community.js. Số lấy theo mã dòng của W.rules (xem tab "Hằng số và quy tắc").
const BR = (i) => ((W.rules || []).find((r) => r.idx === i) || {}).value;
const bTable = (heads, rows) => `<table><tr>${heads.map((h, i) => `<th${i ? "" : " style=\"text-align:left\""}>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? "" : " style=\"text-align:left\""}>${c ?? "—"}</td>`).join("")}</tr>`).join("")}</table>`;
const bKV = (rows) => `<table><tr><th>Mục</th><th style="text-align:left">Thông số (giây nếu ghi giây)</th></tr>${rows.map(([a, v]) => `<tr><td>${a}</td><td style="text-align:left">${v}</td></tr>`).join("")}</table>`;
const bSrc = (s) => `<p class="muted">Nguồn: ${s}</p>`;
const RANGES = ["Lv.1~5", "Lv.6~10", "Lv.11~15", "Lv.16~20"];
// bậc: [tên, mã dòng đầu của (phí, đá cần, xác suất, Đá Ánh Sáng cần, giá trị Đá Ánh Sáng)], phí null nếu bảng không có
const ENH = [["Thường", 41, 45, 49, 53, 57], ["Boss vừa", 61, 65, 69, 73, 77], ["Boss", 81, 85, 89, 93, 97], ["SS", null, 159, 163, 167, 171], ["SSS", null, 238, 242, 246, 250], ["L", null, 288, 292, 296, 300]];
const enhHtml = () => bTable(["Bậc trang bị", "Mốc cường hoá", "Xác suất thành công", "Đá cường hoá cần", "Đá Ánh Sáng cần", "Phí vàng"],
  ENH.flatMap(([n, c, s, p, l]) => RANGES.map((r, k) => [k ? "" : `<b>${n}</b>`, r, BR(p + k) + "%", BR(s + k), BR(l + k), c ? BR(c + k) : null])));
// bậc: [tên, phí cải tạo, số đá cải tạo, xác suất, Đá Bóng Tối cần, giá trị, đá hoàn lại]
const REF = [["Thường", 101, 102, 103, 104, 105, 106], ["Boss vừa", 107, 108, 109, 110, 111, 112], ["Boss", 113, 114, 115, 116, 117, 118], ["SS", null, 175, 176, 177, 178], ["SSS", null, 254, 255, 256, 257], ["L", null, 304, 305, 306, 307]];
const refHtml = () => bTable(["Bậc", "Phí vàng", "Đá cải tạo cần", "Xác suất thành công", "Đá Bóng Tối cần", "Giá trị Đá Bóng Tối", "Đá cường hoá hoàn lại"],
  REF.map(([n, c, s, p, d, v, b]) => [`<b>${n}</b>`, c ? BR(c) : null, BR(s), BR(p) + "%", BR(d), BR(v), b ? BR(b) : null]));
// cường hoá thánh: [bậc, mã đá cần mức 1, mã xác suất mức 1, mã số Đá Thánh, mã số thuốc]
const DIV = [["B", 188, 208, 228, 234], ["A", 193, 213, 229, 235], ["S", 198, 218, 230, 236], ["SS", 203, 223, 231, 237], ["SSS", 258, 263, 268, 269], ["L", 308, 313, 318, 319]];
const divHtml = () => bTable(["Bậc", "Mức thánh", "Đá cường hoá cần", "Xác suất thành công", "Đá Thánh (số lượng)", "Thuốc cường hoá (số lượng)"],
  DIV.flatMap(([n, s, p, h, v]) => [0, 1, 2, 3, 4].map((k) => [k ? "" : `<b>${n}</b>`, `+${k + 1}`, BR(s + k), BR(p + k) + "%", k ? "" : BR(h), k ? "" : BR(v)])));
const stoneHtml = () => bTable(["Bậc trang bị", ...RANGES], [["B (dùng đá cường hoá B)", 274], ["A (đá A)", 278], ["S (đá S)", 282]].map(([n, i]) => [n, ...RANGES.map((_, k) => BR(i + k))]));
const diffHtml = () => bTable(["Độ khó", "Số lần chuyển sinh của hunter"], [["Dễ", 10], ["Thường", 11], ["Khó", 12], ["Cao thủ", 13], ["Đại sư", 14]].map(([n, i]) => [n, BR(i)]))
  + bTable(["Chuyển sinh tự động", "Chỉ số bị giảm"], [1, 2, 3, 4, 5].map((k) => [`Lần ${k}`, BR(139 + k) + "%"]))
  + bTable(["Quy mô nhóm", "Số hunter", "Số quái phải giết", "Vàng mỗi con", "EXP mỗi con", "Tỉ lệ rơi mỗi con"], [["Nhỏ", 17, 21, 25, 29, 151], ["Vừa", 18, 22, 26, 30, 152], ["Lớn", 19, 23, 27, 31, 153], ["Rất lớn", 20, 24, 28, 32, 154]].map(([n, a, b, c, d, e]) => [n, BR(a), BR(b), BR(c), BR(d), BR(e)]))
  + `<p>Chuyển sinh tự động: mỗi lần giảm ${BR(9)}% chỉ số (mã 9). Độ khó Thống khổ cần ít nhất ${BR(150)} hunter để vào (mã 150). Đổi độ khó phải chờ ${BR(146)} giây (mã 146). Số hunter tối đa lúc đầu: ${BR(145)}.</p>`;
const pacingHtml = () => bTable(["Hunter ghé thị trấn", "Điều kiện / thời gian"], [[`Dưới ${BR(124)} hunter`, `${BR(125)} giây một lượt`], [`Dưới ${BR(126)} hunter`, `${BR(127)} giây`], [`Dưới ${BR(128)} hunter`, `${BR(129)} giây`], [`Từ ${BR(130)} hunter`, `${BR(131)} giây`]])
  + `<p>Độ hiếm hunter mới: thường ${BR(121)}%, cao cấp ${BR(122)}%, đặc biệt ${BR(123)}%.</p>`
  + bTable(["Mật độ quái", "Số quái tối đa", "Chu kỳ xuất hiện (giây)"], [["Ít", 132, 135], ["Vừa", 133, 136], ["Nhiều", 134, 137]].map(([n, a, b]) => [n, BR(a), BR(b)]))
  + bKV([["Boss giữa", `sau ${BR(138)} đến ${BR(139)} quái`], ["Chế độ Boss", `diễn ra ${BR(147)} giây, chờ ${BR(148)} giây, cuồng bạo ${BR(149)} giây`], ["Sân trước Lâu đài Ma Vương", `boss giữa sau ${BR(179)} đến ${BR(180)} quái, tối đa ${BR(181)} quái, kéo dài ${BR(182)} giây, boss raid chờ ${BR(183)} giây`], ["Ảo ảnh Ma Vương", `${BR(270)} giây, chờ ${BR(271)} giây`], ["Trang bị rơi ngoài field", `giữ ${BR(272) / 3600} giờ, gia hạn thêm ${BR(273) / 3600} giờ`]]);
const miscHtml = () => `<h3>Quái đặc biệt</h3><p>Xác suất xuất hiện: ${BR(3)} (nhãn game: 특수몬스터나올확률 Range(0, xxx)). Khi xuất hiện: HP tăng ${BR(4)}%, EXP tăng ${BR(5)}%, tỉ lệ rơi tăng ${BR(6)}%, rơi ${BR(7)} đến ${BR(8)} đá cường hoá.</p>
  <h3>Đột phá tiềm năng</h3><p>Cần ${BR(155)} Nước Mắt Thiên Thần và ${BR(157)} Đá Hy Vọng; xác suất thành công ${BR(156)}%; mỗi Đá Hy Vọng giá trị ${BR(158)}.</p>
  <h3>Gỡ option trang bị</h3><p>Nguyên liệu thường: xác suất ${BR(184)}%, cần ${BR(185)} cái; nguyên liệu tiền thật: xác suất ${BR(186)}%; tối đa ${BR(187)} lần gỡ.</p>
  <h3>Cường hoá thánh, bổ sung</h3><p>Đá Thánh cho thêm ${BR(232)}% xác suất cường hoá, thuốc cường hoá cho thêm ${BR(233)}% (mã 232 và 233).</p>
  <h3>Thú cưỡi</h3><p>Một đá cường hoá trang bị thú cưỡi hạng A cần ${BR(286)} đá hạng B; hạng S cần ${BR(287)} đá hạng A.</p>
  <h3>Mỗi lần cường hoá (mã 0 đến 2)</h3><p>Mỗi 1 cấp cường hoá: tổng sát thương tăng ${BR(0)}%, sát thương nhận giảm ${BR(1)}%, HP tăng ${BR(2)}% (nhãn game: "1강화시", tức mỗi 1 cấp cường hoá).</p>`;
const BAL_SECTIONS = [
  { id: "b1", t: "Cường hoá thường Lv.1~20 theo bậc trang bị", html: enhHtml, src: "APK 1.415, bảng organize (mã 41 đến 100, 159 đến 174, 238 đến 253, 288 đến 303)", note: "Lv.1~5 luôn thành công (100%). Từ Lv.6 xác suất Lv.6~10 theo bậc: Thường 90%, Boss vừa 80%, Boss 70%, SS và SSS 55%, L 50%; các mốc sau thấp hơn (xem bảng). Cột Đá Ánh Sáng ghi số viên cần; bảng còn ghi một giá trị 5 cho mọi bậc (nhãn 빛의돌 수치). Bậc SS, SSS, L không có dòng phí vàng trong bảng." },
  { id: "b2", t: "Cải tạo và Đá Bóng Tối", html: refHtml, src: "APK 1.415, bảng organize (mã 101 đến 118, 175 đến 178, 254 đến 257, 304 đến 307)", note: "Xác suất cải tạo: Thường 25%, Boss vừa 20%, Boss 15%, SS 10%, SSS và L 5%. Đá Bóng Tối ghi giá trị 5 ở mọi bậc (nhãn 어둠의돌 수치)." },
  { id: "b3", t: "Cường hoá thánh (+1~+5)", html: () => divHtml() + `<h3>Số đá cường hoá tiêu hao theo mốc, bậc B, A, S</h3>${stoneHtml()}`, src: "APK 1.415, bảng organize (mã 188 đến 237, 258 đến 269, 274 đến 285, 308 đến 319)", note: "Càng lên mức thánh cao xác suất càng thấp; SSS và L chỉ còn 15% ở +5. Mỗi mức cần số đá cường hoá cố định, không tăng theo mức." },
  { id: "b4", t: "Độ khó, chuyển sinh, quy mô nhóm", html: diffHtml, src: "APK 1.415, bảng organize (mã 9 đến 32, 140 đến 154)", note: "Vàng, EXP và tỉ lệ rơi mỗi con là mức tăng (nhãn game: 증가량)." },
  { id: "b5", t: "Nhịp quái, hunter và chế độ Boss", html: pacingHtml, src: "APK 1.415, bảng organize (mã 121 đến 139, 145 đến 149, 179 đến 183, 270 đến 273)", note: "Thời gian tính bằng giây theo nhãn game." },
  { id: "b6", t: "Quái đặc biệt, đột phá, gỡ option, thú cưỡi", html: miscHtml, src: "APK 1.415, bảng organize (mã 0 đến 8, 155 đến 158, 184 đến 187, 232 đến 233, 286 đến 287)", note: "" },
];
if (W.rules) TABS.balance = { label: "Cân bằng và cấu hình", rows: () => [...BAL_SECTIONS, ...(window.BAL_COMMUNITY || [])], key: (s) => s.id, title: (s) => s.t, sub: (s) => (s.community ? "cộng đồng" : "APK"), text: (s) => s.t + " " + (s.note || ""),
  detail: (s) => `<h2>${esc(s.t)}</h2>${s.html()}${bSrc(esc(s.src))}${s.note ? `<div class="note">${Array.isArray(s.note) ? `<ul>${s.note.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : esc(s.note)}</div>` : ""}` };
