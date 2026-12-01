// Gắn trang build vào wiki thành tab "Build trang bị" (nhóm Trang bị), mở ở #builder. Nạp sau app.js của wiki, trước nav.js.
(() => {
  if (typeof TABS === "undefined") return;
  window.GB_IMG_BASE = "";
  const sel = (id, opts) => `<select id="${id}" class="input">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>`;
  const COLORS = [[3, "Tím"], [2, "Cam"], [1, "Xanh dương"], [0, "Trắng"]];
  const html = () => `<div id="gb-root" class="gb">
  <p class="gb-intro">Chọn class gốc và tính cách, rồi bấm từng ô để chọn loại đồ, món và dòng. Bảng bên dưới đếm số dòng theo chỉ số và cộng giá trị hiện tại, giá trị nếu kế thừa lên max.</p>
  <details class="gb-src"><summary>Nguồn dữ liệu và giới hạn</summary>
    <p>Khoảng min~max của dòng thường lấy từ trang TheGoddess (cộng đồng), khớp mọi khoảng đọc trong game; chưa kiểm bằng APK. Khoảng của dòng Unique đọc từ APK. Cách cộng tốc chạy theo trang HwiHuang (nguồn Chú Phan Văn Viên). Dòng xanh lá (Tôi Rèn) lấy từ bảng "Tùy chọn Tôi Luyện Hỏa Ngục" (ảnh cộng đồng, không rõ tác giả): cấp SSS ứng với Chaos, cấp L ứng với Abyss. Khoảng của dòng đá chưa có nguồn nên không vào Min/Max. Bảng crit và né nền theo class và màu dòng chỉ số là ảnh cộng đồng, không rõ tác giả; Kỵ sĩ Bóng Đêm chưa có trong bảng.</p>
  </details>
  <div class="gb-layout">
    <section class="gb-left">
      <div class="game-panel">
        <div class="gb-bar">
          <label>Class gốc ${sel("cls", [["", "Chọn class…"], ["Berserker", "Berserker"], ["Paladin", "Paladin"], ["Ranger", "Cung thủ (Ranger)"], ["Sorcerer", "Pháp sư (Sorcerer)"], ["Dark Knight", "Kỵ sĩ Bóng Đêm (Dark Knight)"]])}</label>
          <label>Tính cách ${sel("trait", [["", "Không có"], ["nimble", "Nimble (né +3)"], ["sharp", "Sharp (crit +3)"], ["fast", "Chạy nhanh (tốc chạy +10)"], ["hero", "Tinh thần Anh hùng (tốc chạy +7)"]])}</label>
          <label>Màu dòng Crit ${sel("clr-crit", COLORS)}</label>
          <label>Màu dòng Né ${sel("clr-dodge", COLORS)}</label>
          <label>Trang bị thú cưỡi ${sel("mrank", [[0, "Không có"], [1, "Bậc B"], [2, "Bậc A"], [3, "Bậc S"]])}</label>
        </div>
        <div class="gb-bar">
          <label>Tên build <input id="build-name" class="input" placeholder="vd: DK boss v2"></label>
          <button type="button" id="btn-save" class="btn small">Lưu build</button>
          <select id="saved" class="input" aria-label="Build đã lưu"><option value="">Build đã lưu…</option></select>
          <button type="button" id="btn-del" class="btn small ghost">Xoá bản lưu</button>
          <button type="button" id="btn-reset" class="btn small ghost">Xoá build</button>
        </div>
        <div id="ring" class="ring"></div>
        <div id="stat-panel" class="stat-panel"></div>
      </div>
      <div id="counter" class="game-panel stats"></div>
    </section>
    <aside class="gb-right">
      <div id="calc-cd" class="game-panel calc-card"></div>
      <div id="calc-ls" class="game-panel calc-card"></div>
    </aside>
  </div>
  <div id="calc-mv" class="game-panel calc-card gb-wide"></div>
  <dialog id="slot-dlg" class="slot-dlg" aria-labelledby="dlg-title">
    <div class="dlg-head"><h2 id="dlg-title"></h2><button type="button" id="dlg-close" class="btn small ghost">Đóng</button></div>
    <div id="dlg-body"></div>
    <div class="dlg-actions"><button type="button" id="dlg-clear" class="btn small ghost">Xoá ô này</button><button type="button" id="dlg-done" class="btn small">Xong</button></div>
  </dialog>
</div>`;
  TABS.builder = {
    label: "Build trang bị", raw: true,
    rows: () => [{ id: "b" }], key: (r) => r.id, title: () => "Build trang bị", sub: () => "đếm dòng, crit, né, hút máu, tốc chạy",
    text: () => "build trang bị đếm dòng crit né hút máu tốc chạy giày gió dây rồng unique chaos abyss tôi rèn rune",
    detail: () => { setTimeout(() => window.GB_APP && window.GB_APP.mount(), 0); return html(); },
  };
})();
