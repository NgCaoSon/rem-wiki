// Vỏ wiki: thanh bên theo chủ đề, ba kiểu xem (trang chủ, danh sách, bài viết), định tuyến theo địa chỉ, vệt điều hướng.
// Nạp sau nav.js; bọc lại setTab / show / renderNav của app.js và nav.js.
const VIEW = { v: "list", cat: "" };
let NOPUSH = false;
const encK = (k) => encodeURIComponent(k);
const setView = (v) => {
  VIEW.v = v;
  document.body.classList.remove("v-home", "v-list", "v-read");
  document.body.classList.add("v-" + v);
};
const goHash = (h) => { if (!NOPUSH && location.hash !== h) { try { history.pushState(null, "", h); } catch (e) { /* không đẩy được lịch sử thì thôi */ } } };

function renderSide() {
  const active = VIEW.v === "home" ? "" : tab;
  const cats = CATS.filter(([, ts]) => ts.some((t) => TABS[t]));
  $("tabs").innerHTML = `<a class="sh home" href="#home">Trang chủ</a>` + cats.map(([c, ts]) =>
    `<a class="sh" href="#cat/${encK(c)}">${esc(c)}</a>` + ts.filter((t) => TABS[t]).map((t) => `<button data-t="${t}"${t === active ? ' class="on"' : ""}>${esc(TABS[t].label)}</button>`).join("")).join("");
}
renderNav = renderSide;

function renderCrumbs() {
  const el = $("crumbs");
  if (VIEW.v === "home") return;
  const T = TABS[tab], c = catOf(tab), r = VIEW.v === "read" ? T.rows().find((x) => String(T.key(x)) === String(cur)) : null;
  el.innerHTML = [`<a href="#home">Trang chủ</a>`, c && c !== T.label ? `<a href="#cat/${encK(c)}">${esc(c)}</a>` : "", r ? `<a href="#${tab}">${esc(T.label)}</a>` : esc(T.label), r ? esc(T.title(r)) : ""].filter(Boolean).join(" › ")
    + (r ? "" : `<h1 class="atitle">${esc(T.label)}</h1>`);
}

function syncView() {
  setView(cur !== null && cur !== undefined ? "read" : "list");
  renderSide();
  renderCrumbs();
  const T = TABS[tab], r = VIEW.v === "read" ? T.rows().find((x) => String(T.key(x)) === String(cur)) : null;
  document.title = (r ? T.title(r) : T.label) + " – EHT Wiki";
  window.scrollTo(0, 0);
}

const setTab1 = setTab, show1 = show;
setTab = function (t, key) {
  goHash("#" + t + (key !== undefined ? "/" + encK(key) : ""));
  const p = NOPUSH; NOPUSH = true;
  try { setTab1(t, key); } finally { NOPUSH = p; }
  syncView();
};
show = function (key) {
  goHash("#" + tab + "/" + encK(key));
  const p = NOPUSH; NOPUSH = true;
  try { show1(key); } finally { NOPUSH = p; }
  if (typeof decorateArticle === "function") decorateArticle(key);
  syncView();
};

function route(h) {
  const m = decodeURIComponent(String(h || "").replace(/^#/, "")).split("/");
  NOPUSH = true;
  try {
    if (m[0] === "cat" && typeof openCat === "function") { openCat(m.slice(1).join("/")); history.replaceState(null, "", "#cat/" + encK(m.slice(1).join("/"))); }
    else if (TABS[m[0]]) setTab(m[0], m[1] ? m.slice(1).join("/") : undefined);
    else if (typeof openHome === "function") { openHome(); if (location.hash !== "#home") history.replaceState(null, "", "#home"); }
  } finally { NOPUSH = false; }
}
window.addEventListener("popstate", () => route(location.hash));
window.addEventListener("hashchange", () => route(location.hash));
$("tabs").addEventListener("click", (e) => { const a = e.target.closest("a.sh"); if (a && a.getAttribute("href") === location.hash) route(location.hash); });
$("ver").textContent = "Dữ liệu APK " + W.version;
(() => {
  const b = document.createElement("button");
  b.id = "menuBtn"; b.type = "button"; b.textContent = "Mục lục";
  b.onclick = () => document.body.classList.toggle("menu");
  document.querySelector("header").prepend(b);
  $("tabs").addEventListener("click", () => document.body.classList.remove("menu"));
})();
