// Kỹ năng Chief, kỹ năng World Boss, kỹ năng quỷ, Đức hạnh (option bộ trang bị), tính cách, option trang bị.
// Thay các dòng cũ bị parse lỏng (tên rỗng, chữ lẫn ngôn ngữ, biến chưa điền). Dữ liệu: legacy-data.js (tools/wiki/parse-legacy-skills.py).
const LG = window.LEGACY || { chief: [], gset: [], pers: [], wboss: [], demon: [] };
const LG_T = { chief: "Kỹ năng Chief", gset: "Option bộ trang bị", pers: "Tính cách", wboss: "Kỹ năng World Boss", demon: "Kỹ năng quỷ", opt: "Option trang bị" };
// Mô tả tính cách: dịch từ chữ Hàn trong bảng personality (game không có bản mô tả này); {v} là số trong bảng.
const PERS_VI = [
  "ATK cao hơn nhân vật thường {v}%.", "Tốc độ di chuyển nhanh hơn nhân vật thường {v}%.", "Tốc độ tấn công nhanh hơn nhân vật thường {v}%.",
  "ATK thấp hơn nhân vật thường {v}%.", "Tốc độ di chuyển chậm hơn nhân vật thường {v}% (bảng cộng đồng F4 ghi Chậm chạp: Move Speed -10%).", "Tốc độ tấn công chậm hơn nhân vật thường {v}%.",
  "Bán nguyên liệu cho làng rẻ hơn {v}%.", "Bán nguyên liệu cho làng đắt hơn {v}%.",
  "Trong hầm ngục ngầm, nâng tâm trạng của đồng đội lên {v} bậc (không cộng dồn). Cộng đồng (F4) ghi: tăng chỉ số cả đội 5% ở hầm ngục và đấu trường.", "Trong hầm ngục ngầm, hạ tâm trạng của đồng đội xuống {v} bậc (không cộng dồn). Cộng đồng (F4) ghi: giảm chỉ số cả đội 5% ở hầm ngục và đấu trường.",
  "Thanh thể lực (khí lực) tụt nhanh hơn {v}%.", "Thanh thể lực (khí lực) tụt chậm hơn {v}%.", "Thanh no đủ tụt nhanh hơn {v}%.", "Thanh no đủ tụt chậm hơn {v}%.",
  "Thanh tâm trạng giảm chậm hơn {v}%.", "Thanh tâm trạng giảm nhanh hơn {v}%.",
  "Chỉ bị đánh nhẹ cũng sợ và bỏ chạy.", "Không bao giờ bỏ chạy.", "Mỗi lần uống thuốc lại nói những câu kỳ quặc.", "Run rẩy khi đến trạm chữa trị.",
  "ATK, tốc độ tấn công và tốc độ di chuyển đều cao hơn {v}%.", "Vàng thu được khi săn quái: bảng game ghi {v}; bảng cộng đồng F4 ghi tăng 20%.", "Tỉ lệ cường hoá thành công cao hơn {v}%.", "Sát thương nhận vào giảm {v}%.",
  "Né tránh cao hơn nhân vật thường {v}%.", "Né tránh thấp hơn nhân vật thường {v}%.", "Tỉ lệ chí mạng cao hơn nhân vật thường {v}%.", "Tỉ lệ chí mạng thấp hơn nhân vật thường {v}%.",
  "Bình thường, không có hiệu ứng.", "Chữ Hàn: cứ thế làm bừa.", "Chữ Hàn: gần như bất tử.", "Chữ Hàn: thích thứ khiêu dâm.", "Chữ Hàn: nói năng bừa.",
];
const lgNum = (x) => String(x).replace(".", ",");
const lgFill = (s, m) => s.replace(/\{(\w+)\}/g, (_, k) => (m[k] === undefined ? "" : lgNum(m[k])));
const lgName = (a, en) => (en && en.toLowerCase() !== String(a).toLowerCase() ? `${a} (${en})` : a);
const LG_ROWS = [];
for (const c of LG.chief) {
  const f = c.nums;
  LG_ROWS.push({ table: LG_T.chief, idx: c.idx, name: lgName(c.vi[0], c.en), desc: c.vi[1], clean: true, lines: [c.vi[2].replace(/keepTIme|keepTime/g, "T").replace(/keepValue/g, "X"), `Số trong bảng: ${f.join(" / ")}`], note: "Mô tả của game dùng T (thời gian) và X (giá trị); bảng ghi ba số cho mỗi kỹ năng, APK không ghi nhãn cột nên wiki không gán số vào T và X." });
}
for (const g of LG.gset) {
  const [a, , z] = [g.first[0], g.first[1], g.first[2]];
  const at = (n) => g.vi[1].replace(/firstValue/g, g.first[n]).replace(/secondValue/g, g.second);
  LG_ROWS.push({ table: LG_T.gset, idx: g.idx, name: lgName(g.vi[0], g.en), desc: g.vi[1].replace(/firstValue/g, `[${a} - ${z}]`).replace(/secondValue/g, g.second), clean: true, lines: [0, 1, 2].map((n) => `Cấp ${n + 1}: ${at(n)}`), note: "Đức hạnh là hiệu ứng bộ cường hoá thần (dòng tím ở đầu thẻ vũ khí). Ba cấp lấy từ ba số của bảng gearSetProperty." });
}
for (const p of LG.pers) {
  LG_ROWS.push({ table: LG_T.pers, idx: p.idx, name: lgName(p.vi || p.ko, p.en), desc: lgFill(PERS_VI[p.idx] || "", { v: p.value }), clean: true, lines: [`Chữ Hàn trong bảng: ${p.ko}. Số: ${p.value}.`], note: "Tên Việt là tên game đặt. Mô tả dịch từ chữ Hàn trong bảng personality; số là số trong bảng." });
}
for (const b of LG.wboss) {
  const m = { kt: b.f[1], kv: b.f[2], sv: b.f[3] };
  LG_ROWS.push({ table: LG_T.wboss, idx: b.idx, name: lgName(b.en, b.ko), desc: b.d1, clean: true, lines: [lgFill(b.d2, m), +b.f[0] > 0 ? `Hồi chiêu ${lgNum(b.f[0])} giây.` : ""].filter(Boolean), note: "Bảng chỉ có chữ Hàn; tên và mô tả dịch từ chữ Hàn. Số lấy từ các số thực của dòng theo thứ tự hồi chiêu, thời gian, giá trị 1, giá trị 2, khớp với biến trong mô tả ở các dòng có đủ biến." });
}
for (const d of LG.demon) {
  const m = { kt: d.f[1], kv: d.f[2], sv: d.f[3], vt: d.f[4], vc: d.f[5] };
  LG_ROWS.push({ table: LG_T.demon, idx: d.idx, name: `Sao chép: ${d.en}`, desc: lgFill(d.d, m), clean: true, lines: [+d.f[0] > 0 ? `Hồi chiêu ${lgNum(d.f[0])} giây.` : ""].filter(Boolean), note: "Tên bảng ghi \"복제\" (sao chép) kèm tên kỹ năng. Bảng chỉ có chữ Hàn; mô tả dịch từ chữ Hàn. Số lấy theo thứ tự hồi chiêu, thời gian, giá trị 1, giá trị 2, thời gian phụ, số lần, khớp với biến trong mô tả." });
}
for (const g of LG.gprop || []) {
  const plain = (x) => String(x).replace(/<[^>]*>/g, "").replace(/value/g, "N");
  LG_ROWS.push({ table: LG_T.opt, idx: g.idx, name: plain(g.vi), desc: `Dòng option mã ${g.idx} trong bảng trang bị; N là số theo từng món (xem tab Trang bị).`, clean: true, lines: [`Tiếng Anh: ${plain(g.en)}`, `Chữ Hàn: ${String(g.ko).replace(/value/g, "N")}`], note: "Đọc từ bảng gearProperty (139 dòng). Tên Việt là bản của game; 39 dòng đã đối chiếu với bảng option dùng trên trang bị." });
}
const LG_DROP = new Set([...Object.values(LG_T), "Kỹ năng hunter"]);
if (TABS.skills) {
  const rowsL = TABS.skills.rows, detailL = TABS.skills.detail, titleL = TABS.skills.title;
  TABS.skills.rows = () => [...rowsL().filter((s) => !LG_DROP.has(s.table)), ...LG_ROWS];
  TABS.skills.detail = (s) => (s.clean ? `<h2>${esc(s.name)}</h2><div class="muted"><span class="pill">${esc(s.table)}</span>mã ${s.idx}</div><p>${esc(s.desc)}</p>${s.lines.length ? `<ul>${s.lines.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${s.note ? `<div class="note">${esc(s.note)}</div>` : ""}` : detailL(s));
  TABS.skills.title = (s) => (s.clean ? s.name : titleL(s));
}

// Bản ghi thay đổi (tiếng Anh) còn chữ "value%": đổi thành N% cho dễ đọc.
(() => {
  const re = new RegExp("(^|[^A-Za-z])value(?=[ ]?%|[ ]?sec)", "gi");
  const fix = (o) => {
    if (typeof o === "string") return o.replace(re, "$1N");
    if (Array.isArray(o)) return o.map(fix);
    if (o && typeof o === "object") { for (const k of Object.keys(o)) o[k] = fix(o[k]); }
    return o;
  };
  fix(W.changes);
})();
