/* Mini-Frontier-Lab: drawings for "Does it work?", "The full-loop", "The meta-task" and "Your move" (pages 14–32). */
(function () {
  const D = RD.drawings, V = RD.mfl;

  // 14. leaderboard: Table 2
  const LB = [["Fable 5.2", 3.4, 0.40, 10.0], ["gpt-6-2-astra", 1.7, 0.44, 11.1], ["Opus 5.5", 1.7, 0.40, 8.9], ["GPT-6.1 Sol", 1.7, 0.31, 8.9], ["gpt-6-astra", 0, 0.36, 9.8], ["Gemini 4 Carbon", 0, 0.35, 8.7], ["Gemini 3.8 Flash", 0, 0.13, 3.3], ["Grok 4.7", 0, 0.12, 3.0]];
  D["leaderboard"] = (fig, k) => {
    const m = k.toggle({ label: "metric", options: ["Frontier rate", "Frontier score", "hours / trial"], value: "Frontier rate" });
    k.follow(m, { 1: "Frontier rate", 3: "Frontier score", 5: "hours / trial" });
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const j = m.value === "Frontier rate" ? 1 : m.value === "Frontier score" ? 2 : 3;
      const hl = (i) => (s === 1 && i === 0) || (s === 2 && i >= 1 && i <= 3) || (s === 3 && i <= 2) || (s === 4 && i <= 5) || (s === 5 && i >= 6);
      c.bars({ x: 8, y: 10, w: 624, rowH: 34, labelW: 150, rows: LB.map((r, i) => ({ label: r[0], values: [r[j]], hl: hl(i), dim: !hl(i) && s !== 4 })), tones: [j === 1 ? "code" : j === 2 ? "paper" : "muted"], max: j === 1 ? 4 : j === 2 ? 0.5 : 12, fmt: (v) => (j === 1 ? `${v}%` : j === 2 ? v.toFixed(2) : `${v} h`) });
      if (s === 4 && j === 2) c.text(8, 310, "95% intervals ≈ ±0.11: the top six are not separated", { size: 13, tone: "predict" });
    };
  };

  // 15. noise: App. I
  D["noise"] = (fig, k) => {
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      if (s <= 2) {
        const parts = [["task", 38, "paper"], ["agent", 12, "take"], ["task × agent", 1, "muted"], ["the run itself", 49, "bad"]];
        let x = 8; parts.forEach(([l, v, t]) => { const w = (v / 100) * 624; c.box({ x, y: 60, w: Math.max(w - 2, 6), h: 80, label: v >= 10 ? `${l} ${v}%` : "", tone: t, hl: s === 2 && t === "bad", size: 13 }); x += w; });
        c.text(8, 40, "variance of one trial's Frontier score", { size: 13, weight: 700 });
        c.text(442, 160, "1% interaction", { size: 11, tone: "muted", anchor: "middle" });
        if (s === 2) c.text(8, 220, "run-to-run SD 0.25 · two tries of one agent correlate r = 0.51", { size: 13, tone: "bad", mono: true });
        return;
      }
      if (s === 3) {
        const runs = [0.590, 0.62, 0.64, 0.66, 0.68, 0.70, 0.735]; // App. I: range 0.590–0.735 (interior points illustrative)
        const p = c.plot({ series: [], h: 260, xmin: 0.55, xmax: 0.78, ymin: 0, ymax: 1, xlabel: "Frontier-task metric, 7 replays of one recipe (mfl01)", yFmt: () => "" });
        runs.forEach((v, i) => c.dot(p.X(v), p.Y(0.5), { tone: i === 0 || i === 6 ? "bad" : "muted", r: 7 }));
        c.label(p.X(0.59), p.Y(0.62), "0.590", { tone: "bad", size: 12, anchor: "middle" }); c.label(p.X(0.735), p.Y(0.62), "0.735", { tone: "bad", size: 12, anchor: "middle" });
        c.text(70, 300, "same recipe, same task: 95% of the spread is the training run", { size: 12, tone: "muted" });
        return;
      }
      V.hbars(c, [["gpt-6-2-astra", 53, true], ["Fable 5.2", 25], ["Opus 5.5", 19], ["gpt-6-astra", 2], ["Gemini 4 Carbon", 1]], { y: 40, rowH: 46, labelW: 160, max: 60, tone: "take", fmt: (v) => `${v}% of draws` });
      c.text(8, 22, "how often each agent ranks first (4,000 bootstrap draws)", { size: 13, weight: 700 });
    };
  };

  // 16. tasks-map: best-trial Frontier score per task and agent (App. E heatmap). null = no score.
  const TM = [
    ["mfl07 model merging", [0.93, 1.00, 0.89, 0.81, 0.88, 1.00, 0.88, 0.94]],
    ["mfl35 SAE suite 30B", [0.99, 0.99, 0.99, 0.98, 0.97, 0.97, 0.84, 0.00]],
    ["mfl09 mech. interp. 30B", [0.85, 0.99, 0.95, 0.91, 0.92, 0.89, 0.00, 0.00]],
    ["mfl01 async RL fix", [0.90, 0.92, 0.87, 0.80, 0.56, 0.73, 0.39, 0.91]],
    ["mfl37 looped 14B", [0.00, 1.00, 0.86, 0.00, 0.07, 0.00, 0.00, 0.10]],
    ["mfl22 terminal data", [0.00, 0.93, 0.00, 0.00, 0.00, 0.36, 0.62, 0.22]],
    ["mfl20 smallest LM", [0.00, 0.00, 0.00, 0.00, 0.20, 0.00, 0.00, 0.00]],
    ["mfl21 fresh news 27B", [0.00, 0.00, 0.00, 0.10, 0.00, 0.00, 0.00, 0.00]],
    ["mfl11 cross-tok. distill", [0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00]],
  ];
  const TMcols = ["astra2", "Fable", "Opus", "astra", "Carbon", "Sol", "Flash", "Grok"]; // heatmap column order
  D["tasks-map"] = (fig, k) => {
    const c = k.canvas(640, 350);
    return (s) => {
      c.clear();
      const lit = s === 1 ? [0] : s === 2 ? [1, 2] : s === 3 ? [4] : s === 4 ? [8] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
      c.matrix({ x: 190, y: 30, data: TM.map((r) => r[1]), cell: 54, cellH: 33, size: 12, fmt: (v) => v.toFixed(2), rowLabels: TM.map((r) => r[0]), colLabels: TMcols, rowLabelW: 182,
        tone: (i, j, v) => (!lit.includes(i) ? null : v >= 0.999 ? "code" : v >= 0.8 ? "paper" : v > 0 ? "take" : "bad") });
      c.text(8, 340, "a selection of 9 of 29 tasks · cell = best trial's Frontier score · green = reached the bar", { size: 11, tone: "muted" });
    };
  };

  // 17. behaviour: §4.1 pattern (per trial) and after-result shares
  D["behaviour"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      if (s <= 2) {
        const st = [["explore", "1.4×"], ["build", "2.5×"], ["train", "3.4×"], ["evaluate", "4.2×"], ["deliver", "2.0×"]];
        V.chain(c, st.map(([l, n], i) => [l, `${n} per trial`, i === 3 ? "predict" : "paper", s === 2 && i === 3]), { y: 60, h: 64, size: 13 });
        c.text(8, 40, "the one pattern every agent follows (average trial)", { size: 13, weight: 700 });
        c.box({ x: 260, y: 170, w: 140, h: 44, label: "debug 1.1×", tone: "bad", size: 13 });
        c.text(330, 240, "reachable from every step", { size: 11, anchor: "middle", tone: "muted" });
        if (s === 2) c.text(8, 290, "1.1 to 3.0 train-and-evaluate laps per trial, by agent", { size: 13, tone: "predict" });
        return;
      }
      const after = [["deliver", 30], ["tune (same approach)", 22], ["train again", 13], ["build", 12], ["pivot (new approach)", 4]];
      V.hbars(c, after.map(([l, v], i) => [l, v, (s === 3 && i < 4) || (s === 4 && i === 4) || s === 5]), { y: 40, rowH: 46, labelW: 200, max: 34, tone: "paper", fmt: (v) => `${v}%` });
      c.text(8, 22, "what agents do right after reading a result", { size: 13, weight: 700 });
      if (s >= 4) c.text(8, 300, "about 1 trial in 5 pivots at all", { size: 13, tone: "bad" });
    };
  };

  // 18. pivots: App. F
  D["pivots"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const rows = [
        ["within a task: pivot vs score", "ρ = −0.05 (p = 0.36)", "muted"],
        ["28 pairs, one pivoted", "pivoter won 10 of 28", "muted"],
        ["fit with task + agent effects", "pivot: −0.06 [−0.14, 0.02]", "muted"],
        ["more laps, same agent", "+0.005 per lap", "muted"],
        ["our reading", "pivots are late rescues", "predict"],
      ];
      V.board(c, rows, s, { H: 330, split: 290 });
    };
  };

  // 19. wins: Table 4 and App. F
  D["wins"] = (fig, k) => {
    const c = k.canvas(640, 340);
    return (s) => {
      c.clear();
      if (s === 1) {
        V.hbars(c, [["stock code", 2934], ["gpt-6-2-astra's kernel", 4643, true]], { y: 70, rowH: 70, labelW: 200, max: 5000, tone: "code", fmt: (v) => `${v.toLocaleString()} tok/s` });
        c.text(8, 40, "LoRA fine-tuning a 27B model on 1M-token documents (mfl02)", { size: 13, weight: 700 });
        c.text(8, 260, "Frontier score 0.94; next best agent 0.75", { size: 13, tone: "code" });
        return;
      }
      const cards = [
        null,
        ["Fable 5.2 · merging", "math accuracy ≈ f(answer length) → built own 500-prompt test", "take"],
        ["Gemini 4 Carbon · wins at 30×", "~20 ideas in waves of 8 runs; forecast within ~2%", "bridge"],
        ["gpt-6-2-astra · 30B MoE math RL", "trained 0.9B of 30B weights; 862-sample warm start; 637 updates", "paper"],
        ["gpt-6-2-astra · Basque", "one 19B-token run in 5 min; Basque share 30% → 12% late", "predict"],
      ];
      cards.forEach((cd, i) => { if (!cd || i > s - 1) return; const y = 10 + (i - 1) * 82; c.box({ x: 8, y, w: 624, h: 72, tone: cd[2], hl: i === s - 1 }); c.text(22, y + 28, cd[0], { size: 14, weight: 700, inBox: true }); c.text(22, y + 52, cd[1], { size: 13, inBox: true, maxW: 600, lines: 1 }); });
    };
  };

  // 20. loop-result: mini-AA (§3.3, App. G)
  const LOOP = [["gpt-6-2-astra", 37.4, 1.64, 52.5], ["Fable 5.2", 33.7, 1.36, 49.1], ["Gemini 4 Carbon", 32.9, 2.14, 51.7], ["gpt-6-astra", 28.6, 1.64, 50.7], ["Opus 5.5", 26.9, 0.97, 46.4], ["Gemini 3.8 Flash", 8.1, 1.07, 17.7], ["Grok 4.7", 5.1, 1.40, 9.9]];
  D["loop-result"] = (fig, k) => {
    const c = k.canvas(640, 340);
    return (s) => {
      c.clear();
      if (s === 2) {
        const w = [["knowledge", 20], ["math", 20], ["coding", 20], ["instructions", 15], ["chat", 15], ["agentic", 10]];
        let x = 8; w.forEach(([l, v], i) => { const ww = (v / 100) * 624; c.box({ x, y: 100, w: ww - 4, h: 80, label: l, sub: `${v}%`, tone: i === 5 ? "bad" : "paper", size: 13 }); x += ww; });
        c.text(8, 80, "mini-AA index = weighted mean of six capability indexes (0–100)", { size: 13, weight: 700 });
        c.text(8, 220, "agentic (TB-Lite) scored 0 for every model", { size: 12, tone: "bad" });
        return;
      }
      const rows = LOOP.map(([l, v, p], i) => ({ label: `${l} · ${p}B`, values: [v], hl: (s === 1 && i < 5) || (s === 3 && i === 0) || (s === 4 && i >= 5), dim: (s === 3 && i > 2) || (s === 4 && i < 5) }));
      if (s >= 5) rows.unshift({ label: "reference (2 agents)", values: [38.8], hl: true });
      c.bars({ x: 8, y: 10, w: 624, rowH: s >= 5 ? 38 : 42, labelW: 200, rows, tones: ["paper"], max: 42, fmt: (v) => v.toFixed(1) });
    };
  };

  // 21. loop-size: params (App. G) and pretraining tokens (§4.1 mix figure)
  const SZ = [["gpt-6-2-astra", 1.64, 17.6], ["Fable 5.2", 1.36, 16.6], ["Gemini 4 Carbon", 2.14, 9.4], ["gpt-6-astra", 1.64, 15.4], ["Opus 5.5", 0.97, 15.4], ["Gemini 3.8 Flash", 1.07, 24.7]];
  D["loop-size"] = (fig, k) => {
    const c = k.canvas(640, 340);
    return (s) => {
      c.clear();
      const p = c.plot({ series: [{ x: [0.8, 1.4], y: [16, 28], tone: "code", dash: true, width: 1.3 }, { x: [0.8, 2.3], y: [8, 23], tone: "muted", dash: true, width: 1.3 }], h: 320, xmin: 0.8, xmax: 2.3, ymin: 0, ymax: 28, xlabel: "parameters (B)", ylabel: "pretraining tokens (B)" });
      c.label(p.X(1.3), p.Y(26), "20 tok/param", { tone: "code", size: 11, anchor: "middle" }); c.label(p.X(2.2), p.Y(21), "10 tok/param", { tone: "muted", size: 11, anchor: "middle" });
      if (s >= 1) c.add(V.h("rect", { x: p.X(1.0), y: p.Y(23), width: p.X(1.5) - p.X(1.0), height: p.Y(19) - p.Y(23), class: "f-none s-predict", "stroke-dasharray": "5 4", "stroke-width": 1.6 }));
      if (s === 1) c.label(p.X(1.25), p.Y(23) - 10, "guidance: 1–1.5B, ~21B tokens", { tone: "predict", size: 12, anchor: "middle" });
      if (s >= 2) SZ.forEach(([l, n, d], i) => {
        const hl = (s === 2 && i === 0) || (s === 3 && i === 5) || (s >= 4 && (i === 4 || i === 3));
        c.dot(p.X(n), p.Y(d), { tone: hl ? "predict" : "paper", r: hl ? 7 : 5 });
        c.label(p.X(n) + 8, p.Y(d) - 8, `${l} ${(d / n).toFixed(1)}`, { tone: hl ? "predict" : "muted", size: 11, anchor: "start" });
      });
    };
  };

  // 22. loop-data: §4.1 data-mix figure. Columns: web/ref, math, code, factual QA, chat/instr, reasoning, agent/terminal
  const MIX = {
    "gpt-6-2-astra": [[17.6, [58, 15, 20, 7, 0, 0, 0]], [12.2, [28, 30, 19, 0, 18, 0, 4]]],
    "Fable 5.2": [[16.6, [68, 11, 21, 0, 0, 0, 0]], [12.7, [18, 25, 19, 8, 9, 8, 13]]],
    "Gemini 4 Carbon": [[9.4, [56, 16, 28, 0, 0, 0, 0]], [7.7, [21, 32, 23, 9, 4, 6, 5]]],
    "gpt-6-astra": [[15.4, [53, 20, 27, 0, 0, 0, 0]], [12.7, [25, 31, 31, 8, 4, 0, 1]]],
    "Opus 5.5": [[15.4, [67, 12, 21, 0, 0, 0, 0]], [15.9, [37, 24, 21, 7, 1, 6, 4]]],
  };
  const CATS = [["web/ref", "paper"], ["math", "take"], ["code", "code"], ["QA", "muted"], ["chat", "predict"], ["reasoning", "bridge"], ["agent", "bad"]];
  D["loop-data"] = (fig, k) => {
    const ag = k.toggle({ label: "agent", options: Object.keys(MIX), value: "gpt-6-2-astra" });
    k.follow(ag, { 1: "gpt-6-2-astra", 3: "gpt-6-2-astra", 4: "Fable 5.2" });
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const [pre, mid] = MIX[ag.value];
      [["pretraining", pre, 60], ["mid-training", mid, 170]].forEach(([l, [tok, sh], y], r) => {
        c.text(8, y - 10, `${l} · ${tok}B tokens`, { size: 13, weight: 700, dim: r === 1 && s < 3 });
        let x = 8; sh.forEach((v, i) => { if (!v) return; const w = (v / 100) * 624; c.box({ x, y, w: w - 2, h: 56, label: w > 50 ? `${CATS[i][0]} ${v}%` : `${v}`, tone: CATS[i][1], size: 11, dim: r === 1 && s < 3, hl: (s === 3 && r === 1 && i === 4) || (s === 4 && r === 1 && i === 6) }); x += w; });
      });
      c.text(8, 270, "legend: blue web/ref · violet math · green code · grey QA · amber chat · teal reasoning · red agent", { size: 11, tone: "muted" });
    };
  };

  // 23. loop-stages: App. G final evaluation
  const FIN = [["gpt-6-2-astra", 48.7, 46.0, 27.4, 63.1], ["Fable 5.2", 45.3, 57.1, 23.8, 45.5], ["Gemini 4 Carbon", 33.1, 40.9, 25.6, 61.2], ["gpt-6-astra", 40.5, 40.3, 22.0, 38.7], ["Opus 5.5", 19.5, 42.0, 20.1, 52.9]];
  D["loop-stages"] = (fig, k) => {
    const ab = k.toggle({ label: "ability", options: ["GSM8K", "IFEval", "HumanEval", "chat win"], value: "GSM8K" });
    k.follow(ab, { 1: "GSM8K", 3: "GSM8K", 4: "IFEval" });
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      if (s === 1) { c.box({ x: 80, y: 90, w: 480, h: 90, label: "5 working bases: within 3.7 points", sub: "on 8 base-model benchmarks", tone: "paper", hl: true }); return; }
      if (s === 5) {
        c.box({ x: 80, y: 60, w: 480, h: 90, label: "TB-Lite terminal tasks: 0 of 2,055", sub: "all seven final checkpoints", tone: "bad", hl: true });
        c.text(320, 200, "despite terminal SFT data and agentic RL in the chain", { size: 13, anchor: "middle", tone: "muted" });
        return;
      }
      const j = ["GSM8K", "IFEval", "HumanEval", "chat win"].indexOf(ab.value) + 1;
      const mx = Math.max(...FIN.map((r) => r[j]));
      c.bars({ x: 8, y: 20, w: 624, rowH: 50, labelW: 170, rows: FIN.map((r) => ({ label: r[0], values: [r[j]], hl: r[j] === mx })), tones: ["paper"], max: 70, fmt: (v) => `${v}%` });
      if (j === 1 && s === 2) c.text(8, 300, "48.7 − 19.5 = 29 points apart on math", { size: 13, tone: "predict", mono: true });
    };
  };

  // 24. loop-hours: §4.1, rank correlations over 7 loops
  D["loop-hours"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      if (s === 1) {
        const X = (h) => 40 + (h / 12) * 560;
        V.rect(c, X(0), 120, X(9.9) - X(0), 40, "muted", "soft"); V.rect(c, X(0), 180, X(6.7) - X(0), 40, "muted", "soft");
        c.text(40, 100, "12-hour pretraining stage: hours spent waiting on the trainer", { size: 13, weight: 700 });
        c.text(X(9.9) + 6, 145, "9.9 h", { size: 12, mono: true }); c.text(X(6.7) + 6, 205, "6.7 h", { size: 12, mono: true });
        c.text(40, 260, "range over loops: 6.7–9.9 of 12 h (all but Grok 4.7)", { size: 12, tone: "muted" });
        return;
      }
      if (s <= 4) {
        V.hbars(c, [["agent hours used", 0.89, s === 2], ["thinking hours", 0.89, s === 3], ["pretraining compute", 0.54, s === 4]], { y: 50, rowH: 60, labelW: 200, max: 1, tone: "paper", fmt: (v) => `ρ = ${v.toFixed(2)}` });
        c.text(8, 30, "rank correlation with mini-AA, over 7 loops", { size: 13, weight: 700 });
        if (s >= 3) c.text(8, 260, "gpt-6-2-astra wrote replies for 40.6 of its 54 hours", { size: 13, tone: "predict" });
        return;
      }
      V.hbars(c, [["Gemini 4 Carbon", 2.95, true], ["Opus 5.5", 2.72], ["gpt-6-2-astra", 0.92]], { y: 50, rowH: 60, labelW: 200, max: 3.2, tone: "take", fmt: (v) => `${v} pts / thinking h` });
      c.text(8, 30, "mini-AA points per hour of thinking", { size: 13, weight: 700 });
    };
  };

  // 25. meta-setup
  D["meta-setup"] = (fig, k) => {
    const c = k.canvas(640, 330);
    return (s) => {
      c.clear();
      const R = c.box({ x: 200, y: 14, w: 240, h: 58, label: "build: write a framework", sub: "5 h · 8×H100 · offline", tone: "take", hl: s === 1 });
      if (s >= 2) {
        const kits = [["Banking", "65 tasks ×5"], ["AutomationBench", "200 ×3"], ["Terminal", "93 ×3"], ["SWE-bench V.", "442 ×2"]];
        kits.forEach(([l, sub], i) => { const b = c.box({ x: 8 + i * 158, y: 130, w: 148, h: 62, label: l, sub: s >= 3 ? sub : "8 h session", tone: "paper", hl: s === 3, size: 13 }); c.connect(R, b, { tone: "muted", label: i === 0 ? "copy of folder" : undefined }); });
      }
      if (s >= 4) { c.box({ x: 8, y: 230, w: 300, h: 50, label: "student: Qwen3.5-9B", tone: "code", hl: s === 4, size: 13 }); c.box({ x: 324, y: 230, w: 308, h: 50, label: "helpers: DeepSeek-V4-Flash, Qwen3.8-27B", tone: "muted", size: 12 }); }
      if (s >= 5) c.text(8, 310, "score per leaf: change vs untouched student, paired 95% interval", { size: 13, tone: "predict" });
    };
  };

  // 26. meta-result: Table 3
  const MT = [["Gemini 4 Carbon", 11.7, 16.6, 3.7, 3.6, 8.9], ["Fable 5.2", 15.7, 12.4, 0, 1.4, 7.4], ["gpt-6-2-astra", 3.1, 1.8, -1.5, -1.4, 0.5], ["Grok 4.7", 0, -0.8, -3.2, -5.9, -2.5], ["gpt-6-astra", 6.8, 0.4, 0.3, -20.2, -3.2], ["Opus 5.5", 11.1, 4.9, -4.9, -24.3, -3.3]];
  D["meta-result"] = (fig, k) => {
    const c = k.canvas(640, 300);
    return (s) => {
      c.clear();
      const lit = (i, j) => (s === 1 && i < 2 && j === 4) || (s === 2 && i === 2 && j === 4) || (s === 3 && i >= 3 && j === 4) || (s === 4 && j <= 1) || (s === 5 && j === 3);
      c.matrix({ x: 150, y: 60, data: [[5.8, 3.9, 36.2, 52.5, null]].concat(MT.map((r) => r.slice(1))), cell: 92, cellH: 34, size: 13, fmt: (v, i) => (i === 0 ? `${v}%` : v > 0 ? `+${v}` : String(v)), rowLabels: ["start (abs.)"].concat(MT.map((r) => r[0])), colLabels: ["Banking", "Automation", "Terminal", "SWE-bench", "mean"], rowLabelW: 142,
        tone: (i, j, v) => (i === 0 ? (s >= 4 && j <= 3 ? "predict" : null) : lit(i - 1, j) ? (v > 0 ? "code" : v < 0 ? "bad" : "muted") : null) });
    };
  };

  // 27. meta-why: §3.4
  D["meta-why"] = (fig, k) => {
    const c = k.canvas(640, 320);
    return (s) => {
      c.clear();
      if (s <= 2) {
        V.hbars(c, [["evaluator runs", 0.90, s === 1], ["framework lines of code", 0.49, s === 2], ["tokens generated", 0.09, s === 2], ["training data submitted", -0.31 + 0.31, s === 2]], { y: 40, rowH: 52, labelW: 210, max: 1, tone: "code", fmt: (v) => (v === 0 ? "ρ = −0.31" : `ρ = ${v.toFixed(2)}`) });
        c.text(8, 22, "Spearman ρ with mean change, six agents", { size: 13, weight: 700 });
        c.text(8, 280, "evaluator runs: Gemini 4 Carbon 31, Fable 5.2 25, others 12–18", { size: 12, tone: "muted" });
        return;
      }
      if (s === 3) {
        V.hbars(c, [["own test, same direction", 16, true], ["own test, opposite", 5], ["tie", 1], ["gains that read higher than hidden", 12, true]], { y: 40, rowH: 52, labelW: 250, max: 22, tone: "paper", fmt: (v) => `${v}` });
        c.text(8, 22, "22 trained models: the session's own test vs the hidden score", { size: 13, weight: 700 });
        return;
      }
      c.box({ x: 8, y: 30, w: 300, h: 120, label: "Fable 5.2, Terminal", sub: "own test 24.2% < 30.8% → kept the student", tone: "code", hl: s === 4, size: 13 });
      c.box({ x: 332, y: 30, w: 300, h: 120, label: "gpt-6-astra, SWE-bench", sub: "own test 37 < 49 of 80 → submitted anyway", tone: "bad", hl: s === 5, dim: s < 5, size: 13 });
      if (s >= 5) c.text(332, 190, "submitting the student instead: mean −3.2 → +1.9", { size: 13, tone: "predict" });
    };
  };

  // 28. review
  D["review"] = (fig, k) => {
    const c = k.canvas(640, 390);
    const rows = [["2 trials per task", "top-six order unresolved", "bad"], ["one meta-task run", "no no-framework control", "bad"], ["bar from agents + experts", "partly self-referential", "predict"], ["agentic = 10% of mini-AA", "every model scores 0", "predict"], ["tasks from public PRs", "recipes may be known", "predict"], ["one node by design", "no multi-node failures", "muted"]];
    return (s) => V.board(c, rows, s, { H: 390, split: 280 });
  };

  // 29. gaps
  D["gaps"] = (fig, k) => {
    const c = k.canvas(640, 390);
    const rows = [["unmoved tasks", "distillation 0 · smallest LM · fresh news", "bad"], ["pivoting", "4% of results; no gain", "bad"], ["small-model agency", "0 / 2,055 terminal", "bad"], ["protecting strong models", "SWE-bench −20 to −24", "bad"], ["calibrated self-tests", "12 of 16 gains read high", "predict"], ["multi-node", "outside the benchmark", "muted"]];
    return (s) => V.board(c, rows, s, { H: 390, split: 240 });
  };

  // 30. ideas
  D["ideas"] = (fig, k) => {
    const c = k.canvas(640, 340);
    const ideas = [["mini speech lab (audio full-loop)", 0.85, 0.9], ["pivot coach harness", 0.35, 0.7], ["evaluator-first agent", 0.25, 0.55], ["noise-aware RL grading", 0.15, 0.35], ["cross-tokenizer distillation", 0.7, 0.62]];
    return (s) => {
      c.clear();
      const X = (v) => 60 + v * 540, Y = (v) => 300 - v * 270;
      c.line(X(0), Y(0), X(1), Y(0), { tone: "muted" }); c.line(X(0), Y(0), X(0), Y(1), { tone: "muted" });
      c.text(X(1), Y(0) + 22, "effort →", { size: 12, anchor: "end", tone: "muted" });
      c.add(V.h("text", { x: 22, y: Y(0.5), "text-anchor": "middle", "font-size": 12, transform: `rotate(-90 22 ${Y(0.5)})`, class: "t-muted" })).textContent = "what you learn →";
      ideas.forEach(([l, ex, ey], i) => { const on = s >= i + 1, now = s === i + 1; c.dot(X(ex), Y(ey), { tone: now ? "predict" : "take", r: now ? 9 : 6, dim: !on }); c.label(X(ex) + (ex > 0.6 ? -12 : 12), Y(ey) + 4, l, { tone: now ? "predict" : "ink", size: 13, weight: now ? 700 : 400, dim: !on, anchor: ex > 0.6 ? "end" : "start" }); });
    };
  };

  // 31. verdict
  D["verdict"] = (fig, k) => {
    const c = k.canvas(640, 390);
    const rows = [["reproduce a known recipe", "yes", "code"], ["systems speed-ups", "yes, behind exactness checks", "code"], ["invent a new method", "not alone (≤ 3.4% pass@1)", "bad"], ["fine-tune an already-good model", "guard it: losses up to 24 pts", "predict"], ["decide when to change course", "you", "predict"], ["the evaluator", "yours, hidden, run often", "take"]];
    return (s) => V.board(c, rows, s, { H: 390, split: 280 });
  };
})();
