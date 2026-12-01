// Điền trang Sa Ngã (Corrupted Ranch): thưởng theo giai đoạn. Nguồn: APK 1.415 (bảng fallenRanchReward) và bài chính thức Zendesk "Bảng xác suất Rương trang bị Thú cưỡi".
const RR_FRAG = [["1~10", [316, 317, 318, 293, 297]], ["11~20", [316, 317, 318, 319, 297]], ["21~30", [316, 317, 318, 319, 320]]];
const rrItem = (id) => `<span class="mat">${itemImg(id, 28)} ${link("items", id, (itemById[id] || {}).name || "mã " + id)}</span>`;
const rrSets = () => [0, 1, 2, 3].map((si) => [0, 1, 2].map((k) => (MI["g" + si + "_" + k] ? `<img src="${MI["g" + si + "_" + k]}" alt="" style="image-rendering:pixelated;height:48px;margin-right:4px">` : "")).join("") + `<div class="muted">${esc(MG_SETS[si][0])}</div>`).map((h) => `<div style="display:inline-block;margin:0 14px 8px 0;text-align:center">${h}</div>`).join("");
const RR_CHEST = [["1~10", "72,5%", "27,5%"], ["11~20", "47,5%", "52,5%"], ["21~30", "22,5%", "77,5%"]];
const RR_ITEMS = [
  [670, "Corrupted Airship Ticket", "Cấp thêm một lượt vào Điền trang Sa Ngã (Corrupted Ranch)."],
  [671, "Common Riding Pet Equipment Chest", "Chứa trang bị thú cưỡi hạng B và A; trang bị nhận được mặc ở Trại."],
  [672, "Uncommon Riding Pet Equipment Chest", "Chứa trang bị thú cưỡi hạng B, A và S."],
  [673, "Advanced Riding Pet Equipment Chest", "Chứa trang bị thú cưỡi hạng B, A và S."],
  [674, "Normal Magic Stone", "Vật liệu cường hoá trang bị thú cưỡi hạng B; dùng ở Trại."],
  [675, "Shiny Magic Stone", "Vật liệu cường hoá trang bị thú cưỡi hạng A; dùng ở Trại."],
  [676, "Glittering Magic Stone", "Vật liệu cường hoá trang bị thú cưỡi hạng S; dùng ở Trại."],
];
// Icon hai rương lấy từ ảnh trong bài chính thức (thứ tự trong bài: Hạ Cấp rồi Trung Cấp), hiển thị trực tiếp từ bài, không lưu bản sao.
const rrChestImg = () => { const g = (window.GUIDES || []).find((x) => /Bảng xác suất Rương trang bị Thú cưỡi/.test(x.title)); const u = g ? [...String(g.html).matchAll(/src=.([^"' ]+googleusercontent[^"' ]+)/g)].map((m) => m[1]) : []; return u.length === 2 ? { 671: u[0], 672: u[1] } : {}; };
const rrIco = (id) => { const u = rrChestImg()[id]; return u ? `<img src="${u}" alt="" style="height:36px;vertical-align:middle;margin-right:6px">` : ""; };
function ranchRaidHtml() {
  const stages = [];
  for (let n = 1; n <= 30; n++) { const mid = 27.5 + 2.5 * (n - 1); stages.push([n, mid.toFixed(2).replace(".", ",") + "%", (100 - mid).toFixed(2).replace(".", ",") + "%"]); }
  return `<p>Điền trang Sa Ngã (Corrupted Ranch Purification) có 30 giai đoạn trong bảng game. Phần thưởng theo bảng game gồm mảnh trang bị Hỗn độn hoặc khởi thủy và Rương Trang bị Thú Cưỡi, ghi theo dải giai đoạn. Trong game, cổng vào là Phi thuyền Điền trang Sean, bậc 1, 3 lượt mỗi ngày (quan sát trong game).</p>
    <h3>Mảnh trang bị theo dải giai đoạn (APK, mỗi loại 5 mảnh)</h3>${bTable(["Giai đoạn", "Mảnh nhận được"], RR_FRAG.map(([g, ids]) => [g, ids.map(rrItem).join(" ")]))}
    <h3>Loại rương theo dải giai đoạn (APK)</h3>${bTable(["Giai đoạn", rrIco(671) + "Rương Hạ Cấp (Common)", rrIco(672) + "Rương Trung Cấp (Uncommon)"], RR_CHEST)}
    <div class="note">Bảng APK ghi một tỉ lệ cho cả dải 10 giai đoạn, tương ứng giai đoạn đầu của dải trong bảng chính thức bên dưới (27,5%; 52,5%; 77,5%). Tên Hạ Cấp, Trung Cấp lấy từ bài chính thức; APK ghi Common, Uncommon cho mã vật phẩm 671 và 672, bài chính thức không nói thẳng hai cặp tên này là một.</div>
    <h3>Tỉ lệ rương theo từng giai đoạn (bài chính thức)</h3><div style="columns:2;max-width:560px">${bTable(["Giai đoạn", "Trung Cấp", "Hạ Cấp"], stages)}</div>
    <h3>Vật phẩm liên quan trong bảng vật phẩm (APK, mô tả tiếng Anh)</h3>${bTable(["Mã", "Tên (APK)", "Mô tả"], RR_ITEMS.map((r) => [r[0], rrIco(r[0]) + r[1], r[2]]))}<div class="note">Mã 673 là rương thứ ba. Nội dung: một món trang bị thú cưỡi, hạng B 45%, A 45%, S 10% (bảng ridingPetGearBox, dòng thứ ba, tên Hàn 상급 라이딩 펫 장비상자; hai dòng đầu của bảng này khớp đúng bài chính thức nên dòng thứ ba cùng cách đọc). Cách nhận: bảng fallenRanchReward chỉ có trọng số cho mã 671 và 672, các bảng đã đọc không có dòng nào tham chiếu mã 673 làm phần thưởng, và bài chính thức chỉ có bảng cho Hạ Cấp và Trung Cấp.</div><h3>Trang bị thú cưỡi trong rương</h3><div>${rrSets()}</div><p class="muted">Bảng ridingPetGearBox trong APK liệt kê 4 bộ này, mỗi bộ ba món (móng sắt, yên ngựa, dây cương); hình lấy từ sprite game. Tỉ lệ hạng B, A, S ở bảng ngay dưới là của bài chính thức.</p>${bTable(["Rương", "Hạng B", "Hạng A", "Hạng S"], [["Thú Cưỡi Hạ Cấp", "85%", "15%", "0%"], ["Thú Cưỡi Trung Cấp", "70%", "25%", "5%"], ["Thú Cưỡi Cao Cấp (Advanced, mã 673; chỉ có trong APK)", "45%", "45%", "10%"]])}
    <div class="note">Chỉ rương Trung Cấp có trang bị hạng S. Tỉ lệ rương Trung Cấp tăng 2,5% mỗi giai đoạn và đạt 100% ở giai đoạn 30. Bảng APK còn ghi thêm vật phẩm mã 674 (Normal Magic Stone) ở cả ba dải. Tên tiếng Việt của bộ trang bị thú cưỡi và hạng B, A, S xem mục "Tương tác và gợi ý trang bị thú cưỡi". Nguồn: APK 1.415 (bảng fallenRanchReward, đọc byte thô, tổng trọng số mỗi dải 10.000); Zendesk Evil Hunter, bài "[Mộc Trang Sa ngã] Bảng xác suất Rương trang bị Thú cưỡi". Tỉ lệ client không chứng minh tỉ lệ thật ở server.</div>`;
}
if (TABS.mounts) {
  const rowsR = TABS.mounts.rows, detailR = TABS.mounts.detail;
  TABS.mounts.rows = () => { const r = rowsR(); const i = r.findIndex((x) => x.key === "guide2"); r.splice(i + 1, 0, { kind: "guide", key: "ranchraid", name: "Điền trang Sa Ngã: thưởng và tỉ lệ rương theo giai đoạn" }); return r; };
  TABS.mounts.detail = (r) => (r.kind === "guide" && r.key === "ranchraid" ? `<h2>${esc(r.name)}</h2>${ranchRaidHtml()}` : detailR(r));
}
