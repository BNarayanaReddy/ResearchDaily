/* Drawings for chapters "Time-domain features" and "Spectrogram features" (pages 36–51). */
(function () {
  const D = RD.drawings, V = RD.afml, TAU = 2 * Math.PI;

  // Synthetic clip for pages 36–38 (ours): two decaying 220 Hz notes and a click, 1 s at 22,050 Hz.
  const SR = 22050, LEN = SR;
  let CLIP = null;
  const clip = () => {
    if (CLIP) return CLIP;
    const x = new Float32Array(LEN);
    for (let i = 0; i < LEN; i++) {
      const t = i / SR;
      const n1 = t >= 0.1 ? 0.8 * Math.exp(-(t - 0.1) * 6) * Math.sin(TAU * 220 * t) : 0;
      const n2 = t >= 0.6 ? 0.6 * Math.exp(-(t - 0.6) * 6) * Math.sin(TAU * 330 * t + 0.4) : 0;
      x[i] = n1 + n2 - 0.25 * Math.max(0, Math.sin(TAU * 220 * t)) * (t > 0.1 && t < 0.6 ? 1 : 0) * 0;
    }
    for (let i = 0; i < 40; i++) x[Math.round(0.45 * SR) + i] += (i < 20 ? -0.9 : 0.15) * (1 - i / 40);
    // an asymmetric stretch so max(frame) and max(|frame|) differ
    for (let i = Math.round(0.78 * SR); i < Math.round(0.9 * SR); i++) x[i] = x[i] - 0.25 * Math.abs(Math.sin(TAU * 110 * (i / SR)));
    return (CLIP = x);
  };
  const frames = (x, fn, F = 1024, H = 512) => { const out = []; for (let i = 0; i < x.length; i += H) out.push(fn(x.subarray(i, Math.min(x.length, i + F)))); return out; };
  const AE = (fr) => fr.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  const AEraw = (fr) => fr.reduce((a, v) => Math.max(a, v), -Infinity);
  const RMS = (fr) => Math.sqrt(fr.reduce((a, v) => a + v * v, 0) / fr.length);
  const drawClip = (c, o = {}) => {
    const x = clip(), step = 20, xs = [], ys = [];
    for (let i = 0; i < LEN; i += step) { let mx = -9, mn = 9; for (let j = i; j < i + step; j++) { mx = Math.max(mx, x[j]); mn = Math.min(mn, x[j]); } xs.push(i / SR, i / SR); ys.push(mx, mn); }
    return V.wave(c, xs, ys, { h: o.h || 260, ymin: -1, ymax: 1, xlabel: "time (s)", tone: "bridge", width: 0.6, dim: o.dim, more: o.more || [] });
  };

  // 36. framing
  D["framing"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const x = clip(), Wn = 0.25, n0 = Math.round(0.1 * SR), L = Math.round(Wn * SR);
      const xs = V.range(L / 5, (i) => (n0 + i * 5) / SR);
      const p = V.wave(c, xs, xs.map((t) => x[Math.round(t * SR)]), { h: 170, ymin: -1, ymax: 1, mb: 26, xlabel: "time (s), a quarter-second excerpt", tone: "bridge", width: 1 });
      for (let m = 0; m < 10; m++) {
        const st = (n0 + m * 512) / SR; if (st + 1024 / SR > 0.1 + Wn) break;
        c.add(RD._h("rect", { x: p.X(st), y: 12 + (m % 2) * 8, width: p.X(1024 / SR) - p.X(0), height: 10, rx: 3, class: `f-predict ${m === 1 && s === 1 ? "soft" : "softer"} s-predict` }));
        if (s >= 2) { const v = RMS(x.subarray(n0 + m * 512, n0 + m * 512 + 1024)); c.box({ x: p.X(st + 512 / SR) - 16, y: 200, w: 32, h: 26, label: V.f(v, 2), size: 10, mono: true, tone: "paper", hl: m === 1 }); }
      }
      if (s >= 3) c.box({ x: 20, y: 250, w: 300, h: 60, label: "⌈661,500 / 512⌉ = 1,292", sub: "values for 30 s", tone: "code", mono: true, hl: s === 3 });
      if (s >= 4) c.box({ x: 330, y: 250, w: 300, h: 60, label: "t = m × 512 / 22,050", sub: "≈ 23.2 ms between values", tone: "predict", mono: true });
    };
  };

  // 37. amp-env
  D["amp-env"] = (fig, k) => {
    const v = k.toggle({ label: "AE uses", options: ["max |x|", "max x (notebook)"], value: "max |x|" });
    k.follow(v, { 1: "max |x|", 5: "max x (notebook)" });
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const x = clip(), ae = frames(x, AE), raw = frames(x, AEraw), ts = ae.map((_, m) => (m * 512) / SR);
      const more = [];
      if (s >= 2) more.push({ x: ts, y: ae, tone: "predict", width: 2.4 });
      if (s >= 5 && v.value !== "max |x|") more.push({ x: ts, y: raw, tone: "bad", width: 2.2, dash: true });
      const p = drawClip(c, { more });
      if (s >= 3) c.label(p.X(0.1), p.Y(0.85), "onset", { tone: "predict", size: 12, anchor: "middle" });
      if (s >= 4) c.label(p.X(0.45), p.Y(0.95), "click sets the frame", { tone: "bad", size: 12, anchor: "middle" });
      if (s >= 5 && v.value !== "max |x|") c.label(p.X(0.84), p.Y(0.55), "under-reads", { tone: "bad", size: 12, anchor: "middle" });
    };
  };

  // 38. rms
  D["rms"] = (fig, k) => {
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const x = clip(), r = frames(x, RMS), ae = frames(x, AE), ts = r.map((_, m) => (m * 512) / SR);
      const more = [{ x: ts, y: ae, tone: "muted", width: 1.4, dash: true }, { x: ts, y: r, tone: "code", width: 2.6 }];
      const p = drawClip(c, { more, dim: s >= 3 });
      c.text(70, 16, "dashed: AE   green: RMS", { size: 12, tone: "muted" });
      if (s >= 2) c.label(p.X(0.45), p.Y(0.6), "click: RMS barely moves", { tone: "code", size: 12, anchor: "middle" });
      if (s >= 3) c.box({ x: 400, y: 30, w: 230, h: 48, label: "0.5 / √2 = 0.354", sub: "librosa on 1,024 frames: 0.352", tone: "code", mono: true, hl: s === 3 });
      if (s >= 4) c.box({ x: 400, y: 84, w: 230, h: 44, label: "manual vs librosa ≈ 0.018", sub: "center=True padding", tone: "predict", mono: true });
    };
  };

  // 39. zcr
  D["zcr"] = (fig, k) => {
    const sel = k.toggle({ label: "signal", options: ["300 Hz tone", "white noise"], value: "300 Hz tone" });
    k.follow(sel, { 1: "300 Hz tone", 2: "300 Hz tone", 3: "white noise" });
    const c = k.canvas(640, 320);
    const r = V.rng(7), noise = V.range(1024, () => 0.5 * (2 * r() - 1)), tone = V.range(1024, (i) => 0.5 * Math.sin((TAU * 300 * i) / 16000));
    const zcr = (x) => { let n = 0; for (let i = 1; i < x.length; i++) if ((x[i] >= 0) !== (x[i - 1] >= 0)) n++; return n / x.length; };
    return (s) => {
      c.clear();
      if (s === 1) {
        const x = [0.2, 0.1, -0.3, -0.4, 0.5];
        x.forEach((v, i) => c.box({ x: 60 + i * 100, y: 80, w: 80, h: 44, label: String(v), tone: v >= 0 ? "code" : "bad", mono: true }));
        [[1, 2], [3, 4]].forEach(([a, b]) => c.arrow(60 + a * 100 + 80, 140, 60 + b * 100, 140, { tone: "predict", width: 2, label: "flip" }));
        c.box({ x: 180, y: 200, w: 280, h: 50, label: "2 flips / 5 samples = 0.4", tone: "predict", mono: true, hl: true });
        return;
      }
      const x = sel.value.startsWith("300") ? tone : noise, view = 200, xs = V.range(view, (i) => (i / 16000) * 1000);
      const p = V.wave(c, xs, x.slice(0, view), { h: 240, ymin: -0.7, ymax: 0.7, xlabel: "time (ms), first 200 of 1,024 samples", tone: x === tone ? "bridge" : "take", width: 1.4 });
      for (let i = 1; i < view; i++) if ((x[i] >= 0) !== (x[i - 1] >= 0)) c.dot(p.X(xs[i]), p.Y(0), { tone: "predict", r: 3, noOcc: true });
      c.box({ x: 360, y: 260, w: 270, h: 50, label: `ZCR = ${V.f(zcr(x), 4)}`, sub: "1,024-sample frame, computed live", tone: "predict", mono: true, hl: true });
      if (s >= 4) c.box({ x: 20, y: 260, w: 320, h: 50, label: "vowel: low · \"s\": high", tone: "muted" });
    };
  };

  // 40. power-mag: 300 Hz (1.0) + 900 Hz (0.4); one STFT frame, our rerun: magnitude ratio 0.433.
  D["power-mag"] = (fig, k) => {
    const m = k.toggle({ label: "show", options: ["magnitude", "power", "dB"], value: "magnitude" });
    k.follow(m, { 1: "magnitude", 2: "power", 3: "dB" });
    const c = k.canvas(640, 300);
    const r = 0.4326; // our rerun: |X(900)| / |X(300)|
    return (s) => {
      c.clear();
      const mode = m.value;
      const rows = mode === "magnitude" ? [1, r] : mode === "power" ? [1, r * r] : [0, 20 * Math.log10(r)];
      if (mode === "dB") {
        c.bars({ x: 20, y: 40, w: 600, rowH: 70, labelW: 140, rows: [{ label: "300 Hz", values: [80 + rows[0]] }, { label: "900 Hz", values: [80 + rows[1]] }], tones: ["code"], max: 85, fmt: (v) => `${V.f(v - 80, 1)} dB` });
        c.text(20, 220, "20·log10(magnitude) = 10·log10(power) = −7.3 dB", { mono: true, size: 14, tone: "code" });
      } else {
        c.bars({ x: 20, y: 40, w: 600, rowH: 70, labelW: 140, rows: [{ label: "300 Hz", values: [rows[0]] }, { label: "900 Hz", values: [rows[1]], hl: true }], tones: [mode === "power" ? "take" : "paper"], max: 1.05, fmt: (v) => V.f(v, 2) });
        c.text(20, 220, mode === "power" ? "|X|²: ratio 0.43² = 0.19" : "|X|: ratio 0.43", { mono: true, size: 14, tone: mode === "power" ? "take" : "paper" });
      }
      if (s >= 4) c.box({ x: 20, y: 240, w: 610, h: 50, label: "amplitude_to_db(power) → −14.6 dB: doubled, silently", tone: "bad", hl: true, mono: true, size: 13 });
    };
  };

  // 41. decibels: one frame of 300 Hz + 0.1 × 900 Hz, Hann 2,048 at 16 kHz, computed live.
  D["decibels"] = (fig, k) => {
    const m = k.toggle({ label: "scale", options: ["linear power", "dB"], value: "linear power" });
    k.follow(m, { 1: "linear power", 2: "dB" });
    const c = k.canvas(640, 300);
    const N = 2048, w = V.hann(N), x = V.range(N, (i) => (Math.sin((TAU * 300 * i) / 16000) + 0.1 * Math.sin((TAU * 900 * i) / 16000)) * w[i]);
    const kmax = 154, fr = V.range(kmax, (kk) => kk * 7.8125), P = fr.map((_, kk) => V.dftAt(x, kk).mag ** 2), mx = Math.max(...P);
    return (s) => {
      c.clear();
      const db = m.value === "dB";
      const y = P.map((v) => (db ? Math.max(-80, 10 * Math.log10(v / mx)) : v / mx));
      const p = c.plot({ series: [{ x: fr, y, tone: db ? "code" : "paper", width: 2 }], h: 270, xmin: 0, xmax: 1200, ymin: db ? -80 : 0, ymax: db ? 5 : 1.05, xlabel: "frequency (Hz)", ylabel: db ? "dB re max" : "power / max" });
      const k9 = Math.round(900 / 7.8125);
      if (s >= 3 || !db) c.label(p.X(900) + 8, p.Y(y[k9]) - 10, db ? `900 Hz: ${V.f(y[k9], 1)} dB` : `900 Hz: ${V.f(y[k9], 3)}`, { tone: "predict", size: 13, mono: true, anchor: "start" });
      if (db && s >= 2) c.text(p.X(300) + 10, p.Y(0) + 14, "0 dB = loudest", { size: 12, tone: "code" });
    };
  };

  // 42. top-db: our rerun of the running clip's dB spectrogram (0–1 kHz shown).
  D["top-db"] = (fig, k) => {
    const t = k.slider({ label: "top_db", min: 10, max: 80, step: 5, value: 80, fmt: (v) => `${v} dB` });
    k.follow(t, { 1: 80, 5: 30 });
    const c = k.canvas(640, 340);
    const G = V.grid(RD.afmlData.specdb);
    return (s) => {
      c.clear();
      const top = t.value;
      V.heat(c, { x: 70, y: 20, w: 550, h: 250, rows: G.rows, cols: G.cols, at: (i, j) => { const db = -80 + 80 * G.at(i, j); return Math.max(0, (Math.max(db, -top) + top) / top); } });
      c.text(64, 28, "1 kHz", { size: 11, anchor: "end", tone: "muted" }); c.text(64, 270, "0", { size: 11, anchor: "end", tone: "muted" });
      c.text(345, 290, "0 → 2 s, 63 frames", { size: 12, anchor: "middle", tone: "muted" });
      let clipped = 0; for (let i = 0; i < G.rows; i++) for (let j = 0; j < G.cols; j++) if (-80 + 80 * G.at(i, j) <= -top + 0.2) clipped++;
      c.box({ x: 70, y: 300, w: 270, h: 36, label: `floor: −${top} dB`, tone: "predict", mono: true, hl: s === 2 || s === 5 });
      c.box({ x: 350, y: 300, w: 270, h: 36, label: `${Math.round((100 * clipped) / (G.rows * G.cols))}% of shown cells on the floor`, tone: "muted", mono: true, hl: s === 4, size: 13 });
    };
  };

  // 43. mel-scale
  D["mel-scale"] = (fig, k) => {
    const f = k.slider({ label: "f", min: 0, max: 8000, step: 100, value: 1000, fmt: (v) => `${v} Hz` });
    k.follow(f, { 1: 1000, 3: 8000, 4: 4000 });
    const c = k.canvas(640, 320);
    const mel = (h) => 2595 * Math.log10(1 + h / 700);
    const pts = [[0, 0], [100, 150.49], [500, 607.45], [1000, 999.99], [2000, 1521.36], [4000, 2146.06], [8000, 2840.02]]; // nb:freq_to_mel
    return (s) => {
      c.clear();
      const xs = V.lin(0, 8000, 200);
      const p = c.plot({ series: [{ x: xs, y: xs.map(mel), tone: "take", width: 2.4 }, { x: xs, y: xs, tone: "muted", dash: true, width: 1.2, dim: s < 2 }], h: 300, xmin: 0, xmax: 8000, ymin: 0, ymax: 3000, xlabel: "frequency (Hz)", ylabel: "mel", xFmt: (v) => `${v / 1000}k` });
      if (s >= 3) pts.forEach(([h, m]) => c.dot(p.X(h), p.Y(m), { tone: "paper", r: 4.5 }));
      const m = mel(f.value);
      c.line(p.X(f.value), p.Y(0), p.X(f.value), p.Y(m), { tone: "predict", dash: true }); c.line(p.X(0), p.Y(m), p.X(f.value), p.Y(m), { tone: "predict", dash: true });
      c.label(p.X(f.value) + 8, p.Y(m) + 16, `${f.value} Hz → ${V.f(m, 0)} mel`, { tone: "predict", size: 13, mono: true, anchor: f.value > 5000 ? "end" : "start" });
      if (s >= 4) { [[2000, 4000, "625"], [4000, 8000, "694"]].forEach(([a, b, l]) => { c.line(p.X(b) - 4, p.Y(mel(a)), p.X(b) - 4, p.Y(mel(b)), { tone: "code", width: 3 }); c.label(p.X(b) - 10, p.Y((mel(a) + mel(b)) / 2), `${l} mel`, { tone: "code", size: 12, anchor: "end" }); }); }
      if (s >= 5) c.box({ x: 430, y: 236, w: 190, h: 30, label: "librosa default: Slaney", tone: "muted", size: 12 });
    };
  };

  // 44. fb-toy: nb:freq_to_mel
  D["fb-toy"] = (fig, k) => {
    const c = k.canvas(640, 300);
    const P = [2, 4, 8, 6, 2], F = [[0, 0.5, 1, 0.5, 0], [0, 0, 0.5, 1, 0.5]];
    return (s) => {
      c.clear();
      c.matrix({ x: 110, y: 60, data: s >= 2 ? F : F.map((r) => r.map(() => null)), cell: 58, cellH: 40, size: 13, fmt: (v) => String(v), rowLabels: ["band 1", "band 2"], colLabels: ["b0", "b1", "b2", "b3", "b4"], rowLabelW: 90,
        tone: (i, j, v) => ((s === 3 && i === 0) || (s === 4 && i === 1) ? (v > 0 ? "take" : null) : v > 0 && s >= 2 ? null : null) });
      c.text(415, 88, "@", { size: 18, tone: "muted" });
      c.matrix({ x: 440, y: 20, data: P.map((v) => [v]), cell: 50, cellH: 32, size: 13, fmt: (v) => String(v), colLabels: ["power"], tone: () => "bridge" });
      c.text(510, 88, "=", { size: 18, tone: "muted" });
      const out = [s >= 3 ? 13 : "?", s >= 4 ? 11 : "?"];
      c.matrix({ x: 540, y: 60, data: out.map((v) => [v]), cell: 60, cellH: 40, size: 14, fmt: (v) => String(v), colLabels: ["mel"], tone: (i) => ((s === 3 && i === 0) || (s === 4 && i === 1) || s >= 5 ? "code" : null) });
      if (s === 3) c.text(110, 210, "0·2 + 0.5·4 + 1·8 + 0.5·6 + 0·2 = 13", { mono: true, size: 14, tone: "take" });
      if (s === 4) c.text(110, 210, "0·2 + 0·4 + 0.5·8 + 1·6 + 0.5·2 = 11", { mono: true, size: 14, tone: "take" });
      if (s >= 5) c.box({ x: 110, y: 230, w: 510, h: 46, label: "real: (80 × 1,025) @ (1,025 × 63) = (80 × 63)", tone: "code", mono: true, hl: true, size: 13 });
    };
  };

  // 45. fb-real: Slaney mel edges for sr 16 kHz, 80 mels, 0–8 kHz (computed by us with librosa).
  D["fb-real"] = (fig, k) => {
    const ax = k.toggle({ label: "x axis", options: ["Hz", "mel"], value: "Hz" });
    k.follow(ax, { 1: "Hz", 5: "mel" });
    const c = k.canvas(640, 320);
    const E = RD.afmlData.meledges;
    const slaneyMel = (f) => (f < 1000 ? f / (200 / 3) : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27));
    return (s) => {
      c.clear();
      const melAx = ax.value === "mel", tx = melAx ? slaneyMel : (v) => v;
      const p = c.plot({ series: [], h: 290, xmin: 0, xmax: tx(8000), ymin: 0, ymax: 1.15, xlabel: melAx ? "mel (Slaney)" : "frequency (Hz)", ylabel: "weight (scaled)", xFmt: melAx ? (v) => V.f(v, 0) : (v) => `${v / 1000}k` });
      const hmax = 2 / (E[2] - E[0]);
      for (let m = 0; m < 80; m++) {
        const a = E[m], b = E[m + 1], d = E[m + 2], h = (2 / (d - a)) / hmax;
        const lit = (s === 4 && (m === 7 || m === 18)) || (s === 2 && m < 6) || (s === 3 && m > 74);
        c.path(`M${p.X(tx(a))},${p.Y(0)} L${p.X(tx(b))},${p.Y(h)} L${p.X(tx(d))},${p.Y(0)}`, { tone: lit ? "predict" : m % 2 ? "take" : "paper", width: lit ? 2.6 : 1.1 });
      }
      if (s >= 4) [[300, "300 Hz"], [700, "700 Hz"]].forEach(([f, l]) => { c.line(p.X(tx(f)), p.Y(0), p.X(tx(f)), p.Y(1.1), { tone: "bridge", dash: true }); c.label(p.X(tx(f)) + 4, p.Y(1.08), l, { tone: "bridge", size: 12, anchor: "start" }); });
      if (s === 2) c.label(p.X(tx(400)), p.Y(1.05), "≈ 37 Hz apart", { tone: "predict", size: 12, anchor: "start" });
      if (s === 3) c.label(p.X(tx(7000)), p.Y(0.3), "≈ 300 Hz apart", { tone: "predict", size: 12, anchor: "middle" });
    };
  };

  // 46. mel-spec
  D["mel-spec"] = (fig, k) => {
    const c = k.canvas(640, 330);
    const S = V.grid(RD.afmlData.specdb), M = V.grid(RD.afmlData.mellin);
    return (s) => {
      c.clear();
      const hx = 70, hy = 20, hw = 550, hh = 250;
      if (s === 1) {
        V.heat(c, { x: hx, y: hy, w: hw, h: hh, rows: S.rows, cols: S.cols, at: (i, j) => S.at(i, j) });
        c.text(hx - 6, hy + 8, "1 kHz", { size: 11, anchor: "end", tone: "muted" }); c.text(hx - 6, hy + hh, "0", { size: 11, anchor: "end", tone: "muted" });
        c.text(hx, hy + hh + 20, "power STFT in dB, 129 of 1,025 bins shown", { size: 12, tone: "muted" });
        return;
      }
      const H = V.heat(c, { x: hx, y: hy, w: hw, h: hh, rows: 80, cols: 63, at: (i, j) => M.at(i, j) });
      c.text(hx - 6, hy + 8, "band 79", { size: 11, anchor: "end", tone: "muted" }); c.text(hx - 6, hy + hh, "band 0", { size: 11, anchor: "end", tone: "muted" });
      c.text(hx, hy + hh + 20, "mel power, linear scale: 80 × 63", { size: 12, tone: "muted" });
      if (s >= 4) { c.label(H.X(15), H.Y(7) - 14, "300 Hz → band ≈ 7", { tone: "predict", size: 12, anchor: "middle" }); c.label(H.X(47), H.Y(18) - 14, "700 Hz → band ≈ 18", { tone: "predict", size: 12, anchor: "middle" }); c.line(H.X(31) + 4, hy, H.X(31) + 4, hy + hh, { tone: "predict", dash: true }); }
      if (s === 3) c.box({ x: 360, y: 80, w: 240, h: 44, label: "almost everything ≈ 0", tone: "muted", hl: true });
    };
  };

  // 47. log-mel
  D["log-mel"] = (fig, k) => {
    const m = k.toggle({ label: "scale", options: ["linear", "log (dB)"], value: "log (dB)" });
    k.follow(m, { 1: "log (dB)" });
    const c = k.canvas(640, 330);
    const L = V.grid(RD.afmlData.logmel), M = V.grid(RD.afmlData.mellin);
    return (s) => {
      c.clear();
      const lg = m.value !== "linear", hx = 70, hy = 20, hw = 550, hh = 250;
      const H = V.heat(c, { x: hx, y: hy, w: hw, h: hh, rows: 80, cols: 63, at: (i, j) => (lg ? L : M).at(i, j) });
      c.text(hx - 6, hy + 8, "band 79", { size: 11, anchor: "end", tone: "muted" }); c.text(hx - 6, hy + hh, "band 0", { size: 11, anchor: "end", tone: "muted" });
      c.text(hx, hy + hh + 20, lg ? "log-mel: 0 to −80 dB" : "mel power, linear", { size: 12, tone: "muted" });
      if (s >= 3 && lg) [0, 31.25, 62].forEach((j) => { c.add(RD._h("rect", { x: H.X(j) - 7, y: hy - 4, width: 14, height: hh + 8, rx: 4, class: "f-none s-predict", "stroke-width": 2 })); });
      if (s >= 3 && lg) c.label(H.X(31) + 12, hy + 30, "switch at 1 s", { tone: "predict", size: 12, anchor: "start" });
      if (s >= 5) c.box({ x: 380, y: 290, w: 240, h: 36, label: "Whisper: same picture, 10 ms hop", tone: "take", size: 12 });
    };
  };

  // 48. dct: nb:DCT_Compression
  const dctOrtho = (x) => { const N = x.length; return V.range(N, (kk) => { let s = 0; for (let n = 0; n < N; n++) s += x[n] * Math.cos((Math.PI / N) * (n + 0.5) * kk); return s * Math.sqrt((kk === 0 ? 1 : 2) / N); }); };
  const idctOrtho = (C) => { const N = C.length; return V.range(N, (n) => { let s = 0; for (let kk = 0; kk < N; kk++) s += C[kk] * Math.sqrt((kk === 0 ? 1 : 2) / N) * Math.cos((Math.PI / N) * (n + 0.5) * kk); return s; }); };
  V.dctOrtho = dctOrtho; V.idctOrtho = idctOrtho;
  const RAMP = [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7];
  D["dct"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      // left: first four cosine bases (8 points)
      for (let kk = 0; kk < 4; kk++) {
        const y0 = 20 + kk * 72, xs = V.lin(0, 7, 80);
        c.text(10, y0 + 30, `k = ${kk}`, { size: 12, mono: true, tone: "take" });
        const p = c.plot({ series: [{ x: xs, y: xs.map((n) => Math.cos((Math.PI / 8) * (n + 0.5) * kk)), tone: "take", width: 1.4, dim: s < 2 && kk > 0 }], x: 50, y: y0, w: 220, h: 64, xmin: 0, xmax: 7, ymin: -1.2, ymax: 1.2, ml: 10, mb: 8, mt: 4, xFmt: () => "", yFmt: () => "" });
        V.range(8).forEach((n) => c.dot(p.X(n), p.Y(Math.cos((Math.PI / 8) * (n + 0.5) * kk)), { tone: "take", r: 2.6, noOcc: true }));
      }
      if (s >= 3) c.chips({ x: 300, y: 20, items: RAMP.map((v) => ({ t: v.toFixed(1), tone: "bridge" })), size: 12 });
      if (s >= 4) {
        const C = [3.818, -0.644, 0, -0.067, 0, -0.020, 0, -0.005]; // nb:DCT_Compression
        c.bars({ x: 300, y: 70, w: 330, rowH: 30, labelW: 50, rows: C.map((v, i) => ({ label: `C[${i}]`, values: [Math.abs(v)], hl: s === 4 ? i < 2 : s === 5 && i % 2 === 0 && i > 0 })), tones: ["code"], max: 4, fmt: (v) => V.f(v, 3) });
        c.text(300, 322, "bar length = |C[k]|; C[1], C[3]… are negative", { size: 11, tone: "muted" });
      }
    };
  };

  // 49. dct-keep
  D["dct-keep"] = (fig, k) => {
    const K = k.slider({ label: "keep", min: 1, max: 8, value: 3, fmt: (v) => `${v} of 8` });
    k.follow(K, { 1: 3 });
    const c = k.canvas(640, 300);
    const C = dctOrtho(RAMP);
    return (s) => {
      c.clear();
      const kept = C.map((v, i) => (i < K.value ? v : 0)), rec = idctOrtho(kept);
      const n = V.range(8);
      const p = c.plot({ series: [{ x: n, y: RAMP, tone: "bridge", width: 2, dots: true, label: "original" }].concat(s >= 2 ? [{ x: n, y: rec, tone: "predict", width: 2, dots: true, dash: true, label: "rebuilt" }] : []), h: 230, xmin: -0.3, xmax: 7.3, ymin: 0.9, ymax: 1.8, xlabel: "sample n" });
      const err = Math.max(...rec.map((v, i) => Math.abs(v - RAMP[i])));
      if (s >= 2) c.text(60, 262, `rebuilt: [${rec.map((v) => v.toFixed(2)).join(", ")}]`, { mono: true, size: 12, tone: "predict" });
      if (s >= 3) c.box({ x: 400, y: 266, w: 230, h: 32, label: `worst error ${V.f(err, 3)}`, tone: err < 0.05 ? "code" : "bad", mono: true, hl: true });
      if (s >= 4) c.text(60, 290, "JPEG: 8×8 DCT · MP3: MDCT", { size: 12, tone: "muted" });
    };
  };

  // 50. mfcc
  D["mfcc"] = (fig, k) => {
    const c = k.canvas(640, 340);
    const L = V.grid(RD.afmlData.logmel), MF = RD.afmlData.mfcc.vals;
    return (s) => {
      c.clear();
      V.chain(c, [["log-mel", "80 × 63", "paper", s === 1], ["DCT per column", "80 → 80", "take", s === 2], ["keep 13", "13 × 63", "code", s === 3 || s === 5]], { y: 8, h: 54 });
      V.heat(c, { x: 20, y: 90, w: 290, h: 200, rows: 80, cols: 63, at: (i, j) => L.at(i, j) });
      c.text(20, 308, "log-mel, 80 bands", { size: 12, tone: "muted" });
      if (s >= 2) {
        // per-row normalised so all 13 rows are readable
        const sc = MF.map((row) => Math.max(...row.map(Math.abs)) || 1);
        V.heat(c, { x: 340, y: 90, w: 290, h: 200, rows: s >= 3 ? 13 : 13, cols: 63, signed: true, at: (i, j) => MF[i][j] / sc[i], dim: s === 2 });
        c.text(340, 308, "MFCC, 13 rows, row 0 at bottom (each row scaled)", { size: 12, tone: "muted" });
        c.arrow(312, 190, 338, 190, { tone: "take", width: 2 });
      }
      if (s >= 4) c.text(20, 332, "cepstrum = spec-trum with \"spec\" reversed: a spectrum of a log spectrum", { size: 12, tone: "predict" });
    };
  };

  // 51. mfcc-rows
  D["mfcc-rows"] = (fig, k) => {
    const kk = k.slider({ label: "row k", min: 0, max: 12, value: 1 });
    const fr = k.toggle({ label: "frame", options: ["0.5 s (300 Hz)", "1.5 s (700 Hz)"], value: "0.5 s (300 Hz)" });
    k.follow(kk, { 1: 3, 2: 0, 3: 1, 4: 1 }); k.follow(fr, { 1: "0.5 s (300 Hz)", 4: "1.5 s (700 Hz)" });
    const c = k.canvas(640, 330);
    const L = V.grid(RD.afmlData.logmel);
    return (s) => {
      c.clear();
      const j = fr.value.startsWith("0.5") ? 16 : 47, K = kk.value;
      const col = V.range(80, (i) => -80 + 80 * L.at(i, j)); // dB, approx (uint8)
      const basis = V.range(80, (i) => Math.cos((Math.PI / 80) * (i + 0.5) * K));
      const coef = col.reduce((a, v, i) => a + v * basis[i], 0) * Math.sqrt((K === 0 ? 1 : 2) / 80);
      const bands = V.range(80);
      const p = c.plot({ series: [{ x: bands, y: col, tone: "paper", width: 2, label: "log-mel column (dB)" }], h: 200, xmin: 0, xmax: 79, ymin: -85, ymax: 5, xlabel: "mel band", ylabel: "dB" });
      const q = c.plot({ series: [{ x: bands, y: basis, tone: "take", width: 2 }], y: 205, h: 95, xmin: 0, xmax: 79, ymin: -1.2, ymax: 1.2, mb: 14, xFmt: () => "" });
      c.text(10, 255, `basis k=${K}`, { size: 11, tone: "take", mono: true });
      c.box({ x: 420, y: 20, w: 210, h: 50, label: `MFCC[${K}] = ${V.f(coef, 1)}`, sub: `frame at ${fr.value.split(" ")[0]} s`, tone: "code", mono: true, hl: true });
      if (s >= 5) c.text(70, 322, "rows 0–12 keep the slow shape; high rows (dropped) hold fine ripple", { size: 12, tone: "predict" });
    };
  };
})();
