// Frames every photo cell so the head is never cut:
// portrait cells put the face at ~30% height with headroom; full-length cells keep head and feet;
// detail cells (data-detail="x y" in %) keep the head either fully inside or fully outside.
(function(){
  const M = window.META;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  document.querySelectorAll('.ph').forEach(el => {
    const m = (el.style.backgroundImage || '').match(/img\/(\d{4})\.jpg/); if (!m) return;
    const d = M[m[1]]; if (!d) { console.warn('no meta', m[1]); return; }
    const W = el.offsetWidth, H = el.offsetHeight, z = parseFloat(el.dataset.zoom || 1);
    const s = Math.max(W / d.w, H / d.h) * z, sw = d.w * s, sh = d.h * s;
    let ox, oy;
    const bodyH = (d.bot - d.top) * sh;
    const full = el.dataset.full !== undefined || ((d.bot - d.top) > 0.6 && d.bot < 0.99 && !el.dataset.detail);
    if (el.dataset.detail) {
      const [px, py] = el.dataset.detail.split(' ').map(parseFloat);
      ox = px / 100 * sw - W / 2; oy = py / 100 * sh - H / 2;
    } else if (full) {
      ox = (d.left + d.right) / 2 * sw - W / 2;
      oy = bodyH <= H * 0.97 ? (d.top + d.bot) / 2 * sh - H / 2 : d.htop * sh - 0.04 * H;
    } else {
      ox = d.hx * sw - W / 2;
      oy = d.hy * sh - H * 0.32;
    }
    ox = clamp(ox, 0, sw - W); oy = clamp(oy, 0, sh - H);
    // head guard: fully inside with a little air, or (detail cells only) fully outside
    const ht = d.htop * sh, hb = d.hbot * sh, air = 0.035 * H;
    const inside = ht - oy >= Math.min(air, ht) - 0.5 && hb - oy <= H;
    if (!inside) {
      if (el.dataset.detail && hb + 2 <= sh - H) oy = hb + 2;                                // push the head out below the chin
      else oy = clamp(Math.min(oy, ht - air), 0, sh - H);                                  // bring the head in
    }
    el.style.backgroundSize = `${sw}px ${sh}px`;
    el.style.backgroundPosition = `${-ox}px ${-oy}px`;
    const hy0 = ht - oy, hy1 = hb - oy;
    el.dataset.check = (hy0 >= -0.5 && hy1 <= H + 0.5) ? 'head-in' : (hy1 <= 0 || hy0 >= H) ? 'head-out' : 'HEAD-CUT';
  });
})();
