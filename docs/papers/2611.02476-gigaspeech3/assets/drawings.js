/* Drawings for the GigaSpeech 3 lesson. One entry per data-draw name; each is
   redrawn on every step and control change. Numbers from the paper carry a
   // Table N or // §N comment; everything else is illustrative layout or our
   arithmetic, as each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640;
  const DIA = ["DZA", "IRQ", "SAU", "SYR", "EGY"];
  // Table II: human-labeled, unlabeled, refined weak-labeled hours
  const HRS = { DZA: [61.1, 17812, 11461], IRQ: [63.2, 15531, 10162], SAU: [58.3, 20135, 4512], SYR: [59.0, 14905, 4361], EGY: [51.1, 12183, 8533] };

  const board = (c, rows, s, top = 10, rowH = 64) => rows.forEach(([q, a, tone], i) => {
    if (s < i + 1) return;
    const y = top + i * rowH, now = s === i + 1;
    c.box({ x: 10, y, w: 620, h: rowH - 10, tone: "muted", hl: now });
    c.text(24, y + (rowH - 10) / 2 + 5, q, { size: 13, weight: now ? 700 : 400, maxW: 300, lines: 2, inBox: true, valign: "middle" });
    c.box({ x: 336, y: y + 7, w: 282, h: rowH - 24, label: a, size: 12, tone, hl: now });
  });

  // ============================================================ TOOLBOX
  D["dialects"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const pts = [["DZA", "Maghrebi", 90, 120], ["EGY", "Egyptian", 250, 140], ["SYR", "Levantine", 330, 60], ["IRQ", "Iraqi", 430, 80], ["SAU", "Gulf", 420, 170]];
    return (s) => {
      c.clear();
      if (s >= 1) c.box({ x: 180, y: 6, w: 280, h: 30, label: "MSA: news · school · formal", size: 12, tone: "muted", hl: s === 1 });
      if (s >= 2) pts.forEach(([code, grp, x, y]) => {
        c.dot(x, y + 20, { r: 9, tone: "bridge" });
        c.text(x + 14, y + 25, s >= 3 ? `${code} · ${grp}` : grp, { size: 12, weight: s === 3 ? 700 : 400 });
      });
      if (s >= 4) {
        c.text(16, 262, "hours with dialect labels", { size: 12, weight: 700 });
        [["Casablanca", 48, "paper"], ["CARDAMOM", 40, "paper"], ["GigaSpeech 3", s >= 5 ? 39028 : null, "code"]].forEach(([l, h, t], i) => { // Table III
          if (h == null) return;
          const w = Math.max(4, Math.log10(h) / Math.log10(40000) * 380);
          c.box({ x: 120, y: 272 + i * 20, w, h: 14, tone: t, solid: true });
          c.text(112, 284 + i * 20, l, { size: 11, anchor: "end" });
          c.text(126 + w, 284 + i * 20, `${h.toLocaleString()} h`, { size: 11, mono: true });
        });
      }
      if (s >= 5) c.box({ x: 470, y: 200, w: 160, h: 46, label: "YODAS v3 · 25k h", sub: "no country labels", tone: "bad", hl: s === 5 });
    };
  };

  D["weak-labels"] = (fig, k) => {
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      const t = c.box({ x: 14, y: 20, w: 150, h: 56, label: "teacher", sub: "60 h gold", tone: "take", hl: s === 1 });
      const clips = [["wav 1", "✓ good"], ["wav 2", "✓ good"], ["wav 3", "✗ wrong"], ["wav 4", "✓ good"], ["wav 5", "✗ 0.4 s"]];
      clips.forEach(([a, l], i) => {
        const y = 100 + i * 36, bad = l.startsWith("✗");
        const dropped = s >= 2 && bad;
        c.box({ x: 14, y, w: 90, h: 28, label: a, size: 11, tone: "bridge", dim: dropped });
        c.box({ x: 120, y, w: 110, h: 28, label: l, size: 11, tone: bad ? "bad" : "paper", dim: dropped, dashed: dropped });
      });
      if (s >= 2) c.text(240, 190, "filter", { size: 12, tone: "predict", weight: 700 });
      if (s >= 3) {
        const st = c.box({ x: 320, y: 140, w: 150, h: 56, label: "student", sub: "random init", tone: "code", hl: s === 3 });
        c.arrow(236, 168, 318, 168, { tone: "muted" });
        void st;
      }
      if (s >= 4) {
        c.text(500, 40, "WER", { size: 12, weight: 700 });
        c.box({ x: 500, y: 50, w: 50, h: 120, tone: "take", solid: true }); c.text(525, 186, "teacher", { size: 11, anchor: "middle" });
        c.box({ x: 570, y: 80, w: 50, h: 90, tone: "code", solid: true, hl: true }); c.text(595, 186, "student", { size: 11, anchor: "middle" });
        c.text(560, 214, "lower is better", { size: 11, anchor: "middle", tone: "muted" });
      }
      void t;
    };
  };

  // ============================================================ MACHINE
  D["pipeline"] = (fig, k) => {
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      const a = c.box({ x: 10, y: 20, w: 140, h: 60, label: "web audio", sub: "59 h + 14,905 h", tone: "bridge", hl: s === 1 }); // Table II SYR
      const b = c.box({ x: 180, y: 20, w: 140, h: 60, label: "labeler", sub: "VietASR SSL", tone: "take", hl: s === 2, dim: s < 2 });
      const d = c.box({ x: 350, y: 20, w: 130, h: 60, label: "weak labels", sub: "filtered", tone: "paper", hl: s === 3, dim: s < 3 });
      const n = c.box({ x: 350, y: 130, w: 130, h: 60, label: "NST × 4", sub: "SAU, SYR", tone: "predict", hl: s === 4, dim: s < 4 });
      const e = c.box({ x: 500, y: 20, w: 130, h: 60, label: "corpus", sub: "4,361 h SYR", tone: "code", hl: s === 3, dim: s < 3 });
      if (s >= 2) c.connect(a, b);
      if (s >= 3) { c.connect(b, d); c.connect(d, e); }
      if (s >= 4) c.connect(d, n, { tone: "predict" });
      if (s >= 5) {
        c.box({ x: 400, y: 240, w: 110, h: 54, label: "Zipformer", sub: "from scratch", tone: "code", hl: true });
        c.box({ x: 520, y: 240, w: 110, h: 54, label: "Qwen3-ASR", sub: "fine-tune", tone: "code", hl: true });
        c.arrow(565, 82, 565, 238, { tone: "muted" });
        c.text(16, 270, "validate: do fresh models", { size: 12, tone: "muted" });
        c.text(16, 290, "beat the labeler?", { size: 12, tone: "muted" });
      }
    };
  };

  D["data"] = (fig, k) => {
    const d = k.toggle({ label: "dialect", options: DIA, value: "SYR" });
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      const ch = [["ch A", "gold"], ["ch B", "gold"], ["ch C", "pool"], ["ch D", "pool"], ["ch E", "pool"], ["ch F", "test"]];
      ch.forEach(([n, role], i) => {
        const tone = s >= 2 ? (role === "gold" ? "paper" : role === "pool" ? "take" : "predict") : "muted";
        c.box({ x: 10 + i * 104, y: 20, w: 94, h: 50, label: n, sub: s >= 2 ? role : "screened", size: 12, tone, hl: s === 1 || s === 2 });
      });
      if (s >= 3) {
        c.box({ x: 10, y: 90, w: 302, h: 36, label: "no channel shared across splits", size: 12, tone: "code", hl: s === 3 });
      }
      if (s >= 4) {
        const [g, u] = HRS[d.value];
        c.text(10, 170, `${d.value}: labeled vs unlabeled hours (Table II)`, { size: 12, weight: 700 });
        const sc = 600 / 20135;
        c.box({ x: 10, y: 186, w: Math.max(3, g * sc), h: 30, tone: "paper", solid: true });
        c.text(20 + g * sc, 206, `${g} h`, { size: 12, mono: true });
        c.box({ x: 10, y: 230, w: u * sc, h: 30, tone: "take", solid: true, hl: true });
        c.text(Math.min(560, 16 + u * sc), 284, `${u.toLocaleString()} h`, { size: 12, mono: true, anchor: u * sc > 500 ? "end" : "start" });
        c.text(10, 312, `ratio ≈ 1 : ${Math.round(u / g)}`, { size: 13, mono: true, tone: "predict", weight: 700 });
      }
    };
  };

  D["labeler"] = (fig, k) => {
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      const i0 = c.box({ x: 10, y: 20, w: 150, h: 60, label: "Iter0", sub: "59 h gold only", tone: "take", hl: s === 1 });
      if (s >= 2) {
        const cl = c.box({ x: 200, y: 20, w: 170, h: 60, label: "cluster encoder", sub: "→ codebook", tone: "predict", hl: s === 2 });
        c.connect(i0, cl);
        const cols = ["paper", "take", "predict", "code"];
        for (let i = 0; i < 12; i++) c.dot(400 + (i % 6) * 36, 36 + Math.floor(i / 6) * 28, { r: 7, tone: cols[i % 4] });
      }
      if (s >= 3) {
        c.text(10, 124, "masked Fbank on 14,905 h → predict cluster", { size: 12, weight: 700 });
        for (let i = 0; i < 16; i++) {
          const m = i >= 5 && i <= 9;
          c.box({ x: 10 + i * 38, y: 136, w: 32, h: 34, tone: m ? "muted" : "bridge", dashed: m, solid: !m, hl: s === 3 && m });
          if (m) c.text(26 + i * 38, 158, "?", { size: 13, anchor: "middle", weight: 700 });
        }
        c.text(10, 194, "L = −Σ_masked log p(c_t | X̃)   (Eq. 1)", { size: 12, mono: true, tone: "muted" });
      }
      // WER bars, Table V SYR
      c.text(10, 236, "SYR WER on GigaSpeechBench", { size: 12, weight: 700 });
      c.box({ x: 120, y: 248, w: 58.88 * 8, h: 26, tone: "bad", solid: true }); c.text(112, 266, "Iter0", { size: 12, anchor: "end" });
      c.text(128 + 58.88 * 8, 266, "58.88", { size: 12, mono: true });
      if (s >= 4) {
        c.box({ x: 120, y: 284, w: 15.11 * 8, h: 26, tone: "code", solid: true, hl: true }); c.text(112, 302, "Iter1", { size: 12, anchor: "end" });
        c.text(128 + 15.11 * 8, 302, "15.11", { size: 12, mono: true, tone: "code" });
      }
    };
  };

  D["select"] = (fig, k) => {
    const d = k.toggle({ label: "dialect", options: DIA, value: "SYR" });
    k.follow(d, { 3: "SAU" });
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      const a = c.box({ x: 10, y: 20, w: 140, h: 54, label: "Iter1 decodes", sub: "unseen channels", tone: "take", hl: s === 1 });
      if (s >= 2) {
        const f = ["duration", "score", "duplicates", "text"];
        f.forEach((t, i) => c.box({ x: 180 + i * 110, y: 26, w: 100, h: 40, label: t, size: 12, tone: "predict", hl: s === 2 }));
        c.arrow(152, 47, 178, 47, { tone: "muted" });
      }
      if (s >= 3) {
        c.text(10, 116, "kept ÷ unlabeled hours (Table II, our arithmetic)", { size: 12, weight: 700 });
        DIA.forEach((x, i) => {
          const [, u, r] = HRS[x], p = r / u;
          const y = 130 + i * 30, on = x === d.value;
          c.text(56, y + 17, x, { size: 12, anchor: "end", weight: on ? 700 : 400 });
          c.box({ x: 64, y: y + 2, w: 440, h: 20, tone: "muted" });
          c.box({ x: 64, y: y + 2, w: 440 * p, h: 20, tone: on ? "code" : "paper", solid: true, hl: on });
          c.text(514, y + 17, `${Math.round(p * 100)}%`, { size: 12, mono: true, weight: on ? 700 : 400 });
        });
      }
      if (s >= 4) c.text(10, 312, "total: 39,028 of 80,566 h kept (48%)", { size: 12, mono: true, tone: "code", weight: 700 });
    };
  };

  D["scratch"] = (fig, k) => {
    const c = k.canvas(W, 320);
    return (s) => {
      c.clear();
      const lab = c.box({ x: 10, y: 30, w: 170, h: 60, label: "labeler Iter1", sub: "SSL weights", tone: "take" });
      const pairs = c.box({ x: 240, y: 30, w: 160, h: 60, label: "audio–text pairs", sub: "weak labels", tone: "paper" });
      c.connect(lab, pairs);
      if (s === 1) {
        const ft = c.box({ x: 460, y: 30, w: 170, h: 60, label: "fine-tuned student", tone: "bad", hl: true });
        c.connect(pairs, ft);
        c.arrow(95, 92, 545, 92, { tone: "bad", dash: true, label: "inherits weights?" });
      }
      if (s >= 2) {
        const st = c.box({ x: 460, y: 30, w: 170, h: 60, label: "Zipformer2", sub: "random init", tone: "code", hl: s === 2 });
        c.connect(pairs, st);
      }
      if (s >= 3) {
        c.box({ x: 10, y: 150, w: 170, h: 44, label: "59 h gold", size: 13, tone: "muted", dashed: true });
        c.text(200, 177, "✗ never seen by the student", { size: 12, tone: "bad", weight: s === 3 ? 700 : 400 });
        c.text(200, 220, "✗ no Iter1 parameters", { size: 12, tone: "bad", weight: s === 3 ? 700 : 400 });
      }
      if (s >= 4) c.box({ x: 240, y: 250, w: 390, h: 50, label: "pairs alone reproduce the model", tone: "code", hl: true, size: 13 });
    };
  };

  D["nst"] = (fig, k) => {
    const c = k.canvas(W, 330);
    const SAU = [13.13, 12.96, 12.42, 12.32, 12.12], SYR = [14.95, 14.69, 14.51, 14.29, 14.25]; // Table X
    return (s) => {
      c.clear();
      if (s === 1) {
        const a = c.box({ x: 40, y: 100, w: 150, h: 60, label: "filter pairs", tone: "predict" });
        const b = c.box({ x: 245, y: 100, w: 150, h: 60, label: "train r_k", tone: "code" });
        const d = c.box({ x: 450, y: 100, w: 150, h: 60, label: "relabel", tone: "take" });
        c.connect(a, b); c.connect(b, d);
        c.path("M525,162 C525,250 115,250 115,162", { tone: "muted", arrow: true });
        c.text(320, 270, "one round", { size: 12, anchor: "middle", tone: "muted" });
        return;
      }
      const x = [0, 1, 2, 3, 4];
      const p = c.plot({ series: [
        { x, y: s >= 3 ? SYR : [SYR[0]], tone: "bridge", dots: true, label: "SYR", hl: true },
        { x, y: s >= 3 ? SAU : [SAU[0]], tone: "paper", dots: true, label: "SAU", dim: s === 4 },
      ], xmin: -0.3, xmax: 4.3, ymin: 11.5, ymax: 15.5, h: 320, xlabel: "round r_k", ylabel: "WER (%)", xFmt: (v) => `r${Math.round(v)}` });
      if (s >= 3) c.text(p.X(4), p.Y(14.25) - 14, "14.25", { size: 12, anchor: "middle", mono: true, tone: "bridge" });
      if (s >= 4) c.text(p.X(2), p.Y(11.75), "only SAU and SYR are refined", { size: 12, anchor: "middle", tone: "muted" });
    };
  };

  D["multi"] = (fig, k) => {
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      if (s >= 1) {
        DIA.forEach((x, i) => c.box({ x: 10 + i * 82, y: 16, w: 74, h: 40, label: x, size: 12, tone: "bridge", hl: s === 1 }));
        c.box({ x: 430, y: 16, w: 200, h: 40, label: "MGB-2 MSA (gold)", size: 12, tone: "paper", hl: s === 1 });
      }
      if (s >= 2) {
        c.text(10, 96, "training target", { size: 12, weight: 700 });
        c.chips({ x: 10, y: 106, size: 13, items: [{ t: "<SYR>", tone: "predict", hl: s === 2 }, { t: "▁كيفك", tone: "paper" }, { t: "▁اليوم", tone: "paper" }, { t: "…", tone: "muted" }] });
      }
      if (s >= 3) {
        c.text(10, 176, "inference", { size: 12, weight: 700 });
        c.chips({ x: 10, y: 186, size: 13, items: [{ t: "<IRQ>?", tone: "bad", hl: s === 3, dashed: true }, { t: "▁كيفك", tone: "paper" }, { t: "…", tone: "muted" }] });
        c.text(260, 204, "model guesses the dialect first", { size: 12, tone: "bad" });
      }
      if (s >= 4) {
        c.box({ x: 10, y: 250, w: 300, h: 50, label: "dialect-specific: 500 BPE each", size: 12, tone: "muted" });
        c.box({ x: 330, y: 250, w: 300, h: 50, label: "multi-dialect: 1,500 BPE shared", size: 12, tone: "code", hl: true });
      }
    };
  };

  // ============================================================ RESULTS
  D["beats-labeler"] = (fig, k) => {
    const c = k.canvas(W, 360);
    const T = { // Table V: Iter0, Iter1, Dialect-Specific
      DZA: [53.47, 38.47, 33.64], IRQ: [42.50, 31.35, 29.99], SAU: [13.17, 12.98, 12.12], SYR: [58.88, 15.11, 14.25], EGY: [43.92, 31.81, 29.32],
    };
    return (s) => {
      c.clear();
      c.bars({ x: 10, y: 14, w: 620, labelW: 60, rowH: 60, max: 60, fmt: (v) => v.toFixed(2), tones: ["bad", "take", "code"],
        rows: DIA.map((d) => ({ label: d, values: s >= 3 ? T[d] : T[d].slice(0, 2), hl: (s === 2 && (d === "SYR" || d === "SAU")) || (s === 4 && d === "SYR"), dim: s === 4 && d !== "SYR" })) });
      c.text(70, 330, s >= 3 ? "red Iter0 (gold only) · violet Iter1 (labeler) · green student" : "red Iter0 (gold only) · violet Iter1 (labeler)", { size: 12, tone: "muted" });
    };
  };

  D["third-party"] = (fig, k) => {
    const d = k.toggle({ label: "show", options: ["Avg.", "SYR"], value: "Avg." });
    k.follow(d, { 1: "Avg.", 4: "SYR" });
    const c = k.canvas(W, 360);
    const rows = [ // Table VI: Avg., SYR
      ["GPT-4o Transcribe", 51.19, 31.67], ["Whisper Large v3", 48.95, 19.12], ["Qwen3-ASR-1.7B", 41.66, 18.50],
      ["Gemini 3.0 Flash", 31.30, 14.40], ["Qwen3.5-Omni-Plus", 28.62, 13.76], ["Multi-Dialect (ours)", 25.51, 16.33], ["Dialect-Specific (ours)", 23.86, 14.25],
    ];
    return (s) => {
      c.clear();
      const j = d.value === "Avg." ? 1 : 2;
      c.bars({ x: 10, y: 14, w: 620, labelW: 180, rowH: 44, max: 55, fmt: (v) => v.toFixed(2), tones: ["paper"],
        rows: rows.map((r, i) => ({ label: r[0], values: [r[j]], hl: (s === 1 && i < 2) || (s === 2 && i === 4) || (s === 3 && i === 6) || (s === 4 && (i === 4 || i === 6)),
          dim: (s === 2 && i !== 4) || (s === 3 && i < 5) })) });
      c.text(620, 340, `${d.value === "Avg." ? "five-dialect macro WER" : "Syrian WER"} (%), lower is better`, { size: 12, anchor: "end", tone: "muted" });
    };
  };

  D["lid"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const lab = ["DZA", "IRQ", "SAU", "SYR", "EGY", "MSA"];
    const M = [ // Table VIII row %
      [64, 0, 2, 0, 3, 30], [1, 74, 4, 1, 4, 16], [1, 6, 58, 1, 4, 30], [3, 11, 7, 60, 1, 19], [0, 1, 4, 0, 63, 31], [0, 0, 0, 0, 0, 99],
    ];
    return (s) => {
      c.clear();
      const tone = (i, j) => {
        if (i === j) return s === 1 ? "code" : "muted";
        if (s === 2 && j === 5 && M[i][j] >= 15) return "bad";
        if (s === 3 && i === 3 && M[i][j] >= 7) return "bad";
        return null;
      };
      c.matrix({ x: 80, y: 36, data: M, cell: 52, cellH: 34, fmt: (v) => `${v}%`, tone, rowLabels: lab, colLabels: lab.map((l) => "→" + l) });
      c.text(10, 22, "true ↓ / predicted →", { size: 11, tone: "muted" });
      if (s >= 4) {
        c.text(420, 60, "multi-dialect WER", { size: 12, weight: 700 });
        [["avg w/o LID", 25.51, "bad"], ["avg w/ LID", 23.62, "code"], ["SYR w/o", 16.33, "bad"], ["SYR w/", 13.18, "code"]].forEach(([l, v, t], i) => { // Table VI
          c.text(500, 90 + i * 30, l, { size: 12, anchor: "end" });
          c.box({ x: 508, y: 76 + i * 30, w: v * 3.6, h: 20, tone: t, solid: true });
          c.text(512 + v * 3.6, 91 + i * 30, v.toFixed(2), { size: 11, mono: true });
        });
      }
    };
  };

  D["short"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const T = { DZA: [39.8, 85.0, 99.1], IRQ: [51.5, 84.6, 96.6], SAU: [8.4, 76.0, 64.4], SYR: [24.4, 61.7, 61.4], EGY: [65.6, 62.3, 54.1] }; // Table IX
    const tones = { DZA: "paper", IRQ: "take", SAU: "bad", SYR: "bridge", EGY: "predict" };
    return (s) => {
      c.clear();
      const focus = s === 1 ? ["SAU", "DZA"] : s === 2 ? ["SAU"] : s === 3 ? ["DZA", "IRQ"] : ["EGY"];
      const p = c.plot({ series: DIA.map((d) => ({ x: [0, 1, 2], y: T[d], tone: tones[d], dots: true, label: d, dim: !focus.includes(d), hl: focus.includes(d) })),
        xmin: -0.2, xmax: 2.3, ymin: 0, ymax: 100, h: 330, ylabel: "dialect-ID accuracy (%)", xlabel: "utterance length", xFmt: (v) => ["< 3 s", "3–10 s", "≥ 10 s"][Math.round(v)] || "" });
      if (s === 2) c.text(p.X(0) + 8, p.Y(8.4) - 14, "69.3% → MSA", { size: 12, tone: "bad", weight: 700 });
    };
  };

  D["external"] = (fig, k) => {
    const c = k.canvas(W, 360);
    const cond = ["MASC DZA", "MASC IRQ", "MASC SAU", "MASC SYR", "MASC EGY", "Casa DZA", "Casa EGY", "SADA SAU"];
    const ds = [49.57, 37.01, 21.23, 21.33, 34.04, 50.06, 37.34, 24.54]; // Table VII Dialect-Specific
    const md = [40.17, 30.46, 23.08, 15.44, 26.88, 51.37, 41.29, 26.87]; // Multi-Dialect w/o LID
    const qb = [56.08, 41.79, 34.81, 22.51, 40.80, 82.89, 57.83, 40.06]; // Qwen3-ASR base
    return (s) => {
      c.clear();
      const vals = (i) => (s === 1 ? [qb[i]] : [qb[i], ds[i], md[i]]);
      c.bars({ x: 10, y: 10, w: 620, labelW: 90, rowH: 38, max: 90, fmt: (v) => v.toFixed(1), tones: ["muted", "code", "take"],
        rows: cond.map((l, i) => ({ label: l, values: vals(i), hl: s === 3 && (i < 5 ? md[i] < ds[i] : ds[i] < md[i]) })) });
      c.text(100, 330, s === 1 ? "grey: Qwen3-ASR-1.7B base" : "grey: Qwen base · green: dialect-specific · violet: multi-dialect", { size: 12, tone: "muted" });
      if (s >= 4) c.text(620, 352, "6 systems compared, not SOTA", { size: 12, anchor: "end", tone: "bad" });
    };
  };

  D["qwen"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const lab = ["DZA", "IRQ", "SAU", "SYR", "EGY", "MSA", "Avg."];
    const base = [63.43, 41.27, 25.85, 18.50, 59.23, 22.22, 38.42], ft = [47.71, 34.48, 16.81, 15.93, 41.02, 13.72, 28.28]; // Table XI
    return (s) => {
      c.clear();
      if (s === 4) {
        c.bars({ x: 10, y: 60, w: 620, labelW: 160, rowH: 60, max: 55, fmt: (v) => v.toFixed(2), tones: ["muted", "code"],
          rows: [{ label: "8 external conditions", values: [47.10, 37.78], hl: true }] }); // Table VII
        c.text(170, 160, "grey: base · green: fine-tuned on GigaSpeech 3", { size: 12, tone: "muted" });
        return;
      }
      c.bars({ x: 10, y: 10, w: 620, labelW: 60, rowH: 42, max: 70, fmt: (v) => v.toFixed(2), tones: ["muted", "code"],
        rows: lab.map((l, i) => ({ label: l, values: s >= 2 ? [base[i], ft[i]] : [base[i]], hl: (s <= 2 && i === 6) || (s === 3 && i === 3) })) });
    };
  };

  // ============================================================ YOUR MOVE
  D["code"] = (fig, k) => {
    const c = k.canvas(W, 330);
    const steps = [["HF parquet + tar", "paper"], ["Lhotse + Fbank", "paper"], ["SentencePiece 500", "take"], ["Zipformer train", "code"], ["decode + score", "code"]];
    return (s) => {
      c.clear();
      if (s >= 1) c.box({ x: 10, y: 14, w: 300, h: 50, label: "GigaSpeech3/SYR/…", sub: "tar shards + Parquet", tone: "bridge", mono: true, hl: s === 1 });
      if (s >= 2) steps.forEach(([l, t], i) => {
        const b = c.box({ x: 10 + i * 126, y: 100, w: 114, h: 50, label: l, size: 12, tone: t, hl: s === 2 });
        if (i) c.arrow(i * 126 + 2, 125, 8 + i * 126, 125, { tone: "muted" });
        void b;
      });
      if (s >= 2) c.text(10, 176, "scripts/run.py", { size: 12, mono: true, tone: "code" });
      if (s >= 3) c.chips({ x: 10, y: 196, size: 12, items: [{ t: "Apache-2.0", tone: "code" }, { t: "icefall", tone: "muted" }, { t: "lhotse", tone: "muted" }, { t: "VietASR", tone: "muted" }] });
      if (s >= 4) c.chips({ x: 10, y: 250, size: 12, items: [{ t: "multi-dialect LID–ASR ✗", tone: "bad", dashed: true }, { t: "Qwen adaptation ✗", tone: "bad", dashed: true }] });
    };
  };

  D["review"] = (fig, k) => {
    const c = k.canvas(W, 280);
    const rows = [
      ["How noisy are the labels?", "not measured; not human-checked", "bad"],
      ["Scale or quality?", "not separated", "predict"],
      ["Fair vs APIs?", "ours match benchmark domain", "predict"],
      ["Is WER right?", "spelling variants count", "predict"],
    ];
    return (s) => { c.clear(); board(c, rows, s, 10, 66); };
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const rows = [
      ["Plenty of web audio?", "~60 h gold + 12k h unlabeled", "code"],
      ["ASR-biased SSL first?", "yes: −28 to −74% WER", "code"],
      ["Split by channel?", "yes, or WER flatters you", "predict"],
      ["Dialect tags known?", "use them: −1.9 WER pts", "predict"],
      ["Verdict", "strong default; NST optional", "take"],
    ];
    return (s) => { c.clear(); board(c, rows, s, 6, 66); };
  };
})();
