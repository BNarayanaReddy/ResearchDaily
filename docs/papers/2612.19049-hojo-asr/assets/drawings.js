/* Drawings for the Hojo-ASR lesson. One entry per data-draw name; each is
   redrawn on every step and control change. Numbers from the paper carry a
   // Table N or // §N comment; numbers from the released code or config say
   so. Everything else is illustrative layout, the running example (a 6 s
   meeting clip: "let's push the launch to Friday"), or our arithmetic, as
   each page's caption says. */
(function () {
  window.RD = window.RD || {}; RD.drawings = RD.drawings || {};
  const D = RD.drawings;
  const W = 640, H = 360;
  let k0 = null;   // set in each factory so helpers can make raw SVG elements

  // ---------------------------------------------------------------- helpers
  const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const f2 = (v) => v.toFixed(2).replace("-", "−");
  const f1 = (v) => v.toFixed(1).replace("-", "−");
  const sg = (v, d = 2) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d);

  // A synthetic waveform drawn as a path (illustrative).
  const wave = (c, x, y, w, h, seed, o = {}) => {
    const r = rng(seed), n = Math.max(20, Math.round(w / 2.5));
    let d = "";
    for (let i = 0; i <= n; i++) {
      const t = i / n, px = x + t * w;
      const env = (0.35 + 0.65 * Math.abs(Math.sin(t * 9 + seed))) * (0.6 + 0.4 * r());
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

  // 2-D gradient arrows shared by the conflict and CAGrad pages (illustrative).
  // Angle a in degrees between German (long) and French (short).
  const vecs = (a) => {
    const a1 = 12 * Math.PI / 180, a2 = a1 + a * Math.PI / 180;
    const g1 = [170 * Math.cos(a1), 170 * Math.sin(a1)], g2 = [80 * Math.cos(a2), 80 * Math.sin(a2)];
    return { g1, g2, g0: [(g1[0] + g2[0]) / 2, (g1[1] + g2[1]) / 2] };
  };
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
  const nrm = (u) => Math.hypot(u[0], u[1]);
  const vArrow = (c, O, v, o) => c.arrow(O[0], O[1], O[0] + v[0], O[1] - v[1], o);

  // ============================================================ TOOLBOX
  D["llm-asr"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      // classic row
      c.text(14, 22, "classic ASR", { size: 12, tone: "muted", weight: 700 });
      c.box({ x: 14, y: 32, w: 110, h: 50, tone: "bridge", dim: s >= 2 });
      wave(c, 22, 37, 94, 40, 3, { dim: s >= 2 });
      c.arrow(126, 57, 176, 57, { dim: s >= 2 });
      c.box({ x: 178, y: 32, w: 230, h: 50, label: "CTC / attention decoder", sub: "sound → text, bottom-up", tone: "muted", hl: s === 1, dim: s >= 2 });
      c.arrow(410, 57, 460, 57, { dim: s >= 2 });
      c.box({ x: 462, y: 32, w: 164, h: 50, label: "text", tone: "muted", dim: s >= 2 });
      if (s < 2) return;
      // speech-LLM row
      c.text(14, 128, "speech LLM", { size: 12, tone: "take", weight: 700 });
      c.box({ x: 14, y: 138, w: 110, h: 64, tone: "bridge" });
      wave(c, 22, 146, 94, 48, 3);
      c.arrow(126, 170, 150, 170);
      c.box({ x: 152, y: 138, w: 130, h: 64, label: "encoder", sub: "sound → vectors", tone: "bridge", hl: s === 3 });
      c.arrow(284, 170, 304, 170);
      c.box({ x: 306, y: 138, w: 120, h: 64, label: "adapter", sub: "→ LLM space", tone: "take", hl: s === 3 });
      c.arrow(428, 170, 448, 170);
      c.box({ x: 450, y: 138, w: 176, h: 64, label: "pretrained LLM", sub: "writes the text", tone: "paper", hl: s === 2 || s === 4 });
      if (s >= 4) {
        const ch = c.chips({ x: 40, y: 246, size: 14, items: [
          { t: "let's" }, { t: "push" }, { t: "the" }, { t: "launch", tone: "code", hl: true }, { t: "to" }, { t: "Friday" }] });
        c.chips({ x: ch[3].x - 6, y: 288, size: 13, items: [{ t: "lunch?", tone: "bad", dashed: true }] });
        c.text(370, 304, "context decides", { size: 13, tone: "code" });
      }
      if (s >= 5) c.box({ x: 14, y: 322, w: 612, h: 32, label: "Qwen-Audio · SALMONN · Hojo-ASR", tone: "muted", hl: true, size: 13 });
    };
  };

  D["grpo-wer"] = (fig, k) => {
    const clip = k.toggle({ label: "clip", options: ["meeting clip", "easy clip"], value: "meeting clip" });
    k.follow(clip, { 1: "meeting clip", 4: "easy clip", 5: "meeting clip" });
    const c = k.canvas(W, H);
    const HYP = {   // illustrative hypotheses; reference has 6 words
      "meeting clip": [["let's push the launch to Friday", 0], ["let's push the lunch to Friday", 1], ["let's push lunch to Friday", 2], ["push the lunch to fry day", 4]],
      "easy clip": [["let's push the launch to Friday", 0], ["let's push the launch to Friday", 0], ["let's push the launch to Friday", 0], ["let's push the launch to Friday", 0]],
    };
    return (s) => {
      k0 = k; c.clear();
      const H4 = HYP[clip.value];
      const R = H4.map(([, e]) => 1 - e / 6);                         // r = 1 − WER (§3.2)
      const mu = R.reduce((a, b) => a + b, 0) / 4;
      const sd = Math.sqrt(R.reduce((a, b) => a + (b - mu) ** 2, 0) / 4);
      const A = R.map((r) => (sd > 1e-9 ? (r - mu) / sd : 0));
      c.text(20, 22, "hypothesis", { size: 12, tone: "muted" });
      if (s >= 2) { c.text(372, 22, "WER", { size: 12, tone: "muted", anchor: "middle" }); c.text(430, 22, "r", { size: 12, tone: "muted", anchor: "middle" }); }
      if (s >= 3) c.text(545, 22, "advantage", { size: 12, tone: "muted", anchor: "middle" });
      H4.forEach(([t, e], i) => {
        const y = 36 + i * 58;
        c.box({ x: 14, y, w: 330, h: 44, tone: "bridge", hl: s === 1 });
        c.text(26, y + 27, t, { size: 13, mono: true, maxW: 310, lines: 1, inBox: true });
        if (s >= 2) {
          c.text(372, y + 27, `${e}/6`, { size: 13, mono: true, anchor: "middle", tone: e ? "bad" : "code" });
          c.text(430, y + 27, f2(R[i]), { size: 13, mono: true, anchor: "middle", tone: "paper", weight: s === 2 ? 700 : 400 });
        }
        if (s >= 3) {
          const cx = 545, w = Math.min(70, Math.abs(A[i]) * 45);
          c.line(cx, y + 6, cx, y + 38, { tone: "muted" });
          if (w > 0.5) c.add(k.h("rect", { x: A[i] >= 0 ? cx : cx - w, y: y + 12, width: w, height: 20, rx: 3, class: `f-${A[i] >= 0 ? "code" : "bad"} soft` }));
          c.text(A[i] >= 0 ? cx - 8 : cx + 8, y + 27, sg(A[i]), { size: 12, mono: true, anchor: A[i] >= 0 ? "end" : "start", tone: A[i] >= 0 ? "code" : "bad", weight: 700 });
        }
      });
      if (s >= 3) c.box({ x: 14, y: 274, w: 400, h: 34, label: `mean ${f2(mu)} · std ${f2(sd)}`, tone: "predict", mono: true, size: 13, hl: s === 3 || s === 4 });
      if (s === 4) c.box({ x: 424, y: 274, w: 202, h: 34, label: "std 0 → no signal", tone: "bad", hl: true, size: 13 });
      if (s >= 5) c.box({ x: 14, y: 318, w: 612, h: 34, label: "reward needs only the reference transcript", tone: "code", hl: true, size: 13 });
    };
  };

  D["conflict"] = (fig, k) => {
    const ang = k.slider({ label: "angle between gradients", min: 20, max: 170, step: 1, value: 50, fmt: (v) => `${v}°` });
    k.follow(ang, { 1: 50, 3: 135 });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const { g1, g2, g0 } = vecs(ang.value), O = [250, 215];
      const cos = dot(g1, g2) / (nrm(g1) * nrm(g2));
      const p1 = dot(g0, g1) / nrm(g1), p2 = dot(g0, g2) / nrm(g2);   // progress along each language
      c.dot(O[0], O[1], { tone: "muted", r: 4 });
      vArrow(c, O, g1, { tone: "paper", width: 2.6 });
      vArrow(c, O, g2, { tone: "bridge", width: 2.6 });
      c.label(O[0] + g1[0] + 6, O[1] - g1[1] - 6, "German", { size: 13, tone: "paper", weight: 700 });
      c.label(O[0] + g2[0] - 6, O[1] - g2[1] - 8, "French", { size: 13, tone: "bridge", weight: 700, anchor: "end" });
      if (s >= 2) {
        vArrow(c, O, g0, { tone: "predict", width: 2.4, dash: true });
        c.label(O[0] + g0[0] + 6, O[1] - g0[1] + 16, "average", { size: 12.5, tone: "predict" });
      }
      const x = 440;
      if (s >= 3) c.box({ x, y: 30, w: 186, h: 50, label: `cos = ${f2(cos)}`, sub: cos < 0 ? "conflict" : "no conflict", tone: cos < 0 ? "bad" : "code", mono: true, hl: s === 3 });
      if (s >= 2) {
        c.box({ x, y: 96, w: 186, h: 50, label: `German ${sg(p1 / 100)}`, sub: "progress along it", tone: p1 >= 0 ? "code" : "bad", mono: true, hl: s === 2 });
        c.box({ x, y: 156, w: 186, h: 50, label: `French ${sg(p2 / 100)}`, sub: "progress along it", tone: p2 >= 0 ? "code" : "bad", mono: true, hl: s === 4 || s === 2 });
      }
      if (s >= 5) c.box({ x: 14, y: 300, w: 612, h: 44, label: "Pareto-optimal: no language improves without another getting worse", tone: "take", hl: true, size: 13 });
    };
  };

  // ============================================================ THE RECIPE
  D["whole"] = (fig, k) => {
    const c = k.canvas(W, H);
    // §2.1: encoder ≈0.6B, adapter ≈46M, LLM Qwen3-4B; layer counts from released config files
    const px = 117;   // pixels per billion parameters
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 14, y: 20, w: 260, h: 56, tone: "bridge", hl: s === 1 });
      wave(c, 24, 26, 240, 44, 7);
      c.text(286, 46, "6 s meeting clip", { size: 13, weight: 700 });
      c.text(286, 66, "\"let's push the launch to Friday\"", { size: 12, tone: "muted" });
      const y = 130, h = 84;
      const ew = 0.6 * px, aw = 40, lw = 4.0 * px;
      if (s >= 2) {
        c.arrow(60, 78, 60, y - 4, { tone: "muted" });
        c.box({ x: 14, y, w: ew, h, label: "enc.", sub: "0.6B", tone: "bridge", hl: s === 2 });
        c.text(14, y + h + 20, "32 layers · 1280 wide", { size: 11.5, tone: "muted", mono: true });
      }
      if (s >= 3) {
        c.box({ x: 14 + ew + 8, y, w: aw, h, tone: "take", hl: s === 3 || s === 5, solid: s === 5 });
        c.text(14 + ew + 8 + aw / 2, y - 10, "adapter 46M", { size: 12, tone: "take", anchor: "middle", weight: 700 });
        c.text(14 + ew + 8, y + h + 40, "2 Conformer blocks", { size: 11.5, tone: "muted", mono: true });
      }
      if (s >= 4) {
        const lx = 14 + ew + aw + 16;
        c.box({ x: lx, y, w: Math.min(lw, 626 - lx), h, label: "Qwen3-4B LLM", sub: "4.0B", tone: "paper", hl: s === 4 });
        c.text(lx + 160, y + h + 20, "36 layers · 2560 wide", { size: 11.5, tone: "muted", mono: true });
        c.chips({ x: 300, y: 290, size: 13, items: ["let's", "push", "the", "launch", "to", "Friday"].map((t) => ({ t, tone: "paper" })) });
        c.arrow(420, y + h + 26, 420, 286, { tone: "muted" });
      }
      if (s >= 5) c.box({ x: 14, y: 306, w: 270, h: 40, label: "adapter ≈ 1% of 4.6B", tone: "take", hl: true, size: 13 });
    };
  };

  // Encoder output length, as in the released code's _get_feat_extract_output_lengths(n, 3000)
  const encLen = (frames) => {
    const leave = frames % 3000, feat = Math.floor((leave - 1) / 2) + 1;
    return Math.floor((Math.floor((feat - 1) / 2) + 1 - 1) / 2) + 1 + Math.floor(frames / 3000) * 375;
  };

  D["shapes"] = (fig, k) => {
    const sec = k.slider({ label: "clip length", min: 1, max: 30, step: 1, value: 6, fmt: (v) => `${v} s` });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const fr = 100 * sec.value, n = encLen(fr), cap = Math.max(10, Math.min(200, 2 * n + 10));
      const bw = (v, max) => Math.max(18, (v / max) * 440);
      const row = (i, label, w, txt, tone, on) => {
        const y = 14 + i * 58;
        c.text(14, y + 26, label, { size: 12.5, tone: "muted", maxW: 150, lines: 2, valign: "middle" });
        c.box({ x: 170, y, w, h: 40, tone, hl: on });
        c.text(170 + w + 10, y + 25, txt, { size: 13, mono: true, tone, weight: on ? 700 : 400 });
      };
      row(0, "mel features", bw(fr, 3000), `${fr} × 128`, "bridge", s === 1);
      if (s >= 2) row(1, "encoder out", bw(n, 3000) , `${n} × 2048`, "bridge", s === 2);
      if (s >= 3) row(2, "adapter out", bw(n, 3000), `${n} × 2560`, "take", s === 3);
      if (s >= 4) {
        const y = 14 + 3 * 58;
        c.text(14, y + 26, "LLM prompt", { size: 12.5, tone: "muted" });
        c.chips({ x: 170, y: y + 7, size: 12.5, items: [{ t: "<|im_start|>", tone: "muted" }, { t: `speech × ${n}`, tone: "take", hl: s === 4 }, { t: "<BOT>", tone: "muted" }] });
        c.text(626, y + 26, `= ${n + 2}`, { size: 13, mono: true, anchor: "end", weight: 700 });
      }
      if (s >= 5) {
        const y = 14 + 4 * 58;
        c.text(14, y + 26, "text out", { size: 12.5, tone: "muted" });
        c.box({ x: 170, y, w: 456, h: 40, label: `beam 4 · at most ${cap} tokens`, sub: `min(200, 2×${n}+10)`, tone: "paper", hl: true, size: 13 });
      }
      c.text(14, 352, "10 ms frames · 8× fewer after the encoder · 80 ms per vector", { size: 11.5, tone: "muted" });
    };
  };

  D["data"] = (fig, k) => {
    const c = k.canvas(W, H);
    // filters from §2.2 / Fig. 2; widths illustrative (no counts reported)
    const R = [
      ["raw speech + TTS from text", 600, "bridge"],
      ["drop noisy, broken, silent", 500, "bridge"],
      ["multi-model WER < 25%", 400, "paper"],
      ["language · format · duration rules", 340, "paper"],
      ["+ hard cases: erhua, code-switch, long", 380, "code"],
    ];
    return (s) => {
      k0 = k; c.clear();
      R.forEach(([l, w, t], i) => {
        if (s < i + 1) return;
        const y = 12 + i * 58;
        c.box({ x: (640 - w) / 2, y, w, h: 46, label: l, tone: t, hl: s === i + 1, size: 13 });
        if (i) c.arrow(320, y - 12, 320, y - 1, { tone: "muted" });
      });
      if (s >= 6) c.box({ x: 120, y: 306, w: 400, h: 44, label: "hours kept: not reported", tone: "bad", hl: true, size: 14 });
    };
  };

  D["stages"] = (fig, k) => {
    const c = k.canvas(W, H);
    // §3.1: T = trained, F = frozen, ? = not stated
    const S = [
      ["Stage 1", "F", "T", "F", "zh:en 1:1"],
      ["Stage 2", "T", "F", "F", "zh + en"],
      ["Stage 3", "F", "F", "T", "zh + en"],
      ["Stage 4", "T", "F", "T", "zh:en:dialect 1:1:1"],
      ["Stage 5", "T", "?", "T", "+ 9 languages"],
    ];
    const cols = [["encoder", 120, "bridge"], ["adapter", 230, "take"], ["LLM", 340, "paper"]];
    return (s) => {
      k0 = k; c.clear();
      cols.forEach(([l, x, t]) => c.text(x + 50, 22, l, { size: 13, anchor: "middle", tone: t, weight: 700 }));
      c.text(456, 22, "data", { size: 13, tone: "muted", weight: 700 });
      S.forEach((r, i) => {
        if (s < i + 1 && !(s >= 6)) return;
        const y = 34 + i * 50, now = s === i + 1;
        c.text(14, y + 26, r[0], { size: 13, weight: now ? 700 : 400 });
        cols.forEach(([, x, t], j) => {
          const v = r[j + 1];
          c.box({ x, y, w: 100, h: 40, label: v === "T" ? "train" : v === "F" ? "frozen" : "not stated", tone: v === "T" ? t : "muted", solid: v === "T", hl: now && v === "T", dashed: v === "?", size: 12.5 });
        });
        c.text(456, y + 26, r[4], { size: 12.5, mono: true, tone: now ? "ink" : "muted", maxW: 176, lines: 1 });
      });
      if (s >= 6) c.box({ x: 14, y: 300, w: 612, h: 44, label: "claimed: joint training is unstable (§1) · no stage ablation", tone: "bad", hl: true, size: 13 });
    };
  };

  D["stage6"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const B = [
        { x: 20, y: 20, label: "test set by topic", sub: "real speech", tone: "bridge" },
        { x: 340, y: 20, label: "error attribution", sub: "why it fails", tone: "bad" },
        { x: 340, y: 196, label: "TTS synthesis", sub: "weak topics, channels", tone: "take" },
        { x: 340, y: 286, label: "+ long-tail real speech", sub: "zh · en · dialects", tone: "bridge" },
        { x: 20, y: 196, label: "fine-tune + select", sub: "several rounds", tone: "code" },
      ];
      B.forEach((b, i) => { if (s >= i + 1) c.box({ ...b, w: 280, h: 56, hl: s === i + 1 }); });
      if (s >= 2) {
        c.arrow(302, 48, 338, 48, { tone: "muted" });
        c.chips({ x: 300, y: 92, size: 12, maxW: 330, items: ["accent", "low-resource", "noise", "short clips"].map((t) => ({ t, tone: "bad", hl: s === 2 })) });
      }
      if (s >= 3) c.arrow(480, 160, 480, 194, { tone: "muted" });
      if (s >= 4) c.arrow(338, 300, 160, 254, { tone: "muted" });
      if (s >= 5) { c.arrow(338, 224, 302, 224, { tone: "muted" }); c.arrow(160, 194, 160, 78, { tone: "predict", label: "repeat" }); }
    };
  };

  D["rl-data"] = (fig, k) => {
    const w = k.slider({ label: "our clip's WER", min: 0, max: 80, step: 1, value: 17, fmt: (v) => `${v}%` });
    k.follow(w, { 1: 17, 3: 0, 4: 33, 5: 67 });
    const c = k.canvas(W, H);
    // §3.2 bins
    const BINS = [
      [0, 0.8, "0%", "a pinch: stability anchor", "code"],
      [5, 25, "5–25%", "main samples", "paper"],
      [25, 50, "25–50%", "hard: keep the share small", "predict"],
      [50, 80, ">50%", "ignored: rewards unreliable", "bad"],
    ];
    return (s) => {
      k0 = k; c.clear();
      const x0 = 40, x1 = 610, X = (v) => x0 + (v / 80) * (x1 - x0);
      const v = w.value;
      const now = v === 0 ? 0 : v >= 50 ? 3 : v >= 25 ? 2 : v >= 5 ? 1 : -1;
      BINS.forEach(([a, b, l, , t], i) => {
        const on = i === now;
        c.add(k.h("rect", { x: X(a), y: 70, width: Math.max(6, X(b) - X(a)), height: 90, rx: 4, class: `f-${t} ${on ? "soft" : "softer"} s-${t}`, "stroke-width": on ? 2.5 : 1 }));
        c.text(X(a) + Math.max(6, X(b) - X(a)) / 2, 60, l, { size: 12.5, anchor: "middle", tone: t, weight: on ? 700 : 400 });
      });
      c.text(X(2.5), 120, "?", { size: 13, anchor: "middle", tone: "muted" });
      c.line(x0, 160, x1, 160, { tone: "muted" });
      [0, 10, 20, 30, 40, 50, 60, 70, 80].forEach((t) => c.text(X(t), 180, `${t}`, { size: 11, anchor: "middle", tone: "muted" }));
      c.text(x1, 200, "WER under the SFT model (%)", { size: 12, anchor: "end", tone: "muted" });
      c.line(X(v), 40, X(v), 166, { tone: "ink", width: 2.4 });
      c.dot(X(v), 40, { tone: "ink", r: 6 });
      const lab = now >= 0 ? BINS[now][3] : "1–4%: not mentioned in the paper";
      const tone = now >= 0 ? BINS[now][4] : "muted";
      c.box({ x: 40, y: 230, w: 570, h: 50, label: `${v}% → ${lab}`, tone, hl: true, size: 14 });
      c.text(40, 320, "1 wrong word in 6 ≈ 17% · our clip lands in the main bin", { size: 12, tone: "muted" });
    };
  };

  D["leash"] = (fig, k) => {
    const d = k.slider({ label: "how far RL moves", min: 0, max: 1, step: 0.05, value: 0, fmt: (v) => v.toFixed(2) });
    k.follow(d, { 1: 0, 2: 0.6 });
    const c = k.canvas(W, H);
    const WORDS = ["launch", "lunch", "lounge", "other"];
    const REF = [0.55, 0.35, 0.05, 0.05], TGT = [0.97, 0.01, 0.01, 0.01];   // illustrative
    return (s) => {
      k0 = k; c.clear();
      const P = REF.map((r, i) => (1 - d.value) * r + d.value * TGT[i]);
      const kl = P.reduce((a, p, i) => a + p * Math.log(p / REF[i]), 0);
      c.text(14, 22, "next word after \"push the …\"", { size: 13, tone: "muted" });
      c.text(14, 42, "grey: frozen SFT reference · violet: RL model", { size: 12, tone: "muted" });
      const base = 230, sc = 160;
      WORDS.forEach((wd, i) => {
        const x = 30 + i * 100;
        c.add(k.h("rect", { x, y: base - REF[i] * sc, width: 34, height: REF[i] * sc, rx: 3, class: "f-muted soft" }));
        if (s >= 2) c.add(k.h("rect", { x: x + 38, y: base - P[i] * sc, width: 34, height: P[i] * sc, rx: 3, class: `f-take ${s === 2 ? "soft" : "softer"} s-take` }));
        c.text(x + 36, base + 20, wd, { size: 12.5, anchor: "middle", mono: true });
      });
      c.line(20, base, 420, base, { tone: "muted" });
      if (s >= 3) c.box({ x: 440, y: 60, w: 186, h: 54, label: `KL = ${kl.toFixed(3)}`, sub: "Σ p log(p / ref)", tone: "predict", mono: true, hl: s === 3 });
      if (s >= 4) c.box({ x: 440, y: 130, w: 186, h: 54, label: `λ·KL = ${(0.002 * kl).toFixed(5)}`, sub: "λ = 0.002", tone: "take", mono: true, hl: s === 4, size: 13 });
      if (s >= 5) {
        c.chips({ x: 14, y: 284, size: 13, items: [{ t: "to", tone: "bad" }, { t: "to", tone: "bad" }, { t: "to", tone: "bad" }, { t: "Fri#day", tone: "bad", dashed: true }] });
        c.box({ x: 330, y: 280, w: 296, h: 40, label: "decoding: repetition penalty 2.0", tone: "code", hl: true, size: 13 });
      }
    };
  };

  D["moo"] = (fig, k) => {
    const c = k.canvas(W, H);
    const L = ["German", "French", "Italian", "Spanish", "Portug."];
    return (s) => {
      k0 = k; c.clear();
      L.forEach((l, i) => {
        const x = 14 + i * 124;
        c.box({ x, y: 14, w: 116, h: 54, label: s >= 2 ? `GPU ${i + 1}` : l, sub: s >= 2 ? `${l} only` : "own loss", tone: "bridge", hl: s <= 2 });
        if (s >= 2) { c.arrow(x + 58, 70, x + 58, 104, { tone: "paper" }); c.text(x + 58, 122, `g_${l.slice(0, 2).toLowerCase()}`, { size: 13, mono: true, anchor: "middle", tone: "paper" }); }
      });
      if (s >= 3) {
        c.box({ x: 14, y: 146, w: 296, h: 50, label: "DDP all-reduce average", sub: "switched off", tone: "bad", dashed: true, hl: s === 3 });
        c.line(24, 152, 300, 190, { tone: "bad", width: 2 });
      }
      if (s >= 4) {
        c.box({ x: 330, y: 146, w: 296, h: 50, label: "conflict-aware merge", sub: "CAGrad (default)", tone: "take", hl: s === 4 });
        c.arrow(478, 198, 478, 232, { tone: "take" });
        c.box({ x: 330, y: 234, w: 296, h: 44, label: "one shared update", tone: "code", hl: s === 4 });
      }
      if (s >= 5) {
        c.text(14, 236, "per parameter bucket:", { size: 12.5, tone: "muted" });
        for (let i = 0; i < 12; i++) c.box({ x: 14 + (i % 6) * 48, y: 250 + Math.floor(i / 6) * 36, w: 42, h: 30, tone: i === 3 ? "predict" : "muted", hl: i === 3 });
        c.text(14, 340, "each bucket negotiates its own direction", { size: 12, tone: "predict" });
      }
    };
  };

  D["cagrad"] = (fig, k) => {
    const m = k.toggle({ label: "rule", options: ["Average", "PCGrad", "CAGrad", "MGDA"], value: "Average" });
    k.follow(m, { 1: "Average", 2: "PCGrad", 3: "CAGrad", 5: "MGDA" });
    const ang = k.slider({ label: "angle", min: 20, max: 170, step: 1, value: 135, fmt: (v) => `${v}°` });
    const c = k.canvas(W, H);
    const C = 0.5;   // CAGrad radius: our choice, not reported
    return (s) => {
      k0 = k; c.clear();
      const { g1, g2, g0 } = vecs(ang.value), O = [230, 215];
      let d = g0;
      if (m.value === "PCGrad") {
        const pr = (a, b) => { const t = dot(a, b); return t < 0 ? [a[0] - (t / dot(b, b)) * b[0], a[1] - (t / dot(b, b)) * b[1]] : a; };
        const a = pr(g1, g2), b = pr(g2, g1); d = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      } else if (m.value === "CAGrad") {
        const R0 = C * nrm(g0); let best = -1e9;
        for (let ri = 0; ri <= 20; ri++) for (let ai = 0; ai < 180; ai++) {
          const r = (ri / 20) * R0, th = (ai / 180) * 2 * Math.PI, cand = [g0[0] + r * Math.cos(th), g0[1] + r * Math.sin(th)];
          const v = Math.min(dot(g1, cand), dot(g2, cand));
          if (v > best) { best = v; d = cand; }
        }
        c.add(k.h("circle", { cx: O[0] + g0[0], cy: O[1] - g0[1], r: R0, class: "f-none s-predict", "stroke-dasharray": "4 4", "stroke-width": 1.4 }));
      } else if (m.value === "MGDA") {
        const df = [g1[0] - g2[0], g1[1] - g2[1]];
        const al = Math.max(0, Math.min(1, dot([-g2[0], -g2[1]], df) / dot(df, df)));
        d = [al * g1[0] + (1 - al) * g2[0], al * g1[1] + (1 - al) * g2[1]];
      }
      c.dot(O[0], O[1], { tone: "muted", r: 4 });
      vArrow(c, O, g1, { tone: "paper", width: 2.2 });
      vArrow(c, O, g2, { tone: "bridge", width: 2.2 });
      c.label(O[0] + g1[0] + 6, O[1] - g1[1] - 6, "German", { size: 12.5, tone: "paper", weight: 700 });
      c.label(O[0] + g2[0] - 6, O[1] - g2[1] - 8, "French", { size: 12.5, tone: "bridge", weight: 700, anchor: "end" });
      if (m.value !== "Average") vArrow(c, O, g0, { tone: "muted", width: 1.4, dash: true });
      vArrow(c, O, d, { tone: "predict", width: 3.2 });
      c.label(O[0] + d[0] - 10, O[1] - d[1] - 12, m.value, { size: 13, tone: "predict", weight: 700 });
      const p1 = dot(d, g1) / nrm(g1) / 100, p2 = dot(d, g2) / nrm(g2) / 100;   // same units as the conflict page
      const x = 440, on = s === 4;
      c.box({ x, y: 30, w: 186, h: 50, label: `German ${sg(p1)}`, sub: "progress along it", tone: p1 >= 0 ? "code" : "bad", mono: true, hl: on });
      c.box({ x, y: 92, w: 186, h: 50, label: `French ${sg(p2)}`, sub: "progress along it", tone: p2 >= 0 ? "code" : "bad", mono: true, hl: on || s === 1 });
      c.box({ x, y: 154, w: 186, h: 50, label: `total ${sg(p1 + p2)}`, tone: "muted", mono: true, hl: on });
      c.text(14, 346, "c = 0.5 (our choice) · arrows illustrative", { size: 11.5, tone: "muted" });
    };
  };

  D["stream"] = (fig, k) => {
    const n = k.slider({ label: "chunks heard", min: 1, max: 6, step: 1, value: 1 });
    k.follow(n, { 1: 1, 2: 2, 3: 4, 5: 6 });
    const c = k.canvas(W, H);
    const TXT = ["let's", "push", "the", "launch", "to", "Friday"];   // illustrative split
    return (s) => {
      k0 = k; c.clear();
      const N = n.value;
      c.text(14, 20, "audio, 320 ms chunks · 4 speech vectors each", { size: 12.5, tone: "muted" });
      for (let i = 0; i < 6; i++) {
        const x = 14 + i * 102, on = i < N;
        c.box({ x, y: 52, w: 96, h: 44, tone: "bridge", dim: !on, hl: on && i === N - 1 && s <= 2 });
        for (let j = 0; j < 4; j++) c.add(k.h("rect", { x: x + 8 + j * 21, y: 64, width: 17, height: 20, rx: 2, class: `f-bridge ${on ? "soft" : "softer"}` }));
        if (s >= 4 && on) { c.text(x + 48, 118, TXT[i], { size: 12.5, mono: true, anchor: "middle", tone: "paper" }); c.line(x + 48, 98, x + 48, 106, { tone: "paper" }); }
      }
      if (s >= 4) c.text(626, 140, "CTC forced alignment → labels", { size: 12, anchor: "end", tone: "paper" });
      if (s >= 5) {
        const a = Math.max(0, N - 5);
        c.line(14 + a * 102, 46, 14 + (N - 1) * 102 + 96, 46, { tone: "predict", width: 3 });
        c.text(14 + a * 102, 40, "left context: 5 chunks", { size: 11.5, tone: "predict" });
      }
      if (s >= 2) {
        c.text(14, 176, "LLM prompt", { size: 12.5, tone: "muted" });
        const items = [];
        for (let i = 0; i < N; i++) { items.push({ t: `S${i + 1}×4`, tone: "take", hl: i === N - 1 }); items.push({ t: TXT[i], tone: "paper", hl: i === N - 1 }); }
        const ch = c.chips({ x: 14, y: 188, size: 13, maxW: 612, items });
        if (s >= 3) c.text(14, ch.bottom + 26, `prompt so far: ${N * 4} speech vectors + ${N} text pieces`, { size: 12.5, mono: true, tone: "predict" });
      }
    };
  };

  D["lid"] = (fig, k) => {
    const c = k.canvas(W, H);
    // Table 5
    const T = [1.0, 1.5, 2.0, 2.5];
    const A = { Chinese: [98.5, 99.7, 99.9, 100], English: [89.2, 96.6, 98.1, 99.2], Cantonese: [99.4, 100, 99.9, 100],
      Japanese: [89.1, 93.8, 93.8, 94.3], French: [90.7, 97.5, 99.3, 99.5], Spanish: [91.2, 98.6, 99.6, 99.9] };
    const TONE = { Chinese: "paper", English: "predict", Japanese: "bad" };
    return (s) => {
      k0 = k; c.clear();
      const hlL = { 2: ["Chinese", "English"], 4: ["Japanese"] }[s] || [];
      const series = Object.entries(A).map(([l, y]) => ({ x: T, y, tone: TONE[l] || "muted", dots: true, dim: hlL.length > 0 && !hlL.includes(l), hl: hlL.includes(l) }));
      const p = c.plot({ x: 0, y: 40, w: 640, h: 320, series, xmin: 0.9, xmax: 2.6, ymin: 88, ymax: 100.5,
        xlabel: "seconds of audio heard", ylabel: "accuracy (%)" });
      c.text(14, 18, "layer 25 → average over time → classifier", { size: 12.5, tone: s === 1 ? "take" : "muted", weight: s === 1 ? 700 : 400 });
      c.text(626, 18, "blue zh · amber en · red ja · grey others", { size: 11.5, anchor: "end", tone: "muted" });
      if (s === 2) { c.label(p.X(1.0) + 10, p.Y(98.5) + 4, "zh 98.5", { size: 12, tone: "paper" }); c.label(p.X(1.0) + 10, p.Y(89.2) + 4, "en 89.2", { size: 12, tone: "predict" }); }
      if (s >= 3) c.line(p.X(2.0), p.Y(88), p.X(2.0), p.Y(100.5), { tone: "predict", dash: true });
      if (s === 3) c.label(p.X(2.0) + 8, p.Y(96), "2 s: most ≥ 98%", { size: 12, tone: "predict" });
      if (s >= 4) c.label(p.X(2.0), p.Y(93.8) + 18, "ja stuck at 93.8–94.3", { size: 12, tone: "bad", weight: 700 });
    };
  };

  D["punct"] = (fig, k) => {
    const t = k.toggle({ label: "sentence", options: ["statement", "question"], value: "statement" });
    k.follow(t, { 1: "statement", 4: "question" });
    const c = k.canvas(W, H);
    const SEN = {
      statement: [["let's", "push", "the", "launch", "to", "Friday", "<eos>"], ["", "", "", "", "", "", "."]],
      question: [["should", "we", "push", "the", "launch", "to", "Friday", "<eos>"], ["", "", "", "", "", "", "", "?"]],
    };
    return (s) => {
      k0 = k; c.clear();
      c.box({ x: 14, y: 14, w: 612, h: 54, label: "speech LLM (frozen)", sub: "ASR weights unchanged", tone: "muted", hl: s === 1 });
      const [tok, lab] = SEN[t.value];
      const tw = 612 / tok.length;
      tok.forEach((w, i) => {
        const x = 14 + i * tw;
        c.box({ x: x + 3, y: 120, w: tw - 6, h: 40, label: w, tone: "paper", mono: true, size: 12 });
        c.arrow(x + tw / 2, 70, x + tw / 2, 118, { tone: "muted" });
        if (s >= 2) {
          c.arrow(x + tw / 2, 162, x + tw / 2, 206, { tone: "take" });
          const last = i === tok.length - 1;
          const on = s >= 3;
          c.box({ x: x + 3, y: 208, w: tw - 6, h: 40, label: on ? (lab[i] || "blank") : "?", tone: lab[i] ? "code" : "muted", mono: true, size: lab[i] ? 16 : 11, hl: on && last && s >= 3, dashed: !lab[i] });
        }
      });
      if (s >= 2) c.text(14, 276, "punctuation head on the last hidden layer", { size: 12.5, tone: "take" });
      if (s >= 3) {
        const shown = tok.slice(0, -1).join(" ").replace(/^./, (m) => m.toUpperCase()) + lab[lab.length - 1];
        c.box({ x: 14, y: 296, w: 612, h: 44, label: shown, tone: "code", hl: true, size: 15 });
      }
    };
  };

  // ============================================================ DOES IT WORK?
  // Table 1 (WER %): modulate/vfast, azure, elevenlabs scribe-v2, zoom scribe-v1, Qwen3-ASR-1.7B, Hojo-ASR-V1
  const SYS = ["modulate vfast", "Azure 06-2026", "ElevenLabs v2", "Zoom scribe-v1", "Qwen3-ASR-1.7B", "Hojo-ASR-V1"];
  const T1 = {
    Average: [4.43, 4.51, 4.65, 4.65, 5.02, 4.46], AMI: [6.72, 6.95, 8.20, 6.94, 8.31, 7.53],
    GigaSpeech: [7.25, 7.26, 7.64, 7.87, 7.22, 6.14], "LS-Clean": [0.92, 1.19, 1.05, 1.12, 1.24, 1.30],
    "LS-Other": [1.88, 2.49, 2.32, 2.08, 2.92, 3.24],
  };

  D["english"] = (fig, k) => {
    const ds = k.toggle({ label: "test set", options: Object.keys(T1), value: "Average" });
    k.follow(ds, { 1: "Average", 3: "GigaSpeech", 4: "LS-Other", 5: "Average" });
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      const v = T1[ds.value], hi = Math.ceil(Math.max(...v) + 1);
      const focus = s === 5 ? [4, 5] : s === 2 ? [0, 5] : [5];
      lolli(c, { x: 10, y: 10, w: 620, labelW: 150, rowH: 40, lo: 0, hi, ticks: [0, hi / 2, hi].map((t) => +t.toFixed(1)),
        rows: SYS.map((l, i) => ({ label: l, v: v[i], tone: i === 5 ? "code" : i === 4 ? "predict" : "paper", hl: focus.includes(i), dim: s > 1 && !focus.includes(i) })) });
      if (s === 1) c.box({ x: 10, y: 290, w: 620, h: 56, label: "AMI · Earnings22 · GigaSpeech · LS-Clean · LS-Other · SPGI · VoxPopuli", sub: "lower WER is better", tone: "muted", hl: true, size: 12.5 });
      if (s === 5) c.box({ x: 10, y: 296, w: 620, h: 44, label: "4.6B parameters vs 1.7B", tone: "predict", hl: true, size: 13 });
    };
  };

  D["rl-gain"] = (fig, k) => {
    const v = k.toggle({ label: "show", options: ["WER %", "relative change"], value: "WER %" });
    k.follow(v, { 1: "WER %", 3: "relative change" });
    const c = k.canvas(W, H);
    // Table 3: [SFT, RL]
    const R = [["AMI", 8.51, 7.53], ["Earnings22", 8.47, 8.15], ["GigaSpeech", 6.68, 6.14], ["LS-Clean", 1.68, 1.30],
      ["LS-Other", 3.63, 3.24], ["SPGISpeech", 1.91, 1.74], ["VoxPopuli", 3.27, 3.11], ["Average", 4.89, 4.46]];
    return (s) => {
      k0 = k; c.clear();
      const focus = { 2: ["AMI"], 3: ["LS-Clean"], 4: ["AMI", "LS-Other", "LS-Clean"], 5: ["Average"] }[s] || [];
      if (v.value === "WER %") {
        c.text(10, 16, "grey: SFT · green: after RL", { size: 12.5, tone: "muted" });
        c.bars({ x: 10, y: 26, w: 620, rowH: 34, labelW: 120, max: 9, tones: ["muted", "code"], fmt: f2,
          rows: R.map(([l, a, b]) => ({ label: l, values: [a, b], hl: focus.includes(l), dim: focus.length > 0 && !focus.includes(l) })) });
      } else {
        lolli(c, { x: 10, y: 10, w: 620, labelW: 120, rowH: 34, lo: 0, hi: 25, ticks: [0, 5, 10, 15, 20, 25], fmt: (x) => `−${x.toFixed(1)}%`, tickFmt: (t) => `−${t}%`,
          rows: R.map(([l, a, b]) => ({ label: l, v: ((a - b) / a) * 100, tone: l === "Average" ? "predict" : "code", hl: focus.includes(l), dim: focus.length > 0 && !focus.includes(l) })) });
      }
      if (s >= 5) c.box({ x: 330, y: 312, w: 300, h: 40, label: "1 run · no seeds · no error bars", tone: "bad", hl: true, size: 13 });
    };
  };

  D["multi"] = (fig, k) => {
    const v = k.toggle({ label: "view", options: ["MOO ablation", "vs others"], value: "MOO ablation" });
    k.follow(v, { 1: "MOO ablation", 3: "vs others" });
    const c = k.canvas(W, H);
    // Table 4: [SFT, MOO]
    const T4 = [["German", 4.07, 3.96], ["French", 3.65, 3.60], ["Italian", 3.43, 3.36], ["Spanish", 3.18, 3.08], ["Portuguese", 3.97, 3.84], ["Average", 3.66, 3.57]];
    // Table 2: language averages
    const T2 = [["Azure 06-2026", 2.61], ["ElevenLabs v2", 2.65], ["reson8 resonant-1", 3.20], ["modulate multiling.", 3.72], ["Qwen3-ASR-1.7B", 5.04], ["Hojo-ASR-Multi-V1", 3.56]];
    return (s) => {
      k0 = k; c.clear();
      if (v.value === "MOO ablation") {
        const focus = { 1: ["Average"], 2: ["French"] }[s] || [];
        c.text(10, 16, "grey: SFT · green: with MOO", { size: 12.5, tone: "muted" });
        c.bars({ x: 10, y: 26, w: 620, rowH: 40, labelW: 120, max: 4.5, tones: ["muted", "code"], fmt: f2,
          rows: T4.map(([l, a, b]) => ({ label: l, values: [a, b], hl: focus.includes(l), dim: focus.length > 0 && !focus.includes(l) })) });
        if (s === 2) c.box({ x: 10, y: 290, w: 620, h: 50, label: "text (§4.4): French drops · table: 3.65 → 3.60", tone: "bad", hl: true, size: 13 });
      } else {
        const focus = { 3: [5], 4: [4, 5], 5: [0, 1, 5] }[s] || [];
        lolli(c, { x: 10, y: 10, w: 620, labelW: 160, rowH: 40, lo: 0, hi: 6, ticks: [0, 2, 4, 6],
          rows: T2.map(([l, x], i) => ({ label: l, v: x, tone: i === 5 ? "code" : i === 4 ? "predict" : "paper", hl: focus.includes(i), dim: focus.length > 0 && !focus.includes(i) })) });
      }
    };
  };

  // ============================================================ YOUR MOVE
  D["code"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["Speech encoder", "qwen3_omni_audioencoder.py", "code"],
        ["Conformer adapter", "wenet ConformerEncoder", "code"],
        ["Prompt + beam search", "HOJO_ASR.infer", "code"],
        ["Batched serving", "continuous_batching/", "code"],
        ["Training · RL · MOO · streaming", "not released", "bad"],
      ], s, { rowH: 68, split: 300, mono: true });
    };
  };

  D["reviewer"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["How many hours of data?", "not reported (§2.2)", "bad"],
        ["Do six stages beat one?", "no ablation (§3.1)", "bad"],
        ["Seeds, error bars?", "none · MOO gain 0.09", "predict"],
        ["Text matches tables?", "French; 3.56 vs 3.57", "predict"],
        ["Steelman", "open weights · public leaderboard", "code"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(W, H);
    return (s) => {
      k0 = k; c.clear();
      board(c, [
        ["Encoder + LLM + adapter?", "copy · only 46M is new", "code"],
        ["Adapter-only stage first?", "copy · cheap, stabilizing", "code"],
        ["GRPO on 5–25% WER clips?", "copy · −8.8% WER (Table 3)", "code"],
        ["MOO across languages?", "later · −0.09 points (Table 4)", "predict"],
        ["Cost?", "4.6B params · 12 GB · hours ?", "bad"],
      ], s, { rowH: 68, split: 300 });
    };
  };

  D["try"] = (fig, k) => {
    const c = k.canvas(W, H);
    const IDEAS = [[0.22, 0.78, "WER-bin GRPO"], [0.35, 0.5, "adapter-only warm-up"], [0.62, 0.7, "TTS error loop"], [0.8, 0.42, "PCGrad te vs en"]];   // placement is our guess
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
