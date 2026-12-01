// Trang bị Unique (mũ, giáp, găng, giày, đai, dây chuyền, nhẫn): dòng Unique riêng từng món, bậc rơi, nguồn.
// Khoảng giá trị đọc từ APK (option 999 trong bảng trang bị). Mô tả chữ lấy từ cộng đồng Discord, ghi rõ nguồn ở từng món.
// conf: "ok" = mô tả có nguồn cộng đồng và khoảng khớp APK; mọi giá trị khác: chỉ hiển thị khoảng giá trị từ APK, không hiển thị mô tả.
const UNIQ_SRC = {
  voz: "Discord VOZ #thư-viện (Mirai, 21/4/2026 và 29/4/2026)",
  gat: "Discord Chiến Thần Hội #bách-khoa-toàn-thư (Gâteau [DFVN], 12/7/2025)",
  apk: "APK 1.415 (bảng trang bị, khoảng giá trị)",
};
const UNIQ_TIER = {
  c1: "Chaos Boost Lv.1~10", c2: "Chaos Boost Lv.11~20", c3: "Chaos Boost Lv.21~30",
  a1: "Abyss Boost Lv.1~10", a2: "Abyss Boost Lv.11~20", a3: "Abyss Boost Lv.21~30",
};
// u: [tầng rơi, mã gearSkill để lấy mô tả (hoặc ""), dòng Unique (chữ), nguồn, độ chắc, số dòng ngẫu nhiên]
const UNIQUE_GEAR = {
  "Frost Giant Cuirass": ["c1", "g11", "Khi bị tấn công, có 10~25% cơ hội tạo ra Làn sóng Sương giá", "gat", "infer", 4],
  "Sufferer's Armor": ["c1", "", "Bảng game ghi khoảng 1~5; chưa tìm được mô tả", "apk", "none", 4],
  "Bloodfist": ["c1", "g12", "Các giai đoạn 1~3 của Berserk đẫm máu luôn hoạt động", "gat", "infer", 4],
  "Hecate's Gloves": ["c1", "", "Bảng game ghi khoảng 10~25; chưa tìm được mô tả", "apk", "none", 4],
  "Greaves of Wind": ["c1", "", "", "apk", "none", 4],
  "Greaves of Tenacity": ["c1", "", "Bảng game ghi khoảng 30~50; chưa tìm được mô tả", "apk", "none", 4],
  "Pumpkin Witch Hat": ["c1", "g13", "Kích hoạt Bí ngô Hoán đổi, khoảng 10~20 trong bảng game", "apk", "infer", 4],
  "Juggernaut Helm": ["c1", "", "", "apk", "none", 4],
  "Thunder Dragon's Belt": ["c1", "g14", "Phẫn nộ Rồng sấm giai đoạn 1~3 luôn kích hoạt", "voz", "infer", 4],
  "Alchemist's Belt": ["c1", "", "Bảng game ghi khoảng 25~50; chưa tìm được mô tả", "apk", "none", 4],
  "Hades' Necklace": ["c2", "g16", "Vua Thế giới Ngầm giai đoạn 1~3 luôn kích hoạt", "voz", "infer", 4],
  "Commander's Necklace": ["c2", "g17", "Đặc quyền của Đội trưởng Cảnh vệ (bảng game ghi giá trị 1)", "apk", "infer", 4],
  "Cyclone Ring": ["c2", "", "Tăng thời gian kỹ năng Cyclone thêm 2~4 giây", "voz", "infer", 4],
  "Trinity Ring": ["c2", "g18", "Thống nhất Thế giới giai đoạn 1~3", "apk", "infer", 4],
  "Helmet of Insight": ["c3", "", "Tăng cấp kỹ năng lớp 2 và lớp 3 thêm 1~3", "voz", "infer", 4],
  "Sylph's Belt": ["c3", "g19", "Phước lành của Sylph giai đoạn 1~3", "apk", "infer", 4],
  "Truthful Frost Giant Cuirass": ["a1", "g24", "Khi bị tấn công, có 10~25% cơ hội tạo ra Làn sóng Sương giá cường hoá", "gat", "ok", 4],
  "Armor of Absorption": ["a1", "", "Khi tạo lá chắn hấp thụ sát thương, sát thương phải chịu giảm 15~30% trong 6 giây", "gat", "ok", 4],
  "Truthful Bloodfist": ["a1", "g25", "Các giai đoạn 1~3 của Berserk đẫm máu (cường hoá) luôn hoạt động", "gat", "ok", 4],
  "Hand of Midas": ["a1", "", "Tăng lượng vàng thợ săn kiếm được thêm 35~50%", "gat", "ok", 4],
  "Truthful Greaves of Wind": ["a1", "", "Tăng ATK thêm 3~10% (ATK tăng thêm tối đa ở mức 40%); tốc độ di chuyển tăng 17~32%", "gat", "ok", 3],
  "Vampire Boots": ["a1", "g26", "Có thể dùng Huyết Bạo ở giai đoạn 1~3", "gat", "ok", 4],
  "Truthful Hades' Necklace": ["a2", "g31", "Vua Thế giới Ngầm cường hoá, giai đoạn 1~3 luôn kích hoạt", "voz", "ok", 4],
  "Dragon's Blessing Necklace": ["a2", "g32", "Phúc lành Rồng, giai đoạn 1~3 luôn kích hoạt", "voz", "ok", 4],
  "Truthful Cyclone Ring": ["a2", "", "Tăng thời gian kỹ năng Cyclone thêm 4~6 giây", "voz", "ok", 4],
  "Guardian's Sacrifice Ring": ["a2", "g33", "Có thể kích hoạt Hào quang Hi sinh giai đoạn 1~3", "voz", "ok", 4],
  "Truthful Helmet of Insight": ["a3", "", "Tăng cấp kỹ năng lớp 2 và lớp 3 thêm 3~5", "voz", "ok", 4],
  "Dragon Lord's Crown": ["a3", "g39", "Hơi thở Cổ đại giai đoạn 1~3 luôn kích hoạt", "voz", "ok", 4],
  "Truthful Thunder Dragon's Belt": ["a3", "g40", "Phẫn nộ Rồng Sấm cường hoá, giai đoạn 1~3 luôn kích hoạt", "voz", "ok", 4],
  "Lugh's Belt": ["a3", "g41", "Khi bị tấn công, có 10~25% cơ hội thi triển Vụ Nổ Ánh Sáng", "voz", "ok", 4],
};
(() => {
  for (const g of W.gearItems) if (UNIQUE_GEAR[g.en] && g.table !== "gearWeapon") g.group = "Unique và huyền thoại";
})();
const UNIQ_CONF = { ok: "mô tả có nguồn cộng đồng, khoảng giá trị khớp APK", other: "chỉ có khoảng giá trị trong bảng APK; chưa có nguồn mô tả dòng này" };
function uniqRange(g) {
  const r = ((g.rows || []).find((x) => x.plus && x.plus[1]) || {}).plus;
  if (!r) return "";
  const v = r[1];
  return v.length > 1 ? `${v[0]}~${v[1]}` : `${v[0]}`;
}
function uniqueBlockHtml(g) {
  const u = UNIQUE_GEAR[g.en];
  if (!u) return "";
  const [tier, sk, line, src, conf, nrand] = u;
  const WS = window.WEAPONSKILLS || { skills: [], link: {} };
  let desc = "";
  const ok = conf === "ok";
  if (ok && sk && typeof effectDesc === "function") { WS.link["u_" + sk] = sk; desc = effectDesc("u_" + sk); }
  const GP = W.gearProps || {};
  const p = ((g.rows || [])[0] || {}).plus || [];
  const apkTxt = !line && p[0] && p[0] !== 999 && GP[p[0]] ? GP[p[0]].replace("value", `<b>${uniqRange(g)}</b>`) : "";
  const text = ok && line ? esc(line) : apkTxt || "Bảng game có dòng đặc biệt riêng của món này; chưa có nguồn mô tả";
  const tiers = Object.keys(UNIQ_TIER);
  const from = tiers.indexOf(tier);
  const rows = tiers.map((k, i) => `<tr><td style="text-align:left">${UNIQ_TIER[k]}</td><td>${i >= from ? "có thể rơi" : "không rơi"}</td></tr>`).join("");
  return `<div class="gcard" style="max-width:520px;margin:10px 0"><div class="g-title">Dòng Unique của món này</div>
    <ul class="g-lines"><li class="fixed">${text}${uniqRange(g) ? ` <span class="muted">(bảng game: ${uniqRange(g)})</span>` : ""}${desc}</li>
    ${ok ? `<li class="rand muted">Cộng ${nrand} dòng xanh ngẫu nhiên (mỗi món một bộ khác nhau).</li>` : ""}</ul>
    <div class="muted">${UNIQ_CONF[ok ? "ok" : "other"]}. Nguồn: ${esc(UNIQ_SRC[ok ? src : "apk"])}.</div></div>
    <h3>Rơi ở độ khó nào</h3><table><tr><th style="text-align:left">Độ khó của làng</th><th>Món này</th></tr>${rows}</table>
    <div class="note">Món này xuất hiện lần đầu ở ${UNIQ_TIER[tier]}; các độ khó cao hơn cũng có thể rơi (chú thích trong slide "Drop Unique Equipment", Uyển Nhi Tương Tư, 9/7/2025). APK kiểm được số món trong bảng rơi theo bậc: 10, 14, 16, 22, 26, 30 món (60 tầng, mỗi bậc 10 tầng), khớp số món mới của từng độ khó trong danh sách cộng đồng (+4, +2, +6, +4, +4). Tên món theo từng độ khó là của cộng đồng (Discord VOZ, Chiến Thần Hội), APK không ghi tên.</div>`;
}
if (TABS.gear) {
  const d0 = TABS.gear.detail;
  TABS.gear.detail = (g) => {
    const h = d0(g);
    const b = uniqueBlockHtml(g);
    if (!b) return h;
    const i = h.indexOf("</p>");
    return `${typeof WCARD_CSS === "string" ? WCARD_CSS : ""}${i < 0 ? b + h : h.slice(0, i + 4) + b + h.slice(i + 4)}`;
  };
}
