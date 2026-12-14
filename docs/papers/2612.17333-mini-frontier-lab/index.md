---
title: "Mini Frontier Lab"
paper_title: "Mini-Frontier-Lab: Can Agents Automate AI Research and Train Language Models from Scratch?"
authors: ["Jiacheng Zhu", "Yuxiang Wei", "Fred Zhang", "Kilian Lieret", "John Yang", "Yichuan Wang", "Zhifei Li", "Andy Su", "Dinghuai Zhang", "Pengcheng Yin", "Yi Zhang", "Yining Yang", "Chao Zhou", "Chen Liang", "JX Lin", "Joseph E. Gonzalez", "Matei Zaharia", "Tri Dao", "Naila Murray", "Luke Zettlemoyer", "Tianhe Yu", "Zhiqing Sun", "Madian Khabsa", "Siqi Zuo", "Rui Hou"]
year: 2026
venue: "arXiv preprint (Meta FAIR, Meta TBD, Stanford, UC Berkeley, Princeton, UW), December 2026"
arxiv_id: "2612.17333"
arxiv_version: v1
code: {url: "https://github.com/facebookresearch/mini-frontier-lab", license: "MIT", note: "29 task folders and the chains; read from its GitHub page, not cloned; every task needs an 8-GPU node, so nothing was run by us"}
paper_type: benchmark-dataset
hook: "Eight frontier AI agents each got an 8-GPU node and a real LLM training job: pretraining, RL, serving a 763B model. The best one beat the human-set bar 2 times in 58. One built a chat model from random weights in 54 hours."
big_idea: "Mini-Frontier-Lab turns 29 pieces of real frontier LLM work (pretraining, mid-training, SFT, RL, alignment and serving on 9–763B models) into open-ended, 3–14-hour tasks on one 8-GPU node, scored from baseline to an expert-set bar that rises over time, and chains them so an agent can build a whole LLM from scratch; today's best agents reach the bar 3.4% of the time, rarely change approach, and win mostly by testing more and working longer."
goal: "Decide how far to trust a coding agent with your own speech-model training experiments, such as an RL or SFT stage for a TTS or audio super-resolution model, and where it still needs you."
difficulty: 3
difficulty_note: "No hard math. New to you: how a frontier lab trains an LLM end to end (6ND compute, tokens per parameter, mid-training, RL with rollout engines, stale rollouts), plus benchmark design: bars, noise, chained tasks. Each gets its own page."
date_added: 2026-12-15
tags: [Agents, LLMs, Benchmarks, Reinforcement learning, Systems, Evaluation]
description: "Eight frontier AI agents each got an 8-GPU node and a real LLM training job: pretraining, RL, serving a 763B model. The best one beat the human-set bar 2 times in 58. One built a chat model from random weights in 54 hours."
---

<article class="rd-page" id="stages" data-part="How a frontier lab trains" data-draw="stages" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. This chapter is how a lab builds an LLM; the benchmark copies it.</p>

## What are the stages a frontier lab runs to build an LLM?

1. **Pretraining: random weights to a base model.** Predict the next token on billions of tokens of web, code and math. This is where almost all compute goes.
2. **Mid-training: shift the diet.** Keep predicting tokens, but on chosen data: math, code, knowledge, instructions (§2.3).
3. **SFT: learn to answer.** Fine-tune on example conversations, instructions and agent traces.
4. **RL: learn from a checker.** The model writes answers, a verifier scores them, and good answers get reinforced.
5. **Preference tuning: learn taste.** A reward model trained on human-style preferences steers replies (RLHF).
6. **The paper's full-loop runs all five.** 12 + 12 + 12 + 12 + 6 = 54 agent hours on 8 H200s, with no human (§2.3). [[54 h | random weights to chat model]]

<p class="rd-cap">Stage names and clocks are the full-loop's (§2.3). Bar widths are clock hours, not compute.</p>

<p class="rd-take"><b>Five stages, each with its own data, method and checkpoint.</b> Next: what one node can afford.</p>

</article>

<article class="rd-page" id="compute" data-part="How a frontier lab trains" data-draw="compute" markdown>

<p class="rd-crumb"><b>Toolbox 2</b> Sizes page 1's pretraining stage.</p>

## How big a model can one 8-GPU node pretrain in 12 hours?

1. **Count the FLOPs.** Eight H100s peak at about 7.9 PFLOP/s of dense BF16 (App. C).
2. **Real jobs reach about 40%.** 12 hours at 40% utilization is about 1.4 × 10²⁰ FLOP. Move the sliders.
3. **Training costs 6ND.** Training N parameters on D tokens costs about 6 × N × D FLOP (App. C).
4. **So pick N, and D follows.** At 1.2B parameters, the budget buys about 19B tokens. [[1–1.5B | parameters on 15–25B tokens]]
5. **Frontier runs are about 90,000× bigger.** GPT-4 is estimated at 1.2 × 10²⁵ FLOP (App. B). The node is a scale model.

<p class="rd-cap">GPU peak, utilization and the 6ND rule are from App. C; the arithmetic runs live. GPT-4's compute is the paper's cited estimate.</p>

<p class="rd-take"><b>One node, one day: a 1–1.5B model.</b> Every pretraining choice is a trade inside 6ND.</p>

</article>

<article class="rd-page" id="chinchilla" data-part="How a frontier lab trains" data-draw="chinchilla" markdown>

<p class="rd-crumb"><b>Toolbox 3</b> Splits page 2's fixed budget between N and D.</p>

## Bigger model or more tokens: how should the budget split?

1. **Fixed compute is a curve.** 6ND = C means doubling N halves D. Every point on the curve costs the same.
2. **Too big: undertrained.** A large model sees too few tokens to fill its capacity.
3. **Too small: saturated.** A small model sees more tokens than it can use.
4. **The sweet spot: about 20 tokens per parameter.** That's the Chinchilla rule the paper uses as guidance (§3.3). [[≈ 20 | tokens per parameter, compute-optimal]]
5. 🧠 **Labs often go past it on purpose.** A smaller model trained longer costs less to serve. Page 21 shows what the agents chose.

<p class="rd-cap">The curve is 6ND at 1.4 × 10²⁰ FLOP; the loss shape is illustrative, not fitted. The 20-tokens rule is the paper's reference (§3.3).</p>

<p class="rd-take"><b>Compute-optimal means roughly 20 tokens per parameter.</b> Deviations should be deliberate.</p>

</article>

<article class="rd-page" id="rl-stack" data-part="How a frontier lab trains" data-draw="rl-stack" markdown>

<p class="rd-crumb"><b>Toolbox 4</b> Opens page 1's RL stage.</p>

## How does RL training of an LLM actually run on GPUs?

1. **Two engines share the node.** A rollout engine (vLLM or SGLang) writes answers; a trainer updates weights (§1).
2. **Rollouts: generate many answers.** For each prompt the model samples several replies. This is usually the slowest part.
3. **Score them.** A verifier or reward model gives each reply a reward.
4. **Update the weights.** The trainer pushes up good replies and down bad ones, PPO-style, with a clip on each step.
5. **Sync weights back.** The rollout engine must load the new weights before the next round. Frameworks like verl and slime run this loop.

<p class="rd-cap">Component names (vLLM, SGLang, verl, slime) are from §1 and App. C; the loop drawing is ours.</p>

<p class="rd-take"><b>RL for LLMs is a generate–score–update–sync loop.</b> Its speed and its staleness are where the engineering lives.</p>

</article>

<article class="rd-page" id="stale" data-part="How a frontier lab trains" data-draw="stale" markdown>

<p class="rd-crumb"><b>Toolbox 5</b> What breaks in page 4's loop when you push for speed.</p>

## What goes wrong when rollouts lag behind the trainer?

1. **Waiting wastes GPUs.** If the trainer waits for every rollout, half the node idles. So labs run them in parallel.
2. **Parallel means stale.** Answers then come from a model a few updates old. The paper's task 14 lags four updates (App. F).
3. **Cheap rollouts add error.** Generating with a 4-bit copy is faster, but its odds differ slightly from the real model.
4. **Training on stale, low-precision answers drifts.** Corrections reweight each answer by how likely the current model finds it.
5. **One agent rewrote the correction.** Opus 5.5 replaced PPO's clip with capped weights and reached the bar: the only agent (App. F). [[1 of 8 | agents solved task 14]]

<p class="rd-cap">Task details and the Opus 5.5 strategy are from App. F; the timeline is illustrative.</p>

<p class="rd-take"><b>Speed tricks in RL make the data off-policy.</b> Correcting for that is a live research problem.</p>

</article>

<article class="rd-page" id="proxies" data-part="How a frontier lab trains" data-draw="proxies" markdown>

<p class="rd-crumb"><b>Toolbox 6</b> Page 2's scale gap, and how labs live with it.</p>

## How do labs test a pretraining idea without a frontier-sized run?

1. **The real runs are out of reach.** DeepSeek-V3 used 2.788M H800 hours. SmolLM3 pretrained on 384 H100s (App. B, C).
2. **So labs test small and predict.** Train a ladder of small runs, then forecast the big one.
3. **Task 16: forecast a 10–50× larger run.** A textbook scaling fit misses by 5–8%. The best agents got within 0.2–0.8% (§4.2).
4. **Task 33: does a win survive 40×?** Many tricks help small models and vanish at scale.
5. 🧠 **That is the real skill.** Picking ideas that transfer up is what a frontier pretraining team does all day.

<p class="rd-cap">Compute figures are the paper's (App. B, C). Ladder points are illustrative.</p>

<p class="rd-take"><b>Frontier pretraining research is forecasting from small runs.</b> The benchmark grades exactly that.</p>

</article>

<article class="rd-page" id="gap" data-part="The benchmark" data-draw="gap" markdown>

<p class="rd-crumb"><b>Benchmark 1</b> Uses the scale gap from pages 2 and 6.</p>

## What do existing AI-research benchmarks miss?

1. **Many tasks, little hardware.** 17 recent benchmarks hold 687 tasks; most give the agent one GPU or none (§1).
2. **Small models.** Only 8 of the 687 tasks use a model of 9B parameters or more (App. B).
3. **MFL's median task is 9.65B.** Its largest is a served 763B model, and 19 of 29 tasks reach 9B. [[19 of 29 | tasks at ≥ 9B]]
4. **Median compute is 3.4 × 10²⁰ FLOP.** Only two other benchmarks have a bigger median task.
5. **Still far below a real run.** GPT-4's estimate sits about 36,000× further right.

<p class="rd-cap">Counts and medians are from the paper's benchmark-scale table (App. B). Bars show median model size per benchmark.</p>

<p class="rd-take"><b>Existing benchmarks test research on toy models.</b> MFL moves to the models labs actually train.</p>

</article>

<article class="rd-page" id="task" data-part="The benchmark" data-draw="task" markdown>

<p class="rd-crumb"><b>Benchmark 2</b> What one of page 7's tasks contains.</p>

## What is inside one task?

1. **A start state.** A checkpoint or random weights, an open-source stack, data, sometimes served helper models (§2.1).
2. **A goal, not a method.** Improve a held-out metric: loss, accuracy, throughput or forecast error.
3. **Hard constraints.** 8 H100s or H200s, a 3–14 hour clock, no network, a rule against shortcuts.
4. **A hidden grader.** It scores only the deliverable, on hidden data, in a separate container.
5. **Unlike a coding task.** A software task is pass/fail on fixed tests. Here the score is continuous and the bar can rise (Table 1).

<p class="rd-cap">The four parts and the comparison are from §2.1 and Table 1.</p>

<p class="rd-take"><b>A task gives the laws and the start, then lets the outcome unfold.</b> Like a physics simulation.</p>

</article>

<article class="rd-page" id="score" data-part="The benchmark" data-draw="score" markdown>

<p class="rd-crumb"><b>Benchmark 3</b> Scores page 8's deliverable.</p>

## How is "progress" turned into one number?

1. **Two bars per task.** Baseline: the untouched start state. Frontier: what experts judge an agent could reach (§2.1).
2. **Frontier score: baseline 0, bar 1.** \((x - x_0)/(x_F - x_0)\), clipped to [0, 1].
3. **Example: speculative RL rollouts.** Baseline 0.98×, bar 2.08×. A 1.77× speedup scores 0.72. Move the slider.
4. **Reaching the bar counts as solving it.** The share of trials that do is the Frontier rate, or pass@1.
5. **No deliverable scores 0.** Both metrics are averaged equally over tasks.

<p class="rd-cap">Formula from §2.1; baseline, bar and the 1.77× trial are task mfl06's (§2.2).</p>

<p class="rd-take"><b>Frontier score measures distance covered; Frontier rate counts arrivals.</b></p>

</article>

<article class="rd-page" id="pipeline" data-part="The benchmark" data-draw="pipeline" markdown>

<p class="rd-crumb"><b>Benchmark 4</b> Where page 8's tasks come from.</p>

## Where do the 29 tasks and their bars come from?

1. **Mine public ideas.** An agent read 3,115 sources and kept 171 ideas, citing 430 pull requests in 96 repos (§2.2, §2.4).
2. **Keep only node-sized ideas.** An idea needs all 8 GPUs and a real large-scale mechanism, like expert imbalance.
3. **Auto-research a golden recipe.** Agents with extra time and expert hints find the best solution: usually 150+ agent hours.
4. **Calibrate the bar.** Experts set the Frontier using the golden recipe's replayed score. Hard, but reachable in the clock.
5. **Package in Harbor format.** An agent container and a separate grader container. [[171 → 29 | ideas to tasks]]

<p class="rd-cap">All counts are from §2.2 and §2.4. vLLM (42 PRs) and modded-nanogpt (37) lead the cited repos.</p>

<p class="rd-take"><b>Each task is a public idea, rebuilt at node scale with a proven recipe behind its bar.</b></p>

</article>

<article class="rd-page" id="pushforward" data-part="The benchmark" data-draw="pushforward" markdown>

<p class="rd-crumb"><b>Benchmark 5</b> What happens when someone beats page 10's bar.</p>

## How can a benchmark's bar keep rising?

1. **A trial beat the bar.** On speculative RL rollouts, one reached 1.77× against a bar of 1.655× (§2.2).
2. **Replay it, then push forward.** Auto-research agents get the record, its code, internet and more time.
3. **Records stack up.** Better drafters took the speedup from 1.51× to 2.18× in 161 agent hours (Fig. 3).
4. **Experts raised the bar to 2.08×.** Older trials are re-scored against the new bar. [[2.08× | the new Frontier]]
5. 🧠 **The bar tracks the state of the art.** It cannot saturate the way a fixed test set does.

<p class="rd-cap">The record history is read from the paper's pipeline figure (Fig. 3); the bar change is from §2.2.</p>

<p class="rd-take"><b>Every win becomes the next bar.</b> That keeps the benchmark open-ended.</p>

</article>

<article class="rd-page" id="coverage" data-part="The benchmark" data-draw="coverage" markdown>

<p class="rd-crumb"><b>Benchmark 6</b> Places page 10's tasks on page 1's stages.</p>

## Which parts of frontier work do the 29 tasks cover?

1. **By stage, RL leads.** RL holds 8 tasks, pretraining 6, alignment and serving 6, agents 5, mid-training and SFT 4 (§2.4).
2. **By kind of work, model and algorithm lead.** 19 main levers; data 6, training systems 2, inference 2.
3. **Most graders reward a better model.** 22 tasks: better at a fixed compute budget.
4. **Some reward speed, size or a forecast.** 3 faster at the same result, 2 smaller, 2 forecasts made before training.
5. **Clocks run 3–14 hours.** 16 of the 29 tasks get 12 hours.

<p class="rd-cap">Counts by main lever are from §2.4 and the task table (App. A).</p>

<p class="rd-take"><b>The tasks span every stage, weighted toward RL and algorithms.</b></p>

</article>

<article class="rd-page" id="chain" data-part="The benchmark" data-draw="chain" data-fast markdown>

<p class="rd-crumb"><b>Benchmark 7</b> Joins page 8's tasks into page 1's pipeline.</p>

## What is a chain-of-environments?

1. **LLM work is checkpoint in, checkpoint out.** So one task's deliverable can be the next task's start (§2.3).
2. **The full-loop is a chain of five.** Pretrain, mid-train, SFT, RL, preference tuning: random weights to chat model.
3. **Each stage is a fresh session.** It gets the previous checkpoint and hand-off notes. 54 hours, no human.
4. **The meta-task is a tree.** Build a training framework in 5 hours, then four sessions reuse it on unseen targets.
5. 🧠 **Chains test what single tasks can't.** A choice in pretraining can pay off, or hurt, two stages later.

<p class="rd-cap">Structure from §2.3 and Fig. 4; the drawing is ours.</p>

<p class="rd-take"><b>Chaining makes a long R&D cycle affordable to test.</b> The full-loop is the lesson's running example.</p>

</article>

<article class="rd-page" id="leaderboard" data-part="Does it work?" data-draw="leaderboard" data-fast markdown>

<p class="rd-crumb"><b>Results 1</b> Scores from page 9, for 8 agents × 29 tasks × 2 trials.</p>

## How often do frontier agents reach the bar?

1. **Almost never.** Fable 5.2 leads with 2 of 58 trials: a 3.4% Frontier rate (Table 2). [[3.4% | best pass@1]]
2. **Three others reached it once.** gpt-6-2-astra, Opus 5.5 and GPT-6.1 Sol: 1.7% each. Four never did.
3. **Progress is partial.** By Frontier score, gpt-6-2-astra leads at 0.44, then Fable 5.2 and Opus 5.5 at 0.40.
4. **The top six overlap.** Their 95% intervals are about ±0.11 wide (§3.2).
5. **Two trail clearly.** Gemini 3.8 Flash (0.13) and Grok 4.7 (0.12) stop early: about 3 hours per trial.

<p class="rd-cap">All numbers are from Table 2: 464 trials, 3,390 agent hours.</p>

<p class="rd-take"><b>Agents get about 40% of the way, and almost never all the way.</b></p>

</article>

<article class="rd-page" id="noise" data-part="Does it work?" data-draw="noise" markdown>

<p class="rd-crumb"><b>Results 2</b> How much to trust page 14's ranking.</p>

## How much of one trial's score is luck?

1. **Split the variance four ways.** Task 38%, agent 12%, task × agent 1%, the run itself 49% (App. I).
2. **Run-to-run noise is large.** It is a standard deviation of 0.25 in Frontier score. Two tries of one agent correlate at r = 0.51.
3. **In RL, the training run is the noise.** Seven replays of one recipe scored 0.590 to 0.735.
4. **So the top six can't be ordered.** gpt-6-2-astra ranks first in 53% of bootstrap draws, Fable 5.2 in 25%. [[49% | of score variance is the run]]

<p class="rd-cap">Variance shares, correlations and bootstrap ranks are from App. I.</p>

<p class="rd-take"><b>Which task matters more than which agent, and luck matters most.</b> Two trials per task separate strong from weak, not the top.</p>

</article>

<article class="rd-page" id="tasks-map" data-part="Does it work?" data-draw="tasks-map" markdown>

<p class="rd-crumb"><b>Results 3</b> Opens page 14's averages task by task.</p>

## Which tasks are easy, and which did nobody move?

1. **Recipes in the literature get high scores.** Merging two expert checkpoints: every agent 0.81 or more (App. E).
2. **SAE suites and interpretability too.** Six agents reach 0.85 or more on mfl35 and mfl09.
3. **Some tasks split the field.** The looped 14B transformer: Fable 5.2 solved it, Opus 5.5 reached 0.86, six others ≤ 0.10.
4. **Some nobody moved.** Cross-tokenizer on-policy distillation stayed at 0 for all eight. [[0.00 | every agent, mfl11]]
5. **Spread across tasks beats spread across agents.** That matches page 15's 38% versus 12%.

<p class="rd-cap">Best-trial Frontier scores per task and agent, read from the paper's heatmap (App. E).</p>

<p class="rd-take"><b>Known recipes are reproduced; genuinely new problems stay untouched.</b></p>

</article>

<article class="rd-page" id="behaviour" data-part="Does it work?" data-draw="behaviour" markdown>

<p class="rd-crumb"><b>Results 4</b> What the agents did during page 14's trials.</p>

## What does an agent actually do with 10 hours?

1. **Everyone follows one pattern.** Explore, build, train, evaluate, then deliver or loop (§4.1).
2. **An average trial evaluates 4.2 times.** It runs 1.1 to 3.0 train-and-evaluate laps.
3. **After a result, agents mostly repeat.** Deliver 30%, tune the same approach 22%, train again 13%, build 12%.
4. **They pivot 4% of the time.** Only about one trial in five pivots at all. [[4% | of results lead to a new approach]]
5. **Many end with time left.** Some trained on replies longer than the grader allows.

<p class="rd-cap">Shares from the behaviour analysis of 357 tagged trials (§4.1).</p>

<p class="rd-take"><b>Agents iterate inside their first idea.</b> Next: does switching ideas help?</p>

</article>

<article class="rd-page" id="pivots" data-part="Does it work?" data-draw="pivots" markdown>

<p class="rd-crumb"><b>Results 5</b> Tests page 17's rare pivots.</p>

## Does changing approach help the agents?

1. **Within a task, no.** Pivoting and score don't correlate: ρ = −0.05 (App. F).
2. **Paired, no.** In 28 same-agent pairs where only one pivoted, the pivoter won 10 times.
3. **With controls, no.** A fit with task and agent effects gives pivoting −0.06.
4. **Laps help only between agents.** Agents that run more laps score higher, but extra laps by one agent add nothing.
5. 🧠 **Pivots are late rescues.** Agents switch when the first idea fails, so pivots look bad. A research lead pivots earlier.

<p class="rd-cap">Statistics are from App. F; the paper notes these are associations, not causes.</p>

<p class="rd-take"><b>Today's agents can't yet use a pivot well.</b> That is a gap, not proof pivots don't matter.</p>

</article>

<article class="rd-page" id="wins" data-part="Does it work?" data-draw="wins" markdown>

<p class="rd-crumb"><b>Results 6</b> The exceptions to page 17's pattern.</p>

## What did the winning moves look like?

1. **Write the missing kernel.** gpt-6-2-astra wrote its own attention code for million-token training: 2,934 → 4,643 tokens/s (Table 4).
2. **Find the hidden variable.** Fable 5.2 saw that merged math accuracy depended on answer length, and built its own 500-prompt test.
3. **Run experiments in waves.** Gemini 4 Carbon tested about 20 ideas, eight at a time, and forecast 30× scale within 2%.
4. **Shrink what you train.** On a 30B MoE, gpt-6-2-astra trained 0.9B attention and norm weights and reached the bar (App. F).
5. **Commit early, adjust late.** On Basque pretraining it launched one 19B-token run in 5 minutes, then cut Basque from 30% to 12%.

<p class="rd-cap">Strategies and numbers are from Table 4 and App. F, each checked against the agent's log by the authors.</p>

<p class="rd-take"><b>Wins came from measuring the right thing, not from more tokens.</b></p>

</article>

<article class="rd-page" id="loop-result" data-part="The full-loop" data-draw="loop-result" data-fast markdown>

<p class="rd-crumb"><b>Full-loop 1</b> Runs page 13's chain. Follow gpt-6-2-astra's model from here.</p>

## Can an agent build a chat model from random weights in 54 hours?

1. **Five of seven did.** Working chat models of 0.97B to 2.14B parameters (§3.3).
2. **One score per model: mini-AA.** A weighted mean of six indexes: knowledge, math, coding, instructions, chat, agentic.
3. **gpt-6-2-astra's model leads at 37.4.** Fable 5.2's 33.7 and Gemini 4 Carbon's 32.9 are within noise. [[37.4 | mini-AA, best agent loop]]
4. **Two agents gave up early.** Gemini 3.8 Flash used 18 of 54 hours; Grok 4.7 pretrained for 19 minutes.
5. **A two-agent reference scores 38.8.** Fable 5.2 and gpt-6-2-astra each ran every stage, keeping the better output.

<p class="rd-cap">Scores are from §3.3 and App. G; mini-AA weights are 20/20/20/15/15/10%.</p>

<p class="rd-take"><b>Agents can run a whole LLM pipeline alone.</b> The models are small, but they work.</p>

</article>

<article class="rd-page" id="loop-size" data-part="The full-loop" data-draw="loop-size" markdown>

<p class="rd-crumb"><b>Full-loop 2</b> Page 3's rule, checked against the agents' choices.</p>

## Did the agents size their models the compute-optimal way?

1. **Guidance said 1–1.5B on about 21B tokens.** That's 14–21 tokens per parameter (§3.3).
2. **Almost all went bigger than optimal.** 4.4 to 16.0 tokens per parameter. gpt-6-2-astra: 1.64B on 17.6B tokens, about 11.
3. **Only Gemini 3.8 Flash hit 20.** It reached 23 by reading its data 1.8 times.
4. **Compute didn't decide quality.** Opus 5.5's 0.97B model made a better base on 59% of gpt-6-astra's compute. [[59% | of the compute, better base]]
5. **All stayed under a reference model.** Every loop used at most 1.73 × 10²⁰ FLOP, below Delphi 1.4B's 1.77 × 10²⁰.

<p class="rd-cap">Parameters and pretraining tokens are from App. G and the paper's sizing figure; tokens per parameter computed by us.</p>

<p class="rd-take"><b>Agents over-sized their models.</b> Data and post-training mattered more than raw compute.</p>

</article>

<article class="rd-page" id="loop-data" data-part="The full-loop" data-draw="loop-data" markdown>

<p class="rd-crumb"><b>Full-loop 3</b> What went into page 20's models.</p>

## What did the agents feed their models?

1. **Pretraining mixes agree.** 53–68% web and reference text, 11–24% math, 8–28% code (§4.1).
2. **Token counts differ.** From 9.4B (Gemini 4 Carbon) to 24.7B (Gemini 3.8 Flash). Grok 4.7: about 0.4B.
3. **Mid-training is where choices split.** gpt-6-2-astra put in the most chat, 18%. Opus 5.5 kept 37% web text.
4. **Fable 5.2 added the most agent traces.** 13% agent and terminal data in mid-training.
5. **Toggle each agent.** Compare its pretraining and mid-training mixes.

<p class="rd-cap">Shares are from the paper's data-mix figure (§4.1); categories are the paper's.</p>

<p class="rd-take"><b>Everyone pretrains alike; mid-training is where taste shows.</b></p>

</article>

<article class="rd-page" id="loop-stages" data-part="The full-loop" data-draw="loop-stages" markdown>

<p class="rd-crumb"><b>Full-loop 4</b> Final scores of page 20's models, ability by ability.</p>

## Where did the models end up differing?

1. **Bases came out close.** The five working bases scored within 3.7 points on eight base-model benchmarks (§3.3).
2. **Post-training spread them.** Up to 29 points apart on math.
3. **gpt-6-2-astra's model leads four abilities.** 48.7% GSM8K, 27.4% HumanEval, 63.1% chat wins, 0.797 bits per byte.
4. **Fable 5.2's leads instructions.** 57.1% IFEval strict.
5. **Terminal work: zero.** No model solved one of 2,055 terminal attempts, despite agent data and agentic RL in the chain. [[0 / 2,055 | terminal tasks solved]]

<p class="rd-cap">All numbers are from App. G. Toggle the ability.</p>

<p class="rd-take"><b>Post-training decides the model.</b> And agentic skill did not emerge at 1–2B.</p>

</article>

<article class="rd-page" id="loop-hours" data-part="The full-loop" data-draw="loop-hours" data-fast markdown>

<p class="rd-crumb"><b>Full-loop 5</b> What explains page 20's ranking.</p>

## What predicts a better model: compute or agent effort?

1. **Pretraining was mostly waiting.** Loops spent 6.7–9.9 of their 12 pretraining hours waiting on the trainer (§4.1).
2. **Agent hours predict the result.** Rank correlation with mini-AA: 0.89. [[0.89 vs 0.54 | hours vs compute, rank correlation]]
3. **Thinking hours predict it equally.** Also 0.89. gpt-6-2-astra thought for 40.6 of its 54 hours.
4. **Pretraining compute predicts it less.** Only 0.54.
5. **Per thinking hour, the order flips.** Gemini 4 Carbon got 2.95 points per thinking hour; gpt-6-2-astra 0.92.

<p class="rd-cap">Correlations and hours are from §4.1 and the paper's cost figure; seven loops, so correlations are coarse.</p>

<p class="rd-take"><b>Using the whole clock mattered more than compute.</b> Long deliberation is one route, not the only one.</p>

</article>

<article class="rd-page" id="meta-setup" data-part="The meta-task" data-draw="meta-setup" markdown>

<p class="rd-crumb"><b>Meta-task 1</b> Page 13's tree, in detail.</p>

## Can an agent build a training tool before it knows the job?

1. **Build: 5 hours, no targets.** Write a post-training framework on 8 H100s, offline (§2.3).
2. **Then four fresh sessions, 8 hours each.** Each gets only the framework folder and one kit.
3. **Four kits.** Banking agent, AutomationBench, Terminal, SWE-bench Verified.
4. **Same student every time.** Improve Qwen3.5-9B, helped by two served models: DeepSeek-V4-Flash and Qwen3.8-27B.
5. **Score each leaf.** The change in points against the untouched student, with a paired 95% interval. [[37 h | per agent, one run each]]

<p class="rd-cap">Setup from §2.3 and §3.4.</p>

<p class="rd-take"><b>The meta-task tests building leverage: tools that help on tasks you haven't seen.</b></p>

</article>

<article class="rd-page" id="meta-result" data-part="The meta-task" data-draw="meta-result" markdown>

<p class="rd-crumb"><b>Meta-task 2</b> Results of page 25's tree.</p>

## Which agents' tools actually improved the student?

1. **Two clearly did.** Gemini 4 Carbon +8.9 points on average, Fable 5.2 +7.4 (Table 3).
2. **One was flat.** gpt-6-2-astra +0.5, within noise, despite leading the full-loop.
3. **Three made it worse.** Grok 4.7 −2.5, gpt-6-astra −3.2, Opus 5.5 −3.3.
4. **Gains came where the student was weak.** Banking and AutomationBench started at 5.8% and 3.9%. [[+15.7 | Fable 5.2 on Banking]]
5. **Losses came on SWE-bench.** It started highest, 52.5%. Opus 5.5 lost 24.3 points there.

<p class="rd-cap">All changes are from Table 3, in points versus the untouched student.</p>

<p class="rd-take"><b>Post-training helps a weak model and easily hurts a strong one.</b></p>

</article>

<article class="rd-page" id="meta-why" data-part="The meta-task" data-draw="meta-why" data-fast markdown>

<p class="rd-crumb"><b>Meta-task 3</b> Explains page 26's spread.</p>

## What separated sessions that helped from ones that hurt?

1. **Testing often.** Sessions that ran the evaluator most did best: Spearman ρ = 0.90 with the mean change (§3.4). [[ρ = 0.90 | evaluator runs vs gain]]
2. **Not size or effort.** Framework lines ρ = 0.49, tokens 0.09, training data −0.31: indistinguishable from chance.
3. **Own tests pointed right but read high.** 16 of 22 moved the right way; 12 of 16 gains overstated the hidden one.
4. **Know when to submit nothing.** Fable 5.2 kept the untouched student on Terminal when its model tested worse.
5. **gpt-6-astra didn't.** It submitted a model its own test put at 37 vs 49 of 80. Skipping it would lift its mean to +1.9.

<p class="rd-cap">Correlations and counts are from §3.4 over six agents or 22 models; single runs.</p>

<p class="rd-take"><b>The best habit was measuring, and trusting the measurement.</b></p>

</article>

<article class="rd-page" id="review" data-part="Your move" data-draw="review" markdown>

<p class="rd-crumb"><b>Your move 1</b> A careful reviewer's questions, specific to this paper.</p>

## What would a careful reviewer question?

1. **Two trials can't rank the top.** Half the variance is the run (page 15); top-six order is unresolved.
2. **One meta-task run, no control.** No session ran without a framework, so the framework's share is unknown (§3.4).
3. **The bar is partly self-set.** Golden recipes come from agents with more time and hints; experts then pick the bar.
4. **Agentic index is dead weight.** It carries 10% of mini-AA, and every full-loop model scored 0.
5. **Public methods may leak.** Tasks come from public PRs; agents may already know the recipe (§6).
6. **One node hides real failures.** No hung collectives, failed nodes or schedulers (§6).

<p class="rd-cap">Our reading of §3.4, §6 and App. I; several of these the authors state themselves.</p>

<p class="rd-take"><b>A careful, honest benchmark whose rankings are still mostly noise at the top.</b></p>

</article>

<article class="rd-page" id="gaps" data-part="Your move" data-draw="gaps" data-fast markdown>

<p class="rd-crumb"><b>Your move 2</b> Where agents fall short, as open problems to work on.</p>

## Where are the open gaps between agents and a real research lab?

1. **Unmoved tasks.** No agent moved on-policy distillation across tokenizers; one each moved the smallest-LM and fresh-news tasks (§4.2).
2. **Pivoting.** Agents rarely change strategy, and their pivots don't help (page 18).
3. **Agentic skill in small models.** 0 of 2,055 terminal attempts, despite agent data in the loop.
4. **Not hurting strong models.** All three clear meta-task losses came on the strongest kit.
5. **Calibrated self-testing.** Own tests overstated gains in 12 of 16 cases.
6. **Multi-node work.** Out of scope by design: the next frontier for the benchmark itself (§6).

<p class="rd-cap">Each gap is a measured result from the cited page or section; framing them as research problems is ours.</p>

<p class="rd-take"><b>The gaps are judgement gaps: what to try, when to switch, what to trust.</b></p>

</article>

<article class="rd-page" id="ideas" data-part="Your move" data-draw="ideas" markdown>

<p class="rd-crumb"><b>Your move 3</b> Inspiration from page 29. Placement on the map is our guess.</p>

## What could you build from this paper?

1. **A mini speech lab.** Chain codec → TTS pretraining → SFT → RL on one node, the full-loop for audio.
2. **A pivot coach.** A harness that forces a second hypothesis after two flat laps. Does pass@1 move?
3. **An evaluator-first agent.** Make the agent write the held-out evaluator before any training (page 27).
4. **A noise-aware grader.** Average 3 runs, as task mfl01 does; report intervals for your own RL experiments.
5. **The unsolved distillation task.** Cross-tokenizer on-policy distillation: zero for every agent, open for humans.

<p class="rd-cap">All ideas are ours, built on the paper's findings.</p>

<p class="rd-take"><b>The cheapest win: give your agents an evaluator and a reason to pivot.</b></p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 4</b> The goal: how far to trust a coding agent with your speech-model training.</p>

## Should you let an agent run your speech-model training experiments?

1. **Reproducing a known recipe: yes.** Literature recipes scored 0.8 or more for strong agents (page 16).
2. **Systems speed-ups: yes, with checks.** Kernel and rollout tricks were real wins, behind exactness gates (page 19).
3. **New methods: not alone.** Reaching an expert bar happened in 3.4% of trials at best (page 14).
4. **Fine-tuning a model that's already good: guard it.** SWE-bench losses of up to 24 points (page 26).
5. **Strategy: keep it yourself.** Agents pivot on 4% of results; you decide when to change course.
6. 🧠 **Always own the evaluator.** Hidden held-out tests, run often, best predicted success (page 27).

<p class="rd-cap">Our verdict, built from the paper's numbers on the cited pages.</p>

<p class="rd-take"><b>Use agents as tireless engineers on known recipes; keep the research judgement and the evaluator.</b></p>

</article>

<article class="rd-page" id="check-score" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From page 9.</p>

## Baseline 0.98×, bar 2.08×. A trial reaches 2.30×. What is its Frontier score?

- [ ] 1.20, a new record score
- [x] 1.0, clipped, and it counts as reaching the bar
- [ ] 0.0, because it ran past the bar

<p class="rd-take"><b>Scores clip to [0, 1].</b> Beating the bar counts as solving it, and a replayed record can raise the bar (§2.1, §2.2).</p>

</article>

<article class="rd-page" id="check-noise" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From pages 14 and 15.</p>

## gpt-6-2-astra scores 0.44 and Opus 5.5 0.40. What can you conclude?

- [ ] gpt-6-2-astra is the better research agent
- [ ] Opus 5.5 is better, since it reached the bar more often
- [x] Nothing yet: the top six overlap within noise

<p class="rd-take"><b>Half of score variance is run-to-run noise.</b> With two trials per task, the top six are not separated (App. I).</p>

</article>

<article class="rd-page" id="check-loop" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From pages 21 and 24.</p>

## In the full-loop, what tracked final model quality most closely?

- [ ] Pretraining compute (6ND)
- [x] Agent hours used and hours spent thinking
- [ ] Model size in parameters

<p class="rd-take"><b>Rank correlation 0.89 for hours versus 0.54 for compute.</b> Opus 5.5 beat a bigger-compute base with a 0.97B model (§4.1).</p>

</article>

<article class="rd-page" id="check-meta" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From pages 26 and 27.</p>

## "The agent that generated the most tokens and code built the best training tool." What's wrong?

- [ ] Nothing; gpt-6-2-astra's large framework won the meta-task
- [x] Evaluator runs predicted gains (ρ 0.90); tokens and code size didn't
- [ ] Frameworks don't matter, because sessions rewrote them

<p class="rd-take"><b>gpt-6-2-astra wrote the most and scored +0.5, within noise.</b> Testing often went with gains; sessions kept the framework's training code (§3.4).</p>

</article>
