// Template sampul KASUSIN — dipakai sama persis di semua konten (Content 03 = acuan pertama).
// Butuh helper rr() dari lib scene dan SANS = '"Segoe UI Black", "Arial Black", "Segoe UI", Arial, sans-serif'.
// Pakai: coverTemplate(ctx, { caseNo: 'KASUS #NN', title: ['BARIS 1','BARIS 2','BARIS 3'], drawVisual: (ctx) => { ... } })
// ===== KASUSIN cover template (sama untuk semua konten) =====
// 1080x1920 PNG. Semua elemen penting di area tengah 1080x1440 (y 240–1680).
// Visual utama di 2/3 atas area tengah (y 260–1120), label kasus + judul di sepertiga bawah (y 1120–1680).
// Judul: sans-serif tebal, KAPITAL, putih dengan bayangan gelap. Label: kotak merah tua. Latar gelap + cahaya hangat. Tidak ada teks lain.
const COVER = { top: 240, bottom: 1680 };
function coverTemplate(ctx, { caseNo, title, drawVisual }) {
  // dark background with warm light
  ctx.fillStyle = '#14121a'; ctx.fillRect(0, 0, 1080, 1920);
  drawVisual(ctx);
  // darken toward the title zone so text always reads
  const g = ctx.createLinearGradient(0, 1000, 0, 1720); g.addColorStop(0, 'rgba(10,9,14,0)'); g.addColorStop(0.45, 'rgba(10,9,14,0.82)'); g.addColorStop(1, 'rgba(10,9,14,0.95)');
  ctx.fillStyle = g; ctx.fillRect(0, 1000, 1080, 920);
  // title (2–3 lines, bottom-aligned to the lower third of the central area)
  const size = title.length > 2 ? 118 : 132, lh = size * 1.06, lastY = 1580, firstY = lastY - (title.length - 1) * lh;
  title.forEach((ln, i) => {
    ctx.save(); ctx.font = `900 ${size}px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(ln).width, sc = Math.min(1, 980 / w); ctx.translate(540, firstY + i * lh); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10; ctx.fillStyle = '#fff'; ctx.fillText(ln, 0, 0);
    ctx.shadowColor = 'transparent'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeText(ln, 0, 0); ctx.restore();
  });
  // case label in a dark-red box, just above the title
  ctx.save(); ctx.font = `900 50px ${SANS}`; const lw = ctx.measureText(caseNo).width + 60, ly = firstY - lh * 0.5 - 62;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; rr(ctx, 540 - lw / 2, ly - 40, lw, 80, 10, '#8E2E28', null); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(caseNo, 540, ly + 3); ctx.restore();
}

// ----- Content 03 visual: cashier in front of the iron safe, three cowboy robber silhouettes behind -----
function visual03(ctx) {
  const t = 2.0;
  for (let r = 0; r < 32; r++) for (let c = 0; c < 6; c++) { const bx = c * 200 - (r % 2) * 100, by = r * 60; rect(ctx, bx, by, 196, 56, `rgba(255,255,255,${0.03 + A().rand(r * 7 + c) * 0.05})`, 'rgba(0,0,0,0.4)', 3); }
  glow(ctx, 560, 640, 760, '#FFD98A', 0.55); glow(ctx, 560, 700, 360, '#F6C66E', 0.3);
  [[200, 470, 1.15], [540, 400, 1.35], [880, 470, 1.15]].forEach(([x, y, s]) => robberShadow(ctx, x, y, s, 1.25));
  safe(ctx, 560, 640, 380, 520, { dial: 0.4 });
