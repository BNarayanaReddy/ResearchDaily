/* Drawings for chapters "DFT and FFT" and "Leakage and windows" (pages 14–24). */
(function () {
  const D = RD.drawings, V = RD.afml, TAU = 2 * Math.PI;

  // 14. dft-hand: x = [1, 0, -1, 0], k = 1. nb:Manual_DFT
  D["dft-hand"] = (fig, k) => {
    const c = k.canvas(640, 330);
    const x = [1, 0, -1, 0], tv = ["1", "−i", "−1", "i"], pr = ["1", "0", "1", "0"], run = [1, 1, 2, 2];
    return (s) => {
      c.clear();
      V.eq(c, 20, 26, "X[k] = Σ x[n] · e^(−i2πkn/N),   k = 1, N = 4", { size: 15, tone: s === 1 ? "predict" : "ink" });
      const cur = s - 2; // n index lit on step 2..5
      const X0 = 120, W = 120;
      ["n", "x[n]", "test", "product"].forEach((h, r) => c.text(20, 80 + r * 50, h, { size: 13, tone: "muted", weight: 700 }));
      for (let n = 0; n < 4; n++) {
        const on = s >= 2 && n <= Math.min(cur, 3) + (s >= 5 ? 1 : 0), now = n === cur || (s === 5 && n === 3);
        c.text(X0 + n * W + 45, 80, String(n), { size: 14, anchor: "middle", mono: true });
        c.box({ x: X0 + n * W, y: 92, w: 90, h: 36, label: String(x[n]), tone: "bridge", mono: true, hl: now });
        c.box({ x: X0 + n * W, y: 142, w: 90, h: 36, label: on ? tv[n] : "?", tone: "take", mono: true, hl: now, dim: !on });
        c.box({ x: X0 + n * W, y: 192, w: 90, h: 36, label: on ? pr[n] : "?", tone: "predict", mono: true, hl: now, dim: !on });
      }
      // little unit circle with the 4 test points
      const cx = 70, cy = 280, R = 30;
      c.add(RD._h("circle", { cx, cy, r: R, class: "f-none s-faint" }));
      [[1, 0], [0, -1], [-1, 0], [0, 1]].forEach(([a, b], n) => c.dot(cx + R * a, cy - R * b, { tone: n === cur || (s === 5 && n === 3) ? "predict" : "take", r: n === cur ? 6 : 3.5, noOcc: true }));
      if (s >= 2) {
        const sum = run[Math.min(3, Math.max(0, cur + (s === 5 ? 1 : 0)))];
        c.box({ x: 360, y: 252, w: 270, h: 56, label: s >= 5 ? "X[1] = 2 + 0i" : `running sum = ${sum}`, tone: "code", hl: s >= 5, mono: true });
      }
    };
  };

  // 15. dft-all
  D["dft-all"] = (fig, k) => {
    const c = k.canvas(640, 300);
    const x = [1, 0, -1, 0];
    const M = V.range(4, (kk) => V.range(4, (n) => Math.round(Math.cos((-TAU * kk * n) / 4))));
    const out = ["0", "2", "0", "2"];
    return (s) => {
      c.clear();
      const lit = s - 2; // bin lit on steps 2..5
      c.matrix({ x: 120, y: 60, data: M, cell: 64, cellH: 44, size: 14, fmt: (v) => String(v), rowLabels: ["k = 0", "k = 1", "k = 2", "k = 3"], colLabels: ["n=0", "n=1", "n=2", "n=3"], rowLabelW: 100,
        tone: (i, j, v) => (i === lit ? (v > 0 ? "code" : v < 0 ? "bad" : "muted") : null) });
      c.text(420, 50, "×", { size: 16, tone: "muted" });
      c.matrix({ x: 440, y: 60, data: x.map((v) => [v]), cell: 50, cellH: 44, size: 14, fmt: (v) => String(v), colLabels: ["x"], tone: () => "bridge" });
      c.text(500, 50, "=", { size: 16, tone: "muted" });
      c.matrix({ x: 520, y: 60, data: out.map((v, i) => [s >= 2 && (i <= lit || s >= 5) ? v : "?"]), cell: 60, cellH: 44, size: 14, fmt: (v) => v, colLabels: ["X[k]"], tone: (i) => (i === lit ? "predict" : s >= 5 ? "code" : null) });
      c.text(20, 270, s === 1 ? "4 bins × 4 samples = 16 products: N² work" : s === 5 ? "X[3] = conj(X[1]): the mirror half" : "cosine part of each test wave shown", { size: 13, tone: s === 5 ? "predict" : "muted" });
    };
  };

  // 16. bins
  D["bins"] = (fig, k) => {
    const fsT = k.toggle({ label: "fs", options: ["1000", "16000"], value: "1000" });
    const nT = k.toggle({ label: "N", options: ["1000", "2048"], value: "1000" });
    k.follow(fsT, { 1: "1000", 5: "16000" }); k.follow(nT, { 1: "1000", 5: "2048" });
    const c = k.canvas(640, 280);
    return (s) => {
      c.clear();
      const fs = +fsT.value, N = +nT.value, df = fs / N, nb = N / 2 + 1;
      const p = c.plot({ series: [], y: 30, h: 130, xmin: 0, xmax: 12 * df, ymin: 0, ymax: 1, mb: 40, xlabel: "frequency (Hz)", yFmt: () => "", xFmt: (v) => V.f(v, 1) });
      for (let kk = 0; kk <= 12; kk++) { c.line(p.X(kk * df), p.Y(0), p.X(kk * df), p.Y(0.7), { tone: kk === 5 && s >= 3 ? "predict" : "paper", width: kk === 5 && s >= 3 ? 3 : 1.4 }); if (kk % 2 === 0 || kk === 5) c.text(p.X(kk * df), p.Y(0.75), `k=${kk}`, { size: 11, anchor: "middle", mono: true, tone: "muted" }); }
      c.text(20, 22, "first 13 bins", { size: 12, tone: "muted" });
      if (s >= 2) c.box({ x: 20, y: 180, w: 290, h: 46, label: `Δf = fs / N = ${fs} / ${N} = ${V.f(df, 4)} Hz`, tone: "predict", mono: true, hl: s === 2 || s === 5, size: 13 });
      if (s >= 3) c.box({ x: 330, y: 180, w: 290, h: 46, label: `bin 5 = ${V.f(5 * df, 3)} Hz`, tone: "predict", mono: true, size: 13 });
      if (s >= 4) c.box({ x: 20, y: 236, w: 600, h: 40, label: `rfft keeps N/2 + 1 = ${nb} bins: 0 … ${fs / 2} Hz`, tone: "code", mono: true, hl: s >= 4, size: 13 });
    };
  };

  // 17. two-sided
  D["two-sided"] = (fig, k) => {
    const v = k.toggle({ label: "view", options: ["fft (two-sided)", "rfft (one-sided)"], value: "fft (two-sided)" });
    k.follow(v, { 1: "fft (two-sided)", 4: "rfft (one-sided)" });
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const one = v.value.startsWith("rfft");
      const p = c.plot({ series: [], h: 260, xmin: -30, xmax: 30, ymin: 0, ymax: 560, xlabel: "frequency (Hz); fftfreq order shown for 0…±30", ylabel: "raw |X|" });
      const pk = [[5, 500], [12, 250]];
      pk.forEach(([f, a]) => { V.stems(c, p, [f], [a], { tone: "paper" }); if (!one) V.stems(c, p, [-f], [a], { tone: s >= 3 ? "take" : "paper" }); else V.stems(c, p, [-f], [a], { tone: "muted", dim: true }); });
      if (s >= 2) {
        c.box({ x: 70, y: 280 - 270, w: 230, h: 46, label: "sin = (e^{iθ} − e^{−iθ}) / 2i", tone: "take", mono: true, size: 12 });
      }
      if (s >= 3) { c.label(p.X(-5) - 6, p.Y(500) - 10, "−5 Hz: 500", { tone: "take", size: 12, anchor: "end" }); c.label(p.X(5) + 6, p.Y(500) - 10, "+5 Hz: 500", { tone: "paper", size: 12, anchor: "start" }); }
      if (s >= 4) c.text(p.X(-15), p.Y(300), "mirror: drop it", { tone: "muted", size: 13, anchor: "middle" });
    };
  };

  // 18. scaling
  D["scaling"] = (fig, k) => {
    const m = k.toggle({ label: "show", options: ["raw |X|", "÷ N", "× 2"], value: "raw |X|" });
    k.follow(m, { 1: "raw |X|", 2: "÷ N", 3: "× 2" });
    const c = k.canvas(640, 300);
    const N = 1000, t = V.range(N, (i) => i / N), x = t.map((u) => Math.sin(TAU * 5 * u) + 0.5 * Math.sin(TAU * 12 * u));
    const raw = V.range(31, (kk) => V.dftAt(x, kk).mag);
    return (s) => {
      c.clear();
      const mode = m.value, f = mode === "raw |X|" ? 1 : mode === "÷ N" ? 1 / N : 2 / N;
      const vals = raw.map((r, kk) => r * (kk === 0 ? (mode === "raw |X|" ? 1 : 1 / N) : f));
      const ymax = mode === "raw |X|" ? 560 : 1.15;
      const p = c.plot({ series: [], h: 260, xmin: 0, xmax: 30, ymin: 0, ymax, xlabel: "frequency (Hz)", ylabel: mode });
      V.stems(c, p, V.range(31), vals, { toneOf: (kk) => ([5, 12].includes(kk) ? "paper" : "muted") });
      [5, 12].forEach((kk) => c.label(p.X(kk) + 8, p.Y(vals[kk]) - 8, V.f(vals[kk], mode === "raw |X|" ? 0 : 2), { tone: "paper", mono: true, size: 13, anchor: "start" }));
      if (s >= 4) { c.box({ x: 360, y: 20, w: 260, h: 64, label: "DC (k=0) and Nyquist (k=N/2)", sub: "no mirror twin → not doubled", tone: "predict", hl: true }); c.dot(p.X(0), p.Y(0), { tone: "predict", r: 7 }); }
    };
  };

  // 19. fft-speed
  D["fft-speed"] = (fig, k) => {
    const e = k.slider({ label: "N = 2^", min: 3, max: 16, value: 11, fmt: (v) => `${v} (${2 ** v})` });
    k.follow(e, { 1: 10, 4: 11 });
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      if (s === 2 || s === 3) {
        // split tree for N = 8
        const lv = s === 2 ? 2 : 4;
        const groups = [[[0, 1, 2, 3, 4, 5, 6, 7]], [[0, 2, 4, 6], [1, 3, 5, 7]], [[0, 4], [2, 6], [1, 5], [3, 7]], [[0], [4], [2], [6], [1], [5], [3], [7]]];
        groups.slice(0, lv).forEach((row, r) => {
          const w = 600 / row.length;
          row.forEach((g, i) => c.box({ x: 20 + i * w + 4, y: 20 + r * 70, w: w - 8, h: 44, label: g.join(" "), sub: r === 0 ? "N = 8" : r === 1 ? (i ? "odds" : "evens") : undefined, tone: r === lv - 1 ? "predict" : "paper", mono: true, size: 13 }));
        });
        c.text(20, 315, s === 2 ? "two half-size DFTs + N combining steps" : "log₂8 = 3 levels × 8 steps = 24, vs 8² = 64", { size: 13, tone: "predict" });
        return;
      }
      const N = 2 ** e.value, d = N * N, f = N * e.value;
      const Ns = V.range(14, (i) => 2 ** (i + 3));
      const p = c.plot({ series: [{ x: Ns, y: Ns.map((n) => n * n), tone: "bad", width: 2.2, label: "DFT: N²" }, { x: Ns, y: Ns.map((n) => n * Math.log2(n)), tone: "code", width: 2.2, label: "FFT: N log₂N" }],
        h: 250, xlog: true, ylog: true, xmin: 8, xmax: 65536, ymin: 10, ymax: 5e9, xlabel: "N (samples)", ylabel: "products" });
      c.line(p.X(N), p.Y(10), p.X(N), p.Y(5e9), { tone: "predict", dash: true });
      if (s >= 1) c.text(60, 285, `N = ${N.toLocaleString()}:  N² = ${d.toLocaleString()}   N log₂N = ${f.toLocaleString()}`, { mono: true, size: 13 });
      if (s >= 4) c.box({ x: 380, y: 296, w: 250, h: 32, label: `${V.f(d / f, 0)}× fewer`, tone: "code", hl: true, mono: true });
    };
  };

  // 20. leakage
  D["leakage"] = (fig, k) => {
    const fr = k.slider({ label: "tone", min: 3, max: 9, step: 0.1, value: 5, fmt: (v) => `${v.toFixed(1)} Hz` });
    k.follow(fr, { 1: 5, 2: 5.5 });
    const c = k.canvas(640, 300);
    const N = 1000;
    return (s) => {
      c.clear();
      const x = V.range(N, (i) => Math.sin((TAU * fr.value * i) / N));
      const amp = V.range(16, (kk) => (V.dftAt(x, kk).mag * (kk === 0 ? 1 : 2)) / N);
      const p = c.plot({ series: [], h: 260, xmin: -0.5, xmax: 15.5, ymin: 0, ymax: 1.1, xlabel: "frequency (Hz), 1 Hz bins", ylabel: "amplitude" });
      c.line(p.X(fr.value), p.Y(0), p.X(fr.value), p.Y(1), { tone: "predict", dash: true, width: 1.6 });
      c.label(p.X(fr.value) + 4, p.Y(1.04), `true tone ${fr.value.toFixed(1)} Hz, A = 1`, { tone: "predict", size: 12, anchor: "start" });
      V.stems(c, p, V.range(16), amp, { tone: "paper", hl: (kk) => s >= 3 && amp[kk] === Math.max(...amp) });
      if (s >= 3) { const mx = Math.max(...amp), kk = amp.indexOf(mx); c.label(p.X(kk) - 10, p.Y(mx) - 6, V.f(mx, 3), { tone: "paper", mono: true, size: 13, anchor: "end" }); c.label(p.X(0) + 10, p.Y(amp[0]) - 8, V.f(amp[0], 3), { tone: "bad", mono: true, size: 12, anchor: "start" }); }
      if (s >= 4) c.box({ x: 400, y: 120, w: 220, h: 50, label: "leakage", sub: "an artifact of the window", tone: "bad", hl: true });
    };
  };

  // 21. seam
  D["seam"] = (fig, k) => {
    const fr = k.toggle({ label: "tone", options: ["5 Hz", "5.5 Hz"], value: "5 Hz" });
    k.follow(fr, { 1: "5 Hz", 2: "5 Hz", 3: "5.5 Hz" });
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const f = fr.value === "5 Hz" ? 5 : 5.5, xs = V.lin(0, 3, 1200);
      const y = xs.map((u) => Math.sin(TAU * f * (u % 1)));
      const p = V.wave(c, xs, y, { h: 230, ymin: -1.4, ymax: 1.4, xlabel: "three copies of the same 1 s window", tone: "bridge" });
      [1, 2].forEach((u) => { c.line(p.X(u), p.Y(-1.35), p.X(u), p.Y(1.35), { tone: "predict", dash: true }); });
      if (s >= 3 && f === 5.5) [1, 2].forEach((u) => { c.dot(p.X(u), p.Y(0), { tone: "bad", r: 9, ring: true }); c.label(p.X(u) + 8, p.Y(1.2), "cliff", { tone: "bad", size: 13, anchor: "start" }); });
      if (s >= 2 && f === 5) c.label(p.X(1) + 8, p.Y(1.2), "seamless", { tone: "code", size: 13, anchor: "start" });
      if (s >= 4) c.text(70, 280, "a jump = many frequencies at once → energy spreads across bins", { size: 13, tone: "bad" });
    };
  };

  // 22. hann
  D["hann"] = (fig, k) => {
    const w = k.toggle({ label: "window", options: ["none", "Hann"], value: "none" });
    k.follow(w, { 1: "none", 2: "Hann" });
    const c = k.canvas(640, 360);
    const N = 1000, x = V.range(N, (i) => Math.sin((TAU * 5.5 * i) / N)), hw = V.hann(N), sw = hw.reduce((a, b) => a + b, 0);
    const rect = V.range(16, (kk) => (2 * V.dftAt(x, kk).mag) / N);
    const xw = x.map((v, i) => v * hw[i]), han = V.range(16, (kk) => (2 * V.dftAt(xw, kk).mag) / sw);
    return (s) => {
      c.clear();
      const H = w.value === "Hann", xs = V.range(N, (i) => i / N);
      V.wave(c, xs, H ? xw : x, { h: 120, ymin: -1.2, ymax: 1.2, mb: 16, xFmt: () => "", tone: "bridge", more: H ? [{ x: xs, y: hw, tone: "take", dash: true, width: 1.4 }] : [] });
      c.text(60, 16, H ? "5.5 Hz × Hann (violet: the window)" : "5.5 Hz, no window", { size: 12, tone: "muted" });
      const p = c.plot({ series: [], y: 125, h: 235, xmin: -0.5, xmax: 15.5, ymin: 0, ymax: 1.0, xlabel: "frequency (Hz)", ylabel: "amplitude" });
      if (s >= 3) V.stems(c, p, V.range(16).map((v) => v - 0.12), rect, { tone: "muted", dim: H });
      V.stems(c, p, V.range(16).map((v) => v + (s >= 3 ? 0.12 : 0)), H ? han : rect, { tone: H ? "code" : "paper" });
      if (s === 3) { c.label(p.X(0) + 14, p.Y(0.2), "0.116 → 0.004", { tone: "code", size: 12, mono: true, anchor: "start" }); c.label(p.X(11), p.Y(0.15), "0.039 → 0.002", { tone: "code", size: 12, mono: true, anchor: "middle" }); }
      if (s >= 4) { c.label(p.X(5.5), p.Y(0.93), "main lobe: 0.17 0.85 0.85 0.17", { tone: "predict", size: 12, mono: true, anchor: "middle" }); }
      if (s >= 5) c.box({ x: 420, y: 160, w: 200, h: 44, label: "librosa default: Hann", tone: "take" });
    };
  };

  // 23. window-gain
  D["window-gain"] = (fig, k) => {
    const c = k.canvas(640, 330);
    const N = 1000, hw = V.hann(N), sw = hw.reduce((a, b) => a + b, 0);
    const x = V.range(N, (i) => Math.sin((TAU * 5 * i) / N)), m = V.dftAt(x.map((v, i) => v * hw[i]), 5).mag;
    return (s) => {
      c.clear();
      const xs = V.range(N, (i) => i / N);
      V.wave(c, xs, hw, { w: 280, h: 200, ymin: 0, ymax: 1.1, tone: "take", xlabel: "Hann window", more: [{ x: xs, y: xs.map(() => 0.5), tone: "predict", dash: true, width: 1.6 }] });
      c.text(70, 230, "mean height 0.5 = coherent gain", { size: 12, tone: "predict" });
      const rows = [{ label: "no window, 2|X|/N", values: [1.0] }];
      if (s >= 2) rows.push({ label: "Hann, 2|X|/N", values: [(2 * m) / N], hl: s === 2 });
      if (s >= 3) rows.push({ label: "Hann, 2|X|/Σw", values: [(2 * m) / sw], hl: s >= 3 });
      c.bars({ x: 300, y: 30, w: 330, rowH: 50, labelW: 150, rows, tones: ["paper"], max: 1.1, fmt: (v) => v.toFixed(4) });
      if (s >= 3) c.text(310, 210, `Σw = ${V.f(sw, 1)}  (not N = 1000)`, { mono: true, size: 13, tone: "code" });
      if (s >= 4) V.code(c, ["def compute_spectrum_amplitude(signal, sample_rate,", "        normalization_factor=None):   # Σw for windows"], [1], { y: 284, size: 12 });
    };
  };

  // 24. zeropad
  D["zeropad"] = (fig, k) => {
    const nf = k.toggle({ label: "n_fft", options: ["400", "2048"], value: "400" });
    k.follow(nf, { 1: "400", 3: "2048" });
    const c = k.canvas(640, 330);
    const N = 400, fs = 16000, x = V.range(N, (i) => Math.sin((TAU * 440 * i) / fs));
    const spec = (n) => { const df = fs / n, kmax = Math.floor(1000 / df); return V.range(kmax + 1, (kk) => [kk * df, V.dftAt(x, kk, n).mag]); };
    const S400 = spec(400), S2048 = spec(2048);
    return (s) => {
      c.clear();
      if (s === 1) {
        const xs = V.range(N, (i) => (i / fs) * 1000);
        V.wave(c, xs, x, { h: 200, ymin: -1.3, ymax: 1.3, xlabel: "time (ms)", tone: "bridge" });
        c.box({ x: 360, y: 230, w: 260, h: 50, label: "400 samples = 25 ms", sub: "440 Hz at 16 kHz", tone: "bridge" });
        return;
      }
      const n = +nf.value, S = n === 400 ? S400 : S2048;
      const p = c.plot({ series: [{ x: S2048.map((q) => q[0]), y: S2048.map((q) => q[1]), tone: "muted", width: 1.2, dim: n === 400 && s < 3 }], h: 290, xmin: 0, xmax: 1000, ymin: 0, ymax: 220, xlabel: "frequency (Hz)", ylabel: "|X|" });
      S.forEach(([f, m]) => c.dot(p.X(f), p.Y(m), { tone: n === 400 ? "paper" : "code", r: n === 400 ? 5 : 2.6, noOcc: true }));
      const pk = S.reduce((a, b) => (b[1] > a[1] ? b : a));
      c.line(p.X(440), p.Y(0), p.X(440), p.Y(215), { tone: "predict", dash: true });
      c.label(p.X(pk[0]) + 8, p.Y(pk[1]) - 6, `peak bin ${pk[0]} Hz`, { tone: "predict", size: 13, anchor: "start" });
      c.text(380, 300 - 260, `bin spacing ${V.f(fs / n, 4)} Hz`, { size: 13, mono: true, tone: n === 400 ? "paper" : "code" });
      if (s >= 5) c.box({ x: 380, y: 60, w: 240, h: 50, label: "main lobe ≈ 2 × 40 Hz wide", sub: "set by 25 ms, not by n_fft", tone: "bad" });
    };
  };
})();
