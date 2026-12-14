/* Drawings for chapter "Your move" (pages 52–55). */
(function () {
  const D = RD.drawings, V = RD.afml;

  D["code-map"] = (fig, k) => {
    const c = k.canvas(640, 380);
    const rows = [
      ["Waves", "1_Basics_and_Waveforms · pages 1–5", "bridge"],
      ["The Fourier idea", "2_Fourier_Transform_Concepts · 6–15, 20–23", "paper"],
      ["Transforms", "3_Advanced_Transforms · 16–19, 25–27, 48–49", "paper"],
      ["Features", "4_Audio_Features + spectrograms/ · 24, 36–51", "take"],
      ["Sampling", "5_General_theory… · 28–35", "predict"],
      ["Mini Audio Analyzer", "FFT + windows tested; stft.py empty", "code"],
    ];
    return (s) => V.board(c, rows, s, { split: 200, H: 380 });
  };

  D["review"] = (fig, k) => {
    const c = k.canvas(640, 370);
    const rows = [
      ["combining_sinosuids", "titles 0.6 / 0.3, code uses 1.0", "bad"],
      ["AmpEnvelope", "max(frame), not max(|frame|)", "bad"],
      ["Fourier Transform.ipynb", "uses undefined frequency, magnitude", "bad"],
      ["STFT_manual", "frame_times = starts, not centres", "predict"],
      ["AudioFiles/", "not in the repo: clips can't re-run", "predict"],
    ];
    return (s) => V.board(c, rows, s, { split: 230, H: 370 });
  };

  D["verdict"] = (fig, k) => {
    const c = k.canvas(640, 390);
    const rows = [
      ["Sample rate", "16 kHz, filtered resample", "code"],
      ["Window", "25 ms Hann (400 samples)", "code"],
      ["Hop", "10 ms (160) → 100 frames/s", "code"],
      ["n_fft", "400, or pad to 512", "code"],
      ["Features", "80 log-mel, power, 80 dB floor", "code"],
      ["MFCC?", "only for small / classic models", "predict"],
    ];
    return (s) => V.board(c, rows, s, { split: 230, H: 390 });
  };

  D["next"] = (fig, k) => {
    const c = k.canvas(640, 340);
    const ideas = [
      ["finish stft.py", 0.3, 0.55],
      ["Whisper log-mel in numpy", 0.55, 0.88],
      ["hear aliasing", 0.12, 0.4],
      ["Griffin-Lim inversion", 0.7, 0.7],
      ["RMS + ZCR voice detector", 0.45, 0.35],
    ];
    return (s) => {
      c.clear();
      const X = (v) => 60 + v * 560, Y = (v) => 300 - v * 270;
      c.line(X(0), Y(0), X(1), Y(0), { tone: "muted" }); c.line(X(0), Y(0), X(0), Y(1), { tone: "muted" });
      c.text(X(1), Y(0) + 22, "effort →", { size: 12, anchor: "end", tone: "muted" });
      c.add(RD._h("text", { x: 22, y: Y(0.5), "text-anchor": "middle", "font-size": 12, transform: `rotate(-90 22 ${Y(0.5)})`, class: "t-muted", text: "what you learn →" }));
      ideas.forEach(([l, ex, ey], i) => {
        const on = s >= i + 1, now = s === i + 1;
        c.dot(X(ex), Y(ey), { tone: now ? "predict" : "take", r: now ? 9 : 6, dim: !on });
        c.label(X(ex) + 12, Y(ey) + 4, l, { tone: now ? "predict" : "ink", size: 13, weight: now ? 700 : 400, dim: !on, anchor: "start" });
      });
    };
  };
})();
