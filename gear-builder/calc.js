// Hai máy tính bên cạnh bảng đếm dòng: hút máu (găng Bloodfist bị trừ) và tốc chạy (cách cộng theo trang HwiHuang, nguồn Chú Phan Văn Viên).
window.GBK = (() => {
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (v, d) => (v === "" || v == null || isNaN(+v) ? d : +v);
  const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString("vi-VN");
  const SEL = (id, cur, opts) => `<select data-calc="${id}">${opts.map(([v, t]) => `<option value="${v}"${String(cur) === String(v) ? " selected" : ""}>${t}</option>`).join("")}</select>`;
  const NUMIN = (id, cur, ph, max) => `<input type="number" data-calc="${id}" min="0" ${max ? `max="${max}"` : ""} value="${cur === "" || cur == null ? "" : cur}" placeholder="${ph || ""}">`;
  const YN = (id, cur, v) => SEL(id, cur, [[0, "Không"], [v, `Có (+${v})`]]);
  const row = (label, ctl, note) => `<tr><td>${label}${note ? `<div class="hint">${note}</div>` : ""}</td><td>${ctl}</td></tr>`;

  function lifesteal(S, c) {
    const x = c.lifesteal || { min: 0, val: 0, max: 0, stoneVal: 0, noRange: 0, noVal: 0 }, K = S.calc;
    const bf = Object.values(S.slots).some((sl) => /bloodfist/i.test(`${sl.gear} ${sl.name}`));
    const pen = bf && !K.bfOff ? num(K.bfPen, 50) : 0, extra = num(K.lsExtra, 0), goal = num(K.lsGoal, 0);
    const mm = (v) => v + x.stoneVal + extra - pen;
    const lo = mm(x.min), cur = mm(x.val), hi = mm(x.max);
    const fmt = (v) => (v < 0 ? `<span class="down">${f1(v)}</span>` : f1(v));
    return `<h2>Hút máu</h2>
      <table class="gb-table calc"><tr><th>Nguồn</th><th>Giá trị (%)</th></tr>
      <tr><td>Dòng hút máu trên đồ (Min / Hiện / Max)</td><td class="n">${x.max ? f1(x.min) : "-"} / ${f1(x.val)} / ${x.max ? f1(x.max) : "-"}</td></tr>
      <tr><td>Dòng đá hút máu</td><td class="n">${f1(x.stoneVal)}</td></tr>
      ${row("Hút máu ngoài đồ", NUMIN("lsExtra", K.lsExtra, "0"), "Thú cưỡi Khát máu, rune... tự nhập")}
      ${row(`Găng Bloodfist ${bf ? "(đang mang)" : "(chưa có trong build)"}`, bf ? `<label class="chk-in"><input type="checkbox" data-calc="bfOn"${K.bfOff ? "" : " checked"}> trừ</label> ${NUMIN("bfPen", K.bfPen, "50")}` : "-", "Sir nêu: găng máu bị −50% hút máu; em trừ thẳng 50 điểm %, chưa kiểm trong game")}
      ${row("Mục tiêu hút máu", NUMIN("lsGoal", K.lsGoal, "vd 30"))}</table>
      <p class="big">Tổng hút máu: ${x.max ? `<b>${fmt(lo)}</b> / ` : ""}<b>${fmt(cur)}</b>${x.max ? ` / <b>${fmt(hi)}</b>` : ""} % <span class="hint">(Min / Hiện / Max)</span></p>
      ${cur < 0 ? `<p class="warn">Hiện đang âm: không hút được máu, cần thêm ${f1(-cur)}% để hoà vốn.</p>` : ""}
      ${goal > 0 ? `<p class="${cur >= goal ? "st-ok" : "st-miss"}">Mục tiêu ${goal}%: ${cur >= goal ? "đủ" : `thiếu ${f1(goal - cur)}% (nếu kế thừa max: ${hi >= goal ? "đủ" : `vẫn thiếu ${f1(goal - hi)}%`})`}</p>` : ""}`;
  }

  function wind(S) {
    const b = S.slots.boot, m = /khuếch đại ATK một lượng bằng ([0-9]+) \[[0-9]+~[0-9]+\]%.*giới hạn ([0-9]+)%/.exec(b.uniq || "");
    const isWind = /greaves of wind/i.test(b.gear || "") || !!m || /Quần Giáp Của Gió/.test(b.name || "");
    const abyssCap = (b.type || "").startsWith("abyss") || /Chính|Truthful/.test(b.name + b.gear);
    return { isWind, v: b.uVal != null && isWind ? b.uVal : m ? +m[1] : 10, cap: m ? +m[2] : abyssCap ? 40 : 30 };
  }
  const moveFixed = (S) => { const K = S.calc; return num(K.mvRank, 0) + num(K.mvBuild, 0) + num(K.mvCostume, 40) + num(K.mvWings, 0) + num(K.mvSeal, 20) + num(K.mvMount, 30) + num(K.mvSecret, 0) + num(K.mvRune, 0) + num(K.mvExtra, 0) + [0, 15, 30, 45][S.mountRank || 0] + ({ fast: 10, hero: 7 }[S.trait] || 0) + num(K.mvIce, 0) + num(K.mvDemon, 0); };
  // Tốc chạy từ trang bị: tự cộng dòng trên đồ, hoặc nhập tay một số (đỡ phải chọn đủ 7 ô)
  const moveGear = (S, c) => { const x = c.move || { min: 0, val: 0, max: 0 }; if (S.calc.mvGearMode === 1) { const m = num(S.calc.mvGear, 0); return { min: m, val: m, max: m, manual: true }; } return { min: x.min, val: x.val, max: x.max, manual: false }; };
  function movespeed(S, c) {
    const K = S.calc, x = moveGear(S, c), w = wind(S), tri = !x.manual && x.max > 0;
    const fixed = moveFixed(S); // dòng đá tốc di chuyển không tính: rune dễ đổi, nhập ở ô Rune
    const lo = fixed + x.min, cur = fixed + x.val, hi = fixed + x.max;
    const v = num(K.windV, w.v), cap = num(K.windCap, w.cap);
    const atk = (s) => Math.min(cap, (s * v) / 100);
    const need = v > 0 ? Math.ceil((cap * 100) / v) : 0;
    return `<h2>Tốc chạy</h2>
      <div class="mv-grid"><div>
      <p class="hint">Cách cộng theo trang HwiHuang (nguồn Chú Phan Văn Viên): tổng tốc chạy là phép cộng thẳng các mục dưới đây; chưa kiểm bằng APK. Mặc định bật ngoại trang, ấn chương, thú cưỡi như trang đó.</p>
      <table class="gb-table calc"><tr><th>Nguồn</th><th>Điểm</th></tr>
      ${row("Tốc chạy từ trang bị", SEL("mvGearMode", K.mvGearMode || 0, [[0, "Tự cộng từ 7 ô"], [1, "Nhập tay"]]), "Nhập tay nếu chỉ muốn tính tốc chạy, không chọn đủ 6 đến 7 món")}
      ${x.manual ? row("Tốc chạy từ trang bị (nhập tay)", NUMIN("mvGear", K.mvGear, "0")) : `<tr><td>Dòng tốc di chuyển trên đồ (Min / Hiện / Max)</td><td class="n">${tri ? x.min : "-"} / ${x.val} / ${tri ? x.max : "-"}</td></tr>`}
      ${row("Buff hạng Thợ Săn", SEL("mvRank", K.mvRank, [[0, "Không có"], [10, "H (+10)"], [20, "L (+20)"], [30, "U (+30)"]]))}
      ${row("Công trình (0 đến 50)", NUMIN("mvBuild", K.mvBuild, "0", 50))}
      ${row("Ngoại trang (trang phục)", YN("mvCostume", K.mvCostume == null ? 40 : K.mvCostume, 40))}
      ${row("Ngoại trang (cánh)", YN("mvWings", K.mvWings, 20))}
      ${row("Ấn chương", YN("mvSeal", K.mvSeal == null ? 20 : K.mvSeal, 20))}
      ${row("Thú cưỡi", YN("mvMount", K.mvMount == null ? 30 : K.mvMount, 30))}
      ${row("Bí pháp (0 đến 15)", NUMIN("mvSecret", K.mvSecret, "0", 15))}
      ${row("Rune", NUMIN("mvRune", K.mvRune, "0"), "Chỉ tính ô này, không lấy dòng đá trên đồ")}
      ${row("Trang bị thú cưỡi (móng sắt)", `<span class="n">${["Không có", "Bậc B (+15)", "Bậc A (+30)", "Bậc S (+45)"][S.mountRank || 0]}</span>`, "Chọn ở thanh trên, dùng chung với crit và tốc đánh")}
      ${row("Linh Hồn Băng Giá (Cung Băng Hà)", YN("mvIce", K.mvIce, 80))}
      ${row("Đại Ác Ma (vũ khí Nguyên Thủy trở lên)", YN("mvDemon", K.mvDemon, 200))}
      ${row("Tốc chạy khác", NUMIN("mvExtra", K.mvExtra, "0"), "Vd dòng Unique tăng tốc chạy của giày")}</table>
      </div><div>
      <p class="big">Tổng tốc chạy: ${tri ? `<b>${lo}</b> / ` : ""}<b>${cur}</b>${tri ? ` / <b>${hi}</b>` : ""} <span class="hint">${tri ? "(Min / Hiện / Max)" : ""}</span></p>
      <h3>Giày Gió: khuếch đại ATK${w.isWind ? "" : " <span class=\"hint\">(boot chưa phải Quần Giáp Của Gió, số dưới chỉ để tham khảo)</span>"}</h3>
      <table class="gb-table calc">${row("Hệ số dòng Unique (% tốc chạy thành % ATK, 3~10)", NUMIN("windV", K.windV, String(w.v), 10))}${row("Trần ATK (%), Chaos 30, Abyss 40", NUMIN("windCap", K.windCap, String(w.cap), 100))}</table>
      <p>ATK khuếch đại (Min / Hiện / Max): <b>${f1(atk(lo))}</b> / <b>${f1(atk(cur))}</b> / <b>${f1(atk(hi))}</b> % (trần ${cap}%).</p>
      <p>Chạm trần cần tốc chạy ≥ <b>${need}</b>${need > cur ? `, hiện thiếu <b>${need - cur}</b>${tri ? ` (nếu kế thừa max thiếu <b>${Math.max(0, need - hi)}</b>)` : ""}` : ", đã đủ"}.</p>
      <h3>Bảng tra theo % dòng Unique của giày Gió (tốc chạy hiện tại ${cur})</h3>
      <table class="gb-table calc windtbl"><tr><th>% dòng Unique</th><th>Cần tốc chạy cho trần 30% (Quần Giáp Của Gió)</th><th>Còn thiếu (ATK hiện có)</th><th>Cần tốc chạy cho trần 40% (bản Chính)</th><th>Còn thiếu (ATK hiện có)</th></tr>${[3, 4, 5, 6, 7, 8, 9, 10].map((p) => { const n3 = Math.ceil(3000 / p), n4 = Math.ceil(4000 / p); return `<tr class="${p === v ? "hl" : ""}"><td class="n">${p}%</td><td class="n">${n3}</td><td class="n">${Math.max(0, n3 - cur)} (${f1(Math.min(30, (cur * p) / 100))}%)</td><td class="n">${n4}</td><td class="n">${Math.max(0, n4 - cur)} (${f1(Math.min(40, (cur * p) / 100))}%)</td></tr>`; }).join("")}</table>
      <p class="hint">ATK khuếch đại = tốc chạy nhân % dòng Unique, tối đa 30% (Chaos) hoặc 40% (Abyss). Hàng tô nền là % dòng Unique đang chọn. Cột "Còn thiếu" ghi số tốc chạy còn thiếu và, trong ngoặc, ATK đang khuếch đại được ở tốc chạy hiện tại.</p>
      </div></div>`;
  }
  // Crit và né nền theo bảng Sir gửi 1/12/2026: giá trị dòng chỉ số của thợ theo màu (trắng, xanh dương, cam, tím), cộng đồ + rune (có trần), bí pháp, đặc tính.
  const BASE = { long: { dodge: [7, 9, 11, 13], crit: [12, 14, 16, 18] }, short: { dodge: [4, 6, 8, 10], crit: [9, 11, 13, 15] } };
  const MOUNT = [0, 8, 10, 12];
  const CAP = { dodge: 40, crit: 50 }, SECRET = 10, TRAIT = 3, INDEX = 17;
  // Màu dòng chỉ số của thợ là độc lập từng dòng: crit một màu, né một màu (bản lưu cũ dùng chung lineColor)
  const colorOf = (S, key) => { const v = key === "crit" ? S.critColor : S.dodgeColor; return v != null ? v : S.lineColor != null ? S.lineColor : 3; };
  // Tính cách chọn ở thanh trên: Sharp +3 crit, Nimble +3 né (bảng của Sir)
  const traitOf = (S, key) => ((key === "crit" && S.trait === "sharp") || (key === "dodge" && S.trait === "nimble") ? TRAIT : 0);
  const armOf = (cls) => (cls === "Ranger" || cls === "Sorcerer" ? "tay dài" : cls === "Berserker" || cls === "Paladin" ? "tay ngắn" : "");
  function critdodge(S, c) {
    const K = S.calc, arm = armOf(S.cls) === "tay dài" ? "long" : armOf(S.cls) === "tay ngắn" ? "short" : "";
    const part = (key, extra, goalTxt, goal, mount) => {
      const x = c[key] || { min: 0, val: 0, max: 0, stoneVal: 0 };
      const base = arm ? BASE[arm][key][colorOf(S, key)] : null;
      const cap = CAP[key], cur = Math.min(cap, x.val + x.stoneVal), hi = Math.min(cap, x.max + x.stoneVal), over = Math.max(0, x.max + x.stoneVal - cap);
      const sec = num(K[key + "Sec"], SECRET), tr = traitOf(S, key);
      const fixed = (base || 0) + sec + tr + extra + (mount || 0);
      const total = fixed + cur, totalHi = fixed + hi;
      return `<tr><td>${key === "crit" ? "Crit" : "Né"}: nền theo class và màu</td><td class="n">${base == null ? "chưa có số" : base}</td></tr>
        <tr><td>Đồ và rune (Hiện / Max, trần ${cap})</td><td class="n">${f1(cur)} / ${f1(hi)}</td></tr>
        ${row("Bí pháp", NUMIN(key + "Sec", sec, "10", 10))}${tr ? `<tr><td>Tính cách ${key === "crit" ? "Sharp" : "Nimble"}</td><td class="n">${tr}</td></tr>` : ""}
        ${key === "crit" ? row("Bộ sưu tập (0 đến 17)", NUMIN("critIdx", extra, "17", 17)) : ""}${mount ? `<tr><td>Trang bị thú cưỡi (bậc B, A, S = 8, 10, 12)</td><td class="n">${mount}</td></tr>` : ""}
        <tr><td><b>Tổng ${key === "crit" ? "crit" : "né"} (Hiện / Max)</b>, ${goalTxt}</td><td class="n"><b>${base == null ? "?" : f1(total) + " / " + f1(totalHi)}</b> %</td></tr>
        ${over > 0 ? `<tr><td colspan="2" class="warn">Dòng đồ và rune vượt trần ${cap} khoảng ${f1(over)}% khi kế thừa max: thừa, đổi bớt sang chỉ số khác.</td></tr>` : ""}
        ${base != null && goal && totalHi < goal ? `<tr><td colspan="2" class="warn">Dù đồ kế thừa max vẫn thiếu ${f1(goal - totalHi)}% so với mục tiêu.</td></tr>` : ""}`;
    };
    return `<h2>Crit và né nền</h2>
      <p class="hint">Trang bị thú cưỡi bậc ${["không có", "B", "A", "S"][S.mountRank || 0]} cũng cộng ${MOUNT[S.mountRank || 0]}% tốc độ đánh (ngoài trần 50 / 40 của đồ và rune, em giả định vậy).</p>
      <p class="hint">${arm ? `${esc(armOf(S.cls))}; chọn màu dòng Crit và dòng Né của thợ ở thanh trên (hai dòng độc lập).` : "Chọn class gốc. Kỵ sĩ Bóng Đêm chưa có trong bảng."} Bảng của Sir ghi chú: buff Guild 5% đã được cộng khi thợ còn trong danh sách chờ; em chưa cộng thêm.</p>
      <table class="gb-table calc"><tr><th>Crit (mục tiêu 100, Kỵ sĩ Bóng Đêm 80)</th><th></th></tr>${part("crit", Math.min(INDEX, num(S.calc.critIdx, INDEX)), "mục tiêu 100", S.cls === "Dark Knight" ? 80 : 100, MOUNT[S.mountRank || 0])}</table>
      <table class="gb-table calc"><tr><th>Né (mục tiêu 60 đến 63)</th><th></th></tr>${part("dodge", 0, "mục tiêu 60 đến 63", 60)}</table>`;
  }
  // Số liệu cho bảng chỉ số kiểu màn thợ (stats.js)
  function windAtk(S, c) {
    const x = moveGear(S, c), w = wind(S), K = S.calc, f = moveFixed(S);
    const v = num(K.windV, w.v), cap = num(K.windCap, w.cap), a = (s) => Math.min(cap, (s * v) / 100);
    return { isWind: w.isWind, cur: a(f + x.val), hi: a(f + x.max) };
  }
  function cdTotals(S, c) {
    const K = S.calc, arm = armOf(S.cls) === "tay dài" ? "long" : armOf(S.cls) === "tay ngắn" ? "short" : "", mr = S.mountRank || 0;
    const one = (key, extra, mount) => {
      const x = c[key] || { val: 0, max: 0, stoneVal: 0 }, cap = CAP[key], base = arm ? BASE[arm][key][colorOf(S, key)] : null;
      const fixed = (base || 0) + num(K[key + "Sec"], SECRET) + traitOf(S, key) + extra + mount;
      return { base, cur: fixed + Math.min(cap, x.val + x.stoneVal), hi: fixed + Math.min(cap, x.max + x.stoneVal) };
    };
    const a = c.aspd || { val: 0, max: 0, stoneVal: 0 };
    return { crit: one("crit", Math.min(INDEX, num(K.critIdx, INDEX)), MOUNT[mr]), dodge: one("dodge", 0, 0), aspd: { cur: a.val + a.stoneVal + MOUNT[mr], hi: a.max + a.stoneVal + MOUNT[mr] }, critGoal: S.cls === "Dark Knight" ? 80 : 100 };
  }
  // Dây Rồng (Phúc lành Rồng, mô tả game trong wiki): giai đoạn 1 đến 3 cho ATK "tăng mạnh" 5, 10, 20% nếu tiên nhặt đồ là Rồng, DEF 5, 10, 20% nếu bạn đồng hành là Rồng.
  function dragon(S) {
    const n = S.slots.neck, on = /dragon.s blessing/i.test(n.gear || "") || /Phúc lành Rồng/.test(n.name || "");
    const st = n.uVal || 3, A = [5, 10, 20][Math.max(1, Math.min(3, st)) - 1];
    return { on, stage: st, A, atk: on && S.calc.dragonPet ? A : 0, def: on && S.calc.dragonMate ? A : 0 };
  }
  return { lifesteal, movespeed, critdodge, armOf, windAtk, cdTotals, dragon };
})();
