// Tab "Nguồn rơi": vật phẩm rơi từ đâu theo chế độ (exchangeShow), Field Boss, rương, Cube ma thuật, Rift, Fallen Ranch, thám hiểm (dữ liệu W.sources).
const SRC = W.sources;
const SHOP_NAME = { 229: "Golden Statue", 751: "Giant Golden Statue" };
const sname = (id) => ((itemById[id] || {}).name || `mã ${id}`);
const sico = (id) => (IC.items[id] ? `${itemImg(id, 24)} ` : "");
const slink = (id) => `${sico(id)}${typeof link === "function" ? link("items", id, sname(id)) : esc(sname(id))}`;
const modeCols = SRC.modes.map((m) => m.vi);

function modesHtml() {
  const first = {};
  SRC.modes.forEach((m, k) => m.items.forEach((id) => { if (!(id in first)) first[id] = k; }));
  const ids = Object.keys(first).map(Number).sort((a, b) => first[a] - first[b] || a - b);
  const rows = ids.map((id) => `<tr><td style="text-align:left">${slink(id)}</td>${SRC.modes.map((m) => `<td>${m.items.includes(id) ? "●" : ""}</td>`).join("")}</tr>`).join("");
  return `<h2>Vật phẩm theo chế độ</h2><div class="muted">Bảng exchangeShow: 9 chế độ, mỗi chế độ một danh sách vật phẩm (${ids.length} vật phẩm khác nhau)</div>
    <table><tr><th style="text-align:left">Vật phẩm</th>${modeCols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>${rows}</table>
    <div class="note">Đọc cột nào là chế độ đó có vật phẩm này trong danh sách. Chế độ càng cao thì danh sách càng dài: mảnh Cổ đại/Nguyên thủy/Khởi thủy/Hỗn độn/Vực Thẳm, Tinh thể cường hóa I–V, Nước Mắt Thiên Thần, Đá Hy Vọng và toàn bộ sách kỹ thuật nghề nằm ở nhóm Thống Khổ trở lên. Bảng này chỉ liệt kê, không có xác suất. Chưa có nguồn nói rõ mục đích của bảng exchangeShow.</div>`;
}

const fbRewards = (r) => r.rewards.filter((x) => x.t === 0);
function fbCell(r, id) {
  const x = fbRewards(r).find((y) => y.id === id);
  return x ? `${num(x.n)} <span class="muted">(${num(x.pct)}%)</span>` : "";
}
function fbOther(r) {
  return r.rewards.filter((x) => x.t !== 0).map((x) => {
    if (x.t === 1) return `Vật phẩm shop #${x.id}${SHOP_NAME[x.id] ? ` (${SHOP_NAME[x.id]})` : ""} ×${num(x.n)}`;
    if (x.t === 2) return `Nguyên liệu/trang bị sinh theo cấp ×${num(x.n)}`;
    return `Trang bị Unique theo bảng dropUniqueGear ×${num(x.n)}`;
  }).join("; ");
}
function fieldBossHtml() {
  const fams = {};
  SRC.fieldBoss.forEach((r) => (fams[r.family] ||= []).push(r));
  const blocks = Object.entries(fams).map(([fam, rows]) => {
    const pick = rows.length <= 8 ? rows : [rows[0], rows[Math.floor(rows.length / 3)], rows[Math.floor((rows.length * 2) / 3)], rows[rows.length - 1]];
    const ids = [];
    rows.forEach((r) => fbRewards(r).forEach((x) => { if (!ids.includes(x.id)) ids.push(x.id); }));
    const body = ids.map((id) => `<tr><td style="text-align:left">${slink(id)}</td>${pick.map((r) => `<td>${fbCell(r, id)}</td>`).join("")}</tr>`).join("");
    const other = pick.map((r) => `<td style="text-align:left;font-size:12px">${esc(fbOther(r))}</td>`).join("");
    return `<details><summary><b>${esc(fam)}</b> <span class="muted">${rows.length} dòng: ${esc(rows[0].label)} đến ${esc(rows[rows.length - 1].label)}</span></summary>
      <table><tr><th style="text-align:left">Vật phẩm</th>${pick.map((r) => `<th>${esc(r.label)}</th>`).join("")}</tr>${body}
      <tr><td style="text-align:left">Khác</td>${other}</tr></table></details>`;
  }).join("");
  return `<h2>Field Boss theo chế độ và cấp</h2><div class="muted">${SRC.fieldBoss.length} dòng của bảng fieldBoss; mỗi ô là số lượng và xác suất (%)</div>${blocks}
    <div class="note">Xác suất = cột rewardPercent chia 100 (10000 = 100%; đối chiếu bảng Super Boost: mảnh Nguyên thủy 42% ở cấp 1, 82% ở cấp 21). Mỗi họ chỉ hiện 4 cấp tiêu biểu để bảng không quá rộng; Boost, Super, Chaos, Abyss mỗi họ có 30 cấp, tăng dần đều. Dòng "Khác": loại 1 là vật phẩm shop, loại 2 là nguyên liệu sinh theo cấp (Boost và Super Boost, nội dung chưa giải mã hết), loại 3 là trang bị Unique lấy từ bảng dropUniqueGear theo cấp Chaos hoặc Abyss tương ứng. Đây là số của file game, không phải xác suất server.</div>`;
}

function chestsHtml() {
  const rows = SRC.chests.map((c) => `<details><summary><b>${esc(c.vi)}</b> <span class="muted">${esc(c.en)}, ${esc(c.ko)}, mã rương ${c.ref}</span></summary>
    <table><tr><th style="text-align:left">Vật phẩm</th><th>Tỉ lệ (%)</th><th>Số lượng</th></tr>${c.rewards.map((x) => `<tr><td style="text-align:left">${slink(x.id)}</td><td>${num(x.w)}</td><td>${num(x.n)}</td></tr>`).join("")}</table></details>`).join("");
  return `<h2>Rương (bảng chest)</h2><div class="muted">${SRC.chests.length} rương, trọng số mỗi rương cộng đúng 100</div>${rows}
    <div class="note">Rương thám hiểm hạ, trung, thượng cấp và 4 dòng rương mỗi vùng (dung nham, băng, dây leo, mộ thất, I đến IV). Tên Việt của rương là em dịch từ chữ Hàn. Bảng thám hiểm tham chiếu các mã rương 210 đến 212, nhưng nguồn nhận các rương còn lại chưa tìm thấy trong dữ liệu.</div>`;
}

function cubeHtml() {
  const rows = SRC.cube.map((c) => `<tr><td style="text-align:left">${slink(c.id)}</td><td style="text-align:left">${esc(c.ko)}</td><td>${num(c.need)}</td></tr>`).join("");
  return `<h2>Cube ma thuật: vật phẩm đổi bằng tinh chất</h2><div class="muted">${SRC.cube.length} công thức (bảng magiccube)</div>
    <table><tr><th style="text-align:left">Vật phẩm tạo ra</th><th style="text-align:left">Tên Hàn</th><th>Tinh chất cần</th></tr>${rows}</table>
    <div class="note">Cột "Tinh chất cần" là số đọc trực tiếp (needEssence). Em chưa xác nhận loại tinh chất nào làm đơn vị và game có trừ đúng số này không. Đá phát triển theo vũ khí hoặc trang bị: bậc I cần 50, II 100, III 200, IV 400; Mảnh hoa văn đặc biệt cần 10.000; Đá thần tỏa sáng cần 4.000; Sách Cổng Thành Ma Vương cần 1.000.</div>`;
}

function riftHtml() {
  const t = (arr, f) => arr.map(f).join("");
  const raid = t(SRC.rift.raid, (x) => `<tr><td>${x.n}</td><td style="text-align:left">${slink(x.id)}</td><td>${num(x.q)}</td></tr>`);
  const castle = t(SRC.rift.castle, (x) => `<tr><td>${x.n}</td><td style="text-align:left">${x.src === "met_global" ? slink(x.id) : esc(x.name || `Vật phẩm shop #${x.id}`)}</td><td>${num(x.q)}</td></tr>`);
  const stage = t(SRC.rift.stage, (x) => `<tr><td>${x.stage}</td><td style="text-align:left">${slink(x.id)}</td><td>${num(x.q)}</td></tr>`);
  const fallen = t(SRC.fallen, (f) => `<tr><td>${esc(f.range)}</td><td style="text-align:left">${f.rewards.map((x) => `${slink(x.id)} ×${x.n}`).join(", ")}</td></tr>`);
  return `<h2>Rift, Lâu đài trong và Fallen Ranch</h2>
    <h3>Rift Raid (thưởng theo thứ tự)</h3><table><tr><th>#</th><th style="text-align:left">Vật phẩm</th><th>SL</th></tr>${raid}</table>
    <h3>Thưởng Rift theo màn</h3><table><tr><th>Màn</th><th style="text-align:left">Vật phẩm</th><th>SL</th></tr>${stage}</table>
    <h3>Lâu đài trong (innerCastleReward)</h3><table><tr><th>#</th><th style="text-align:left">Vật phẩm</th><th>SL</th></tr>${castle}</table>
    <h3>Fallen Ranch (Trang trại sa ngã) theo khoảng tầng</h3><table><tr><th>Tầng</th><th style="text-align:left">Mảnh</th></tr>${fallen}</table>
    <div class="note">Các bảng này giữ nguyên dạng danh sách theo thứ tự trong file game; chưa xác định thứ tự đó ứng với màn hay mốc nào của Rift Raid và Lâu đài trong. Vật phẩm mã trên 400 là trang phục hoặc vật phẩm shop, không phải nguyên liệu.</div>`;
}

function adventureHtml() {
  const zones = Object.entries(SRC.adventure).map(([zn, z]) => {
    const rows = z.levels.map((lv) => {
      const ls = (a) => a.map(([id, q]) => `${slink(id)} ×${q}`).join(", ");
      return `<tr><td>${lv.idx}</td><td style="text-align:left;font-size:12px">${ls(lv.grow.slice(0, 3))}${lv.grow.length > 3 ? ", …" : ""}</td><td style="text-align:left;font-size:12px">${ls(lv.figure.slice(0, 2))}${lv.figure.length > 2 ? ", …" : ""}</td></tr>`;
    }).join("");
    return `<details><summary><b>${esc(zn)}</b> <span class="muted">${esc(z.ko)}, ${z.levels.length} dòng</span></summary>
      <table><tr><th>Dòng</th><th style="text-align:left">Cột grow (3 mức đầu)</th><th style="text-align:left">Cột figuar (2 mức đầu)</th></tr>${rows}</table></details>`;
  }).join("");
  return `<h2>Thám hiểm (bảng adventure)</h2><div class="muted">4 vùng × 5 dòng, mỗi dòng 11 mức; số của 1.415</div>${zones}
    <div class="note">1.415 thêm hai cột số mới vào bảng (11 giá trị mỗi dòng: toàn số 1 và toàn số 200) mà bảng không ghi nghĩa nên không hiển thị. Hai cột "grow" và "figuar" là tên cột trong file; nội dung là Mảnh hoa văn và Đá phát triển, nên đây là nguồn của hai nhóm vật phẩm đó, cùng các rương thám hiểm ở mục Rương. Chỉ hiện các mức đầu mỗi dòng, các mức sau là cùng vật phẩm với số lượng lớn hơn.</div>`;
}

const SRC_SECTIONS = [
  { id: "modes", t: "Vật phẩm theo chế độ", n: () => SRC.modes.length, html: modesHtml },
  { id: "fb", t: "Field Boss theo chế độ và cấp", n: () => SRC.fieldBoss.length, html: fieldBossHtml },
  { id: "chest", t: "Rương thám hiểm và rương vùng", n: () => SRC.chests.length, html: chestsHtml },
  { id: "cube", t: "Cube ma thuật", n: () => SRC.cube.length, html: cubeHtml },
  { id: "rift", t: "Rift, Lâu đài trong, Fallen Ranch", n: () => SRC.rift.raid.length + SRC.rift.castle.length + SRC.fallen.length, html: riftHtml },
  { id: "adv", t: "Thám hiểm", n: () => Object.keys(SRC.adventure).length, html: adventureHtml }];
if (SRC) TABS.sources = { label: "Nguồn rơi", rows: () => SRC_SECTIONS, key: (s) => s.id, title: (s) => s.t, sub: (s) => `${s.n()} mục`, text: (s) => s.t, detail: (s) => s.html() };
