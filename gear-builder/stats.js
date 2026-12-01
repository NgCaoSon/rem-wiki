// Bảng chỉ số kiểu màn thợ trong game: cột trái HP và ba thanh tiêu hao, cột phải ATK, DEF, CRIT, tốc đánh, né.
// ATK, DEF, HP chỉ là phần % từ dòng trên đồ và rune (chưa gồm chỉ số chính của từng món), nên ghi dạng "+N%".
window.GBS = (() => {
  const K = window.GBK;
  const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString("vi-VN");
  const val = (c, k) => { const x = c[k] || { val: 0, max: 0, stoneVal: 0, noVal: 0 }; return { cur: x.val + x.stoneVal, hi: x.max + x.stoneVal, star: x.noVal > 0 }; };

  function bar(cur, hi, scale, cls) {
    const w = scale > 0 ? Math.max(0, Math.min(100, (cur / scale) * 100)) : 0, wh = scale > 0 ? Math.max(0, Math.min(100, (hi / scale) * 100)) : 0;
    return `<span class="sbar ${cls || ""}"><i class="max" style="width:${wh}%"></i><i class="cur" style="width:${w}%"></i></span>`;
  }
  const row = (label, cur, hi, scale, cls, opt) => `<div class="srow"><span class="sl">${label}</span><span class="sv ${cls || ""}">${opt && opt.plain ? "" : "+"}${f1(cur)}%${opt && opt.star ? '<span class="down" title="Có dòng chưa nhập giá trị">*</span>' : ""}</span>${bar(cur, hi, scale, cls)}<span class="sm">Max ${opt && opt.plain ? "" : "+"}${f1(hi)}%</span></div>`;

  function render(S, c, el) {
    const all = val(c, "allstat"), t = K.cdTotals(S, c), w = K.windAtk(S, c);
    const sum = (k) => { const v = val(c, k); return { cur: v.cur + all.cur, hi: v.hi + all.hi, star: v.star }; };
    const hp = sum("hp"), def = sum("def"), atk = sum("atk");
    const dr = K.dragon(S), ampCur = (w.isWind ? w.cur : 0) + dr.atk, ampHi = (w.isWind ? w.hi : 0) + dr.atk;
    const nd = val(c, "sat"), md = val(c, "mood"), sd = val(c, "stam");
    const hasCls = t.crit.base != null;
    el.innerHTML = `<div class="stat-grid">
      <div class="sc">
        ${row("HP", hp.cur, hp.hi, 120, "hp", hp)}
        ${row("No Đủ (giảm tiêu hao)", nd.cur, nd.hi, 60, "sat", nd)}
        ${row("Tâm Trạng (giảm tiêu hao)", md.cur, md.hi, 60, "mood", md)}
        ${row("Thể Lực (giảm tiêu hao)", sd.cur, sd.hi, 60, "stam", sd)}
      </div>
      <div class="sc">
        ${row("ATK (cộng thường)", atk.cur, atk.hi, 200, "atk", atk)}
        ${w.isWind || dr.on ? row("Khuếch đại ATK (giày Gió, Dây Rồng)", ampCur, ampHi, 60, "amp", {}) : ""}
        ${row("DEF" + (dr.def ? " (gồm Dây Rồng " + dr.def + "%)" : ""), def.cur + dr.def, def.hi + dr.def, 200, "def", def)}
        ${row("CRIT", t.crit.cur, t.crit.hi, t.critGoal, "crit", { plain: true, star: !hasCls })}
        ${row("Tốc độ tấn công (từ đồ, rune, thú cưỡi)", t.aspd.cur, t.aspd.hi, 60, "aspd", {})}
        ${row("Tránh né", t.dodge.cur, t.dodge.hi, 63, "dodge", { plain: true, star: !hasCls })}
      </div></div>
      ${dr.on ? `<div class="dragon-opt"><span class="hint">Dây Rồng giai đoạn ${dr.stage}: khuếch đại ATK ${dr.A}% nếu tiên nhặt đồ là Rồng, cộng DEF ${dr.A}% nếu bạn đồng hành là Rồng.</span> <label class="chk-in"><input type="checkbox" data-calc="dragonPet"${S.calc.dragonPet ? " checked" : ""}> Tiên nhặt đồ là Rồng</label> <label class="chk-in"><input type="checkbox" data-calc="dragonMate"${S.calc.dragonMate ? " checked" : ""}> Bạn đồng hành là Rồng</label></div>` : ""}
      <p class="hint">Khuếch đại ATK (giày Gió, Dây Rồng) là cơ chế riêng, khác với + ATK thông thường nên không cộng chung vào hàng ATK. ATK, DEF, HP là phần % từ dòng trên đồ và rune, chưa gồm chỉ số chính của món. Thanh đậm là hiện tại, thanh nhạt là nếu kế thừa max. CRIT và né là tổng (nền, đồ, bí pháp, đặc tính${hasCls ? "" : "; chọn class để có số nền"}); thanh tính theo mục tiêu ${t.critGoal} và 63.</p>`;
  }
  return { render };
})();
