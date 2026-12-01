// Danh mục dòng trang bị và bộ đọc dòng chữ → khoá chỉ số. Các dòng lấy từ chữ game hiển thị trong dữ liệu quan sát (gear-planner/data.js).
window.GB = (() => {
  const FG = "Chỉ có ở dòng Tôi Rèn";
  const GROUPS = ["Tấn công", "Hệ sát thương", "Phòng thủ", "Tiện ích", FG];
  // [khoá, nhãn, nhóm, regex nhận diện trong chữ dòng]; thứ tự quan trọng (dòng cụ thể trước).
  const STATS = [
    ["p_evade", "Khi tấn công thi triển Tránh Né cấp 1 (không cộng dồn)", FG, /Tránh Né cấp 1/i],
    ["p_stun", "Khi tấn công gây choáng 2 giây (không cộng dồn)", FG, /choáng/i],
    ["p_shield", "Khi tấn công thi triển Lá Chắn cấp 1 (không cộng dồn)", FG, /Lá Chắn cấp 1/i],
    ["p_rua", "Khi tấn công thi triển Nguyên Rùa cấp 1 (không cộng dồn)", FG, /Nguyên Rùa/i],
    ["skilldmg", "Tăng sát thương kỹ năng thợ săn (không cộng dồn)", FG, /sát thương kỹ năng/i],
    ["basicdmg", "Tăng sát thương đòn đánh thường (không cộng dồn)", FG, /đòn đánh thường/i],
    ["cdr", "Giảm thời gian hồi chiêu kỹ năng (không cộng dồn)", FG, /hồi chiêu|thời gian chờ kỹ năng/i],
    ["allstat", "Tăng ATK, DEF và HP (không cộng dồn)", FG, /ATK, DEF và HP/i],
    ["v_tantam", "Đức Hạnh Tận Tâm: +1 giây bất khả xâm phạm (không số)", FG, /Tận Tâm/i],
    ["v_chinhnghia", "Đức Hạnh Chính Nghĩa: gấp đôi hiệu ứng sát thương lên quái (không số)", FG, /Chính Nghĩa/i],
    ["v_danhdu", "Đức Hạnh Danh Dự: gấp đôi giảm sát thương PvP (không số)", FG, /Danh Dự/i],
    ["hcm", "Nhận vật liệu cao cấp", "Tiện ích", /(vật|nguyên) liệu cao cấp|high-class/i],
    ["recov", "Hồi No Đủ / Tâm Trạng khi tấn công", "Tiện ích", /khi tấn công.*hồi/i],
    ["extra", "Sát thương thêm khi tấn công", "Tấn công", /sát thương thêm/i],
    ["atk", "Tổng ATK", "Tấn công", /Tổng ATK/i],
    ["aspd", "Tốc độ tấn công", "Tấn công", /tốc độ tấn công/i],
    ["crit", "Xác suất chí mạng", "Tấn công", /xác suất chí mạng/i],
    ["thcm", "Thiệt hại chí mạng", "Tấn công", /thiệt hại chí mạng/i],
    ["lifesteal", "Hút máu", "Tấn công", /hút máu/i],
    ["quy", "Sát thương lên Quỷ", "Hệ sát thương", /lên Quỷ/i],
    ["boss", "Sát thương lên Boss", "Hệ sát thương", /lên Boss/i],
    ["qn", "Sát thương lên Quái Nhân", "Hệ sát thương", /Quái Nhân/i],
    ["xs", "Sát thương lên Xác Sống", "Hệ sát thương", /Xác Sống/i],
    ["thu", "Sát thương lên Thú", "Hệ sát thương", /lên Thú/i],
    ["hp", "HP", "Phòng thủ", /% HP|HP$/],
    ["def", "Tổng DEF", "Phòng thủ", /Tổng DEF/i],
    ["dodge", "Tránh né", "Phòng thủ", /tránh né/i],
    ["dmgred", "Giảm sát thương phải chịu", "Phòng thủ", /sát thương phải chịu/i],
    ["move", "Tốc độ di chuyển", "Tiện ích", /tốc độ di chuyển/i],
    ["stam", "Giảm tiêu hao Thể Lực", "Tiện ích", /Thể Lực/i],
    ["mood", "Giảm tiêu hao Tâm Trạng", "Tiện ích", /Tâm Trạng/i],
    ["sat", "Giảm tiêu hao No Đủ", "Tiện ích", /no đủ/i],
    ["exp", "EXP", "Tiện ích", /EXP/],
    ["gold", "Nhận gấp đôi vàng", "Tiện ích", /gấp đôi vàng/i],
    ["mat", "Nhận thêm nguyên liệu", "Tiện ích", /nguyên liệu/i],
  ];
  const LABEL = Object.fromEntries(STATS.map((s) => [s[0], s[1]]));
  LABEL.other = "Khác (chưa phân loại)";
  const GROUP_OF = Object.fromEntries(STATS.map((s) => [s[0], s[2]]));
  GROUP_OF.other = "Tiện ích";
  const SLOTS = [["helm", "Mũ"], ["neck", "Dây chuyền"], ["armor", "Giáp"], ["glove", "Găng"], ["ring", "Nhẫn"], ["belt", "Thắt lưng"], ["boot", "Giày"]];

  // "25 [17~29]% Tổng DEF" → {key:"def", val:25, max:29}; dòng đá "dòng đá: 20% Tổng DEF" → {stone:true, val:20}
  function parse(text) {
    const stone = /^dòng đá:/i.test(text);
    const clean = text.replace(/^dòng đá:\s*/i, "");
    const r = clean.match(/([0-9]+(?:[.][0-9]+)?)\s*[[]([0-9]+(?:[.][0-9]+)?)~([0-9]+(?:[.][0-9]+)?)[\]]/);
    const n = clean.match(/[0-9]+(?:[.][0-9]+)?/);
    const hit = STATS.find((s) => s[3].test(clean));
    return { key: hit ? hit[0] : "other", val: r ? +r[1] : n ? +n[0] : null, rmin: r ? +r[2] : null, max: r ? +r[3] : null, stone, text: clean };
  }
  // Khoảng giá trị dòng thường theo loại đồ và nhóm chỉ số. Nguồn: trang cộng đồng TheGoddess EHT Helper (builder);
  // đối chiếu khớp mọi khoảng [min~max] đọc trong game của tài khoản Sir (Unique Chaos và Abyss). Chưa kiểm bằng APK.
  const TYPES = {
    ancient: ["Ancient", [[3, 10], [5, 15], [8, 20], [15, 30]]],
    primal: ["Primal", [[5, 12], [7, 17], [11, 23], [20, 35]]],
    original: ["Original (khởi thủy)", [[5, 12], [7, 17], [11, 23], [20, 35]]],
    chaos: ["Chaos", [[7, 14], [9, 19], [14, 26], [25, 40]]],
    "chaos unique": ["Chaos Unique", [[7, 14], [9, 19], [14, 26], [25, 40]]],
    abyss: ["Abyss", [[9, 16], [11, 21], [17, 29], [30, 45]]],
    "abyss unique": ["Abyss Unique", [[9, 16], [11, 21], [17, 29], [30, 45]]],
  };
  // Nhóm 0: tốc đánh, crit, né, EXP. Nhóm 1: giảm sát thương, tiêu hao, hút máu, di chuyển, vàng, nguyên liệu, hồi. Nhóm 2: ATK, DEF, HP, sát thương thêm. Nhóm 3: thiệt hại chí mạng và sát thương theo hệ.
  const CLASS = { aspd: 0, crit: 0, dodge: 0, exp: 0, dmgred: 1, stam: 1, mood: 1, sat: 1, lifesteal: 1, move: 1, gold: 1, mat: 1, recov: 1, atk: 2, def: 2, hp: 2, extra: 2, thcm: 3, boss: 3, quy: 3, qn: 3, xs: 3, thu: 3 };
  CLASS.hcm = 2;
  // Dòng tím (cải tạo) của Chaos/Abyss thường: mỗi ô có 3 lựa chọn dựng sẵn. Nguồn: trang TheGoddess; giá trị mặc định của họ = trần khoảng.
  const SPECIAL = { armor: ["atk", "dmgred", "hcm"], glove: ["atk", "dmgred", "hcm"], boot: ["atk", "dmgred", "hcm"], ring: ["dodge", "thcm", "hcm"], neck: ["dodge", "thcm", "hcm"], helm: ["hp", "boss", "hcm"], belt: ["hp", "boss", "hcm"] };
  const hasSpecial = (type) => type === "chaos" || type === "abyss";
  // Dòng chỉ ra được ở dòng xanh lá (Tôi Luyện Hỏa Ngục): [khoảng cấp SSS = Chaos, khoảng cấp L = Abyss]. Nguồn: bảng "Tùy chọn Tôi Luyện Hỏa Ngục" Sir gửi 1/12/2026 (không rõ tác giả).
  const FORGE_ONLY = { p_evade: [[9, 19], [11, 21]], p_stun: [[9, 19], [11, 21]], p_shield: [[9, 19], [11, 21]], p_rua: [[9, 19], [11, 21]], skilldmg: [[10, 30], [10, 25]], basicdmg: [[10, 30], [1, 3]], cdr: [[10, 25], [3, 10]], allstat: [[10, 30], [10, 35]], v_tantam: [[0, 0], [0, 0]], v_chinhnghia: [[0, 0], [0, 0]], v_danhdu: [[0, 0], [0, 0]] };
  const rangeFor = (type, key) => {
    if (FORGE_ONLY[key]) return /^chaos/.test(type) ? FORGE_ONLY[key][0] : /^abyss/.test(type) ? FORGE_ONLY[key][1] : null;
    return TYPES[type] && CLASS[key] != null ? TYPES[type][1][CLASS[key]] : null;
  };
  return { GROUPS, STATS, LABEL, GROUP_OF, SLOTS, parse, TYPES, rangeFor, SPECIAL, hasSpecial, FG };
})();
