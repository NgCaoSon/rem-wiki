// Tab "Hằng số và quy tắc": 320 hằng số của game (bảng organize), nhãn Hàn do chính game đặt.
// Bản Việt là em dịch bằng bảng thuật ngữ bên dưới (thay từ, không phải dịch câu); phần chưa có trong bảng giữ nguyên chữ Hàn.
const RULE_TERMS = [
  ["초대형", "khổng lồ"], ["소형", "nhỏ"], ["중형", "vừa"], ["대형", "lớn"], ["중보스", "boss vừa"], ["보스모드", "chế độ Boss"], ["보스", "boss"],
  ["일반", "thường"], ["신성의 돌", "Đá Thánh"], ["신성", "thánh"], ["강화의 비약", "thuốc cường hóa"], ["강화석필요갯수", "số đá cường hóa cần"],
  ["강화석", "đá cường hóa"], ["강화성공확률", "xác suất cường hóa thành công"], ["강화비용", "chi phí cường hóa"], ["강화", "cường hóa"],
  ["빛의돌필요 갯수", "số Đá Ánh Sáng cần"], ["빛의돌", "Đá Ánh Sáng"], ["어둠의돌", "Đá Bóng Tối"], ["수치", "giá trị"],
  ["개량석 필요한 갯수", "số đá cải tạo cần"], ["개량석", "đá cải tạo"], ["개량", "cải tạo"], ["성공 확률", "xác suất thành công"], ["비용", "chi phí"],
  ["필요 갯수", "số lượng cần"], ["갯수", "số lượng"], ["반환되는", "được hoàn lại"], ["헌터", "hunter"], ["인원", "số người"], ["처치수", "số quái phải giết"],
  ["마리당", "mỗi con"], ["골드", "vàng"], ["경험치", "EXP"], ["드랍률", "tỉ lệ rơi"], ["증가량", "mức tăng"], ["증가", "tăng"], ["감소", "giảm"],
  ["특수몬스터", "quái đặc biệt"], ["몬스터", "quái"], ["환생", "chuyển sinh"], ["자동", "tự động"], ["난이도", "độ khó"], ["쉬움", "Dễ"], ["보통", "Thường"],
  ["어려움", "Khó"], ["고수", "Cao thủ"], ["달인", "Đại sư"], ["고행", "Thống khổ"], ["진행시간", "thời gian diễn ra"], ["대기시간", "thời gian chờ"],
  ["대기 시간", "thời gian chờ"], ["광폭시간", "thời gian cuồng bạo"], ["등장", "xuất hiện"], ["출현", "xuất hiện"], ["출연", "xuất hiện"], ["최대", "tối đa"],
  ["최소", "tối thiểu"], ["최저", "thấp nhất"], ["마왕성 앞뜰", "Sân trước Lâu đài Ma Vương"], ["마왕 환영체", "Ảo ảnh Ma Vương"], ["중간 보스", "boss giữa"],
  ["레이드", "raid"], ["조건", "điều kiện"], ["옵션제거", "gỡ option"], ["옵션", "option"], ["재료", "nguyên liệu"], ["확률", "xác suất"], ["장비", "trang bị"],
  ["상점", "shop"], ["포션", "thuốc"], ["진열", "bày bán"], ["체력", "máu"], ["공격력", "ATK"], ["방어", "DEF"], ["피곤", "mệt"], ["기분", "tâm trạng"],
  ["배고픔", "đói"], ["말풍선", "bong bóng thoại"], ["잠재력 돌파", "đột phá tiềm năng"], ["천사의 눈물", "Nước Mắt Thiên Thần"], ["희망의 돌", "Đá Hy Vọng"],
  ["변환의큐브", "Cube Biến Đổi"], ["합성의큐브", "Cube Hợp Thành"], ["라이딩 펫", "thú cưỡi"], ["제작에 필요한", "cần để chế"], ["소모량", "lượng tiêu hao"],
  ["필드 드랍", "rơi ngoài field"], ["지속", "duy trì"], ["추가", "thêm"], ["시간", "thời gian"], ["초", "giây"], ["사냥", "đi săn"], ["도망", "bỏ chạy"],
  ["치료소", "trạm y tế"], ["죽을", "tử vong"], ["제한", "giới hạn"], ["변경시", "khi đổi"], ["진입시", "khi vào"], ["필요한", "cần"], ["급", " bậc "], ["강", " cấp"]];
const ruleVi = (ko) => RULE_TERMS.reduce((t, [k, v]) => t.replaceAll(k, v), ko).replace(/\s+/g, " ").trim();
const RULE_GROUPS = [
  { id: "r1", t: "Quái đặc biệt, chuyển sinh, bounty, hunter", from: 0, to: 40 },
  { id: "r2", t: "Cường hóa và cải tạo (thường, boss vừa, boss)", from: 41, to: 118 },
  { id: "r3", t: "Cube, hunter và quái xuất hiện, chế độ Boss, tiềm năng", from: 119, to: 158 },
  { id: "r4", t: "Cường hóa bậc SS, SSS và cường hóa thánh", from: 159, to: 269 },
  { id: "r5", t: "Ảo ảnh Ma Vương, trang bị rơi, đá, bậc L", from: 270, to: 319 }];
if (W.rules) TABS.rules = { label: "Hằng số và quy tắc", rows: () => RULE_GROUPS, key: (g) => g.id, title: (g) => g.t, sub: (g) => `${g.to - g.from + 1} dòng`, text: (g) => g.t,
  detail: (g) => `<h2>${esc(g.t)}</h2><div class="muted">Bảng organize của game: nhãn Hàn do chính game đặt, giá trị là số nguyên đọc đúng ranh giới byte (320/320 dòng)</div>
    <table><tr><th>Mã</th><th style="text-align:left">Ý nghĩa (em dịch bằng bảng thuật ngữ)</th><th>Giá trị</th></tr>
    ${W.rules.filter((r) => r.idx >= g.from && r.idx <= g.to).map((r) => `<tr><td>${r.idx}</td><td style="text-align:left">${esc(ruleVi(r.ko))}<div class="muted">${esc(r.ko)}</div></td><td>${num(r.value)}</td></tr>`).join("")}</table>
    <div class="note">Đây là hằng số của file game trên máy, không phải từ server. Đơn vị theo nhãn (%, giây, số lượng). "Cường hóa 1 đến 5, 6 đến 10, 11 đến 15, 16 đến 20" là bốn khoảng cấp, mỗi khoảng một giá trị. Bản dịch là thay từ nên có chỗ chưa mượt, chữ Hàn gốc ở dưới từng dòng.</div>` };
$("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
