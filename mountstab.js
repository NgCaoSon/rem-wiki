// Tab "Thú cưỡi": thú cưỡi, bộ trang bị, option trang bị, kỹ năng. Dữ liệu từ mounts.js (sheet ridingPet*), tên Việt do game đặt.
const MT = window.MOUNTS || { pets: [], gear: [], options: [], skills: [] };
const MI = window.MOUNT_IMG || {};
const MT_SLOT = ["Móng sắt", "Yên ngựa", "Dây cương"];
const mtSets = (() => {
  const m = new Map();
  for (const g of MT.gear) {
    const name = g.vi.replace(/^(Móng sắt|Yên ngựa|Dây cương) /, "");
    if (!m.has(name)) m.set(name, []);
    m.get(name).push(g);
  }
  return [...m.entries()].map(([name, items]) => ({ kind: "set", name, items }));
})();
const MT_ROWS = [
  ...MT.pets.map((p) => ({ kind: "pet", key: "p" + p.id, name: p.vi, p })),
  ...mtSets.map((s, si) => ({ kind: "set", key: "s" + s.name, name: "Bộ " + s.name, s, si })),
  ...MT.options.map((o) => ({ kind: "opt", key: "o" + o.id, name: o.vi, o })),
  ...MT.skills.map((k) => ({ kind: "skill", key: "k" + k.id, name: k.vi[0], k })),
];
const MT_GROUP = { pet: "Thú cưỡi", set: "Bộ trang bị thú cưỡi", opt: "Option trang bị thú cưỡi", skill: "Kỹ năng thú cưỡi" };
function mtDetail(r) {
  if (r.kind === "pet") return `${MI["p" + r.p.id] ? `<img src="${MI["p" + r.p.id]}" alt="" style="image-rendering:pixelated;height:110px;float:right">` : ""}<h2>${esc(r.name)}</h2><div class="muted">${esc(r.p.ko)}, mã ${r.p.id}</div>
    <p><span class="pill">hạng ${["B", "A", "S"][r.p.grade] || r.p.grade}</span><span class="pill">cờ ${r.p.flag}</span></p>
    <div class="note">Bảng thú cưỡi có tên (13 ngôn ngữ), hạng và một cờ 0/1 chưa rõ nghĩa. Hạng 0, 1, 2 ứng với B, A, S: quan sát Inferno trong game thấy chữ S (bảng ghi hạng 2), và bảng vật liệu nâng thú cũng chia theo hạng B, A, S. Màn thú cưỡi trong game hiện tên thú, hạng, năm ô sao, kỹ năng kèm giá trị theo cấp, ba món trang bị (+20 là cấp cường hóa của món) và phần Đặc Tính. Hình ride_pet_tb ghép theo thứ tự bảng (khớp tên với các thú từ số 11 đến 20; sáu thú đầu chưa có nguồn khớp). Chưa tìm thấy bảng nối thú cưỡi với kỹ năng hay đặc tính riêng.</div>`;
  if (r.kind === "set") return `<div style="float:right">${[0, 1, 2].map((k) => (MI["g" + r.si + "_" + k] ? `<img src="${MI["g" + r.si + "_" + k]}" alt="" style="image-rendering:pixelated;height:64px;margin-left:6px">` : "")).join("")}</div><h2>Bộ ${esc(r.s.name)}</h2><table><tr><th style="text-align:left">Món</th><th>Cấp</th><th>Giá trị gốc (cột chưa rõ nhãn)</th></tr>
    ${r.s.items.map((g) => `<tr><td style="text-align:left">${esc(g.vi)}</td><td>${g.lv + 1}</td><td>${g.val}</td></tr>`).join("")}</table>
    <div class="note">Mỗi bộ có 3 món (móng sắt, yên ngựa, dây cương), mỗi món 3 mức. Màn trang bị trong game ghi "Trang bị Thú cưỡi – Móng sắt, Hạng B Trang Bị" rồi 5 dòng: một dòng đầu màu vàng (móng sắt Thợ săn Hèn hạ hạng B: tốc độ di chuyển +10%) và bốn dòng option lấy từ danh sách option ở nhóm "Option trang bị thú cưỡi"; tiền tố +20 là cấp cường hóa. Cột giá trị gốc là số thực trong bảng: móng sắt 0,25 / 0,5 / 0,75, yên ngựa 0,05 / 0,1 / 0,15, dây cương 0,1 / 0,2 / 0,3 cho cấp 1 đến 3, giống nhau ở cả bốn bộ; bảng không ghi nhãn cột này. Bảng không ghi option nào thuộc bộ nào; danh sách option nằm ở nhóm "Option trang bị thú cưỡi".</div>`;
  if (r.kind === "opt") return `<h2>${esc(r.o.vi)}</h2><p>${esc(r.o.desc)}</p>
    <table><tr><th>Trang bị hạng B</th><th>Hạng A</th><th>Hạng S</th></tr><tr><td>${r.o.vals[0]}%</td><td>${r.o.vals[1]}%</td><td>${r.o.vals[2]}%</td></tr></table>
    <div class="note">Giá trị x theo hạng trang bị thú cưỡi, đọc từ bảng option trang bị thú cưỡi. Đối chiếu trong game: +20 Móng sắt Thợ săn Hèn hạ (Hạng B Trang Bị) hiện tốc độ tấn công +6%, tốc độ di chuyển +5%, sát thương lên kẻ địch bị giảm tốc +10%, xác suất CRIT +6%, đều bằng số đầu của các hàng tương ứng; nên ba số là hạng B, A, S chứ không phải cấp 1, 2, 3. Cột cuối của hàng (${r.o.w}) chưa rõ nghĩa (có thể là trọng số rơi), em không dùng.</div>`;
  const k = r.k, v = k.ints, lv = (a) => `${v[a + 1]} / ${v[a + 2]} / ${v[a + 3]}`;
  return `<h2>${esc(k.vi[0])}</h2><p>${esc(k.vi[1])}</p><p>${esc(k.vi[2].replace("firstValue", `[${v[1]} - ${v[3]}]`).replace("secondValue", `[${v[9]} - ${v[11]}]`))}</p>
    <table><tr><th></th><th>Thú hạng B / A / S</th></tr><tr><td style="text-align:left">giá trị thứ nhất (%)</td><td>${lv(0)}</td></tr><tr><td style="text-align:left">giá trị thứ hai (%)</td><td>${lv(8)}</td></tr></table>
    <div class="note">Bảng kỹ năng có sáu mảng ba số; em lấy mảng 1 làm giá trị thứ nhất và mảng 3 làm giá trị thứ hai, theo thứ tự hạng B, A, S. Đã đối chiếu một điểm trong game: Inferno hạng S, kỹ năng ATK mãnh liệt Lv.1 hiện ATK +6% và sát thương CRIT +9%, đúng số thứ ba của hai mảng (2/4/6 và 3/6/9). Giá trị ở các cấp kỹ năng cao hơn chưa kiểm.</div>`;
}
if (W.rules) TABS.mounts = { label: "Thú cưỡi", icon: (r) => (r.kind === "pet" ? img(MI["p" + r.p.id], 32) : r.kind === "set" ? img(MI["g" + r.si + "_0"], 32) : ""), rows: () => MT_ROWS, key: (r) => r.key, title: (r) => r.name, sub: (r) => MT_GROUP[r.kind], text: (r) => r.name + " thú cưỡi riding pet mount", group: (r) => MT_GROUP[r.kind], detail: mtDetail };
$("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
