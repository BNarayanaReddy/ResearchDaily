/* Drawings for the WaveRL lesson. One entry per data-draw name; each is
   redrawn on every step and control change. Numbers from the paper carry a
   // Table N, // Fig. N, // Eq. N or // App. X comment; everything else is
   illustrative layout, the running example (a user whose dog died, four
   candidate replies A-D), or our arithmetic, as each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640, H = 360;

  // ---------------------------------------------------------------- helpers
  const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const f2 = (v) => v.toFixed(2).replace("-", "−");
  const f1 = (v) => v.toFixed(1).replace("-", "−");
  const sg = (v, d = 2) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d);

  // A synthetic waveform drawn as a path (illustrative).
  const wave = (c, x, y, w, h, seed, o = {}) => {
    const r = rng(seed), n = Math.max(20, Math.round(w / 2.5));
    const quiet = o.quiet || (() => false);
    let d = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, px = x + t * w;
      const env = quiet(t) ? 0.03 : (0.35 + 0.65 * Math.abs(Math.sin(t * 9 + seed))) * (0.6 + 0.4 * r());
      const py = y + h / 2 + (i % 2 ? 1 : -1) * env * h * 0.45;
      d += (i ? " L" : "M") + px.toFixed(1) + "," + py.toFixed(1);
    }
    return c.path(d, { tone: o.tone || "bridge", width: 1.2, dim: o.dim });
  };

  // Rows of "question  →  answer pill" (checklists, code maps, verdicts).
  const board = (c, rows, s, o = {}) => {
    const top = o.top ?? 10, rowH = o.rowH ?? 68, split = o.split ?? 300;
    rows.forEach(([q, a, tone], i) => {
      if (s < i + 1) return;
      const y = top + i * rowH, now = s === i + 1;
      c.box({ x: 10, y, w: 620, h: rowH - 10, tone: "muted", hl: now });
      c.text(24, y + (rowH - 10) / 2 + 5, q, { size: 14, weight: now ? 700 : 400, maxW: split - 30, lines: 2, inBox: true, valign: "middle" });
      c.box({ x: split, y: y + 7, w: 620 - split, h: rowH - 24, label: a, size: 12.5, tone, hl: now, mono: !!o.mono });
    });
  };

  // Lollipop rows on a shared numeric axis (results that differ by small amounts).
  const lolli = (c, o) => {
    const x0 = o.x + o.labelW, x1 = o.x + o.w - 54, X = (v) => x0 + ((v - o.lo) / (o.hi - o.lo)) * (x1 - x0);
    const yb = o.y + o.rows.length * o.rowH;
    o.ticks.forEach((t) => {
      c.line(X(t), o.y, X(t), yb, { tone: "faint", width: 0.6 });
      c.text(X(t), yb + 16, (o.tickFmt || String)(t), { anchor: "middle", size: 11, tone: "muted", inBox: true });
    });
    if (o.mark != null) c.line(X(o.mark), o.y - 4, X(o.mark), yb, { tone: "predict", dash: true, width: 1.4 });
    o.rows.forEach((r, i) => {
      const y = o.y + i * o.rowH + o.rowH / 2;
      c.text(x0 - 10, y + 4, r.label, { anchor: "end", size: 12.5, weight: r.hl ? 700 : 400, dim: r.dim, maxW: o.labelW - 14, lines: 1, inBox: true });
      if (!Number.isFinite(r.v)) return;
      const tone = r.tone || "paper";
      c.line(X(o.lo), y, X(r.v), y, { tone, width: r.hl ? 3 : 1.6, dim: r.dim });
      c.dot(X(r.v), y, { tone, r: r.hl ? 7 : 5, dim: r.dim, noOcc: true });
      c.text(X(r.v) + 11, y + 4, (o.fmt || f2)(r.v), { size: 12, mono: true, tone, weight: r.hl ? 700 : 400, dim: r.dim, inBox: true });
    });
    return { X, yb };
  };

  // Small grid of cells without text (token pictures).
  const cells = (c, x, y, cols, rows, cw, ch, tone, o = {}) => {
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const t = o.toneAt ? o.toneAt(i, j) : tone;
      c.add(k0.h("rect", { x: x + j * cw + 0.5, y: y + i * ch + 0.5, width: cw - 1, height: ch - 1, rx: 1.5, class: `f-${t} ${o.solid ? "soft" : "softer"} s-${t}`, "stroke-width": 0.6 }));
    }
    c.occupy({ x, y, w: cols * cw, h: rows * ch, kind: "box" });
  };
  let k0 = null;   // set in each factory so helpers can make raw SVG elements

  // ============================================================ TOOLBOX
  D["lalm"] = (fig, k) => {
    k0 = k;
    const st = k.toggle({ label: "student", options: ["Fun-Audio-Chat-8B", "StepAudio2-mini"], value: "Fun-Audio-Chat-8B" });
    k.follow(st, { 1: "Fun-Audio-Chat-8B", 2: "Fun-Audio-Chat-8B", 3: "StepAudio2-mini", 4: "Fun-Audio-Chat-8B" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const fac = st.value === "Fun-Audio-Chat-8B";
      const user = c.box({ x: 10, y: 150, w: 112, h: 56, label: "user speech", tone: "bridge", hl: s === 1 });
      const enc = c.box({ x: 142, y: 150, w: 118, h: 56, label: "audio encoder", tone: "muted" });
      c.connect(user, enc);
      if (fac) {
        const bb = c.box({ x: 282, y: 128, w: 132, h: 100, label: "LLM backbone", sub: "shared", tone: "take", hl: s === 2 });
        c.connect(enc, bb);
        const th = c.box({ x: 440, y: 92, w: 190, h: 50, label: "text: “I'm so sorry…”", tone: "paper", hl: s === 2, size: 13 });
        const sd = c.box({ x: 440, y: 178, w: 190, h: 50, label: "speech token decoder", sub: "559.65M (App. D.3)", tone: "take", hl: s === 2, size: 13 });
        c.connect(bb, th); c.connect(bb, sd);
        const wd = c.box({ x: 440, y: 262, w: 190, h: 46, label: "waveform decoder", tone: "muted", hl: s === 4, size: 13 });
        c.connect(sd, wd);
        const out = c.box({ x: 232, y: 262, w: 170, h: 46, label: "spoken reply", tone: "bridge", hl: s === 1 || s === 4 });
        c.connect(wd, out);
      } else {
        const one = c.box({ x: 282, y: 128, w: 132, h: 100, label: "one model", sub: "text + speech", tone: "take", hl: s === 3 });
        c.connect(enc, one);
        const ch = c.chips({ x: 440, y: 150, size: 13, maxW: 190, items: ["T", "S", "S", "T", "S", "S", "S"].map((t) => ({ t, tone: t === "T" ? "paper" : "take", hl: s === 3 })) });
        c.text(440, 136, "interleaved tokens", { size: 12, tone: "muted" });
        const wd = c.box({ x: 440, y: 262, w: 190, h: 46, label: "waveform decoder", tone: "muted", size: 13 });
        c.arrow(535, ch.bottom + 4, 535, 258, { tone: "muted" });
        const out = c.box({ x: 232, y: 262, w: 170, h: 46, label: "spoken reply", tone: "bridge", hl: s === 1 });
        c.connect(wd, out);
      }
      if (s >= 5) c.box({ x: 10, y: 262, w: 200, h: 46, label: "less expressive than TTS", tone: "bad", hl: true, size: 13 });
      c.text(10, 30, fac ? "Fun-Audio-Chat-8B: separate text and speech heads" : "StepAudio2-mini: text and speech in one stream", { size: 14, weight: 700, maxW: 620, lines: 1 });
    };
  };

  D["tokens"] = (fig, k) => {
    const tt = k.toggle({ label: "tokenizer", options: ["CosyVoice3", "Qwen3-TTS"], value: "CosyVoice3" });
    k.follow(tt, { 1: "CosyVoice3", 2: "CosyVoice3", 3: "Qwen3-TTS", 5: "CosyVoice3" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      c.text(10, 22, "1 second of the same waveform", { size: 13, tone: "muted" });
      wave(c, 20, 32, 600, 50, 7);
      const cv = tt.value === "CosyVoice3";
      if (s >= 2 && cv) {
        cells(c, 20, 120, 25, 1, 24, 34, "paper", { solid: true });             // 0.04 s per token (App. B.2)
        c.text(20, 106, "CosyVoice3: 25 tokens, one every 0.04 s", { size: 13, weight: 700, tone: "paper" });
      }
      if (s >= 3 && !cv) {
        cells(c, 20, 104, 13, 16, 46, 9, "code", { toneAt: (i, j) => (j === 12 ? "muted" : "code") });   // 0.08 s × 16 codebooks (App. A.2)
        c.text(20, 96, "Qwen3-TTS: 12.5 frames × 16 codebooks = 200 tokens", { size: 13, weight: 700, tone: "code" });
      }
      if (s >= 4) {
        const a = c.box({ x: 20, y: 268, w: 190, h: 40, label: "CV3 token 812", tone: "paper", mono: true, size: 13 });
        const b = c.box({ x: 430, y: 268, w: 190, h: 40, label: "Qwen3 token 812", tone: "code", mono: true, size: 13 });
        c.box({ x: 260, y: 268, w: 120, h: 40, label: "≠ same sound", tone: "bad", hl: s === 4, size: 13 });
      }
      if (s >= 5) {
        c.box({ x: 20, y: 318, w: 290, h: 36, label: "Fun-Audio-Chat: CV3's 6,561 tokens", tone: "code", hl: true, size: 12.5 });   // App. D.4
        c.box({ x: 330, y: 318, w: 290, h: 36, label: "StepAudio2-mini: no match", tone: "bad", hl: true, size: 12.5 });
      }
    };
  };

  D["grpo"] = (fig, k) => {
    const sl = k.slider({ label: "reward of try B", min: -2, max: 3, step: 0.1, value: 1.5, fmt: f1 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const R = [0.2, sl.value, -0.5, 0.4];                          // illustrative rewards
      const mu = R.reduce((a, b) => a + b, 0) / 4;
      const sd = Math.sqrt(R.reduce((a, b) => a + (b - mu) ** 2, 0) / 4);   // population std (§3.4)
      const A = R.map((r) => (r - mu) / (sd + 1e-6));
      const base = 160, sc = 36, names = ["A", "B", "C", "D"];
      c.line(20, base, 330, base, { tone: "muted" });
      names.forEach((n, i) => {
        const x = 40 + i * 74;
        if (s >= 2) {
          const v = R[i], hgt = Math.abs(v) * sc;
          c.add(k.h("rect", { x, y: v >= 0 ? base - hgt : base, width: 44, height: Math.max(2, hgt), rx: 3, class: `f-${i === 1 ? "predict" : "paper"} soft` }));
        }
        c.text(x + 22, 268, s >= 2 ? `${n}: R ${f1(R[i])}` : `try ${n}`, { anchor: "middle", size: 13, weight: 700 });
        if (s >= 3) c.text(x + 22, 294, `A = ${sg(A[i])}`, { anchor: "middle", size: 12, mono: true, tone: A[i] >= 0 ? "code" : "bad", weight: 700 });
      });
      if (s >= 3) { c.line(20, base - mu * sc, 330, base - mu * sc, { tone: "predict", dash: true }); }
      c.box({ x: 360, y: 14, w: 266, h: 56, label: "1 prompt → 4 tries", sub: "G = 4 (Table 12)", tone: "paper", hl: s === 1 });
      if (s >= 3) c.box({ x: 360, y: 86, w: 266, h: 56, label: "(R − mean) ÷ std", sub: `mean ${f2(mu)}, std ${f2(sd)}`, tone: "predict", mono: true, hl: s === 3 });
      if (s >= 4) c.box({ x: 360, y: 158, w: 266, h: 56, label: "every token of B gets A(B)", sub: `A(B) = ${sg(A[1])}`, tone: "code", hl: s === 4, size: 13 });
      if (s >= 5) c.box({ x: 360, y: 230, w: 266, h: 56, label: "clip ε = 0.2 · KL β = 0.01", sub: "Table 12", tone: "take", hl: true, size: 13 });
    };
  };

  D["opd"] = (fig, k) => {
    const tt = k.toggle({ label: "teacher", options: ["CosyVoice3", "Qwen3-TTS"], value: "CosyVoice3" });
    k.follow(tt, { 1: "CosyVoice3", 3: "CosyVoice3", 4: "Qwen3-TTS", 5: "CosyVoice3" });
    const c = k.canvas(W, H);
    const PS = [0.30, 0.25, 0.15, 0.12, 0.10, 0.08], PT = [0.45, 0.12, 0.18, 0.08, 0.12, 0.05];   // illustrative
    return (s) => {
      k0 = k; c.clear();
      const cv = tt.value === "CosyVoice3";
      const stu = c.box({ x: 10, y: 10, w: 190, h: 50, label: "student", sub: "speaks first", tone: "take", hl: s === 1 });
      const tea = c.box({ x: 440, y: 10, w: 190, h: 50, label: `teacher: ${tt.value}`, sub: "grades", tone: "code", hl: s === 1, size: 13 });
      c.connect(stu, tea, { label: "student's own tokens" });
      if (cv) {
        if (s >= 2) {
          c.text(20, 96, "position j: probability of each token", { size: 13, weight: 700 });
          PS.forEach((p, i) => {
            const x = 40 + i * 92, b = 240;
            c.add(k.h("rect", { x, y: b - p * 260, width: 30, height: p * 260, rx: 2, class: "f-take soft" }));
            c.add(k.h("rect", { x: x + 34, y: b - PT[i] * 260, width: 30, height: PT[i] * 260, rx: 2, class: "f-code soft" }));
            c.text(x + 32, b + 18, `v${i + 1}`, { anchor: "middle", size: 12, mono: true, inBox: true });
          });
          c.line(30, 240, 600, 240, { tone: "muted" });
          c.text(600, 96, "violet: student · green: teacher", { anchor: "end", size: 12, tone: "muted" });
        }
        if (s >= 3) c.box({ x: 10, y: 280, w: 620, h: 40, label: "loss: KL(teacher ‖ student) over the shared vocabulary (Eq. 26)", tone: "paper", hl: s === 3, size: 13 });
        if (s >= 5) c.box({ x: 10, y: 326, w: 620, h: 32, label: "only pair that fits: Fun-Audio-Chat ↔ CosyVoice3 (6,561 tokens)", tone: "code", hl: true, size: 12.5 });
      } else {
        c.text(20, 96, "student: one row, 0.04 s per token", { size: 13, weight: 700, tone: "take" });
        cells(c, 20, 106, 25, 1, 24, 22, "take");
        c.text(20, 160, "Qwen3-TTS: 16 codebooks per 0.08 s frame", { size: 13, weight: 700, tone: "code" });
        cells(c, 20, 170, 13, 8, 46, 10, "code");
        c.box({ x: 10, y: 270, w: 620, h: 44, label: "position j means different moments: no KL to compute", tone: "bad", hl: true, size: 13 });
      }
    };
  };

  D["forcing"] = (fig, k) => {
    const ins = k.toggle({ label: "instruction", options: ["sad", "cheerful"], value: "sad" });
    k.follow(ins, { 1: "sad", 4: "cheerful", 5: "sad" });
    const c = k.canvas(W, H);
    const LOG = { sad: [2.0, 0.5, 1.2, -0.3, 0.1], cheerful: [0.4, 1.8, 1.0, 0.2, 0.6] };   // illustrative logits
    const TOK = ["#17", "#305", "#811", "#1290", "#2004"];
    return (s) => {
      k0 = k; c.clear();
      c.chips({ x: 10, y: 12, size: 13, items: [
        { t: "I'm so sorry…", tone: "paper" }, { t: ins.value, tone: "predict", hl: s === 4 },
        ...["z1", "z2", "z3"].map((t) => ({ t, tone: "bridge", hl: s === 1 })), { t: "z4", tone: "bridge", hl: s >= 2 }, { t: "z5", tone: "bridge", dim: s >= 2 }] });
      if (s >= 2) {
        const g = LOG[ins.value], lse = Math.log(g.reduce((a, v) => a + Math.exp(v), 0));
        c.text(20, 96, "logits g for z4 (observed: #17)", { size: 13, weight: 700 });
        const base = 246;
        g.forEach((v, i) => {
          const x = 30 + i * 70, hgt = (v + 0.5) * 46;
          c.add(k.h("rect", { x, y: base - hgt, width: 44, height: hgt, rx: 3, class: `f-${i === 0 && s >= 3 ? "predict" : "muted"} soft` }));
          c.text(x + 22, base - hgt - 6, f1(v), { anchor: "middle", size: 12, mono: true, inBox: true });
          c.text(x + 22, base + 18, TOK[i], { anchor: "middle", size: 12, mono: true, inBox: true });
        });
        c.line(20, base, 370, base, { tone: "muted" });
        if (s >= 3) {
          c.box({ x: 400, y: 90, w: 230, h: 44, label: `g[z] = ${f2(g[0])}`, tone: "predict", mono: true, size: 14 });
          c.box({ x: 400, y: 144, w: 230, h: 44, label: `log Σ e^g = ${f2(lse)}`, tone: "muted", mono: true, size: 14 });
          c.box({ x: 400, y: 198, w: 230, h: 50, label: `ℓ = ${f2(g[0] - lse)}`, sub: `p = ${(Math.exp(g[0] - lse) * 100).toFixed(0)}%`, tone: "code", mono: true, hl: s >= 3, size: 15 });
        }
      }
      if (s >= 5) c.box({ x: 10, y: 290, w: 620, h: 50, label: "one forward pass gives ℓ for every observed token", tone: "take", hl: true, size: 14 });
    };
  };

  // ============================================================ MACHINE
  D["whole"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const user = c.box({ x: 10, y: 10, w: 196, h: 54, label: "“My dog died this morning.”", sub: "user speech", tone: "bridge", hl: s === 1, size: 13 });
      const sty = c.box({ x: 10, y: 104, w: 196, h: 54, label: "style c: soft, gentle, sad", sub: "written by an LLM", tone: "predict", hl: s === 1, size: 13 });
      if (s >= 2) {
        const stu = c.box({ x: 236, y: 10, w: 160, h: 54, label: "student LALM", sub: "π_θ", tone: "take", hl: s === 2 });
        const cand = c.box({ x: 426, y: 10, w: 204, h: 54, label: "4 replies A–D", sub: "text + speech tokens", tone: "take", hl: s === 2 });
        c.connect(user, stu); c.connect(stu, cand);
        if (s >= 3) {
          const dec = c.box({ x: 236, y: 104, w: 394, h: 54, label: "decode → waveform → teacher tokens", sub: "Eq. 1", tone: "bridge", hl: s === 3, size: 13 });
          c.connect(cand, dec);
          if (s >= 4) {
            const t = c.box({ x: 10, y: 200, w: 196, h: 58, label: "TTS teacher", sub: "how it sounds", tone: "code", hl: s === 4 });
            const j = c.box({ x: 236, y: 200, w: 180, h: 58, label: "text judge", sub: "what it says", tone: "paper", hl: s === 4 });
            const p = c.box({ x: 446, y: 200, w: 184, h: 58, label: "penalties", sub: "broken audio", tone: "bad", hl: s === 4 });
            c.connect(sty, t); c.connect(dec, j); c.connect(dec, p);
            c.connect(dec, t, { route: "elbow" });
            if (s >= 5) {
              const g = c.box({ x: 10, y: 296, w: 620, h: 48, label: "R = R_TTS + R_sem − P  →  GRPO update of the student", tone: "take", hl: true, size: 14 });
              [t, j, p].forEach((b) => c.connect(b, g));
            }
          }
        }
      }
    };
  };

  D["bridge"] = (fig, k) => {
    const sl = k.slider({ label: "reply length", min: 1, max: 8, step: 0.1, value: 3.2, fmt: (v) => `${v.toFixed(1)} s` });
    k.follow(sl, { 1: 3.2 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const dur = sl.value, fr = Math.ceil(dur / 0.08), cvTok = Math.ceil(dur / 0.04);   // Table 5
      const u = c.box({ x: 10, y: 14, w: 150, h: 46, label: "student tokens u", tone: "take", hl: s === 1, size: 13 });
      cells(c, 180, 22, Math.min(36, Math.round(dur * 6)), 1, 12, 30, "take");
      if (s >= 2) {
        const ds = c.box({ x: 10, y: 92, w: 150, h: 54, label: "D_S", sub: "student decoder", tone: "muted", hl: s === 2, mono: true });
        c.connect(u, ds);
        wave(c, 180, 92, Math.min(450, dur * 56), 54, 3);
        c.text(180, 166, `waveform w, ${dur.toFixed(1)} s`, { size: 12, tone: "bridge" });
        if (s >= 3) {
          const et = c.box({ x: 10, y: 186, w: 150, h: 54, label: "E_T", sub: "teacher tokenizer", tone: "code", hl: s === 3, mono: true });
          c.connect(ds, et);
          const cols = Math.min(fr, 48);
          cells(c, 180, 186, cols, 8, Math.min(18, 440 / cols), 7, "code");
          c.text(180, 262, cols < fr ? `first ${cols} of ${fr} frames shown, 8 of 16 codebooks` : `${fr} frames, 8 of 16 codebooks shown`, { size: 11.5, tone: "muted" });
          c.box({ x: 180, y: 282, w: 450, h: 40, label: `Qwen3-TTS: ${fr} × 16 = ${fr * 16} tokens · CosyVoice3: ${cvTok}`, tone: "code", mono: true, hl: s === 3, size: 13 });
        }
      }
      if (s >= 4) c.box({ x: 10, y: 262, w: 150, h: 60, label: "no token alignment", tone: "predict", hl: s === 4, size: 13 });
      if (s >= 5) c.box({ x: 10, y: 330, w: 620, h: 28, label: "same bridge for 2 students × 2 teachers", tone: "take", hl: true, size: 12.5 });
    };
  };

  D["score"] = (fig, k) => {
    const c = k.canvas(W, H);
    const r = rng(11);
    let M = Array.from({ length: 5 }, () => Array.from({ length: 6 }, () => -1.2 - r() * 5.5));
    const m0 = M.flat().reduce((a, b) => a + b, 0) / 30;
    M = M.map((row) => row.map((v) => +(v - m0 - 3.9).toFixed(1)));      // corner mean set to our example's −3.9
    const mean = M.flat().reduce((a, b) => a + b, 0) / 30;
    const fm = M[0].map((_, j) => M.reduce((a, row) => a + row[j], 0) / 5);
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 10, y: 8, w: 620, h: 40, label: "teacher reads: reply text + “speak softly, gentle and sad”", tone: "predict", hl: s === 1, size: 13 });
      if (s >= 2) {
        c.matrix({ x: 120, y: 90, cell: 64, cellH: 30, size: 12, data: M, fmt: (v) => f1(v),
          rowLabels: ["cb 1", "cb 2", "cb 3", "cb 4", "cb 5"], rowLabelW: 100, colLabels: ["f1", "f2", "f3", "f4", "f5", "f6"],
          tone: () => (s === 2 ? "paper" : null) });
        c.text(120, 252, "candidate B, a 6-frame × 5-codebook corner of 40 × 16", { size: 11.5, tone: "muted" });
      }
      if (s >= 3) c.matrix({ x: 120, y: 266, cell: 64, cellH: 30, size: 12, data: [fm], fmt: (v) => f2(v), rowLabels: ["frame mean"], rowLabelW: 100, tone: () => (s === 3 ? "predict" : null) });
      if (s >= 4) c.box({ x: 520, y: 90, w: 110, h: 76, label: `R = ${f2(mean)}`, sub: "λ_T = 1", tone: "code", hl: s === 4, mono: true, size: 14 });
      if (s >= 5) {
        const Y = (v) => 190 + (-v / 8) * 130;
        c.line(560, Y(0), 560, Y(-8), { tone: "muted", width: 2 });
        c.text(572, Y(0) + 4, "0", { size: 12, mono: true });
        c.text(572, Y(-8) + 4, "−8", { size: 12, mono: true });
        c.dot(560, Y(mean), { r: 7, tone: "code" });
        c.text(572, Y(mean) + 4, "B", { size: 13, weight: 700, tone: "code" });
      }
    };
  };

  D["silence"] = (fig, k) => {
    const sl = k.slider({ label: "silence added to C", min: 0, max: 3, step: 0.5, value: 0, fmt: (v) => `${v.toFixed(1)} s` });
    k.follow(sl, { 1: 0, 2: 2 });
    const c = k.canvas(W, H);
    const SP = -3.9, SI = -2.8, NS = 40;                    // illustrative ℓ per token; 40 speech frames = 3.2 s
    const raw = (t) => (NS * SP + (t / 0.08) * SI) / (NS + t / 0.08);
    const pen = (t) => 0.6 * Math.max(0, t - 0.5);          // Eq. 16, λ_E = 0.6, τ_R = 0.5 s
    const xs = Array.from({ length: 31 }, (_, i) => i * 0.1);
    return (s) => {
      k0 = k; c.clear();
      const t = sl.value, ns = Math.round(t / 0.08);
      const cw = 600 / (NS + 38);
      cells(c, 20, 10, NS, 1, cw, 24, "bridge", { solid: true });
      if (ns) cells(c, 20 + NS * cw, 10, ns, 1, cw, 24, "muted");
      c.text(20, 52, `speech ℓ ≈ ${f1(SP)} · silence ℓ ≈ ${f1(SI)} per token`, { size: 12, tone: "muted" });
      if (s >= 2) {
        const series = [{ x: xs, y: xs.map(raw), tone: "bad", label: "raw mean" }];
        if (s >= 4) series.push({ x: xs, y: xs.map(() => SP), tone: "code", label: "masked", labelAt: 22 });
        if (s >= 5) series.push({ x: xs, y: xs.map((v) => SP - pen(v)), tone: "take", label: "masked − penalty", labelAt: 30 });
        const p = c.plot({ x: 0, y: 64, w: 640, h: 296, series, xmin: 0, xmax: 3, ymin: -5.6, ymax: -3.2, xlabel: "seconds of silence added", ylabel: "reward", yFmt: f1 });
        c.dot(p.X(t), p.Y(raw(t)), { r: 6, tone: "bad" });
        if (s >= 4) c.dot(p.X(t), p.Y(SP), { r: 6, tone: "code" });
        if (s >= 3) c.label(p.X(0.4), p.Y(-3.35), "Fig. 2: rises for both teachers", { size: 12, tone: "muted" });
      }
    };
  };

  D["quiet"] = (fig, k) => {
    const c = k.canvas(W, H);
    // candidate C: 3.2 s speech with a 0.3 s internal pause, then a 2 s silent tail (illustrative)
    const r = rng(5), T = 5.2, hop = 0.01, n = Math.round(T / hop);
    const db = Array.from({ length: n }, (_, i) => {
      const t = i * hop;
      if (t >= 3.2 || (t >= 1.6 && t < 1.9)) return -78 + r() * 6;
      if (Math.abs(t - 0.8) < 0.03 || Math.abs(t - 2.5) < 0.04) return -60 + r() * 5;   // short dips < 0.12 s
      return -28 + 14 * Math.abs(Math.sin(t * 7)) + r() * 6;
    });
    const sorted = [...db].sort((a, b) => a - b), p90 = sorted[Math.floor(0.9 * n)];
    const thr = p90 - 50;                                           // Eq. 11, Table 6: p = 0.9, −50 dB
    let runs = [], st = null;
    db.forEach((v, i) => { if (v < thr && st == null) st = i; if ((v >= thr || i === n - 1) && st != null) { runs.push([st * hop, (v >= thr ? i : i + 1) * hop]); st = null; } });
    runs = runs.filter(([a, b]) => b - a >= 0.12)                   // τ_quiet = 0.12 s
      .map(([a, b]) => [a < 0.01 ? 0 : a + 0.02, b > T - 0.01 ? T : b - 0.02]);   // δ_edge = 0.02 s, edges extended
    const nf = Math.round(T / 0.08);
    const mask = Array.from({ length: nf }, (_, l) => {
      const a = l * 0.08, b = Math.min(T, a + 0.08);
      const cov = runs.reduce((acc, [x, y]) => acc + Math.max(0, Math.min(b, y) - Math.max(a, x)), 0) / (b - a);
      return cov >= 0.8 ? 0 : 1;                                   // τ_sil = 0.8
    });
    const kept = mask.reduce((a, b) => a + b, 0);
    const xs = db.map((_, i) => i * hop);
    return (s) => {
      k0 = k; c.clear();
      const series = [{ x: xs, y: db, tone: "bridge", width: 1.2 }];
      const p = c.plot({ x: 0, y: 0, w: 640, h: 270, series, xmin: 0, xmax: T, ymin: -90, ymax: 0, xlabel: "time (s)", ylabel: "RMS (dB)" });
      if (s >= 2) {
        c.line(p.X(0), p.Y(thr), p.X(T), p.Y(thr), { tone: "predict", dash: true, width: 1.6 });
        c.label(p.X(3.6), p.Y(thr) - 14, `threshold: 90th pct − 50 dB = ${f1(thr).replace(".0", "").split(".")[0]} dB`, { size: 12, tone: "predict", weight: 600 });
      }
      if (s >= 3) runs.forEach(([a, b]) => c.add(k.h("rect", { x: p.X(a), y: p.Y(-8), width: p.X(b) - p.X(a), height: p.Y(-88) - p.Y(-8), class: "f-muted softer" })));
      if (s >= 4) {
        const fw = (p.X(T) - p.X(0)) / nf;
        cells(c, p.X(0), 292, nf, 1, fw, 22, "bridge", { toneAt: (_, j) => (mask[j] ? "bridge" : "muted"), solid: true });
        c.text(p.X(0), 336, `0.08 s frames: ${kept} kept, ${nf - kept} masked`, { size: 13, weight: 700 });
      }
      if (s >= 5) c.text(p.X(T), 336, "teacher still reads all " + nf, { anchor: "end", size: 13, tone: "take", weight: 700 });
    };
  };

  D["judge"] = (fig, k) => {
    const sc = k.toggle({ label: "judge score", options: ["1", "2", "3", "4", "5"], value: "5" });
    k.follow(sc, { 1: "5", 3: "1", 4: "3", 5: "5" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const req = c.box({ x: 10, y: 10, w: 290, h: 50, label: "request: “My dog died this morning.”", tone: "bridge", size: 12.5 });
      const rep = s === 1
        ? c.box({ x: 10, y: 76, w: 290, h: 54, label: "reply: “Wow, congratulations!”", sub: "teacher: sounds lovely", tone: "bad", hl: true, size: 12.5 })
        : c.box({ x: 10, y: 76, w: 290, h: 54, label: "reply: “I'm so sorry…”", sub: "text t only, no audio", tone: "paper", size: 12.5 });
      if (s >= 2) {
        const j = c.box({ x: 10, y: 160, w: 290, h: 56, label: "Qwen3.8-27B judge", sub: "frozen · score 1–5", tone: "paper", hl: s === 2 });
        c.connect(rep, j);
      }
      if (s >= 3) {
        const sel = +sc.value - 1;
        c.matrix({ x: 400, y: 40, cell: 110, cellH: 40, size: 14, data: [1, 2, 3, 4, 5].map((v) => [v, 0.5 * (v - 3) / 2]),   // Table 7, λ_S = 0.5
          fmt: (v, i, j) => (j === 0 ? String(v) : sg(v)), colLabels: ["score s", "R_sem"], tone: (i) => (i === sel ? "predict" : null) });
      }
      if (s >= 4) c.box({ x: 10, y: 236, w: 290, h: 44, label: "no score parsed → treated as 3", tone: "muted", hl: s === 4, size: 13 });
      if (s >= 5) c.chips({ x: 10, y: 304, size: 13, items: ["A +0.50", "B +0.50", "C +0.50", "D +0.50"].map((t) => ({ t, tone: "code", hl: true })) });
    };
  };

  D["penalties"] = (fig, k) => {
    const sl = k.slider({ label: "WER", min: 0, max: 60, step: 1, value: 33, fmt: (v) => `${v}%` });
    k.follow(sl, { 1: 33 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const e = sl.value / 100, P = 2 * Math.min(1, Math.max(0, e - 0.03));   // Eq. 14, Table 8
      board(c, [
        ["WER above 3%", `P = 2 × (${e.toFixed(2)} − 0.03) = ${P.toFixed(2)}`, P > 0 ? "bad" : "code"],
        ["DNSMOS below 2.0", "0.1 per point short, cap 0.2", "predict"],
        ["Edge silence over 0.5 s", "0.6 per extra second", "predict"],
        ["No end token · clipping", "0.5 · up to 0.5", "predict"],
        ["Broken or silent audio", "R = −40, nothing else counts", "bad"],
      ], s, { rowH: 68, split: 280, mono: true });
    };
  };

  D["total"] = (fig, k) => {
    const sl = k.slider({ label: "D's WER", min: 0, max: 60, step: 1, value: 33, fmt: (v) => `${v}%` });
    k.follow(sl, { 1: 33 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const pD = 2 * Math.min(1, Math.max(0, sl.value / 100 - 0.03));   // Eq. 14
      // running example (illustrative): R_TTS, R_sem, P
      const rows = [[-4.6, 0.5, 0], [-3.9, 0.5, 0], [-3.9, 0.5, 0.9], [-4.3, 0.5, pD]];   // C: 0.6 × (2 − 0.5) = 0.9 (Eq. 16)
      const R = rows.map(([a, b, p]) => a + b - p);
      const mu = R.reduce((a, b) => a + b, 0) / 4, sd = Math.sqrt(R.reduce((a, b) => a + (b - mu) ** 2, 0) / 4);
      const A = R.map((r) => (r - mu) / (sd + 1e-6));
      const shown = (i) => (i === 0 ? s >= 2 : i === 1 ? s >= 3 : s >= 4);
      const data = rows.map((r, i) => (shown(i) ? [r[0], r[1], r[2], R[i], s >= 5 ? A[i] : null] : [null, null, null, null, null]));
      c.box({ x: 10, y: 8, w: 620, h: 40, label: "R = R_TTS + R_sem − P   (Eq. 5)", tone: "take", mono: true, hl: s === 1, size: 14 });
      const lab = ["A cheerful", "B gentle", "C + 2 s tail", "D mumbled"];
      const now = s === 2 ? 0 : s === 3 ? 1 : -1;
      c.matrix({ x: 150, y: 90, cell: 94, cellH: 42, size: 14, data, fmt: (v, i, j) => (j === 2 ? (v ? "−" + v.toFixed(2) : "0") : j === 4 ? sg(v) : f2(v)),
        rowLabels: lab, rowLabelW: 136, colLabels: ["R_TTS", "R_sem", "P", "R", "advantage"],
        tone: (i, j) => (i === now ? "predict" : s === 4 && i >= 2 && j === 2 ? "bad" : s >= 5 && j === 4 ? (A[i] >= 0 ? "code" : "bad") : null) });
      if (s >= 5) {
        const best = A.indexOf(Math.max(...A));
        c.box({ x: 150, y: 278, w: 470, h: 46, label: `${lab[best].split(" ")[0]} is pushed up most: ${sg(A[best])}`, sub: `group mean ${f2(mu)}, std ${f2(sd)}`, tone: "code", hl: true, size: 14 });
      }
    };
  };

  D["trained"] = (fig, k) => {
    const md = k.toggle({ label: "setup", options: ["full WaveRL", "no judge", "StepAudio2-mini"], value: "full WaveRL" });
    k.follow(md, { 1: "full WaveRL", 2: "no judge", 3: "StepAudio2-mini", 4: "full WaveRL" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const m = md.value, tr = (on) => (on ? "code" : "muted");
      const sub = (on) => (on ? "trains" : "frozen");
      const enc = c.box({ x: 10, y: 110, w: 130, h: 60, label: "audio encoder", sub: "frozen", tone: "muted", dashed: true, hl: s === 4 });
      if (m !== "StepAudio2-mini") {
        const bbOn = m === "full WaveRL";
        const bb = c.box({ x: 170, y: 90, w: 150, h: 100, label: "LLM backbone", sub: sub(bbOn), tone: tr(bbOn), hl: s <= 2 });
        const th = c.box({ x: 350, y: 60, w: 130, h: 50, label: "text head", sub: sub(bbOn), tone: tr(bbOn), size: 13 });
        const sd = c.box({ x: 350, y: 170, w: 130, h: 50, label: "speech decoder", sub: "trains", tone: "code", hl: s === 2, size: 13 });
        const wd = c.box({ x: 510, y: 170, w: 120, h: 50, label: "waveform dec.", sub: "frozen", tone: "muted", dashed: true, hl: s === 4, size: 13 });
        c.connect(enc, bb); c.connect(bb, th); c.connect(bb, sd); c.connect(sd, wd);
        c.box({ x: 170, y: 240, w: 310, h: 44, label: bbOn ? "≈ 8.75B trainable" : "≈ 559.65M trainable", sub: "App. D.3", tone: "code", hl: s <= 2, mono: true, size: 14 });
      } else {
        const one = c.box({ x: 170, y: 90, w: 310, h: 100, label: "one shared model", sub: "text, speech and control tokens", tone: "code", hl: s === 3 });
        const wd = c.box({ x: 510, y: 115, w: 120, h: 50, label: "waveform dec.", sub: "frozen", tone: "muted", dashed: true, size: 13 });
        c.connect(enc, one); c.connect(one, wd);
        c.box({ x: 170, y: 240, w: 310, h: 44, label: "≈ 7.66B trainable", sub: "App. D.3", tone: "code", hl: s === 3, mono: true, size: 14 });
      }
      if (s >= 5) c.box({ x: 10, y: 302, w: 620, h: 46, label: "KL to the original student, β = 0.01, in student tokens", tone: "take", hl: true, size: 13 });
    };
  };

  D["data"] = (fig, k) => {
    const c = k.canvas(W, H);
    // Table 9
    const ROWS = [["Acoustic instructions", 3859, 1], ["UltraVoice", 4048, 1], ["Conversation", 1102, 0], ["Course", 1873, 0],
      ["GSM8K", 385, 0], ["SciQ", 220, 0], ["ARC-Easy", 247, 0], ["ARC-Challenge", 266, 0]];
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 10, y: 6, w: 620, h: 40, label: "12,000 requests · 28.36 h · 8.51 s each on average", tone: "paper", hl: s === 1, size: 14 });   // Table 11
      if (s >= 2) c.bars({ x: 10, y: 56, w: 620, rowH: 25, labelW: 180, max: 4200, tones: ["paper"], fmt: (v) => v.toLocaleString("en-US"),
        rows: ROWS.map(([l, v, ex]) => ({ label: l, values: [v], hl: (s === 2 && ex) || (s === 3 && !ex), dim: (s === 2 && !ex) || (s === 3 && ex) })) });
      if (s >= 4) c.box({ x: 10, y: 268, w: 300, h: 50, label: "voiced by IndexTTS-2.5", sub: "7,907 carry a style c", tone: "bridge", hl: s === 4, size: 13 });
      if (s >= 5) c.box({ x: 330, y: 268, w: 300, h: 50, label: "24 × 4 = 96 per update", sub: "500 × 24 = 12,000 (💻)", tone: "take", hl: true, mono: true, size: 13 });
    };
  };

  // ============================================================ TRUST
  D["emotion"] = (fig, k) => {
    const tt = k.toggle({ label: "teacher", options: ["Qwen3-TTS", "CosyVoice3"], value: "Qwen3-TTS" });
    k.follow(tt, { 1: "Qwen3-TTS", 5: "CosyVoice3" });
    const c = k.canvas(W, H);
    const EM = ["happy", "sad", "angry", "fearful", "disgusted", "surprised"];
    const SC = [-4.6, -3.8, -4.9, -4.1, -4.7, -4.4];                // illustrative scores for one sad clip
    const IMR = { "Qwen3-TTS": [83.53, 86.93], CosyVoice3: [82.20, 86.33] };   // Fig. 5
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 10, y: 6, w: 200, h: 40, label: "one RAVDESS clip: sad", tone: "bridge", hl: s === 1, size: 13 });
      c.chips({ x: 230, y: 8, size: 12, maxW: 400, items: EM.map((e, i) => ({ t: s >= 2 ? `${e} ${f1(SC[i])}` : e, tone: i === 1 ? "predict" : "muted", hl: s >= 2 && i === 1 })) });
      if (s >= 3) c.box({ x: 10, y: 120, w: 620, h: 40, label: "“sad” beats each of the 5 others? 5 comparisons per clip · chance = 50%", tone: "muted", hl: s === 3, size: 13 });
      if (s >= 4) {
        const v = IMR[tt.value];
        lolli(c, { x: 10, y: 172, w: 620, labelW: 210, rowH: 30, lo: 40, hi: 100, ticks: [50, 75, 100], mark: 50, fmt: (x) => x.toFixed(1) + "%",
          rows: [{ label: `${tt.value} · normal`, v: v[0], tone: "code", hl: s === 4 }, { label: `${tt.value} · strong`, v: v[1], tone: "code", hl: s === 4 }] });
      }
      if (s >= 5) {
        c.text(10, 272, "CosyVoice3 pairs, normal → strong (App. G.3)", { size: 12.5, weight: 700 });
        c.box({ x: 10, y
: 284, w: 300, h: 44, label: "anger vs disgust: 63% → 82%", tone: "code", hl: true, size: 13 });
        c.box({ x: 330, y: 284, w: 300, h: 44, label: "sadness vs fear: 71% → 61%", tone: "bad", hl: true, size: 13 });
      }
    };
  };

  D["agree"] = (fig, k) => {
    const c = k.canvas(W, H);
    // Table 4: agreement with human preference on 286 pairs
    const ROWS = [["Qwen3-TTS raw", 70.98, 2, "code"], ["+ silence mask", 79.37, 3, "code"], ["+ mask + penalties", 77.62, 4, "code"],
      ["CosyVoice3 raw", 76.57, 2, "paper"], ["+ silence mask", 82.52, 3, "paper"], ["+ mask + penalties", 83.22, 4, "paper"], ["Gemini-3.1-Pro", 83.22, 5, "predict"]];
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 10, y: 4, w: 620, h: 38, label: "286 answer pairs · which one did people prefer?", tone: "bridge", hl: s === 1, size: 13 });
      lolli(c, { x: 10, y: 56, w: 620, labelW: 190, rowH: 36, lo: 50, hi: 90, ticks: [50, 60, 70, 80, 90], fmt: (x) => x.toFixed(2) + "%",
        rows: ROWS.map(([l, v, st, tone]) => ({ label: l, v, tone, hl: s === st, dim: s === 1 || (s >= 2 && s !== st) })) });
    };
  };

  // ============================================================ RESULTS
  D["vstyle"] = (fig, k) => {
    const st = k.toggle({ label: "student", options: ["Fun-Audio-Chat-8B", "StepAudio2-mini"], value: "Fun-Audio-Chat-8B" });
    k.follow(st, { 1: "Fun-Audio-Chat-8B", 5: "StepAudio2-mini" });
    const c = k.canvas(W, H);
    // Table 1, VStyle Overall
    const V = {
      "Fun-Audio-Chat-8B": [["Base", 3.82], ["Base + Qwen3-TTS", 4.10], ["SFT (Self-Text)", 3.88], ["SFT (LLM-Text)", 4.06], ["GRPO (judge model)", 4.04], ["OPD (CV3)", 3.83], ["WaveRL w/o judge", 3.98], ["WaveRL", 4.14]],
      "StepAudio2-mini": [["Base", 3.20], ["Base + Qwen3-TTS", 3.65], ["SFT (Self-Text)", 3.32], ["SFT (LLM-Text)", 3.44], ["GRPO (judge model)", 3.37], ["WaveRL w/o judge", 2.65], ["WaveRL", 3.49]],
    };
    const HL = { 2: ["Base", "WaveRL"], 3: ["GRPO (judge model)", "WaveRL"], 4: ["SFT (LLM-Text)", "WaveRL"], 5: ["Base + Qwen3-TTS", "WaveRL"] };
    return (s) => {
      k0 = k; c.clear();
      const rows = V[st.value].map(([l, v]) => ({ label: l, v, tone: l === "WaveRL" ? "code" : l.startsWith("Base +") ? "muted" : "paper",
        hl: (HL[s] || []).includes(l), dim: s > 1 && !(HL[s] || []).includes(l) }));
      lolli(c, { x: 10, y: 10, w: 620, labelW: 190, rowH: 33, lo: 2.5, hi: 4.5, ticks: [2.5, 3, 3.5, 4, 4.5], rows });
      const note = { 2: "vs Base: +0.32 [0.22, 0.42]", 3: "vs GRPO: +0.10 [0.02, 0.19]", 4: "vs SFT: +0.08 [−0.003, 0.17]" }[s];   // Table 15
      if (note && st.value === "Fun-Audio-Chat-8B") c.box({ x: 330, y: 318, w: 300, h: 36, label: note, tone: s === 4 ? "predict" : "code", hl: true, mono: true, size: 12.5 });
    };
  };

  D["vsopd"] = (fig, k) => {
    const mt = k.toggle({ label: "metric", options: ["VStyle", "EmoAlign", "WER"], value: "VStyle" });
    k.follow(mt, { 1: "VStyle", 2: "VStyle", 3: "EmoAlign", 4: "WER", 5: "VStyle" });
    const c = k.canvas(W, H);
    // Table 3, Fun-Audio-Chat-8B, CosyVoice3 teacher
    const M = { VStyle: [3.82, 3.87, 3.83, 3.92], EmoAlign: [35.80, 40.72, 34.92, 40.81], WER: [2.00, 2.06, 2.33, 1.89] };
    const AX = { VStyle: [3.6, 4.0, [3.6, 3.7, 3.8, 3.9, 4.0]], EmoAlign: [30, 45, [30, 35, 40, 45]], WER: [1.5, 2.5, [1.5, 2, 2.5]] };
    const L = ["Base", "Base + CV3 cascade", "OPD (CV3)", "WaveRL (CV3, no judge)"];
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 10, y: 6, w: 620, h: 40, label: "teacher CosyVoice3 → Fun-Audio-Chat · speech decoder only", tone: "muted", hl: s === 1, size: 13 });
      const m = mt.value, [lo, hi, ticks] = AX[m];
      const hl = s === 5 ? [1, 3] : s >= 2 ? [2, 3] : [];
      lolli(c, { x: 10, y: 70, w: 620, labelW: 210, rowH: 50, lo, hi, ticks, fmt: m === "WER" ? (v) => v.toFixed(2) + "%" : f2,
        rows: L.map((l, i) => ({ label: l, v: M[m][i], tone: i === 3 ? "code" : i === 2 ? "bad" : "muted", hl: hl.includes(i), dim: s > 1 && !hl.includes(i) })) });
      c.text(630, 336, m === "WER" ? "lower is better" : "higher is better", { anchor: "end", size: 12.5, tone: "muted", weight: 700 });
    };
  };

  D["voicebench"] = (fig, k) => {
    const st = k.toggle({ label: "student", options: ["Fun-Audio-Chat-8B", "StepAudio2-mini"], value: "Fun-Audio-Chat-8B" });
    k.follow(st, { 1: "Fun-Audio-Chat-8B", 5: "StepAudio2-mini" });
    const c = k.canvas(W, H);
    // Table 2, VoiceBench Overall
    const V = {
      "Fun-Audio-Chat-8B": [["Base", 82.38], ["SFT (Self-Text)", 78.94], ["SFT (LLM-Text)", 77.87], ["GRPO (judge model)", 82.18], ["OPD (CV3)", 82.30], ["WaveRL w/o judge", 82.29], ["WaveRL", 82.60]],
      "StepAudio2-mini": [["Base", 62.73], ["SFT (Self-Text)", 63.94], ["SFT (LLM-Text)", 64.39], ["GRPO (judge model)", 66.20], ["WaveRL w/o judge", 57.76], ["WaveRL", 64.62]],
    };
    const HL = { 2: ["SFT (Self-Text)", "SFT (LLM-Text)"], 3: ["SFT (LLM-Text)"], 4: ["Base", "WaveRL"], 5: ["GRPO (judge model)", "WaveRL"] };
    return (s) => {
      k0 = k; c.clear();
      const rows = V[st.value].map(([l, v]) => ({ label: l, v, tone: l === "WaveRL" ? "code" : l.startsWith("SFT") ? "bad" : "paper",
        hl: (HL[s] || []).includes(l), dim: s > 1 && !(HL[s] || []).includes(l) }));
      lolli(c, { x: 10, y: 10, w: 620, labelW: 190, rowH: 36, lo: 55, hi: 85, ticks: [55, 65, 75, 85], rows });
      if (s === 3) c.box({ x: 330, y: 312, w: 300, h: 40, label: "BBH: 75.70 → 59.10", tone: "bad", hl: true, mono: true, size: 13 });   // Table 2
    };
  };

  D["nojudge"] = (fig, k) => {
    const st = k.toggle({ label: "student", options: ["Fun-Audio-Chat-8B", "StepAudio2-mini"], value: "Fun-Audio-Chat-8B" });
    k.follow(st, { 1: "Fun-Audio-Chat-8B", 2: "StepAudio2-mini" });
    const c = k.canvas(W, H);
    // Tables 1 and 2: [Base, w/o judge, WaveRL]
    const V = {
      "Fun-Audio-Chat-8B": { Overall: [3.82, 3.98, 4.14], Empathy: [4.86, 4.91, 4.89], "Role play": [3.42, 3.70, 3.59], VoiceBench: [82.38, 82.29, 82.60] },
      "StepAudio2-mini": { Overall: [3.20, 2.65, 3.49], Empathy: [4.20, 2.40, 4.45], "Role play": [2.19, 1.85, 2.79], VoiceBench: [62.73, 57.76, 64.62] },
    };
    return (s) => {
      k0 = k; c.clear();
      const v = V[st.value];
      c.text(10, 18, "grey: Base · red: without judge · green: WaveRL", { size: 12.5, tone: "muted" });
      const hlRow = { 2: "VStyle Overall", 3: "Empathy" }[s];
      c.bars({ x: 10, y: 30, w: 620, rowH: 54, labelW: 150, max: 5, tones: ["muted", "bad", "code"], fmt: f2,
        rows: [["VStyle Overall", v.Overall], ["Empathy", v.Empathy], ["Role play", v["Role play"]]].map(([l, vals]) => ({ label: l, values: vals, hl: l === hlRow, dim: !!hlRow && l !== hlRow })) });
      c.bars({ x: 10, y: 196, w: 620, rowH: 54, labelW: 150, max: 100, tones: ["muted", "bad", "code"], fmt: f2,
        rows: [{ label: "VoiceBench", values: v.VoiceBench, hl: s === 4, dim: !!hlRow }] });
      if (s >= 5) c.box({ x: 10, y: 280, w: 620, h: 50, label: "StepAudio2-mini: one shared model writes text and speech", tone: "bad", hl: true, size: 13 });
    };
  };

  D["human"] = (fig, k) => {
    const c = k.canvas(W, H);
    // §4.6, Fig. 3(a): WaveRL acoustic win rates on 50 VStyle prompts
    const R = [["FAC vs Base", 74, 2], ["FAC vs OPD (CV3)", 66, 3], ["FAC vs SFT (Self)", 64, 3], ["FAC vs GRPO", 60, 3],
      ["Step vs Base", 70, 2], ["Step vs SFT (Self)", 62, 3], ["Step vs GRPO", 58, 3]];
    return (s) => {
      k0 = k; c.clear();
      lolli(c, { x: 10, y: 10, w: 620, labelW: 180, rowH: 34, lo: 0, hi: 100, ticks: [0, 25, 50, 75, 100], mark: 50, fmt: (v) => v + "%",
        rows: R.map(([l, v, st], i) => ({ label: l, v, tone: "code", hl: s === st && (st === 2 || l.includes("GRPO")), dim: s >= 2 && s <= 3 && !(s === st && (st === 2 || l.includes("GRPO"))) })) });
      c.text(10, 290, "dashed line: 50%, a coin flip", { size: 12, tone: "predict" });
      if (s >= 4) c.box({ x: 10, y: 304, w: 300, h: 44, label: "content: mostly ties", tone: "muted", hl: s === 4, size: 13 });
      if (s >= 5) c.box({ x: 330, y: 304, w: 300, h: 44, label: "n = 50 prompts, no interval", tone: "predict", hl: true, size: 13 });
    };
  };

  // ============================================================ YOUR MOVE
  D["codemap"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["Reward, end to end", "rewards/rewards.py", "code"],
        ["Teacher-forced scoring", "rewards/teacher.py", "code"],
        ["Silence mask", "rewards/teacher_mask.py", "code"],
        ["GRPO loss + KL", "training/objective.py", "code"],
        ["Checkpoints", "not released yet", "bad"],
      ], s, { rowH: 68, split: 300, mono: true });
    };
  };

  D["reviewer"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["Who scores the results?", "Gemini-2.5-Pro (App. E.1)", "predict"],
        ["Does the voice drift?", "not measured", "bad"],
        ["Better than strong SFT?", "CI includes 0 (Table 15)", "predict"],
        ["How much compute?", "not reported", "bad"],
        ["Steelman", "2 students · 2 teachers · humans", "code"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["Instruct TTS in your language?", "required · paper: English", "predict"],
        ["Silence mask?", "82.52% vs 76.57% agreement", "code"],
        ["Content check?", "without: 3.49 → 2.65", "bad"],
        ["Scoring cost per update?", "96 × (ASR + teacher + 27B)", "predict"],
        ["Worth trying?", "yes: beats judge-GRPO and OPD", "code"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["try"] = (fig, k) => {
    const c = k.canvas(W, H);
    const IDEAS = [[0.62, 0.78, "your TTS as teacher"], [0.25, 0.45, "drop the 27B judge"], [0.2, 0.82, "measure voice drift"], [0.78, 0.55, "teacher ensemble"]];   // placement is our guess
    return (s) => {
      k0 = k; c.clear();
      const x0 = 70, x1 = 620, y0 = 310, y1 = 20;
      c.line(x0, y0, x1, y0, { tone: "muted" }); c.line(x0, y0, x0, y1, { tone: "muted" });
      c.text((x0 + x1) / 2, y0 + 30, "effort →", { anchor: "middle", size: 13, tone: "muted" });
      c.text(20, (y0 + y1) / 2, "learn ↑", { size: 13, tone: "muted" });
      IDEAS.forEach(([ex, ey, l], i) => {
        if (s < i + 1) return;
        const x = x0 + ex * (x1 - x0), y = y0 - ey * (y0 - y1);
        c.dot(x, y, { r: s === i + 1 ? 9 : 6, tone: s === i + 1 ? "predict" : "take" });
        c.label(x + 12, y + 5, l, { size: 13, weight: s === i + 1 ? 700 : 400 });
      });
    };
  };
})();
