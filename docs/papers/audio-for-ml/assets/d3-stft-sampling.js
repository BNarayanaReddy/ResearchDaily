/* Drawings for chapters "Time and frequency" and "Sampling" (pages 25–35). */
(function () {
  const D = RD.drawings, V = RD.afml, TAU = 2 * Math.PI;

  // 25. fft-blind: 100 Hz then 300 Hz at 1 kHz, 2 s. nb:STFT_manual
  D["fft-blind"] = (fig, k) => {
    const o = k.toggle({ label: "order", options: ["100 → 300", "300 → 100"], value: "100 → 300" });
    k.follow(o, { 1: "100 → 300", 3: "300 → 100" });
    const c = k.canvas(640, 340);
    const N = 2000, mk = (a, b) => V.range(N, (i) => Math.sin((TAU * (i < 1000 ? a : b) * i) / 1000));
    const fr = V.range(181, (i) => 60 + i * 1.5); // 60..330 Hz at 1.5 Hz spacing (bins k = 2f)
    const spec = (x) => fr.map((f) => (2 * V.dftAt(x, 2 * f).mag) / N);
    const A = spec(mk(100, 300));
    return (s) => {
      c.clear();
      const first = o.value.startsWith("100");
      const x = first ? mk(100, 300) : mk(300, 100);
      const xs = V.range(400, (i) => 0.8 + i / 1000);
      V.wave(c, xs, xs.map((u) => x[Math.round(u * 1000)]), { h: 120, ymin: -1.3, ymax: 1.3, mb: 26, tone: "bridge", xlabel: "time (s), around the 1 s switch" });
      if (s >= 2) {
        const p = c.plot({ series: [{ x: fr, y: A, tone: first ? "paper" : "take", width: 2 }], y: 130, h: 210, xmin: 60, xmax: 330, ymin: 0, ymax: 0.6, xlabel: "frequency (Hz)", ylabel: "amplitude" });
        c.label(p.X(100), p.Y(0.5), "100 Hz", { tone: "paper", size: 12, anchor: "middle" }); c.label(p.X(300), p.Y(0.5), "300 Hz", { tone: "paper", size: 12, anchor: "middle" });
        if (s >= 3) c.box({ x: 380, y: 150, w: 240, h: 44, label: "same magnitudes either way", tone: "predict", hl: true });
        if (s >= 4) c.box({ x: 380, y: 200, w: 240, h: 44, label: "order lives in the phase", tone: "bad" });
      }
    };
  };

  // 26. stft
  D["stft"] = (fig, k) => {
    const fi = k.slider({ label: "frame", min: 0, max: 13, value: 0 });
    k.follow(fi, { 1: 0, 4: 3, 5: 13 });
    const c = k.canvas(640, 380);
    const G = V.grid(RD.afmlData.stftman);
    return (s) => {
      c.clear();
      const m = fi.value, N = 2000, xs = V.range(500, (i) => i * 4);
      const sig = (n) => Math.sin((TAU * (n < 1000 ? 100 : 300) * n) / 1000);
      const p = c.plot({ series: [{ x: xs, y: xs.map(sig), tone: "bridge", width: 0.8 }], h: 120, xmin: 0, xmax: 2000, ymin: -1.4, ymax: 1.4, mb: 24, ml: 60 });
      const start = m * 128;
      const shownFrames = s >= 4 ? [m - 1, m].filter((q) => q >= 0) : [m];
      shownFrames.forEach((q) => c.add(RD._h("rect", { x: p.X(q * 128), y: p.Y(1.35), width: p.X(256) - p.X(0), height: p.Y(-1.35) - p.Y(1.35), class: `f-predict ${q === m ? "soft" : "softer"} s-predict` })));
      if (s >= 2) { let d = ""; V.range(65, (i) => i * 4).forEach((n, i) => { const w = 0.5 - 0.5 * Math.cos((TAU * n) / 255); d += (i ? " L" : "M") + p.X(start + n).toFixed(1) + "," + p.Y(-1.3 + 2.6 * w).toFixed(1); }); c.path(d, { tone: "take", width: 2 }); }
      // spectrogram
      const cols = s >= 5 ? 14 : s >= 3 ? m + 1 : 0;
      const hx = 60, hy = 150, hw = 560, hh = 190;
      c.box({ x: hx, y: hy, w: hw, h: hh, tone: "muted", dashed: true });
      if (cols > 0) {
        const H = V.heat(c, { x: hx, y: hy, w: (hw * cols) / 14, h: hh, rows: 129, cols, at: (i, j) => Math.sqrt(G.at(i, j)) });
        if (s >= 3 && s < 5) c.add(RD._h("rect", { x: hx + (hw * m) / 14, y: hy, width: hw / 14, height: hh, class: "f-none s-predict", "stroke-width": 2.5 }));
      }
      c.text(hx - 6, hy + 8, "500", { size: 11, anchor: "end", tone: "muted" }); c.text(hx - 6, hy + hh, "0 Hz", { size: 11, anchor: "end", tone: "muted" });
      c.text(hx, hy + hh + 18, s >= 5 ? "14 frames → 129 × 14 spectrogram" : `frame ${m}: samples ${start}–${start + 255}`, { size: 13, tone: "predict", mono: true });
    };
  };

  // 27. frame-times
  D["frame-times"] = (fig, k) => {
    const md = k.toggle({ label: "framing", options: ["manual loop", "librosa center=True"], value: "manual loop" });
    k.follow(md, { 1: "manual loop", 4: "librosa center=True" });
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const cen = md.value.startsWith("librosa");
      const X = (n) => 40 + ((n + 160) / 2320) * 580;
      c.line(X(0), 300, X(2000), 300, { tone: "ink", width: 2 });
      [0, 500, 1000, 1500, 2000].forEach((n) => { c.line(X(n), 296, X(n), 304, { tone: "ink" }); c.text(X(n), 322, String(n), { size: 11, anchor: "middle", mono: true, tone: "muted" }); });
      const starts = cen ? V.range(16, (m) => m * 128 - 128) : V.range(14, (m) => m * 128);
      starts.forEach((st, m) => {
        const y = 20 + (m % 8) * 32, lit = (s === 2 && m === starts.length - 1) || (s === 1 && m < 3);
        c.add(RD._h("rect", { x: X(st), y, width: X(256) - X(0), height: 22, rx: 4, class: `f-${cen ? "code" : "paper"} ${lit ? "soft" : "softer"} s-${cen ? "code" : "paper"}` }));
        if (cen) c.dot(X(st + 128), y + 11, { tone: "code", r: 3, noOcc: true });
      });
      if (!cen && s >= 3) { c.add(RD._h("rect", { x: X(1920), y: 270, width: X(2000) - X(1920), height: 24, class: "f-bad soft s-bad" })); c.label(X(1960), 262, "tail 1,920–1,999 dropped", { tone: "bad", size: 12, anchor: "end" }); }
      if (cen) { c.add(RD._h("rect", { x: X(-128), y: 270, width: X(0) - X(-128), height: 24, class: "f-muted soft s-muted" })); c.add(RD._h("rect", { x: X(2000), y: 270, width: X(2128) - X(2000), height: 24, class: "f-muted soft s-muted" })); c.label(X(2050), 262, "padding", { tone: "muted", size: 11, anchor: "end" }); }
      if (s >= 5) c.box({ x: 400, y: 280 - 270, w: 230, h: 40, label: "1 + ⌊32000 / 512⌋ = 63", tone: "code", mono: true, hl: true, size: 13 });
      c.text(632, 290, cen ? "frames centred on m·hop" : "frames start at m·hop", { size: 12, anchor: "end", tone: cen ? "code" : "paper" });
    };
  };

  // 28. tradeoff: our test clip, 0.5 s at 16 kHz: 400 Hz + 450 Hz tones and a click at 0.25 s.
  D["tradeoff"] = (fig, k) => {
    const e = k.slider({ label: "frame N = 2^", min: 6, max: 12, value: 8, fmt: (v) => `${v} (${2 ** v} = ${V.f((2 ** v) / 16, 1)} ms)` });
    k.follow(e, { 1: 10, 3: 8, 4: 11, 5: 10 });
    const c = k.canvas(640, 360);
    const fs = 16000, L = 8000;
    const x = V.range(L, (i) => 0.5 * Math.sin((TAU * 400 * i) / fs) + 0.5 * Math.sin((TAU * 450 * i) / fs));
    for (let i = 4000; i < 4006; i++) x[i] += 6;
    const cache = {};
    const spec = (N) => {
      if (cache[N]) return cache[N];
      const hop = N / 4, w = V.hann(N), kmax = Math.ceil((1000 * N) / fs), frames = [];
      for (let st = -N / 2; st + N / 2 <= L; st += hop) {
        const fr = V.range(N, (n) => { const j = st + n; return j >= 0 && j < L ? x[j] * w[n] : 0; });
        frames.push(V.range(kmax + 1, (kk) => V.dftAt(fr, kk).mag));
      }
      const mx = Math.max(...frames.flat());
      return (cache[N] = { frames, kmax, hop, mx });
    };
    return (s) => {
      c.clear();
      const N = 2 ** e.value, S = spec(N), df = fs / N, dt = (N / fs) * 1000;
      const hx = 70, hy = 20, hw = 550, hh = 260;
      V.heat(c, { x: hx, y: hy, w: hw, h: hh, rows: S.kmax + 1, cols: S.frames.length, at: (i, j) => Math.max(0, 1 + Math.log10(S.frames[j][i] / S.mx + 1e-9) / 3) });
      c.text(hx - 6, hy + 8, "1000 Hz", { size: 11, anchor: "end", tone: "muted" }); c.text(hx - 6, hy + hh, "0", { size: 11, anchor: "end", tone: "muted" });
      c.text(hx - 6, hy + hh * (1 - 425 / 1000), "400/450", { size: 11, anchor: "end", tone: "muted" });
      c.text(hx + hw / 2, hy + hh + 16, "time 0 → 0.5 s (click at 0.25 s)", { size: 12, anchor: "middle", tone: "muted" });
      c.box({ x: 70, y: 306, w: 270, h: 46, label: `Δt = ${V.f(dt, 1)} ms`, sub: "time blur per column", tone: "bridge", hl: s === 2 || s === 3, mono: true, size: 14 });
      c.box({ x: 350, y: 306, w: 270, h: 46, label: `Δf = ${V.f(df, 1)} Hz`, sub: s >= 5 ? `Δt × Δf = ${V.f((dt / 1000) * df, 2)}` : "bin spacing", tone: "paper", hl: s === 1 || s === 4 || s === 5, mono: true, size: 14 });
    };
  };

  // 29. hop
  D["hop"] = (fig, k) => {
    const h = k.slider({ label: "hop", min: 256, max: 3072, step: 256, value: 512 });
    k.follow(h, { 1: 1024, 2: 512, 3: 256, 4: 3072 });
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      const N = 2048, L = 8000, hop = h.value, X = (n) => 30 + (n / L) * 590;
      let m = 0; for (let st = 0; st + N <= L; st += hop, m++) {
        const y = 20 + (m % 6) * 34;
        c.add(RD._h("rect", { x: X(st), y, width: X(N) - X(0), height: 26, rx: 4, class: `f-paper softer s-paper` }));
      }
      c.line(X(0), 240, X(L), 240, { tone: "ink", width: 2 });
      if (hop > N) for (let st = 0; st + N <= L; st += hop) c.add(RD._h("rect", { x: X(st + N), y: 232, width: X(hop - N) - X(0), height: 16, class: "f-bad soft s-bad" }));
      const ov = 1 - hop / N;
      c.box({ x: 30, y: 266, w: 190, h: 46, label: `${V.f(16000 / hop, 1)} frames/s`, tone: "paper", mono: true, hl: s === 1 || s === 3 });
      c.box({ x: 230, y: 266, w: 190, h: 46, label: ov >= 0 ? `overlap ${Math.round(ov * 100)}%` : `gap ${hop - N} samples`, tone: ov >= 0 ? "code" : "bad", mono: true, hl: s === 2 || s === 4 });
      c.box({ x: 430, y: 266, w: 190, h: 46, label: `${m} frames in 0.5 s`, tone: "muted", mono: true });
    };
  };

  // 30. speech-frames
  D["speech-frames"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      // a 300 ms "word" timeline with a short burst
      const X = (ms) => 30 + (ms / 300) * 590;
      c.line(X(0), 40, X(300), 40, { tone: "ink" });
      [["vowel", 0, 120, "bridge"], ["stop burst", 120, 128, "bad"], ["vowel", 128, 230, "bridge"], ["fricative", 230, 300, "take"]].forEach(([l, a, b, t]) => {
        c.add(RD._h("rect", { x: X(a), y: 22, width: X(b) - X(a), height: 36, class: `f-${t} soft s-${t}` }));
        if (b - a > 20) c.text((X(a) + X(b)) / 2, 45, l, { size: 12, anchor: "middle", inBox: true });
      });
      c.label(X(124), 12, "burst ≈ 8 ms", { tone: "bad", size: 11, anchor: "middle" });
      const row = (y, win, hop, tone, label, lit) => {
        c.text(30, y - 6, label, { size: 12, tone, weight: 700 });
        for (let st = 0; st + win <= 300; st += hop) c.add(RD._h("rect", { x: X(st), y: y + ((st / hop) % 3) * 9, width: X(win) - X(0), height: 8, rx: 2, class: `f-${tone} ${lit ? "soft" : "softer"} s-${tone}` }));
      };
      if (s >= 2) row(100, 128, 32, "paper", "repo: 128 ms window, 32 ms hop", s === 2 || s === 5);
      if (s >= 3) row(170, 25, 10, "code", "Whisper: 25 ms window, 10 ms hop", s === 3 || s === 4);
      if (s >= 4) c.bars({ x: 30, y: 230, w: 600, rowH: 40, labelW: 170, rows: [{ label: "repo frames / s", values: [31.25] }, { label: "Whisper frames / s", values: [100], hl: true }], tones: ["code"], max: 110, fmt: (v) => V.f(v, 2) });
    };
  };

  // 31. nyquist
  D["nyquist"] = (fig, k) => {
    const f = k.slider({ label: "tone", min: 50, max: 500, step: 10, value: 200, fmt: (v) => `${v} Hz` });
    k.follow(f, { 1: 200, 3: 500, 4: 200 });
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const fs = 1000, T = 0.02, xs = V.lin(0, T, 800), g = (t) => Math.sin(TAU * f.value * t);
      const p = V.wave(c, xs, xs.map(g), { h: 230, ymin: -1.3, ymax: 1.3, xlabel: "time (ms)", tone: "muted", xFmt: (v) => V.f(v * 1000, 0) });
      for (let n = 0; n <= T * fs; n++) { const t = n / fs; c.dot(p.X(t), p.Y(g(t)), { tone: "paper", r: 4.5, noOcc: true }); }
      c.text(70, 260, `${fs} / ${f.value} = ${V.f(fs / f.value, 2)} samples per cycle`, { mono: true, size: 14, tone: fs / f.value <= 2 ? "bad" : "paper" });
      if (s >= 2) c.text(70, 284, "Nyquist = fs / 2 = 500 Hz", { mono: true, size: 13, tone: "predict" });
      if (s === 3 && f.value === 500) c.box({ x: 420, y: 250, w: 210, h: 44, label: "every sample = 0", tone: "bad", hl: true });
    };
  };

  // 32. alias
  D["alias"] = (fig, k) => {
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const T = 0.01, xs = V.lin(0, T, 1200);
      const more = s >= 2 ? [{ x: xs, y: xs.map((t) => -Math.sin(TAU * 300 * t)), tone: "predict", width: 2.6 }] : [];
      const p = V.wave(c, xs, xs.map((t) => Math.sin(TAU * 700 * t)), { h: 240, ymin: -1.3, ymax: 1.3, xlabel: "time (ms)", tone: "muted", width: 1.2, more, xFmt: (v) => V.f(v * 1000, 0) });
      for (let n = 0; n <= 10; n++) { const t = n / 1000; c.dot(p.X(t), p.Y(Math.sin(TAU * 700 * t)), { tone: "paper", r: 5, noOcc: true }); }
      c.text(70, 276, "grey: 700 Hz   blue dots: samples at 1 kHz" + (s >= 2 ? "   amber: −sin(2π·300t)" : ""), { size: 12, tone: "muted" });
      if (s >= 3) c.box({ x: 420, y: 8, w: 210, h: 44, label: "FFT peak: 300.0 Hz", tone: "predict", hl: true, mono: true });
      if (s >= 4) c.box({ x: 420, y: 58, w: 210, h: 40, label: "700 is unrecoverable", tone: "bad" });
    };
  };

  // 33. alias-rule
  D["alias-rule"] = (fig, k) => {
    const f = k.slider({ label: "true f", min: 0, max: 2000, step: 25, value: 700, fmt: (v) => `${v} Hz` });
    k.follow(f, { 1: 700, 3: 1300, 4: 1700 });
    const c = k.canvas(640, 320);
    const fold = (v, fs = 1000) => { const r = ((v % fs) + fs) % fs; return r > fs / 2 ? fs - r : r; };
    return (s) => {
      c.clear();
      const xs = V.lin(0, 2000, 401);
      const p = c.plot({ series: [{ x: xs, y: xs.map((v) => fold(v)), tone: "paper", width: 2.2 }], h: 280, xmin: 0, xmax: 2000, ymin: 0, ymax: 560, xlabel: "true frequency (Hz)", ylabel: "observed (Hz)" });
      [500, 1000, 1500].forEach((v) => c.line(p.X(v), p.Y(0), p.X(v), p.Y(540), { tone: "faint", dash: true }));
      c.text(p.X(500), p.Y(530), "fs/2", { size: 11, anchor: "middle", tone: "muted" }); c.text(p.X(1000), p.Y(530), "fs", { size: 11, anchor: "middle", tone: "muted" });
      const o = fold(f.value);
      c.dot(p.X(f.value), p.Y(o), { tone: "predict", r: 7 });
      c.label(p.X(f.value) + 10, p.Y(o) - 12, `${f.value} → ${o} Hz`, { tone: "predict", size: 13, mono: true, anchor: "start" });
      if (s >= 3) c.text(80, 300, "f_alias = |f − k·fs|, k chosen to land in [0, fs/2]", { mono: true, size: 12, tone: "ink" });
    };
  };

  // 34. downsample: 3 kHz + 10 kHz at 48 kHz → 16 kHz. Heights from our rerun.
  D["downsample"] = (fig, k) => {
    const m = k.toggle({ label: "method", options: ["signal[::3]", "librosa.resample"], value: "signal[::3]" });
    k.follow(m, { 1: "signal[::3]", 4: "librosa.resample" });
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      const naive = m.value === "signal[::3]";
      if (s === 1) {
        const p = c.plot({ series: [], h: 260, xmin: 0, xmax: 24000, ymin: 0, ymax: 1.2, xlabel: "frequency (Hz), original 48 kHz", ylabel: "amplitude", xFmt: (v) => `${v / 1000}k` });
        V.stems(c, p, [3000, 10000], [1, 1], { tone: "paper" });
        c.label(p.X(10000) + 6, p.Y(1.05), "10 kHz", { tone: "paper", size: 12, anchor: "start" });
        return;
      }
      const p = c.plot({ series: [], h: 260, xmin: 0, xmax: 8000, ymin: 0, ymax: 1.2, xlabel: "frequency (Hz), after 16 kHz", ylabel: "amplitude", xFmt: (v) => `${v / 1000}k` });
      V.stems(c, p, [3000], [1], { tone: "paper" });
      c.line(p.X(8000), p.Y(0), p.X(8000), p.Y(1.15), { tone: "predict", dash: true }); c.label(p.X(8000) - 4, p.Y(1.12), "new Nyquist 8 kHz", { tone: "predict", size: 12, anchor: "end" });
      if (s >= 3) {
        const a = naive ? 1.0 : 5.4e-5;
        V.stems(c, p, [6000], [a], { tone: naive ? "bad" : "code", hl: () => true });
        c.label(p.X(6000) - 6, p.Y(Math.max(a, 0.04)) - 10, naive ? "6 kHz ghost: 1.0" : "6 kHz: 0.000054 (−85 dB)", { tone: naive ? "bad" : "code", size: 13, mono: true, anchor: "end" });
      }
      if (s === 2) c.label(p.X(6000), p.Y(0.6), "where does 10 kHz go?", { tone: "muted", size: 13, anchor: "middle" });
    };
  };

  // 35. upsample
  D["upsample"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      if (s <= 2) {
        const p = c.plot({ series: s >= 2 ? [{ x: [0, 1, 2, 3, 4], y: [1, 2, 3, 4, 5], tone: "muted", dash: true, width: 1.4 }] : [], h: 300, xmin: -0.3, xmax: 4.3, ymin: 0, ymax: 6, xlabel: "sample position at the new rate", xFmt: (v) => String(v) });
        [[0, 1], [2, 3], [4, 5]].forEach(([x, y]) => { c.dot(p.X(x), p.Y(y), { tone: "paper", r: 7 }); c.label(p.X(x), p.Y(y) - 14, String(y), { tone: "paper", mono: true, anchor: "middle", size: 13 }); });
        [[1, 2], [3, 4]].forEach(([x, y]) => { if (s >= 2) { c.dot(p.X(x), p.Y(y), { tone: "predict", r: 7, ring: true }); c.label(p.X(x), p.Y(y) - 14, String(y), { tone: "predict", mono: true, anchor: "middle", size: 13 }); } else c.label(p.X(x), p.Y(2.5), "?", { tone: "predict", size: 18, anchor: "middle" }); });
        return;
      }
      const Xh = (f) => 40 + (f / 24000) * 580;
      const band = (y, a, b, tone, label, cls = "soft") => { c.add(RD._h("rect", { x: Xh(a), y, width: Xh(b) - Xh(a), height: 60, class: `f-${tone} ${cls} s-${tone}` })); c.text((Xh(a) + Xh(b)) / 2, y + 35, label, { size: 12, anchor: "middle", inBox: true }); };
      c.text(40, 30, "16 kHz file, upsampled to 48 kHz", { size: 13, weight: 700 });
      band(40, 0, 8000, "bridge", "speech content");
      band(40, 8000, 24000, "muted", "empty: never recorded", "softer");
      if (s >= 4) { c.text(40, 150, "audio super-resolution model", { size: 13, weight: 700, tone: "take" }); band(160, 0, 8000, "bridge", "kept"); band(160, 8000, 24000, "take", "predicted, plausible highs"); c.arrow(330, 104, 330, 156, { tone: "take", width: 2 }); }
      [0, 8000, 16000, 24000].forEach((f) => c.text(Xh(f), 250, `${f / 1000} kHz`, { size: 11, anchor: "middle", tone: "muted" }));
    };
  };
})();
