/* Drawings for the PyRUA-Dex lesson. One entry per data-draw name; each is
   redrawn on every step and control change. Numbers from the paper carry a
   // Table N, // §N or // App. N comment; everything else is illustrative
   layout or our arithmetic, as each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640;

  // A question/answer board, one row per step.
  const board = (c, rows, s, top = 10, rowH = 64) => rows.forEach(([q, a, tone], i) => {
    if (s < i + 1) return;
    const y = top + i * rowH, now = s === i + 1;
    c.box({ x: 10, y, w: 620, h: rowH - 10, tone: "muted", hl: now });
    c.text(24, y + (rowH - 10) / 2 + 5, q, { size: 13, weight: now ? 700 : 400, maxW: 300, lines: 2, inBox: true, valign: "middle" });
    c.box({ x: 336, y: y + 7, w: 282, h: rowH - 24, label: a, size: 12, tone, hl: now });
  });

  // ============================================================ TOOLBOX
  D["why-hard"] = (fig, k) => {
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      const src = [["human video", "imprecise retarget"], ["teleoperation", "no force feedback"], ["exoskeleton", "hard to scale"]];
      src.forEach(([l, sub], i) => c.box({ x: 16, y: 20 + i * 66, w: 190, h: 52, label: l, sub: s >= 2 ? sub : undefined, tone: s >= 2 ? "bad" : "paper", hl: s === 2 }));
      const dem = c.box({ x: 250, y: 86, w: 140, h: 52, label: "demos", tone: "paper", hl: s === 1 });
      src.forEach((_, i) => c.arrow(208, 46 + i * 66, 248, 112, { tone: "muted" }));
      const pol = c.box({ x: 440, y: 86, w: 184, h: 52, label: "trained policy", tone: "take", hl: s === 1 });
      c.connect(dem, pol);
      if (s >= 3) {
        const hands = [["Revo2", 6], ["Allegro", 16], ["Shadow", 22]];  // §3.2: 6 to 22 driven joints; App. A hands
        hands.forEach(([n, j], i) => {
          const x = 30 + i * 140;
          c.box({ x, y: 236, w: 120, h: 40, label: n, sub: s === 3 ? `${j}+ joints` : undefined, tone: "muted", hl: s === 3 });
        });
        c.text(470, 262, "12 hands, 6–22 joints", { size: 12, tone: "muted" });
      }
      if (s >= 4) {
        c.box({ x: 440, y: 160, w: 184, h: 48, label: "58.6% success", sub: "best trained, Table 1", tone: "bad", hl: true });
        c.arrow(532, 140, 532, 158, { tone: "bad" });
      }
      if (s >= 3) c.text(30, 306, "hand outlines omitted; names from App. A", { size: 11, tone: "muted" });
    };
  };

  D["program-policy"] = (fig, k) => {
    const v = k.toggle({ label: "policy as", options: ["weights", "code"], value: "weights" });
    k.follow(v, { 1: "weights", 3: "code" });
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      const ins = ["RGB + calibration", "joint positions", "fingertip touch"];
      ins.forEach((t, i) => c.box({ x: 14, y: 30 + i * 62, w: 170, h: 48, label: t, tone: "paper", hl: s === 2 }));
      const mid = { x: 230, y: 30, w: 220, h: 172 };
      if (v.value === "weights") {
        c.box({ ...mid, label: "π_θ (network)", sub: "millions of numbers", tone: "take", hl: s === 1 });
      } else {
        c.box({ ...mid, tone: "code", hl: s === 3 });
        ["def setup(obs):", "  box = locate('box')", "def f1(ctx):", "  grasp(ctx.screwdriver)", "  return holding()"].forEach((l, i) =>
          c.text(244, 58 + i * 28, l, { size: 12, mono: true, tone: "code" }));
      }
      ins.forEach((_, i) => c.arrow(186, 54 + i * 62, 228, 116, { tone: "muted" }));
      const out = c.box({ x: 494, y: 90, w: 132, h: 52, label: "a_t", sub: "joint target", tone: "code", mono: true, hl: s === 1 });
      c.arrow(452, 116, 492, 116, { tone: "muted" });
      if (s >= 4) {
        ["simulator state", "stage count", "language model"].forEach((t, i) =>
          c.box({ x: 14 + i * 206, y: 240, w: 192, h: 44, label: `✗ ${t}`, tone: "bad", dashed: true, hl: true }));
      }
      c.text(320, 316, "Eq. 1: a_t = π_τ(o_≤t)", { size: 12, mono: true, anchor: "middle", tone: "muted" });
    };
  };

  D["stage-product"] = (fig, k) => {
    const n = k.slider({ label: "stages K", min: 1, max: 10, value: 5 });
    const r = k.slider({ label: "rate per stage", min: 50, max: 100, value: 80, fmt: (x) => `${x}%` });
    k.follow(n, { 4: 5 }); k.follow(r, { 4: 80 });
    const c = k.canvas(W, 320);
    return (s) => {
      c.clear();
      const K = n.value, p = r.value / 100, bw = Math.min(100, (600 - (K - 1) * 8) / K);
      let alive = 100;
      for (let i = 0; i < K; i++) {
        const x = 20 + i * (bw + 8);
        const inBefore = alive; alive *= p;
        c.box({ x, y: 40, w: bw, h: 50, label: `stage ${i + 1}`, size: 12, tone: "paper", hl: s === 1 });
        if (s >= 2) c.text(x + bw / 2, 112, `${r.value}%`, { anchor: "middle", size: 12, mono: true, tone: s === 5 ? "bad" : "take" });
        if (s >= 3) {
          const hgt = 120 * alive / 100;
          c.box({ x: x + bw * 0.2, y: 270 - hgt, w: bw * 0.6, h: Math.max(2, hgt), tone: "code", solid: true });
          c.text(x + bw / 2, 288, `${alive.toFixed(0)}%`, { anchor: "middle", size: 11, mono: true });
        }
        void inBefore;
      }
      if (s >= 3) c.text(20, 140, "layouts still on track after each stage", { size: 12, tone: "muted" });
      if (s >= 4) c.text(620, 312, `SR = ${p.toFixed(2)}^${K} = ${(100 * p ** K).toFixed(0)}%`, { anchor: "end", size: 14, mono: true, weight: 700, tone: "predict" });
      if (s >= 5) c.text(20, 22, "SR ≤ min r_k: one weak stage caps the chain", { size: 12, tone: "bad", weight: 700 });
    };
  };

  D["layouts"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const rows = [
      ["one layout ξ", "poses · physics · look", "muted"],
      ["training", "agents play; see stage count", "take"],
      ["validation · 32", "never shown; the gate", "code"],
      ["held-out · 32", "agent sees counts only", "predict"],
      ["test", "used once, decides nothing", "paper"],
    ];
    return (s) => {
      c.clear();
      rows.forEach(([l, sub, tone], i) => {
        if (s < i + 1) return;
        const y = 12 + i * 64, now = s === i + 1;
        c.box({ x: 16, y, w: 200, h: 52, label: l, tone, hl: now });
        c.text(232, y + 31, sub, { size: 13, weight: now ? 700 : 400 });
        if (i >= 1) for (let j = 0; j < 6; j++) {
          const x = 470 + j * 26;
          c.box({ x, y: y + 14, w: 20, h: 24, tone, dashed: i >= 2 && i !== 1, dim: !now });
        }
      });
      if (s === 1) for (let j = 0; j < 3; j++) c.dot(480 + j * 40 + (j * 13) % 17, 30 + (j * 7) % 13, { r: 7, tone: ["paper", "take", "code"][j] });
    };
  };

  // ============================================================ MACHINE
  D["machine"] = (fig, k) => {
    const c = k.canvas(W, 320);
    return (s) => {
      c.clear();
      c.box({ x: 8, y: 8, w: 450, h: 236, tone: "muted", dashed: true, dim: s < 1 });
      c.text(20, 30, "simulation (GPT-6 Astra in Codex CLI)", { size: 12, tone: "muted" });
      const ex = c.box({ x: 22, y: 50, w: 190, h: 80, label: "Stage 1: explore", sub: "8 agents + shared memory", tone: "take", hl: s === 2, dim: s < 2 });
      const di = c.box({ x: 252, y: 50, w: 190, h: 80, label: "distill", sub: "library + 1 program", tone: "take", hl: s === 3, dim: s < 3 });
      const re = c.box({ x: 137, y: 156, w: 190, h: 76, label: "Stage 2: refine", sub: "1 agent, weakest stage", tone: "take", hl: s === 4, dim: s < 4 });
      if (s >= 3) c.connect(ex, di);
      if (s >= 4) c.connect(di, re);
      if (s >= 2) for (let i = 0; i < 8; i++) c.dot(40 + i * 20, 142, { r: 5, tone: "take" });
      if (s >= 5) {
        const fr = c.box({ x: 486, y: 120, w: 140, h: 80, label: "frozen program", sub: "2,241 lines", tone: "code", hl: true }); // Fig. 7, task 12
        c.connect(re, fr);
        c.text(556, 220, "no LLM at test", { size: 12, anchor: "middle", tone: "code" });
      }
      c.text(20, 290, "task 12: 2 screwdrivers → box · strike block · return hammer", { size: 12, tone: "muted" });
    };
  };

  D["codebox"] = (fig, k) => {
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      // palm + five fingers (illustrative)
      const palm = { x: 40, y: 190, w: 150, h: 110 };
      c.box({ ...palm, label: "palm", tone: "muted" });
      const fx = [52, 82, 112, 142];
      fx.forEach((x, i) => {
        const tone = s >= 2 ? ["paper", "take", "predict"][i % 3] : "muted";
        c.box({ x, y: 60, w: 24, h: 124, tone, hl: s === 1 });
        c.dot(x + 12, 66, { r: 6, tone: s >= 4 ? "code" : "muted" });
      });
      c.box({ x: 196, y: 200, w: 70, h: 26, tone: s >= 2 ? "take" : "muted", hl: s === 1 });
      c.text(230, 248, "thumb", { size: 11, anchor: "middle", tone: "muted" });
      if (s === 1) c.text(300, 70, "fingertip link → finger", { size: 13, weight: 700 });
      if (s >= 2) {
        c.text(300, 70, "bend · curl · spread", { size: 13, weight: 700 });
        c.text(300, 92, "each scaled 0 (open) → 1 (closed)", { size: 12, tone: "muted" });
      }
      if (s >= 3) c.box({ x: 300, y: 112, w: 320, h: 48, label: "grasp(screwdriver, width = 22 mm)", sub: "codebox picks fingers + opening", tone: "code", mono: true, hl: s === 3, size: 12 });
      if (s >= 4) {
        c.box({ x: 300, y: 176, w: 320, h: 48, label: "contact = command − measured", sub: "joint lag + touch maps", tone: "code", hl: s === 4, size: 13 });
      }
      if (s >= 5) {
        c.chips({ x: 300, y: 248, size: 12, items: [{ t: "ok", tone: "code" }, { t: "ik_unreachable", tone: "bad", hl: true }, { t: "table", tone: "bad" }, { t: "needs_reconfigure", tone: "predict" }] });
      }
      c.text(20, 330, "width 22 mm is illustrative", { size: 11, tone: "muted" });
    };
  };

  D["program-shape"] = (fig, k) => {
    const c = k.canvas(W, 330);
    const st = ["setup", "f1 screwdriver A", "f2 screwdriver B", "f3 strike block", "f4 return hammer"];
    return (s) => {
      c.clear();
      const bw = 112;
      st.forEach((l, i) => {
        const x = 10 + i * (bw + 14);
        let tone = i === 0 ? "paper" : "take", sub;
        if (s >= 2 && i > 0) { const ok = i !== 3; tone = ok ? "code" : "bad"; sub = ok ? "ok" : "failed"; }
        c.box({ x, y: 40, w: bw, h: 64, label: l, sub, tone, size: 12, hl: s === 1 });
        if (i) c.arrow(x - 14, 72, x - 2, 72, { tone: "muted" });
      });
      c.text(10, 26, "pass 1", { size: 12, weight: 700 });
      if (s >= 3) {
        c.text(10 + 4 * 126 + bw / 2, 124, "checks on entry, runs anyway", { size: 11, anchor: "middle", tone: "muted" });
      }
      if (s >= 4) {
        c.text(10, 176, "pass 2 (AGAIN = True)", { size: 12, weight: 700 });
        st.forEach((l, i) => {
          const x = 10 + i * (bw + 14);
          const retry = i === 3 || i === 4;
          c.box({ x, y: 190, w: bw, h: 64, label: l, sub: retry ? "ok" : "skip", size: 12, tone: retry ? "code" : "muted", dim: !retry, hl: retry });
        });
        c.text(320, 300, "only stages that did not end ok run again, while steps remain", { size: 12, anchor: "middle", tone: "muted" });
      }
    };
  };

  D["explore"] = (fig, k) => {
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      const mem = s >= 3 ? c.box({ x: 230, y: 250, w: 180, h: 60, label: "shared memory", sub: s >= 4 ? "curated" : "stages + code", tone: "paper", hl: s === 3 || s === 4 }) : null;
      for (let i = 0; i < 8; i++) {
        const x = 12 + i * 78;
        const tone = s >= 4 && i === 2 ? "code" : "take";
        const a = c.box({ x, y: 16, w: 68, h: 44, label: `agent ${i + 1}`, size: 11, tone, hl: s === 1 });
        if (s >= 1) c.text(x + 34, 78, `stage ${(i % 4) + 1}`, { size: 11, anchor: "middle", tone: "muted" });
        if (s >= 2 && i < 2) {
          // rewinds: a chain of checkpoints
          for (let r = 0; r < 4; r++) c.dot(x + 14 + r * 14, 104 + (r % 2) * 10, { r: 4, tone: "predict" });
        }
        if (mem) c.arrow(x + 34, 62, 320, 248, { tone: s >= 4 && i !== 2 ? "code" : "muted", dash: s >= 4 && i !== 2 });
        void a;
      }
      if (s >= 2) c.text(12, 142, "↺ reset to checkpoint (≤ 8 per layout)", { size: 12, tone: "predict" });
      if (s >= 4) c.text(12, 170, "agent 3 solved a stage → others start from it", { size: 12, tone: "code", weight: 700 });
      if (s >= 5) c.box({ x: 440, y: 250, w: 186, h: 60, label: "427M tokens", sub: "21.6 agent h / task (median)", tone: "bad", hl: true }); // App. C
    };
  };

  D["distill"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const rec = [[3, 0.62], [5, 0.48], [1, 0.71], [4, 0.55]]; // illustrative: (completions of 8, mean stage rate)
    return (s) => {
      c.clear();
      c.box({ x: 12, y: 14, w: 180, h: 50, label: "agent's path", sub: "waypoints", tone: "take", hl: s === 1 });
      if (s >= 1) c.box({ x: 230, y: 14, w: 180, h: 50, label: "recipe → draft", sub: "open loop", tone: s >= 2 ? "predict" : "take", hl: s === 1 });
      c.arrow(194, 39, 228, 39, { tone: "muted" });
      if (s >= 2) {
        c.box({ x: 450, y: 14, w: 176, h: 50, label: "closed-loop program", sub: "measure · check · fail", tone: "code", hl: s === 2 });
        c.arrow(412, 39, 448, 39, { tone: "muted" });
      }
      if (s >= 3) {
        c.text(12, 100, "agent-free runs on 8 fresh layouts", { size: 12, weight: 700 });
        rec.forEach(([n, m], i) => {
          const y = 112 + i * 34, best = i === 1;
          c.box({ x: 12, y, w: 110, h: 28, label: `program ${i + 1}`, size: 12, tone: best && s >= 4 ? "code" : "muted", hl: best && s >= 4 });
          for (let j = 0; j < 8; j++) c.box({ x: 132 + j * 22, y: y + 4, w: 18, h: 20, tone: j < n ? "code" : "muted", solid: j < n, r: 3 });
          c.text(320, y + 19, `mean stage ${Math.round(m * 100)}%`, { size: 11, mono: true, tone: "muted" });
        });
      }
      if (s >= 4) c.text(430, 160, "best record, or a mix of each stage's best function", { size: 12, tone: "code", maxW: 200 });
      if (s >= 5) c.box({ x: 400, y: 270, w: 226, h: 52, label: "validation gate: no worse?", sub: "32 unseen layouts", tone: "predict", hl: true });
    };
  };

  D["bottleneck"] = (fig, k) => {
    const sel = k.toggle({ label: "add +10 to", options: ["stage 1", "stage 2", "stage 3"], value: "stage 1" });
    k.follow(sel, { 3: "stage 3" });
    const base = [0.95, 0.85, 0.30]; // illustrative rates
    const c = k.canvas(W, 330);
    return (s) => {
      c.clear();
      const SR = (r) => r.reduce((a, b) => a * b, 1);
      const sr0 = SR(base);
      base.forEach((r, i) => {
        const x = 30 + i * 150;
        const hh = 180 * r;
        const pick = sel.value === `stage ${i + 1}` && s >= 3;
        c.box({ x, y: 230 - hh, w: 100, h: hh, tone: i === 2 && s >= 4 ? "bad" : "paper", solid: true, hl: pick });
        if (pick) c.box({ x, y: 230 - hh - 18, w: 100, h: 18, tone: "predict", solid: true });
        c.text(x + 50, 250, `r${i + 1} = ${Math.round(r * 100)}%`, { anchor: "middle", size: 12, mono: true });
        if (s >= 2) c.text(x + 50, 272, `1/r = ${(1 / r).toFixed(2)}`, { anchor: "middle", size: 12, mono: true, tone: "take" });
      });
      if (s >= 1) c.text(500, 60, `SR = ${(sr0 * 100).toFixed(1)}%`, { size: 15, mono: true, weight: 700 });
      if (s >= 3) {
        const i = +sel.value.slice(-1) - 1, r2 = base.slice(); r2[i] = Math.min(1, r2[i] + 0.10);
        const sr1 = SR(r2);
        c.text(500, 92, `→ ${(sr1 * 100).toFixed(1)}%`, { size: 15, mono: true, weight: 700, tone: "predict" });
        c.text(500, 116, `(+${((sr1 - sr0) * 100).toFixed(1)} pts)`, { size: 12, mono: true, tone: "predict" });
      }
      if (s >= 4) c.text(30, 312, "task 12 after exploration: hammer returned on 0 of 32 (§4.3)", { size: 12, tone: "bad" });
    };
  };

  D["refine"] = (fig, k) => {
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      // diagnosis histogram: first missed stage (illustrative)
      if (s >= 1) {
        c.text(12, 22, "32 fresh layouts by first missed stage", { size: 12, weight: 700 });
        [2, 1, 6, 23].forEach((n, i) => {
          c.box({ x: 12 + i * 70, y: 140 - n * 4, w: 54, h: n * 4, tone: i === 3 ? "bad" : "paper", solid: true, hl: s === 1 && i === 3 });
          c.text(39 + i * 70, 158, `f${i + 1}`, { anchor: "middle", size: 12, mono: true });
        });
      }
      if (s >= 2) {
        c.box({ x: 320, y: 20, w: 300, h: 48, label: "partial rollout to f4", sub: "30 layouts ≈ 1 episode's time", tone: "code", hl: s === 2 });
      }
      if (s >= 3) c.box({ x: 320, y: 82, w: 300, h: 40, label: "step budget × 2", tone: "predict", hl: s === 3 });
      if (s >= 4) {
        const y = 210;
        c.line(12, y, 620, y, { tone: "muted" });
        for (let i = 0; i <= 9; i++) {
          const x = 12 + i * 64;
          c.dot(x, y, { r: 5, tone: "take" });
          c.text(x, y + 20, `${i * 160}`, { anchor: "middle", size: 11, mono: true, tone: "muted" });
        }
        c.text(12, y - 14, "eval: 32 fresh + 32 held-out", { size: 12, tone: "take" });
      }
      if (s >= 5) {
        c.box({ x: 480, y: 260, w: 140, h: 50, label: "≤ 1,500", sub: "layouts", tone: "bad", hl: true }); // §4.1
        c.box({ x: 12, y: 260, w: 300, h: 50, label: "best held-out → validation gate", tone: "predict", hl: true, size: 13 });
      }
    };
  };

  D["sim2real"] = (fig, k) => {
    const m = k.toggle({ label: "hand model", options: ["manufacturer", "identified"], value: "manufacturer" });
    k.follow(m, { 1: "manufacturer", 2: "identified" });
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      const real = c.box({ x: 12, y: 16, w: 180, h: 56, label: "real robot", sub: "2× FR3 + 2× Sharpa (22 j)", tone: "bridge", hl: s === 1 });
      const sim = c.box({ x: 440, y: 16, w: 186, h: 56, label: "MuJoCo sim", sub: "calibrated", tone: "paper", hl: s === 1 });
      c.connect(real, sim, { label: "real-to-sim" });
      // tracking error plot (Table 7, fast five-finger grasp: 3.07/0.17/0.22)
      const err = m.value === "manufacturer" ? 3.07 : 0.17;
      if (s >= 2) {
        c.text(12, 108, "joint error vs real (°), fast grasp", { size: 12, weight: 700 });
        c.box({ x: 12, y: 120, w: Math.max(4, err * 120), h: 26, tone: m.value === "manufacturer" ? "bad" : "code", solid: true });
        c.text(20 + err * 120, 138, `${err.toFixed(2)}°`, { size: 12, mono: true });
        c.box({ x: 12, y: 152, w: 0.22 * 120, h: 14, tone: "muted", solid: true });
        c.text(46, 164, "real hand vs its own reference: 0.22°", { size: 11, tone: "muted" });
      }
      if (s >= 3) c.chips({ x: 12, y: 186, size: 11, items: ["gains", "friction", "camera pose", "lighting", "mass"].map((t) => ({ t, tone: "predict" })) });
      if (s >= 4) {
        const back = c.box({ x: 440, y: 120, w: 186, h: 56, label: "round", sub: "write back discrepancies", tone: "take", hl: s === 4 });
        c.connect(sim, back);
      }
      if (s >= 5) {
        c.text(12, 252, "validation completions (of 192)", { size: 12, weight: 700 });
        c.box({ x: 12, y: 262, w: 119 * 3, h: 22, tone: "muted", solid: true }); c.text(20 + 119 * 3, 278, "119 explored", { size: 11, mono: true }); // Table 3
        c.box({ x: 12, y: 290, w: 168 * 3, h: 22, tone: "code", solid: true }); c.text(20 + 168 * 3, 306, "168 refined", { size: 11, mono: true });
      }
    };
  };

  // ============================================================ RESULTS
  D["bench2dex"] = (fig, k) => {
    const c = k.canvas(W, 360);
    const rows = [ // Table 1: Score, Eff
      ["Diffusion Policy", 19.0, 0.865], ["ACT", 33.5, 0.967], ["π0.5", 42.0, 0.960], ["MXI", 50.9, 0.970],
      ["GigaWorld-0.6", 64.6, 0.962], ["ME-Dex 1.5", 70.5, 0.979], ["PyRUA expl. only", 59.1, 0.889], ["PyRUA-Dex", 72.9, 0.859],
    ];
    return (s) => {
      c.clear();
      if (s === 1) {
        c.box({ x: 20, y: 30, w: 600, h: 60, label: "Score = 0.45·SR + 0.45·LSCR + 10·Eff", mono: true, tone: "paper", hl: true, size: 14 });
        c.text(20, 130, "PyRUA-Dex: 0.45·60.6 + 0.45·82.3 + 10·0.859 = 72.9", { size: 13, mono: true, tone: "muted" });
      }
      const top = s === 1 ? 160 : 14, rh = s === 1 ? 24 : 40;
      c.bars({ x: 10, y: top, w: 620, labelW: 160, rowH: rh, max: 80, fmt: (v) => v.toFixed(1), tones: ["paper"],
        rows: rows.map(([l, sc], i) => ({ label: l, values: [sc],
          hl: (s === 2 && i === 5) || (s === 3 && i === 7) || (s === 4 && i === 6) || (s === 5 && i === 7),
          dim: (s === 2 && i !== 5) || (s === 3 && i < 5) })) });
      if (s >= 2) {
        const X = 10 + 160 + (70.5 / 80) * (620 - 160 - 40);
        c.line(X, top, X, top + rows.length * rh, { tone: "predict", dash: true });
      }
      if (s === 5) c.text(620, 350, "Eff: ME-Dex 0.979 · PyRUA-Dex 0.859", { anchor: "end", size: 12, mono: true, tone: "bad" });
    };
  };

  D["robust"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const ch = ["None", "Inv.", "Equi.", "Full"];
    const data = { // Table 1, per channel
      "GR00T N1.7": [39.4, 28.5, 13.2, 27.9],
      "ME-Dex 1.5": [65.3, 57.2, 55.8, 56.1],
      "PyRUA-Dex": [60.8, 58.0, 62.1, 61.5],
    };
    const tones = { "GR00T N1.7": "muted", "ME-Dex 1.5": "paper", "PyRUA-Dex": "code" };
    return (s) => {
      c.clear();
      if (s === 1) {
        ch.forEach((t, i) => c.box({ x: 20 + i * 152, y: 120, w: 136, h: 60, label: t, sub: "50 episodes", tone: "paper", hl: i === 2 }));
        return;
      }
      const show = s === 2 ? ["GR00T N1.7"] : Object.keys(data);
      const series = show.map((n) => ({ x: [0, 1, 2, 3], y: data[n], tone: tones[n], dots: true, label: n, hl: (s === 2 && n === "GR00T N1.7") || (s >= 3 && n === "PyRUA-Dex"), dim: s >= 3 && n !== "PyRUA-Dex" }));
      const p = c.plot({ series, xmin: -0.2, xmax: 3.4, ymin: 0, ymax: 80, h: 330, ylabel: "success rate (%)", xFmt: (v) => ch[Math.round(v)] || "", xlabel: "channel" });
      if (s === 2) c.arrow(p.X(0), p.Y(39.4) + 10, p.X(2) - 4, p.Y(13.2) - 8, { tone: "bad", width: 2 });
      if (s >= 3) c.text(p.X(3.3), p.Y(70), "spread 4.1 pts", { size: 12, anchor: "end", tone: "code", weight: 700 });
      if (s >= 4) c.text(p.X(-0.1), p.Y(5), "measure each episode vs replay a mapping", { size: 12, tone: "take" });
    };
  };

  D["refine-gain"] = (fig, k) => {
    const c = k.canvas(W, 350);
    const tasks = [ // Table 5: SR Expl., Ref.
      ["24 Stationery sort", 6.5, 49.0], ["12 Screwdriver+hammer", 0.0, 37.0], ["32 Baking tray", 26.0, 68.0],
      ["64 Ball cup sort", 47.0, 81.5], ["79 Piano melody", 83.0, 99.5],
    ];
    return (s) => {
      c.clear();
      if (s <= 2) {
        c.text(12, 24, "341 failed validation runs after exploration (§4.3)", { size: 13, weight: 700 });
        const row = (y, pct, l, tone, hl) => {
          c.box({ x: 12, y, w: Math.max(6, pct * 5.6), h: 34, tone, solid: true, hl });
          c.text(20 + pct * 5.6, y + 22, `${pct}%  ${l}`, { size: 12 });
        };
        row(50, 68, "≥30% of steps unused", "predict", s === 1);
        row(100, 2, "ran out of steps", "muted", s === 1);
        if (s >= 2) row(150, 59, "one stage failed, rest returned", "bad", true);
        return;
      }
      c.bars({ x: 10, y: 14, w: 620, labelW: 190, rowH: 48, max: 100, fmt: (v) => v.toFixed(1), tones: ["muted", "code"],
        rows: tasks.map(([l, a, b], i) => ({ label: l, values: [a, b], hl: (s === 3 && i === 0) || (s === 4 && i === 1), dim: s === 4 && i !== 1 })) });
      c.text(200, 274, "grey: after exploration · green: after refinement", { size: 12, tone: "muted" });
      if (s >= 5) c.text(200, 304, "all 26 tasks: validation 43.6 → 61.7% · test 44.6 → 60.6%", { size: 12, mono: true, tone: "code", weight: 700 });
    };
  };

  D["online"] = (fig, k) => {
    const c = k.canvas(W, 340);
    return (s) => {
      c.clear();
      if (s === 1) {
        const m = c.box({ x: 230, y: 30, w: 180, h: 50, label: "GPT-6 Astra", tone: "take" });
        const a = c.box({ x: 40, y: 150, w: 220, h: 60, label: "online agent", sub: "thinks every episode", tone: "bad" });
        const b = c.box({ x: 380, y: 150, w: 220, h: 60, label: "PyRUA-Dex", sub: "thinks once, then frozen", tone: "code" });
        c.connect(m, a); c.connect(m, b);
        return;
      }
      // Full-channel success vs step budget (§4.4)
      const p = c.plot({ series: [{ x: [1, 10], y: [25.6, 61.5], tone: "bad", dots: true, label: "online agent" }],
        xlog: true, xmin: 0.8, xmax: 12, ymin: 0, ymax: 80, h: 300, xlabel: "step budget (× benchmark)", ylabel: "Full-channel SR (%)" });
      c.dot(p.X(1), p.Y(61.5), { r: 7, tone: "code" });
      c.label(p.X(1) + 10, p.Y(61.5) - 10, "frozen 61.5%", { size: 12, tone: "code", weight: 700 });
      if (s >= 2) c.arrow(p.X(1), p.Y(25.6) - 8, p.X(1), p.Y(61.5) + 10, { tone: "predict", width: 2, label: "2.4×", dx: 18 });
      if (s >= 3) { c.line(p.X(1), p.Y(61.5), p.X(10), p.Y(61.5), { tone: "muted", dash: true }); c.text(p.X(10), p.Y(61.5) + 22, "33.7M tokens/ep", { size: 12, anchor: "end", tone: "bad" }); }
      if (s >= 4) c.text(70, 330, "dev: 427M + 214M tokens per task (median), then 0", { size: 12, tone: "code" });
      if (s >= 5) c.text(620, 330, "< ⅓ of online cost", { size: 12, anchor: "end", tone: "code", weight: 700 });
    };
  };

  D["dexjoco"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const rows = [["ACT", 22.7], ["DP-T", 20.0], ["DP-C", 28.4], ["GR00T N1.5", 30.5], ["π0.5", 40.3], ["online agent 1×", 78.2], ["PyRUA-Dex", 81.0]]; // Table 2 rand-full
    return (s) => {
      c.clear();
      if (s === 1) {
        [["Isaac Lab", "MuJoCo"], ["12 hands", "Allegro 16-DoF"], ["stage counts", "success only"]].forEach(([a, b], i) => {
          c.box({ x: 20, y: 30 + i * 90, w: 240, h: 60, label: a, tone: "muted", dim: true });
          c.box({ x: 380, y: 30 + i * 90, w: 240, h: 60, label: b, tone: "paper", hl: true });
          c.arrow(262, 60 + i * 90, 378, 60 + i * 90, { tone: "muted" });
        });
        return;
      }
      c.bars({ x: 10, y: 14, w: 620, labelW: 150, rowH: 42, max: 100, fmt: (v) => v.toFixed(1), tones: ["paper"],
        rows: rows.map(([l, v], i) => ({ label: l, values: [v], hl: (s === 2 && i === 4) || (s === 3 && i === 6) || (s === 4 && i === 5), dim: (s === 2 && i > 4) || (s === 3 && i === 5) })) });
      if (s >= 4) c.text(620, 322, "online: 7.5M tokens/episode · frozen: 0", { size: 12, anchor: "end", tone: "bad" });
    };
  };

  // ============================================================ YOUR MOVE
  D["limits"] = (fig, k) => {
    const c = k.canvas(W, 330);
    const rows = [["08 Frypan stand & pour", 2.5], ["34 Wine interhand pour", 0.0], ["73 Jigsaw puzzle", 0.0]]; // Table 5 Ref. SR
    return (s) => {
      c.clear();
      rows.forEach(([l, v], i) => {
        const y = 20 + i * 62;
        c.box({ x: 12, y, w: 260, h: 48, label: l, size: 13, tone: s >= 2 ? "bad" : "muted", hl: s === 1 || s === 2 });
        if (s >= 2) c.text(290, y + 30, `${v.toFixed(1)}% success`, { size: 13, mono: true, tone: "bad" });
      });
      if (s >= 3) {
        c.box({ x: 420, y: 20, w: 200, h: 110, tone: "muted", hl: s === 3 });
        c.box({ x: 470, y: 50, w: 100, h: 18, tone: "code", solid: true });
        c.text(520, 100, "flat face, square: ✓", { size: 11, anchor: "middle", tone: "code" });
        c.text(520, 118, "edge or angle: ✗", { size: 11, anchor: "middle", tone: "bad" });
        c.text(520, 150, "sim touch pad", { size: 12, anchor: "middle", tone: "muted" });
      }
      if (s >= 4) {
        c.box({ x: 12, y: 230, w: 290, h: 56, label: "stage holds sometimes", sub: "refinement can raise it", tone: "code" });
        c.box({ x: 330, y: 230, w: 290, h: 56, label: "stage never holds", sub: "back to exploration", tone: "bad", hl: true });
      }
    };
  };

  D["review"] = (fig, k) => {
    const c = k.canvas(W, 280);
    const rows = [
      ["Fair on effort?", "1.3K demos vs ~18B tokens", "predict"],
      ["Test really untouched?", "stage counts seen in dev", "predict"],
      ["Works on hardware?", "reliability counted in sim", "bad"],
      ["Reproducible?", "code not out; closed model", "bad"],
    ];
    return (s) => { c.clear(); board(c, rows, s, 10, 66); };
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, 340);
    const rows = [
      ["Precise, staged task?", "yes: piano 99.5% vs 32.0%", "code"],
      ["Token budget?", "~641M tokens / task, once", "predict"],
      ["Faithful simulator?", "needed: identify the hands", "predict"],
      ["Force-heavy contact?", "no: pours, pans, puzzles", "bad"],
      ["Verdict", "try first; learned contact later", "take"],
    ];
    return (s) => { c.clear(); board(c, rows, s, 6, 66); };
  };
})();
