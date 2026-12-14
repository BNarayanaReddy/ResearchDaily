/* Drawings for chapters "Waves" and "The Fourier idea" (pages 1–13). */
(function () {
  const D = RD.drawings, V = RD.afml, TAU = 2 * Math.PI;

  // 1. samples
  D["samples"] = (fig, k) => {
    const fs = k.slider({ label: "sample rate", min: 10, max: 200, step: 5, value: 60, fmt: (v) => `${v} Hz` });
    k.follow(fs, { 1: 60, 2: 40 });
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const xs = V.lin(0, 1, 500), f = (t) => Math.sin(TAU * 5 * t);
      const p = V.wave(c, xs, xs.map(f), { h: 250, ymin: -1.3, ymax: 1.3, xlabel: "time (s)", ylabel: "voltage" });
      if (s >= 2) {
        const n = Math.floor(fs.value) + 1;
        for (let i = 0; i < n; i++) {
          const t = i / fs.value; if (t > 1) break;
          c.line(p.X(t), p.Y(0), p.X(t), p.Y(f(t)), { tone: "paper", width: 1 });
          c.dot(p.X(t), p.Y(f(t)), { tone: "paper", r: 3.2, noOcc: true });
        }
        c.text(70, 280, `${fs.value} samples per second → one every ${V.f(1000 / fs.value, 1)} ms`, { size: 13, tone: "paper", mono: true });
      }
      if (s >= 3) {
        const arr = V.range(6, (i) => V.f(f(i / fs.value), 2));
        c.text(70, 306, `x = [${arr.join(", ")}, …]   time of x[n] = n / ${fs.value}`, { size: 13, mono: true, tone: s === 3 ? "predict" : "muted" });
      }
      if (s >= 4) c.box({ x: 400, y: 14, w: 226, h: 50, label: "661,500 samples", sub: "30 s × 22,050 Hz", tone: "predict", hl: true });
    };
  };

  // 2. sinusoid
  D["sinusoid"] = (fig, k) => {
    const f = k.slider({ label: "f", min: 1, max: 10, step: 1, value: 5, fmt: (v) => `${v} Hz` });
    const A = k.slider({ label: "A", min: 0.2, max: 1.5, step: 0.1, value: 1, fmt: (v) => v.toFixed(1) });
    const ph = k.slider({ label: "φ", min: 0, max: 360, step: 15, value: 0, fmt: (v) => `${v}°` });
    k.follow(f, { 1: 5, 2: 8, 3: 5 }); k.follow(A, { 1: 1, 3: 0.5, 4: 1 }); k.follow(ph, { 1: 0, 4: 180 });
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const xs = V.lin(0, 1, 600), phi = (ph.value * Math.PI) / 180;
      const y = xs.map((t) => A.value * Math.sin(TAU * f.value * t + phi));
      const ref = { x: xs, y: xs.map((t) => Math.sin(TAU * 5 * t)), tone: "muted", dash: true, width: 1.2 };
      const more = [ref];
      if (s >= 5) more.push({ x: xs, y: xs.map((t, i) => y[i] + A.value * Math.sin(TAU * f.value * t + phi + Math.PI)), tone: "predict", width: 2.6, dash: true });
      V.wave(c, xs, y, { h: 250, ymin: -1.6, ymax: 1.6, xlabel: "time (s)", more, tone: "bridge" });
      const label = s >= 5 ? "y + (y shifted by π) = 0" : `y = ${A.value.toFixed(1)}·sin(2π·${f.value}·t + ${ph.value}°)`;
      c.text(70, 285, label, { mono: true, size: 14, tone: s >= 5 ? "predict" : "bridge" });
    };
  };

  // 3. superposition
  D["superposition"] = (fig, k) => {
    const c = k.canvas(640, 380);
    const xs = V.lin(0, 0.5, 500);
    const comps = [[5, 1, "5 Hz, A 1.0"], [12, 0.6, "12 Hz, A 0.6"], [25, 0.3, "25 Hz, A 0.3"]];
    return (s) => {
      c.clear();
      if (s <= 4) {
        comps.forEach(([fr, a, lab], i) => {
          const p = V.wave(c, xs, xs.map((t) => a * Math.sin(TAU * fr * t)), { y: i * 70, h: 70, ymin: -1.2, ymax: 1.2, mb: 6, ml: 100, tone: "bridge", dim: s === 3 });
          c.text(8, i * 70 + 40, lab, { size: 12, tone: "bridge", dim: s === 3 });
          if (s === 2) { c.line(p.X(0.1), i * 70 + 8, p.X(0.1), i * 70 + 62, { tone: "predict", width: 2 }); }
          if (s === 4) c.text(560, i * 70 + 40, "← recovered?", { size: 12, tone: "predict" });
        });
        if (s >= 2) {
          const p = V.wave(c, xs, xs.map(V.toy), { y: 215, h: 160, ymin: -2, ymax: 2, ml: 100, xlabel: "time (s)", tone: "paper" });
          c.text(8, 290, "sum", { size: 13, weight: 700, tone: "paper" });
          if (s === 2) { c.line(p.X(0.1), 225, p.X(0.1), 330, { tone: "predict", width: 2 }); c.dot(p.X(0.1), p.Y(V.toy(0.1)), { tone: "predict", r: 6 }); c.label(p.X(0.1) + 70, p.Y(V.toy(0.1)) - 6, "0 + 0.571 + 0 = 0.571", { tone: "predict", size: 13, mono: true }); }
          if (s === 4) c.arrow(300, 222, 300, 200, { tone: "predict", width: 2, label: "Fourier: split it back" });
        }
      } else {
        const xs2 = V.lin(0, 0.025, 800), f0 = 120;
        const vowel = (t) => { let v = 0; for (let h = 1; h <= 30; h++) { const env = Math.exp(-((h * f0 - 700) ** 2) / (2 * 250 ** 2)) + 0.6 * Math.exp(-((h * f0 - 1200) ** 2) / (2 * 300 ** 2)) + 0.15; v += (env * Math.sin(TAU * h * f0 * t + h * 0.7)) / Math.sqrt(h); } return v / 3; };
        V.wave(c, xs2, xs2.map(vowel), { h: 200, ymin: -1.3, ymax: 1.3, xlabel: "time (s), 25 ms", tone: "bridge", xFmt: (v) => `${Math.round(v * 1000)} ms` });
        c.text(70, 230, "a vowel-like wave: harmonics of 120 Hz (illustrative)", { size: 13, tone: "muted" });
        const p = c.plot({ series: [], y: 240, h: 140, xmin: 0, xmax: 3600, ymin: 0, ymax: 1.3, ml: 58, mb: 36, xlabel: "frequency (Hz)" });
        for (let h = 1; h <= 30; h++) { const fr = h * f0; const a = (Math.exp(-((fr - 700) ** 2) / (2 * 250 ** 2)) + 0.6 * Math.exp(-((fr - 1200) ** 2) / (2 * 300 ** 2)) + 0.15) / Math.sqrt(h); c.line(p.X(fr), p.Y(0), p.X(fr), p.Y(a), { tone: "paper", width: 2 }); }
      }
    };
  };

  // 4. convolution
  D["convolution"] = (fig, k) => {
    const sh = k.slider({ label: "shift", min: 0, max: 3, value: 0 });
    k.follow(sh, { 1: 0, 2: 0, 3: 1, 4: 3 });
    const c = k.canvas(640, 320);
    const x = [1, 2, 1], hk = [1, 0.5], y = [1, 2.5, 2, 0.5], W = 70, X0 = 150;
    return (s) => {
      c.clear();
      c.text(20, 62, "signal", { size: 13, tone: "bridge", weight: 700 });
      x.forEach((v, i) => c.box({ x: X0 + i * W, y: 40, w: W - 8, h: 40, label: String(v), tone: "bridge", mono: true }));
      c.text(20, 132, "filter", { size: 13, tone: "take", weight: 700 });
      if (s === 1) hk.forEach((v, i) => c.box({ x: X0 + i * W, y: 110, w: W - 8, h: 40, label: String(v), tone: "take", mono: true }));
      const m = sh.value;
      if (s >= 2) {
        // flipped filter [0.5, 1] placed so that its "1" sits under signal index m
        const fl = [0.5, 1];
        fl.forEach((v, i) => { const pos = m - 1 + i; c.box({ x: X0 + pos * W, y: 110, w: W - 8, h: 40, label: String(v), tone: "take", mono: true, hl: true }); });
        const terms = [];
        fl.forEach((v, i) => { const pos = m - 1 + i; if (pos >= 0 && pos < 3) terms.push(`${x[pos]}×${v}`); });
        c.text(X0, 190, `out[${m}] = ${terms.join(" + ")} = ${y[m]}`, { mono: true, size: 15, tone: "predict" });
      }
      c.text(20, 252, "output", { size: 13, tone: "paper", weight: 700 });
      const shown = s === 1 ? -1 : s >= 4 ? 3 : m;
      y.forEach((v, i) => c.box({ x: X0 + (i - 1) * W + W, y: 230, w: W - 8, h: 40, label: i <= shown ? String(v) : "?", tone: "paper", mono: true, hl: i === m && s >= 2, dim: i > shown }));
      if (s >= 5) c.box({ x: 440, y: 30, w: 190, h: 60, label: "nn.Conv1d", sub: "same sum, learned kernel", tone: "take" });
    };
  };

  // 5. echo
  D["echo"] = (fig, k) => {
    const c = k.canvas(640, 340);
    return (s) => {
      c.clear();
      const env = (y0, h, t0, t1, a, p, tone, dim) => { c.add(RD._h("rect", { x: p.X(t0), y: p.Y(a), width: p.X(t1) - p.X(t0), height: p.Y(-a) - p.Y(a), class: `f-${tone} softer s-${tone}${dim ? " rdx-dim" : ""}` })); };
      // input
      let p = c.plot({ series: [], y: 0, h: 90, xmin: 0, xmax: 0.65, ymin: -1.6, ymax: 1.6, ml: 90, mb: 18, xFmt: () => "", yFmt: () => "" });
      c.text(8, 50, "input 440 Hz", { size: 12, tone: "bridge" });
      env(0, 90, 0, 0.5, 1, p, "bridge", s >= 3 && s !== 4 && false);
      // impulse response
      p = c.plot({ series: [], y: 95, h: 90, xmin: 0, xmax: 0.65, ymin: 0, ymax: 1.2, ml: 90, mb: 18, xFmt: () => "", yFmt: () => "" });
      c.text(8, 145, "impulse resp.", { size: 12, tone: "take" });
      c.line(p.X(0), p.Y(0), p.X(0), p.Y(1), { tone: "take", width: 3 }); c.dot(p.X(0), p.Y(1), { tone: "take" });
      if (s >= 2) { c.line(p.X(0.1), p.Y(0), p.X(0.1), p.Y(0.5), { tone: "take", width: 3 }); c.dot(p.X(0.1), p.Y(0.5), { tone: "take" }); c.label(p.X(0.1) + 60, p.Y(0.55), "0.5 at 1,600 samples", { tone: "take", size: 12 }); }
      if (s >= 3) {
        p = c.plot({ series: [], y: 190, h: 150, xmin: 0, xmax: 0.65, ymin: -1.8, ymax: 1.8, ml: 90, mb: 34, xlabel: "time (s)" });
        c.text(8, 265, "output", { size: 12, tone: "paper" });
        env(0, 0, 0, 0.5, 1, p, "bridge");
        env(0, 0, 0.1, 0.6, 0.5, p, "take");
        if (s >= 5) { env(0, 0, 0.1, 0.5, 1.5, p, "predict"); c.label(p.X(0.3), p.Y(1.5) - 6, "peaks add: 1 + 0.5 = 1.5", { tone: "predict", size: 13 }); }
        if (s >= 4) { c.line(p.X(0.6), p.Y(-1.8), p.X(0.6), p.Y(1.8), { tone: "predict", dash: true }); c.label(p.X(0.6) - 4, p.Y(-1.35), "9,600 samples = 0.6 s", { tone: "predict", size: 12, anchor: "end" }); }
      }
      if (s >= 6) c.box({ x: 420, y: 6, w: 210, h: 48, label: "room = 1000s of taps", sub: "reverb augmentation", tone: "muted", hl: true });
    };
  };

  // 6. matching
  D["matching"] = (fig, k) => {
    const tf = k.toggle({ label: "test", options: ["5", "8", "12", "18", "25"], value: "12" });
    k.follow(tf, { 1: "12", 5: "8" });
    const c = k.canvas(640, 360);
    const N = 1000, t = V.range(N, (i) => i / N), x = t.map(V.toy);
    return (s) => {
      c.clear();
      const f = +tf.value, test = t.map((u) => Math.sin(TAU * f * u)), prod = x.map((v, i) => v * test[i]);
      const score = prod.reduce((a, b) => a + b, 0);
      const view = 250; // first 0.25 s
      const xs = t.slice(0, view);
      V.wave(c, xs, x.slice(0, view), { h: 150, ymin: -2, ymax: 2, mb: 18, ml: 70, tone: "paper", xFmt: () => "",
        more: [{ x: xs, y: test.slice(0, view), tone: "take", width: 1.6, dim: s < 1 }] });
      c.text(8, 60, "signal", { size: 12, tone: "paper" }); c.text(8, 80, `${f} Hz test`, { size: 12, tone: "take" });
      if (s >= 2) {
        const p = c.plot({ series: [{ x: xs, y: prod.slice(0, view), tone: "predict", width: 1.4 }], y: 155, h: 140, xmin: 0, xmax: 0.25, ymin: -2, ymax: 2, ml: 70, mb: 30, xlabel: "time (s), first quarter shown" });
        let d = `M${p.X(0)},${p.Y(0)}`; xs.forEach((u, i) => (d += ` L${p.X(u).toFixed(1)},${p.Y(prod[i]).toFixed(1)}`)); d += ` L${p.X(xs[view - 1])},${p.Y(0)} Z`;
        c.path(d, { fill: "predict", soft: true, tone: "predict", width: 0.5 });
        c.text(8, 225, "product", { size: 12, tone: "predict" });
      }
      if (s >= 3) c.box({ x: 410, y: 312, w: 220, h: 42, label: `sum = ${Math.abs(score) < 1e-6 ? "0" : V.f(score, 1)}`, tone: Math.abs(score) > 1 ? "code" : "bad", hl: s >= 4, mono: true });
    };
  };

  // 7. scan
  D["scan"] = (fig, k) => {
    const c = k.canvas(640, 320);
    const N = 1000, t = V.range(N, (i) => i / N), x = t.map(V.toy);
    const fr = V.range(40, (i) => i + 1), sc = fr.map((f) => Math.abs(x.reduce((a, v, i) => a + v * Math.sin(TAU * f * t[i]), 0)));
    return (s) => {
      c.clear();
      const p = c.plot({ series: [], h: 300, xmin: 0, xmax: 41, ymin: 0, ymax: 560, xlabel: "test frequency (Hz)", ylabel: "|score|" });
      const upto = s === 1 ? 40 : 40;
      V.stems(c, p, fr.slice(0, upto), sc.slice(0, upto), { toneOf: (f) => (s >= 2 && [5, 12, 25].includes(f) ? "paper" : "muted"), hl: (f) => s >= 2 && [5, 12, 25].includes(f) });
      if (s >= 2) [[5, 500], [12, 300], [25, 150]].forEach(([f, v]) => c.label(p.X(f) + 6, p.Y(v) - 10, String(v), { tone: "paper", size: 13, mono: true, anchor: "start" }));
      if (s >= 3) c.box({ x: 400, y: 30, w: 220, h: 56, label: "500 : 300 : 150", sub: "= 1.0 : 0.6 : 0.3", tone: "predict", hl: s === 3, mono: true });
      if (s >= 4) c.box({ x: 400, y: 100, w: 220, h: 48, label: "this is a spectrum", tone: "code", hl: true });
    };
  };

  // 8. half
  D["half"] = (fig, k) => {
    const A = k.slider({ label: "A", min: 0.1, max: 1, step: 0.1, value: 1, fmt: (v) => v.toFixed(1) });
    const Nn = k.slider({ label: "N", min: 200, max: 2000, step: 200, value: 1000 });
    k.follow(A, { 1: 1, 3: 1, 4: 0.6 });
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const a = A.value, xs = V.lin(0, 1, 400);
      const more = [];
      if (s >= 2) more.push({ x: xs, y: xs.map(() => a / 2), tone: "predict", dash: true, width: 2 });
      if (s >= 2) more.push({ x: xs, y: xs.map((u) => (a * Math.cos(TAU * 10 * u)) / -2), tone: "muted", width: 1, dash: true });
      const p = V.wave(c, xs, xs.map((u) => a * Math.sin(TAU * 5 * u) ** 2), { h: 240, ymin: -0.6, ymax: 1.1, xlabel: "one second of a 5 Hz match", tone: "code", more,
        });
      if (s === 1) c.label(p.X(0.55), p.Y(a) - 8, "A·sin² ≥ 0 everywhere", { tone: "code", size: 13 });
      if (s >= 2) c.label(p.X(0.9), p.Y(a / 2) - 10, `mean = A/2 = ${V.f(a / 2)}`, { tone: "predict", size: 13 });
      if (s >= 3) {
        let sum = 0; const n = Nn.value; for (let i = 0; i < n; i++) sum += a * Math.sin((TAU * 5 * i) / n) ** 2;
        c.text(70, 280, `sum over N = ${n} samples = A·N/2 = ${V.f(a)}·${n}/2 = ${V.f(sum, 1)}`, { mono: true, size: 14, tone: "predict" });
        if (s >= 4) c.text(70, 310, `amplitude = sum × 2 / N = ${V.f((sum * 2) / n, 2)}`, { mono: true, size: 14, tone: "code" });
      }
    };
  };

  // 9. phase-miss
  D["phase-miss"] = (fig, k) => {
    const tt = k.toggle({ label: "test", options: ["sine", "cosine"], value: "sine" });
    k.follow(tt, { 1: "sine", 3: "cosine" });
    const c = k.canvas(640, 330);
    const N = 1000, t = V.range(N, (i) => i / N), x = t.map((u) => Math.sin(TAU * 5 * u + Math.PI / 2));
    return (s) => {
      c.clear();
      const test = t.map((u) => (tt.value === "sine" ? Math.sin : Math.cos)(TAU * 5 * u));
      const prod = x.map((v, i) => v * test[i]), sc = prod.reduce((a, b) => a + b, 0);
      const view = 400, xs = t.slice(0, view);
      V.wave(c, xs, x.slice(0, view), { h: 150, ymin: -1.3, ymax: 1.3, ml: 70, mb: 16, xFmt: () => "", tone: "paper",
        more: s >= 2 ? [{ x: xs, y: test.slice(0, view), tone: "take", width: 1.6 }] : [] });
      c.text(8, 60, "signal", { size: 12, tone: "paper" }); if (s >= 2) c.text(8, 80, `${tt.value} test`, { size: 12, tone: "take" });
      if (s >= 2) {
        const p = c.plot({ series: [{ x: xs, y: prod.slice(0, view), tone: "predict", width: 1.3 }], y: 155, h: 120, xmin: 0, xmax: 0.4, ymin: -1.2, ymax: 1.2, ml: 70, mb: 26, xlabel: "time (s)" });
        let d = `M${p.X(0)},${p.Y(0)}`; xs.forEach((u, i) => (d += ` L${p.X(u).toFixed(1)},${p.Y(prod[i]).toFixed(1)}`)); d += ` L${p.X(xs[view - 1])},${p.Y(0)} Z`;
        c.path(d, { fill: "predict", soft: true, tone: "predict", width: 0.4 });
        c.box({ x: 380, y: 288, w: 250, h: 38, label: `${tt.value} score = ${Math.abs(sc) < 1e-6 ? "0" : V.f(sc, 1)}`, tone: Math.abs(sc) > 1 ? "code" : "bad", hl: true, mono: true });
      }
      if (s >= 4) c.box({ x: 20, y: 288, w: 340, h: 38, label: "the tone is there either way", tone: "predict" });
    };
  };

  // 10. two-tests
  D["two-tests"] = (fig, k) => {
    const ph = k.slider({ label: "phase", min: 0, max: 360, step: 5, value: 45, fmt: (v) => `${v}°` });
    k.follow(ph, { 1: 0, 2: 45, 3: 90 });
    const c = k.canvas(640, 340);
    const N = 1000;
    const scores = (phi) => { let sn = 0, cs = 0; for (let i = 0; i < N; i++) { const u = i / N, v = Math.sin(TAU * 5 * u + phi); sn += v * Math.sin(TAU * 5 * u); cs += v * Math.cos(TAU * 5 * u); } return [sn, cs]; };
    const printed = [[0, 500, 0], [45, 353.55, 353.55], [90, 0, 500], [135, -353.55, 353.55]]; // nb:fft_intuition
    return (s) => {
      c.clear();
      const cx = 170, cy = 170, R = 130, sc = R / 500;
      c.line(cx - R - 20, cy, cx + R + 20, cy, { tone: "muted" }); c.line(cx, cy - R - 20, cx, cy + R + 20, { tone: "muted" });
      c.text(cx + R + 4, cy + 18, "sine score", { size: 11, tone: "muted", anchor: "end" }); c.text(cx + 6, cy - R - 6, "cosine score", { size: 11, tone: "muted" });
      if (s >= 3) c.add(RD._h("circle", { cx, cy, r: R, class: "f-none s-predict", "stroke-dasharray": "5 4", "stroke-width": 1.4 }));
      if (s >= 2) printed.forEach(([d, sn, cs]) => c.dot(cx + sn * sc, cy - cs * sc, { tone: "muted", r: 4 }));
      const [sn, cs] = scores((ph.value * Math.PI) / 180);
      if (s >= 3 || s === 1) {
        c.line(cx, cy, cx + sn * sc, cy - cs * sc, { tone: s >= 4 ? "code" : "paper", width: s >= 4 ? 3 : 1.5 });
        c.dot(cx + sn * sc, cy - cs * sc, { tone: "paper", r: 7 });
      }
      if (s >= 5) {
        const a0 = 0, a1 = Math.atan2(cs, sn), r = 40, large = 0;
        c.path(`M${cx + r},${cy} A${r},${r} 0 ${large} ${a1 >= 0 ? 0 : 1} ${cx + r * Math.cos(a1)},${cy - r * Math.sin(a1)}`, { tone: "predict", width: 2.2 });
      }
      const rows = printed.map(([d, a, b]) => [`${d}°`, V.f(a, 2), V.f(b, 2), "500"]);
      c.matrix({ x: 400, y: 40, data: rows, cell: 56, cellH: 30, colLabels: ["phase", "sine", "cosine", "radius"], fmt: (v) => v,
        tone: (i, j) => (s >= 4 && j === 3 ? "code" : s === 2 && i === 1 ? "predict" : s === 2 && i === 2 ? "predict" : null) });
      c.text(400, 210, `now: sine ${V.f(sn, 1)}, cosine ${V.f(cs, 1)}`, { mono: true, size: 13, tone: "paper" });
      if (s >= 4) c.text(400, 236, `radius = ${V.f(Math.hypot(sn, cs), 1)}`, { mono: true, size: 14, tone: "code", weight: 700 });
      if (s >= 5) c.text(400, 262, `angle = ${V.f((Math.atan2(cs, sn) * 180) / Math.PI, 0)}° = phase`, { mono: true, size: 14, tone: "predict" });
    };
  };

  // 11. euler
  D["euler"] = (fig, k) => {
    const T = k.slider({ label: "time", min: 0, max: 1, step: 0.01, value: 0.15, fmt: (v) => `${v.toFixed(2)} s` });
    k.follow(T, { 1: 0.15, 3: 0.35 });
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      const cx = 140, cy = 160, R = 110, th = TAU * T.value;
      const re = Math.cos(th), im = -Math.sin(th);
      c.line(cx - R - 15, cy, cx + R + 15, cy, { tone: "muted" }); c.line(cx, cy - R - 15, cx, cy + R + 15, { tone: "muted" });
      c.add(RD._h("circle", { cx, cy, r: R, class: "f-none s-faint", "stroke-width": 1.2 }));
      c.text(cx + R + 2, cy + 16, "real", { size: 11, tone: "muted" }); c.text(cx + 6, cy - R - 4, "imag", { size: 11, tone: "muted" });
      c.line(cx, cy, cx + R * re, cy - R * im, { tone: "predict", width: 3 }); c.dot(cx + R * re, cy - R * im, { tone: "predict", r: 6 });
      if (s >= 2) {
        c.line(cx + R * re, cy - R * im, cx + R * re, cy, { tone: "paper", dash: true });
        c.line(cx + R * re, cy - R * im, cx, cy - R * im, { tone: "take", dash: true });
        c.label(cx + R * re, cy + 20, `cos = ${V.f(re)}`, { tone: "paper", size: 12, mono: true, anchor: "middle" });
        c.label(cx - 8, cy - R * im, `−sin = ${V.f(im)}`, { tone: "take", size: 12, mono: true, anchor: "end" });
      }
      const xs = V.lin(0, 1, 200);
      const p = c.plot({ series: [{ x: xs, y: xs.map((u) => Math.cos(TAU * u)), tone: "paper", width: 2, dim: s < 2 }, { x: xs, y: xs.map((u) => -Math.sin(TAU * u)), tone: "take", width: 2, dim: s < 2 }],
        x: 300, y: 20, w: 340, h: 250, xmin: 0, xmax: 1, ymin: -1.2, ymax: 1.2, xlabel: "time (s)" });
      c.line(p.X(T.value), p.Y(-1.2), p.X(T.value), p.Y(1.2), { tone: "predict", width: 1.6 });
      c.text(310, 300, s >= 4 ? "np.allclose(exp(-2jπft), cos − i·sin) → True" : "e^(−iθ) = cos θ − i·sin θ", { mono: true, size: 13, tone: s >= 4 ? "code" : "ink" });
      if (s >= 3) c.text(20, 300, "spins clockwise, 1 turn per second", { size: 12, tone: "predict" });
    };
  };

  // 12. winding
  D["winding"] = (fig, k) => {
    const sp = k.slider({ label: "turns/s", min: 0.2, max: 3.8, step: 0.1, value: 1.6, fmt: (v) => `${v.toFixed(1)} Hz` });
    k.follow(sp, { 1: 1.6, 3: 1.0, 4: 2.0 });
    const c = k.canvas(640, 330);
    const N = 1600, t = V.range(N, (i) => (4 * i) / N), x = t.map((u) => Math.sin(TAU * u) + Math.sin(TAU * 2 * u) + Math.sin(TAU * 3 * u));
    const centre = (f) => { let re = 0, im = 0; for (let i = 0; i < N; i++) { const a = -TAU * f * t[i]; re += x[i] * Math.cos(a); im += x[i] * Math.sin(a); } return [re / N, im / N]; };
    const fs = V.lin(0, 4, 161), dist = fs.map((f) => Math.hypot(...centre(f)));
    return (s) => {
      c.clear();
      const f = sp.value, cx = 160, cy = 165, sc = 48;
      c.line(cx - 150, cy, cx + 150, cy, { tone: "muted" }); c.line(cx, cy - 150, cx, cy + 150, { tone: "muted" });
      let d = ""; t.forEach((u, i) => { const a = -TAU * f * u, px = cx + sc * x[i] * Math.cos(a), py = cy - sc * x[i] * Math.sin(a); d += (i ? " L" : "M") + px.toFixed(1) + "," + py.toFixed(1); });
      c.path(d, { tone: "bridge", width: 1.2 });
      const [re, im] = centre(f);
      if (s >= 2) { c.dot(cx + sc * re * 3, cy - sc * im * 3, { tone: "predict", r: 7, ring: true }); c.line(cx, cy, cx + sc * re * 3, cy - sc * im * 3, { tone: "predict", width: 2.4 }); }
      c.text(10, 20, `wrapped at ${f.toFixed(1)} turns/s`, { size: 13, weight: 700 });
      if (s >= 2) c.text(10, 316, "amber: centre of gravity (×3 for visibility)", { size: 11, tone: "predict" });
      if (s >= 4) {
        const p = c.plot({ series: [{ x: fs, y: dist, tone: "code", width: 2 }], x: 340, y: 20, w: 300, h: 280, xmin: 0, xmax: 4, ymin: 0, ymax: 0.6, xlabel: "turns per second", ylabel: "centre distance" });
        c.dot(p.X(f), p.Y(Math.hypot(re, im)), { tone: "predict", r: 6 });
      } else {
        c.box({ x: 360, y: 120, w: 260, h: 70, label: `distance ${V.f(Math.hypot(re, im), 3)}`, sub: Math.hypot(re, im) > 0.2 ? "tipped: a tone is here" : "balanced: no tone here", tone: Math.hypot(re, im) > 0.2 ? "code" : "muted", hl: s >= 2, mono: true });
      }
      if (s >= 5) c.text(350, 324, `X = N × centre = ${V.f(Math.hypot(re, im) * N, 0)} for N = ${N}`, { mono: true, size: 12, tone: "code" });
    };
  };

  // 13. coefficient
  D["coefficient"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const cx = 200, cy = 150, sc = 0.22, re = 353.55, im = -353.55; // nb:FourierCoefficient_manual
      c.line(cx - 140, cy, cx + 140, cy, { tone: "muted" }); c.line(cx, cy - 130, cx, cy + 130, { tone: "muted" });
      c.text(cx + 140, cy + 16, "real", { size: 11, tone: "muted", anchor: "end" }); c.text(cx + 6, cy - 120, "imag", { size: 11, tone: "muted" });
      if (s === 1) c.box({ x: 360, y: 60, w: 260, h: 80, label: "Σ x[n] · e^(−i2π·5·n/1000)", sub: "x = sin(2π·5t + π/4), N = 1,000", tone: "paper", mono: true });
      if (s >= 2) {
        c.dot(cx + re * sc, cy - im * sc, { tone: "paper", r: 7 });
        c.label(cx + re * sc + 8, cy - im * sc + 14, "353.55 − 353.55i", { tone: "paper", mono: true, size: 13, anchor: "start" });
        c.line(cx + re * sc, cy, cx + re * sc, cy - im * sc, { tone: "muted", dash: true });
      }
      if (s >= 3) { c.line(cx, cy, cx + re * sc, cy - im * sc, { tone: "code", width: 3 }); c.box({ x: 400, y: 40, w: 220, h: 50, label: "|X| = 500", sub: "np.abs → A·N/2", tone: "code", hl: s === 3, mono: true }); }
      if (s >= 4) {
        const r = 46; c.path(`M${cx + r},${cy} A${r},${r} 0 0 1 ${cx + r * Math.cos(Math.PI / 4)},${cy + r * Math.sin(Math.PI / 4)}`, { tone: "predict", width: 2.4 });
        c.box({ x: 400, y: 100, w: 220, h: 50, label: "angle = −0.785", sub: "np.angle → −π/4", tone: "predict", hl: s === 4, mono: true });
      }
      if (s >= 5) {
        c.chips({ x: 40, y: 290, items: ["X[0]", "X[1]", "X[2]", "…", "X[5]", "…", "X[999]"].map((t) => ({ t, tone: t === "X[5]" ? "paper" : "muted", hl: t === "X[5]" })) });
      }
    };
  };
})();
