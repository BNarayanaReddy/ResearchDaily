/* Drawings for the INTELLECT-4 lesson. One entry per data-draw name; each is
   redrawn on every step and control change. Numbers from the technical report
   carry a // §N, Table N, Fig. N or App. X comment; numbers from config.json
   say so. Everything else is illustrative layout, the running example (one
   SWE task: make a failing date-parsing test pass, tried by a group of 16),
   or our arithmetic, as each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640, H = 360;
  let k0 = null;

  // ---------------------------------------------------------------- helpers
  const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const gauss = (r) => { const u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const f2 = (v) => v.toFixed(2).replace("-", "−");
  const f1 = (v) => v.toFixed(1).replace("-", "−");
  const sg = (v, d = 2) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d);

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

  const lolli = (c, o) => {
    const x0 = o.x + o.labelW, x1 = o.x + o.w - 54, X = (v) => x0 + ((v - o.lo) / (o.hi - o.lo)) * (x1 - x0);
    const yb = o.y + o.rows.length * o.rowH, base = o.base ?? o.lo;
    o.ticks.forEach((t) => {
      c.line(X(t), o.y, X(t), yb, { tone: t === 0 && o.lo < 0 ? "muted" : "faint", width: t === 0 && o.lo < 0 ? 1.2 : 0.6 });
      c.text(X(t), yb + 16, (o.tickFmt || String)(t), { anchor: "middle", size: 11, tone: "muted", inBox: true });
    });
    o.rows.forEach((r, i) => {
      const y = o.y + i * o.rowH + o.rowH / 2;
      c.text(x0 - 10, y + 4, r.label, { anchor: "end", size: o.labelSize || 12.5, weight: r.hl ? 700 : 400, dim: r.dim, maxW: o.labelW - 14, lines: 1, inBox: true });
      const tone = r.tone || "paper";
      c.line(X(base), y, X(r.v), y, { tone, width: r.hl ? 3 : 1.6, dim: r.dim });
      c.dot(X(r.v), y, { tone, r: r.hl ? 6.5 : 4.5, dim: r.dim, noOcc: true });
      const right = r.v >= base;
      c.text(X(r.v) + (right ? 10 : -10), y + 4, (o.fmt || f2)(r.v), { size: 11.5, mono: true, tone, anchor: right ? "start" : "end", weight: r.hl ? 700 : 400, dim: r.dim, inBox: true });
    });
    return { X, yb };
  };

  // ============================================================ TOOLBOX
  D["post-train"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const B = [
        { x: 14, label: "base model", sub: "next-token only", tone: "muted", on: 1, take: "knowledge" },
        { x: 232, label: "SFT", sub: "imitate · 136B tokens", tone: "paper", on: 2, take: "habits" },   // §1
        { x: 450, label: "RL", sub: "practice · >5M rollouts", tone: "take", on: 3, take: "graded skill" },   // §1
      ];
      B.forEach((b, i) => {
        if (s < b.on) return;
        c.box({ x: b.x, y: 40, w: 176, h: 84, label: b.label, sub: b.sub, tone: b.tone, hl: s === b.on, size: 15 });
        if (i) c.arrow(b.x - 40, 82, b.x - 2, 82, { tone: "muted" });
        if (s >= 4) c.text(b.x + 88, 152, b.take, { size: 13.5, anchor: "middle", tone: b.tone === "muted" ? "ink" : b.tone, weight: 700 });
      });
      if (s >= 3) c.chips({ x: 450, y: 172, size: 12, maxW: 180, items: [{ t: "try", tone: "take" }, { t: "grade", tone: "code" }, { t: "update", tone: "take" }] });
      if (s >= 5) {
        c.text(14, 236, "speech analogy (ours)", { size: 12, tone: "bridge", weight: 700 });
        [["pretrain on audio", 14], ["fine-tune a voice", 232], ["optimize listener score", 450]].forEach(([l, x], i) => {
          c.box({ x, y: 248, w: 176, h: 50, label: l, tone: "bridge", hl: true, size: 12.5 });
          if (i) c.arrow(x - 40, 273, x - 2, 273, { tone: "muted" });
        });
        c.text(14, 330, "where it stops: a TTS model takes no actions and calls no tools", { size: 12, tone: "muted" });
      }
    };
  };

  D["mask"] = (fig, k) => {
    const m = k.toggle({ label: "loss mask", options: ["off", "on"], value: "off" });
    k.follow(m, { 1: "off", 2: "on" });
    const c = k.canvas(W, H);
    const T = [   // running example, shortened; e = environment (context only), a = agent (trainable)
      ["system: you are an agent", "e"], ["user: make test_parse_dates pass", "e"], ["think: run the test first", "a"],
      ["ipython: run pytest", "a"], ["tool: 1 failed", "e"], ["think: wrong date format", "a"], ["ipython: edt(…", "bad"],
      ["tool: SyntaxError", "e"], ["ipython: edit parse.py", "a"], ["tool: 1 passed", "e"], ["done: fixed the format", "a"],
    ];
    return (s) => {
      k0 = k; c.clear();
      const on = m.value === "on";
      c.text(14, 20, on ? "violet = trained · grey = context only" : "one SFT sequence, in order", { size: 12.5, tone: "muted" });
      const items = T.map(([t, who]) => {
        if (who === "bad") return { t, tone: s >= 4 ? "bad" : "take", dashed: s >= 4, dim: on && s >= 4 };
        return { t, tone: who === "a" ? "take" : "muted", hl: on && who === "a", dim: on && who === "e" };
      });
      c.chips({ x: 14, y: 32, size: 12.5, maxW: 612, items });
      if (s >= 4) c.text(14, 210, "broken tool call: kept as context, masked out (§3.2.1)", { size: 12.5, tone: "bad" });
      if (s >= 3) {
        const tot = 74.0, tr = 35.5, x = 14, w = 612, y = 236;   // §3.2.1
        c.box({ x, y, w: (tr / tot) * w, h: 44, label: "35.5B trainable", tone: "take", solid: true, hl: s === 3, size: 13 });
        c.box({ x: x + (tr / tot) * w + 4, y, w: (1 - tr / tot) * w - 4, h: 44, label: "38.5B context only", tone: "muted", size: 13 });
        c.text(14, 304, "74.0B SFT tokens in total", { size: 12, tone: "muted" });
      }
      if (s >= 5) c.text(14, 336, "like padded frames in a CTC loss: in the batch, not in the gradient", { size: 12.5, tone: "bridge" });
    };
  };

  D["grpo"] = (fig, k) => {
    const n = k.slider({ label: "tries that pass", min: 0, max: 16, step: 1, value: 6 });
    k.follow(n, { 1: 6, 4: 16, 5: 6 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const P = n.value, mean = P / 16;
      for (let i = 0; i < 16; i++) {
        const x = 30 + (i % 8) * 74, y = 30 + Math.floor(i / 8) * 92, pass = i < P;
        c.box({ x, y, w: 60, h: 40, label: s >= 2 ? (pass ? "pass" : "fail") : `try ${i + 1}`, tone: s >= 2 ? (pass ? "code" : "bad") : "muted", size: 12, hl: s === 1 });
        if (s >= 2) c.text(x + 30, y + 56, `r=${pass ? 1 : 0}`, { size: 11.5, mono: true, anchor: "middle", tone: "muted" });
        if (s >= 3) c.text(x + 30, y + 74, sg((pass ? 1 : 0) - mean), { size: 12, mono: true, anchor: "middle", weight: 700, tone: (pass ? 1 : 0) - mean > 0 ? "code" : (pass ? 1 : 0) - mean < 0 ? "bad" : "muted" });
      }
      if (s >= 3) c.box({ x: 14, y: 226, w: 300, h: 40, label: `mean = ${P}/16 = ${f2(mean)}`, tone: "predict", mono: true, size: 13, hl: s === 3 });
      if (s >= 3 && (P === 0 || P === 16)) c.box({ x: 326, y: 226, w: 300, h: 40, label: "all advantages 0 → dropped", tone: "bad", hl: true, size: 13 });
      if (s >= 5) {
        c.text(14, 300, "every trainable token of try 1 gets", { size: 12.5, tone: "muted" });
        const a = sg((P ? 1 : 0) - mean);
        c.chips({ x: 14, y: 312, size: 12, items: ["think", "ipython", "edit", "done"].map((t) => ({ t: `${t} ${a}`, tone: "take" })) });
      }
    };
  };

  D["ratio"] = (fig, k) => {
    const st = k.slider({ label: "staleness (steps)", min: 0, max: 64, step: 1, value: 2 });
    k.follow(st, { 1: 2, 4: 48 });
    const c = k.canvas(W, H);
    const r = rng(11), base = Array.from({ length: 600 }, () => gauss(r));
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 14, y: 12, w: 290, h: 50, label: "sampler q (vLLM)", sub: "writes the rollout", tone: "bridge", hl: s === 1 });
      c.box({ x: 336, y: 12, w: 290, h: 50, label: "trainer pθ", sub: "updates the weights", tone: "take", hl: s === 1 });
      if (s >= 2) c.text(320, 80, s === 2 ? "weights move during the rollout; rounding differs" : "", { size: 12.5, anchor: "middle", tone: "predict" });
      if (s < 3) return;
      const sd = 0.06 + 0.02 * st.value;            // illustrative spread
      const lo = -2.3, hi = 2.3, nb = 46, bins = new Array(nb).fill(0);
      base.forEach((g) => { const v = g * sd; const b = Math.floor(((v - lo) / (hi - lo)) * nb); if (b >= 0 && b < nb) bins[b]++; });
      const x0 = 40, x1 = 600, yb = 300, X = (v) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0), mx = Math.max(...bins);
      bins.forEach((b, i) => {
        const h = (b / mx) * 170; if (!h) return;
        c.add(k.h("rect", { x: X(lo + (i / nb) * (hi - lo)) + 0.5, y: yb - h, width: (x1 - x0) / nb - 1, height: h, class: "f-paper soft" }));
      });
      c.line(x0, yb, x1, yb, { tone: "muted" });
      [0.2, 0.5, 1, 2, 5].forEach((t) => c.text(X(Math.log(t)), yb + 18, `ρ=${t}`, { size: 11.5, anchor: "middle", tone: t === 1 ? "code" : "muted", mono: true }));
      c.line(X(0), yb - 185, X(0), yb, { tone: "code", dash: true });
      c.text(X(0) + 6, yb - 172, "agree", { size: 12, tone: "code" });
      c.text(14, 342, "spread of log ρ over 600 tokens (illustrative)", { size: 11.5, tone: "muted" });
      if (s >= 5) c.box({ x: 400, y: 100, w: 226, h: 46, label: "KL < 0.007 · alarm 0.01", tone: "code", hl: true, mono: true, size: 12.5 });   // §3.4.1
    };
  };

  D["agent"] = (fig, k) => {
    const t = k.slider({ label: "turn", min: 1, max: 40, step: 1, value: 1 });
    k.follow(t, { 1: 1, 2: 8, 3: 30 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 14, y: 20, w: 180, h: 62, label: "model", sub: "writes the next turn", tone: "take", hl: s === 1 });
      c.box({ x: 230, y: 20, w: 180, h: 62, label: "harness", sub: "runs tool calls", tone: "paper", hl: s === 1 });
      c.arrow(196, 42, 228, 42, { tone: "muted" }); c.arrow(228, 62, 196, 62, { tone: "muted" });
      c.box({ x: 446, y: 20, w: 180, h: 62, label: "sandbox (microVM)", sub: "the repo lives here", tone: "bridge", hl: s === 4 });
      c.arrow(412, 51, 444, 51, { tone: "muted" });
      if (s >= 2) c.text(14, 116, `turn ${t.value} · each turn: think → call a tool → read the result`, { size: 13, tone: "predict" });
      if (s >= 3) {
        const toks = 4000 + 2200 * t.value, w = Math.min(612, (toks / 92000) * 612);   // illustrative growth
        c.box({ x: 14, y: 134, w, h: 38, tone: "paper", hl: s === 3 });
        c.text(14, 194, `context ≈ ${Math.round(toks / 1000)}k tokens (illustrative) · paper: ~75k per request`, { size: 12.5, mono: true, tone: "muted" });
      }
      if (s >= 4) c.text(446, 104, "up to 60,000 at once", { size: 12, tone: "bridge" });
      if (s >= 5) {
        c.box({ x: 14, y: 230, w: 612, h: 50, label: "grader: hidden tests run outside the agent's reach → reward 1 or 0", tone: "code", hl: true, size: 13 });
        c.text(14, 312, "one RL sample = the whole episode", { size: 13, weight: 700 });
      }
    };
  };

  // ============================================================ THE RECIPE
  D["whole"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const y = 150, h = 76;
      c.box({ x: 10, y, w: 140, h, label: "base", sub: "284B · 13B active", tone: "muted", hl: s === 1, size: 14 });   // §1
      if (s >= 2) {
        c.box({ x: 170, y: 20, w: 300, h: 56, label: "Data Factory", sub: "tasks · verifiers · trajectories", tone: "bridge", hl: s === 2 });
        c.arrow(250, 78, 250, y - 2, { tone: "bridge", label: "5.2M seqs" });
        c.arrow(400, 78, 400, y - 2, { tone: "bridge", label: "21.4k tasks" });
      }
      if (s >= 3) {
        c.arrow(152, y + h / 2, 178, y + h / 2, { tone: "muted" });
        c.box({ x: 180, y, w: 140, h, label: "SFT", sub: "3,600 steps · 74B", tone: "paper", hl: s === 3, size: 14 });   // Table 5
      }
      if (s >= 4) {
        c.arrow(322, y + h / 2, 338, y + h / 2, { tone: "muted" });
        c.box({ x: 340, y, w: 150, h, label: "async RL", sub: "1,130 steps · 9.5 d", tone: "take", hl: s === 4, size: 14 });   // §3.4
        c.arrow(492, y + h / 2, 508, y + h / 2, { tone: "muted" });
        c.box({ x: 510, y, w: 120, h, label: "INTELLECT-4", tone: "code", solid: true, size: 13 });
        c.text(415, y + h + 22, "456 B200 GPUs", { size: 12, anchor: "middle", tone: "take" });
      }
      if (s >= 5) c.box({ x: 180, y: 284, w: 310, h: 44, label: "nano-rlm harness in both stages", tone: "predict", hl: true, size: 13 });
    };
  };

  D["renderer"] = (fig, k) => {
    const v = k.toggle({ label: "format", options: ["chat template", "renderer"], value: "chat template" });
    k.follow(v, { 1: "chat template", 2: "renderer" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      if (v.value === "chat template") {
        c.text(14, 20, "string → tokenized afterwards", { size: 12.5, tone: "muted" });
        c.chips({ x: 14, y: 32, size: 12.5, maxW: 612, items: [
          { t: "system: …", tone: "muted" }, { t: "user: fix the test", tone: "muted" }, { t: "assistant: run pytest", tone: "take" },
          { t: "tool: 1 failed", tone: "muted" }, { t: "assistant: edit", tone: "take" }] });
      } else {
        c.text(14, 20, "token IDs + loss mask, built directly", { size: 12.5, tone: "muted" });
        c.chips({ x: 14, y: 32, size: 12.5, maxW: 612, items: [
          { t: "<|environment|>", tone: "predict", hl: s === 2 }, { t: "system …", tone: "muted" }, { t: "user·alice fix the test", tone: "muted" },
          { t: "think · ipython(pytest)", tone: "take" }, { t: "<|return|>", tone: "predict", hl: s === 2 },
          { t: "<|environment|>", tone: "predict", hl: s === 2 }, { t: "tool·ipython 1 failed", tone: "muted" }] });
      }
      if (s >= 3) {
        c.text(14, 136, "a tool output that contains the text:", { size: 12.5, tone: "muted" });
        c.chips({ x: 270, y: 120, size: 12.5, items: [{ t: "…<|return|>…", tone: "bad", dashed: true, hl: s === 3 }] });
        c.text(420, 136, "→ stays plain text", { size: 12.5, tone: "code", weight: 700 });
      }
      if (s >= 4) {
        [1, 2, 3].forEach((i) => {
          const y = 160 + i * 24;
          c.box({ x: 14, y, w: 140 + i * 120, h: 18, tone: "paper", hl: s === 4 && i === 3 });
          c.text(14 + 140 + i * 120 + 8, y + 14, `prompt of turn ${i}`, { size: 11.5, tone: "muted" });
        });
      }
      if (s >= 5) {
        c.bars({ x: 14, y: 270, w: 612, rowH: 36, labelW: 140, max: 80, tones: ["bad"], fmt: (x) => `${x} samples`,
          rows: [{ label: "chat template", values: [77] }] });
        c.bars({ x: 14, y: 306, w: 612, rowH: 36, labelW: 140, max: 80, tones: ["code"], fmt: (x) => `${x} samples`,
          rows: [{ label: "renderer", values: [64] }] });   // §2.2
      }
    };
  };

  D["rlm"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 14, y: 14, w: 270, h: 70, label: "root agent", sub: "native tools: ipython · wait", tone: "take", hl: s === 1 });
      c.box({ x: 14, y: 96, w: 270, h: 44, label: "persistent Python kernel", tone: "paper", hl: s === 1 || s === 2, size: 13 });
      if (s >= 2) c.chips({ x: 14, y: 152, size: 12, maxW: 280, items: ["shell()", "edit()", "search()", "mcp.tool()"].map((t) => ({ t, tone: "code", hl: s === 2 })) });
      if (s >= 3) {
        c.arrow(286, 50, 350, 50, { tone: "take", label: "spawn" });
        c.box({ x: 352, y: 14, w: 274, h: 70, label: "sub-agent: fix parse.py", sub: "own kernel · shares workspace", tone: "take", hl: s === 3 });
        c.chips({ x: 352, y: 96, size: 12, items: [1, 2, 3, 4].map((i) => ({ t: `slot ${i}`, tone: "predict", hl: s === 3 })) });
        c.text(352, 146, "4 model-call slots per rollout", { size: 12, tone: "predict" });
      }
      if (s >= 4) {
        const y = 222;
        c.box({ x: 14, y, w: 420, h: 30, tone: "paper" });
        c.text(440, y + 20, "window nearly full", { size: 12, tone: "muted" });
        c.arrow(120, y + 32, 120, y + 58, { tone: "predict", label: "handoff summary" });
        c.box({ x: 14, y: y + 60, w: 70, h: 30, tone: "predict", hl: s === 4, solid: true });
        c.text(94, y + 80, "fresh context · kernel and sub-agents stay alive", { size: 12, tone: "muted" });
      }
      if (s >= 5) c.box({ x: 440, y: 284, w: 186, h: 46, label: "bad summary → −1", tone: "bad", hl: true, size: 13 });
    };
  };

  D["sft-data"] = (fig, k) => {
    const v = k.toggle({ label: "show", options: ["domains", "effort"], value: "domains" });
    k.follow(v, { 1: "domains", 3: "effort", 4: "domains" });
    const c = k.canvas(W, H);
    const DOM = [["Software engineering", 45.5], ["Search", 27.8], ["Math", 10.1], ["Science", 4.9], ["Chat", 3.8], ["Professional", 3.4],
      ["Enterprise", 2.1], ["Safety", 2.0], ["Computer use", 0.2], ["Logic", 0.2]];   // Table 2
    const EFF = [["low", 8.4], ["high", 39.5], ["max", 52.1]];   // §3.2.1
    return (s) => {
      k0 = k; c.clear();
      if (v.value === "domains") {
        const hl = s === 2 ? [0, 1] : [];
        c.bars({ x: 10, y: 8, w: 620, rowH: 27, labelW: 170, max: 50, tones: ["paper"], fmt: (x) => `${x}%`,
          rows: DOM.map(([l, x], i) => ({ label: l, values: [x], hl: hl.includes(i), dim: hl.length > 0 && !hl.includes(i) })) });
        if (s === 1) c.box({ x: 330, y: 130, w: 296, h: 50, label: "5.26M seqs · 202 tasksets", sub: "share of 35.5B trainable tokens", tone: "muted", hl: true, size: 13 });
      } else {
        c.bars({ x: 10, y: 20, w: 620, rowH: 56, labelW: 100, max: 60, tones: ["take"], fmt: (x) => `${x}%`,
          rows: EFF.map(([l, x]) => ({ label: l, values: [x] })) });
        c.text(10, 220, "written into the system prompt's <|metadata|> field", { size: 12.5, tone: "muted" });
      }
      if (s >= 4 && v.value === "domains") c.box({ x: 330, y: 150, w: 296, h: 44, label: "teachers: open-weight models", tone: "bridge", hl: s === 4, size: 13 });
      if (s >= 5) c.box({ x: 330, y: 206, w: 296, h: 64, label: "filters: fail · cheat · junk", sub: "mask, don't drop, small tool errors", tone: "code", hl: true, size: 13 });
    };
  };

  D["sft-train"] = (fig, k) => {
    const st = k.slider({ label: "SFT step", min: 0, max: 3600, step: 100, value: 3600 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 14, y: 14, w: 300, h: 50, label: "loss: cross-entropy", sub: "mean over trainable tokens", tone: "paper", hl: s === 1 });
      if (s >= 2) c.box({ x: 326, y: 14, w: 300, h: 50, label: "72 × 512k = 37.7M tokens", sub: "per step", tone: "paper", mono: true, hl: s === 2, size: 13 });   // Table 5
      if (s >= 3) {
        const seen = st.value * 37.7e6, max = 140e9, x0 = 14, w = 612, X = (v) => x0 + (v / max) * w;
        c.box({ x: x0, y: 96, w: Math.max(4, X(seen) - x0), h: 40, tone: "take", hl: s === 3, solid: true });
        [[74e9, "1 pass (74B)"], [136e9, "136B"]].forEach(([v, l]) => { c.line(X(v), 90, X(v), 142, { tone: "predict", dash: true }); c.text(X(v), 160, l, { size: 11.5, anchor: "middle", tone: "predict" }); });
        c.text(14, 186, `step ${st.value}: ${(seen / 1e9).toFixed(1)}B tokens seen = ${(seen / 74e9).toFixed(2)} passes`, { size: 13, mono: true, weight: 700 });
      }
      if (s >= 4) c.box({ x: 14, y: 212, w: 612, h: 50, label: "Muon (matrices) + AdamW (rest) · peak lr 2×10⁻⁵ · cosine · clip 1.0", tone: "take", hl: s === 4, size: 12.5 });   // Table 5
      if (s >= 5) c.box({ x: 14, y: 276, w: 612, h: 50, label: "MXFP8 forward · BF16 backward · stochastic rounding", tone: "code", hl: true, size: 12.5 });   // §2.1.3
    };
  };

  D["rl-tasks"] = (fig, k) => {
    const v = k.toggle({ label: "show", options: ["categories", "difficulty"], value: "categories" });
    k.follow(v, { 1: "categories", 3: "difficulty", 4: "categories" });
    const c = k.canvas(W, H);
    const CAT = [["Software engineering", 14500, "tests"], ["Terminal", 3300, "tests + rubric"], ["Enterprise work", 3300, "judges"], ["Science", 270, "tests + SymPy"]];   // Table 3
    const DIF = [["easy · 8/8", 45], ["medium · 4–7/8", 28], ["hard · 0–3/8", 27]];   // Table 4
    return (s) => {
      k0 = k; c.clear();
      if (v.value === "categories") {
        c.bars({ x: 10, y: 10, w: 620, rowH: 40, labelW: 170, max: 15000, tones: ["take"], fmt: (x) => x.toLocaleString("en-US"),
          rows: CAT.map(([l, x]) => ({ label: l, values: [x], hl: s === 2 && l !== "Enterprise work" })) });
        if (s === 2) CAT.forEach(([, , g], i) => c.text(626, 34 + i * 40, g, { size: 11.5, anchor: "end", tone: g === "judges" ? "predict" : "code" }));
      } else {
        c.bars({ x: 10, y: 10, w: 620, rowH: 44, labelW: 170, max: 50, tones: ["paper"], fmt: (x) => `~${x}%`, rows: DIF.map(([l, x]) => ({ label: l, values: [x] })) });
        c.text(10, 160, "reference model's passes out of 8, SWE tasks", { size: 12.5, tone: "muted" });
      }
      if (s >= 4) c.chips({ x: 10, y: 190, size: 12, maxW: 620, items: [
        { t: "rejects untouched repo", tone: "code", hl: s === 4 }, { t: "rejects known exploits", tone: "code", hl: s === 4 }, { t: "accepts reference fix", tone: "code", hl: s === 4 }] });
      if (s >= 5) c.box({ x: 10, y: 260, w: 620, h: 50, label: "sandbox crash → unscored (not reward 0)", tone: "predict", hl: true, size: 13 });
    };
  };

  D["async"] = (fig, k) => {
    const v = k.toggle({ label: "loop", options: ["sync", "async"], value: "sync" });
    k.follow(v, { 1: "sync", 2: "async" });
    const c = k.canvas(W, H);
    const L = [2.1, 5.6, 1.4, 3.0, 7.4, 2.6];   // illustrative rollout durations
    return (s) => {
      k0 = k; c.clear();
      const x0 = 110, X = (t) => x0 + t * 62;
      L.forEach((d, i) => {
        const y = 20 + i * 28;
        c.text(14, y + 15, `rollout ${i + 1}`, { size: 12, tone: "muted" });
        c.box({ x: X(0), y, w: d * 62, h: 20, tone: "bridge" });
        if (v.value === "async") c.box({ x: X(d) + 2, y, w: Math.max(0, (8 - d) * 62 - 2), h: 20, tone: "bridge", dashed: true, dim: true });
        else c.add(k.h("rect", { x: X(d), y, width: (7.4 - d) * 62, height: 20, class: "f-bad softer" }));
      });
      const ty = 20 + 6 * 28 + 10;
      c.text(14, ty + 18, "trainer", { size: 12, tone: "take", weight: 700 });
      if (v.value === "sync") { c.box({ x: X(7.4), y: ty, w: 30, h: 26, tone: "take", solid: true }); c.text(X(3.7), ty + 18, "trainer idle (red: GPUs waiting)", { size: 12, anchor: "middle", tone: "bad" }); }
      else for (let t = 1; t < 8; t++) c.box({ x: X(t) - 12, y: ty, w: 24, h: 26, tone: "take", solid: true });
      if (s >= 3) c.box({ x: 14, y: 250, w: 300, h: 44, label: "264 inference · 192 trainer GPUs", tone: "paper", hl: s === 3, size: 12.5 });   // §2.1.1
      if (s >= 3) c.box({ x: 326, y: 250, w: 300, h: 44, label: "> 20,000 rollouts in flight", tone: "paper", hl: s === 3, size: 12.5 });
      if (s >= 4) c.box({ x: 14, y: 304, w: 300, h: 44, label: "weight broadcast ≈ 43 s", tone: "code", hl: s === 4, size: 12.5 });   // §2.1.4
      if (s >= 5) c.box({ x: 326, y: 304, w: 300, h: 44, label: "> 64 steps stale → dropped", tone: "bad", hl: true, size: 12.5 });   // §2.1.1
    };
  };

  D["icepop"] = (fig, k) => {
    const d = k.slider({ label: "drift", min: 0, max: 1, step: 0.05, value: 0.3 });
    k.follow(d, { 1: 0.3, 2: 0.6 });
    const c = k.canvas(W, H);
    const TOK = ["pytest", "tests/", "-k", "parse", "→", "edit", "%Y-%m", "done"];
    const r = rng(5), BASE = TOK.map(() => gauss(r) * 1.6);   // illustrative log-ratios at full drift
    return (s) => {
      k0 = k; c.clear();
      const lr = BASE.map((b) => b * d.value), rho = lr.map(Math.exp);
      const keep = rho.map((p) => p >= 0.2 && p <= 5);   // §3.4.1
      const lo = -3, hi = 3, x0 = 40, x1 = 600, X = (v) => x0 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (x1 - x0);
      if (s >= 2) c.add(k.h("rect", { x: X(Math.log(0.2)), y: 40, width: X(Math.log(5)) - X(Math.log(0.2)), height: 80, class: "f-code softer" }));
      c.line(x0, 120, x1, 120, { tone: "muted" });
      [0.1, 0.2, 1, 5, 10].forEach((t) => c.text(X(Math.log(t)), 140, `${t}`, { size: 11.5, anchor: "middle", mono: true, tone: t === 0.2 || t === 5 ? "code" : "muted" }));
      c.text(x1, 160, "ρ (log scale)", { size: 11.5, anchor: "end", tone: "muted" });
      lr.forEach((v, i) => c.dot(X(v), 60 + (i % 4) * 16, { r: 6, tone: s >= 2 ? (keep[i] ? "code" : "bad") : "paper" }));
      if (s >= 2) c.text(X(0), 34, "IcePop band 0.2–5", { size: 12, anchor: "middle", tone: "code", weight: 700 });
      c.chips({ x: 14, y: 180, size: 12, maxW: 612, items: TOK.map((t, i) => ({ t: `${t} ρ=${rho[i].toFixed(2)}`, tone: s >= 2 ? (keep[i] ? "code" : "bad") : "paper", dashed: s >= 2 && !keep[i] })) });
      if (s >= 3) {
        const A = 0.6, L = rho.reduce((a, p, i) => a + (keep[i] ? -A * p : 0), 0);
        c.box({ x: 14, y: 270, w: 380, h: 44, label: `Σ kept −A·ρ = ${f2(L)}   (A = +0.6)`, tone: "take", mono: true, hl: s === 3, size: 12.5 });
        c.text(406, 296, `${keep.filter(Boolean).length} of 8 tokens kept`, { size: 13, weight: 700 });
      }
      if (s >= 5) c.text(14, 340, "dropped tokens leave a bias → next page", { size: 12.5, tone: "bad", weight: 700 });
    };
  };

  D["centering"] = (fig, k) => {
    const d = k.slider({ label: "drift", min: 0, max: 1, step: 0.05, value: 0 });
    k.follow(d, { 1: 0, 3: 0.75 });
    const c = k.canvas(W, H);
    const TOK = ["pytest", "python", "pip", "ls"];
    const Q = [0.55, 0.25, 0.15, 0.05], OFF = [-0.6, 0.3, 1.5, 3.5];   // illustrative
    return (s) => {
      k0 = k; c.clear();
      const z = Q.map((q, i) => Math.log(q) + d.value * OFF[i]), Z = z.reduce((a, b) => a + Math.exp(b), 0);
      const P = z.map((v) => Math.exp(v) / Z), R = P.map((p, i) => p / Q[i]), K = R.map((r) => r >= 0.2 && r <= 5);
      const mass = P.reduce((a, p, i) => a + (K[i] ? p : 0), 0);
      const cols = [["token", 20], ["q", 170], ["pθ", 260], ["ρ", 350], ["kept", 440]];
      cols.forEach(([l, x]) => c.text(x, 24, l, { size: 12.5, tone: "muted", weight: 700 }));
      TOK.forEach((t, i) => {
        const y = 36 + i * 38;
        c.box({ x: 14, y, w: 500, h: 30, tone: s >= 3 && !K[i] ? "bad" : "muted", hl: s === 1 });
        c.text(20, y + 20, t, { size: 13, mono: true });
        c.text(170, y + 20, Q[i].toFixed(2), { size: 13, mono: true, tone: "bridge" });
        c.text(260, y + 20, P[i].toFixed(2), { size: 13, mono: true, tone: "take" });
        c.text(350, y + 20, R[i].toFixed(2), { size: 13, mono: true });
        if (s >= 3) c.text(440, y + 20, K[i] ? "yes" : "no", { size: 13, mono: true, tone: K[i] ? "code" : "bad", weight: 700 });
      });
      if (s >= 2) {
        const y = 206, w = 500;
        c.text(14, y - 8, "weight of the pushes that remain: Σ pθ · mask", { size: 12.5, tone: "muted" });
        c.box({ x: 14, y, w, h: 30, tone: "muted", dashed: true });
        c.add(k.h("rect", { x: 15, y: y + 1, width: Math.max(2, w * mass - 2), height: 28, rx: 5, class: `f-${mass > 0.999 ? "code" : "predict"}` }));
        c.text(526, y + 20, mass.toFixed(3), { size: 14, mono: true, weight: 700, tone: mass > 0.999 ? "code" : "predict" });
        c.text(14, y + 52, mass > 0.999 ? "= 1: the expected push is zero, no bias" : "< 1: kept tokens get pushed up on average (bias)", { size: 12.5, tone: mass > 0.999 ? "code" : "bad" });
      }
      if (s >= 4) c.box({ x: 14, y: 290, w: 612, h: 44, label: "loss −= A · Σ sg[pθ·mask] · log pθ  over the recorded support", tone: "take", mono: true, hl: s === 4 || s === 5, size: 12 });
      if (s >= 6) c.text(14, 352, "ablation: without centering, mismatch KL diverged (no numbers given)", { size: 11.5, tone: "muted" });
    };
  };

  D["replay"] = (fig, k) => {
    const v = k.toggle({ label: "router replay", options: ["off", "on"], value: "off" });
    k.follow(v, { 1: "off", 3: "on" });
    const c = k.canvas(W, H);
    const SAMP = [3, 40, 77, 130, 201, 250], TRN_OFF = [3, 40, 77, 131, 201, 250];   // illustrative expert ids; 6 of 256 from config.json
    return (s) => {
      k0 = k; c.clear();
      c.chips({ x: 14, y: 10, size: 12, maxW: 612, items: [{ t: "support: top-p 0.99, ≤512 tokens", tone: "paper", hl: s === 1 }, { t: "trainer renormalizes over it", tone: "take", hl: s === 1 }] });
      if (s < 2) return;
      const grid = (x, y, on, label, tone, bad) => {
        c.text(x, y - 8, label, { size: 12.5, weight: 700, tone });
        for (let i = 0; i < 256; i++) {
          const lit = on.includes(i), wrong = bad && bad.includes(i);
          c.add(k.h("rect", { x: x + (i % 16) * 11, y: y + Math.floor(i / 16) * 11, width: 9.5, height: 9.5, rx: 1.5,
            class: wrong ? "f-bad" : lit ? `f-${tone}` : "f-muted softer" }));
        }
      };
      const trainer = v.value === "on" ? SAMP : TRN_OFF;
      const wrong = trainer.filter((e) => !SAMP.includes(e));
      grid(40, 72, SAMP, "sampler: 6 of 256 experts", "bridge");
      grid(330, 72, trainer, v.value === "on" ? "trainer: replayed routes" : "trainer: re-routes itself", "take", wrong);
      if (wrong.length) c.text(330, 270, "one expert differs → different output", { size: 12.5, tone: "bad", weight: 700 });
      else c.text(330, 270, "identical routes", { size: 12.5, tone: "code", weight: 700 });
      if (s >= 3) c.box({ x: 14, y: 286, w: 200, h: 40, label: "mismatch KL −60%", tone: "code", hl: s === 3, size: 13 });   // §3.4.1
      if (s >= 4) c.box({ x: 222, y: 286, w: 196, h: 40, label: "FP32 router + LM head", tone: "take", hl: s === 4, size: 12.5 });
      if (s >= 5) c.box({ x: 426, y: 286, w: 200, h: 40, label: "KL < 0.007 (< 0.01)", tone: "code", hl: true, mono: true, size: 12.5 });
    };
  };

  D["prompt-mean"] = (fig, k) => {
    const L = k.slider({ label: "SWE rollout length", min: 5, max: 250, step: 5, value: 150, fmt: (x) => `${x}k` });
    const m = k.toggle({ label: "aggregation", options: ["token-mean", "prompt-mean"], value: "token-mean" });
    k.follow(m, { 1: "token-mean", 4: "prompt-mean" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const Tswe = 16 * L.value, Tmath = 16 * 5;   // thousands of tokens, 16 rollouts per group (illustrative)
      c.box({ x: 14, y: 16, w: 300, h: 56, label: "SWE group", sub: `16 × ${L.value}k = ${Tswe.toLocaleString("en-US")}k tokens`, tone: "take", hl: s === 1 });
      c.box({ x: 326, y: 16, w: 300, h: 56, label: "math group", sub: "16 × 5k = 80k tokens", tone: "paper", hl: s === 1 });
      if (s < 2) return;
      const pm = m.value === "prompt-mean", share = pm ? 0.5 : Tswe / (Tswe + Tmath);
      c.text(14, 110, pm ? "each token weighted 1/T_g" : "each token weighted equally", { size: 13, weight: 700 });
      c.box({ x: 14, y: 124, w: 612 * share, h: 48, label: `SWE ${(share * 100).toFixed(1)}%`, tone: "take", solid: true, size: 13 });
      c.box({ x: 14 + 612 * share, y: 124, w: Math.max(2, 612 * (1 - share)), h: 48, label: 612 * (1 - share) > 70 ? `math ${((1 - share) * 100).toFixed(1)}%` : "", tone: "paper", solid: true, size: 13 });
      if (!pm) c.text(14, 196, `math share: ${((1 - share) * 100).toFixed(1)}%`, { size: 13, mono: true, tone: "bad" });
      c.text(14, 230, "share of the batch gradient", { size: 12, tone: "muted" });
      if (s >= 3) c.box({ x: 14, y: 260, w: 612, h: 50, label: "L = (1/|B|) Σ_g (1/T_g) Σ_t∈g ℓ_t", tone: "predict", mono: true, hl: s === 3, size: 13 });   // §3.4.1
    };
  };

  D["length"] = (fig, k) => {
    const e = k.toggle({ label: "effort", options: ["low", "high", "max"], value: "max" });
    k.follow(e, { 1: "max", 3: "low" });
    const cst = k.slider({ label: "rollout cost c", min: 0, max: 400, step: 10, value: 150, fmt: (x) => `${x}k` });
    const c = k.canvas(W, H);
    const LAM = { low: 4.7e-6, high: 2.8e-6, max: 0.5e-6 };   // §3.4.2
    return (s) => {
      k0 = k; c.clear();
      const lam = LAM[e.value], xs = Array.from({ length: 41 }, (_, i) => i * 10);
      const pen = (x) => Math.min(1, lam * x * 1000);
      const series = [{ x: xs, y: xs.map((x) => 1 - pen(x)), tone: "code", label: "solved" }, { x: xs, y: xs.map((x) => -pen(x)), tone: "bad", label: "failed" }];
      if (s >= 5) series.push({ x: [0, 400], y: [-1, -1], tone: "predict", dash: true, label: "violation" });
      const p = c.plot({ x: 0, y: 0, w: 640, h: 300, series, xmin: 0, xmax: 400, ymin: -1.1, ymax: 1.05, xlabel: "cost c = output + 0.5 × new input tokens (thousands)", ylabel: "reward" });
      const cx = cst.value;
      if (s >= 2) {
        c.line(p.X(cx), p.Y(-1.1), p.X(cx), p.Y(1.05), { tone: "ink", dash: true });
        c.label(p.X(cx) + 6, p.Y(1 - pen(cx)) - 8, `solved: ${f2(1 - pen(cx))}`, { size: 12, tone: "code", weight: 700 });
      }
      c.text(14, 322, `${e.value}: λ = ${lam.toExponential(1)} per cost token`, { size: 13, mono: true, weight: 700, tone: s === 3 ? "predict" : "ink" });
      if (s >= 4) c.text(14, 346, "all-pass and all-fail groups: no penalty at all", { size: 12.5, tone: "take" });
    };
  };

  // ============================================================ DOES IT WORK?
  D["rl-curve"] = (fig, k) => {
    const c = k.canvas(W, H);
    const R = [["low", 19.6, 43.6], ["high", 29.9, 51.2], ["max", 38.0, 56.6]];   // §3.4.3
    return (s) => {
      k0 = k; c.clear();
      const focus = { 2: ["max"], 3: ["low"], 4: ["max"], 5: ["low", "max"] }[s] || [];
      c.text(10, 16, "DeepSWE pass@1 · grey: step 0 (SFT) · green: end of RL", { size: 12.5, tone: "muted" });
      c.bars({ x: 10, y: 28, w: 620, rowH: 56, labelW: 80, max: 60, tones: ["muted", "code"], fmt: (x) => `${x.toFixed(1)}%`,
        rows: R.map(([l, a, b]) => ({ label: l, values: [a, b], hl: focus.includes(l), dim: focus.length > 0 && !focus.includes(l) })) });
      if (s === 1) c.box({ x: 10, y: 220, w: 620, h: 44, label: "113 tasks × 8 attempts, at every checkpoint", tone: "muted", hl: true, size: 13 });
      if (s === 3) c.box({ x: 10, y: 220, w: 620, h: 44, label: "low: +24.0 points, more than double", tone: "code", hl: true, size: 13 });
      if (s === 4) c.box({ x: 10, y: 220, w: 620, h: 44, label: "to step 600 at max: +10.3 points, −17% tokens", tone: "predict", hl: true, size: 13 });
      if (s >= 5) c.box({ x: 10, y: 220, w: 620, h: 44, label: "final low 43.6% > step-0 max 38.0%, with 33% fewer tokens", tone: "code", hl: true, size: 13 });
    };
  };

  D["vs-base"] = (fig, k) => {
    const c = k.canvas(W, H);
    // Table 6: INTELLECT-4 minus DeepSeek-V4-Flash-0731, percentage-point suites
    const R = [["GameDevBench", 58.1, 44.7], ["ProgramBench", 16.5, 6.5], ["AutomationBench", 74.5, 65.3], ["APEX-Agents 1.1", 64.3, 55.3],
      ["PI-OfficeQA v2", 76.3, 70.8], ["GDP.pdf 1.0", 16.3, 11.0], ["HLE-Diamond", 68.3, 63.9], ["DeepSWE 1.1", 58.0, 54.4],
      ["PI-AutomationBench", 89.5, 86.9], ["EnterpriseOps-Gym", 45.0, 42.7], ["SWE-sweep", 2.35, 0.47], ["Terminal-Bench 2.1", 81.0, 82.7]];
    return (s) => {
      k0 = k; c.clear();
      const focus = { 3: ["Terminal-Bench 2.1"], 4: ["GameDevBench", "ProgramBench"] }[s] || [];
      if (s === 1) { c.box({ x: 60, y: 120, w: 520, h: 70, label: "same base: DeepSeek-V4-Flash-Base", sub: "DeepSeek's recipe vs Prime Intellect's", tone: "muted", hl: true }); return; }
      lolli(c, { x: 10, y: 6, w: 620, labelW: 160, rowH: 24, lo: -4, hi: 16, base: 0, ticks: [-4, 0, 4, 8, 12, 16], labelSize: 12, fmt: (x) => sg(x, 1),
        rows: R.map(([l, a, b]) => ({ label: l, v: +(a - b).toFixed(2), tone: a - b >= 0 ? "code" : "bad", hl: focus.includes(l), dim: focus.length > 0 && !focus.includes(l) })) });
      c.text(10, 330, "points, INTELLECT-4 minus DeepSeek-V4-Flash-0731", { size: 12, tone: "muted" });
      if (s >= 5) c.text(626, 350, "different harnesses (§4.1)", { size: 12.5, anchor: "end", tone: "predict", weight: 700 });
    };
  };

  D["harness"] = (fig, k) => {
    const c = k.canvas(W, H);
    const P = [["Prime Agent", 0.067, 71.6, "code"], ["Claude Code", 0.192, 66.7, "paper"], ["Pi", 0.054, 63.0, "bridge"]];   // Fig. 14
    return (s) => {
      k0 = k; c.clear();
      const p = c.plot({ x: 0, y: 0, w: 640, h: 340, series: [], xmin: 0.04, xmax: 0.21, ymin: 61, ymax: 73, xlabel: "mean cached episode cost ($)", ylabel: "pass rate (%)" });
      P.forEach(([l, x, y, t], i) => {
        if (s < 2 + i && s !== 1) return;
        if (s === 1) return;
        const on = s === 2 + i;
        c.dot(p.X(x), p.Y(y), { r: on ? 9 : 6, tone: t });
        c.label(x > 0.15 ? p.X(x) - 12 : p.X(x) + 12, p.Y(y) + 5, `${l}: ${y.toFixed(1)}% at $${x}`, { size: 12.5, tone: t, weight: on ? 700 : 400, anchor: x > 0.15 ? "end" : "start" });
      });
      if (s === 1) c.box({ x: 150, y: 120, w: 400, h: 60, label: "same INTELLECT-4 weights", sub: "Terminal-Bench subset", tone: "muted", hl: true });
      if (s >= 5) c.box({ x: 330, y: 230, w: 290, h: 40, label: "+4.9 to +8.6 points over the others", tone: "code", hl: true, size: 12.5 });
    };
  };

  // ============================================================ YOUR MOVE
  D["code"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["IcePop + score centering", "trainer/rl/loss.py", "code"],
        ["GRPO + length penalty", "orchestrator/algo/grpo.py", "code"],
        ["Router replay", "inference/vllm/routes_in_kv.py", "code"],
        ["Recipes", "recipes/intellect-4/rl.toml", "code"],
        ["SFT data · RL tasksets", "not released", "bad"],
      ], s, { rowH: 68, split: 280, mono: true });
    };
  };

  D["reviewer"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["How much did RL add overall?", "only DeepSWE has a before/after", "predict"],
        ["Model or harness?", "each runs in its own harness", "bad"],
        ["Which scores count?", "best of published/own · audited variants", "predict"],
        ["Do the stability tricks matter?", "no ablation numbers", "bad"],
        ["Steelman", "open weights + code · same-base control", "code"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["GRPO, no std, drop flat groups", "copy now · a few lines", "code"],
        ["Loss masks, append-only rendering", "copy now · 64 vs 77 samples", "code"],
        ["IcePop + score centering", "when async · KL < 0.007", "predict"],
        ["Router replay", "MoE only · −60% KL", "muted"],
        ["Per-effort length penalty", "later · fit λ to your SFT model", "predict"],
      ], s, { rowH: 68, split: 320 });
    };
  };
})();
