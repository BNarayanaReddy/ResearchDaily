/* Drawings for the looped-LM (MiMiMo) lesson. One entry per data-draw name;
   each is redrawn on every step and control change. Numbers from the paper
   carry a // Table/Fig/§/App comment; everything else is illustrative layout
   or our arithmetic, as each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640, H = 360;

  // ---------------------------------------------------------------- data
  const CK = [27, 40, 54, 67, 87];                                  // checkpoints, B tokens (§2)
  // Table E.1 (SFT run, 700B)
  const T1 = {
    train: { V: [0.494, 0.444, 0.407, 0.368, 0.333], U: [0.482, 0.436, 0.402, 0.365, 0.330], E: [0.485, 0.442, 0.412, 0.379, 0.347], M: [0.492, 0.447, 0.416, 0.382, 0.350], L: [0.493, 0.447, 0.414, 0.377, NaN] },
    val:   { V: [0.562, 0.574, 0.586, 0.614, 0.643], U: [0.528, 0.530, 0.539, 0.552, 0.573], E: [0.529, 0.529, 0.535, 0.551, 0.571], M: [0.537, 0.537, 0.542, 0.560, 0.582], L: [0.552, 0.559, 0.569, 0.587, NaN] },
    held:  { V: 1.756, U: 1.702, E: 1.699, M: 1.710 },
    swe:   { V: [4.7, 12.7, 17.1, 18.9, 23.0], U: [19.2, 33.9, 42.8, 41.3, 45.1], E: [21.8, 30.4, 35.1, 41.0, 44.0], M: [19.5, 33.0, 33.6, 38.9, 37.2], L: [7.7, 22.1, 23.0, 22.7, NaN] },
    auto:  { V: 35.8, U: 44.8, E: 44.3, M: 40.5 },
    intl:  { V: 40.5, U: 47.2, E: 49.7, M: 48.2 },
  };
  const RD_ = [1.1, 2.3, 3.4, 4.6, 5.7, 6.9];                       // readings of repeated data (Tables E.2, E.3)
  // Table E.2: continued pretraining, validation loss on sources of the repeated data
  const CPT = { V: [1.187, 1.198, 1.231, 1.278, 1.328, 1.417], U: [1.154, 1.152, 1.184, 1.261, 1.349, 1.437], E: [1.159, 1.154, 1.184, 1.214, 1.277, 1.357], M: [1.164, 1.156, 1.195, 1.220, 1.281, 1.363], L: [1.169, 1.171, 1.207, 1.252, 1.317, 1.382] };
  // Table E.3: from scratch, same metric; "U" here is the 18-layer untied model
  const SCR = { V: [1.478, 1.313, 1.277, 1.303, 1.349, 1.456], U: [1.460, 1.282, 1.254, 1.291, 1.411, 1.561], E: [1.472, 1.292, 1.247, 1.264, 1.314, 1.419], M: [1.456, 1.276, 1.238, 1.255, 1.305, 1.402], L: [1.478, 1.299, 1.263, 1.278, 1.327, 1.435] };
  const diff = (a, b) => a.map((v, i) => +(v - b[i]).toFixed(3));
  const f3 = (v) => v.toFixed(3), sgn = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(3);

  // ---------------------------------------------------------------- helpers
  const board = (c, rows, s, top = 10, rowH = 66) => rows.forEach(([q, a, tone], i) => {
    if (s < i + 1) return;
    const y = top + i * rowH, now = s === i + 1;
    c.box({ x: 10, y, w: 620, h: rowH - 10, tone: "muted", hl: now });
    c.text(26, y + (rowH - 10) / 2 + 5, q, { size: 14, weight: now ? 700 : 400, maxW: 300, lines: 2, valign: "middle", inBox: true });
    c.box({ x: 336, y: y + 7, w: 282, h: rowH - 24, label: a, size: 12, tone, hl: now });
  });
  // horizontal bars with a cut-off axis: rows [{label, v, tone, hl, dim}]
  const hbars = (c, o) => {
    const { x, y, w, rowH = 34, lo, hi, fmt = f3, labelW = 130 } = o;
    const bw = w - labelW - 60;
    o.rows.forEach((r, i) => {
      const yy = y + i * rowH, len = Math.max(2, ((r.v - lo) / (hi - lo)) * bw);
      c.text(x + labelW - 8, yy + rowH / 2 + 4, r.label, { anchor: "end", size: 13, inBox: true, dim: r.dim, weight: r.hl ? 700 : 400 });
      c.box({ x: x + labelW, y: yy + 5, w: len, h: rowH - 10, tone: r.tone || "paper", hl: r.hl, dim: r.dim, solid: !!r.hl, r: 4 });
      c.text(x + labelW + len + 6, yy + rowH / 2 + 4, fmt(r.v), { size: 12, mono: true, tone: r.tone || "paper", dim: r.dim, inBox: true });
    });
    if (o.axisNote) c.text(x + labelW, y + o.rows.length * rowH + 14, o.axisNote, { size: 11, tone: "muted" });
    return y + o.rows.length * rowH;
  };

  // =========================================================== TOOLBOX
  D["loop"] = (fig, k) => {
    const pass = k.slider({ label: "passes over layers 2–3", min: 1, max: 4, step: 1, value: 2, fmt: (v) => `${v}` });
    k.follow(pass, { 2: 2 });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const p = pass.value;
      // plain stack
      c.text(70, 22, "normal stack", { anchor: "middle", size: 13, tone: "muted" });
      [4, 3, 2, 1].forEach((n, i) => c.box({ x: 20, y: 34 + i * 46, w: 100, h: 36, label: `layer ${n}`, tone: "paper", hl: s === 1, size: 13 }));
      c.arrow(70, 226, 70, 212, { tone: "muted" });
      if (s >= 2) {
        c.text(250, 22, "looped", { anchor: "middle", size: 13, tone: "muted" });
        const L4 = c.box({ x: 200, y: 34, w: 100, h: 36, label: "layer 4", tone: "paper", size: 13 });
        c.box({ x: 190, y: 76, w: 120, h: 92, tone: "predict", dashed: true, hl: s === 2 });
        c.box({ x: 200, y: 80, w: 100, h: 36, label: "layer 3", tone: "predict", size: 13 });
        c.box({ x: 200, y: 126, w: 100, h: 36, label: "layer 2", tone: "predict", size: 13 });
        c.box({ x: 200, y: 172, w: 100, h: 36, label: "layer 1", tone: "paper", size: 13 });
        c.path("M310,98 C352,98 352,144 310,144", { tone: "predict", width: 2, arrow: true });
        c.text(356, 125, `× ${p}`, { size: 15, weight: 700, tone: "predict" });
        void L4;
      }
      if (s >= 3) {
        const exe = 2 + 2 * p;
        c.text(410, 40, "parameters (layers stored)", { size: 12, tone: "muted" });
        c.box({ x: 410, y: 50, w: 4 * 26, h: 26, label: "4", tone: "take", solid: true, size: 12 });
        c.text(410, 104, "layer executions per token", { size: 12, tone: "muted" });
        c.box({ x: 410, y: 114, w: exe * 21, h: 26, label: `${exe}`, tone: "predict", solid: true, hl: s === 3, size: 12 });
      }
      if (s >= 4) {
        c.text(20, 262, "RNN, across time:", { size: 13, tone: "muted" });
        c.chips({ x: 150, y: 246, size: 13, items: ["h₁", "→ cell →", "h₂", "→ cell →", "h₃"].map((t, i) => ({ t, tone: i % 2 ? "take" : "bridge", hl: s === 4 })) });
        c.text(20, 300, "loop, across depth:", { size: 13, tone: "muted" });
        c.chips({ x: 150, y: 284, size: 13, items: ["x", "→ block →", "x′", "→ block →", "x″"].map((t, i) => ({ t, tone: i % 2 ? "predict" : "paper", hl: s === 4 })) });
      }
      if (s >= 5) c.chips({ x: 20, y: 324, size: 12, items: [{ t: "Universal Transformer 2019" }, { t: "ALBERT 2020" }, { t: "this paper: 700B MoE", tone: "predict", hl: true }] });
    };
  };

  D["moe"] = (fig, k) => {
    const c = k.canvas(W, H);
    const lit = new Set([3, 9, 14, 22, 27, 33, 40, 45]);            // illustrative picks
    return (s) => {
      c.clear();
      const tok = c.box({ x: 14, y: 150, w: 70, h: 40, label: "token", tone: "paper", size: 13 });
      const at = c.box({ x: 110, y: 150, w: 100, h: 40, label: "attention", tone: "take", hl: s === 1, size: 13 });
      c.connect(tok, at);
      if (s >= 2) {
        const rt = c.box({ x: 236, y: 150, w: 80, h: 40, label: "router", tone: "take", hl: s === 2, size: 13 });
        c.connect(at, rt);
        for (let i = 0; i < 48; i++) {
          const x = 350 + (i % 12) * 23, y = 104 + Math.floor(i / 12) * 34;
          const on = lit.has(i);
          c.box({ x, y, w: 19, h: 28, tone: on ? "predict" : "muted", solid: on, hl: on && s === 2, r: 3 });
        }
        c.text(488, 96, "384 routed experts (48 drawn) · 8 used", { anchor: "middle", size: 12, tone: "muted" });
        c.arrow(318, 170, 346, 170, { tone: "predict" });
      }
      if (s >= 3) c.box({ x: 350, y: 250, w: 272, h: 34, label: "1 shared expert, every token", tone: "code", hl: s === 3, size: 13 });
      if (s >= 4) {
        c.box({ x: 14, y: 306, w: 600 * 0.98, h: 30, label: "routed experts 98%", tone: "predict", solid: true, hl: s === 4, size: 13 });
        c.box({ x: 14 + 600 * 0.98, y: 306, w: 600 * 0.02 + 6, h: 30, tone: "take", solid: true, hl: s === 5 });
        c.text(14, 352, "rest: attention, router, norms, shared expert, projections ≈ 2%", { size: 12, tone: s === 5 ? "take" : "muted", weight: s === 5 ? 700 : 400 });
      }
      if (s >= 5) { c.box({ x: 110, y: 150, w: 100, h: 40, label: "attention", tone: "take", hl: true, size: 13 }); c.box({ x: 236, y: 150, w: 80, h: 40, label: "router", tone: "take", hl: true, size: 13 }); }
      c.text(14, 40, "one MoE layer (§2, App. A)", { size: 14, weight: 700 });
    };
  };

  D["repeat"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const ser = [];
      if (s >= 2) ser.push({ x: CK, y: T1.train.V, tone: "muted", dots: true, label: "training", hl: s === 2 });
      if (s >= 3) ser.push({ x: CK, y: T1.val.V, tone: "bad", dots: true, label: "validation", hl: s === 3 });
      const p = c.plot({ x: 0, y: 60, w: W, h: 300, series: ser.length ? ser : [{ x: [27, 87], y: [0.3, 0.3], tone: "muted", dim: true, width: 0.01 }],
        xmin: 20, xmax: 90, ymin: 0.30, ymax: 0.70, xlabel: "SFT tokens seen (B)", ylabel: "loss (vanilla)", yFmt: (v) => v.toFixed(2) });
      c.box({ x: 70, y: 8, w: 300, h: 40, label: "158 sources, each trained 1–8×", tone: "paper", hl: s === 1, size: 13 });
      if (s >= 3) { c.dot(p.X(27), p.Y(0.562), { r: 6, tone: "predict" }); c.label(p.X(87) - 6, p.Y(0.643) - 18, "+0.082 from its minimum", { anchor: "end", size: 12, tone: "bad", weight: 700 }); }
      if (s >= 4) {
        c.add(k.h("rect", { x: p.X(50), y: p.Y(0.70), width: p.X(90) - p.X(50), height: p.Y(0.30) - p.Y(0.70), class: "f-predict softer" }));
        c.text(p.X(70), p.Y(0.68), "92% of batch = repeats", { anchor: "middle", size: 12, tone: "predict", weight: 700 });
      }
      if (s >= 5) c.box({ x: 390, y: 8, w: 240, h: 40, label: "speech: 10 h of one speaker", sub: "many epochs → same story", tone: "bridge", size: 13 });
    };
  };

  // =========================================================== THE STUDY
  D["machine"] = (fig, k) => {
    const c = k.canvas(W, H);
    const X0 = 20, WW = 600;
    const row = (y, segs, tot, s) => {
      let x = X0; const out = [];
      segs.forEach(([lab, n, tone, hl, sub]) => { const w = (n / tot) * WW; out.push(c.box({ x, y, w: w - 3, h: 44, label: lab, sub, tone, hl, size: 12, solid: hl })); x += w; });
      return out;
    };
    return (s) => {
      c.clear();
      c.text(X0, 24, "vanilla: 47 layers per token", { size: 13, weight: 700 });
      row(34, [["0–1", 2, "muted"], ["2–23", 22, s >= 2 ? "paper" : "muted", false, s >= 2 ? "self-decoder" : null], ["24–46", 23, s >= 2 ? "take" : "muted", false, s >= 2 ? "cross-decoder" : null]], 47, s);
      c.text(X0, 112, "700B total · 24B active · hidden 4096", { size: 12, tone: "muted", mono: true });
      if (s >= 3) {
        c.text(X0, 156, "MiMiMo: our token now takes 69 layer executions", { size: 13, weight: 700 });
        const r = row(166, [["0–1", 2, "muted"], ["2–23 pass 1", 22, "paper"], ["2–23 pass 2", 22, "predict", s === 3], ["24–46", 23, "take", s === 5]], 69, s);
        c.path(`M${r[1].bx.r - 8},${r[1].bx.b + 4} C${r[1].bx.r - 8},250 ${r[1].bx.l + 10},250 ${r[1].bx.l + 10},${r[1].bx.b + 4}`, { tone: "predict", width: 2, dash: true });
        c.text((r[1].bx.l + r[1].bx.r) / 2, 262, "layer 23 → back to layer 2 (Fig. 2a)", { anchor: "middle", size: 12, tone: "predict" });
        if (s >= 5) c.text(r[3].bx.cx, 236, "reads pass 2 only", { anchor: "middle", size: 12, tone: "take", weight: 700 });
      }
      if (s >= 4) c.box({ x: 170, y: 290, w: 300, h: 50, label: "2 + 22 + 22 + 23 = 69", mono: true, tone: "predict", hl: s === 4, size: 15 });
    };
  };

  D["yoco"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      c.text(20, 22, "self-decoder, layers 0–23 (looped 2–23)", { size: 13, weight: 700, tone: "paper" });
      const swa1 = c.box({ x: 20, y: 300, w: 120, h: 40, label: "0–10 window", sub: "512 tokens", tone: "paper", hl: s === 1, size: 12 });
      const g11 = c.box({ x: 20, y: 240, w: 120, h: 40, label: "11 global", tone: "predict", hl: s === 1 || s === 3, size: 12 });
      const swa2 = c.box({ x: 20, y: 180, w: 120, h: 40, label: "12–22 window", tone: "paper", size: 12 });
      const g23 = c.box({ x: 20, y: 120, w: 120, h: 40, label: "23 global", tone: "predict", hl: s === 1 || s === 3, size: 12 });
      c.connect(swa1, g11); c.connect(g11, swa2); c.connect(swa2, g23);
      if (s >= 4) {
        c.path("M140,140 C200,140 200,320 140,320", { tone: "predict", width: 2.2, arrow: true, hl: true });
        c.text(206, 236, "pass 2", { size: 13, tone: "predict", weight: 700 });
      }
      if (s >= 2) {
        c.text(330, 22, "cross-decoder, layers 24–46", { size: 13, weight: 700, tone: "take" });
        c.box({ x: 330, y: 40, w: 290, h: 280, tone: "take", dashed: true, hl: s === 2 || s === 5 });
        c.text(475, 64, s >= 5 ? "unchanged by the loop" : "computes no keys or values", { anchor: "middle", size: 12, tone: s >= 5 ? "code" : "take", weight: 700 });
      }
      if (s >= 3) {
        const gl = c.box({ x: 350, y: 100, w: 250, h: 44, label: "global 29, 35, 41", sub: "K,V built from inputs of 11, 23", tone: "take", size: 12, hl: s === 3 });
        const sp = c.box({ x: 350, y: 210, w: 250, h: 44, label: "sparse layers (groups of 5)", sub: "reuse K,V of global below", tone: "take", size: 12 });
        c.arrow(142, 260, 348, 130, { tone: "predict", label: "KV bridging", dy: -10 });
        c.arrow(142, 140, 348, 118, { tone: "predict" });
        c.connect(gl, sp, { label: "KV reuse", tone: "take" });
      }
      if (s >= 4) c.box({ x: 230, y: 330, w: 260, h: 26, label: "pass 2 rewrites what 11 and 23 receive", tone: "predict", size: 12, hl: s === 4 });
    };
  };

  D["order"] = (fig, k) => {
    const md = k.toggle({ label: "loop", options: ["layer loop", "model loop"], value: "layer loop" });
    k.follow(md, { 1: "layer loop", 2: "model loop" });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const lay = md.value === "layer loop";
      const seq = lay ? [[2, 1], [2, 2], [3, 1], [3, 2], [4, 1], [4, 2], [5, 1], [5, 2], ["…", 0]] : [[2, 1], [3, 1], [4, 1], [5, 1], ["…", 0], [2, 2], [3, 2], [4, 2], [5, 2], ["…", 0]];
      c.text(20, 30, lay ? "each layer twice in place (Sequence order)" : "whole block, then again (Cycle order)", { size: 13, weight: 700 });
      c.chips({ x: 20, y: 44, size: 15, items: seq.map(([n, p]) => ({ t: `${n}`, tone: p === 2 ? "predict" : p === 1 ? "paper" : "muted" })) });
      c.text(20, 100, "blue = first execution · amber = same weights again", { size: 12, tone: "muted" });
      if (s >= 3) c.chips({ x: 20, y: 118, size: 13, items: [{ t: "same weights", tone: "code" }, { t: "same 69 executions", tone: "code" }, { t: "+0 parameters", tone: "code" }].map((it) => ({ ...it, hl: s === 3 })) });
      if (s >= 4) {
        c.text(20, 182, "DeepSWE pass rate at 67B tokens (Table E.1)", { size: 12, tone: "muted" });
        hbars(c, { x: 20, y: 190, w: 600, lo: 0, hi: 45, fmt: (v) => `${v}%`, rows: [{ label: "layer loop", v: 22.7, tone: "muted", hl: s === 4 && lay }, { label: "model loop", v: 38.9, tone: "code", hl: s === 4 }] });
      }
      if (s >= 5) {
        c.text(20, 278, "12-layer runs, final validation loss on repeated sources", { size: 12, tone: "muted" });
        c.matrix({ x: 220, y: 300, cell: 120, cellH: 26, size: 12, data: [["1.382", "1.363"], ["1.435", "1.402"]], fmt: (v) => v,
          colLabels: ["layer loop", "model loop"], rowLabels: ["continued (E.2)", "scratch (E.3)"], rowLabelW: 190, tone: (i, j) => (j === 1 ? "code" : null) });
      }
    };
  };

  D["share"] = (fig, k) => {
    const c = k.canvas(W, H);
    const rows = [
      ["model loop", "predict", "predict", "predict", "predict", 0, "0"],
      ["upcycling", "paper", "paper", "take", "take", 271.0, "+271B (38%)"],
      ["expert-tied", "paper", "predict", "take", "predict", 5.26, "+5.26B (0.74%)"],
    ];   // App. A
    return (s) => {
      c.clear();
      c.text(130, 22, "pass 1", { anchor: "middle", size: 12, tone: "muted" });
      c.text(270, 22, "pass 2", { anchor: "middle", size: 12, tone: "muted" });
      c.text(500, 22, "added parameters", { anchor: "middle", size: 12, tone: "muted" });
      rows.forEach(([name, c1, e1, c2, e2, add, lab], i) => {
        if (s < i + 1) return;
        const y = 40 + i * 92, now = s === i + 1 || (i === 2 && s >= 4);
        const d = s === 4 && i !== 2;
        c.text(20, y - 4, name, { size: 13, weight: 700, dim: d });
        c.box({ x: 80, y, w: 50, h: 52, label: "ctrl", tone: c1 === "predict" ? "predict" : "paper", dim: d, size: 11 });
        c.box({ x: 134, y, w: 60, h: 52, label: "experts", tone: e1, dim: d, size: 11, solid: true });
        c.box({ x: 220, y, w: 50, h: 52, label: "ctrl", tone: c2, dim: d, size: 11 });
        c.box({ x: 274, y, w: 60, h: 52, label: "experts", tone: e2, dim: d, size: 11, solid: true });
        const bw = (add / 271) * 260;
        if (add > 0) c.box({ x: 360, y: y + 12, w: Math.max(4, bw), h: 28, tone: i === 1 ? "bad" : "code", solid: true, dim: d, hl: i === 2 && s === 4 });
        const tx = Math.min(360 + Math.max(4, bw) + 8, 470);
        c.text(add > 200 ? 360 : tx, add > 200 ? y + 60 : y + 31, lab, { size: 13, mono: true, tone: i === 1 ? "bad" : "code", dim: d, weight: i === 2 && s >= 4 ? 700 : 400, inBox: add > 200 });
      });
      c.text(20, 330, "amber = shared weights · blue/violet = a pass's own copy", { size: 12, tone: "muted" });
      if (s >= 5) c.box({ x: 420, y: 304, w: 200, h: 40, label: "MiMiMo", sub: "HySparse2 + expert-tied", tone: "predict", hl: true, size: 15 });
    };
  };

  D["setup"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const ck = c.box({ x: 20, y: 14, w: 180, h: 50, label: "pretrained 700B", sub: "256K context", tone: "muted", hl: s === 1 });
      c.chips({ x: 230, y: 26, size: 12, items: ["vanilla", "layer", "model", "expert-tied", "upcycling"].map((t) => ({ t, tone: "paper", hl: s === 1 })) });
      if (s >= 2) c.box({ x: 20, y: 84, w: 290, h: 56, label: "agent trajectories, ~84K tokens", sub: "158 sources · trained 1–8×", tone: "paper", hl: s === 2 });
      if (s >= 3) c.box({ x: 330, y: 84, w: 290, h: 56, label: "87B SFT tokens", sub: "same samples, order, settings", tone: "code", hl: s === 3 });
      if (s >= 4) {
        c.box({ x: 20, y: 160, w: 290, h: 56, label: "validation: 8,555", sub: "unseen, same 157 sources", tone: "take", hl: s === 4 });
        c.box({ x: 330, y: 160, w: 290, h: 56, label: "held-out: 5,047", sub: "36 sources not trained on", tone: "take", hl: s === 4 });
      }
      if (s >= 5) c.chips({ x: 20, y: 240, size: 13, items: [{ t: "DeepSWE 113" }, { t: "AutomationBench 600" }, { t: "internal 200" }].map((it) => ({ ...it, tone: "predict", hl: s === 5 })) });
      if (s >= 6) c.box({ x: 20, y: 290, w: 600, h: 50, label: "12-layer 24B model, 162B tokens, 85% read 6.9×", sub: "continued pretraining · from scratch (App. C)", tone: "muted", hl: true });
      void ck;
    };
  };

  D["cost"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const blk = (y, title, rows, hl) => {
        c.text(20, y, title, { size: 13, weight: 700, dim: !hl });
        return hbars(c, { x: 20, y: y + 6, w: 600, rowH: 28, lo: 0, hi: 1.8, fmt: (v) => `${v.toFixed(2)}×`, rows: rows.map((r) => ({ ...r, dim: !hl })) });
      };
      blk(20, "layer executions per token", [{ label: "vanilla", v: 1, tone: "muted" }, { label: "loop", v: 69 / 47, tone: "predict", hl: s === 1 }], s === 1 || s === 3);
      if (s >= 2) blk(104, "training step time (model loop, App. A)", [{ label: "vanilla", v: 1, tone: "muted" }, { label: "loop", v: 1.7, tone: "bad", hl: s === 2 }], s === 2);
      if (s >= 4) blk(188, "parameters", [{ label: "loop", v: 1.0074, tone: "code", hl: s === 4 }, { label: "upcycling", v: 1.382, tone: "bad" }], s === 4);
      if (s >= 3) c.box({ x: 20, y: 290, w: 290, h: 50, label: "inference: 69 layers per token", sub: "serving speed not reported", tone: "bad", hl: s === 3, size: 13 });
      if (s >= 5) c.box({ x: 330, y: 290, w: 290, h: 50, label: "but 32% fewer tokens", sub: "DeepSWE, 83K vs 122K (§5)", tone: "code", hl: true, size: 13 });
    };
  };

  // =========================================================== DOES IT WORK?
  D["which"] = (fig, k) => {
    const md = k.toggle({ label: "show", options: ["validation loss", "DeepSWE %"], value: "validation loss" });
    k.follow(md, { 1: "validation loss", 5: "DeepSWE %" });
    const c = k.canvas(W, H);
    const NAMES = { V: "vanilla", L: "layer", M: "model", E: "expert-tied" }, TONE = { V: "bad", L: "muted", M: "paper", E: "code" };
    return (s) => {
      c.clear();
      const val = md.value === "validation loss", src = val ? T1.val : T1.swe;
      const on = { V: true, L: s >= 2, M: s >= 2, E: s >= 2 };
      const hl = { V: s === 1, L: s === 3, M: false, E: s === 4 || s === 5 };
      const ser = ["V", "L", "M", "E"].filter((m) => on[m]).map((m) => ({ x: CK, y: src[m], tone: TONE[m], dots: true, label: NAMES[m], hl: hl[m], dim: s >= 3 && !hl[m] && m !== "V", width: hl[m] ? 3 : 2 }));
      c.plot({ x: 0, y: 0, w: W, h: H, series: ser, xmin: 22, xmax: 92, ymin: val ? 0.52 : 0, ymax: val ? 0.66 : 50,
        xlabel: "SFT tokens (B)", ylabel: val ? "validation loss (Table E.1)" : "DeepSWE pass rate %", yFmt: (v) => (val ? v.toFixed(2) : `${v}`) });
    };
  };

  D["upcycle"] = (fig, k) => {
    const c = k.canvas(W, H);
    const M4 = [["E", "expert-tied", "code"], ["U", "upcycling", "take"], ["M", "model loop", "paper"], ["V", "vanilla", "bad"]];
    return (s) => {
      c.clear();
      if (s === 1 || s === 2) {
        const val = s === 1;
        c.text(20, 26, val ? "validation loss after 87B tokens (lower is better)" : "held-out loss after 87B tokens", { size: 13, weight: 700 });
        hbars(c, { x: 20, y: 44, w: 600, rowH: 52, lo: val ? 0.55 : 1.68, hi: val ? 0.65 : 1.76, fmt: f3, axisNote: `axis starts at ${val ? "0.55" : "1.68"}`,
          rows: M4.map(([m, n, t]) => ({ label: n, v: val ? T1.val[m][4] : T1.held[m], tone: t, hl: m === "E" })) });
      } else if (s === 3) {
        c.text(20, 26, "pass rate % after 87B tokens (Table E.1)", { size: 13, weight: 700 });
        c.bars({ x: 20, y: 44, w: 600, rowH: 66, labelW: 130, max: 55, fmt: (v) => v.toFixed(1), tones: ["paper", "predict", "take"],
          rows: M4.map(([m, n]) => ({ label: n, values: [T1.swe[m][4], T1.auto[m], T1.intl[m]], hl: m === "E" || m === "U" })) });
        c.text(150, 330, "bars per model: DeepSWE · AutomationBench · internal", { size: 12, tone: "muted" });
      } else {
        c.text(20, 26, "training loss after 87B tokens (Table E.1)", { size: 13, weight: 700 });
        hbars(c, { x: 20, y: 44, w: 600, rowH: 52, lo: 0.32, hi: 0.36, fmt: f3, axisNote: "axis starts at 0.32",
          rows: [{ label: "upcycling", v: 0.330, tone: "take", hl: true }, { label: "expert-tied", v: 0.347, tone: "code" }] });
        c.box({ x: 150, y: 200, w: 470, h: 60, label: "upcycling fits 0.017 closer…", sub: "…yet its validation loss is 0.002 higher", tone: "predict", hl: true, size: 14 });
        c.box({ x: 150, y: 280, w: 470, h: 50, label: "+265.8B extra expert params (App. A)", tone: "bad", size: 13 });
      }
    };
  };

  D["reg"] = (fig, k) => {
    const c = k.canvas(W, H);
    const tr = diff(T1.train.E, T1.train.V), va = diff(T1.val.E, T1.val.V);   // Table E.1
    return (s) => {
      c.clear();
      const ser = [{ x: [22, 92], y: [0, 0], tone: "muted", width: 1 }];
      if (s >= 2) ser.push({ x: CK, y: tr, tone: "take", dots: true, label: "training", hl: s <= 3 });
      if (s >= 4) ser.push({ x: CK, y: va, tone: "code", dots: true, label: "validation", hl: s === 4 });
      const p = c.plot({ x: 0, y: 0, w: W, h: 300, series: ser, xmin: 22, xmax: 92, ymin: -0.08, ymax: 0.03,
        xlabel: "SFT tokens (B)", ylabel: "loop − vanilla", yFmt: (v) => sgn(v) });
      c.text(p.X(24), p.Y(0.022), "above 0: loop worse", { size: 11, tone: "muted" });
      if (s === 1) { c.dot(p.X(27), p.Y(tr[0]), { r: 7, tone: "take" }); c.label(p.X(27) + 10, p.Y(tr[0]) + 18, `${sgn(tr[0])} training`, { size: 12, tone: "take", weight: 700 }); }
      if (s >= 2) { c.dot(p.X(46), p.Y(0), { r: 6, tone: "predict", ring: true }); c.label(p.X(46), p.Y(0) - 14, "cross ≈ 46B", { anchor: "middle", size: 12, tone: "predict", weight: 700 }); }
      if (s >= 3) c.label(p.X(87) - 8, p.Y(tr[4]) - 14, sgn(tr[4]), { anchor: "end", size: 13, tone: "take", weight: 700 });
      if (s >= 4) c.label(p.X(87) - 8, p.Y(va[4]) + 20, `${sgn(va[4])} (−11%)`, { anchor: "end", size: 13, tone: "code", weight: 700 });
      if (s >= 5) c.box({ x: 60, y: 310, w: 560, h: 42, label: "one-epoch run, no repeats: training stays below vanilla (App. D)", tone: "paper", hl: true, size: 13 });
    };
  };

  D["grows"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      c.text(20, 24, "validation gain over vanilla (§4.1, Fig. 6b)", { size: 13, weight: 700 });
      c.bars({ x: 20, y: 36, w: 600, rowH: 58, labelW: 150, max: 0.12, fmt: f3, tones: ["muted", "code"],
        rows: [{ label: "sources trained 1×", values: [0.023, 0.030], hl: s === 1, dim: s >= 3 }, { label: "trained 8×", values: s >= 2 ? [0.036, 0.105] : [NaN, NaN], hl: s === 2, dim: s >= 3 }] });
      c.text(170, 168, "grey = at 27B tokens · green = at 87B", { size: 12, tone: "muted" });
      if (s >= 3) {
        c.text(20, 214, "8× sources, loop − vanilla after 87B (Fig. 6a)", { size: 13, weight: 700 });
        const z = 330;
        c.line(z, 226, z, 340, { tone: "ink", width: 1 });
        c.text(z, 352, "0", { anchor: "middle", size: 11, tone: "muted" });
        const sc = 2000;
        c.box({ x: z, y: 236, w: 0.029 * sc, h: 36, tone: "bad", solid: true, hl: s === 3, r: 3 });
        c.text(z - 10, 259, "seen (trained) samples", { anchor: "end", size: 13 });
        c.text(z + 0.029 * sc + 6, 259, "+0.029", { size: 13, mono: true, tone: "bad", weight: 700 });
        if (s >= 4) {
          c.box({ x: z - 0.089 * sc, y: 288, w: 0.089 * sc, h: 36, tone: "code", solid: true, hl: true, r: 3 });
          c.text(z + 10, 311, "unseen samples", { size: 13 });
          c.text(z - 0.089 * sc - 6, 311, "−0.089", { anchor: "end", size: 13, mono: true, tone: "code", weight: 700 });
        }
      }
    };
  };

  D["tie"] = (fig, k) => {
    const md = k.toggle({ label: "run", options: ["continued", "from scratch"], value: "continued" });
    k.follow(md, { 1: "continued", 4: "from scratch" });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const cpt = md.value === "continued", T = cpt ? CPT : SCR;
      const u = diff(T.U, T.V), e = diff(T.E, T.V), m = diff(T.M, T.V);
      const ser = [{ x: [1, 7], y: [0, 0], tone: "muted", width: 1 }];
      ser.push({ x: RD_, y: u, tone: "bad", dots: true, label: cpt ? "upcycling" : "18-layer, untied", hl: s === 2 || s === 4 });
      if (s >= 3) ser.push({ x: RD_, y: e, tone: "code", dots: true, label: "expert-tied", hl: s === 3 });
      if (s >= 4 && !cpt) ser.push({ x: RD_, y: m, tone: "paper", dots: true, label: "model loop", labelAt: 3 });
      const p = c.plot({ x: 0, y: 0, w: W, h: s >= 5 ? 250 : H, series: ser, xmin: 1, xmax: 7.2, ymin: -0.08, ymax: 0.12,
        xlabel: "readings of the repeated data", ylabel: "val. loss − vanilla", yFmt: (v) => sgn(v) });
      if (s === 1) c.box({ x: 340, y: 30, w: 280, h: 44, label: "same 18 executions as the loop", sub: "no weights shared", tone: "bad", size: 13 });
      if (s >= 2) c.label(p.X(6.9) - 4, p.Y(u[5]) - 14, sgn(u[5]), { anchor: "end", size: 12, tone: "bad", weight: 700 });
      if (s >= 3) c.label(p.X(6.9) - 4, p.Y(e[5]) + 18, sgn(e[5]), { anchor: "end", size: 12, tone: "code", weight: 700 });
      if (s >= 5) {
        c.text(20, 274, "distance between upcycling's two expert copies (Fig. 7c)", { size: 12, weight: 700 });
        hbars(c, { x: 20, y: 280, w: 600, rowH: 34, lo: 0, hi: 0.85, fmt: (v) => `${Math.round(v * 1000) / 10}%`,
          rows: [{ label: "after SFT", v: 0.052, tone: "muted" }, { label: "after cont. pretrain", v: 0.79, tone: "bad", hl: true }] });
      }
    };
  };

  D["tokens"] = (fig, k) => {
    const md = k.toggle({ label: "view", options: ["pass %", "tokens", "requests", "both solve"], value: "pass %" });
    k.follow(md, { 1: "pass %", 2: "tokens", 3: "requests", 4: "both solve" });
    const c = k.canvas(W, H);
    const V = {   // §5, Fig. 9; [vanilla, loop]
      "pass %": [["DeepSWE", 23.0, 44.0, 20.9], ["AutomationBench", 35.8, 44.3, 8.5], ["internal", 40.5, 49.7, 9.2]],   // gaps as reported (abstract: 8.5 to 20.9)
      tokens: [["DeepSWE", 122, 83, 32], ["AutomationBench", 8.8, 7.8, 11], ["internal", 77, 49, 36]],          // % as reported, §5
      requests: [["DeepSWE", 185, 123], ["internal", 103, 66]],
      "both solve": [["DeepSWE", 104, 70, 32], ["AutomationBench", 8.0, 6.8, 14], ["internal", 54, 34, 38]],   // % as reported, Fig. 9c
    };
    const UNIT = { "pass %": "pass rate %", tokens: "K tokens per rollout", requests: "model requests per rollout", "both solve": "K tokens per passing rollout, tasks both solve" };
    return (s) => {
      c.clear();
      const v = md.value, rows = V[v];
      c.text(20, 24, UNIT[v], { size: 13, weight: 700 });
      rows.forEach(([name, a, b, pct], i) => {
        const y = 44 + i * 84, mx = Math.max(a, b), bw = 300;
        const nf = (x) => (v === "pass %" || x < 10 ? x.toFixed(1) : `${x}`);
        c.text(20, y + 14, name, { size: 13, weight: 700 });
        c.box({ x: 160, y: y + 20, w: (a / mx) * bw, h: 22, tone: "muted", solid: true, r: 3 });
        c.text(160 + (a / mx) * bw + 6, y + 36, `${nf(a)}  vanilla`, { size: 12, mono: true, tone: "muted", inBox: true });
        c.box({ x: 160, y: y + 46, w: (b / mx) * bw, h: 22, tone: "code", solid: true, hl: true, r: 3 });
        const ch = v === "pass %" ? `+${pct} pts` : pct ? `−${pct}%` : `≈ −${Math.round((1 - b / a) * 100)}%`;
        c.text(160 + (b / mx) * bw + 6, y + 62, `${nf(b)}  loop  (${ch})`, { size: 12, mono: true, tone: "code", weight: 700, inBox: true });
      });
      if (s >= 5) c.box({ x: 160, y: 300, w: 460, h: 44, label: "🧠 depth per token may replace tokens per task", tone: "take", hl: true, size: 13 });
    };
  };

  // =========================================================== YOUR MOVE
  D["review"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => board(c, [
      ["Is vanilla a fair baseline?", "No: 47 vs 69 executions (§2)", "bad"],
      ["How noisy are results?", "1 run each, no error bars", "bad"],
      ["Held-out truly out of domain?", "Partly: domains overlap (App. B)", "predict"],
      ["Why only two passes?", "3+ passes never tested", "predict"],
      ["Reproducible?", "No weights, code; 1 internal benchmark", "bad"],
    ], s);
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => board(c, [
      ["Data repeated many times?", "Gain 0.105 at 8× vs 0.030 at 1×", "code"],
      ["Starting from pretrained?", "Copy the block; scratch reversed", "code"],
      ["Dense model, no experts?", "Model loop: 0 params, −0.061", "predict"],
      ["Can you pay ~1.5× compute?", "1.7× step time; latency up", "bad"],
      ["Tested on speech?", "No: 24B and 700B text MoE only", "bad"],
    ], s);
  };

  D["ideas"] = (fig, k) => {
    const c = k.canvas(W, H);
    const P = [   // [effort 0–1, learn 0–1, label]  placement is our guess
      [0.22, 0.75, "loop WavLM middle block"],
      [0.55, 0.62, "tie FFN, untie attention"],
      [0.42, 0.40, "count passes 1–3"],
      [0.70, 0.30, "measure upcycling drift"],
    ];
    return (s) => {
      c.clear();
      const x0 = 70, y0 = 320, w = 540, h = 290;
      c.arrow(x0, y0, x0 + w, y0, { tone: "muted" }); c.arrow(x0, y0, x0, y0 - h, { tone: "muted" });
      c.text(x0 + w, y0 + 22, "effort →", { anchor: "end", size: 12, tone: "muted" });
      c.text(x0 - 8, y0 - h + 6, "what you learn ↑", { size: 12, tone: "muted" });
      P.forEach(([ex, ly, lab], i) => {
        if (s < i + 1) return;
        const x = x0 + ex * w, y = y0 - ly * h, now = s === i + 1;
        c.dot(x, y, { r: now ? 9 : 6, tone: now ? "predict" : "muted" });
        c.label(x + 14, y + 5, `${i + 1}. ${lab}`, { size: 13, weight: now ? 700 : 400, tone: now ? "predict" : "muted" });
      });
    };
  };
})();
