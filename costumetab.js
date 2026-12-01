// Tab "Ngoại trang": trang phục thợ săn, thị trưởng, ngoại trang vũ khí, cánh, ba lô, bong bóng và vật đi theo, ấn, pet nhặt đồ.
// Dữ liệu từ costumes-data.js (sheet costume + shop). Loại lấy từ cột kind của sheet costume; nhóm cánh/ba lô/bong bóng tách thêm theo tên.
const CT = window.COSTUMES || [];
const CT_PETS = window.LOOTPETS || [];
const ctGroup = (c) => {
  if (c.kind !== "Cánh") return c.kind;
  const n = (c.en + " " + c.ko).toLowerCase();
  if (/pack|basket|배낭|바구니/.test(n)) return "Ba lô và giỏ";
  if (/balloon|풍선|iv|링거/.test(n)) return "Bong bóng và vật đi theo";
  return "Cánh";
};
const CT_CHIEF = (W.gear || []).filter((g) => g.table === "chiefCostume").map((g) => ({ ct: "chief", key: "chief" + g.idx, name: g.name, g, group: "Trang phục thị trưởng" }));
const CB = window.COSTUME_BOXES || { boxes: [], chief: [] };
const ctNorm = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/đ/g, "d").replace(/ngoai trang/g, "").replace(/[^a-z0-9]/g, "");
const CB_CHIEF = new Map(CB.chief.map((c) => [ctNorm(c.name), c.pct]));
function ctSources(c) {
  const out = [];
  for (const b of CB.boxes) {
    const it = b.items.find((x) => x.ko === c.ko);
    if (it) out.push(`${b.title}: ${(it.w / 1000).toLocaleString("vi-VN")}%`);
  }
  const k = ctNorm(c.vi);
  if (k && CB_CHIEF.has(k)) out.push(`Rương bí mật Thị trưởng: ${CB_CHIEF.get(k).toLocaleString("vi-VN")}%`);
  return out;
}
const SK = window.SKINS || { build: [], vill: [] };
const SK_THEME = { 1: "trung cổ", 2: "Halloween", 3: "Giáng sinh" };
const CT_SKIN = [
  ...SK.build.map((b, i) => ({ ct: "skin", key: "s" + i, name: b.vi || b.en, b, group: "Skin building" })),
  ...SK.vill.map((v, i) => ({ ct: "vill", key: "v" + i, name: v.vi || v.en, v, group: "Skin làng (sàn, cổng, cầu, tường)" })),
];
const CT_ROWS = [
  ...CT_SKIN,
  ...CT.map((c, i) => ({ ct: "cos", key: "c" + i, name: c.vi || c.en || c.ko, c, group: ctGroup(c) })),
  ...CT_CHIEF,
  ...CT_PETS.map((p, i) => ({ ct: "pet", key: "p" + i, name: p.vi, p, group: "Pet nhặt đồ (looting)" })),
];
function skinDetail(r) {
  const itName = (id) => (itemById[id] || {}).name || "mã " + id;
  if (r.ct === "vill") {
    const v = r.v, pr = v.price || {};
    const cost = pr.free ? "Mặc định, không tốn gì (giá trong bảng ghi -1)." : pr.event ? `${num(pr.gold)} vàng và ${num(pr.amt)} × ${esc(itName(pr.event))} (vật phẩm sự kiện).` : `${num(pr.gold)} vàng và vật liệu xây dựng: ${(pr.mats || []).map((m) => esc(itName(m))).join(", ")}.`;
    return `${v.img ? `<img src="${v.img}" alt="" style="image-rendering:pixelated;max-height:150px;float:right">` : ""}<h2>${esc(r.name)}</h2><div class="muted">${esc([v.en, v.ko].filter((x) => x && x !== r.name).join(", "))}</div>
      <p><span class="pill">skin làng</span><span class="pill">${esc({ 0: "mặc định", 1: "chủ đề trung cổ", 2: "chủ đề tuyết / Giáng sinh", 3: "chủ đề Halloween" }[v.theme] || "")}</span></p>
      <p>Giá: ${cost}</p>
      <div class="note">Tên 13 ngôn ngữ đọc từ bảng villSkin; giá theo cột của bảng này, cùng cách đọc với skin building. Hình là sprite ${esc(v.sprite || "")} (bản thu nhỏ trong màn Skin của game), ghép theo tên và hình: bốn bản 00, 01, 02, 03 của mỗi loại ứng với mặc định, trung cổ, tuyết, Halloween. Riêng cổng Mithril em ghép với skin_thumb_gate_03 theo hình (cổng đá xám có chấn song kim loại); cổng 01 (vòm đá có dây leo) là ứng viên còn lại, chưa kiểm trong game.</div>`;
  }
  const b = r.b, pr = b.price;
  const cost = pr.event ? `${num(pr.amt)} × ${esc(itName(pr.event))} (vật phẩm sự kiện)` : `${num(pr.gold)} vàng và vật liệu xây dựng: ${pr.mats.map((m) => esc(itName(m))).join(", ")}`;
  return `${b.img ? `<img src="${b.img}" alt="" style="image-rendering:pixelated;max-height:150px;float:right">` : ""}<h2>${esc(r.name)}</h2>
    <div class="muted">${esc([b.en, b.ko].filter((x) => x && x !== r.name).join(", "))}</div>
    <p><span class="pill">chủ đề ${SK_THEME[b.theme] || b.theme}</span><span class="pill">building mã ${b.bid}</span></p>
    <p>Giá: ${cost}</p>
    <div class="note">Đọc từ bảng buildSkin; ${b.shot ? "" : `ảnh là sprite bd_a_${["", "cos", "halloween", "christmas"][b.theme]}_${String(b.bid).padStart(3, "0")} của đúng building, kiểm bằng mắt trên 54 ảnh. `} ${b.base ? "Ảnh là building gốc (bd_a_" + String(b.bid).padStart(3, "0") + "): không có sprite skin riêng cho skin này, nên chỉ có hình building gốc. " : ""}${b.shot ? "Ảnh cắt từ màn Xây Dựng trong game (APK không có sprite tòa Đấu Trường). " : b.img ? "" : "Chưa có ảnh cho skin này: không thấy sprite cùng mã building. "}Số lượng vật liệu xây dựng cho skin trung cổ nằm trong một cột bảng game không ghi nhãn, nên chỉ ghi tên loại. ${pr.event ? "Kẹo ngọt (Halloween) và Cây kẹo (Giáng sinh) là tiền tệ sự kiện để mua skin; chưa có nguồn nhận hai loại kẹo này." : ""}</div>`;
}
function ctDetail(r) {
  if (r.ct === "skin" || r.ct === "vill") return skinDetail(r);
  if (r.ct === "chief") {
    const ci = (window.COSIMG || {})[`chiefCostume|${r.g.idx}`];
    return `${ci ? `<img src="${ci}" alt="" style="image-rendering:pixelated;height:120px;float:right">` : ""}<h2>${esc(r.name)}</h2><div class="muted">Trang phục thị trưởng, mã ${r.g.idx}</div><p>${esc(r.g.desc) || "<span class='muted'>Không có mô tả.</span>"}</p>`;
  }
  if (r.ct === "pet") return `${(window.COSTUME_IMG || {})[r.key] ? `<img src="${(window.COSTUME_IMG || {})[r.key]}" alt="" style="image-rendering:pixelated;height:96px;float:right">` : ""}<h2>${esc(r.p.vi)}</h2><div class="muted">${esc(r.p.en)}, ${esc(r.p.ko)}</div><p>${esc(r.p.desc).replace(/\n/g, "<br>")}</p>
    <div class="note">${(() => { const src = CB.boxes.map((b) => { const it = b.items.find((x) => x.ko === r.p.ko); return it ? `${b.title}: ${(it.w / 1000).toLocaleString("vi-VN")}%` : ""; }).filter(Boolean); return src.length ? `<b>Nhận từ rương:</b> ${esc(src.join("; "))}. ` : ""; })()}Vé triệu hồi bán trong cửa hàng; pet đi theo một thợ săn, nhặt nguyên liệu thợ săn làm rơi để nộp cho Thị Trưởng và tăng HP của thợ săn đó (mô tả của game, giá trị phần trăm nằm trong dòng giá trị chưa đọc được). Hình ghép theo tên và hình dáng (không có bảng nối tên với sprite trong file game), có thể sai ở vài pet.</div>`;
  const c = r.c;
  const im = (window.COSTUME_IMG || {})[r.key];
  return `${im ? `<img src="${im}" alt="" style="image-rendering:pixelated;height:120px;float:right">` : ""}<h2>${esc(r.name)}</h2><div class="muted">${esc([c.en, c.ko].filter((x) => x && x !== r.name).join(", "))}</div>
    <p><span class="pill">${esc(r.group)}</span></p><p>${esc(c.desc || "").replace(/\n/g, "<br>") || "<span class='muted'>Chưa đọc được mô tả tiếng Việt từ cửa hàng.</span>"}</p>
    ${r.group === "Trang phục thợ săn" && c.code >= 752 ? `<p class="muted">Hình của các trang phục thợ săn mới (từ Royal Knight, mã 752) ghép theo thứ tự và chủ đề vì APK có 110 sprite cho 111 trang phục; riêng Mèo Ma và Nghệ Nhân Dây Cót đã đối chiếu với thợ săn đang mặc trong game, Blue Vacation chưa có sprite khớp.</p>` : ""}
    <p><b>Nhận từ rương:</b> ${(() => { const src = ctSources(c); return src.length ? src.map(esc).join("; ") : "không có trong ba hộp ngoại trang (Ánh tím, lấp lánh A, lấp lánh B) hay Rương bí mật Thị trưởng; chưa có nguồn cho cách nhận."; })()}</p>
    <div class="note">Mã loại lấy từ cột loại của bảng trang phục (0, 2, 3, 4); tên nhóm là tên wiki đặt, bảng game không ghi nhãn loại, và nhóm 3 được tách ba lô, bong bóng theo tên vì cùng một mã. Số phần trăm HP hoặc ATK trong mô tả lấy từ bài chính thức về rương và hộp ngoại trang khi câu mô tả khớp; món nào chưa có số chính thức thì ghi "một mức" chứ không đoán số. Xác suất hộp: trọng số trong bảng chia 1.000 (mỗi hộp cộng đủ 100%, khớp bảng chính thức). Rương bí mật Thị trưởng lấy từ bảng trong bài chính thức, ghép theo tên Việt nên có thể sót món đổi tên. Hình (nếu có) ghép theo thứ tự trong nhóm rồi kiểm bằng mắt; nhóm chưa có hình là chưa ghép được chắc chắn.</div>`;
}
if (W.rules) TABS.costumes = { label: "Ngoại trang", icon: (r) => (r.ct === "chief" ? cosImg(r.g, 32) : r.ct === "skin" ? img(r.b.img, 32) : r.ct === "vill" ? img(r.v.img, 32) : img((window.COSTUME_IMG || {})[r.key], 32)), rows: () => CT_ROWS, key: (r) => r.key, title: (r) => r.name, sub: (r) => r.group, text: (r) => [r.name, r.c && r.c.en, r.c && r.c.ko, r.p && r.p.en, r.group].join(" "), group: (r) => r.group, detail: ctDetail };
$("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
// Tab cũ "Trang phục & skin": buildSkin và villSkin lấy ảnh từ SKINS (ghép theo tên Hàn), cùng ảnh với tab Ngoại trang.
const skinImgOf = (g) => {
  const list = g.table === "buildSkin" ? SK.build : g.table === "villSkin" ? SK.vill : null;
  const hit = list && list.find((x) => x.en === g.name || x.vi === g.name || (g.ko && x.ko === g.ko));
  return hit ? hit.img || "" : "";
};
if (TABS.cosmetics) {
  const ic0 = TABS.cosmetics.icon, d0 = TABS.cosmetics.detail;
  TABS.cosmetics.icon = (g) => (g.table === "buildSkin" || g.table === "villSkin" ? img(skinImgOf(g), 32) : ic0(g));
  TABS.cosmetics.detail = (g) => { const si = skinImgOf(g); return (si ? `<img src="${si}" alt="" style="image-rendering:pixelated;max-height:120px;float:right">` : "") + d0(g); };
  $("tabs").innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-t="${k}"${k === tab ? " class=\"on\"" : ""}>${v.label}</button>`).join("");
}
