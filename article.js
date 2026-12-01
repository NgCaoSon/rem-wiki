// Bài viết kiểu wiki: tiêu đề, hộp thông tin bên phải, mục lục, link chéo tự động, mục "Dùng để chế tạo", thanh danh mục.
// shell.js gọi decorateArticle(key) sau khi app.js đã vẽ chi tiết vào #detail.
const IB_TABS = new Set(["monsters", "items", "gear", "cosmetics", "costumes", "skills", "mounts"]);
const rng = (a) => (a.length ? (Math.min(...a) === Math.max(...a) ? num(a[0]) : `${num(Math.min(...a))} đến ${num(Math.max(...a))}`) : "—");
let ITEM_USE = null;
function itemUse(id) {
  if (!ITEM_USE) {
    ITEM_USE = new Map();
    for (const g of W.gearItems || []) for (const row of g.rows || []) for (const ids of row.recipes || []) for (const x of ids) {
      if (!ITEM_USE.has(x)) ITEM_USE.set(x, new Map());
      ITEM_USE.get(x).set(g.table + g.en + g.ko, g);
    }
  }
  return [...(ITEM_USE.get(id) || new Map()).values()];
}

// Các dòng của hộp thông tin theo từng tab: [nhãn, html]
function ibFacts(t, r) {
  const T = TABS[t], names = (a) => [...new Set(a.filter(Boolean))].map(esc).join(", ");
  if (t === "monsters") {
    const v = r.variants || [];
    const dropIds = new Set(v.flatMap((x) => x.drops.map((d) => d.id)));
    return [["Tên khác", names([r.en, r.ko].filter((x) => x !== (r.vi || r.en)))], ["Họ quái", esc(T.group(r))],
      ["Tộc", [...new Set(v.map((x) => RACE[x.race] || x.race))].join(", ")], ["Số dòng (vùng)", v.length],
      ["Máu", rng(v.map((x) => x.hp))], ["Sát thương", rng(v.map((x) => x.damage))], ["EXP", rng(v.map((x) => x.exp))], ["Vàng", rng(v.map((x) => x.gold))],
      ["Vật phẩm trong bảng rơi", dropIds.size]];
  }
  if (t === "items") {
    const use = itemUse(r.id);
    return [["Tên khác", names([r.en, r.ko].filter((x) => x !== r.name))], ["Mã", r.id], ["Rơi từ", r.from.length ? `${r.from.length} dòng quái` : "chưa thấy trong bảng rơi"],
      ["Nguồn khác", r.where.length ? esc(r.where[0]) + (r.where.length > 1 ? ` (+${r.where.length - 1})` : "") : "—"], ["Dùng để chế tạo", use.length ? `${use.length} món trang bị` : "—"]];
  }
  if (t === "gear") {
    const w = r.table === "gearWeapon" && (r.rows || []).length ? JOB[r.rows[0].job] : "";
    return [["Tên khác", names([r.en, r.ko].filter((x) => x !== r.name))], ["Loại", esc(r.slot)], ["Nhóm", esc(r.group)], w ? ["Nghề", esc(w)] : null,
      ["Số bậc phát triển", (r.idx || []).length || 1]];
  }
  if (t === "mounts") {
    if (r.kind === "pet") return [["Tên Hàn", esc(r.p.ko)], ["Hạng", ["B", "A", "S"][r.p.grade] || r.p.grade], ["Mã", r.p.id]];
    if (r.kind === "opt") return [["Loại", "Option trang bị thú cưỡi"], ["Giá trị theo cấp", r.o.vals.map((v) => lgNum(v)).join(" / ")], ["Mã", r.o.id]];
    if (r.kind === "set") return [["Loại", "Bộ trang bị thú cưỡi"], ["Số món", new Set(r.s.items.map((x) => x.slot)).size]];
    if (r.kind === "skill") return [["Loại", "Kỹ năng thú cưỡi"], ["Mã", r.k.id]];
    return [["Nhóm", esc(T.sub(r))]];
  }
  if (t === "costumes") return [["Nhóm", esc(T.sub(r))]];
  return [["Bảng", esc(r.table || T.sub(r))], r.idx !== undefined ? ["Mã", r.idx] : null];
}

// Câu mở đầu của bài, ghép từ số liệu có trong dữ liệu (không thêm chi tiết nào ngoài dữ liệu).
function leadHtml(t, r) {
  const T = TABS[t];
  if (t === "monsters") {
    const v = r.variants || [], hp = v.map((x) => x.hp), ids = new Set(v.flatMap((x) => x.drops.map((d) => d.id)));
    return `<b>${esc(r.vi || r.en)}</b>${r.en && r.en !== r.vi ? ` (${esc(r.en)})` : ""} là quái tộc ${[...new Set(v.map((x) => RACE[x.race] || x.race))].join(", ")}, thuộc nhóm "${esc(T.group(r))}". Có ${v.length} dòng chỉ số theo vùng, máu ${rng(hp)}${ids.size ? `; bảng rơi gồm ${ids.size} vật phẩm` : ""}.`;
  }
  if (t === "items") {
    const use = itemUse(r.id);
    return `<b>${esc(r.name)}</b>${r.en && r.en !== r.name ? ` (${esc(r.en)})` : ""} là vật phẩm. ${r.from.length ? `Có trong bảng rơi của ${r.from.length} dòng quái.` : r.where.length ? `Nguồn: ${esc(r.where[0])}.` : "Chưa tìm thấy nguồn trong các bảng đã đọc."}${use.length ? ` Dùng để chế tạo ${use.length} món trang bị.` : ""}`;
  }
  if (t === "gear") {
    const w = r.table === "gearWeapon" && (r.rows || []).length ? JOB[r.rows[0].job] : "";
    return `<b>${esc(r.name)}</b>${r.en && r.en !== r.name ? ` (${esc(r.en)})` : ""} là ${esc(String(r.slot).toLowerCase())} thuộc nhóm ${esc(r.group)}${w ? `, dùng cho nghề ${esc(w)}` : ""}. Có ${(r.idx || []).length || 1} bậc phát triển trong bảng game.`;
  }
  return "";
}

function infoboxHtml(t, r, imgs, caps) {
  const T = TABS[t];
  if (!imgs.length && !(t === "mounts" && r.kind === "pet") && T.icon && /<img/.test(T.icon(r))) imgs = [T.icon(r).replace(/width="\d+" height="\d+"/, 'width="72" height="72"')];
  const facts = ibFacts(t, r).filter(Boolean);
  return `<aside class="infobox"><div class="ib-t">${esc(T.title(r))}</div>${imgs.length ? `<div class="ib-img">${imgs.join("")}${caps.map((c) => `<div class="muted">${c}</div>`).join("")}</div>` : ""}
    <table>${facts.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`).join("")}</table></aside>`;
}

// Tách ảnh đầu bài và tiêu đề trùng ra khỏi nội dung mà từng tab tự vẽ.
function stripLead(det, title) {
  const imgs = [], caps = [];
  const kids = [...det.children].slice(0, 3);
  for (const el of kids) {
    if (el.classList && el.classList.contains("head")) {
      el.querySelectorAll("img").forEach((i) => imgs.push(i.outerHTML));
      const ms = [...el.querySelectorAll(".muted")];
      ms.slice(1).forEach((m) => caps.push(m.innerHTML));
      el.remove();
    } else if (/float:\s*right/.test(el.getAttribute("style") || "")) {
      if (el.tagName === "IMG") imgs.push(el.outerHTML); else el.querySelectorAll("img").forEach((i) => imgs.push(i.outerHTML));
      el.remove();
    } else if (el.tagName === "H2") { el.remove(); break; }
  }
  return { imgs: imgs.map((s) => s.replace(/style="[^"]*"/, "").replace(/height="\d+"/, "")), caps };
}

function buildToc(body) {
  const hs = [...body.querySelectorAll("h2,h3")].filter((h) => !h.closest(".infobox,.guide,.gcard,details"));
  if (hs.length < 3) return;
  hs.forEach((h, i) => { h.id = "s" + i; });
  const toc = document.createElement("div");
  toc.className = "toc";
  toc.innerHTML = `<b>Mục lục</b><ol>${hs.map((h, i) => `<li><a class="toc-a" data-s="s${i}">${esc(h.textContent)}</a></li>`).join("")}</ol>`;
  const first = body.firstElementChild;
  body.insertBefore(toc, first);
}

// Link chéo: tên quái, vật phẩm, trang bị xuất hiện trong chữ của bài thành link (lần đầu mỗi tên).
let XL = null;
function xlBuild() {
  const m = new Map();
  const add = (name, tb, key) => {
    const k = flat(String(name || "")).toLowerCase().trim();
    if (k.length < 5 || /^\d/.test(k) || Object.values(RACE).some((x) => flat(x).toLowerCase() === k)) return;
    if (m.has(k) && (m.get(k)[0] !== tb || m.get(k)[1] !== String(key))) m.set(k, null); else if (!m.has(k)) m.set(k, [tb, String(key)]);
  };
  for (const i of W.items) { add(i.name, "items", i.id); add(i.en, "items", i.id); }
  for (const g of W.gearItems || []) { const k = g.table + g.en + g.ko; add(g.name, "gear", k); add(g.en, "gear", k); }
  for (const x of W.monsters) { add(x.vi, "monsters", x.en); add(x.en, "monsters", x.en); }
  for (const [k, v] of [...m]) if (!v) m.delete(k);
  const keys = [...m.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  XL = { m, re: new RegExp(`(?<![\\p{L}\\p{N}])(${keys.join("|")})(?![\\p{L}\\p{N}])`, "giu") };
}
// chuẩn hoá giữ nguyên độ dài ký tự để chỉ số khớp với chuỗi gốc
const flat = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
function crossLink(body, self) {
  if (!XL) xlBuild();
  const seen = new Set(self ? [self] : []);
  const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest("a,code,h1,h2,h3,th,summary,button,select,option,input,textarea,.toc,.catbar,script,style") || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const s = n.nodeValue, f = flat(s);
    if (f.length !== s.length) continue;  // ký tự tổ hợp làm lệch chỉ số: bỏ qua đoạn này
    XL.re.lastIndex = 0;
    let last = 0, out = null, mt;
    while ((mt = XL.re.exec(f))) {
      const tgt = XL.m.get(mt[1].toLowerCase()); if (!tgt) continue;
      const id = tgt.join("|"); if (seen.has(id)) continue; seen.add(id);
      out = out || document.createDocumentFragment();
      out.append(s.slice(last, mt.index));
      const a = document.createElement("a"); a.className = "xl"; a.dataset.go = tgt[0]; a.dataset.key = tgt[1]; a.textContent = s.slice(mt.index, mt.index + mt[0].length);
      out.append(a); last = mt.index + mt[0].length;
    }
    if (out) { out.append(s.slice(last)); n.replaceWith(out); }
  }
}

function seeAlso(t, r) {
  if (t === "items") {
    const use = itemUse(r.id);
    if (use.length) return `<div class="see"><h3>Dùng để chế tạo</h3><ul>${use.slice(0, 40).map((g) => `<li>${link("gear", g.table + g.en + g.ko, g.name)}</li>`).join("")}</ul>${use.length > 40 ? `<p class="muted">Còn ${use.length - 40} món nữa.</p>` : ""}</div>`;
  }
  return "";
}

function decorateArticle(key) {
  const t = tab, T = TABS[t], r = T.rows().find((x) => String(T.key(x)) === String(key)), det = $("detail");
  if (!r || !det || T.raw) return;  // tab tự vẽ (Build trang bị) thì không bọc thành bài viết
  const ib = IB_TABS.has(t), title = T.title(r);
  let box = "", imgs = [], caps = [];
  if (ib) { const s = stripLead(det, title); imgs = s.imgs; caps = s.caps; box = infoboxHtml(t, r, imgs, caps); }
  else { const h = det.firstElementChild; if (h && h.tagName === "H2" && h.textContent.trim() === title.trim()) h.remove(); }
  const nodes = [...det.childNodes], grp = T.group ? T.group(r) : "", c = catOf(t);
  det.innerHTML = `<article class="art-wrap"><h1 class="atitle">${esc(title)}</h1>${ib ? "" : `<div class="asub">${esc(T.sub(r) || "")}</div>`}${box}<div class="abody"></div>${seeAlso(t, r)}
    <div class="catbar">Danh mục: ${c && c !== T.label ? `<a href="#cat/${encK(c)}">${esc(c)}</a>` : ""}<a href="#${t}">${esc(T.label)}</a>${grp ? `<a data-grp="${esc(grp)}">${esc(grp)}</a>` : ""}</div></article>`;
  const body = det.querySelector(".abody");
  body.append(...nodes);
  buildToc(body);
  let ld = leadHtml(t, r);
  if (t === "balance" && /^b[0-9]$/.test(String(key))) {  // mục lấy từ bảng game: ghi chú cuối bài là phần tóm tắt, đưa lên đầu
    const nt = [...body.querySelectorAll(".note")].pop();
    if (nt) { ld = esc(nt.textContent); nt.remove(); }
  }
  if (ld) { const p = document.createElement("p"); p.className = "lead"; p.innerHTML = ld; body.insertBefore(p, body.firstChild); }
  crossLink(body, t + "|" + key);
}
$("detail").addEventListener("click", (e) => {
  const g = e.target.closest("a[data-grp]"), s = e.target.closest("a[data-s]");
  if (g) { const gv = g.dataset.grp; setTab(tab); $("sub").value = gv; render(); }
  if (s) { const el = document.getElementById(s.dataset.s); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }
});
