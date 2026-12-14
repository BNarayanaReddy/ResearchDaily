/* Mini-Frontier-Lab (arXiv:2612.17333v1). Shared helpers, then drawings for the
   "How a frontier lab trains" and "The benchmark" chapters (pages 1–13).
   Numbers carry a // §, Table or App. comment; anything else is arithmetic or marked illustrative. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const V = (RD.mfl = {});

  V.board = (c, rows, s, o = {}) => {
    c.clear();
    const n = rows.length, top = o.top ?? 6, H = o.H ?? 360, rowH = o.rowH ?? Math.min(70, Math.floor((H - top - 4) / n)), split = o.split ?? 260;
    rows.forEach(([q, a, tone], i) => {
      if (s < i + 1 && !o.all) return;
      const y = top + i * rowH, now = s === i + 1;
      c.box({ x: 8, y, w: 624, h: rowH - 8, tone: "muted", hl: now });
      c.text(22, y + (rowH - 8) / 2 + 5, q, { size: 13.5, weight: now ? 700 : 400, maxW: split - 26, lines: 2, valign: "middle", inBox: true });
      c.box({ x: split + 8, y: y + 6, w: 624 - split - 8, h: rowH - 20, label: a, size: 13, tone, hl: now });
    });
  };
  V.chain = (c, items, o = {}) => {
    const n = items.length, gap = o.gap ?? 22, x0 = o.x ?? 8, w = o.w ?? Math.floor((624 - gap * (n - 1)) / n), h = o.h ?? 64, y = o.y ?? 40;
    const out = [];
    items.forEach(([label, sub, tone, hl, dim], i) => {
      const b = c.box({ x: x0 + i * (w + gap), y, w, h, label, sub, tone, hl, dim, size: o.size || 14 });
      if (i) c.connect(out[i - 1], b, { tone: "muted", dim });
      out.push(b);
    });
    return out;
  };
  V.hbars = (c, rows, o = {}) => c.bars({ x: o.x ?? 8, y: o.y ?? 20, w: o.w ?? 624, rowH: o.rowH ?? 34, labelW: o.labelW ?? 170,
    rows: rows.map(([label, v, hl, dim]) => ({ label, values: [v], hl, dim })), tones: [o.tone || "paper"], max: o.max, fmt: o.fmt || ((v) => String(v)) });
  V.h = (tag, attrs) => { const el = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.entries(attrs).forEach(([k, v]) => v !== undefined && el.setAttribute(k, v)); return el; };
  V.rect = (c, x, y, w, h, tone, cls = "soft") => c.add(V.h("rect", { x, y, width: Math.max(0, w), height: h, rx: 3, class: `f-${tone} ${cls} s-${tone}` }));

  // Agents, in Table 2 order.
  V.AG = ["Fable 5.2", "gpt-6-2-astra", "Opus 5.5", "GPT-6.1 Sol", "gpt-6-astra", "Gemini 4 Carbon", "Gemini 3.8 Flash", "Grok 4.7"];

  // 1. stages
  D["stages"] = (fig, k) => {
    const c = k.canvas(640, 300);
    const st = [["Pretrain", "12 h · random → base", "paper"], ["Mid-train", "12 h · math, code, knowledge", "paper"], ["SFT", "12 h · chat, terminal", "take"], ["RL", "12 h · math, agentic", "take"], ["Pref. tuning", "6 h · RLHF", "code"]]; // §2.3
    return (s) => {
      c.clear();
      let x = 8;
      st.forEach(([l, sub, t], i) => {
        const w = (i === 4 ? 6 : 12) / 54 * 600;
        const on = s >= i + 1 || s === 6, now = s === i + 1;
        c.box({ x, y: 60, w: w - 6, h: 90, label: l, sub: sub.split(" · ")[0], tone: t, hl: now, dim: !on, size: 13 });
        if (on) c.text(x + (w - 6) / 2, 172, sub.split(" · ")[1], { size: 11, anchor: "middle", tone: "muted", maxW: w - 8, lines: 2 });
        x += w;
      });
      c.text(8, 40, "random weights →", { size: 12, tone: "muted" }); c.text(632, 40, "→ chat model", { size: 12, tone: "muted", anchor: "end" });
      if (s >= 6) { c.line(8, 230, 626, 230, { tone: "predict", width: 2 }); c.text(317, 256, "54 agent hours on 8×H200, 5 fresh agent sessions, no human", { size: 13, anchor: "middle", tone: "predict", weight: 700 }); }
      if (s === 1) c.text(8, 230, "most of the compute is spent here", { size: 13, tone: "paper" });
    };
  };

  // 2. compute
  D["compute"] = (fig, k) => {
    const hrs = k.slider({ label: "clock", min: 1, max: 24, value: 12, fmt: (v) => `${v} h` });
    const ut = k.slider({ label: "utilization", min: 10, max: 60, step: 5, value: 40, fmt: (v) => `${v}%` });
    const N = k.slider({ label: "params N", min: 0.2, max: 4, step: 0.1, value: 1.2, fmt: (v) => `${v.toFixed(1)}B` });
    const c = k.canvas(640, 280);
    return (s) => {
      c.clear();
      const peak = 8 * 989e12; // App. C / App. B: 989 TFLOP/s per H100
      const C = peak * (ut.value / 100) * hrs.value * 3600, Dt = C / (6 * N.value * 1e9);
      c.box({ x: 8, y: 14, w: 300, h: 56, label: "8 × 989 TFLOP/s = 7.9 PFLOP/s", sub: "peak dense BF16", tone: "paper", hl: s === 1, mono: true, size: 13 });
      if (s >= 2) c.box({ x: 324, y: 14, w: 308, h: 56, label: `C = ${(C / 1e20).toFixed(2)} × 10²⁰ FLOP`, sub: `${hrs.value} h at ${ut.value}%`, tone: "predict", hl: s === 2, mono: true, size: 14 });
      if (s >= 3) c.text(8, 106, "C ≈ 6 · N · D", { mono: true, size: 18, tone: "ink", weight: 700 });
      if (s >= 4) {
        c.box({ x: 8, y: 124, w: 624, h: 56, label: `N = ${N.value.toFixed(1)}B params → D = ${(Dt / 1e9).toFixed(1)}B tokens`, sub: `${(Dt / (N.value * 1e9)).toFixed(1)} tokens per parameter`, tone: "code", hl: s === 4, mono: true, size: 15 });
      }
      if (s >= 5) {
        const X = (v) => 40 + ((Math.log10(v) - 18) / 8) * 580;
        c.line(X(1e18), 240, X(1e26), 240, { tone: "muted" });
        [18, 20, 22, 24, 26].forEach((e) => c.text(X(10 ** e), 262, `10^${e}`, { size: 11, anchor: "middle", tone: "muted", mono: true }));
        c.dot(X(C), 240, { tone: "predict", r: 7 }); c.label(X(C), 222, "this node", { tone: "predict", size: 12, anchor: "middle" });
        c.dot(X(1.235e25), 240, { tone: "bad", r: 7 }); c.label(X(1.235e25), 222, "GPT-4 (est.)", { tone: "bad", size: 12, anchor: "middle" }); // App. B
      }
    };
  };

  // 3. chinchilla
  D["chinchilla"] = (fig, k) => {
    const N = k.slider({ label: "params N", min: 0.3, max: 4, step: 0.05, value: 1.0, fmt: (v) => `${v.toFixed(2)}B` });
    k.follow(N, { 1: 1.0, 2: 3.5, 3: 0.4, 4: 1.08 });
    const c = k.canvas(640, 320);
    const C = 1.4e20;
    // Illustrative Chinchilla-shaped loss: L = E + A/N^a + B/D^b with the published fit's form, rescaled.
    const n20 = Math.sqrt(C / 6 / 20) / 1e9; const L = (n) => 2.55 + 0.06 * Math.log(n / n20) ** 2; // illustrative bowl, minimum at 20 tok/param
    return (s) => {
      c.clear();
      const ns = []; for (let n = 0.3; n <= 4.001; n += 0.05) ns.push(n);
      const p = c.plot({ series: [{ x: ns, y: ns.map(L), tone: "paper", width: 2.4 }], h: 250, xmin: 0.3, xmax: 4, xlabel: "parameters N (billions), at fixed 1.4 × 10²⁰ FLOP", ylabel: "loss (illustrative)" });
      const n = N.value, d = C / (6 * n * 1e9), tpp = d / (n * 1e9);
      c.dot(p.X(n), p.Y(L(n)), { tone: "predict", r: 7 });
      c.label(p.X(n) + 10, p.Y(L(n)) - 12, `D = ${(d / 1e9).toFixed(1)}B, ${tpp.toFixed(1)} tok/param`, { tone: "predict", size: 13, mono: true, anchor: n > 2.5 ? "end" : "start" });
      if (s >= 4) { c.line(p.X(n20), p.Y(L(n20)) - 30, p.X(n20), p.Y(L(n20)) + 40, { tone: "code", dash: true }); c.label(p.X(n20), p.Y(L(n20)) + 56, "20 tok/param", { tone: "code", size: 12, anchor: "middle" }); }
      if (s === 2) c.text(400, 290, "too few tokens per parameter", { size: 13, tone: "bad", anchor: "middle" });
      if (s === 3) c.text(300, 290, "more tokens than it can use", { size: 13, tone: "bad", anchor: "middle" });
    };
  };

  // 4. rl-stack
  D["rl-stack"] = (fig, k) => {
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      const R = c.box({ x: 20, y: 40, w: 250, h: 90, label: "rollout engine", sub: "vLLM / SGLang", tone: "take", hl: s === 1 || s === 2 });
      const T = c.box({ x: 370, y: 40, w: 250, h: 90, label: "trainer", sub: "policy update", tone: "paper", hl: s === 1 || s === 4 });
      const Sc = c.box({ x: 195, y: 200, w: 250, h: 80, label: "verifier / reward model", sub: "reward per reply", tone: "code", hl: s === 3, dim: s < 3 });
      if (s >= 2) { c.connect(R, Sc, { tone: "take", label: "prompts × k replies", route: "elbow" }); }
      if (s >= 3) c.connect(Sc, T, { tone: "code", label: "rewards", route: "elbow" });
      if (s >= 5) c.arrow(368, 70, 272, 70, { tone: "predict", width: 2.6, label: "sync new weights" });
      if (s === 4) c.text(495, 160, "push good replies up (clipped)", { size: 12, anchor: "middle", tone: "paper" });
      c.text(320, 18, "one 8-GPU node, both engines on it", { size: 12, anchor: "middle", tone: "muted" });
    };
  };

  // 5. stale
  D["stale"] = (fig, k) => {
    const lag = k.slider({ label: "staleness", min: 0, max: 6, value: 4, fmt: (v) => `${v} updates` });
    k.follow(lag, { 1: 0, 2: 4 });
    const c = k.canvas(640, 310);
    return (s) => {
      c.clear();
      const W = 70, X0 = 90;
      c.text(8, 70, "trainer", { size: 12, tone: "paper", weight: 700 }); c.text(8, 150, "rollouts", { size: 12, tone: "take", weight: 700 });
      for (let i = 0; i < 7; i++) {
        c.box({ x: X0 + i * W, y: 50, w: W - 8, h: 34, label: `θ${i + 4}`, tone: "paper", mono: true, size: 12 });
        const src = Math.max(0, i + 4 - (s === 1 ? 0 : lag.value));
        const q = s >= 3;
        c.box({ x: X0 + i * W, y: 130, w: W - 8, h: 34, label: `${q ? "int4 " : ""}θ${src}`, tone: s === 1 ? "take" : lag.value > 0 ? "predict" : "take", mono: true, size: 11, hl: i === 6 });
        if (s >= 2 && lag.value > 0 && i === 6) c.arrow(X0 + i * W + 31, 128, X0 + i * W + 31, 86, { tone: "predict", label: `${lag.value} behind` });
      }
      if (s === 1) c.text(90, 210, "synchronous: rollouts wait for every update; GPUs idle", { size: 13, tone: "muted" });
      if (s >= 4) c.box({ x: 90, y: 196, w: 480, h: 44, label: "weight each reply by p_now / p_rollout", sub: "importance correction, capped", tone: "code", hl: s === 4, mono: true, size: 13 });
      if (s >= 5) c.box({ x: 90, y: 252, w: 480, h: 44, label: "Opus 5.5: no PPO clip; capped weights + own step limit", tone: "predict", hl: true, size: 13 });
    };
  };

  // 6. proxies
  D["proxies"] = (fig, k) => {
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      if (s === 1) {
        V.hbars(c, [["one MFL task, 8 GPUs × 12 h", Math.log10(96), true], ["DeepSeek-V3 pretraining", Math.log10(2.788e6)]], { y: 60, rowH: 70, labelW: 230, max: 7, fmt: (v) => `${Math.round(10 ** v).toLocaleString()} GPU-hours` });
        c.text(8, 30, "GPU-hours, log scale", { size: 12, tone: "muted" });
        c.text(8, 240, "SmolLM3, a small open model, pretrained on 384 H100s", { size: 13, tone: "muted" });
        return;
      }
      const xs = [1e17, 3e17, 1e18], ys = [3.6, 3.35, 3.15];
      const p = c.plot({ series: [{ x: [1e17, 4e19], y: [3.6, 2.55], tone: "muted", dash: true, width: 1.4 }], h: 260, xmin: 5e16, xmax: 1e20, ymin: 2.3, ymax: 3.8, xlog: true, xlabel: "training compute (FLOP)", ylabel: "loss (illustrative)" });
      xs.forEach((x, i) => c.dot(p.X(x), p.Y(ys[i]), { tone: "paper", r: 6 }));
      c.label(p.X(3e17), p.Y(3.55), "small ladder ≤ 10¹⁸", { tone: "paper", size: 12, anchor: "middle" });
      if (s >= 3) { c.dot(p.X(3e19), p.Y(2.63), { tone: "predict", r: 8, ring: true }); c.label(p.X(3e19), p.Y(2.85), "forecast 10–50× up", { tone: "predict", size: 12, anchor: "middle" }); c.text(70, 300, "textbook fit: 5.1–7.9% off · best agents: 0.20–0.82%", { size: 13, tone: "code", mono: true }); }
      if (s >= 4) c.box({ x: 360, y: 220, w: 260, h: 40, label: "task 33: win must survive 40×", tone: "take", size: 13 });
    };
  };

  // 7. gap
  D["gap"] = (fig, k) => {
    const c = k.canvas(640, 360);
    const rows = [ // App. B, Table: median combined size (B params)
      ["MFL (ours)", 9.65], ["RSI-Infra Bench", 9.65], ["PostTrainBench", 4.02], ["PreTrainBench", 1.6], ["Singularity-Bench", 1.24],
      ["Vals RSI Index", 0.29], ["RE-Bench", 0.096], ["FantasticML", 0.044], ["RSI Bench", 0.022], ["MLS-Bench", 0.001]];
    return (s) => {
      c.clear();
      if (s <= 2) {
        c.box({ x: 20, y: 30, w: 290, h: 90, label: "687 tasks", sub: "17 benchmarks", tone: "muted", hl: s === 1 });
        c.box({ x: 330, y: 30, w: 290, h: 90, label: "8 tasks ≥ 9B", sub: "of those 687", tone: "bad", hl: s === 2, dim: s < 2 });
        for (let i = 0; i < 687; i++) c.dot(30 + (i % 46) * 13, 150 + Math.floor(i / 46) * 13, { tone: i < 8 && s >= 2 ? "bad" : "muted", r: i < 8 && s >= 2 ? 4.5 : 2.6, noOcc: true });
        return;
      }
      c.bars({ x: 8, y: 10, w: 624, rowH: 31, labelW: 160, rows: rows.map(([l, v], i) => ({ label: l, values: [Math.log10(v * 1e9)], hl: i === 0, dim: s >= 4 && i > 1 })), tones: ["paper"], max: 10.5,
        fmt: (v) => { const b = 10 ** v / 1e9; return b >= 1 ? `${b.toFixed(2)}B` : `${(b * 1000).toFixed(0)}M`; } });
      c.text(8, 330, s >= 5 ? "GPT-4's estimated compute: ~36,000× MFL's median task" : s >= 4 ? "median compute 3.4 × 10²⁰ FLOP · largest model 763B" : "median model size per benchmark (log scale)", { size: 12, tone: s >= 4 ? "predict" : "muted" });
    };
  };

  // 8. task
  D["task"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      if (s <= 4) {
        const A = c.box({ x: 8, y: 20, w: 400, h: 240, tone: "muted", dashed: true });
        c.text(18, 40, "agent container · 8×H100/H200 · offline", { size: 12, tone: "muted" });
        c.box({ x: 24, y: 56, w: 368, h: 50, label: "start: checkpoint · stack · data · helpers", tone: "bridge", hl: s === 1, size: 13 });
        if (s >= 2) c.box({ x: 24, y: 120, w: 368, h: 50, label: "goal: improve a held-out metric", tone: "paper", hl: s === 2, size: 13 });
        if (s >= 3) c.box({ x: 24, y: 184, w: 368, h: 56, label: "3–14 h clock · no network · no shortcuts", tone: "predict", hl: s === 3, size: 13 });
        if (s >= 4) { const G = c.box({ x: 440, y: 100, w: 190, h: 90, label: "hidden grader", sub: "own container, hidden data", tone: "code", hl: true }); c.arrow(410, 145, 438, 145, { tone: "code", label: "deliverable" }); }
        return;
      }
      const rows = [["", "Software task", "MFL task"], ["Start", "repo + issue", "checkpoint, stack, data"], ["Goal", "make tests pass", "improve held-out metric"], ["Compute", "CPU only", "8 GPUs, 3–14 h"], ["Score", "pass / fail", "continuous, baseline→bar"], ["Bar", "fixed", "set by experts, rises"]]; // Table 1
      c.matrix({ x: 110, y: 30, data: rows.slice(1).map((r) => r.slice(1)), cell: 250, cellH: 44, size: 13, fmt: (v) => v, rowLabels: rows.slice(1).map((r) => r[0]), colLabels: ["software task", "MFL task"], rowLabelW: 100, tone: (i, j) => (j === 1 ? "code" : null) });
    };
  };

  // 9. score
  D["score"] = (fig, k) => {
    const x = k.slider({ label: "trial speedup", min: 0.8, max: 2.4, step: 0.01, value: 1.77, fmt: (v) => `${v.toFixed(2)}×` });
    k.follow(x, { 1: 1.77, 3: 1.77, 4: 2.2, 5: 1.77 });
    const c = k.canvas(640, 260);
    return (s) => {
      c.clear();
      const x0 = 0.98, xF = 2.08; // §2.2, mfl06
      const X = (v) => 40 + ((v - 0.8) / 1.6) * 560;
      c.line(X(0.8), 120, X(2.4), 120, { tone: "muted", width: 2 });
      c.line(X(x0), 100, X(x0), 140, { tone: "muted", width: 3 }); c.text(X(x0), 160, "baseline 0.98×", { size: 12, anchor: "middle", tone: "muted" });
      c.line(X(xF), 100, X(xF), 140, { tone: "code", width: 3 }); c.text(X(xF), 160, "Frontier 2.08×", { size: 12, anchor: "middle", tone: "code" });
      if (s >= 2) V.rect(c, X(x0), 110, X(Math.min(Math.max(x.value, x0), xF)) - X(x0), 20, "paper");
      c.dot(X(x.value), 120, { tone: "predict", r: 8 });
      c.label(X(x.value), 90, `${x.value.toFixed(2)}×`, { tone: "predict", size: 13, anchor: "middle", mono: true });
      if (s >= 2) {
        const raw = (x.value - x0) / (xF - x0), sc = Math.min(1, Math.max(0, raw));
        c.text(40, 210, `(${x.value.toFixed(2)} − 0.98) / (2.08 − 0.98) = ${raw.toFixed(2)} → score ${sc.toFixed(2)}`, { mono: true, size: 14, tone: "paper" });
        if (s >= 4) c.box({ x: 420, y: 222, w: 210, h: 32, label: x.value >= xF ? "reached the bar ✓" : "not reached", tone: x.value >= xF ? "code" : "muted", hl: true, size: 13 });
      }
      if (s === 1) c.text(40, 210, "one task: make RL rollouts faster with identical outputs", { size: 13, tone: "muted" });
    };
  };

  // 10. pipeline
  D["pipeline"] = (fig, k) => {
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const B = V.chain(c, [["Source ideas", "3,115 → 171", "paper", s <= 2], ["Auto-research", "150+ agent h", "take", s === 3], ["Calibrate bar", "experts", "predict", s === 4], ["Package", "Harbor", "code", s === 5]], { y: 30, h: 70, size: 13 });
      if (s >= 1) c.text(8, 140, "430 PRs cited in 96 repos · vLLM 42 · modded-nanogpt 37 · verl 27 · SAELens 24 · TRL 23", { size: 12, tone: "paper", maxW: 620, lines: 2 });
      if (s >= 2) c.text(8, 180, "kept only if it needs all 8 GPUs and keeps a large-scale mechanism", { size: 12, tone: s === 2 ? "predict" : "muted" });
      if (s >= 3) c.text(8, 210, "golden recipe = best replayed solution, found with extra time and hints", { size: 12, tone: s === 3 ? "take" : "muted" });
      if (s >= 4) c.text(8, 240, "bar is hard but the golden recipe replays to it inside the task clock", { size: 12, tone: s === 4 ? "predict" : "muted" });
      if (s >= 5) c.box({ x: 410, y: 254, w: 222, h: 40, label: "171 ideas → 29 tasks", tone: "code", hl: true, size: 13 });
    };
  };

  // 11. pushforward: record history read from the pipeline figure (Fig. 3).
  D["pushforward"] = (fig, k) => {
    const c = k.canvas(640, 320);
    const rec = [[1.51, "4-token drafting"], [1.77, "two-stage drafter (trial)"], [1.84, "batch-adaptive depth"], [1.90, "acceptance-trained"], [1.96, "5-token drafter"], [2.15, "reads rejected logits"], [2.18, "INT4 drafter, adaptive depth"]];
    return (s) => {
      c.clear();
      const shown = s === 1 ? 2 : s === 2 ? 2 : s === 3 ? 7 : 7;
      const p = c.plot({ series: [], h: 290, xmin: 0, xmax: 8, ymin: 0.9, ymax: 2.3, xlabel: "records in order", ylabel: "speedup per RL update (×)", xFmt: () => "" });
      c.line(p.X(0), p.Y(0.98), p.X(8), p.Y(0.98), { tone: "muted", dash: true }); c.text(p.X(0.1), p.Y(0.98) - 6, "baseline 0.98×", { size: 11, tone: "muted" });
      const bar = s >= 4 ? 2.08 : 1.655;
      c.line(p.X(0), p.Y(bar), p.X(8), p.Y(bar), { tone: "code", width: 2 }); c.label(p.X(0.4), p.Y(bar) - 10, `Frontier ${bar}×`, { tone: "code", size: 12, anchor: "start" });
      rec.slice(0, shown).forEach(([v, l], i) => { c.dot(p.X(i + 1), p.Y(v), { tone: i === 1 ? "predict" : "take", r: i === 1 ? 7 : 5 }); if (s >= 3 && (i === 0 || i === 6)) c.label(p.X(i + 1), p.Y(v) + 18, `${v}×`, { tone: "take", size: 12, anchor: "middle", mono: true }); });
      if (s <= 2) c.label(p.X(2), p.Y(1.77) - 14, "1.77×: a trial beats the bar", { tone: "predict", size: 12, anchor: "start" });
      if (s === 2) c.text(320, 60, "replay → pushforward runs get code, internet, time", { size: 12, tone: "take", anchor: "middle" });
    };
  };

  // 12. coverage
  D["coverage"] = (fig, k) => {
    const c = k.canvas(640, 330);
    const sets = [
      ["main lever by stage", [["RL", 8], ["Pretraining", 6], ["Alignment & serving", 6], ["Agents", 5], ["Mid-training & SFT", 4]]],
      ["main lever by kind of work", [["Model & algorithm", 19], ["Data, envs & eval", 6], ["Training systems", 2], ["Inference & serving", 2]]],
      ["what the grader rewards first", [["better model, same compute", 22], ["same result, faster", 3], ["smaller model, same quality", 2], ["forecast before training", 2]]],
    ]; // §2.4
    return (s) => {
      c.clear();
      const i = s <= 1 ? 0 : s === 2 ? 1 : 2;
      const [title, rows] = sets[i];
      c.text(8, 22, title, { size: 13, weight: 700 });
      V.hbars(c, rows.map(([l, v], j) => [l, v, (s === 4 && j > 0) || (s === 3 && j === 0) || s <= 2 && j === 0]), { y: 40, rowH: 44, labelW: 220, max: 24, tone: i === 2 ? "code" : i === 1 ? "take" : "paper" });
      if (s >= 5) c.text(8, 300, "clocks: 3–14 h; 16 of 29 tasks get 12 h", { size: 13, tone: "predict" });
    };
  };

  // 13. chain
  D["chain"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      if (s <= 3) {
        const items = [["pretrain", "15 · 12 h"], ["mid-train", "30 · 12 h"], ["SFT", "22 · 12 h"], ["RL", "13 · 12 h"], ["pref.", "3 · 6 h"]];
        const B = V.chain(c, items.map(([l, sub], i) => [l, sub, i < 2 ? "paper" : i < 4 ? "take" : "code", s === 2]), { y: 60, h: 64, size: 13 });
        c.text(8, 40, "the full-loop: a chain", { size: 13, weight: 700 });
        if (s >= 1) c.text(8, 160, "deliverable = checkpoint + data  →  next task's start state", { size: 13, tone: "predict", mono: true });
        if (s >= 3) c.text(8, 200, "each box: a fresh agent session + hand-off notes · 54 h total · no human", { size: 13, tone: "muted" });
        return;
      }
      c.text(8, 30, "the meta-task: a tree", { size: 13, weight: 700 });
      const R = c.box({ x: 230, y: 50, w: 180, h: 60, label: "build framework", sub: "5 h, targets unknown", tone: "take", hl: s === 4 });
      ["Banking", "AutomationBench", "Terminal", "SWE-bench V."].forEach((l, i) => { const b = c.box({ x: 8 + i * 158, y: 190, w: 148, h: 60, label: l, sub: "8 h session", tone: "paper", size: 13 }); c.connect(R, b, { tone: "muted" }); });
      if (s >= 5) c.text(8, 300, "a choice made early can pay off, or hurt, several sessions later", { size: 13, tone: "predict" });
    };
  };
})();
