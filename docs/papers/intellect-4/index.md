---
title: "INTELLECT-4"
paper_title: "INTELLECT-4 (technical report)"
authors: ["Prime Intellect Team"]
year: 2026
venue: "Technical report PDF, 19 Dec 2026 (no arXiv version)"
source: model-release
source_id: "intellect-4"
sources:
  - {label: "Technical report (PDF)", url: "https://www.primeintellect.ai/papers/intellect-4.pdf", note: "53 pages, read in full on 2026-12-20; all § / Table / Fig. / App. pointers refer to it"}
  - {label: "Model card", url: "https://huggingface.co/PrimeIntellect/INTELLECT-4", note: "card, config.json and generation_config.json read; weights (≈290 GB MXFP8) not downloaded"}
  - {label: "INTELLECT-3 report", url: "https://arxiv.org/abs/2512.16144", note: "the previous model in the series, for context"}
code: {url: "https://github.com/PrimeIntellect-ai/prime-rl", license: "Apache-2.0", note: "RL and SFT trainer read at commit ae84c92; INTELLECT-4 recipes continue from the released weights; SFT data and RL tasksets are not released. Also verifiers (MIT), nano-rlm (MIT), prime-agent (MIT), renderers (Apache-2.0)"}
model: {url: "https://huggingface.co/PrimeIntellect/INTELLECT-4", license: "MIT", note: "284B total / 13B active MoE, MXFP8; not run here (needs a multi-GPU server)"}
paper_type: training-recipe
hook: "One open recipe takes a raw base model to an agent that beats its own maker's version on 13 of 14 benchmarks. Here is every step of the post-training, from loss masks to the trick that keeps RL stable for 1,000 steps."
big_idea: "Post-train DeepSeek-V4-Flash-Base with SFT on 74B tokens of agent trajectories, then asynchronous GRPO on about 21,400 verifiable tasks, kept stable by trusting only tokens where sampler and trainer agree (IcePop), subtracting the exact bias that leaves (score centering), replaying the sampler's tokens and expert routes, and charging a per-effort token cost in the reward."
goal: "You are new to post-training and want to RL-tune your own model (say, a speech LLM) on a few GPUs: which parts of this recipe should you copy first?"
difficulty: 4
difficulty_note: "New subfield: RL post-training of LLM agents. Five toolbox pages build SFT loss masks, GRPO groups, importance ratios and agent rollouts from scratch. Real math on two pages (IcePop and score centering), each worked through with four tokens and live numbers."
date_added: 2026-12-20
tags: [LLMs, Reinforcement learning, Agents, Fine-tuning, Systems]
description: "One open recipe takes a raw base model to an agent that beats its own maker's version on 13 of 14 benchmarks. Here is every step of the post-training, from loss masks to the trick that keeps RL stable for 1,000 steps."
---

<article class="rd-page" id="post-train" data-part="Toolbox" data-draw="post-train" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. No arXiv paper: pointers refer to the technical report PDF.</p>

## What does post-training add to a base model?

1. **A base model only continues text.** DeepSeek-V4-Flash-Base was trained to predict the next token. It has no habit of answering, using tools or stopping (§3.1.1).
2. **SFT: imitate good examples.** Show it finished agent trajectories and train it to copy the agent's tokens. INTELLECT-4's SFT processed 136B tokens (§1).
3. **RL: practice with a grader.** The model attempts tasks, a grader scores each attempt, and training pushes toward what scored well. Here: over 5M attempts (§1).
4. 🧠 **Why both?** SFT gives the format and a starting skill. RL then improves on exactly the tasks the grader checks.
5. 🧠 **A speech analogy.** Pretrain a TTS on lots of audio, fine-tune on a clean voice, then optimize a listener score. The analogy stops at tools: TTS takes no actions.

<p class="rd-cap">Token and rollout counts are real (§1, Fig. 2). Box sizes are illustrative.</p>

<p class="rd-take"><b>Pretraining gives knowledge, SFT gives habits, RL gives skill at graded tasks.</b> The rest of this lesson opens up each stage.</p>

</article>

<article class="rd-page" id="mask" data-part="Toolbox" data-draw="mask" markdown>

<p class="rd-crumb"><b>Toolbox 2</b> Opens up the SFT stage of page 1.</p>

## What does SFT learn from one trajectory?

1. **One sequence, many speakers.** The system prompt, the task, tool outputs and the agent's own turns sit in one long sequence (§3.2.1).
2. **Only the agent's tokens train.** A **loss mask** marks which tokens enter the loss. The rest is context only (§3.3). Toggle the mask.
3. **In INTELLECT-4, under half.** Of 74.0B tokens, 35.5B are trainable. The other 38.5B are prompts, tool outputs and masked turns (§3.2.1). [[48% | of SFT tokens are trained on (our arithmetic)]]
4. **Mask mistakes instead of deleting.** Up to three broken tool calls stay as context, masked out. This rescued about 18k trajectories (§3.2.1).
5. 🧠 **Like padded frames in CTC.** Present in the batch, absent from the gradient.

<p class="rd-cap">Token counts are real (§3.2.1). The trajectory is our running example, shortened; chip sizes are illustrative.</p>

<p class="rd-take"><b>SFT trains on what the agent wrote and only reads the rest.</b></p>

</article>

<article class="rd-page" id="grpo" data-part="Toolbox" data-draw="grpo" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 3</b> Opens up the RL stage of page 1. The Unified Training lesson builds RL from scratch.</p>

## How does RL learn from 16 tries at one task?

1. **Try one task 16 times.** INTELLECT-4 samples groups of 16 or 32 rollouts per task (§2.1.3). Ours: make a failing test pass.
2. **Score each try.** Tests pass: reward 1. Tests fail: 0 (§3.2.3). Drag the slider to set how many pass.
3. **Advantage = reward − group mean.** No division by the standard deviation (§3.4.1). Passing tries get pushed up, failing ones down.
4. **All pass or all fail: no signal.** Every advantage is 0, so these groups are dropped before training (§3.4.1).
5. **Every token shares its rollout's advantage.** One number per rollout, copied onto each of its trainable tokens (§3.4.1). This is **GRPO**.

<p class="rd-cap">The advantage rule and group sizes are real (§2.1.3, §3.4.1). The 16 outcomes are set by the slider; advantages are computed live.</p>

<p class="rd-take"><b>GRPO learns only from tasks the model sometimes solves.</b> That is why task difficulty gets calibrated (page 11).</p>

</article>

<article class="rd-page" id="ratio" data-part="Toolbox" data-draw="ratio" markdown>

<p class="rd-crumb"><b>Toolbox 4</b> Uses the rollouts of page 3.</p>

## What if the model that sampled isn't the model that learns?

1. **Two copies of the policy.** The **sampler** \(q\) (vLLM) writes rollouts. The **trainer** \(p_\theta\) updates the weights (§3.4.1).
2. **They drift apart.** Weights change while rollouts still run. The two also round numbers differently (§3.4.1).
3. **Importance ratio \(\rho = p_\theta / q\).** How much more likely the trainer finds the sampled token. 1 means they agree.
4. **Move the staleness slider.** The older the rollout, the wider the ratios spread. Wide ratios make gradients noisy and biased.
5. **Mismatch KL tracks the gap.** INTELLECT-4 kept it below 0.007, under its own 0.01 alarm level (§3.4.1).

<p class="rd-cap">The definitions and KL figures are real (§3.4.1). The ratio spread and its growth with staleness are illustrative.</p>

<p class="rd-take"><b>Off-policy data is cheap but needs correcting.</b> Pages 13 to 15 are the corrections.</p>

</article>

<article class="rd-page" id="agent" data-part="Toolbox" data-draw="agent" markdown>

<p class="rd-crumb"><b>Toolbox 5</b> What one "try" from page 3 looks like.</p>

## What happens inside one agent rollout?

1. **The model writes, a harness acts.** The **harness** runs the model's tool calls and feeds the results back (§2.2).
2. **Turn after turn.** A rollout can have hundreds of turns and run for up to 48 hours (§2.1.1, §2.1.2).
3. **The context grows.** Requests average roughly 75k context tokens (§2.1.2). Move the slider through the turns.
4. **A sandbox holds the world.** Each rollout gets its own microVM. Up to 60,000 ran at once (§2.3).
5. **A grader checks the end state.** Hidden tests run where the agent cannot reach them (§3.2.4).

<p class="rd-cap">Limits and counts are real (§2.1–2.3, §3.2.4). The turn-by-turn context growth is illustrative.</p>

<p class="rd-take"><b>One RL sample is a whole episode, not one answer.</b></p>

</article>

<article class="rd-page" id="whole" data-part="The recipe" data-draw="whole" data-fast markdown>

<p class="rd-crumb"><b>Recipe 1</b> Uses pages 1–5. From here, follow one task: make a failing date-parsing test pass.</p>

## What is the whole recipe?

1. **Base: 284B parameters, 13B active.** DeepSeek-V4-Flash-Base, a mixture of experts with a 1M-token context (§1).
2. **Data Factory builds both datasets.** Agents generate tasks, verifiers and trajectories, then filter them (§2.5).
3. **SFT: 3,600 steps.** 5.2M sequences, 74B tokens, about 1.8 passes (Table 5; our arithmetic).
4. **Async RL: 1,130 steps.** About 21,400 tasks, 9.5 days on 456 B200 GPUs (§3.4).
5. **Same harness in training and use.** It trains inside nano-rlm, the training twin of Prime Agent (§3.1.3). [[≈104k | B200 GPU-hours of RL (our arithmetic)]]

<p class="rd-cap">Sizes, steps and hardware are real (§1, §3.4, Table 5). GPU-hours are our arithmetic: 456 × 9.5 × 24. SFT compute is not reported.</p>

<p class="rd-take"><b>Same base, two training stages, one harness throughout.</b> Next: how the model sees a conversation.</p>

</article>

<article class="rd-page" id="renderer" data-part="The recipe" data-draw="renderer" markdown>

<p class="rd-crumb"><b>Recipe 2</b> The token format behind page 2's loss mask.</p>

## How does the model read a conversation?

1. **No chat template.** A Python **renderer** turns messages straight into token IDs and a loss mask (§3.1.2).
2. **Environment blocks, agent turns.** Everything the agent didn't write sits in `<|environment|>` blocks. `<|return|>` ends each agent turn (§3.1.2).
3. **Tags can't be faked.** A tool output containing the text `<|return|>` stays plain text. Only the renderer emits real tags (§3.1.2).
4. **Append-only.** Each prompt is an exact prefix of the next, so one rollout stays one training sample (§2.2).
5. **It mattered.** With a chat template, 64 rollouts broke 32 times into 77 samples. With the renderer: 64 samples (§2.2).

<p class="rd-cap">Tags and the 64/77 test are real (§2.2, §3.1.2; the test used Qwen3.5-35B-A3B). Our messages are illustrative.</p>

<p class="rd-take"><b>The tokenizer layer is part of the recipe.</b> A clean prefix keeps the training samples whole.</p>

</article>

<article class="rd-page" id="rlm" data-part="The recipe" data-draw="rlm" markdown>

<p class="rd-crumb"><b>Recipe 3</b> The harness of page 5, as INTELLECT-4 uses it.</p>

## How does the agent act through code?

1. **Two native tools.** `ipython` runs code in a persistent Python kernel. `wait` sleeps until an event (§3.1.3).
2. **Every other tool is a function.** Shell, file edits, search and MCP tools are called from Python. Big outputs stay in variables, not the context (§3.1.3).
3. **Sub-agents in one call.** Any agent can start a child with its own kernel. All share four model-call slots (§3.1.3).
4. **Compaction past the window.** Near the limit, the model writes a handoff summary and continues in a fresh context (§3.1.3).
5. **A failed summary costs −1.** In RL it ends the rollout as a format violation. Its tokens stay trainable, so compaction improves (§3.1.3).

<p class="rd-cap">The design is real (§3.1.3, Fig. 12). The test-fixing sub-agent is our running example.</p>

<p class="rd-take"><b>A recursive language model acts by writing code, not by emitting one tool call per turn.</b></p>

</article>

<article class="rd-page" id="sft-data" data-part="The recipe" data-draw="sft-data" data-fast markdown>

<p class="rd-crumb"><b>Recipe 4</b> The SFT stage of page 6.</p>

## What does the SFT data contain?

1. **5.26M sequences, 202 tasksets.** Split into 375 subsets by taskset, harness and effort (§3.2.1).
2. **Mostly coding and search.** Software engineering is 45.5% and search 27.8% of trainable tokens (Table 2).
3. **Three effort levels.** Toggle to effort: low 8.4%, high 39.5%, max 52.1%. The effort is written into the system prompt (§3.2.1).
4. **Teachers are open models.** Trajectories come from permissively licensed open-weight models, mostly inside nano-rlm (§3.2.1).
5. **Four filters.** Drop failures, cheating and broken text. Mask recoverable tool errors instead (§3.2.1).

<p class="rd-cap">All shares are real (Table 2, §3.2.1). Which open models taught it is not named.</p>

<p class="rd-take"><b>Imitation data is mostly long coding and research episodes, at three effort levels.</b></p>

</article>

<article class="rd-page" id="sft-train" data-part="The recipe" data-draw="sft-train" markdown>

<p class="rd-crumb"><b>Recipe 5</b> Trains on the data of page 9 with the mask of page 2.</p>

## How is the SFT run set up?

1. **Cross-entropy on trainable tokens.** The loss is averaged over all trainable tokens in the batch (§3.3).
2. **Huge packed batches.** 72 sequences of 512k tokens: 37.7M tokens per step (Table 5).
3. **3,600 steps.** About 136B tokens, or 1.8 passes over the 74B-token set (Table 5; our arithmetic). Move the slider.
4. **Muon for matrices, AdamW for the rest.** Peak learning rate 2×10⁻⁵ with cosine decay, clipped at 1.0 (Table 5).
5. **Train in the serving precision.** MXFP8 forward with stochastic rounding, so tiny updates are not rounded away (§2.1.3, App. K).

<p class="rd-cap">Settings are real (Table 5, §2.1.3). Tokens seen and passes are our arithmetic from Table 5.</p>

<p class="rd-take"><b>SFT is ordinary next-token training, at a very large batch.</b> RL later uses a learning rate ten times smaller.</p>

</article>

<article class="rd-page" id="rl-tasks" data-part="The recipe" data-draw="rl-tasks" markdown>

<p class="rd-crumb"><b>Recipe 6</b> The tasks for the GRPO groups of page 3.</p>

## What does RL practice on?

1. **About 21,400 tasks.** Software engineering 14,500, terminal 3,300, enterprise work 3,300, science 270 (Table 3).
2. **Mostly deterministic graders.** Test suites in network-isolated sandboxes. LLM judges only for open-ended deliverables (§3.2.2).
3. **Difficulty from 8 tries.** A reference model sorts SWE tasks: easy (8/8) 45%, medium 28%, hard (0–3/8) 27% (Table 4). Toggle to see it.
4. **Verify the verifier.** Tests must reject the untouched repo and known exploits, and accept the reference fix (§3.2.3).
5. **Crashes score nothing, not zero.** A failed sandbox leaves the rollout unscored, so it can't skew advantages (§3.2.2).

<p class="rd-cap">Counts and bands are real (Tables 3 and 4). Shares are approximate, as the paper says.</p>

<p class="rd-take"><b>RL data is chosen for reliable grading and useful difficulty.</b> INTELLECT-4 later solved about 40% of the 0/8 tasks (§3.2.3).</p>

</article>

<article class="rd-page" id="async" data-part="The recipe" data-draw="async" data-fast markdown>

<p class="rd-crumb"><b>Recipe 7</b> Why page 4's two policies drift.</p>

## Why not wait for every rollout to finish?

1. **Synchronous RL waits for the slowest.** Agent rollouts can take hours, so GPUs would sit idle (§2).
2. **Let each part run at its own pace.** Toggle to async: inference, environments and trainer never wait for each other (§2.1.1).
3. **Size each part separately.** 264 inference GPUs, 192 trainer GPUs, and more than 20,000 rollouts in flight (§2.1.1).
4. **New weights every step.** The broadcast takes about 43 s. Running sessions pause, then continue under the new policy (§2.1.4).
5. **Cap staleness at 64 steps.** Older rollouts are dropped whole (§2.1.1). The loss corrects the rest: next three pages.

<p class="rd-cap">GPU counts, the 43 s broadcast and the 64-step cap are real (§2.1). Rollout durations are illustrative.</p>

<p class="rd-take"><b>Asynchrony buys throughput and costs off-policy data.</b></p>

</article>

<article class="rd-page" id="icepop" data-part="The recipe" data-draw="icepop" markdown>

<p class="rd-crumb"><b>Recipe 8</b> The first correction. Uses the ratio from page 4.</p>

## Which tokens does the trainer trust?

1. **A ratio per token.** Each sampled token gets \(\rho\), using the probability the sampler recorded (§3.4.1). Drag the drift slider.
2. **Keep tokens with 0.2 ≤ ρ ≤ 5.** This band is **IcePop**. Tokens outside it leave the policy loss (§3.4.1).
3. **Kept tokens: loss −A·ρ.** The advantage is weighted by the ratio (§3.4.1). 💻 `IcePopLoss` in prime-rl.
4. 🧠 **Not PPO's clip.** PPO limits how far one update moves. IcePop drops tokens that sampler and trainer disagree on.
5. **Masking leaves a bias.** Dropping tokens unevenly shifts the average gradient (App. M). The next page removes it.

<p class="rd-cap">The band [0.2, 5.0] and the loss are real (§3.4.1). The eight tokens and their ratios are made up.</p>

<p class="rd-take"><b>IcePop learns only where both copies of the policy roughly agree.</b></p>

</article>

<article class="rd-page" id="centering" data-part="The recipe" data-draw="centering" markdown>

<p class="rd-crumb"><b>Recipe 9</b> The second correction. Fixes the bias from page 13.</p>

## Why subtract an expected score?

1. **One position, four candidates.** The sampler could have written any of these four tokens (§3.4.1). Each has a sampler and a trainer probability.
2. **Normally the pushes cancel.** Averaged over what the sampler might pick, the policy gradient's push sums to zero. That keeps it unbiased (App. M).
3. **Masking breaks the cancel.** Drag the drift: dropped tokens stop pushing. What remains raises the probability of the kept tokens (App. M).
4. **Subtract the exact average.** Per position, subtract \(\sum p_\theta \cdot \text{mask} \cdot \log p_\theta\) over the support, weights frozen (§3.4.1).
5. **Exact because the support is recorded.** vLLM samples from at most 512 logged tokens, so the sum misses nothing (§3.4.1).
6. **Their ablation.** Without centering, mismatch KL diverged on long runs (§3.4.1). No numbers are given.

<p class="rd-cap">The surrogate loss is real (§3.4.1, App. M). The four tokens and probabilities are made up; kept mass is computed live.</p>

<p class="rd-take"><b>Score centering cancels the side effect of masking, exactly.</b></p>

</article>

<article class="rd-page" id="replay" data-part="The recipe" data-draw="replay" markdown>

<p class="rd-crumb"><b>Recipe 10</b> The third correction: shrink the gap of page 4 at its source.</p>

## How do sampler and trainer stay in sync?

1. **Replay the sampling support.** The trainer renormalizes over the exact tokens vLLM could sample: top-p 0.99, at most 512 (§2.1.2).
2. **Experts add a trap.** Each token picks 6 of 256 experts (config). A tiny numeric difference can pick another expert.
3. **Replay the routes too.** vLLM records each token's experts and the trainer reuses them. Toggle it: mismatch KL falls 60% (§3.4.1).
4. **High precision where it counts.** LM head and router logits run in FP32 on both sides (§3.4.1).
5. **Result: KL below 0.007.** Over 1,000+ steps with up to 64 steps of staleness, under a 0.01 threshold (§3.4.1).

<p class="rd-cap">Sampling settings, the 60% cut and KL figures are real (§2.1.2, §3.4.1); 6 of 256 is from config.json. The expert picks are illustrative.</p>

<p class="rd-take"><b>Make the trainer redo exactly what the sampler did.</b></p>

</article>

<article class="rd-page" id="prompt-mean" data-part="The recipe" data-draw="prompt-mean" markdown>

<p class="rd-crumb"><b>Recipe 11</b> How the groups of page 3 are added up.</p>

## Why weight each task equally?

1. **Two groups, very different lengths.** Our SWE group writes long rollouts. A short math group writes 5k tokens each (illustrative).
2. **Token-mean lets long tasks dominate.** Averaging over all tokens gives the SWE group nearly all the weight. Drag its length.
3. **Prompt-mean: weight \(1/T_g\).** Each token in group g counts \(1/T_g\), where \(T_g\) is that group's trainable token total (§3.4.1).
4. **Every task counts once.** Toggle to prompt-mean: both groups get 50%, whatever their lengths.

<p class="rd-cap">The weighting rule is real (§3.4.1). Group lengths are illustrative; shares are computed live.</p>

<p class="rd-take"><b>Long episodes shouldn't win just by being long.</b></p>

</article>

<article class="rd-page" id="length" data-part="The recipe" data-draw="length" data-fast markdown>

<p class="rd-crumb"><b>Recipe 12</b> Shapes the rewards of page 3.</p>

## How does the reward charge for tokens?

1. **A rollout's cost.** c = output tokens + 0.5 × new input tokens. Cached prefix tokens are free (§3.4.2).
2. **Reward = score − min(1, λ·c).** One λ per reasoning effort (§3.4.2). Drag the cost slider.
3. **Cheaper at low effort.** λ is 4.7×10⁻⁶ at low, 2.8×10⁻⁶ at high, 0.5×10⁻⁶ at max. Each was fitted to the SFT model's cost-versus-solve-rate slope (§3.4.2).
4. **Only mixed groups pay.** All-pass or all-fail groups get no penalty. Otherwise the model would learn to give up fast (§3.4.2).
5. **Violations score −1, flat.** Breaking the format or a token limit scores −1 at any length. That is as low as the costliest honest failure (§3.4.2).

<p class="rd-cap">The formula and λ values are real (§3.4.2). The cost on the slider is ours.</p>

<p class="rd-take"><b>One RL run trains three efforts by pricing tokens differently.</b></p>

</article>

<article class="rd-page" id="rl-curve" data-part="Does it work?" data-draw="rl-curve" data-fast markdown>

<p class="rd-crumb"><b>Result 1</b> What the RL of pages 6–17 bought on one benchmark.</p>

## What did RL buy on DeepSWE?

1. **Measured during training.** 113 DeepSWE tasks, 8 attempts each, at every checkpoint (Fig. 13).
2. **Max effort: 38.0% → 56.6%.** Step 0 is the SFT checkpoint; the end is the mean of the last five checkpoints (§3.4.3).
3. **Low effort gains most.** 19.6% → 43.6%, more than double (§3.4.3).
4. **First better and cheaper.** Until step 600, max gained 10.3 points while tokens per attempt fell 17% (§3.4.3).
5. **Low now beats old max.** Final low (43.6%) beats step-0 max (38.0%) with 33% fewer tokens (§3.4.3). [[+18.6 | points at max effort from RL (§3.4.3)]]

<p class="rd-cap">All values are real (§3.4.3, Fig. 13). Only start and end points are drawn; the paper's version is Fig. 13.</p>

<p class="rd-take"><b>RL added 18–24 points on DeepSWE on top of SFT.</b> It is the only benchmark with a before-and-after.</p>

</article>

<article class="rd-page" id="vs-base" data-part="Does it work?" data-draw="vs-base" markdown>

<p class="rd-crumb"><b>Result 2</b> The whole recipe against another post-training of the same base.</p>

## Does the recipe beat DeepSeek's own post-training?

1. **Same base, different recipe.** DeepSeek-V4-Flash-0731 is DeepSeek's post-trained version of the same base (§4.1).
2. **Ahead on 13 of 14.** Each bar right of zero is a win for INTELLECT-4, in percentage points (Table 6).
3. **The one loss.** Terminal-Bench 2.1: 81.0 vs 82.7 (Table 6).
4. **Biggest gains are long-horizon.** GameDevBench +13.4 and ProgramBench +10.0 points (Table 6).
5. **The harnesses differ.** INTELLECT-4 runs in its own Prime Agent, DeepSeek in DeepSeek Harness (§4.1). Next page tests that.

<p class="rd-cap">Differences are our arithmetic from Table 6. The two non-percentage suites (RuneScapeBench, FutureSim) are left out; INTELLECT-4 also leads on both.</p>

<p class="rd-take"><b>Same weights to start, clearly better agent at the end.</b> Part of the gap may be the harness.</p>

</article>

<article class="rd-page" id="harness" data-part="Does it work?" data-draw="harness" markdown>

<p class="rd-crumb"><b>Result 3</b> Tests the harness question of page 19.</p>

## Does the harness matter if the weights are fixed?

1. **Same INTELLECT-4 weights, three harnesses.** On a Terminal-Bench subset, pass rate against cost per episode (§4.5).
2. **Prime Agent: 71.6% at $0.067.** The harness it was co-trained in (Fig. 14).
3. **Claude Code: 66.7% at $0.192.** Lower pass rate, almost three times the cost (Fig. 14).
4. **Pi: 63.0% at $0.054.** Cheapest, lowest pass rate (Fig. 14).
5. 🧠 **Co-training is worth about 5–9 points here.** One benchmark subset, one run each.

<p class="rd-cap">Points are real (Fig. 14, §4.5). Costs use the paper's token prices.</p>

<p class="rd-take"><b>Train the model in the harness you will ship.</b></p>

</article>

<article class="rd-page" id="code" data-part="Your move" data-draw="code" markdown>

<p class="rd-crumb"><b>Your move 1</b> 💻 prime-rl at commit ae84c92 (Apache-2.0).</p>

## Where is each piece in the code?

1. 💻 **IcePop and centering.** `IcePopLoss` in `trainer/rl/loss.py`. The centering term is about 40 lines.
2. 💻 **GRPO and the length penalty.** `orchestrator/algo/grpo.py`. Solved-all and solved-none groups skip the penalty, as in §3.4.2.
3. 💻 **Router replay.** `inference/vllm/routes_in_kv.py` stores each token's experts next to its KV cache.
4. 💻 **Recipes.** `recipes/intellect-4/rl.toml`: Muon, learning rate 2×10⁻⁶, 256k context. They continue from the released weights.
5. **Not released.** The SFT trajectories and the RL tasksets (§3.2).

<p class="rd-cap">Paths are real at that commit. The report does not mention releasing its data.</p>

<p class="rd-take"><b>You can rerun the method, not the run.</b></p>

</article>

<article class="rd-page" id="reviewer" data-part="Your move" data-draw="reviewer" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our review.</p>

## What would a careful reviewer question?

1. **How much did RL add overall?** Before-and-after is shown only on DeepSWE (Fig. 13). Table 6 has no SFT-only row.
2. **Model or harness?** Each model runs in a different harness, and INTELLECT-4 in its own (§4.1).
3. **Which scores count?** The higher of published and own runs, and two suites are the authors' audited variants (§4.1, Table 6).
4. **Do the stability tricks matter?** "Diverged without centering" comes with no curve or numbers (§3.4.1).
5. 🧠 **Steelman.** Open weights and code, a same-base control, and a reported loss (Terminal-Bench).

<p class="rd-cap">Each point cites the section it rests on. The verdicts are ours.</p>

<p class="rd-take"><b>A rare, detailed open recipe with thin ablations.</b> Trust the method more than the attribution of gains.</p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> Reader goal: RL-tune your own model, say a speech LLM, on a few GPUs. 🧠 Our verdict.</p>

## Which parts should you copy first?

1. **GRPO without std, drop flat groups.** Copy. It is a few lines, and flat groups carry no signal (§3.4.1).
2. **Loss masks and append-only rendering.** Copy. A broken prefix turned 64 rollouts into 77 samples (§2.2).
3. **IcePop plus score centering.** Copy once rollouts lag your trainer by more than a step or two. It kept KL under 0.007 (§3.4.1).
4. **Router replay.** Only if your model is a mixture of experts. It cut mismatch KL by 60% (§3.4.1).
5. **Per-effort length penalty.** Later. Fit λ to your own SFT model's cost-versus-solve-rate slope (§3.4.2).

<p class="rd-cap">Numbers are real (§2.2, §3.4). The ordering is our advice for a small setup, not the paper's.</p>

<p class="rd-take"><b>Start with GRPO groups and clean loss masks.</b> Add the off-policy corrections when you go asynchronous.</p>

</article>

<article class="rd-page" id="check-flat" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From pages 3 and 17.</p>

## All 16 tries pass. What does INTELLECT-4 learn from that group?

- [ ] Push all 16 up equally, since they all passed
- [ ] Push the shortest tries up, through the length penalty
- [x] Nothing: every advantage is 0 and the group is dropped
- [ ] Push toward a reward of exactly 1

<p class="rd-take"><b>Nothing.</b> Reward minus the group mean is 0 for everyone. The length penalty skips such groups on purpose (§3.4.1, §3.4.2).</p>

</article>

<article class="rd-page" id="check-tokens" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From pages 2 and 10.</p>

## How many tokens of the SFT set are actually trained on?

- [ ] 136B, all tokens the SFT run processed
- [ ] 74.0B, the whole dataset
- [x] 35.5B, the agent's own tokens
- [ ] 38.5B, the prompts and tool outputs

<p class="rd-take"><b>35.5B.</b> 136B counts repeats over 1.8 passes, and 38.5B is context only (§3.2.1, Table 5).</p>

</article>

<article class="rd-page" id="check-centering" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From pages 13 and 14.</p>

## What does exact score centering fix?

- [ ] Stale rollouts, by dropping those over 64 steps old
- [x] The bias left by masking tokens outside the IcePop band
- [ ] Noisy rewards, by dividing by the group's standard deviation
- [ ] Long episodes dominating the batch

<p class="rd-take"><b>The masking bias.</b> Dropping out-of-band tokens stops the policy gradient averaging to zero; centering subtracts the exact leftover (App. M). The others are separate parts of the recipe.</p>

</article>
