const INIT_HASH = location.hash;
const W = window.WIKI;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (n) => Number(n).toLocaleString("vi-VN");
const RACE = { 1: "Quái Nhân", 2: "Xác Sống", 3: "Quỷ", 4: "Thú", 5: "Boss" };
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const IC = window.ICONS || { items: {}, monsters: {} };
const img = (src, size) => src ? `<img class="ic" src="${src}" width="${size}" height="${size}" alt="">` : `<span class="ic ph" style="width:${size}px;height:${size}px"></span>`;
const AR = window.ART || { art: {}, unsure: [] };
const monImg = (en, size = 32) => img(IC.monsters[en] || AR.art[en], size);
const artImg = (en) => (AR.art[en] ? `<img class="art" src="${AR.art[en]}" alt="" style="max-height:140px">` : monImg(en, 72));
const itemImg = (id, size = 32) => img(IC.items[id], size);

const cosImg = (g, size) => img((window.COSIMG || {})[`${g.table}|${g.idx}`], size);
const gearImg = (g, size = 32) => img((IC.gear || {})[`${g.table}|${g.en || g.ko}`], size);
const monByName = Object.fromEntries(W.monsters.map((m) => [m.en, m]));
const itemById = Object.fromEntries(W.items.map((i) => [i.id, i]));

const TABS = {
  monsters: { label: "Quái", icon: (m) => monImg(m.en), rows: () => W.monsters, key: (m) => m.en, title: (m) => m.vi || m.en,
    sub: (m) => [m.en, m.ko].filter((x) => x && x !== (m.vi || m.en)).join(", "), text: (m) => [m.vi, m.en, m.ko].join(" "), group: (m) => monCat(m), detail: (m) => monsterDetail(m) + MONCAT_NOTE },
  items: { label: "Vật phẩm rơi", icon: (i) => itemImg(i.id), rows: () => W.items, key: (i) => i.id, title: (i) => i.name,
    sub: (i) => [i.en, i.from.length ? `rơi từ ${i.from.length} loại quái` : i.where.length ? i.where[0] : ""].filter((x) => x && x !== i.name).join(", "),
    text: (i) => [i.name, i.en, i.ko].join(" "), detail: itemDetail },
  gear: { label: "Trang bị", icon: (g) => gearImg(g), rows: () => W.gearItems || [], key: (g) => g.table + g.en + g.ko, title: (g) => g.name,
    sub: (g) => `${g.slot}, ${g.group}${g.idx.length > 1 ? `, ${g.idx.length} bậc` : ""}`, text: (g) => [g.name, g.en, g.ko, g.desc].join(" "), group: (g) => g.group, detail: gearDetail },
  cosmetics: { label: "Trang phục & skin", icon: (g) => cosImg(g, 32), rows: () => W.gear, key: (g) => g.table + g.idx, title: (g) => g.name,
    sub: (g) => g.table, text: (g) => g.name + " " + g.desc, group: (g) => g.table, detail: cosDetail },
  skills: { label: "Kỹ năng & đặc tính", rows: () => W.skills.filter((x) => !/thú cưỡi/.test(x.table)), key: (s) => s.table + s.idx, title: (s) => s.name || "(không tên)",
    sub: (s) => s.table, text: (s) => s.name + " " + s.desc, group: (s) => s.table, detail: skillDetail },
};

if (W.changes) TABS.changes = { label: "Thay đổi " + W.version, rows: () => [
    { id: "tables", t: "Bảng dữ liệu mới", n: W.changes.newTables.length }, { id: "grown", t: "Bảng có thêm dòng", n: W.changes.grownTables.length },
    { id: "rows", t: "Dòng mới có tên", n: W.changes.newRows.length }, { id: "stack", t: "Option ghi Không cộng dồn", n: W.changes.stackNote.length }],
  key: (r) => r.id, title: (r) => r.t, sub: (r) => `${r.n} mục`, text: (r) => r.t, detail: changesDetail };

if (W.systems) TABS.systems = { label: "Hệ thống mới " + W.version, rows: () => SYS_SECTIONS, key: (s) => s.id, title: (s) => s.t, sub: (s) => `${s.n()} mục`,
  text: (s) => s.t, detail: (s) => s.html() };

if (window.GUIDES) TABS.guides = { label: "Hướng dẫn chính thức", rows: () => window.GUIDES, key: (g) => g.id, title: (g) => g.title,
  sub: (g) => `${g.cat}, ${g.updated}${g.lang === "en" ? ", tiếng Anh" : ""}`, text: (g) => g.title + " " + g.en + " " + g.text, group: (g) => g.cat,
  detail: (g) => `<h2>${esc(g.title)}</h2><div class="muted">${esc(g.cat)}, cập nhật ${g.updated}, nguồn: help center chính thức của game${g.lang === "en" ? " (chưa có bản Việt)" : ""}</div><div class="guide">${g.html.replace(/#([0-9a-fA-F]{6})\b/g, (m, h) => `var(--zd-${h.toLowerCase()})`)}</div>` };

const GLOSS = { chiefBlessing: "phước lành của Chief", gearOptionAbuse: "chống lạm dụng option trang bị", hellFragmentCreate: "chế mảnh Địa ngục",
  hellFragmentShop: "shop mảnh Địa ngục", hellfireTemperingInfo: "tôi luyện lửa Địa ngục", luxuryShopContents: "shop cao cấp", relicInfo: "di vật",
  towerDefenseMonsterSkill: "kỹ năng quái tháp", towerDefenseMonsterTeam: "đội quái tháp", towerDefenseMonster: "quái tháp", towerDefenseReward: "thưởng tháp",
  towerDefenseStage: "màn tháp", towerInfo: "tháp", towerSkillInfo: "kỹ năng tháp", buff: "buff", build: "công trình", buildSkin: "skin công trình",
  chiefCostume: "trang phục Chief", costume: "trang phục", gearProperty: "option trang bị", hunterSpeach: "lời thoại hunter", met: "vật phẩm / nguyên liệu",
  npcSpeach: "lời thoại NPC", patternSpeach: "lời thoại mẫu", shop: "cửa hàng" };
const gl = (s) => `<code>${esc(s)}</code>`;

function changesDetail(sec) {
  const c = W.changes;
  if (sec.id === "tables") return `<h2>Bảng dữ liệu mới trong ${W.version}</h2><div class="muted">So với ${c.prev}</div>
    <table><tr><th>Bảng</th><th>Số dòng</th></tr>${c.newTables.map((t) => `<tr><td>${gl(t.sheet)}</td><td>${num(t.rows)}</td></tr>`).join("")}</table>
    <div class="note">Các bảng tháp (tower), di vật (relic) và Địa ngục (hell) là hệ thống mới, chưa có ở ${c.prev}. Wiki mới chỉ liệt kê tên và số dòng, chưa đọc được nội dung từng bảng.</div>`;
  if (sec.id === "grown") return `<h2>Bảng có thêm dòng</h2><div class="muted">So với ${c.prev}</div>
    <table><tr><th>Bảng</th><th>Trước</th><th>Sau</th></tr>${c.grownTables.map((t) => `<tr><td>${gl(t.sheet)}</td><td>${num(t.before)}</td><td>${num(t.after)}</td></tr>`).join("")}</table>`;
  if (sec.id === "rows") {
    const named = c.newRows.filter((r) => r.name && r.name !== "Unknown" && r.name !== "(chưa có tên)");
    const blank = c.newRows.length - named.length;
    return `<h2>Dòng mới có tên</h2><table><tr><th>Bảng</th><th>Mã</th><th>Tên</th></tr>${named.map((r) => `<tr><td>${gl(r.table)}</td><td>${r.idx}</td><td>${esc(r.name)}</td></tr>`).join("")}</table>
    <div class="note">Còn ${blank} dòng mới (8 trang phục, 16 option trang bị) chưa đọc được tên, nên không liệt kê.</div>`;
  }
  return `<h2>Option trang bị ghi "Không cộng dồn"</h2><div class="muted">${c.stackNote.length} option có thêm ghi chú này ở ${W.version}, chưa có ở ${c.prev}</div>
    <table><tr><th>Mã</th><th>Mô tả (nguyên văn tiếng Anh trong file)</th></tr>${c.stackNote.map((r) => `<tr><td>${r.idx}</td><td style="text-align:left">${esc(r.desc)}</td></tr>`).join("")}</table>
    <div class="note">Tên option trong bảng này bị lẫn nhiều ngôn ngữ nên không hiển thị. Mô tả lấy nguyên văn, "value" là chỗ game điền số vào lúc chạy.</div>`;
}

let tab = "monsters", cur = null;

function link(kind, key, label) { return `<a class="link" data-go="${kind}" data-key="${esc(key)}">${esc(label)}</a>`; }

function monsterDetail(m) {
  const vs = m.variants;
  const rows = vs.map((v) => `<tr><td>#${v.idx}</td><td>${RACE[v.race] || v.race}</td><td>${num(v.hp)}</td><td>${num(v.damage)}</td>
    <td>${num(v.armor)}</td><td>${num(v.exp)}</td><td>${num(v.gold)}</td></tr>`).join("");
  const drops = vs.map((v) => v.drops.length ? `<h3>Bảng rơi của dòng #${v.idx}</h3><table><tr><th>Vật phẩm</th><th>Số lượng</th><th>Giá trị rơi (thô)</th></tr>` +
    v.drops.map((d) => `<tr><td>${itemImg(d.id, 24)} ${link("items", d.id, (itemById[d.id] || {}).name || d.item)}</td><td>${d.count}</td><td>${num(d.value)}</td></tr>`).join("") + "</table>" : "").join("");
  return `<div class="head">${AR.art[m.en] || IC.monsters[m.en] ? artImg(m.en) : ""}<div><h2>${esc(m.vi || m.en)}</h2><div class="muted">${esc(m.en)}, ${esc(m.ko)}</div>${AR.art[m.en] ? ((AR.weak || []).includes(m.en) ? `<div class="muted">Hình tham khảo cùng bộ skeleton với các quái đi kèm khác, chưa xác định được đây có đúng là quái này không.</div>` : AR.unsure.includes(m.en) ? `<div class="muted">Hình minh họa theo họ quái (nhận diện bằng ngoại hình), skin có thể khác bản trong game.</div>` : `<div class="muted">Hình dựng từ dữ liệu game (skeleton Spine, tư thế đứng).</div>`) : (IC.familyArt || []).includes(m.en) ? `<div class="muted">Hình minh họa theo họ quái, màu và cấp có thể khác bản trong game.</div>` : ""}</div></div>
    <h3>Chỉ số (${vs.length} dòng, thường là các vùng / cấp khác nhau)</h3>
    <table><tr><th>Dòng</th><th>Loại</th><th>Máu</th><th>Sát thương</th><th>Giáp</th><th>EXP</th><th>Vàng</th></tr>${rows}</table>
    <div class="note">Mỗi dòng là một phiên bản của quái ở một vùng. Máu và sát thương lớn dần theo vùng.</div>${drops}
    <div class="note">"Giá trị rơi (thô)" là số lấy thẳng từ bảng, chưa quy ra % vì chưa xác định được mẫu số. Chỉ so được giữa các dòng với nhau.</div>`;
}

function itemDetail(i) {
  const rows = i.from.map((f) => `<tr><td>${AR.art[f.monster] || IC.monsters[f.monster] ? monImg(f.monster, 24) + " " : ""}${link("monsters", f.monster, (monByName[f.monster].vi || f.monster))}</td>
    <td>${f.values.map(num).join(", ")}</td></tr>`).join("");
  const drop = i.from.length ? `<h3>Quái có vật phẩm này trong bảng rơi</h3><table><tr><th>Quái</th><th>Giá trị rơi (thô)</th></tr>${rows}</table>
    <div class="note">Bảng rơi gắn theo bậc quái chứ không riêng từng con, nên danh sách này là "dòng quái có bảng chứa vật phẩm", không phải cam kết con nào cũng rơi.</div>` : "";
  const where = i.where.length ? `<h3>Nguồn khác</h3><ul>${i.where.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : "";
  const none = !drop && !where ? `<p class="muted">Chưa tìm thấy nguồn của vật phẩm này trong các bảng đã đọc (bảng rơi quái, Field Boss, danh sách theo chế độ, rương, Cube ma thuật, Rift, Fallen Ranch, thám hiểm, World Boss, phòng thủ tiền đồn, shop Địa ngục). Nhiều khả năng nguồn nằm phía server (sự kiện, shop, mùa PvP) nên file game không ghi.</p>` : "";
  return `<div class="head">${IC.items[i.id] ? itemImg(i.id, 72) : ""}<div><h2>${esc(i.name)}</h2><div class="muted">${esc([i.en, i.ko].filter((x) => x && x !== i.name).join(", "))}, mã ${i.id}</div></div></div>${drop}${where}${none}`;
}

const JOB = ["Berserker (kiếm, rìu)", "Paladin (búa)", "Ranger (cung)", "Sorcerer (trượng)", "Dark Knight (giáo)"];
const LEVEL = { 0: "Thường", 1: "Rắn Chắc", 2: "Tinh tế", 3: "Quyền Năng", 4: "Siêu việt" };

function recipeHtml(r) {
  return r.recipes.map((ids) => ids.map((id, k) => `<span class="mat">${itemImg(id, 20)} ${esc((itemById[id] || {}).name || "mã " + id)} ×${num(r.counts[k] ?? 0)}</span>`).join(" ")).join("<br>");
}

function gearDetail(g) {
  const rows = g.rows || [];
  const job = g.table === "gearWeapon" && rows.length ? `<span class="pill">${JOB[rows[0].job] || ""}</span>` : "";
  const hasBase = rows.some((r) => r.base > 0);
  const GP = W.gearProps || {};
  const opt = (r) => { const t = r.plus && r.plus[0]; const v = r.plus && r.plus[1]; if (!t || t === 999 || !GP[t]) return ""; const rg = v && v.length > 1 ? `${v[0]}–${v[1]}` : v && v.length ? `${v[0]}` : "?"; return esc(GP[t].replace("value", rg)); };
  const hasOpt = rows.some((r) => opt(r));
  const tbl = rows.length ? `<h3>Các bậc phát triển và công thức chế tạo</h3><table><tr><th>Cấp</th>${hasBase ? "<th>Giá trị cơ bản</th>" : ""}${hasOpt ? '<th style="text-align:left">Option đặc biệt (khoảng giá trị)</th>' : ""}<th style="text-align:left">Nguyên liệu (mỗi dòng một phương án)</th></tr>
    ${rows.map((r) => `<tr><td>${r.level} (${LEVEL[r.level] || ""})</td>${hasBase ? `<td>${num(r.base)}</td>` : ""}${hasOpt ? `<td style="text-align:left">${opt(r)}</td>` : ""}<td style="text-align:left">${recipeHtml(r)}</td></tr>`).join("")}</table>
    <div class="note">Đã đọc từ file game, khớp byte từng bảng: nguyên liệu và số lượng (mã vật phẩm đều trỏ tới vật phẩm có thật). "Cấp" là cột <code>growLevel</code>; Bảng không ghi tên bậc ứng với từng cấp. "Giá trị cơ bản" chỉ vũ khí có số, bảng không ghi nhãn cột. Giáp và phụ kiện không có số cơ bản trong cột này. Nhiều phương án nguyên liệu là các bộ A, B, C của cùng dòng, game không ghi nhãn.</div>` : "";
  return `<div class="head">${(IC.gear || {})[`${g.table}|${g.en || g.ko}`] ? gearImg(g, 72) : ""}<div><h2>${esc(g.name)}</h2><div class="muted">${esc([g.en, g.ko].filter((x) => x && x !== g.name).join(", "))}</div></div></div>
    <p><span class="pill">${esc(g.slot)}</span><span class="pill">${esc(g.group)}</span>${job}${g.idx.length > 1 ? `<span class="pill">${g.idx.length} dòng (bậc) trong bảng</span>` : ""}</p>
    ${/^(World Boss|PvP|Unique)$/.test(g.group) && typeof weaponCardHtml === "function" ? `${WCARD_CSS}<div style="max-width:420px">${weaponCardHtml(g, 56)}</div>` : `<p>${esc(g.desc) || "<span class='muted'>Không có mô tả.</span>"}</p>`}${tbl}
    <div class="note">Nhóm xếp theo công thức chế tạo: cần tinh chất boss thế giới là World Boss, cần mảnh Abyssal là Abyss, cần mảnh Chaos là Chaos. PvP và Unique thì xếp theo tên (bảng không có cột loại), nên có thể sai ở vài món. Cột "Option đặc biệt": mã option trong bảng trang bị là chỉ số dòng của bảng option (gearProperty), tên option ghép theo mã đó, còn khoảng giá trị lấy từ hai số trong bảng (bảng không ghi nhãn hai số này). Mã 999 là hiệu ứng đặc biệt riêng của từng món (xem tab Số đo trong game: Bloodfist Chính có dòng Berserk cấp [1 đến 3] khớp cặp [1, 3]), tên hiệu ứng của từng món chưa đọc được từ bảng. Giá trị cơ bản của giáp và phụ kiện không có trong bảng, chỉ có số đo găng tay ở tab Số đo trong game. Quy tắc chung (bài "Trang Bị", nguồn chính thức): bậc C xám không có thuộc tính thêm, B lam 1, A tím 2, S cam 3, SS đỏ 3 gồm thuộc tính độc nhất. Chất lượng quyết định chỉ số chính (vũ khí ATK, giáp DEF, phụ kiện HP): Bình thường −20%, Bất thường −10%, Hiếm bình thường, Epic +10%, Huyền thoại +20% so với Hiếm.</div>`;
}

function cosDetail(g) {
  const ci = (window.COSIMG || {})[`${g.table}|${g.idx}`];
  return `${ci ? `<img src="${ci}" alt="" style="image-rendering:pixelated;height:120px;float:right">` : ""}<h2>${esc(g.name)}</h2><div class="muted"><span class="pill">${esc(g.table)}</span>mã ${g.idx}</div>
    <p>${esc(g.desc) || "<span class='muted'>Không có mô tả.</span>"}</p>`;
}

function skillDetail(s) {
  const wi = typeof wsIconFor === "function" ? wsIconFor(s) : "";
  return `${wi ? `<img src="${wi}" alt="" width="64" height="64" style="image-rendering:pixelated;float:right">` : ""}<h2>${esc(s.name || "(không tên)")}</h2><div class="muted"><span class="pill">${esc(s.table)}</span>mã ${s.idx}</div>
    <p>${esc(s.desc) || "<span class='muted'>Không có mô tả.</span>"}</p>
    <div class="note">Các từ như keepValue, firstValue là chỗ game điền số vào lúc chạy. Số cụ thể chưa đọc được. Màn Kỹ năng của hunter trong game chia mục: kỹ năng anh hùng (có nút Cây Kỹ năng, xem tab "Cây kỹ năng"), kỹ năng cơ bản, kỹ năng lớp 2, kỹ năng lớp 3 và Đặc Tính; tab này xếp theo bảng dữ liệu nên chưa chia mục như vậy. Thông tin thú cưỡi (kỹ năng, đặc tính, option trang bị) nằm ở tab "Thú cưỡi".</div>`;
}

// Bộ lọc thêm của từng tab: T.filters = [{id, label, get: (hàng) => giá trị}], nút "chỉ có hình" và sắp xếp A-Z.
const FV = {}, OPT = { img: false, az: false };
const hasIcon = (T, r) => !T.icon || /<img/.test(T.icon(r));
function filteredRows() {
  const T = TABS[tab], q = norm($("q").value).split(/\s+/).filter(Boolean), g = $("sub").value;
  let rows = T.rows().filter((r) => (!g || !T.group || T.group(r) === g) && (!q.length || q.every((w) => norm(T.text(r)).includes(w))));
  for (const f of T.filters || []) if (FV[f.id]) rows = rows.filter((r) => String(f.get(r)) === FV[f.id]);
  if (OPT.img && T.icon) rows = rows.filter((r) => hasIcon(T, r));
  if (OPT.az) rows = [...rows].sort((x, y) => norm(T.title(x)).localeCompare(norm(T.title(y))));
  return rows;
}
function render() {
  const T = TABS[tab], rows = filteredRows();
  $("count").textContent = `${rows.length} mục`;
  $("list").innerHTML = rows.slice(0, 400).map((r) => `<li data-key="${esc(T.key(r))}" class="${cur === String(T.key(r)) ? "on" : ""}">${T.icon ? T.icon(r) : ""}<span>${esc(T.title(r))}<small>${esc(T.sub(r))}</small></span></li>`).join("")
    + (rows.length > 400 ? `<li class="muted">Còn ${rows.length - 400} mục nữa, gõ tên hoặc dùng bộ lọc để thu hẹp.</li>` : "");
}
function buildFilters() {
  const T = TABS[tab], box = $("flt");
  const sel = (id, label, vals) => `<label class="flt">${esc(label)} <select data-f="${esc(id)}"><option value="">Tất cả</option>${vals.map((v) => `<option${FV[id] === v ? " selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`;
  const rows = T.rows();
  box.innerHTML = (T.filters || []).map((f) => sel(f.id, f.label, [...new Set(rows.map((r) => String(f.get(r))))].filter((v) => v && v !== "undefined").sort((x, y) => x.localeCompare(y, "vi")))).join("")
    + (T.icon ? `<label class="flt"><input type="checkbox" data-o="img"${OPT.img ? " checked" : ""}> chỉ mục có hình</label>` : "")
    + (rows.length > 3 ? `<label class="flt"><input type="checkbox" data-o="az"${OPT.az ? " checked" : ""}> sắp A-Z</label>` : "");
}

function show(key) {
  const T = TABS[tab];
  const r = T.rows().find((x) => String(T.key(x)) === String(key));
  if (!r) return;
  cur = String(key);
  $("detail").innerHTML = T.detail(r);
  render();
  $("detail").scrollTop = 0;
}

function setTab(t, key) {
  tab = t; cur = null; $("q").value = "";
  for (const k of Object.keys(FV)) delete FV[k];
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
  const T = TABS[t], sub = $("sub");
  sub.hidden = !T.group;
  sub.value = "";
  if (T.group) sub.innerHTML = `<option value="">Tất cả nhóm</option>` + [...new Set(T.rows().map(T.group))].map((x) => `<option>${esc(x)}</option>`).join("");
  buildFilters();
  render();
  history.replaceState(null, "", "#" + t + (key !== undefined ? "/" + encodeURIComponent(key) : ""));
  if (key !== undefined) show(key);
  else $("detail").innerHTML = `<p class="muted">Chọn một mục bên trái để xem chi tiết.</p>`;
}

$("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}">${v.label}</button>`).join("");
$("ver").textContent = "Dữ liệu từ APK bản " + W.version;
$("tabs").onclick = (e) => e.target.dataset.t && setTab(e.target.dataset.t);
$("q").oninput = render;
$("sub").onchange = render;
$("flt").onchange = (e) => { const f = e.target.dataset.f, o = e.target.dataset.o; if (f) FV[f] = e.target.value; if (o) OPT[o] = e.target.checked; render(); };
$("list").onclick = (e) => { const li = e.target.closest("li[data-key]"); if (li) show(li.dataset.key); };
$("detail").onclick = (e) => { const a = e.target.closest("a[data-go]"); if (a) setTab(a.dataset.go, a.dataset.key); };
setTab("monsters");
