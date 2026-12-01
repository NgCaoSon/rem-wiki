// Điều hướng: nhóm tab theo chủ đề, ô tìm kiếm tổng cho toàn bộ wiki, bộ lọc riêng từng tab, mở thẳng theo địa chỉ (#tab/mã).
// Nạp sau cùng vì các file tab khác đều tự vẽ lại thanh tab; file này vẽ lại lần cuối theo nhóm.
const CATS = [
  ["Quái và vật phẩm", ["monsters", "items", "sources"]],
  ["Trang bị", ["builder", "gear", "weapons", "measured"]],
  ["Thợ săn và kỹ năng", ["skills", "skilltrees"]],
  ["Ngoại trang", ["costumes", "cosmetics"]],
  ["Thú cưỡi", ["mounts"]],
  ["Cân bằng", ["balance", "rules"]],
  ["Tham khảo", ["guides", "systems", "changes"]],
];
if (TABS.cosmetics) TABS.cosmetics.label = "Bộ sưu tập và skin (bảng gốc)";
const catOf = (t) => (CATS.find(([, ts]) => ts.includes(t)) || [])[0];
const JOBN = (typeof JOB !== "undefined" && JOB) || [];

// Bộ lọc riêng từng tab (ngoài ô tên, nhóm, chỉ mục có hình, A-Z).
const slotOf = (g) => g.slot;
if (TABS.gear) TABS.gear.filters = [
  { id: "slot", label: "Loại", get: slotOf },
  { id: "job", label: "Nghề", get: (g) => (g.table === "gearWeapon" ? JOBN[((g.rows || [])[0] || {}).job] || "" : "") },
  { id: "lv", label: "Số bậc phát triển", get: (g) => (g.idx || []).length || 1 },
  { id: "opt", label: "Option đặc biệt", get: (g) => ((g.rows || []).some((r) => r.plus && r.plus[0] && r.plus[0] !== 999) ? "Có" : "Không") },
];
if (TABS.items) TABS.items.filters = [
  { id: "src", label: "Nguồn", get: (i) => (i.from.length ? "Rơi từ quái" : i.where.length ? "Nguồn khác (bảng game hoặc bài chính thức)" : "Chưa rõ nguồn") },
];
if (TABS.monsters) TABS.monsters.filters = [
  { id: "var", label: "Biến thể", get: (m) => ((m.variants || []).length > 1 ? "Nhiều biến thể" : "Một biến thể") },
];
if (TABS.skills) TABS.skills.filters = [
  { id: "img", label: "Hình", get: (s) => (/<img/.test((TABS.skills.icon || (() => ""))(s)) ? "Có hình" : "Chưa có hình") },
];
if (TABS.costumes) TABS.costumes.filters = [
  { id: "ct", label: "Có hình", get: (r) => (/<img/.test(TABS.costumes.icon(r)) ? "Có hình" : "Chưa có hình") },
];
if (TABS.mounts) TABS.mounts.filters = [
  { id: "kind", label: "Loại", get: (r) => r.kind },
];

// Thanh nhóm + thanh tab của nhóm đang chọn.
function renderNav() {
  const cur = catOf(tab);
  $("cats").innerHTML = CATS.filter(([, ts]) => ts.some((t) => TABS[t])).map(([c]) => `<button data-c="${esc(c)}"${c === cur ? ' class="on"' : ""}>${esc(c)}</button>`).join("");
  const ts = (CATS.find(([c]) => c === cur) || [, Object.keys(TABS)])[1].filter((t) => TABS[t]);
  $("tabs").innerHTML = ts.map((t) => `<button data-t="${t}"${t === tab ? ' class="on"' : ""}>${esc(TABS[t].label)}</button>`).join("");
}
const setTab0 = setTab;
setTab = function (t, key) {
  setTab0(t, key); renderNav();
  const T = TABS[t], rs = T.rows();
  if (key === undefined && rs.length === 1) show(T.key(rs[0]));  // tab chỉ có một trang thì mở luôn
};
$("cats").onclick = (e) => { const c = e.target.dataset.c; if (!c) return; const ts = CATS.find(([n]) => n === c)[1].filter((t) => TABS[t]); setTab(ts[0]); };

// Tìm kiếm tổng: mọi hàng của mọi tab; từ khoá cách nhau bằng dấu cách (khớp đủ mọi từ, bỏ dấu, không phân biệt hoa thường).
let IDX = null;
function buildIdx() {
  if (IDX) return IDX;
  IDX = Object.entries(TABS).map(([k, T]) => ({ k, T, rows: T.rows().map((r) => ({ r, t: norm(T.title(r)), n: norm(T.text(r)) })) }));
  return IDX;
}
function gsearch(q) {
  const ws = norm(q).split(/\s+/).filter(Boolean);
  if (!ws.length) return [];
  return buildIdx().map(({ k, T, rows }) => {
    const hit = rows.filter((x) => ws.every((w) => x.n.includes(w) || x.t.includes(w)));
    hit.sort((a, b) => Number(b.t.includes(ws[0])) - Number(a.t.includes(ws[0])) || Number(b.t.startsWith(ws[0])) - Number(a.t.startsWith(ws[0])));
    return { k, T, hit };
  }).filter((g) => g.hit.length);
}
const gres = $("gres"), gq = $("gq");
function showRes() {
  const q = gq.value.trim();
  if (!q) { gres.hidden = true; return; }
  const groups = gsearch(q), total = groups.reduce((s, g) => s + g.hit.length, 0);
  gres.hidden = false;
  gres.innerHTML = groups.length
    ? `<div class="gtot">${total} kết quả trong ${groups.length} mục</div>` + groups.map(({ k, T, hit }) => `<div class="ggrp"><div class="gh">${esc(catOf(k) || "")} › ${esc(T.label)} <span class="muted">(${hit.length})</span>${hit.length > 6 ? ` <a class="link" data-all="${k}">xem tất cả</a>` : ""}</div>${hit.slice(0, 6).map(({ r }) => `<div class="gi" data-t="${k}" data-key="${esc(T.key(r))}">${T.icon ? T.icon(r) : ""}<span>${esc(T.title(r))}<small>${esc(T.sub(r))}</small></span></div>`).join("")}</div>`).join("")
    : `<div class="gtot">Không thấy "${esc(q)}" trong wiki.</div>`;
}
let gt = 0;
gq.oninput = () => { clearTimeout(gt); gt = setTimeout(showRes, 120); };
gq.onfocus = showRes;
gres.onclick = (e) => {
  const all = e.target.closest("a[data-all]"), it = e.target.closest(".gi");
  if (all) { const q = gq.value; setTab(all.dataset.all); $("q").value = q; render(); gres.hidden = true; }
  else if (it) { setTab(it.dataset.t, it.dataset.key); gres.hidden = true; }
};
document.addEventListener("click", (e) => { if (!e.target.closest("#gwrap")) gres.hidden = true; });
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); gq.focus(); gq.select(); }
  if (e.key === "Escape") { gres.hidden = true; gq.blur(); }
  if (e.key === "Enter" && document.activeElement === gq) { const f = gres.querySelector(".gi"); if (f) f.click(); }
});

const SEARCH_CSS = document.createElement("style");
SEARCH_CSS.textContent = ""; // kiểu ô tìm kiếm và kết quả đã chuyển vào shell.css (Hallmark redesign 1/12/2026)
document.head.appendChild(SEARCH_CSS);

// Mở theo địa chỉ: #tab hoặc #tab/mã
(() => {
  const m = decodeURIComponent(INIT_HASH.slice(1)).split("/");
  const t = TABS[m[0]] ? m[0] : "monsters";
  setTab(t, m.length > 1 && m[1] ? m.slice(1).join("/") : undefined);
})();
window.addEventListener("hashchange", () => {
  const m = decodeURIComponent(location.hash.slice(1)).split("/");
  if (TABS[m[0]] && (m[0] !== tab || (m[1] && m[1] !== cur))) setTab(m[0], m[1] ? m.slice(1).join("/") : undefined);
});

// Mở rộng phạm vi tìm: tên và mô tả hiệu ứng vũ khí (Mưa độc, Cuồng Nộ...) tìm được ở cả trang bị lẫn kỹ năng trang bị.
(() => {
  const WS = window.WEAPONSKILLS || { skills: [], link: {} }, GP = W.gearProps || {};
  const sk = (id) => WS.skills.find((x) => x.id === id);
  if (TABS.skills) {
    const t0 = TABS.skills.title, x0 = TABS.skills.text, tt = (s) => (s.table === "Kỹ năng trang bị" ? sk("g" + s.idx) : null);
    for (const s of W.skills) {
      const k = tt(s);
      if (k && k.en && k.en !== k.ko && k.en.toLowerCase() !== String(k.vi[0]).toLowerCase()) s.name = `${k.vi[0]} (${k.en})`;
    }
    TABS.skills.title = (s) => { const k = tt(s); return k ? (s.name || k.vi[0]) : t0(s); };
    TABS.skills.text = (s) => { const k = tt(s); return x0(s) + (k ? " " + k.vi.join(" ") : ""); };
  }
  if (TABS.gear) {
    const x0 = TABS.gear.text;
    TABS.gear.text = (g) => {
      const types = new Set((g.rows || []).map((r) => r.plus && r.plus[0]).filter((t) => t && t !== 999));
      const eff = [...types].map((t) => (GP[t] || "") + " " + ((sk(WS.link[t]) || { vi: [] }).vi[0] || "")).join(" ");
      return x0(g) + " " + eff;
    };
  }
  IDX = null;
})();

// Ô lọc thẻ vũ khí trong tab "Hiệu ứng vũ khí" (gõ tên món, nghề, hiệu ứng, nhóm).
document.addEventListener("input", (e) => {
  if (e.target.id !== "wfilter") return;
  const ws = norm(e.target.value).split(/\s+/).filter(Boolean);
  let n = 0;
  document.querySelectorAll("#detail .gcard").forEach((c) => { const ok = ws.every((w) => norm(c.innerText).includes(w)); c.style.display = ok ? "" : "none"; if (ok) n++; });
  document.querySelectorAll("#detail h3").forEach((h) => { const nx = h.nextElementSibling && h.nextElementSibling.nextElementSibling; h.style.display = nx && nx.classList.contains("gcards") && ![...nx.children].some((c) => c.style.display !== "none") ? "none" : ""; });
  const o = document.getElementById("wcount"); if (o) o.textContent = ws.length ? n + " thẻ khớp" : "";
});

// Nút đổi giao diện sáng / tối: mặc định theo hệ thống, lựa chọn được nhớ trong trình duyệt (nếu trình duyệt cho phép lưu).
(() => {
  const root = document.documentElement, mq = window.matchMedia("(prefers-color-scheme: dark)");
  let saved = null;
  try { saved = localStorage.getItem("eht-theme"); } catch (e) { saved = null; }
  const cur = () => root.dataset.theme || (mq.matches ? "dark" : "light");
  const btn = document.createElement("button");
  btn.id = "themeBtn"; btn.type = "button";
  const paint = () => { btn.textContent = cur() === "dark" ? "Giao diện sáng" : "Giao diện tối"; btn.title = "Đổi giao diện sáng / tối"; };
  const apply = (v) => { root.dataset.theme = v; paint(); };
  if (saved === "dark" || saved === "light") root.dataset.theme = saved;
  btn.onclick = () => { const v = cur() === "dark" ? "light" : "dark"; apply(v); try { localStorage.setItem("eht-theme", v); } catch (e) { /* không lưu được thì thôi */ } };
  mq.addEventListener && mq.addEventListener("change", () => { if (!root.dataset.theme) paint(); });
  document.querySelector("header").appendChild(btn);
  const st = document.createElement("style");
  st.textContent = ""; // kiểu nút ở shell.css
  document.head.appendChild(st);
  paint();
})();
