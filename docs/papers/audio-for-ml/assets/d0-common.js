/* Shared helpers for the Audio-for-ML lesson (repo ZoroZoro95/Audio-For-ML at b7bae07).
   d1–d6 hold the drawings, one entry per data-draw name, each redrawn on every step and control change.
   Numbers marked // nb:<name> come from that notebook's printed output; everything else is arithmetic
   done live in the browser, or arrays we precomputed with the repo's own settings (d0-data.js). */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const V = (RD.afml = {});
  V.W = 640;
  const TAU = 2 * Math.PI;
  V.TAU = TAU;

  V.range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  V.lin = (a, b, n) => V.range(n, (i) => a + ((b - a) * i) / (n - 1));
  V.round = (v, d = 2) => { const p = 10 ** d; return Math.round(v * p) / p; };
  V.f = (v, d = 2) => (Math.abs(v) < 1e-9 ? "0" : (+v.toFixed(d)).toString());
  V.rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  // The three-tone toy from combining_sinosuids / Matching_freq: 1 kHz sample rate, 1 s.
  V.toy = (t) => Math.sin(TAU * 5 * t) + 0.6 * Math.sin(TAU * 12 * t) + 0.3 * Math.sin(TAU * 25 * t);

  // Real DFT of an array at a (possibly fractional) bin k: returns {re, im, mag}.
  V.dftAt = (x, k, N = x.length) => {
    let re = 0, im = 0;
    for (let n = 0; n < x.length; n++) { const a = (-TAU * k * n) / N; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); }
    return { re, im, mag: Math.hypot(re, im) };
  };
  V.hann = (N) => V.range(N, (n) => 0.5 - 0.5 * Math.cos((TAU * n) / (N - 1)));   // np.hanning

  // Plot helpers --------------------------------------------------------------
  // A waveform: ys sampled at xs, inside c.plot; returns the plot scales.
  V.wave = (c, xs, ys, o = {}) => c.plot({ series: [{ x: xs, y: ys, tone: o.tone || "bridge", width: o.width || 1.8, dim: o.dim }].concat(o.more || []),
    x: o.x || 0, y: o.y || 0, w: o.w || 640, h: o.h || 200, xmin: o.xmin ?? xs[0], xmax: o.xmax ?? xs[xs.length - 1], ymin: o.ymin ?? -2, ymax: o.ymax ?? 2,
    xlabel: o.xlabel, ylabel: o.ylabel, ml: o.ml ?? 46, mb: o.mb ?? (o.xlabel ? 40 : 22), mt: o.mt ?? 10, xFmt: o.xFmt, yFmt: o.yFmt });
  // Stems on an existing plot.
  V.stems = (c, p, xs, ys, o = {}) => xs.forEach((x, i) => {
    const hl = o.hl ? o.hl(x, i) : false;
    const tone = o.toneOf ? o.toneOf(x, i) : o.tone || "paper";
    c.line(p.X(x), p.Y(0), p.X(x), p.Y(ys[i]), { tone, width: hl ? 3 : 1.6, dim: o.dim });
    c.dot(p.X(x), p.Y(ys[i]), { tone, r: hl ? 5 : 3, dim: o.dim, noOcc: true });
  });

  // Heatmaps: grid {rows, cols, at(i, j) -> 0..1}, row 0 drawn at the bottom. Rendered as one image.
  const STOPS = [[0, 0, 4], [59, 15, 112], [140, 41, 129], [222, 73, 104], [254, 159, 109], [252, 253, 191]]; // magma-like
  V.cmap = (t) => {
    t = Math.max(0, Math.min(1, t)) * (STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(t)), f = t - i, a = STOPS[i], b = STOPS[i + 1];
    return [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * f));
  };
  const DIV = (t) => { // diverging blue-white-red for signed values, t in -1..1
    t = Math.max(-1, Math.min(1, t));
    const w = [245, 245, 245], blue = [44, 110, 196], red = [206, 60, 60], e = t < 0 ? blue : red, f = Math.abs(t);
    return [0, 1, 2].map((q) => Math.round(w[q] + (e[q] - w[q]) * f));
  };
  V.heat = (c, o) => {
    const cv = document.createElement("canvas"); cv.width = o.cols; cv.height = o.rows;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(o.cols, o.rows);
    for (let i = 0; i < o.rows; i++) for (let j = 0; j < o.cols; j++) {
      const v = o.at(i, j), rgb = o.signed ? DIV(v) : V.cmap(v), p = ((o.rows - 1 - i) * o.cols + j) * 4;
      img.data[p] = rgb[0]; img.data[p + 1] = rgb[1]; img.data[p + 2] = rgb[2]; img.data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const g = c.group({ dim: o.dim });
    c.add(RD._h("image", { href: cv.toDataURL(), x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: "none", style: "image-rendering:pixelated" }), g);
    c.add(RD._h("rect", { x: o.x, y: o.y, width: o.w, height: o.h, class: "f-none s-muted", "stroke-width": 1 }), g);
    c.occupy({ x: o.x, y: o.y, w: o.w, h: o.h, kind: "box" });
    return { X: (j) => o.x + ((j + 0.5) / o.cols) * o.w, Y: (i) => o.y + o.h - ((i + 0.5) / o.rows) * o.h };
  };
  V.decode = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  V.grid = (d) => { const a = V.decode(d.b64); return { rows: d.rows, cols: d.cols, at: (i, j) => a[i * d.cols + j] / 255 }; };

  // Boards, chains, code -------------------------------------------------------
  V.board = (c, rows, s, o = {}) => {
    c.clear();
    const n = rows.length, top = o.top ?? 6, H = o.H ?? 360, rowH = o.rowH ?? Math.min(70, Math.floor((H - top - 4) / n)), split = o.split ?? 280;
    rows.forEach(([q, a, tone], i) => {
      if (s < i + 1 && !o.all) return;
      const y = top + i * rowH, now = s === i + 1;
      c.box({ x: 8, y, w: 624, h: rowH - 8, tone: "muted", hl: now, dim: o.all && s < i + 1 });
      c.text(22, y + (rowH - 8) / 2 + 5, q, { size: 13.5, weight: now ? 700 : 400, maxW: split - 26, lines: 2, valign: "middle", inBox: true });
      c.box({ x: split + 8, y: y + 7, w: 624 - split - 8, h: rowH - 22, label: a, size: 13, tone, hl: now });
    });
  };
  V.chain = (c, items, o = {}) => {
    const n = items.length, gap = o.gap ?? 26, x0 = o.x ?? 8, w = o.w ?? Math.floor((624 - gap * (n - 1)) / n), h = o.h ?? 64, y = o.y ?? 40;
    const out = [];
    items.forEach(([label, sub, tone, hl, dim], i) => {
      const b = c.box({ x: x0 + i * (w + gap), y, w, h, label, sub, tone, hl, dim, size: o.size || 14 });
      if (i) c.connect(out[i - 1], b, { tone: "muted", dim });
      out.push(b);
    });
    return out;
  };
  V.code = (c, lines, hl = [], o = {}) => {
    const x = o.x ?? 16, y0 = o.y ?? 30, lh = o.lh ?? 24;
    c.box({ x: 8, y: y0 - 22, w: 624, h: lines.length * lh + 16, tone: "muted" });
    lines.forEach((l, i) => {
      if (hl.includes(i)) c.box({ x: 12, y: y0 + i * lh - 16, w: 616, h: lh - 2, tone: "predict", hl: true, r: 4 });
      c.text(x + 4, y0 + i * lh, l, { size: o.size || 13, mono: true, inBox: true, maxW: 600, lines: 1, tone: hl.includes(i) ? "ink" : "muted" });
    });
    return y0 + lines.length * lh;
  };
  V.title = (c, str, tone = "muted", y = 18) => c.text(632, y, str, { size: 13, anchor: "end", weight: 700, tone });
  // A labelled equation line in mono.
  V.eq = (c, x, y, str, o = {}) => c.text(x, y, str, { mono: true, size: o.size || 14, tone: o.tone, anchor: o.anchor, weight: o.weight, maxW: o.maxW || 620, lines: 1 });
})();

// Expose the kit's element maker for helpers that build raw SVG (images).
(function () {
  window.RD = window.RD || {};
  RD._h = RD._h || ((tag, attrs = {}) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => v !== undefined && el.setAttribute(k, v));
    return el;
  });
})();
