// Mô tả ngoại trang còn chữ giữ chỗ valueFirst: lấy số chính thức từ bài Zendesk (rương/hộp ngoại trang) khi câu mô tả khớp,
// món còn lại bảng game không ghi số này nên chỉ nói rõ là chưa có số, không điền số suy đoán.
(() => {
  const BS = String.fromCharCode(92), NL = String.fromCharCode(10);
  const norm = (s) => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/ +/g, " ").replace(/[\r\n\t]+/g, " ").trim();
  const esc = (s) => s.split("").map((ch) => ("^$.*+?()[]{}|".includes(ch) ? BS + ch : ch)).join("");
  const G = window.GUIDES || {};
  const text = Object.values(G).map((x) => norm((x && x.html) || "")).join(" ");
  for (const c of [...(window.COSTUMES || []), ...(window.LOOTPETS || [])]) {
    if (!/valueFirst/.test(c.desc || "")) continue;
    const parts = c.desc.split(NL), last = norm(parts.pop());
    const m = text.match(new RegExp(esc(last).replace("valueFirst", "([0-9]+(?:[.,][0-9]+)?)")));
    c.official = !!m;
    const joined = [...parts, last].join(NL);
    c.desc = m ? joined.replace(/valueFirst/g, m[1].replace(".", ",")) : joined.replace(/valueFirst ?%/g, "một mức (chưa có số chính thức)").replace(/valueFirst/g, "một mức");
    c.noNum = !m;
  }
})();
