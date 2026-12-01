// Trang build trang bị (tab #builder của wiki): vòng 8 ô quanh nhân vật như màn thợ trong game; bấm ô để chỉnh loại, món, dòng, giá trị.
// Phần nạp thợ và đồ từ tài khoản Sir đã gỡ khỏi bản này (tạm ngưng), ghi chú ở pending-account-import.txt.
window.GB_APP = (() => {
  const G = window.GB, C = window.GBC, K = window.GBK, ITEMS = window.GB_ITEMS, KEY = "eht-gear-builder-v3";
  const IMG = window.GB_IMG_BASE != null ? window.GB_IMG_BASE : "";
  const $ = (id) => document.getElementById(id);
  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ESC[c]);
  const emptySlot = () => ({ type: "", gear: "", name: "", uniq: "", uRange: null, uVal: null, special: null, lines: [null, null, null, null, null], stone: null });
  const blankSlots = () => Object.fromEntries(G.SLOTS.map(([k]) => [k, emptySlot()]));
  const CLS_NAME = { Berserker: "Berserker", Paladin: "Paladin", Ranger: "Cung thủ", Sorcerer: "Pháp sư", "Dark Knight": "Kỵ sĩ Bóng Đêm" };
  const fresh = () => ({ slots: blankSlots(), goals: {}, base: null, saved: {}, name: "", showAll: false, calc: {}, cls: "", trait: "", critColor: 3, dodgeColor: 3, mountRank: 0 });
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = fresh(), openKey = "";
  try { const raw = JSON.parse(localStorage.getItem(KEY) || "null"); if (raw && raw.slots) S = Object.assign(fresh(), raw); } catch (e) { /* trình duyệt chặn lưu thì chạy không lưu */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } };
  const mounted = () => !!$("gb-root");

  // Khoảng của dòng tốc di chuyển trên giày Quần Giáp Của Gió khác nhóm thường: Chaos [15,30], Abyss [17,32] (đọc trong game).
  function rf(sl, key) {
    if (key === "move" && (/greaves of wind/i.test(sl.gear || "") || /Quần Giáp Của Gió/.test(sl.name || ""))) return /^abyss/.test(sl.type) ? [17, 32] : /^chaos/.test(sl.type) ? [15, 30] : null;
    return G.rangeFor(sl.type, key);
  }
  function applyType(sl) {
    if (sl.special && !G.hasSpecial(sl.type)) sl.special = null;
    for (const l of sl.lines.concat(sl.special ? [sl.special] : [])) {
      if (!l) continue;
      const r = rf(sl, l.key);
      l.min = r ? r[0] : null; l.max = r ? r[1] : null;
      if (l.val != null && r && (l.val < r[0] || l.val > r[1])) l.val = null;
    }
    if (sl.special && sl.special.max != null) sl.special.val = sl.special.max; // dòng tím mặc định max khi đổi loại / món
  }

  const statOptions = (cur, emptyText, forge) => `<option value="">${emptyText || "trống"}</option>` + G.GROUPS.filter((g) => forge || g !== G.FG).map((g) => `<optgroup label="${g}">${G.STATS.filter((s) => s[2] === g).map((s) => `<option value="${s[0]}"${s[0] === cur ? " selected" : ""}>${esc(s[1])}</option>`).join("")}</optgroup>`).join("") + `<option value="other"${cur === "other" ? " selected" : ""}>Khác (chưa phân loại)</option>`;
  function valueSelect(slot, i, l) {
    if (!l || l.min == null) return `<select disabled title="Chọn Loại đồ của ô trước" aria-label="Giá trị"><option>giá trị</option></select>`;
    let o = `<option value="">giá trị</option>`;
    for (let v = l.min; v <= l.max; v++) o += `<option${v === l.val ? " selected" : ""}>${v}</option>`;
    return `<select data-val="${slot}" data-i="${i}" aria-label="Giá trị" class="${l.val === l.max ? "atmax" : ""}">${o}</select>`;
  }
  // Luật ẩn: một thợ chỉ đeo tối đa 2 món Unique. Không hiện chữ giải thích, chỉ khoá lựa chọn Unique ở ô thứ ba.
  const isUniq = (type) => /unique$/.test(type || "");
  const uniqUsed = (except) => Object.entries(S.slots).filter(([k, s]) => k !== except && isUniq(s.type)).length;
  const typeOptions = (cur, slot) => `<option value="">Loại đồ…</option>` + Object.entries(G.TYPES).map(([k, v]) => `<option value="${k}"${k === cur ? " selected" : ""}${isUniq(k) && uniqUsed(slot) >= 2 ? " disabled" : ""}>${v[0]}</option>`).join("");
  function gearOptions(sl, slot) {
    const list = ((ITEMS[sl.type] || {})[slot]) || [];
    return `<option value="">${list.length ? "Chọn món…" : sl.type ? "(chưa có món trong dữ liệu)" : "Chọn loại trước"}</option>` + list.map((e) => `<option value="${esc(e.en)}"${e.en === sl.gear ? " selected" : ""}>${esc(e.n)}</option>`).join("");
  }
  function uSelect(slot, sl) {
    let o = "";
    for (let v = sl.uRange[0]; v <= sl.uRange[1]; v++) o += `<option${v === sl.uVal ? " selected" : ""}>${v}</option>`;
    return `<select data-uval="${slot}" aria-label="Giá trị dòng Unique" class="${sl.uVal === sl.uRange[1] ? "atmax" : ""}">${o}</select>`;
  }
  const gearEntry = (sl, k) => ((ITEMS[sl.type] || {})[k] || []).find((e) => e.en === sl.gear);
  const gearImg = (sl, k, px) => { const e = gearEntry(sl, k); return e && e.i ? `<img class="gimg" src="${IMG}${esc(e.i)}" width="${px}" height="${px}" alt="${esc(e.n)}">` : ""; };
  function slotForm(k, label) {
    const sl = S.slots[k], st = sl.stone;
    const cap = (cls, t) => `<div class="cap ${cls}">${t}</div>`;
    const rows = sl.lines.map((l, i) => (i === 0 ? cap("blue", "4 dòng xanh dương (random)") : i === 4 ? cap("green", "Dòng xanh lá (chỉ có sau khi Tôi Rèn; có thêm các dòng đặc biệt, loại không cộng dồn chỉ lấy giá trị cao nhất)") : "") + `<div class="gb-line"><select data-slot="${k}" data-i="${i}" aria-label="${label} dòng ${i + 1}">${statOptions(l && l.key, "", i === 4)}</select>${valueSelect(k, i, l)}</div>`).join("");
    const spOpts = `<option value="">chưa chọn</option>` + (G.SPECIAL[k] || []).map((x) => `<option value="${x}"${sl.special && sl.special.key === x ? " selected" : ""}>${esc(G.LABEL[x])}</option>`).join("");
    const purple = G.hasSpecial(sl.type) ? cap("purple", "Dòng tím (cải tạo, đổi được, 3 lựa chọn của ô này)") + `<div class="gb-line"><select data-sp="${k}" aria-label="Dòng tím">${spOpts}</select>${valueSelect(k, "sp", sl.special)}</div>` : "";
    return `<div class="pick"><div class="pv">${gearImg(sl, k, 64) || '<span class="hint">chưa chọn món</span>'}</div><div class="pk"><select data-type="${k}" aria-label="Loại đồ">${typeOptions(sl.type, k)}</select><select data-gear="${k}" aria-label="Món">${gearOptions(sl, k)}</select></div></div>
      <input class="full" data-name="${k}" value="${esc(sl.name)}" placeholder="Tên món (ghi chú)" aria-label="Tên món">
      ${sl.uniq ? `<div class="uq">Dòng Unique: ${esc(sl.uniq)}</div>` : ""}${sl.uRange ? `<div class="gb-line"><span class="hint">${sl.uRange[0] === sl.uRange[1] ? "Giá trị cố định" : "Giai đoạn hoặc %, khoảng " + sl.uRange[0] + " đến " + sl.uRange[1]}</span>${uSelect(k, sl)}</div>` : ""}${purple}${rows}
      ${cap("rune", "Rune (dòng đá)")}<div class="gb-line stone"><select data-slot="${k}" data-i="stone" aria-label="${label} dòng đá">${statOptions(st && st.key, "ô đá trống")}</select><input type="number" min="0" max="99" data-stoneval="${k}" aria-label="Giá trị dòng đá" value="${st && st.val != null ? st.val : ""}" placeholder="%" ${st ? "" : "disabled"}></div>`;
  }
  const TIER = (t) => (t.startsWith("abyss") ? "abyss" : t.startsWith("chaos") ? "chaos" : t ? "old" : "none");
  function renderRing() {
    const tile = ([k, label]) => {
      const sl = S.slots[k], n = sl.lines.filter(Boolean).length + (sl.special ? 1 : 0) + (sl.stone ? 1 : 0);
      const full = sl.lines.filter(Boolean).length > 0 && sl.lines.filter(Boolean).every((l) => l.val != null && l.val === l.max);
      const nm = (gearEntry(sl, k) || {}).n || sl.name;
      return `<button type="button" class="tile pos-${k} t-${TIER(sl.type)}${sl.uniq ? " uniq" : ""}${full ? " full" : ""}" data-open="${k}" title="${esc(sl.name)}">${gearImg(sl, k, 36)}<span class="lab">${label}</span><span class="nm">${esc(nm) || "trống"}</span><span class="cnt">${n ? n + " dòng" : ""}${full ? " max" : ""}</span></button>`;
    };
    $("ring").innerHTML = G.SLOTS.map(tile).join("") + `<div class="tile pos-weapon off"><span class="lab">Vũ khí</span><span class="nm">chưa hỗ trợ</span></div><div class="avatar"><div class="who">${esc(S.name || "Build mới")}</div><div class="cls">${esc([CLS_NAME[S.cls], K.armOf(S.cls)].filter(Boolean).join(", ") || "chưa chọn class")}</div><div class="hint">Bấm một ô để chỉnh</div></div>`;
  }
  function renderDialog() {
    if (!openKey || !$("dlg-body")) return;
    const label = (G.SLOTS.find((s) => s[0] === openKey) || [])[1];
    $("dlg-title").textContent = `Chỉnh ${label}`;
    $("dlg-body").innerHTML = slotForm(openKey, label);
  }
  function renderCounter() {
    const c = C.counts(S);
    C.render(S, $("counter"));
    window.GBS.render(S, c, $("stat-panel"));
    $("calc-cd").innerHTML = K.critdodge(S, c);
    $("calc-ls").innerHTML = K.lifesteal(S, c);
    $("calc-mv").innerHTML = K.movespeed(S, c);
  }
  const render = () => { if (!mounted()) return; renderRing(); renderDialog(); renderCounter(); save(); };
  function renderSaved() {
    $("saved").innerHTML = `<option value="">Build đã lưu…</option>` + Object.keys(S.saved).map((n) => `<option>${esc(n)}</option>`).join("");
    $("build-name").value = S.name || "";
    $("cls").value = S.cls || ""; $("trait").value = S.trait || ""; $("clr-crit").value = String(S.critColor != null ? S.critColor : S.lineColor != null ? S.lineColor : 3); $("clr-dodge").value = String(S.dodgeColor != null ? S.dodgeColor : S.lineColor != null ? S.lineColor : 3); $("mrank").value = String(S.mountRank || 0);
  }
  const inBuilder = (el) => !!(el && el.closest && el.closest("#gb-root, #slot-dlg"));

  document.addEventListener("change", (e) => {
    const t = e.target, d = t.dataset;
    if (!inBuilder(t)) return;
    if (d.slot) {
      const sl = S.slots[d.slot];
      if (d.i === "stone") sl.stone = t.value ? { key: t.value, val: null } : null;
      else { const r = t.value ? rf(sl, t.value) : null; sl.lines[+d.i] = t.value ? { key: t.value, val: r && r[0] === r[1] ? r[0] : null, min: r ? r[0] : null, max: r ? r[1] : null } : null; }
      render();
    } else if (d.uval) { S.slots[d.uval].uVal = +t.value; render(); }
    else if (d.sp) {
      const sl = S.slots[d.sp], r = t.value ? rf(sl, t.value) : null;
      sl.special = t.value ? { key: t.value, val: r ? r[1] : null, min: r ? r[0] : null, max: r ? r[1] : null } : null;
      render();
    } else if (d.val) { const l = d.i === "sp" ? S.slots[d.val].special : S.slots[d.val].lines[+d.i]; l.val = t.value === "" ? null : +t.value; render(); }
    else if (d.stoneval) { const v = parseFloat(t.value); S.slots[d.stoneval].stone.val = isNaN(v) ? null : v; renderRing(); renderCounter(); save(); }
    else if (d.type) { if (isUniq(t.value) && uniqUsed(d.type) >= 2) { render(); return; } const sl = S.slots[d.type]; sl.type = t.value; sl.gear = ""; sl.uniq = ""; sl.uRange = null; sl.uVal = null; applyType(sl); render(); }
    else if (d.gear) {
      const sl = S.slots[d.gear], e2 = ((ITEMS[sl.type] || {})[d.gear] || []).find((x) => x.en === t.value);
      sl.gear = t.value; sl.name = e2 ? e2.n : sl.name; sl.uniq = e2 && e2.u ? e2.u : ""; sl.uRange = e2 && e2.r ? e2.r : null; sl.uVal = sl.uRange ? sl.uRange[1] : null; applyType(sl); render();
    } else if (d.goal) { const v = parseInt(t.value, 10); if (v > 0) S.goals[d.goal] = v; else delete S.goals[d.goal]; renderCounter(); save(); }
    else if (d.calc) { if (d.calc === "bfOn") S.calc.bfOff = !t.checked; else if (t.type === "checkbox") S.calc[d.calc] = t.checked ? 1 : 0; else S.calc[d.calc] = t.value === "" ? "" : +t.value; renderCounter(); save(); }
    else if (t.id === "cls") { S.cls = t.value; render(); }
    else if (t.id === "mrank") { S.mountRank = +t.value; renderCounter(); save(); }
    else if (t.id === "trait") { S.trait = t.value; renderCounter(); save(); }
    else if (t.id === "clr-crit") { S.critColor = +t.value; renderCounter(); save(); }
    else if (t.id === "clr-dodge") { S.dodgeColor = +t.value; renderCounter(); save(); }
    else if (t.id === "show-all") { S.showAll = t.checked; renderCounter(); save(); }
    else if (t.id === "saved" && t.value) {
      const b = S.saved[t.value];
      if (b) { S.slots = clone(b.slots); S.base = b.base || null; S.calc = b.calc ? clone(b.calc) : {}; S.cls = b.cls || ""; S.trait = b.trait || ""; S.critColor = b.critColor != null ? b.critColor : b.lineColor != null ? b.lineColor : 3; S.dodgeColor = b.dodgeColor != null ? b.dodgeColor : b.lineColor != null ? b.lineColor : 3; S.mountRank = b.mountRank || 0; S.name = t.value; renderSaved(); render(); }
    }
  });
  document.addEventListener("input", (e) => {
    if (!inBuilder(e.target)) return;
    if (e.target.dataset.name) { S.slots[e.target.dataset.name].name = e.target.value; save(); }
    else if (e.target.id === "build-name") { S.name = e.target.value; renderRing(); save(); }
  });
  document.addEventListener("click", (e) => {
    if (!inBuilder(e.target)) return;
    const b = e.target.closest("[data-open]"), id = e.target.id;
    if (b) { openKey = b.dataset.open; renderDialog(); $("slot-dlg").showModal(); }
    else if (id === "dlg-close" || id === "dlg-done" || e.target === $("slot-dlg")) { $("slot-dlg").close(); }
    else if (id === "dlg-clear") { S.slots[openKey] = emptySlot(); render(); }
    else if (id === "btn-base") { S.base = C.baseOf(S); render(); }
    else if (id === "btn-nobase") { S.base = null; render(); }
    else if (id === "btn-reset") {
      if (confirm("Xoá toàn bộ build đang làm (bản đã lưu giữ nguyên)?")) { S = Object.assign(fresh(), { saved: S.saved, goals: S.goals }); renderSaved(); render(); }
    } else if (id === "btn-save") {
      const n = ($("build-name").value || "").trim();
      if (!n) { alert("Nhập tên build trước."); return; }
      S.saved[n] = { slots: clone(S.slots), base: S.base, calc: clone(S.calc), cls: S.cls, trait: S.trait, critColor: S.critColor, dodgeColor: S.dodgeColor, mountRank: S.mountRank }; S.name = n; renderSaved(); $("saved").value = n; save();
    } else if (id === "btn-del") {
      const n = $("saved").value;
      if (n && confirm(`Xoá bản lưu "${n}"?`)) { delete S.saved[n]; renderSaved(); save(); }
    }
  });
  // Gọi mỗi lần tab #builder vẽ lại khung trang.
  function mount() {
    if (!mounted()) return;
    $("slot-dlg").addEventListener("close", () => { openKey = ""; });
    renderSaved(); render();
  }
  return { mount };
})();
