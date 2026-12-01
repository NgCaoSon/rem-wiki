// Trang chủ và trang chủ đề của wiki. Nạp sau cùng: dựng nội dung rồi định tuyến theo địa chỉ ban đầu.
const CAT_INTRO = {
  "Quái và vật phẩm": "Quái theo họ với chỉ số từng vùng và bảng rơi, vật phẩm và nguyên liệu cùng nơi chúng rơi. Bảng rơi gắn theo bậc quái, không riêng từng con, nên danh sách \"quái rơi vật phẩm này\" là dòng quái có bảng chứa vật phẩm.",
  "Trang bị": "Vũ khí, giáp và phụ kiện theo nhóm (World Boss, Abyss, Chaos, PvP, Unique), bậc phát triển, công thức chế tạo và hiệu ứng vũ khí. Dòng Unique riêng của từng món và khoảng giá trị option lấy từ bảng game.",
  "Thợ săn và kỹ năng": "Kỹ năng thợ săn, kỹ năng nghề lớp 2 và lớp 3, đặc tính, tính cách, kỹ năng Chief và kỹ năng quái. Cây kỹ năng chia theo năm nghề.",
  "Ngoại trang": "Ngoại trang của hunter, Chief và làng, kèm skin. Phần lớn ngoại trang chưa có số chính thức, nên wiki ghi một mức thay vì đoán.",
  "Thú cưỡi": "Trại Sean (triệu hồi, xác suất, kỹ năng, đặc tính), danh sách pet, bộ trang bị thú cưỡi và cách các hiệu ứng tương tác với nhau.",
  "Cân bằng": "Hằng số cân bằng trong bảng game (cường hoá, cải tạo, độ khó, nhịp quái) và các bảng của cộng đồng (rune, thưởng xếp hạng, mốc drop Unique). Mỗi mục ghi nguồn.",
  "Tham khảo": "Bài hướng dẫn chính thức từ help center của game, các hệ thống mới ở bản 1.415 và khác biệt so với bản trước.",
};
const TAB_DESC = {
  monsters: "Chỉ số theo vùng, bảng rơi và hình minh hoạ từng quái.", items: "Vật phẩm, nguyên liệu: nơi rơi và món trang bị cần chúng.",
  sources: "Nguồn rơi ngoài bảng quái: chế độ, Field Boss, rương, Cube ma thuật, Rift, thám hiểm.",
  gear: "Bậc phát triển, công thức chế tạo, option của từng món.", weapons: "Hiệu ứng vũ khí World Boss, PvP, Unique.", measured: "Giá trị cơ bản đọc trực tiếp trong game.",
  skills: "Kỹ năng, đặc tính, tính cách, option trang bị.", skilltrees: "Cây kỹ năng của năm nghề.",
  costumes: "Ngoại trang theo nhóm.", cosmetics: "Bảng gốc trang phục và skin.", mounts: "Trại Sean, pet, bộ trang bị, option, kỹ năng thú cưỡi.",
  balance: "Cường hoá, cải tạo, độ khó, rune, thưởng xếp hạng.", rules: "Hằng số trong bảng organize, chia theo nhóm.",
  guides: "Bài chính thức từ help center của game.", systems: "Hệ thống mới ở bản " + W.version + ".", changes: "Khác biệt so với bản trước.",
};
// Câu hỏi thường gặp: [chữ hiển thị, tab, mã]
const FAQ = [
  ["Holy Reins có kích hoạt cùng Ice Armor không?", "mounts", "guide1"],
  ["Tăng thường khác khuếch đại (tăng mạnh) thế nào?", "balance", "c0"],
  ["Trại Sean: xác suất triệu hồi, kỹ năng và đặc tính", "mounts", "guide2"],
  ["Cường hoá thường: xác suất và đá cần theo bậc", "balance", "b1"],
  ["Trang bị Unique rơi ở độ khó nào?", "balance", "c1"],
  ["Rune: chỉ số theo tầng 1 đến 100", "balance", "c7"],
  ["Thưởng World Boss theo xếp hạng", "balance", "c8"],
  ["Giới hạn chí mạng, né và tốc độ đánh của thợ săn", "balance", "c11"],
  ["Relic Token nhận ở đâu?", "balance", "c5"],
  ["Thương nhân lang thang và bảng chế phôi", "balance", "c6"],
];
const hrefOf = (t, k) => `#${t}${k !== undefined ? "/" + encK(k) : ""}`;
const thumbs = (ts, n) => {
  for (const t of ts) {
    const T = TABS[t]; if (!T || !T.icon) continue;
    const rows = T.rows().filter((r) => /<img/.test(T.icon(r)));
    if (rows.length < 3) continue;
    const step = Math.max(1, Math.floor(rows.length / n));
    return rows.filter((_, i) => i % step === 0).slice(0, n).map((r) => T.icon(r).replace(/width="\d+" height="\d+"/, 'width="34" height="34"')).join("");
  }
  return "";
};
const tabLinks = (ts) => ts.filter((t) => TABS[t]).map((t) => `<a href="#${t}">${esc(TABS[t].label)} (${TABS[t].rows().length})</a>`).join("");

function enterHome(crumb) {
  VIEW.v = "home";
  setView("home");
  $("home").hidden = false;
  $("crumbs").innerHTML = crumb;
  renderSide();
  window.scrollTo(0, 0);
}
function openHome() {
  const n = (t) => (TABS[t] ? TABS[t].rows().length : 0);
  const cards = CATS.filter(([, ts]) => ts.some((t) => TABS[t])).map(([c, ts]) => `<div class="card"><h3 data-c="${esc(c)}"><a href="#cat/${encK(c)}" style="text-decoration:none">${esc(c)}</a></h3>
    <p>${esc(CAT_INTRO[c] || "")}</p><div class="tl">${tabLinks(ts)}</div><div class="th">${thumbs(ts, 8)}</div></div>`).join("");
  $("home").innerHTML = `<div class="hero"><h1>Evil Hunter Tycoon Wiki</h1>
    <p>Tra cứu quái, vật phẩm, trang bị, kỹ năng, thú cưỡi và hằng số cân bằng của Evil Hunter Tycoon. Số liệu đọc từ file game bản ${esc(W.version)} (APK), bổ sung bằng bài hướng dẫn chính thức và bảng của cộng đồng; mục nào cũng ghi nguồn.</p>
    <div class="stats"><span><b>${n("monsters")}</b>quái</span><span><b>${n("items")}</b>vật phẩm</span><span><b>${n("gear")}</b>trang bị</span><span><b>${n("skills")}</b>kỹ năng</span><span><b>${n("costumes")}</b>ngoại trang</span><span><b>${n("mounts")}</b>mục thú cưỡi</span></div></div>
    <h2>Câu hỏi thường gặp</h2><ul class="qa">${FAQ.filter(([, t]) => TABS[t]).map(([q, t, k]) => `<li><a href="${hrefOf(t, k)}">${esc(q)}</a></li>`).join("")}</ul>
    <h2>Các chủ đề</h2><div class="cards">${cards}</div>
    <h2>Bản ${esc(W.version)}</h2><p>Bản này thêm hệ thống Tháp, Di vật, Địa ngục và đổi nhiều option trang bị. Xem <a href="#systems">Hệ thống mới</a> và <a href="#changes">Thay đổi so với bản trước</a>.</p>
    <p class="muted">Chỗ nào chưa xác minh được, wiki ghi thẳng là chưa rõ thay vì đoán: công thức khuếch đại, số chính thức của ngoại trang, màu nền thẻ pet hạng B.</p>`;
  enterHome("");
  document.title = "EHT Wiki";
}
function openCat(name) {
  const c = CATS.find(([n]) => n === name);
  if (!c) { openHome(); return; }
  const ts = c[1].filter((t) => TABS[t]);
  const rows = ts.map((t) => {
    const T = TABS[t], rs = T.rows(), small = rs.length <= 24;
    return `<h2><a href="#${t}">${esc(T.label)}</a> <span class="muted">(${rs.length} mục)</span></h2><p>${esc(TAB_DESC[t] || "")}</p>
      ${small ? `<ul class="qa">${rs.map((r) => `<li><a href="${hrefOf(t, T.key(r))}">${esc(T.title(r))}</a></li>`).join("")}</ul>` : `<div class="th" style="display:flex;gap:2px;flex-wrap:wrap">${thumbs([t], 14)}</div><p><a href="#${t}">Xem cả danh sách</a></p>`}`;
  }).join("");
  $("home").innerHTML = `<h1 class="atitle">${esc(name)}</h1><p>${esc(CAT_INTRO[name] || "")}</p>${rows}`;
  enterHome(`<a href="#home">Trang chủ</a> › ${esc(name)}`);
  document.title = name + " – EHT Wiki";
}
route(INIT_HASH);
