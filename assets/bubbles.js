// Soft floating bubbles behind the page, the same drifting specks as in the Calm Switch video
// (peach and mint dots rising slowly, swaying, gently pulsing). Sits under all content, never blocks clicks.
// Turns itself off for people who ask their device for reduced motion.
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  document.body.appendChild(c);
  var x = c.getContext("2d");
  var seed = 909;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var N = 26, dots = [];
  for (var i = 0; i < N; i++) dots.push({ x: rnd(), y: rnd(), s: 2.2 + rnd() * 3.6, v: 5 + rnd() * 9, ph: rnd() * 6.28, mint: i % 3 === 0 });
  var w = 0, h = 0, dpr = 1;
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener("resize", size);
  var t0 = performance.now();
  function frame(now) {
    var t = (now - t0) / 1000;
    x.clearRect(0, 0, w, h);
    for (var i = 0; i < N; i++) {
      var p = dots[i];
      var y = ((p.y * h - p.v * t) % h + h) % h;
      var px = p.x * w + 10 * Math.sin(t * 0.15 + p.ph);
      x.globalAlpha = 0.55 * (0.5 + 0.3 * Math.sin(t * 0.4 + p.ph));
      x.fillStyle = p.mint ? "#9EDBD0" : "#F6C9A8";
      x.beginPath(); x.arc(px, y, p.s, 0, 6.2832); x.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
