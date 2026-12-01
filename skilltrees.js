// Tab "Cây kỹ năng": vẽ cây kỹ năng anh hùng từ các bài chính thức trong guides.js.
// Bài chính thức chỉ xếp ô theo bảng: hàng đầu là kỹ năng gốc (chiếm 3 cột), mỗi cột dưới là một nhánh chạy xuống.
// Cạnh nối trong hình suy từ bố cục đó (gốc nối ba nhánh, mỗi nhánh nối từ trên xuống); bài không ghi điều kiện mở khoá.
const TREE_CLASSES = [
  [40578495995545, "Berserker", "Kiếm Vương và Chỉ Huy Trận Chiến"],
  [40579021862425, "Paladin", "hai nhánh Anh hùng của Paladin"],
  [40579196882841, "Pháp sư (Sorcerer)", "Chúa Tể Mana và Người đối lập"],
  [40578790147353, "Xạ thủ (Ranger)", "hai nhánh Anh hùng của Xạ thủ"],
  [54044060240793, "Hiệp sĩ Bóng đêm (Dark Knight)", "Chúa tể và Sứ giả Tử thần"],
];
const cellInfo = (td) => {
  const name = (td.querySelector("strong") || {}).textContent;
  const icon = (td.querySelector("img") || {}).src || "";
  const txt = td.textContent.replace(/\s+/g, " ").trim();
  const body = td.cloneNode(true);
  body.querySelectorAll("img, strong").forEach((e) => e.remove());
  return { name: (name || txt).trim(), icon, empty: !txt && !icon, html: body.innerHTML, plain: !body.textContent.replace(/\s+/g, "").length || (!icon && txt.length < 40) };
};
function parseSkillTrees(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const trees = [];
  for (const tr of doc.querySelectorAll("tr")) {
    const tds = [...tr.children];
    const wide = tds.length === 1 && Number(tds[0].getAttribute("colspan")) >= 3;
    if (wide) {
      const c = cellInfo(tds[0]);
      if (!c.icon) trees.push({ title: c.name, root: null, rows: [] });
      else if (trees.length) trees[trees.length - 1].root = c;
    } else if (tds.length === 3 && trees.length) trees[trees.length - 1].rows.push(tds.map(cellInfo));
  }
  return trees.filter((t) => t.root);
}
const skillIcon = (c, size) => (c.icon ? `<img class="ic" src="${esc(c.icon)}" width="${size}" height="${size}" alt="" loading="lazy">` : "");
function skillTreeHtml(t) {
  // Mỗi hàng của bài = một bậc; nút cùng bậc là lựa chọn thay thế (màn Cây Kỹ năng trong game: mỗi bậc chọn một nút, đường tím là nhánh đã mở).
  // Vị trí theo số nút trong bậc: 3 nút = trái, giữa, phải; 2 nút = lệch nửa cột (giữa các cột); 1 nút = giữa.
  const tiers = t.rows.map((row) => row.filter((c) => !c.empty));
  const POS = { 1: [50], 2: [100 / 3, 200 / 3], 3: [100 / 6, 50, 500 / 6] };
  const place = (n) => POS[n] || POS[3];
  const COLS = { 1: [3], 2: [2, 4], 3: [1, 3, 5] };
  const node = (cell, x, k, n) => `<div class="tnode2" style="grid-column:${n === 0 ? "2 / span 4" : `${COLS[n][k]} / span 2`}"><details open><summary>${skillIcon(cell, 22)}<b>${esc(cell.name)}</b></summary><div class="tbody">${cell.html}</div></details></div>`;
  const tierHtml = (nodes, extra = "") => `<div class="ttier">${nodes.map((c, k) => node(c, 0, k, nodes.length)).join("")}${extra}</div>`;
  const connector = (prev, next) => {
    const a = place(prev.length).slice(0, prev.length), b = place(next.length).slice(0, next.length), all = [...a, ...b];
    const lo = Math.min(...all), hi = Math.max(...all);
    return `<div class="tconn">${a.map((x) => `<i style="left:${x}%;top:0;height:50%"></i>`).join("")}${b.map((x) => `<i style="left:${x}%;top:50%;height:50%"></i>`).join("")}<i class="tbar2" style="left:${lo}%;width:${hi - lo}%"></i></div>`;
  };
  const rootTier = [t.root];
  const parts = [`<div class="ttier root">${node(t.root, 0, 0, 0)}</div>`];
  let prev = rootTier;
  for (const nodes of tiers) {
    if (!nodes.length) continue;
    parts.push(connector(prev, nodes), tierHtml(nodes));
    prev = nodes;
  }
  return `<div class="tree"><h3>${esc(t.title)}</h3>${parts.join("")}</div>`;
}
const SKILLTREE_CSS = `<style>
.tree{margin:14px 0 26px;max-width:860px}
.ttier{display:grid;grid-template-columns:repeat(6,1fr);gap:0 6px}
.tnode2{margin:0 3px;border:1px solid rgba(160,160,170,.45);border-radius:8px;padding:6px 8px;background:rgba(160,160,170,.10);font-size:12.5px;line-height:1.35}
.ttier.root .tnode2{border-width:2px}
.tnode2 summary{cursor:pointer;list-style:none;display:flex;gap:6px;align-items:center}
.tnode2 summary::-webkit-details-marker{display:none}
.tnode2 .tbody{margin-top:6px;font-size:11.5px;opacity:.9}
.tnode2 .tbody p{margin:2px 0;text-align:left!important}
.tconn{position:relative;height:30px}
.tconn i{position:absolute;width:2px;background:rgba(160,120,230,.85);transform:translateX(-1px)}
.tconn i.tbar2{top:calc(50% - 1px);height:2px;transform:none}
</style>`;
if (W.rules) TABS.skilltrees = { label: "Cây kỹ năng", rows: () => TREE_CLASSES.map(([id, n, d]) => ({ id, n, d })), key: (r) => r.id, title: (r) => r.n, sub: (r) => r.d,
  text: (r) => "cây kỹ năng anh hùng skill tree " + r.n,
  detail: (r) => {
    const g = (window.GUIDES || []).find((x) => x.id === r.id);
    const trees = g ? parseSkillTrees(g.html) : [];
    if (!trees.length) return `<h2>${esc(r.n)}</h2><p class="muted">Không đọc được bài hướng dẫn của nghề này.</p>`;
    return `${SKILLTREE_CSS}<h2>Cây kỹ năng anh hùng: ${esc(r.n)}</h2><div class="muted">Nguồn: bài chính thức "${esc(g.title)}". Mô tả từng kỹ năng hiện sẵn, bấm tên để thu gọn.</div>
      ${trees.map(skillTreeHtml).join("")}
      <div class="note">Đường nối trong hình do wiki vẽ theo bố cục ô của bài chính thức; bài không ghi điều kiện mở khoá. Cách đọc: từ trên xuống, mỗi hàng là một bậc; các nút cùng hàng là lựa chọn thay thế, mỗi bậc chọn một nút (quan sát màn Cây Kỹ năng trong game: đường sáng chỉ đi qua đúng một nút mỗi bậc, mỗi nút tối đa cấp 10). Các hàng hai nút là nút cộng chỉ số (ATK hoặc HP, sát thương CRIT hoặc giảm sát thương). Số nút mỗi bậc theo bài chính thức; hình dạng cây trong game có thể khác ở vài nghề (cây Chỉ Huy Trận Chiến của Berserker quan sát trong game có đúng 7 bậc: 1, 3, 2, 1, 2, 1, 2 nút; nút vuông là kỹ năng anh hùng, nút bát giác là đặc tính chung: bậc 3 là ATK hoặc HP, bậc 5 là sát thương CRIT hoặc giảm sát thương phải nhận; cấp hiện tại ghi ở góc nút). Tên cây lấy theo bài; bài này từng lẫn tên cây của nghề khác, nên cần đối chiếu nếu thấy tên lạ.</div>`;
  } };
$("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
