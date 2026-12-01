// Kỹ năng cơ bản của thợ săn có bảng cấp: số từng cấp lấy từ sheet skill (tools/wiki/parse-hunter-skills.py), đối chiếu màn kỹ năng trong game ngày 29/10 (Cuồng Nộ Lv.10, Thét Xông Trận Lv.5).
const nmEn = (s, vi) => (s.en && s.en.trim().toLowerCase() !== String(vi).trim().toLowerCase() ? `${vi} (${s.en.replace("{0}", "(skill)")})` : vi);
const HS_TABLE = "Kỹ năng cơ bản thợ săn (có bảng cấp)";
const HS_ROWS = (window.HUNTERSKILLS || []).map((s, i) => ({ table: HS_TABLE, idx: i, name: nmEn(s, s.vi[0]), desc: s.vi[1], hs: s }));
function hsDetail(r) {
  const s = r.hs;
  return `${s.img ? `<img src="${s.img}" alt="" width="64" height="64" style="image-rendering:pixelated;float:right">` : ""}<h2>${esc(nmEn(s, s.vi[0]))}</h2><div class="muted">${esc(s.ko)}, <span class="pill">${esc(HS_TABLE)}</span></div>
    <p>${esc(s.vi[1])}</p>
    <div class="skline">${esc(s.line)}</div>
    <p>Thời gian hồi: <b>${esc(String(s.cd).replace(".", ","))} giây</b>. Khoảng giá trị là cấp 1 đến cấp ${s.max}${s.levels.length > s.max ? `; bảng còn ${s.levels.length - s.max} cấp nữa` : ""}.</p>
    <div class="note">Đọc từ các mảng trong bảng skill, đối chiếu màn kỹ năng trong game: Cuồng Nộ Lv.10 (hồi 15 giây, 4 lần trong 15 giây, +100%), Thét Xông Trận Lv.5 (16 giây, 7 giây, 30%, choáng 3 giây), Lôi Tiễn Lv.10 (5 lần, 240% ATK). Thời gian hồi hiện trong game có thể thấp hơn bảng khi thợ săn có giảm hồi chiêu (Lôi Tiễn của Gillian hiện 5,4 giây trên bảng 6 giây). Câu mô tả là câu của game, em chỉ điền số vào chỗ biến.</div>`;
}
if (TABS.skills) {
  const baseRows = TABS.skills.rows, baseDetail = TABS.skills.detail, baseIcon = TABS.skills.icon;
  TABS.skills.rows = () => [...HS_ROWS, ...baseRows()];
  TABS.skills.detail = (s) => (s.hs ? hsDetail(s) : baseDetail(s));
  TABS.skills.icon = (s) => (s.hs ? img(s.hs.img, 32) : baseIcon ? baseIcon(s) : "");
  $("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
}
// Kỹ năng lớp 2, lớp 3, Paragon (sheet subJobSkill): thay 40 dòng cũ (tên lỗi font, số còn là biến) bằng bản có số theo cấp.
// Giá trị cấp L = gốc + bước x (L - 1); đối chiếu game: Death Coil Lv.35 (2650% ATK, hồi 130%), Battle Shout Lv.40 (29% trong 10 giây).
const SJ_TABLE = "Kỹ năng phụ theo nghề";
const SJ_ROWS = (window.SUBJOBSKILLS || []).map((s) => ({ table: SJ_TABLE, idx: s.id, name: nmEn(s, s.vi[0]), desc: s.vi[1], sj: s }));
const SJ_TIER = (mx, id) => (mx === 10 ? "Paragon (cấp tối đa 10)" : id < 116 ? "lớp 2" : id < 132 ? "lớp 3" : "lớp 2 hoặc 3 của nghề thứ năm");
function sjDetail(r) {
  const s = r.sj;
  return `${s.img ? `<img src="${s.img}" alt="" width="64" height="64" style="image-rendering:pixelated;float:right">` : ""}<h2>${esc(nmEn(s, s.vi[0]))}</h2><div class="muted">${esc(s.ko)}, <span class="pill">${esc(SJ_TABLE)}</span><span class="pill">mã ${s.id}</span><span class="pill">${esc(SJ_TIER(s.max, s.id))}</span></div>
    <p>${esc(s.vi[1])}</p>
    <div class="skline">${esc(s.line)}</div>
    <p>Thời gian hồi: <b>${s.cd ? esc(String(s.cd).replace(".", ",")) + " giây" : "không có (bị động)"}</b>. Khoảng giá trị là cấp 1 đến cấp ${s.max} của bảng; trong game có thể hiện thêm cấp từ nguồn ngoài (ví dụ Lv.30+5).</p>
    <div class="note">Giá trị cấp L = gốc + bước x (L - 1). Đối chiếu trong game: Death Coil Lv.35 (2650% ATK, hồi 130%), Battle Shout Lv.40 (29% trong 10 giây), Bão Tuyết Lv.30 (hồi 20 giây, 450% ATK, chậm 50% trong 3 giây, 3 lần); các kỹ năng khác cùng cách đọc, chưa đối chiếu từng cái. Icon là sprite skill_h{nghề}_{số} ghép theo thứ tự mã trong nghề (khớp icon trong game ở Death Coil, Battle Shout, Tiếng Hét Chỉ Huy). Nhóm lớp 2 và lớp 3 theo mã tên trong bảng.</div>`;
}
if (TABS.skills) {
  const rows2 = TABS.skills.rows, detail2 = TABS.skills.detail, icon2 = TABS.skills.icon;
  TABS.skills.rows = () => [...SJ_ROWS, ...rows2().filter((s) => s.table !== SJ_TABLE)];
  TABS.skills.detail = (s) => (s.sj ? sjDetail(s) : detail2(s));
  TABS.skills.icon = (s) => (s.sj ? img(s.sj.img, 32) : icon2(s));
}
// Đặc tính nghề (sheet jobTrait, 69 hàng): thay 25 dòng cũ. 4 đặc tính chung, rồi mỗi nghề 13 đặc tính chia 4 bậc (3, 3, 3, 4 lựa chọn thay thế).
const JT_TABLE = "Đặc tính nghề";
const JT_NAMES = ["", "Berserker", "Paladin", "Ranger", "Sorcerer", "nghề thứ năm (Dark Knight)"];
const JT_ROWS = (window.JOBTRAITS || []).map((s, i) => ({ table: JT_TABLE, idx: i + 1, name: nmEn(s, s.vi[0]), desc: s.vi[1], jt: s }));

// Đối chiếu khoảng giá trị với bài chính thức (Cây kỹ năng 5 nghề trong guides.js): bài ghi "a~b%" cho cấp 1 đến cấp tối đa.
let JT_OFFICIAL = null;
function jtOfficialCells() {
  if (!JT_OFFICIAL) {
    const ids = [40578495995545, 40579021862425, 40579196882841, 40578790147353, 54044060240793];
    JT_OFFICIAL = (window.GUIDES || []).filter((g) => ids.includes(g.id)).flatMap((g) => [...new DOMParser().parseFromString(g.html, "text/html").querySelectorAll("td")].map((td) => td.textContent.replace(/\s+/g, " ").trim()));
  }
  return JT_OFFICIAL;
}
function jtOfficialCheck(s) {
  const cell = jtOfficialCells().find((t) => t.startsWith(s.vi[0]));
  if (!cell) return "";
  const ranges = [...cell.matchAll(/(\d+(?:[.,]\d+)?)\s*~\s*(\d+(?:[.,]\d+)?)/g)].map((m) => [parseFloat(m[1].replace(",", ".")), parseFloat(m[2].replace(",", "."))]);
  if (!ranges.length) return "";
  const mine = s.p.map(([b, st]) => [b, Math.round((b + st * (s.max - 1)) * 100) / 100]);
  const hit = (r) => mine.some(([a, b]) => Math.abs(a - r[0]) < 1e-6 && Math.abs(b - r[1]) < 1e-6);
  const bad = ranges.filter((r) => !hit(r));
  const txt = ranges.map((r) => `${r[0]}~${r[1]}`).join("; ");
  return bad.length ? `Bài chính thức ghi ${txt}; bảng 1.415 cho ${mine.filter((m) => m[0] || m[1]).map((m) => m[0] + "~" + m[1]).join("; ")}, lệch ở ${bad.map((r) => r[0] + "~" + r[1]).join("; ")} (bài cũ hơn bản 1.415: quan sát Cây Kỹ năng của Sứ giả Tử thần trong game, Trảm Lực hiện 15~33% đúng bảng, Duy Trì Tập Trung hiện 1~10 giây đúng bảng).` : `Bài chính thức ghi ${txt}: trùng cấp 1 và cấp ${s.max} của bảng.`;
}
function jtDetail(r) {
  const s = r.jt, m = /job_trait_h(\d)_s(\d)_/.exec(s.sprite);
  const grp = m ? `${JT_NAMES[Number(m[1])]}, bậc ${m[2]} (các đặc tính cùng bậc là lựa chọn thay thế)` : "đặc tính chung cho mọi nghề";
  return `${s.img ? `<img src="${s.img}" alt="" width="64" height="64" style="image-rendering:pixelated;float:right">` : ""}<h2>${esc(nmEn(s, s.vi[0]))}</h2><div class="muted">${esc(s.ko)}, <span class="pill">${esc(JT_TABLE)}</span></div>
    <p>${esc(s.vi[1])}</p>
    <div class="skline">${esc(s.line)}</div>
    <p>Thuộc: ${esc(grp)}. Khoảng giá trị là cấp 1 đến cấp ${s.max}.</p>${jtOfficialCheck(s) ? `<p class="muted">${esc(jtOfficialCheck(s))}</p>` : ""}
    <div class="note">Giá trị cấp L = gốc + bước x (L - 1). Đối chiếu Cây Kỹ năng trong game: ATK Lv.5 hiện 35%, Giảm sát thương phải nhận Lv.9 hiện 14%, đúng công thức; đối chiếu bài chính thức: khoảng cấp 1 đến cấp 10 trùng ở 64 trên 69 đặc tính (dòng xám ở trên); 5 đặc tính lệch là do bài cũ hơn, vì game hiện đúng số của bảng (Trảm Lực 15~33%). Trong game, đặc tính chưa mở ghi khoảng dạng 15~33%. Đặc tính nằm trong Cây Kỹ năng (nút bát giác xen giữa các bậc kỹ năng anh hùng hình vuông), không phải màn Đặc Tính (Penetration, Vital...). Sprite ghép theo thứ tự hàng của bảng (69 hàng, khớp 69 sprite).</div>`;
}
if (TABS.skills) {
  const rows3 = TABS.skills.rows, detail3 = TABS.skills.detail, icon3 = TABS.skills.icon;
  TABS.skills.rows = () => [...JT_ROWS, ...rows3().filter((s) => s.table !== JT_TABLE)];
  TABS.skills.detail = (s) => (s.jt ? jtDetail(s) : detail3(s));
  TABS.skills.icon = (s) => (s.jt ? img(s.jt.img, 32) : icon3(s));
}
// Bí Pháp (sheet growupProperty, 15 hàng): giá trị = số mỗi cấp x cấp, tối đa 100 cấp. Đối chiếu game: Bí Pháp No Đủ Lv.10 = 3,00%.
const GU_TABLE = "Bí kíp tăng chỉ số";
const GU_ROWS = (window.GROWUP || []).map((s, i) => ({ table: GU_TABLE, idx: i, name: nmEn(s, s.vi[0].replace("{0}", "(tên kỹ năng)")), desc: s.vi[1], gu: s }));
function guDetail(r) {
  const s = r.gu, f2 = (v) => (Math.round(v * 100) / 100).toString().replace(".", ",");
  const line = s.vi[1].replace("{0:f2}%", `[${f2(s.per)}% - ${f2(s.per * 100)}%]`).replace("{0}", "(kỹ năng)");
  return `<img src="${s.img}" alt="" width="64" height="64" style="image-rendering:pixelated;float:right"><h2>${esc(nmEn(s, s.vi[0].replace("{0}", "(tên kỹ năng)")))}</h2><div class="muted">${esc(String(s.ko).replace("{0}", "(kỹ năng)"))}, <span class="pill">${esc(GU_TABLE)}</span></div>
    <div class="skline">${esc(line)}</div>
    <p>Mỗi cấp cộng ${f2(s.per)}%; tối đa 100 cấp.</p>
    <div class="note">Số mỗi cấp đọc từ bảng growupProperty, đối chiếu game (Bí Pháp No Đủ Lv.10 hiện 3,00% = 0,3 x 10). Icon cắt từ ảnh chụp màn Bí Pháp trong game (tab thứ ba của hộp thoại thợ săn), thứ tự lưới 6 + 6 + 3 khớp thứ tự bảng. "Bí Pháp Kỹ Năng" là giảm thời gian hồi của một kỹ năng, tên kỹ năng game điền theo thợ săn.</div>`;
}
if (TABS.skills) {
  const rows4 = TABS.skills.rows, detail4 = TABS.skills.detail, icon4 = TABS.skills.icon;
  TABS.skills.rows = () => [...GU_ROWS, ...rows4().filter((s) => s.table !== GU_TABLE)];
  TABS.skills.detail = (s) => (s.gu ? guDetail(s) : detail4(s));
  TABS.skills.icon = (s) => (s.gu ? img(s.gu.img, 32) : icon4(s));
}
