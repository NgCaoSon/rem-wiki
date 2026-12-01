// Bảng đếm dòng: mỗi chỉ số có số dòng, min / hiện tại / max (cộng các dòng trên đồ) và tổng dòng đá.
window.GBC = (() => {
  const G = window.GB;
  const CAPS = { crit: 50, dodge: 40 }; // trần cộng từ đồ và rune (Sir chốt 1/12/2026)
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function counts(S) {
    const c = {};
    const row = (k) => (c[k] = c[k] || { line: 0, stone: 0, stoneVal: 0, min: 0, val: 0, max: 0, noRange: 0, noVal: 0 });
    for (const sl of Object.values(S.slots)) {
      for (const l of sl.lines.concat(sl.special ? [sl.special] : [])) {
        if (!l) continue;
        const r = row(l.key);
        r.line++;
        if (l.min == null) { r.noRange++; if (l.val != null) r.val += l.val; continue; }
        r.min += l.min; r.max += l.max;
        if (l.val == null) r.noVal++; else r.val += l.val;
      }
      if (sl.stone) { const r = row(sl.stone.key); r.stone++; r.stoneVal += sl.stone.val || 0; }
    }
    return c;
  }
  const total = (c, k) => (c[k] ? c[k].line + c[k].stone : 0);
  const baseOf = (S) => { const c = counts(S), b = {}; for (const k of Object.keys(c)) b[k] = total(c, k); return b; };

  function render(S, el) {
    const c = counts(S), keys = Object.keys(G.LABEL);
    const shown = (k) => S.showAll || total(c, k) > 0 || S.goals[k] > 0 || (S.base && S.base[k] > 0);
    const filled = Object.values(S.slots).reduce((n, sl) => n + sl.lines.filter(Boolean).length + (sl.special ? 1 : 0) + (sl.stone ? 1 : 0), 0);
    const nU = Object.values(S.slots).filter((sl) => sl.uniq).length;
    let body = "", warn = 0;
    for (const g of G.GROUPS) {
      const ks = keys.filter((k) => G.GROUP_OF[k] === g && shown(k));
      if (!ks.length) continue;
      body += `<tr class="grp"><td colspan="8">${g}</td></tr>` + ks.map((k) => {
        const x = c[k] || { line: 0, stone: 0, stoneVal: 0, min: 0, val: 0, max: 0, noRange: 0, noVal: 0 }, t = total(c, k), goal = S.goals[k];
        warn += x.noRange + x.noVal;
        const d = S.base ? t - (S.base[k] || 0) : 0;
        const dTxt = S.base && d ? `<span class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : ""}${d}</span>` : "";
        const st = goal > 0 ? (t >= goal ? `<span class="st-ok">đủ</span>` : `<span class="st-miss">thiếu ${goal - t}</span>`) : "";
        const star = x.noRange + x.noVal ? `<span class="down" title="Có dòng chưa chọn loại đồ hoặc chưa nhập giá trị">*</span>` : "";
        const gap = x.max - x.val;
        const cap = CAPS[k], over = cap && x.max + x.stoneVal > cap;
        const capTag = cap ? ` <span class="${over ? "down" : "hint"}" title="Đồ cộng rune chỉ cộng tối đa ${cap}, hơn cũng không có thêm">(trần ${cap}${over ? ", Max vượt" : ""})</span>` : "";
        return `<tr><td>${esc(G.LABEL[k])}${capTag}</td><td class="n"><b>${t}</b> ${dTxt}</td><td class="n">${x.line}+${x.stone}</td>
          <td class="n">${x.max ? x.min : ""}</td><td class="n"><b>${x.line ? x.val : ""}</b>${star}</td><td class="n">${x.max ? x.max : ""}${x.max && gap > 0 ? ` <span class="muted">(+${gap})</span>` : ""}</td>
          <td class="n">${x.stone ? x.stoneVal : ""}</td><td class="n"><input type="number" min="0" max="40" data-goal="${k}" value="${goal || ""}" aria-label="Mục tiêu ${esc(G.LABEL[k])}"> ${st}</td></tr>`;
      }).join("");
    }
    el.innerHTML = `<h2>Số dòng và giá trị theo chỉ số</h2>
      <p class="hint">Đã điền ${filled} dòng, ${nU} món có dòng Unique (dòng Unique không vào bảng). "Dòng+đá" = số dòng trên đồ cộng số dòng đá. Min, Hiện, Max cộng các dòng trên đồ; Max là giá trị nếu kế thừa lên trần (trong ngoặc: còn thiếu bao nhiêu so với hiện tại). Cột Đá cộng giá trị dòng đá (chưa có khoảng nên không vào Min/Max). Cộng thẳng các số, game có thể tính khác.</p>
      <table class="gb-table"><tr><th>Chỉ số</th><th>Tổng dòng</th><th>Dòng+đá</th><th>Min</th><th>Hiện</th><th>Max</th><th>Đá</th><th>Mục tiêu (dòng)</th></tr>${body || `<tr><td colspan="8" class="empty-note">Chưa có dòng nào. Nạp thợ hoặc chọn loại, món và dòng ở từng ô.</td></tr>`}</table>
      ${warn ? `<p class="warn">* ${warn} dòng chưa có khoảng hoặc chưa nhập giá trị (chọn Loại đồ ở ô đó, rồi chọn giá trị); các dòng này chưa vào đủ Min/Hiện/Max.</p>` : ""}
      <label class="chk"><input type="checkbox" id="show-all"${S.showAll ? " checked" : ""}> Hiện cả chỉ số chưa có dòng</label>
      <div class="bar"><button class="btn small" id="btn-base">Chốt làm mốc so sánh</button><button class="btn small ghost" id="btn-nobase">Bỏ mốc</button></div>
      <p class="hint">${S.base ? "Cột Tổng dòng hiện chênh so với mốc (+ thêm dòng, − mất dòng)." : "Nạp một thợ sẽ tự đặt mốc; đổi món rồi xem chênh số dòng."}</p>`;
  }
  return { counts, total, baseOf, render };
})();
