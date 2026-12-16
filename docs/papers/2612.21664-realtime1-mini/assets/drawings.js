/* Drawings for the Realtime1-Mini lesson. One entry per data-draw name; each is
   redrawn on every step and control change. Numbers from the paper carry a
   // Table N, // Eq. N or // §X comment; everything else is illustrative layout,
   the running example (caller Asha reading account number 4-7-1-9), or our
   arithmetic, as each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640, H = 360;
  const f2 = (v) => v.toFixed(2).replace("-", "−");
  const sg = (v, d = 2) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d);

  // Rows of "question → answer pill" (checklists, code maps, verdicts).
  const board = (c, rows, s, o = {}) => {
    const top = o.top ?? 10, rowH = o.rowH ?? 68, split = o.split ?? 300;
    rows.forEach(([q, a, tone], i) => {
      if (s < i + 1) return;
      const y = top + i * rowH, now = s === i + 1;
      c.box({ x: 10, y, w: 620, h: rowH - 10, tone: "muted", hl: now });
      c.text(24, y + (rowH - 10) / 2 + 5, q, { size: 14, weight: now ? 700 : 400, maxW: split - 30, lines: 2, inBox: true });
      c.box({ x: split, y: y + 7, w: 620 - split, h: rowH - 24, label: a, size: 12.5, tone, hl: now });
    });
  };

  // ---------------------------------------------------------- Toolbox 1
  D["stages"] = (fig, k) => {
    const c = k.canvas(W, H);
    // steps, peak LR (Table 7); RL steps not reported
    const S = [
      { n: "pre-training", sub: "Qwen3.5-35B-A3B, text only", steps: null, tone: "muted", at: 1 },
      { n: "mid-training", sub: "97K steps · lr 2e-5", steps: 97094, tone: "paper", at: 2 },
      { n: "SFT 1 + SFT 2", sub: "1,801 + 791 steps · lr 2e-5, 1e-5", steps: 2592, tone: "take", at: 3 },
      { n: "RL × 3 (GRPO)", sub: "steps not reported · lr 1e-6", steps: 0, tone: "code", at: 4 },
    ];
    return (s) => {
      c.clear();
      S.forEach((r, i) => {
        const y = 20 + i * 80, on = s >= r.at;
        c.box({ x: 10, y, w: 230, h: 62, label: r.n, sub: r.sub, tone: r.tone, hl: s === r.at, dim: !on, size: 14 });
        if (i) c.arrow(125, y - 16, 125, y - 2, { tone: "muted", dim: !on });
        if (!on) return;
        if (r.steps === null) { c.text(262, y + 36, "starting point", { size: 12, tone: "muted" }); return; }
        const len = r.steps ? Math.max(6, Math.sqrt(r.steps / 97094) * 250) : 6;
        c.box({ x: 260, y: y + 18, w: len, h: 26, tone: r.tone, solid: true, hl: s === 5 });
        c.text(270 + len, y + 36, r.steps ? r.steps.toLocaleString() + " steps" : "? steps", { size: 12, mono: true, tone: r.tone });
      });
      if (s >= 5) c.text(620, 345, "bar length ∝ √steps", { size: 11, anchor: "end", tone: "muted" });
    };
  };

  // ---------------------------------------------------------- Toolbox 2
  D["grpo"] = (fig, k) => {
    const n = k.slider({ label: "calls that succeed", min: 0, max: 8, step: 1, value: 5, fmt: (v) => `${v} of 8` });
    const sd = k.toggle({ label: "divide by std", options: ["off", "on"], value: "off" });
    k.follow(sd, { 1: "off", 3: "off", 4: "on", 5: "off" });
    k.follow(n, { 1: 5, 3: 5, 4: 7, 5: 8 });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const R = Array.from({ length: 8 }, (_, i) => (i < n.value ? 1 : 0));
      const mu = R.reduce((a, b) => a + b, 0) / 8;
      const std = Math.sqrt(R.reduce((a, b) => a + (b - mu) ** 2, 0) / 8);
      const A = R.map((r) => (sd.value === "on" ? (r - mu) / (std + 1e-6) : r - mu));
      const base = 190, sc = 40;
      c.line(20, base, 620, base, { tone: "muted" });
      c.text(20, 24, "one task, 8 simulated calls (G = 8, §3.3)", { size: 13, weight: 700 });
      R.forEach((r, i) => {
        const x = 40 + i * 72;
        c.box({ x, y: 40, w: 56, h: 34, label: s >= 2 ? (r ? "✓ 1" : "✗ 0") : `call ${i + 1}`, tone: s >= 2 ? (r ? "code" : "bad") : "bridge", hl: s === 2, size: 12 });
        if (s >= 3) {
          const v = A[i], hgt = Math.min(140, Math.abs(v) * sc);
          c.add(k.h("rect", { x: x + 8, y: v >= 0 ? base - hgt : base, width: 40, height: Math.max(2, hgt), rx: 3, class: `f-${v >= 0 ? "code" : "bad"} soft` }));
          c.text(x + 28, v >= 0 ? base + 18 : base - 8, sg(v), { anchor: "middle", size: 12, mono: true, weight: 700, tone: v >= 0 ? "code" : "bad" });
        }
      });
      if (s >= 3) c.text(620, 345, `mean ${f2(mu)} · std ${f2(std)} · A = R − mean${sd.value === "on" ? " ÷ std" : ""}`, { size: 12, mono: true, anchor: "end", tone: "predict" });
      if (s >= 5 && (n.value === 0 || n.value === 8)) c.text(320, 300, "every advantage is 0: no signal", { anchor: "middle", size: 14, weight: 700, tone: "bad" });
    };
  };

  // ---------------------------------------------------------- Toolbox 3
  D["leash"] = (fig, k) => {
    const kl = k.toggle({ label: "KL penalty", options: ["on", "off"], value: "off" });
    k.follow(kl, { 1: "off", 3: "on", 4: "off" });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const xs = [], yu = [], yc = [], yk = [];
      for (let r = 0.5; r <= 1.8001; r += 0.02) {
        xs.push(r); yu.push(r); yc.push(Math.min(r, 1.2));       // A = +1; clip 0.2 (§3.3)
        yk.push(Math.min(r, 1.2) - 0.6 * (r - 1 - Math.log(r)) * 4);   // illustrative KL strength
      }
      const ser = [];
      if (s >= 1) ser.push({ x: xs, y: yu, tone: "muted", dash: true, label: "unclipped" });
      if (s >= 2) ser.push({ x: xs, y: yc, tone: "paper", label: "clipped" });
      if (kl.value === "on" && s >= 3) ser.push({ x: xs, y: yk, tone: "bad", label: "clipped − KL" });
      const p = c.plot({ series: ser, xmin: 0.5, xmax: 1.8, ymin: 0.2, ymax: 1.8, h: 340, w: 640,
        xlabel: "r = new prob ÷ old prob", ylabel: "credit (advantage +1)" });
      c.path(`M${p.X(1)},${p.Y(0.2)} L${p.X(1)},${p.Y(1.8)}`, { tone: "muted", dash: true });
      if (s === 1) c.label(p.X(1) + 6, p.Y(1.7), "r = 1: unchanged", { size: 12, tone: "muted" });
      if (s >= 2) c.label(p.X(1.2) + 6, p.Y(1.32), "cap at r = 1.2", { size: 12, tone: "paper" });
      if (s >= 4) c.label(p.X(1.45), p.Y(0.5), kl.value === "off" ? "Fish: no KL term (§3.3)" : "KL pulls back toward start", { size: 13, weight: 700, tone: kl.value === "off" ? "code" : "bad" });
      if (s >= 5) { c.path(`M${p.X(0.92)},${p.Y(1.14)} H${p.X(1.08)} V${p.Y(0.86)} H${p.X(0.92)} Z`, { tone: "predict", dash: true, width: 2 }); c.label(p.X(0.92), p.Y(0.78), "tiny steps keep r here", { size: 12, tone: "predict", weight: 700 }); }
    };
  };

  // ---------------------------------------------------------- Machine 1
  D["whole"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      c.text(20, 26, "Asha: “my account number is 4-7-1-9 …”", { size: 13, tone: "bridge", weight: 700 });
      if (s >= 2) { c.path("M160,124 H636 V262 H160 Z", { tone: "predict", dash: true }); c.text(170, 116, "Realtime1-Mini (speech in, text out)", { size: 12, tone: "predict", weight: 700 }); }
      const atd = c.box({ x: 10, y: 60, w: 130, h: 70, label: "ATD", sub: "every 320 ms", tone: "bridge", hl: s === 1 });
      const enc = c.box({ x: 170, y: 160, w: 130, h: 70, label: "causal encoder", sub: "13 tokens/s", tone: "bridge", hl: s === 2, dim: s < 2 });
      const prj = c.box({ x: 330, y: 160, w: 120, h: 70, label: "projector", sub: "1,280 → 2,048", tone: "take", hl: s === 3, dim: s < 3 });
      const thk = c.box({ x: 480, y: 140, w: 150, h: 110, label: "Thinker", sub: "35B-A3B", tone: "take", hl: s === 4, dim: s < 4 });
      const tts = c.box({ x: 480, y: 290, w: 150, h: 54, label: "TTS", sub: "speaks the reply", tone: "code", hl: s === 5, dim: s < 5 });
      c.connect(atd, enc, { label: "turn ended", route: "elbow", dim: s < 2 });
      c.connect(enc, prj, { dim: s < 3 });
      c.connect(prj, thk, { dim: s < 4 });
      c.connect(thk, tts, { label: "text", dim: s < 5 });
    };
  };

  // ---------------------------------------------------------- Machine 2
  D["causal"] = (fig, k) => {
    const sec = k.slider({ label: "call so far", min: 1, max: 60, step: 1, value: 12, fmt: (v) => `${v} s` });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const x0 = 20, x1 = 620, T = 24, X = (t) => x0 + (t / T) * (x1 - x0);
      const now = Math.min(sec.value, T - 0.5);
      // timeline
      c.line(x0, 60, x1, 60, { tone: "muted" });
      for (let t = 0; t <= T; t += 4) c.text(X(t), 80, `${t} s`, { size: 11, anchor: "middle", tone: "muted" });
      c.dot(X(now), 60, { r: 6, tone: "predict" });
      c.text(X(now), 44, "now", { size: 12, anchor: "middle", tone: "predict", weight: 700 });
      if (s <= 2) {
        const seg0 = Math.floor(now / 8) * 8;                      // ~8 s segments (§2.2)
        c.box({ x: X(seg0), y: 100, w: X(seg0 + 8) - X(seg0), h: 60, label: "bidirectional segment ~8 s", tone: "bad", hl: true, size: 12 });
        c.box({ x: X(now), y: 100, w: X(seg0 + 8) - X(now), h: 60, tone: "muted", dashed: true });
        if (s >= 2) c.text(320, 200, "wait for the segment to end, or re-encode on every update", { anchor: "middle", size: 13, tone: "bad", weight: 700 });
      } else {
        const lo = Math.max(0, now - 19.6);                       // 255 tokens ≈ 20 s (§2.2)
        c.box({ x: X(lo), y: 100, w: X(now) - X(lo), h: 60, label: "past 255 tokens ≈ 20 s", tone: "code", hl: s === 3, size: 12 });
        if (s >= 4) {
          for (let b = 0; b < Math.floor(now); b++) c.add(k.h("rect", { x: X(b) + 1, y: 172, width: X(1) - X(0) - 2, height: 16, rx: 2, class: "f-bridge soft" }));
          c.text(20, 210, "1-s blocks, each encoded once, frozen afterwards", { size: 12, tone: "bridge" });
        }
      }
      if (s >= 5) {
        const tok = 13 * sec.value, redo = (sec.value * (sec.value + 1) / 2) * 13;   // illustrative: re-encode all each second
        c.box({ x: 20, y: 240, w: 290, h: 90, label: `${tok.toLocaleString()} tokens`, sub: "causal: each computed once", tone: "code", hl: true });
        c.box({ x: 330, y: 240, w: 290, h: 90, label: `${Math.round(redo).toLocaleString()} tokens`, sub: "naive: re-encode everything each second", tone: "bad" });
      }
    };
  };

  // ---------------------------------------------------------- Machine 3
  D["thinker"] = (fig, k) => {
    const min = k.slider({ label: "call length", min: 1, max: 20, step: 1, value: 5, fmt: (v) => `${v} min` });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      // 10 × [3 GDN + 1 attention] (Table 1)
      const cw = 13.5;
      for (let i = 0; i < 40; i++) {
        const attn = i % 4 === 3, x = 20 + i * (cw + 1.5);
        const tone = attn ? "paper" : "take";
        c.add(k.h("rect", { x, y: 30, width: cw, height: 40, rx: 2, class: `f-${tone}${s === 1 || (s === 2 && !attn) || (s === 3 && attn) ? "" : " soft"}` }));
        if (s >= 2) {
          const grow = attn && s >= 3 ? Math.min(150, 8 + min.value * 7) : 8;
          c.add(k.h("rect", { x, y: 80, width: cw, height: grow, rx: 2, class: `f-${attn ? "paper" : "take"} soft` }));
        }
      }
      c.text(20, 20, "40 layers: 3 Gated DeltaNet (violet) + 1 full attention (blue), ×10", { size: 12, weight: 700 });
      if (s >= 2) c.text(630, 100, s >= 3 ? `cache after ${min.value} min` : "fixed state", { size: 11, anchor: "end", tone: "muted" });
      if (s >= 4) {
        const y = 250;
        c.text(20, y - 8, "in every layer: 256 routed experts, 8 chosen, + 1 shared", { size: 12, weight: 700 });
        for (let e = 0; e < 64; e++) {
          const on = [3, 11, 17, 26, 34, 41, 50, 58].includes(e);
          c.add(k.h("rect", { x: 20 + e * 9.3, y, width: 7.5, height: 22, rx: 1, class: on ? "f-predict" : "f-muted soft" }));
        }
        c.text(620, y + 40, "(first 64 of 256 shown; picks illustrative)", { size: 11, anchor: "end", tone: "muted" });
      }
      if (s >= 5) c.box({ x: 120, y: 300, w: 400, h: 50, label: "≈3B of 35B active per token", sub: "TTFT 250–300 → 77–85 ms with sessions", tone: "code", hl: true });
    };
  };

  // ---------------------------------------------------------- Machine 4
  D["format"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const rows = [
        { y: 20, items: [{ t: "system: you are a bank agent", tone: "muted" }, { t: "tools: lookup_account, …", tone: "code" }], at: 1 },
        { y: 80, items: [{ t: "Asha: ▮▮▮▮▮▮▮▮ 52 audio tokens", tone: "bridge" }], at: 2 },
        { y: 130, items: [{ t: "agent: <think>…</think>", tone: "muted", dashed: true, dim: s >= 4 }, { t: "lookup_account(4719)", tone: "code" }], at: 3 },
        { y: 180, items: [{ t: "tool result: found, Asha R.", tone: "paper" }], at: 2 },
        { y: 230, items: [{ t: "Asha: ▮▮▮▮▮▮▮ 39 audio tokens", tone: "bridge" }], at: 2 },
        { y: 280, items: [{ t: "<think> she wants the balance … </think>", tone: "predict", hl: s === 3 }, { t: "reply: “Your balance is …”", tone: "take", hl: s === 3 }], at: 3 },
      ];
      rows.forEach((r) => { if (s >= r.at) c.chips({ x: 20, y: r.y, items: r.items.map((it) => ({ ...it, hl: it.hl || s === r.at })), size: 13, maxW: 600 }); });
      if (s >= 4) c.text(620, 160, "old thinking dropped", { size: 12, anchor: "end", tone: "bad", weight: 700 });
    };
  };

  // ---------------------------------------------------------- Machine 5
  D["recipe"] = (fig, k) => {
    const c = k.canvas(W, H);
    const MODS = ["encoder", "projector", "Thinker"];
    // trained modules per stage (Table 7)
    const ST = [
      ["Align 1", [0, 1, 0], 1], ["Align 2", [1, 1, 0], 1], ["Mid", [0, 1, 1], 3], ["SFT 1", [0, 1, 1], 3], ["SFT 2", [0, 1, 1], 3],
      ["RL audio", [0, 0, 1], 4], ["RL dialog", [0, 1, 1], 4], ["RL agent", [0, 0, 1], 4],
    ];
    return (s) => {
      c.clear();
      const x0 = 110, cw = 64;
      MODS.forEach((m, j) => c.text(100, 90 + j * 70 + 30, m, { size: 13, anchor: "end", weight: 700, tone: j === 0 ? "bridge" : "take" }));
      ST.forEach(([n, t, at], i) => {
        const x = x0 + i * cw;
        c.text(x + cw / 2, 70, n, { size: 11, anchor: "middle", weight: s >= at && s < at + 1 ? 700 : 400 });
        t.forEach((v, j) => {
          const vis = s >= at, frozen = j === 0 && i >= 2 && s >= 2;
          c.box({ x: x + 4, y: 90 + j * 70, w: cw - 8, h: 56, label: vis ? (v ? "train" : frozen ? "❄" : "–") : "", tone: v ? (j === 2 ? "take" : "paper") : frozen ? "bridge" : "muted", hl: vis && s === at && v === 1, dim: !vis, size: 11 });
        });
      });
      if (s >= 2) c.text(320, 330, "encoder: 521 of 525 tensors bitwise unchanged after alignment", { size: 12, anchor: "middle", tone: "bridge", weight: 700 });
      if (s >= 5) c.text(320, 352, "every later stage sees the same audio vectors", { size: 12, anchor: "middle", tone: "predict" });
    };
  };

  // ---------------------------------------------------------- Machine 6
  D["sft"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      c.text(20, 24, s <= 1 ? "after mid-training (sometimes)" : "after SFT 1", { size: 13, weight: 700, tone: s <= 1 ? "bad" : "code" });
      if (s <= 1) {
        c.chips({ x: 20, y: 40, items: [{ t: "▮▮▮ audio", tone: "bridge" }, { t: "<think> the speaker sounds …", tone: "muted" }, { t: "[end]", tone: "bad", hl: true }], size: 13, maxW: 600 });
        c.text(20, 110, "nothing spoken: the turn ended inside thinking", { size: 13, tone: "bad" });
      } else {
        c.chips({ x: 20, y: 40, items: [{ t: "▮▮▮ audio", tone: "bridge" }, { t: "<think> … </think>", tone: "muted" }, { t: "answer", tone: "code", hl: s === 2 }], size: 13, maxW: 600 });
        c.text(20, 110, "1,801 steps re-anchor: think, close, answer", { size: 13, tone: "code" });
      }
      if (s >= 3) {
        c.text(20, 160, "transcription example", { size: 13, weight: 700 });
        c.chips({ x: 20, y: 172, items: [{ t: "▮▮▮ audio", tone: "bridge" }, { t: "<think></think>", tone: "muted", dashed: true, hl: s === 3 }, { t: "hello, I need …", tone: "paper" }], size: 13, maxW: 600 });
        c.text(20, 236, "empty block carries no loss", { size: 12, tone: "muted" });
      }
      if (s >= 4) c.box({ x: 20, y: 260, w: 600, h: 80, label: "SFT 2 · 791 steps: confirm 4-7-1-9 · accept corrections · short reply after interruptions", tone: "take", hl: true, size: 13 });
    };
  };

  // ---------------------------------------------------------- Machine 7
  D["rl3"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      c.box({ x: 10, y: 10, w: 620, h: 50, label: "GRPO · 8 samples · Adam 1e-6 · no KL", tone: "paper", hl: s === 1, mono: true, size: 13 });
      const cols = [
        { t: "1 · audio understanding", r: "reference answer: rules + LLM judge", at: 2, tone: "code" },
        { t: "2 · dialogue", r: "LLM judge + conversation rubric", at: 3, tone: "take" },
        { t: "3 · agentic", r: "did the whole call succeed?", at: 5, tone: "predict" },
      ];
      cols.forEach((col, i) => {
        const x = 10 + i * 210, on = s >= col.at;
        c.box({ x, y: 80, w: 200, h: 60, label: col.t, tone: col.tone, hl: s === col.at, dim: !on, size: 13 });
        c.box({ x, y: 150, w: 200, h: 100, label: on ? col.r : "", tone: "muted", dim: !on, size: 13 });
      });
      if (s >= 4) c.box({ x: 220, y: 270, w: 200, h: 70, label: "empty reply or unclosed <think> → 0", tone: "bad", hl: s === 4, size: 12 });
    };
  };

  // ---------------------------------------------------------- Machine 8
  D["reward"] = (fig, k) => {
    const ok = k.toggle({ label: "call", options: ["success", "failed"], value: "success" });
    const t = k.slider({ label: "this turn thinks", min: 0, max: 3000, step: 50, value: 300, fmt: (v) => `${v} tok` });
    const st = k.toggle({ label: "this turn's style", options: ["clean", "list/symbols"], value: "clean" });
    k.follow(ok, { 1: "success", 5: "failed" });
    k.follow(t, { 1: 300, 4: 1500, 5: 300 });
    k.follow(st, { 1: "clean", 4: "list/symbols", 5: "clean" });
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      const sv = ok.value === "success" ? 1 : 0, m = 0.2;                 // m: 1 of 5 replies flagged (our example)
      const R = sv - 0.3 * m;                                             // Eq. 1
      const Rbar = 0.45;                                                  // illustrative group mean
      const B = 512, cc = Math.min(2, (Math.max(0, t.value - B) + Math.max(0, t.value - 2500)) / 2500);
      const alpha = 0.6, styl = st.value === "clean" ? 0 : 1;
      const A = (R - Rbar) - alpha * cc - 0.5 * styl;                    // Eq. 1
      const row = (y, lab, val, tone, on, hl) => {
        c.box({ x: 10, y, w: 400, h: 46, label: lab, tone: "muted", dim: !on, hl, size: 13, mono: true });
        c.box({ x: 420, y, w: 210, h: 46, label: on ? val : "", tone, dim: !on, hl, mono: true, size: 14 });
      };
      row(10, "R = s − 0.3·m   (m = 1 of 5 flagged)", `${f2(sv)} − 0.06 = ${f2(R)}`, "paper", s >= 1, s === 1);
      row(66, "best failure vs worst success", "≤ 0   vs   ≥ 0.70", "code", s >= 2, s === 2);
      row(122, "R − R̄   (R̄ = 0.45, our group)", sg(R - Rbar), "paper", s >= 3, s === 3);
      row(178, `− α·c   (α 0.6, t ${t.value}, B 512)`, sg(-alpha * cc), "predict", s >= 4, s === 4);
      row(234, "− 0.5·style flag", sg(-0.5 * styl), "bad", s >= 4, s === 4);
      if (s >= 3) c.box({ x: 220, y: 294, w: 410, h: 56, label: `A for this turn = ${sg(A)}`, tone: A >= 0 ? "code" : "bad", hl: true, mono: true, size: 16 });
    };
  };

  // ---------------------------------------------------------- Machine 9
  D["thinkcost"] = (fig, k) => {
    const t = k.slider({ label: "thinking tokens", min: 0, max: 6000, step: 50, value: 900, fmt: (v) => `${v}` });
    const c = k.canvas(W, H);
    const cost = (x, B) => Math.min(2, (Math.max(0, x - B) + Math.max(0, x - 2500)) / 2500);   // §3.3
    return (s) => {
      c.clear();
      const xs = []; for (let x = 0; x <= 6000; x += 25) xs.push(x);
      const ser = [{ x: xs, y: xs.map((x) => cost(x, 512)), tone: "paper", label: "B = 512 (reply)" }];
      if (s >= 2) ser.push({ x: xs, y: xs.map((x) => cost(x, 1024)), tone: "code", label: "B = 1,024 (write)" });
      const p = c.plot({ series: ser, xmin: 0, xmax: 6000, ymin: 0, ymax: 2.6, h: 340, w: 640, xlabel: "thinking tokens t in one turn", ylabel: "cost c" });
      if (s >= 3) { c.path(`M${p.X(2500)},${p.Y(0)} L${p.X(2500)},${p.Y(2.6)}`, { tone: "predict", dash: true }); c.label(p.X(2500) + 6, p.Y(2.45), "slope doubles at 2,500", { size: 12, tone: "predict" }); }
      const cv = cost(t.value, 512);
      c.dot(p.X(t.value), p.Y(cv), { r: 7, tone: "predict" });
      c.label(p.X(t.value) + 10, p.Y(cv) - 12, s >= 4 ? `c ${f2(cv)} → α·c ${f2(0.6 * cv)}` : `c ${f2(cv)}`, { size: 12, mono: true, tone: "predict", weight: 700 });
    };
  };

  // ---------------------------------------------------------- Machine 10
  D["cascade"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      c.text(20, 22, "cascade", { size: 13, weight: 700, tone: s <= 2 ? "bad" : "muted" });
      const a1 = c.box({ x: 10, y: 34, w: 130, h: 56, label: "“4-7-1-9”", sub: "audio", tone: "bridge", dim: s > 2 });
      const a2 = c.box({ x: 180, y: 34, w: 120, h: 56, label: "ASR", tone: "muted", dim: s > 2 });
      const a3 = c.box({ x: 340, y: 34, w: 120, h: 56, label: "“4-7-9”", sub: "transcript", tone: "bad", hl: s === 1, dim: s > 2 });
      const a4 = c.box({ x: 500, y: 34, w: 130, h: 56, label: "LLM", tone: "take", dim: s > 2 });
      c.connect(a1, a2, { dim: s > 2 }); c.connect(a2, a3, { dim: s > 2 }); c.connect(a3, a4, { dim: s > 2 });
      if (s >= 2) { c.arrow(560, 104, 420, 104, { tone: "bad", dash: true, dim: s > 2 }); c.text(380, 108, "✗", { size: 20, tone: "bad", anchor: "middle", dim: s > 2 }); c.text(470, 128, "reward stops here", { size: 12, tone: "bad", anchor: "middle", dim: s > 2 }); }
      if (s >= 3) {
        c.text(20, 176, "Realtime1-Mini", { size: 13, weight: 700, tone: "code" });
        const b1 = c.box({ x: 10, y: 190, w: 130, h: 56, label: "“4-7-1-9”", sub: "audio", tone: "bridge" });
        const b2 = c.box({ x: 180, y: 190, w: 160, h: 56, label: "encoder + projector", sub: s >= 5 ? "❄ frozen" : "", tone: "bridge", hl: s === 5 });
        const b3 = c.box({ x: 380, y: 190, w: 250, h: 56, label: "Thinker reads audio tokens", tone: "take", hl: s === 3 });
        c.connect(b1, b2); c.connect(b2, b3);
        if (s >= 4) { c.box({ x: 380, y: 270, w: 250, h: 60, label: "“Was that 4-7-1-9?”", sub: "reward shapes how it listens", tone: "code", hl: s === 4 }); }
      }
    };
  };

  // ---------------------------------------------------------- Results
  D["rthink"] = (fig, k) => {
    const c = k.canvas(W, H);
    // Table 2: before agentic RL vs Realtime1-Mini (tokens per turn)
    const rows = [
      { label: "mean", values: [179, 142], at: 1 },
      { label: "median", values: [97, 85], at: 3 },
      { label: "90th percentile", values: [412, 325], at: 3 },
    ];
    return (s) => {
      c.clear();
      c.text(20, 20, "thinking tokens per turn · grey: before agentic RL · blue: after", { size: 12, tone: "muted" });
      c.bars({ x: 10, y: 34, w: 620, rowH: 50, labelW: 130, rows: rows.map((r) => ({ label: r.label, values: r.values, dim: s < r.at, hl: s === r.at })), tones: ["muted", "paper"], max: 420, fmt: (v) => `${v}` });
      c.box({ x: 10, y: 200, w: 300, h: 64, label: "turns over 512: 7.1% → 3.7%", sub: "Table 2", tone: "paper", hl: s === 2, dim: s < 2 });
      c.box({ x: 330, y: 200, w: 300, h: 64, label: "per call: 4,090 → 3,379", sub: "−17% · ~4% more turns", tone: "paper", hl: s === 4, dim: s < 4 });
      if (s >= 5) c.box({ x: 150, y: 290, w: 340, h: 50, label: "no run without the cost (§3.3)", tone: "bad", hl: true, size: 13 });
    };
  };

  D["rs2s"] = (fig, k) => {
    const m = k.toggle({ label: "score", options: ["Index", "BBA", "τ-Voice 2.0", "Task succ."], value: "Index" });
    k.follow(m, { 1: "Index", 2: "BBA", 3: "τ-Voice 2.0", 4: "Task succ.", 5: "Index" });
    const c = k.canvas(W, H);
    // Table 3: Index, BBA, τ-Voice 2.0, Task success
    const T = [
      ["Gemini 4 Live (High)", 86.6, 97.9, 79.3, 90.7], ["Grok Voice 3.0", 85.5, 98.5, 66.9, 94.8],
      ["Fish Realtime1-Mini", 84.9, 99.7, 80.7, 82.6], ["GPT-Live-1 (medium)", 83.6, 90.1, 80.4, 89.6],
      ["Eleven Realtime v1 Max", 80.2, 98.8, 57.8, 89.1], ["Qwen Audio 3.0 RT Plus", 75.5, 99.2, 59.8, 86.6],
      ["GPT-Realtime-2.1 High", 73.4, 95.8, 35.8, 91.3],
    ];
    return (s) => {
      c.clear();
      const j = ["Index", "BBA", "τ-Voice 2.0", "Task succ."].indexOf(m.value) + 1;
      const rows = T.map((r) => ({ label: r[0], values: r[0].startsWith("Fish") ? [NaN, r[j]] : [r[j], NaN], hl: r[0].startsWith("Fish") }))
        .sort((a, b) => (b.values[0] || b.values[1]) - (a.values[0] || a.values[1]));
      c.bars({ x: 10, y: 14, w: 620, rowH: 40, labelW: 190, rows, tones: ["muted", "take"], max: 100, fmt: (v) => v.toFixed(1) });
      if (s >= 5) c.text(620, 345, "time to first audio: 1.448 s (29th of 41)", { size: 12, anchor: "end", tone: "bad", weight: 700 });
    };
  };

  D["raudio"] = (fig, k) => {
    const m = k.toggle({ label: "benchmark", options: ["MMSU", "MMAR", "MMAU", "MultiChallenge"], value: "MMSU" });
    k.follow(m, { 1: "MMSU", 2: "MMAR", 3: "MMAU", 4: "MMAR", 5: "MultiChallenge" });
    const c = k.canvas(W, H);
    // Table 4 (MMAU, MMSU, MMAR) and Table 5 (APR)
    const T4 = {
      MMSU: [["Fish Realtime1-Mini", 84.3], ["Step-Audio-R1", 75.9], ["Qwen3-Omni-30B Thinking", 70.2], ["MiMo-Audio-7B", 61.7], ["Qwen3.5-Omni-Plus (larger)", 82.8], ["Gemini 3.1 Pro*", 81.3]],
      MMAR: [["Fish Realtime1-Mini", 72.0], ["Qwen3-Omni-30B Thinking*", 66.4], ["MiMo-Audio-7B", 63.6], ["Qwen3.5-Omni-Plus (larger)", 80.0], ["StepAudio 3 Realtime (larger)", 86.5], ["Gemini 3.1 Pro*", 83.7]],
      MMAU: [["Fish Realtime1-Mini", 76.9], ["Step-Audio-R1", 77.7], ["Qwen3-Omni-30B Instruct", 77.5], ["MiMo-Audio-7B", 74.9], ["Qwen3.5-Omni-Plus (larger)", 82.2], ["Gemini 3.1 Pro*", 81.1]],
      MultiChallenge: [["Gemini 4 Neon (high)", 72.57], ["Fish (self-run, GPT-5 Mini judge)", 63.6], ["Gemini 3.8 Flash (high)", 60.40], ["SOV-Omni-1-Mini", 59.69], ["Gemini 3 Pro Preview", 54.65], ["gpt-realtime-1.5", 29.87]],
    };
    return (s) => {
      c.clear();
      const rows = T4[m.value].map(([l, v]) => ({ label: l, values: l.startsWith("Fish") ? [NaN, v] : [v, NaN], hl: l.startsWith("Fish"), dim: s === 4 ? !(l.includes("larger") || l.startsWith("Fish")) : false }));
      c.bars({ x: 10, y: 14, w: 620, rowH: 44, labelW: 230, rows, tones: ["muted", "take"], max: 100, fmt: (v) => v.toFixed(1) });
      if (s >= 5) c.text(620, 345, "different judge from the board's o4-mini (§4.2)", { size: 12, anchor: "end", tone: "predict", weight: 700 });
    };
  };

  // ---------------------------------------------------------- Your move
  D["code"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      board(c, [
        ["Weights", "Hugging Face · community license", "code"],
        ["Full-duplex server", "realtime/ (ATD + Thinker + S2-Pro)", "code"],
        ["Benchmarks", "evals/tau_voice, audio_understanding", "code"],
        ["Training code", "not released", "bad"],
        ["Run here?", "no: ~70 GB BF16, no GPU", "predict"],
      ], s, { rowH: 68, split: 250 });
    };
  };

  D["review"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      board(c, [
        ["Does the thinking cost work?", "no ablation (§3.3)", "bad"],
        ["Is no-KL safe?", "no ablation · RL steps missing", "bad"],
        ["Judge sensitivity?", "+4.2 APR from judge (App. C.1)", "predict"],
        ["Generalises beyond simulator?", "Table 2: same environment", "predict"],
        ["Steelman", "third-party BBA and τ-Voice", "code"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      c.clear();
      board(c, [
        ["Reward from your labels?", "yes: like RL stage 1 (§3.3)", "code"],
        ["What to train?", "LLM only, encoder frozen", "code"],
        ["Groups of 8 all agree?", "zero signal: pick harder clips", "predict"],
        ["Format stable first?", "SFT repair before RL (§3.2)", "predict"],
        ["Verdict", "copy stage 1 · pilot no-KL", "take"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["try"] = (fig, k) => {
    const c = k.canvas(W, H);
    const IDEAS = [[0.35, 0.8, "thinking cost on/off"], [0.25, 0.55, "KL on/off"], [0.12, 0.38, "std on/off"], [0.8, 0.85, "cascade vs end-to-end"]];   // placement is our guess
    return (s) => {
      c.clear();
      const x0 = 70, x1 = 620, y0 = 310, y1 = 20;
      c.line(x0, y0, x1, y0, { tone: "muted" }); c.line(x0, y0, x0, y1, { tone: "muted" });
      c.text((x0 + x1) / 2, y0 + 30, "effort →", { anchor: "middle", size: 13, tone: "muted" });
      c.text(20, (y0 + y1) / 2, "learn ↑", { size: 13, tone: "muted" });
      IDEAS.forEach(([ex, ey, l], i) => {
        if (s < i + 1) return;
        const x = x0 + ex * (x1 - x0), y = y0 - ey * (y0 - y1);
        c.dot(x, y, { r: s === i + 1 ? 9 : 6, tone: s === i + 1 ? "predict" : "take" });
        c.label(x + 12, y - 10, l, { size: 13, weight: s === i + 1 ? 700 : 400 });
      });
    };
  };
})();
