// Tab "Hệ thống mới": di vật, phòng thủ tiền đồn, tháp, Địa ngục, phước lành Chief (dữ liệu W.systems).
const SYS = W.systems;
const iname = (i) => { const m = itemById[i.id]; return esc(m ? m.name : i.name || `mã ${i.id}`); };
const iicon = (i) => (IC.items[i.id] ? `${itemImg(i.id, 24)} ` : "");
const levels = (arr) => arr.map((v) => `<td>${num(v)}</td>`).join("");
const KO_TERM = [["전체 공격력", "Tổng ATK"], ["전체 방어력", "Tổng DEF"], ["공격속도", "Tốc đánh"], ["치명타 확률", "Tỉ lệ chí mạng"],
  ["이동속도", "Tốc chạy"], ["회피력", "Né"], ["영장류", "Quái Nhân"], ["악마류", "Quỷ"], ["언데드류", "Xác Sống"], ["동물류", "Thú"],
  ["데미지", "sát thương"], ["증가", "tăng"], ["감소", "giảm"], ["확률", "xác suất"]];
const phText = (s) => String(s || "").replace(/<\/?color[^>]*>/g, "").replace(/firstValue/g, "X").replace(/secondValue/g, "Y").replace(/keepTime/g, "T").replace(/valueTime/g, "T2").replace(/valueCount/g, "N");
const koGloss = (s) => KO_TERM.reduce((t, [k, v]) => t.replaceAll(k, v), s).replace("value", "X");
const LINE = { 얼음: "Băng", 저주: "Nguyền rủa", 생산: "Sản xuất", 용암: "Dung nham", 힐: "Hồi máu", 분노: "Cuồng nộ", 폭발: "Nổ", 영혼: "Linh hồn", 함정: "Bẫy" };

function relicsHtml() {
  const rows = SYS.relics.map((r) => `<details><summary>${img(IC.relics[r.idx], 32)} <b>${esc(r.vi || r.en)}</b> <span class="muted">${esc(r.en)}, ${esc(r.ko)}: ${esc(r.effect || "chưa rõ hiệu ứng")}</span></summary>
    <table><tr><th>Cấp</th>${r.A.map((_, k) => `<th>${k + 1}</th>`).join("")}</tr>
    <tr><td>Bonus (%)</td>${r.A.map((v) => `<td>${num(v / 100)}</td>`).join("")}</tr>
    <tr><td>Tổng di vật cần có</td>${levels(r.B)}</tr></table></details>`).join("");
  return `<h2>Di vật (relic)</h2><div class="muted">${SYS.relics.length} di vật, mỗi cái tối đa ${SYS.relics[0].maxLevel} cấp, tỉ lệ nhận 1/30 mỗi loại</div>${rows}
    <div class="note">Bonus (%) = dãy A trong file game chia 100. Em đối chiếu 30/30 di vật với bảng chính thức "[Di vật] Xác suất thu thập và Hiệu ứng Buff" trong tab Hướng dẫn chính thức, khớp hết. "Tổng di vật cần có" là dãy B: cấp 2 cần 10 cái, cấp 3 cần 25, … cấp 10 cần 270 (bài chính thức: mỗi cấp cần thêm 10, 15, 20, … 50 cái; cái thừa đổi được 5 Relic Token). Hiệu ứng lấy từ nhãn Hàn của shop cao cấp. Dãy C (0, 100, 300, 900, …, gấp 3 mỗi cấp) chưa có nhãn nên không hiển thị.</div>`;
}

function stagesHtml() {
  const frag = Object.fromEntries(SYS.hellFragments.map((f, k) => [k, f.amount]));
  const rows = SYS.stageRewards.map((r, k) => `<details><summary><b>${esc(SYS.stages.vi[k] || r.ko)}</b> <span class="muted">${esc(SYS.stages.en[k] || "")}, mảnh Địa ngục: ${num(frag[k] ?? 0)}</span></summary>
    <h3>Thưởng khi clear</h3><table><tr><th>Vật phẩm</th><th>Số lượng</th><th>Xác suất (thô)</th></tr>${r.items.map((i) => `<tr><td>${iicon(i)}${iname(i)}</td><td>${num(i.qty)}</td><td>${num(i.prob)}</td></tr>`).join("")}</table>
    ${wavesHtml(k + 1)}</details>`).join("");
  return `<h2>Phòng thủ tiền đồn (Outpost Defense)</h2><div class="muted">9 màn, quái theo wave, thưởng khi clear</div>${rows}
    <div class="note">"Xác suất (thô)": 10000 ở mọi dòng, có thể là 100% nhưng bảng không ghi đơn vị. Mã 751 không có trong bảng vật phẩm. Tên quái dịch từ bảng quái (nameKo); tên không có trong bảng đó là dịch sát chữ Hàn. Hậu tố (슈부), (카부), (어부) giữ nguyên, chưa rõ nghĩa.</div>`;
}

function wavesHtml(stage) {
  const st = SYS.teamWaves.find((x) => x.stage === stage);
  if (!st) return "";
  return `<h3>Đội quái theo wave (${st.teams.length} đội)</h3>` + st.teams.map((t) => `<details><summary>Đội ${t.team} (${t.waves.length} wave)</summary>
    <table><tr><th>Wave</th><th style="text-align:left">Quái</th></tr>${t.waves.map((w) => `<tr><td>${w.wave}</td><td style="text-align:left">${esc(w.mobs)}</td></tr>`).join("")}</table></details>`).join("");
}

function towersHtml() {
  const byName = {};
  SYS.towers.forEach((t) => (byName[t.name] ||= []).push(t.desc));
  const rows = Object.entries(byName).map(([n, d]) => {
    const line = (d[0].match(/^(\S+) 계열/) || [])[1];
    const ids = SYS.towers.map((t, k) => (t.name === n ? k : -1)).filter((k) => k >= 0);
    return `<tr><td>${ids.map((k) => img(IC.towers[k], 48)).join(" ")}</td><td>${esc(n)}</td><td style="text-align:left">${LINE[line] ? `Dòng ${LINE[line]} (${esc(line)})` : esc(d[0])}</td><td>${d.length > 1 ? "C, B, A, S" : "—"}</td></tr>`;
  }).join("");
  const sk = SYS.towerSkills.map((s) => `<tr><td style="text-align:left"><b>${esc(s.vi[0])}</b><div class="muted">${esc(s.en[0])}</div></td><td style="text-align:left">${esc(phText(s.vi[1]))}<div class="muted">${esc(phText(s.vi[2]))}</div></td></tr>`).join("");
  return `<h2>Tháp (tower)</h2><div class="muted">${SYS.towers.length} dòng tháp: 9 dòng × 4 hạng và tháp Ascension</div>
    <table><tr><th>Hình (C, B, A, S)</th><th>Tên Hàn</th><th>Dòng</th><th>Hạng</th></tr>${rows}</table>
    <h3>Kỹ năng tháp (${SYS.towerSkills.length})</h3><table><tr><th>Tên</th><th>Mô tả (tiếng Việt của game)</th></tr>${sk}</table>
    <div class="note">Tên tháp là chữ Hàn trong file; game chưa có bản dịch cho tên tháp. Chưa nối được tháp nào dùng kỹ năng nào, vì cột liên kết trong bảng không có nhãn. X, Y, T, T2, N trong mô tả là chỗ game điền số theo cấp tháp (firstValue, secondValue, thời gian...); bảng số theo cấp chưa đọc được.</div>`;
}

function hellHtml() {
  const shop = SYS.hellShop.map((s) => `<tr><td>${iicon(s.item)}${iname(s.item)}</td><td style="text-align:left">${esc(s.ko)}</td><td>${num(s.A)}</td><td>${num(s.B)}</td><td>${num(s.C)}</td></tr>`).join("");
  const stk = (t) => (t.stack ? (/not/i.test(t.stack) || /không/i.test(t.stack) ? "Không cộng dồn" : "Cộng dồn") : "—");
  const tp = SYS.tempering.filter((t) => t.A).map((t) => `<tr><td style="text-align:left">${esc(t.vi || koGloss(t.ko))}<div class="muted">${esc(t.ko.replace(/value/g, "N"))}</div></td><td>${stk(t)}</td>
    <td>${num(t.A[0] / 100)}%</td><td>${t.B[0]}–${t.C[0]}</td><td>${t.B[1]}–${t.C[1]}</td></tr>`).join("");
  return `<h2>Địa ngục (Hell)</h2><h3>Shop mảnh Địa ngục (${SYS.hellShop.length})</h3>
    <table><tr><th>Vật phẩm</th><th>Tên Hàn</th><th>A</th><th>B</th><th>C</th></tr>${shop}</table>
    <div class="note">Cột A, B, C đọc đúng giá trị nhưng bảng không ghi nhãn (không biết đâu là giá, đâu là giới hạn mua). Mảnh Địa ngục (Hell Fragment, mã 372) lấy từ thưởng phòng thủ tiền đồn, xem mục đó.</div>
    <h3>Tôi luyện lửa Địa ngục: danh sách option (${SYS.tempering.length})</h3>
    <table><tr><th>Option</th><th>Cộng dồn</th><th>Xác suất</th><th>Khoảng (trang bị SSS)</th><th>Khoảng (trang bị L)</th></tr>${tp}</table>
    <div class="note">Cột xác suất và hai khoảng giá trị: đã đối chiếu ${SYS.tempering.filter((t) => t.stack).length} option với bảng chính thức "Bảng Thuộc Tính Tôi Rèn Hỏa Ngục", khớp số từng dòng, nên dãy A/100 = xác suất, B và C = cận dưới và cận trên (SSS rồi L). Các option còn lại (hiệu ứng đặc biệt) dùng cùng quy ước nhưng bảng chính thức không liệt kê, tên dịch sát từ chữ Hàn và để câu gốc bên dưới. Chữ "X" là chỗ game điền số.</div>`;
}

function blessingHtml() {
  return `<h2>Phước lành của Chief</h2><div class="muted">${SYS.chiefBlessing.length} dòng, áp dụng ở Thuộc địa, Tử địa, Ma giới (tên vùng theo bản dịch Việt của game)</div>
    <table><tr><th style="text-align:left">Mô tả (tiếng Việt của game)</th></tr>${SYS.chiefBlessing.map((b) => `<tr><td style="text-align:left">${esc(phText(b.vi))}<div class="muted">${esc(phText(b.en))}</div></td></tr>`).join("")}</table>
    <div class="note">X là chỗ game điền số (bảng có số nhưng chưa có nguồn nối từng dòng với đúng số). Bảng này có thêm các cột số không ghi nhãn nên wiki chưa hiển thị mức tăng theo cấp.</div>`;
}

function worldBossHtml() {
  const boxes = SYS.worldBoss.map((b) => `<h3>${esc(b.group)} <span class="muted">(${esc(b.ko)})</span></h3><table><tr><th>Phần thưởng</th><th>Xác suất</th></tr>
    ${b.rewards.map((r) => `<tr><td>${r.source === "met_global" ? iicon({ id: r.id }) : ""}${esc(r.source === "met_global" ? ((itemById[r.id] || {}).name || r.name) : r.name)}</td><td>${num(r.pct)}%</td></tr>`).join("")}</table>`).join("");
  const honor = SYS.honor.map((h) => `<tr><td>${esc(h.name)}</td><td>${num(h.cost)}</td></tr>`).join("");
  return `<h2>World Boss và shop danh dự PvP</h2><div class="muted">Hộp thưởng World Boss: 4 boss, trọng số cộng đúng 10000 (= 100%)</div>${boxes}
    <div class="note">Mỗi hộp gần như luôn ra tinh chất của boss (~99%). Nguyên liệu này là thứ chế các vũ khí World Boss (Venom từ tinh chất Hydra, Darkness từ tinh chất Lich Lord, Glacial từ Yeti King, Blaze từ Lava Dragon, xem công thức ở tab Trang bị). Phần còn lại là vật phẩm hiếm 0,01% và trang phục 0,5%. Dữ liệu đọc từ file game, không phải từ server.</div>
    <h3>Shop danh dự (PvP)</h3><table><tr><th>Phần thưởng</th><th>Điểm danh dự</th></tr>${honor}</table>
    <div class="note">Shop danh dự chỉ bán trang phục, cánh và huy chương, không có trang bị chiến đấu.</div>`;
}

const SYS_SECTIONS = [
  { id: "relic", t: "Di vật", n: () => SYS.relics.length, html: relicsHtml }, { id: "stage", t: "Phòng thủ tiền đồn", n: () => SYS.stageRewards.length, html: stagesHtml },
  { id: "tower", t: "Tháp và kỹ năng tháp", n: () => SYS.towers.length, html: towersHtml }, { id: "hell", t: "Địa ngục", n: () => SYS.hellShop.length + SYS.tempering.length, html: hellHtml },
  { id: "wb", t: "World Boss và PvP", n: () => SYS.worldBoss.length + SYS.honor.length, html: worldBossHtml }, { id: "bless", t: "Phước lành Chief", n: () => SYS.chiefBlessing.length, html: blessingHtml }];
