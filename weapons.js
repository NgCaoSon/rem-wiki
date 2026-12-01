// Tab "Hiệu ứng vũ khí": gom dòng hiệu ứng đặc biệt (option plus) của vũ khí World Boss, PvP, Unique từ bảng trang bị.
// Câu hiệu ứng là chuỗi do chính game viết (bảng gearProperty, bản Việt); "value" thay bằng khoảng giá trị của từng bậc phát triển.
const WEAPON_GROUPS = [
  ["World Boss", "World Boss", "Vũ khí làm từ Tinh chất boss thế giới (Hydra độc, Lich Lord bóng tối, Yeti Băng, Rồng Lửa). Mỗi món có đúng một hiệu ứng kích hoạt khi đánh quái."],
  ["PvP", "PvP", "Vũ khí PvP: nhóm xếp theo tên vì bảng không có cột loại; có thể lẫn vài món."],
  ["Unique và huyền thoại", "Unique", "Vũ khí Unique và huyền thoại, gồm các phiên bản thường, Tối Thượng và Chân Chính."],
];
const wRange = (v) => (v && v.length > 1 ? `${v[0]}–${v[1]}` : v && v.length ? `${v[0]}` : "?");
function weaponEffectRows(group) {
  const GP = W.gearProps || {};
  return (W.gearItems || []).filter((g) => g.group === group).map((g) => {
    const rows = g.rows || [];
    const lines = rows.map((r) => (r.plus && GP[r.plus[0]] ? { lv: r.level, text: GP[r.plus[0]].replace("value", wRange(r.plus[1])), type: r.plus[0] } : null)).filter(Boolean);
    const first = lines[0];
    const same = lines.every((l) => first && l.text === first.text);
    return { g, job: g.table === "gearWeapon" ? JOB[(rows[0] || {}).job] || "" : g.slot, first, same, lines };
  });
}
// Mô tả hiệu ứng: nối mã option -> kỹ năng (gearSkill hoặc skill hunter) qua tên Hàn, xem tools/wiki/parse-gear-skills.py.
const STAT_NOTES = {
  64: "Mỗi đòn đánh trúng quái có xác suất này gây sát thương gấp 3 lần.",
  51: "Sát thương gây cho kẻ địch còn dưới 50% HP tăng thêm theo %. Câu tiếng Việt của game không ghi \"tăng\"; bản Hàn ghi \"피해 value%\" và hậu tố trong bảng là 増加 (tăng).",
  55: "Thời gian hồi chiêu của kỹ năng giảm theo %. Hậu tố trong bảng option là 減少 (giảm); câu tiếng Việt của game bỏ mất chữ \"giảm\".",
  57: "Khi kỹ năng Lá Chắn (Barrier) đang chạy, sát thương phải nhận giảm theo %. Hậu tố trong bảng option là 減少 (giảm).",
  110: "Đòn đánh bỏ qua phần Né tránh của kẻ địch (đánh không trượt) và vẫn gây sát thương.",
};
const NOSTACK_NOTE = "\"Không cộng dồn\": nhiều món có cùng dòng này thì chỉ tính một.";
const skillVars = (t) => String(t || "").split(/\b/).map((w) => (/^(keepTIme|keepValue|valueCount|valueTime)$/.test(w) ? "‹" + w + "›" : w)).join("");
function effectDesc(type) {
  const WS = window.WEAPONSKILLS || { skills: [], link: {} };
  const sk = WS.skills.find((x) => x.id === WS.link[type]);
  if (sk && sk.vi && sk.vi.length) {
    const [name, d1, d2] = sk.vi;
    const hunter = sk.src === "skill";
    const hsk = hunter ? (window.HUNTERSKILLS || []).find((x) => x.ko === sk.ko) : null;
    const d2h = hsk ? `<div>Thi triển ở cấp 1: ${esc(hsk.levels[0])} Hồi chiêu ${esc(String(hsk.cd).replace(".", ","))} giây.</div>` : d2 ? "<div>" + esc(skillVars(d2)).split("\n").join("<br>") + "</div>" : "";
    const ic = (window.WSKILL_IMG || {})[type];
    return `<div class="g-desc">${ic ? `<img class="g-sk" src="${ic}" alt="" width="32" height="32">` : ""}<b>${esc(name)}</b>${sk.en && sk.en !== sk.ko && sk.en.toLowerCase() !== String(name).toLowerCase() ? ` <span class="muted">(${esc(sk.en)})</span>` : ""}${d1 ? `: ${esc(d1)}` : ""}${d2h}${hsk ? `<div class="muted">Kỹ năng thợ săn: các cấp khác và khoảng giá trị ở tab Kỹ năng & đặc tính.</div>` : hunter ? `<div class="muted">Kỹ năng thợ săn cấp 1; chưa có bảng cấp cho kỹ năng này.</div>` : ""}</div>`;
  }
  return STAT_NOTES[type] ? `<div class="g-desc">${esc(STAT_NOTES[type])}</div>` : "";
}
// Thẻ kiểu màn game: dòng đặc biệt (cam) + mô tả hiệu ứng ngay dưới; khoảng giá trị lấy ở bậc cao nhất, các bậc thấp ghi bên cạnh.
// Mẫu đã đọc trực tiếp trong game (đủ dòng): [loại dòng, mã option để lấy mô tả hoặc 0, nội dung với số đo, khoảng]. "f" là dòng cố định, "r" là dòng ngẫu nhiên.
const WEAPON_MEASURED = {
  "Blaze Hammer": { note: "Siêu Việt Búa Lửa (Paladin) cấp vật phẩm 300, Tối Thượng, ATK +2.177.505, tốc độ tấn công 2,50 (món thứ hai, ATK +2.035.052: bỏ qua DEF 51, Cơn thịnh nộ của Rồng 23, Tổng ATK 25, sát thương lên quái 40, chí mạng 37, và dòng 19 [9~19]% khả năng nhận thêm nguyên liệu thay cho tốc độ tấn công; chứng tỏ dòng xanh ngẫu nhiên khác nhau giữa hai cây cùng loại)", lines: [
    ["g", 0, "Cường hoá thần: Đức hạnh - Chính nghĩa; +90% tổng sát thương"],
    ["f", 0, "(Không cộng dồn) Bỏ qua <b>54</b> <i>[35~55]</i>% DEF quái vật và gây sát thương"],
    ["f", 90, "(Không cộng dồn) Khi tấn công quái vật, có <b>25</b> <i>[15~25]</i>% khả năng thi triển Cơn thịnh nộ của Rồng"],
    ["r", 0, "<b>24</b> <i>[14~26]</i>% Tổng ATK tăng"],
    ["r", 0, "(Không cộng dồn) <b>39</b> <i>[25~40]</i>% sát thương gây cho quái vật tăng"],
    ["r", 0, "<b>29</b> <i>[25~40]</i>% Thiệt hại do đòn chí mạng tăng"],
    ["r", 0, "<b>7</b> <i>[7~14]</i>% Tốc độ tấn công tăng"],
    ["r", 0, "Rune: 21% Tổng ATK tăng; kỹ năng Rune: Dark Weapon Lv.5 tăng"]] },
  "Glacial Sword": { note: "Siêu Việt Kiếm Băng Giá (Berserker) cấp vật phẩm 300, Tối Thượng, ATK +1.916.205, tốc độ tấn công 2,20", lines: [
    ["g", 0, "Cường hoá thần: Đức hạnh - Chính nghĩa; +90% tổng sát thương"],
    ["f", 0, "(Không cộng dồn) Bỏ qua <b>48</b> <i>[35~55]</i>% DEF quái vật và gây sát thương"],
    ["f", 89, "(Không cộng dồn) Khi tấn công quái vật, có <b>25</b> <i>[15~25]</i>% khả năng thi triển Cuồng nộ"],
    ["r", 0, "<b>24</b> <i>[14~26]</i>% Tổng ATK tăng"],
    ["r", 0, "(Không cộng dồn) <b>39</b> <i>[25~40]</i>% sát thương gây cho quái vật tăng"],
    ["r", 0, "<b>36</b> <i>[25~40]</i>% Thiệt hại do đòn chí mạng tăng"],
    ["r", 0, "<b>24</b> <i>[14~26]</i>% Tổng DEF tăng"],
    ["r", 0, "Rune: 24% Tổng ATK tăng; kỹ năng Rune: Cyclone Lv.5 tăng"]] },
  "Truthful Darkness Staff": { note: "Siêu Việt Staff bóng tối trung thực (Pháp Sư) cấp vật phẩm 300, Cao Cấp, ATK +1.716.227, tốc độ tấn công 2,30; hai dòng tím đầu là cường hoá thần, chung cho mọi vũ khí", lines: [
    ["g", 0, "Cường hoá thần: Phát Hiệu Ứng Đức hạnh - Chính nghĩa"],
    ["g", 0, "Cường hoá thần: tăng tổng sát thương thêm 90%"],
    ["f", 0, "(Không cộng dồn) Bỏ qua <b>52</b> <i>[35~55]</i>% DEF quái vật và gây sát thương"],
    ["f", 71, "(Không cộng dồn) Khi tấn công quái vật, gây Soul Eater với xác suất <b>22</b> <i>[15~25]</i>%"],
    ["r", 0, "<b>21</b> <i>[14~26]</i>% Tổng ATK tăng"],
    ["r", 0, "(Không cộng dồn) <b>39</b> <i>[25~40]</i>% sát thương gây cho quái vật tăng"],
    ["r", 0, "<b>37</b> <i>[25~40]</i>% Thiệt hại do đòn chí mạng tăng"],
    ["r", 0, "<b>39</b> <i>[25~40]</i>% Sát thương lên Boss tăng"],
    ["r", 0, "Rune: 25% Sát thương lên Boss tăng; kỹ năng Rune: Lôi Tiễn Lv.3 tăng"]] },
  "Truthful Venom Blade": { note: "Siêu Việt Đao độc trung thực (Berserker) cấp vật phẩm 300, Tối Thượng, ATK +1.790.846, tốc độ tấn công 2,20; hai dòng tím và vàng đầu là cường hoá thần, chung cho mọi vũ khí", lines: [
    ["g", 0, "Cường hoá thần: Phát Hiệu Ứng Đức hạnh - Chính nghĩa"],
    ["g", 0, "Cường hoá thần: tăng tổng sát thương thêm 90%"],
    ["f", 0, "(Không cộng dồn) Bỏ qua <b>47</b> <i>[35~55]</i>% DEF quái vật và gây sát thương"],
    ["f", 64, "(Không cộng dồn) Khi tấn công quái vật, với xác suất <b>28</b> <i>[15~30]</i>% gây sát thương gấp 3"],
    ["r", 0, "<b>22</b> <i>[14~26]</i>% Tổng ATK tăng"],
    ["r", 0, "(Không cộng dồn) <b>37</b> <i>[25~40]</i>% sát thương gây cho quái vật tăng"],
    ["r", 0, "<b>38</b> <i>[25~40]</i>% Thiệt hại do đòn chí mạng tăng"],
    ["r", 0, "Rune: 21% Tổng ATK tăng; kỹ năng Rune: Cyclone Lv.4 tăng"]] },
  "Venom Bow": { note: "Cung độc cấp 210, Cao Cấp", lines: [
    ["f", 0, "Bỏ qua <b>33</b> <i>[30~50]</i>% DEF quái vật và gây sát thương"],
    ["f", 66, "Khi tấn công quái vật, gây Mưa độc với xác suất <b>26</b> <i>[25~35]</i>%"],
    ["r", 0, "<b>22</b> <i>[11~23]</i>% Tổng ATK tăng"],
    ["r", 0, "(Không cộng dồn) <b>20</b> <i>[20~35]</i>% sát thương gây cho quái vật tăng"]] },
  "Ultimate Immortal": { note: "Siêu Việt Immortal Tối Thượng cấp 190, Thường", lines: [
    ["f", 0, "Bỏ qua <b>32</b> <i>[15~33]</i>% phòng thủ địch và gây sát thương"],
    ["f", 19, "<b>14</b> <i>[13~23]</i>% khả năng thi triển Cuồng Nộ cấp 1 khi tấn công"],
    ["r", 0, "<b>15</b> <i>[10~20]</i>% Tổng ATK tăng"]] },
  "Ultimate Mjolnir": { note: "Siêu Việt Mjolnir (có chữ V) cấp 230, Tối Thượng", lines: [
    ["g", 0, "Cường hoá thần: Đức hạnh - Chính nghĩa; tăng tổng sát thương thêm 90%"],
    ["f", 0, "Bỏ qua <b>20</b> <i>[12~30]</i>% phòng thủ địch"],
    ["f", 23, "<b>21</b> <i>[13~23]</i>% khả năng thi triển Lôi Tiễn cấp 1"],
    ["r", 0, "<b>16</b> <i>[8~18]</i>% Tổng ATK tăng"],
    ["r", 0, "Khi tấn công có 8% khả năng hồi 3% No Đủ"]] },
};
function weaponCardHtml(g, size = 56) {
  const ms = WEAPON_MEASURED[g.en];
  if (ms) {
    const job = g.table === "gearWeapon" ? JOB[((g.rows || [])[0] || {}).job] || "" : g.slot;
    const li = ms.lines.map(([k, t, h]) => `<li class="${k === "f" ? "fixed" : k === "g" ? "god muted" : "rand"}">${h}${t ? effectDesc(t) : ""}</li>`).join("");
    return `<div class="gcard"><div class="g-title">${esc(g.name)}</div>
      <div class="g-head"><div class="g-ico">${gearImg(g, size)}</div><div class="g-meta"><div class="job">${esc(job)}</div><div class="muted">${esc(g.en || "")}</div><div class="muted">${esc(g.group)}</div></div></div>
      <ul class="g-lines">${li}</ul><div class="muted" style="margin-top:4px">Mẫu đọc trong game: ${esc(ms.note)}. Cam là dòng trang bị cố định của vũ khí, xanh là dòng trang bị ngẫu nhiên (khác nhau giữa các món cùng loại), tím nhạt là cường hoá thần (chung cho mọi vũ khí, không phải đặc trưng của món); số đậm là số đo, trong ngoặc vuông là khoảng game ghi.</div><div class="g-lore">${esc(g.desc)}</div></div>`;
  }
  const GP = W.gearProps || {};
  const rows = (g.rows || []).filter((r) => r.plus && r.plus[0] && r.plus[0] !== 999 && GP[r.plus[0]]);
  const job = g.table === "gearWeapon" ? JOB[((g.rows || [])[0] || {}).job] || "" : g.slot;
  const last = rows[rows.length - 1];
  let line = `<li class="fixed muted">Bảng game không ghi option đặc biệt cho món này.</li>`;
  if (last) {
    const t = last.plus[0], text = GP[t].replace("value", `<b>${wRange(last.plus[1])}</b>`).replace(/^Không cộng dồn\)/, "(Không cộng dồn)");
    const byLv = rows.length > 1 && rows.some((r) => wRange(r.plus[1]) !== wRange(last.plus[1])) ? `<div class="muted">Theo cấp phát triển: ${rows.map((r) => `${r.level}: ${wRange(r.plus[1])}`).join(", ")}</div>` : "";
    line = `<li class="fixed">${text}${byLv}${effectDesc(t)}</li>`;
    if (g.group === "World Boss") {
      // Hai mẫu đo (Cung độc [30~50], Đao độc trung thực [35~55]) cho thấy khoảng trong bảng là của dòng "Bỏ qua DEF", không phải của dòng kích hoạt.
      const proc = GP[t].replace("value", "<b>?</b>").replace(/^Không cộng dồn\)/, "(Không cộng dồn)");
      line = `<li class="fixed">(Không cộng dồn) Bỏ qua <b>${wRange(last.plus[1])}</b>% DEF quái vật và gây sát thương${byLv}</li><li class="fixed">${proc}<span class="muted"> (khoảng của dòng này chưa đo cho món này)</span>${effectDesc(t)}</li>`;
    }
  }
  return `<div class="gcard"><div class="g-title">${esc(g.name)}</div>
    <div class="g-head"><div class="g-ico">${gearImg(g, size)}</div><div class="g-meta"><div class="job">${esc(job)}</div><div class="muted">${esc(g.en || "")}</div><div class="muted">${esc(g.group)}</div></div></div>
    <ul class="g-lines">${line}<li class="rand muted">Trong game còn 3 đến 4 dòng xanh ngẫu nhiên nữa (mẫu đo: Tổng ATK, sát thương lên quái, thiệt hại chí mạng), cộng thêm dòng rune; hai dòng cường hoá thần ở đầu (Đức hạnh, +90% tổng sát thương) chung cho mọi vũ khí nên không ghi; số và loại khác nhau giữa các món, chưa có mẫu đo cho món này.</li></ul><div class="g-lore">${esc(g.desc)}</div></div>`;
}
const WCARD_CSS = ""; // kiểu thẻ vũ khí ở game.css (Hallmark redesign 1/12/2026)
function weaponGroupHtml([group, label, note]) {
  const list = weaponEffectRows(group);
  return `<h3>${esc(label)} (${list.length} món)</h3><div class="muted">${esc(note)}</div><div class="gcards">${list.map(({ g }) => weaponCardHtml(g)).join("")}</div>`;
}
const WEAPON_SAMPLES = [
  ["Siêu Việt Cung độc (World Boss Hydra), cấp 210, Cao Cấp", "bỏ qua 33 [30~50]% DEF quái vật và gây sát thương; gây Mưa độc với xác suất 26 [25~35]% khi đánh quái; tổng ATK 22 [11~23]%; sát thương lên quái 20 [20~35]%. Ba dòng bỏ qua DEF, Mưa độc và sát thương lên quái đều ghi \"Không cộng dồn\"."],
  ["Siêu Việt Immortal Tối Thượng (Unique, Pháp Sư), cấp 190, Thường", "bỏ qua 32 [15~33]% phòng thủ địch và gây sát thương; 14 [13~23]% khả năng thi triển Cuồng Nộ cấp 1 khi tấn công; tổng ATK 15 [10~20]%."],
  ["Siêu Việt Mjolnir (Unique, Paladin, có chữ V), cấp 230, Tối Thượng", "hiệu ứng bộ Đức hạnh - Chính nghĩa; tăng tổng sát thương thêm 90%; bỏ qua 20 [12~30]% phòng thủ địch; 21 [13~23]% khả năng thi triển Lôi Tiễn cấp 1; tổng ATK 16 [8~18]%; khi tấn công có 8% khả năng hồi 3% No Đủ."],
  ["Siêu Việt Thương Vực Thẳm (Abyss), cấp 260, Cao Cấp, cây thứ hai", "89 [60~90]% thiệt hại đòn chí mạng; 11 [9~16]% khả năng biến hình thành Quỷ Vương khi tấn công; sát thương lên Quỷ 44 [30~45]% và tổng ATK giảm 28 [17~29]%; tốc độ tấn công 16 [9~16]%; né tránh 14 [9~16]%."],
  ["Siêu Việt Thương Vực Thẳm (Abyss), cấp 260, Cao Cấp", "72 [60~90]% thiệt hại đòn chí mạng; 10 [9~16]% khả năng biến hình thành Quỷ Vương khi tấn công; HP 25 [17~29]% và tổng ATK giảm 26 [17~29]%; 36 [30~45]% thiệt hại đòn chí mạng, tiêu hao Thể Lực tăng 13 [11~21]%; 37 [30~45]% sát thương lên Boss."],
];
if (W.rules) TABS.weapons = { label: "Hiệu ứng vũ khí", rows: () => [{ id: "w1" }], key: (g) => g.id, title: () => "Hiệu ứng vũ khí World Boss, PvP, Unique", sub: () => "dòng hiệu ứng + mô tả", text: () => "vũ khí world boss pvp unique hiệu ứng kỹ năng skill mô tả option plus",
  detail: () => `${WCARD_CSS}<h2>Hiệu ứng đặc biệt của vũ khí World Boss, PvP và Unique</h2><div class="bar" style="padding:6px 0"><input id="wfilter" type="search" placeholder="Lọc thẻ: tên món, nghề, Mưa độc, Cuồng nộ, World Boss..." autocomplete="off"><span id="wcount" class="muted"></span></div><div class="muted">Đọc từ bảng trang bị 1.415; câu hiệu ứng là câu game viết bằng tiếng Việt</div>
    ${WEAPON_GROUPS.map(weaponGroupHtml).join("")}
    <div class="note">Bảng trang bị chỉ ghi MỘT dòng hiệu ứng đặc biệt cho mỗi vũ khí (cột plusType và plusValues); vũ khí trong game hiện 4 đến 5 dòng. Các dòng còn lại là dòng ngẫu nhiên và khác nhau giữa hai món cùng loại: quan sát hai cây Siêu Việt Thương Vực Thẳm cùng ATK 290.110, một cây có sát thương lên Boss 37 [30~45]% còn cây kia có tốc độ tấn công 16 [9~16]% và né tránh 14 [9~16]%, hiệu ứng biến hình Quỷ Vương thì cả hai đều có (10 và 11 trên [9~16]%). Vì vậy không thể liệt kê đủ bốn dòng cho từng món từ file game; chỉ liệt kê được dòng cố định ở trên và các dòng đọc thẳng trong game ở bảng mẫu dưới. Vũ khí trong game còn có thêm dòng ngẫu nhiên (bỏ qua DEF, tổng ATK, sát thương lên Boss/quái...) cộng vào, và khoảng giá trị hiển thị trong game có thể lệch khoảng trong bảng ở cấp phát triển cao hoặc món đã Siêu Việt (ví dụ Immortal bảng ghi [8, 20] nhưng game hiện [13~23]). Em chưa giải mã được vì sao khoảng lệch.
    Dòng chữ dưới mỗi hiệu ứng là mô tả game viết cho kỹ năng đó (bảng gearSkill và skill, bản Việt); thẻ cuối là câu lore. Sát thương và hệ số ghi theo DPS hoặc ATK của người cầm. Dòng chỉ số (tốc độ tấn công, sát thương lên Boss...) tự giải thích nên không có mô tả riêng. ${NOSTACK_NOTE}</div>
    <h3>Mẫu đọc trực tiếp trong game (đủ các dòng của món)</h3>
    <table><tr><th style="text-align:left">Món</th><th style="text-align:left">Các dòng hiển thị</th></tr>${WEAPON_SAMPLES.map(([a, b]) => `<tr><td style="text-align:left">${esc(a)}</td><td style="text-align:left">${esc(b)}</td></tr>`).join("")}</table>
    <div class="note">Bốn mẫu này em chụp từ màn chi tiết trang bị trên máy ngày 29/10; xem thêm số đo DEF/ATK ở tab "Số đo trong game".</div>` };
// Icon cho tab "Kỹ năng & đặc tính": Option trang bị có mã = mã option; Kỹ năng trang bị lấy icon của option đầu tiên nối tới nó.
function wsIconFor(s) {
  const M = window.WSKILL_IMG || {}, WS = window.WEAPONSKILLS || { link: {} };
  if (s.table === "Option trang bị") return M[s.idx] || "";
  if (s.table === "Kỹ năng trang bị") { const k = Object.keys(WS.link).find((x) => WS.link[x] === "g" + s.idx && M[x]); return k ? M[k] : ""; }
  return "";
}
if (TABS.skills) TABS.skills.icon = (s) => img(wsIconFor(s), 32);
$("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
