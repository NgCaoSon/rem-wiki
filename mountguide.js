// Mục "Tương tác và gợi ý trang bị thú cưỡi" trong tab Thú cưỡi. Số option lấy từ APK (ridingPetGearOption, ridingPetGear);
// gợi ý theo lớp lấy từ slide cộng đồng (Discord Chiến Thần Hội, Uyển Nhi Tương Tư, 1/7/2025 và 3/7/2025), ghi nguồn ở từng phần.
const MG_SETS = [["Lữ đoàn Thép", "xám", 9, 10, 11], ["Thợ săn Hèn hạ", "tím", 12, 13, 14], ["Lời nguyền Sa Ngã", "đỏ", 15, 16, 17], ["Kết nối Thần Thánh", "cam", 18, 19, 20]];
const MG_LV = [ // [slot, cấp, mã option]
  [0, "Lv.5", 5], [0, "Lv.10", 0], [0, "Lv.20", 6], [1, "Lv.5", 4], [1, "Lv.10", 1], [1, "Lv.20", 3], [2, "Lv.5", 7], [2, "Lv.10", 2], [2, "Lv.20", 8]];
const MG_BASE = ["Tốc độ di chuyển", "Sát thương phải nhận giảm", "ATK"];
const MG_SLOT = ["Móng sắt", "Yên ngựa", "Dây cương"];
// [nhóm, lớp, móng, yên, dây] bằng tên bộ rút gọn (X = Thép, H = Hèn hạ, S = Sa Ngã, T = Thần Thánh)
const MG_REC = [
  ["Tanker", "DarkLord (PVE)", "S", "X", "H hoặc X"], ["Tanker", "DarkGuard (PVE)", "X", "X", "S"], ["Tanker", "Guardian (PVP)", "T", "H", "H hoặc X"], ["Tanker", "DarkLord (PVP)", "S", "H", "H hoặc X"], ["Tanker", "Barbarian (PVE)", "X", "T hoặc H", "T"],
  ["Carry PvP", "SwordSaint", "X", "S", "X"], ["Carry PvP", "Conjuror", "H", "H", "X"], ["Carry PvP", "Illusionist", "H", "H", "X"], ["Carry PvP", "Executor", "X", "H", "X"], ["Carry PvP", "Minstrel", "T", "H", "X (học Phoenix: S)"], ["Carry PvP", "Scout", "H", "H", "X"],
  ["Carry PvE", "SwordSaint (Boss)", "X", "S", "X"], ["Carry PvE", "Destroy", "X", "X hoặc H", "X"], ["Carry PvE", "Conjuror", "H", "H", "X"], ["Carry PvE", "Inquisitor", "X", "X hoặc H", "X"], ["Carry PvE", "ArcaneArcher (Boss)", "H", "S", "X"]];
const MG_KEY = { X: "Lữ đoàn Thép", H: "Thợ săn Hèn hạ", S: "Lời nguyền Sa Ngã", T: "Kết nối Thần Thánh" };
const mgOpt = (id) => { const o = (MT.options || []).find((x) => x.id === id); return o ? o.desc.replace("x%", `${o.vals[0]}%`) : ""; };
const mgName = (s) => s.replace(/[XHST]/g, (m) => MG_KEY[m]);
function mountGuideHtml() {
  const sets = MG_SETS.map(([n, c, a, b, d], si) => [`${[0, 1, 2].map((k) => (MI["g" + si + "_" + k] ? `<img src="${MI["g" + si + "_" + k]}" alt="" style="image-rendering:pixelated;height:34px;vertical-align:middle">` : "")).join("")} <b>${n}</b> (${c} trong slide)`, mgOpt(a), mgOpt(b), mgOpt(d)]);
  const gv = (slot) => (MT.gear.find((g) => g.slot === slot && g.lv === 0) || {}).val;
  const lv = MG_LV.map(([s, l, id]) => { const o = (MT.options || []).find((x) => x.id === id); return [MG_SLOT[s], l, o.vi, o.vals.map((v) => v + "%").join(" / ")]; });
  const SLIDE_BASE = ["10 / 20 / 30%", "2 / 4 / 6%", "4 / 8 / 12%"];
  const base = [0, 1, 2].map((s) => { const v = MT.gear.filter((g) => g.slot === s && g.set === MG_SETS[0][2 + s]).map((g) => g.val); return [MG_SLOT[s], MG_BASE[s], v.join(" / "), SLIDE_BASE[s]]; });
  return `<p>Trang bị thú cưỡi có ba món (móng sắt, yên ngựa, dây cương), bốn bộ, ba hạng B, A, S. Mỗi món có thuộc tính cơ bản, bốn mốc cường hoá Lv.5, 10, 15, 20, và dòng đặc biệt của bộ mở ở Lv.15. Mọi số dưới đây lấy từ APK; tên màu và gợi ý theo lớp lấy từ slide cộng đồng.</p>
    <h3>Dòng đặc biệt của từng bộ (mở ở cường hoá Lv.15)</h3>${bTable(["Bộ", "Móng sắt", "Yên ngựa", "Dây cương"], sets)}
    <div class="note">Điều kiện nằm sẵn trong câu: "kẻ địch bị giảm tốc", "khi không bị bất động", "đồng minh xung quanh", "hiệu ứng khiên và hồi máu". Dòng đặc biệt mang chữ "tăng mạnh" là khuếch đại, khác với "tăng" thường (xem mục "Khái niệm" ở tab Cân bằng). Nguồn: APK 1.415 (option 9 đến 20), nối màu với bộ bằng nội dung hiệu ứng ở slide Chiến Thần Hội.</div>
    <h3>Thuộc tính cơ bản (theo hạng B / A / S)</h3>${bTable(["Món", "Thuộc tính", "Giá trị trong bảng gear (APK)", "Giá trị ghi trên slide"], base)}
    <div class="note">Cột bảng gear lấy từ APK (ridingPetGear); cột slide lấy từ slide Chiến Thần Hội (Uyển Nhi Tương Tư, 1/7/2025).</div>
    <h3>Mốc cường hoá Lv.5, 10, 20 (cùng cho cả bốn bộ; theo hạng B / A / S)</h3>${bTable(["Món", "Mốc", "Thuộc tính", "Giá trị"], lv)}
    <p class="muted">Nguồn: APK 1.415 (ridingPetGearOption), gán mốc theo slide Chiến Thần Hội; ba giá trị ở mỗi dòng khớp từng chữ.</p>
    <h3>Dây cương Kết nối Thần Thánh và Giáp Băng của DarkLord</h3>
    <p>Dây cương Kết nối Thần Thánh (APK, option 20): "ATK của đồng minh xung quanh tăng mạnh 10%". Giáp Băng (APK, kỹ năng thợ săn): "Kẻ địch tấn công Thợ săn trong 7 Giây bị giảm 30~50% Tốc độ tấn công trong 5 Giây". Dữ liệu và các tài liệu đã đọc không ghi quan hệ giữa hai thứ này.</p>
    <p>Bộ Thợ săn Hèn hạ (APK, option 12 đến 14) có điều kiện "kẻ địch trong trạng thái bị giảm tốc": móng +10% sát thương lên kẻ địch đang bị giảm tốc, yên giảm 15% sát thương nhận từ kẻ địch đang bị giảm tốc, dây cương 25% khi tấn công thường làm tốc độ tấn công của địch giảm 50% trong 3 giây. Tài liệu đã đọc không nói "giảm tốc độ tấn công" của Giáp Băng có thuộc "trạng thái bị giảm tốc" hay không.</p>
    <p>Bộ Lời nguyền Sa Ngã (APK, option 15 đến 17): móng "Hiệu ứng CC giảm ATK của địch tăng mạnh 30%", dây cương "Hiệu ứng CC tăng sát thương nhận vào của địch tăng mạnh 20%". Kỹ năng DarkLord (APK): Polymorph giảm ATK địch xung quanh [13,4% - 25%]; Dark Weapon làm địch nhận thêm [3,3% - 12%] sát thương trong 4 giây khi dùng Ánh Sáng Thần. Slide Chiến Thần Hội khuyên móng đỏ cho DarkLord PVE.</p>
    <h3>Gợi ý theo lớp (slide cộng đồng, đã đọc ngược màu icon về tên bộ)</h3>${bTable(["Nhóm", "Lớp", "Móng sắt", "Yên ngựa", "Dây cương"], MG_REC.map(([g, c, a, b, d]) => [g, c, mgName(a), mgName(b), mgName(d)]))}
    <div class="note">Ô có hai bộ nghĩa là chọn một trong hai. Tên bộ đọc từ màu icon trong slide, nối bằng hiệu ứng ghi cạnh icon ở slide tổng quan. Nguồn: slide Uyển Nhi Tương Tư, 3/7/2025, không có số đo kèm theo.</div>
    <h3>Ảnh slide gốc</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${["tanker", "carry-pvp", "carry-pve"].map((k) => `<a href="img/community/cths-mount-${k}.png" target="_blank"><img src="img/community/cths-mount-${k}.png" alt="Gợi ý trang bị thú cưỡi: ${k}" style="width:260px;border:1px solid var(--line);border-radius:6px"></a>`).join("")}</div>`;
}
if (TABS.mounts) {
  const rowsM = TABS.mounts.rows, detailM = TABS.mounts.detail;
  MT_GROUP.guide = "Hướng dẫn";
  TABS.mounts.rows = () => [{ kind: "guide", key: "guide1", name: "Tương tác và gợi ý trang bị thú cưỡi" }, ...rowsM()];
  TABS.mounts.detail = (r) => (r.kind === "guide" ? `<h2>${esc(r.name)}</h2>${mountGuideHtml()}` : detailM(r));
}

// Trại Sean (Ranch) và thú cưỡi: nguồn bài chính thức "Riding Pet" và "Riding Pet Summon Rates" (Zendesk, tiếng Anh), bản tiếng Việt dịch lại từ bài đó.
const PET_TIER = { 2: ["S", "var(--tier-s)", 1.25, "Đá Phát Triển Lấp Lánh", "Đá Phát Triển Lấp Lánh ×1, Tinh Thể Linh Hồn ×10", ["var(--pet-s-1)", "var(--pet-s-2)"]], 1: ["A", "var(--tier-a)", 5, "Đá Phát Triển Sáng", "Đá Phát Triển Sáng ×1, Tinh Thể Linh Hồn ×3", ["var(--pet-a-1)", "var(--pet-a-2)"]], 0: ["B", "var(--tier-b)", 6.5, "Đá Phát Triển Thường", "Đá Phát Triển Thường ×1, Tinh Thể Linh Hồn ×1", ["var(--pet-b-1)", "var(--pet-b-2)"]] };
const PET_SKILL = [["Tấn công mãnh liệt (Fierce Attack)", "ATK +2/4/6% đến +10/20/30%; sát thương CRIT +3/6/9% đến +15/30/45%"], ["Phòng thủ kiên cố (Steadfast Defense)", "HP +2/4/6% đến +10/20/30%; sát thương nhận giảm 1/2/3% đến 5/10/15%"], ["Vận may rực rỡ (Glittering Luck)", "thêm nguyên liệu 10/15/20% đến 50/75/100%; nguyên liệu cao cấp thêm 2/6/10% đến 10/30/50%"]];
const PET_TRAIT = [["Chuyển động nhanh (Swift Motion)", "né đòn địch 5,75% đến 20% (tính riêng, không phụ thuộc né của hunter)"], ["Dũng cảm (Bravery)", "ATK +3,35% đến 10%"], ["Bền bỉ (Toughness)", "HP +4,4% đến 12%"], ["Khát máu (Bloodthirst)", "hút máu 5,5% đến 15% sát thương gây ra"], ["May mắn (Fortunate)", "21,5% đến 50% cơ hội nhận thêm 100% nguyên liệu"], ["Nhẫn nại (Endurance)", "giảm 8,6% đến 20% tiêu hao no đủ, tâm trạng, thể lực"]];
const PET_CARD_CSS = ""; // kiểu thẻ thú cưỡi ở game.css
function petCardHtml(r) {
  const p = r.p, t = PET_TIER[p.grade] || PET_TIER[0], im = MI["p" + p.id];
  return `${PET_CARD_CSS}<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><div class="pcard" style="--pc:${t[1]};--bg1:${t[5][0]};--bg2:${t[5][1]}">
    <div class="nm">${esc(p.vi)}<b>${t[0]}</b></div>
    <div class="spr">${im ? `<img src="${im}" alt="">` : ""}</div><div class="strip">Đang cưỡi / Cưỡi</div>
    <div class="bars" title="Ba vạch = cấp độ của móng sắt, yên ngựa, dây cương đang mang (xanh B, tím A, cam S)"><span class="off"></span><span class="off"></span><span class="off"></span></div>
  </div>
    <div style="flex:1;min-width:260px"><div class="muted">${esc(p.ko)}</div><ul class="g-lines" style="max-width:420px"><li class="fixed">Hạng ${t[0]} bẩm sinh; tỉ lệ triệu hồi ${String(t[2]).replace(".", ",")}% mỗi con.</li>
      <li class="fixed">Cưỡi: tốc độ di chuyển của hunter +30%, kèm kỹ năng và đặc tính của thú (bài "Riding Pet").</li><li class="rand">Mỗi thú có một trong ba kỹ năng và một trong sáu đặc tính (bài "Riding Pet Summon Rates"); khoảng giá trị ở mục Trại Sean.</li></ul>
      <div class="muted">Phát triển: tốn ${t[3]}. Thả thú: nhận ${t[4]}. Nguồn: bài chính thức "Riding Pet" và "Riding Pet Summon Rates" (Zendesk).</div></div></div>
    <div class="note">Thẻ bên trái dựng theo màn "Thông tin Thú cưỡi" (ảnh chụp ở mục Trại Sean), chỉ giữ phần đã xác nhận: tên và hạng, hình thú, dải "Đang cưỡi". Màu nền thẻ theo hạng của thú (người chơi xác nhận); riêng màu nền hạng B chưa có ảnh nên để xám trung tính. Ba vạch dưới dải "Đang cưỡi" là cấp độ ba món trang bị thú cưỡi đang mang (xanh B, tím A, cam S; người chơi xác nhận), nên thẻ chung này để vạch xám vì mỗi thú mang trang bị khác nhau.</div>`;
}
function petRanchHtml() {
  return `<p>Mở Trại Sean sau khi độ khó làng đạt Nightmare (qua NPC Ranch Keeper Sean). Giữ nút thông tin Trại hoặc ảnh thu nhỏ của thú để mở cửa sổ thông tin thú cưỡi; lên và xuống thú từ cửa sổ đó (xuống cũng làm được từ cửa sổ thông tin hunter).</p>
    <h3>Triệu hồi</h3><p>Dùng Trứng Lấp Lánh (1 trứng cho 1 lần). Hết trứng thì tốn 50 Gem cho 1 lần. Xác suất theo hạng: S 5% (Leo, Inferno, Pinia, Blubee, mỗi con 1,25%), A 30% (Pyro, Tucan, Grizzly, Gray, Dun Dun, Wang Wang, mỗi con 5%), B 65% (Goose, Pony, Sommy, Smoky, Mashybara, Toto, Dotty, Kiwi, Seedshrew, Daisy, mỗi con 6,5%). Trứng và Gem cho xác suất như nhau. Mỗi thú có một trong ba kỹ năng (mỗi loại 33,33%) và một trong sáu đặc tính (mỗi loại 16,67%).</p>
    <h3>Kỹ năng (hạng B / A / S, từ cấp 1 đến cấp tối đa)</h3>${bTable(["Kỹ năng", "Hiệu quả"], PET_SKILL)}
    <h3>Đặc tính (từ Lv.1 đến Lv.20)</h3>${bTable(["Đặc tính", "Hiệu quả"], PET_TRAIT)}
    <h3>Phát triển và nâng cấp</h3><ul><li>Thú mới có 1 sao, tối đa 5 sao. Lên 2, 3, 4, 5 sao tốn 1, 2, 4, 8 Đá Phát Triển; loại đá theo hạng bẩm sinh (S Lấp Lánh, A Sáng, B Thường). Hết sao thì cấp kỹ năng tăng.</li><li>Đặc tính bắt đầu Lv.1, lên tối đa Lv.20 bằng Tinh Thể Linh Hồn; số tinh thể cần tăng theo cấp.</li><li>Thả thú: thú biến mất khỏi làng, trả Đá Phát Triển và Tinh Thể Linh Hồn (S: Đá Lấp Lánh ×1, Tinh Thể ×10; A: Đá Sáng ×1, Tinh Thể ×3; B: Đá Thường ×1, Tinh Thể ×1); vật phẩm đã dùng để phát triển và nâng đặc tính cũng được trả lại.</li><li>Xưởng của Sean (chạm NPC Ranch Keeper Sean trong Trại): chế Tinh Thể Linh Hồn từ Đá Phát Triển (1 / 3 / 10 tinh thể cho Đá Thường / Sáng / Lấp Lánh); 30 Tinh Thể Linh Hồn chế được 1 Trứng Lấp Lánh.</li></ul>
    <h3>Màn "Thông tin Thú cưỡi" trong game</h3><a href="img/game/pet-info.png" target="_blank"><img src="img/game/pet-info.png" alt="Màn Thông tin Thú cưỡi trong game" style="max-width:360px;border:1px solid var(--line);border-radius:6px"></a><ul><li>Mỗi thú là một thẻ: tên kèm hạng, hình thú, dải "Đang Cưỡi" cho thú đang được hunter cưỡi.</li><li>Dưới dải là ba vạch màu nhỏ: cấp độ ba món trang bị thú cưỡi đang mang (xanh B, tím A, cam S; người chơi xác nhận). Trong ảnh còn hai ô kèm cấp; chưa có nguồn nói rõ ô nào là gì nên wiki không giải thích.</li><li>Dòng chữ cuối màn: có thể quản lý Cưỡi thú và cấp độ đặc tính tại cửa sổ Thông tin chi tiết Thú cưỡi.</li></ul><div class="note">Ảnh chụp từ tài khoản của người chơi. Màu nền thẻ theo hạng của thú (S, A, B). Ba vạch màu dưới chữ "Đang Cưỡi" là cấp độ của ba món trang bị thú cưỡi (người chơi xác nhận).</div>`;
}
if (TABS.mounts) {
  const rowsP = TABS.mounts.rows, detailP = TABS.mounts.detail;
  TABS.mounts.rows = () => { const r = rowsP(); return [r[0], { kind: "guide", key: "guide2", name: "Trại Sean: triệu hồi, kỹ năng, đặc tính, phát triển" }, ...r.slice(1)]; };
  TABS.mounts.detail = (r) => (r.kind === "guide" && r.key === "guide2" ? `<h2>${esc(r.name)}</h2>${typeof WCARD_CSS === "string" ? WCARD_CSS : ""}${petRanchHtml()}` : r.kind === "pet" ? `${typeof WCARD_CSS === "string" ? WCARD_CSS : ""}${petCardHtml(r)}` : detailP(r));
}
