---
title: "Looping a 700B Model (MiMiMo)"
paper_title: "Scaling Looped Language Models: Regularization and Efficiency in Depth"
authors: ["Boyi Zeng", "Jianyu Wei", "Bo Yang", "Zekang Li", "Shijie Cao", "Zhouhan Lin", "Fuli Luo"]
year: 2026
venue: "arXiv preprint (v1, December 2026); Xiaomi LLM-Core and SJTU"
arxiv_id: "2612.13385"
arxiv_version: v1
paper_type: empirical-study
hook: "Run 22 layers of a 700B model twice, sharing only the experts. It adds 0.74% parameters, matches a copy that adds 38%, nearly doubles a coding-agent pass rate, and writes a third fewer tokens."
big_idea: "Executing a block of layers a second time with shared weights adds depth without adding parameters, and at 700B scale it also acts as a regularizer on repeated fine-tuning data: the loop fits training data less but generalizes better, because the two passes are tied together."
goal: "Decide whether to loop part of a speech model you fine-tune for many epochs on scarce data."
difficulty: 3
difficulty_note: "New subfield (looped transformers, mixture-of-experts, overfitting on repeated LLM data) but no equations: every claim is a comparison between curves you can read off the paper's tables."
date_added: 2026-12-13
tags: [LLMs, Transformers, Efficiency, Agents, Fine-tuning]
description: "Run 22 layers of a 700B model twice, sharing only the experts. It adds 0.74% parameters, matches a copy that adds 38%, nearly doubles a coding-agent pass rate, and writes a third fewer tokens."
---

<article class="rd-page" id="loop" data-part="Toolbox" data-draw="loop" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. Nothing earlier is needed.</p>

## What does it mean to loop a transformer?

1. **A normal stack runs once.** Each token climbs layer 1, 2, 3, 4. Each layer has its own weights.
2. **A loop runs a block again.** After layer 3, send the output back to layer 2. The same weights compute a second time (§1).
3. **Depth grows, parameters don't.** Move the slider. Every extra pass adds layer executions, but the weight count stays flat.
4. 🧠 **An RNN across depth.** An RNN reuses one cell across time steps. A loop reuses one block across depth steps.
5. **The idea is old.** The Universal Transformer and ALBERT shared layers across depth (§6). This paper tests it at 700B parameters. [[700B | parameters, the largest controlled loop study (§1)]]

<p class="rd-cap">The four-layer stack is illustrative. The layer-execution arithmetic is exact for it.</p>

<p class="rd-take"><b>Looping buys compute depth with weights you already have.</b> Next: what those weights are, in this model.</p>

</article>

<article class="rd-page" id="moe" data-part="Toolbox" data-draw="moe" markdown>

<p class="rd-crumb"><b>Toolbox 2</b> Needed to tell the three loops apart on page 7.</p>

## Where do the parameters of an MoE layer live?

1. **Attention mixes tokens first.** This part is small. Then each token needs a feed-forward network.
2. **A router picks experts.** An **expert** is one feed-forward network. The router sends each token to 8 of 384 (§2).
3. **One shared expert runs always.** Every token also passes through one expert that all tokens use (App. A).
4. **Experts hold almost everything.** In the layers this paper loops, routed experts are 98% of the parameters (§2). [[98% | of block parameters are routed experts]]
5. **The rest is small control.** Attention, router, normalization, and projections. Remember this split; the best loop shares only the experts.

<p class="rd-cap">Counts are real (§2, App. A). Box sizes hint at the 98% split but are not to scale.</p>

<p class="rd-take"><b>In an MoE layer, the experts are the weight; the rest decides how to use them.</b></p>

</article>

<article class="rd-page" id="repeat" data-part="Toolbox" data-draw="repeat" markdown>

<p class="rd-crumb"><b>Toolbox 3</b> The problem the loop turns out to fix (pages 12–14).</p>

## Why does seeing the same data eight times hurt?

1. **Good agent data is scarce.** Each of 158 sources is trained one to eight times (§2).
2. **Training loss keeps falling.** The unlooped model drops from 0.494 to 0.333 over 87B tokens (Table E.1).
3. **Validation loss turns upward.** On unseen trajectories it bottoms at 27B tokens, then climbs by 0.082 (§4.1).
4. **The model memorizes repeats.** After 50B tokens, 92% of each batch is samples seen before (§2). [[92% | of batch samples are repeats after 50B tokens]]
5. 🧠 **Speech people know this.** Fine-tune on ten hours of one speaker for many epochs. Training loss falls; new sentences sound worse.

<p class="rd-cap">Losses are real: the vanilla model in Table E.1. Lines join the five checkpoints.</p>

<p class="rd-take"><b>Repeated data rewards memorizing, and validation loss pays for it.</b> Watch for this gap on later pages.</p>

</article>

<article class="rd-page" id="machine" data-part="The study" data-draw="machine" data-fast markdown>

<p class="rd-crumb"><b>Study 1</b> Uses the loop from page 1. From here on, follow one token of a bug-fix trajectory.</p>

## What exactly gets looped in the 700B model?

1. **47 layers, numbered 0–46.** About 700B parameters, 24B active per token. Hidden size 4096 (§2, App. A).
2. **Two halves.** Layers 0–23 are the **self-decoder**. Layers 24–46 are the **cross-decoder** (§2).
3. **Layers 2–23 run twice.** Our token leaves layer 23, returns to layer 2, and climbs again (Fig. 2a).
4. **47 becomes 69 executions.** Two layers before, 22 twice, 23 after. [[69 | layer executions per token instead of 47]]
5. **The cross-decoder reads pass two.** Only the second pass feeds the upper half (App. A). Page 5 explains why that matters.

<p class="rd-cap">Layer numbers are real (§2, Fig. 2a). The strip is our drawing; the paper's unrolled version is Fig. A.1.</p>

<p class="rd-take"><b>MiMiMo is the same 47-layer model with a 22-layer detour.</b></p>

</article>

<article class="rd-page" id="yoco" data-part="The study" data-draw="yoco" markdown>

<p class="rd-crumb"><b>Study 2</b> Zooms into the two halves from page 4.</p>

## Why loop only the first half?

1. **Most self-decoder layers look nearby.** Sliding-window attention over 512 tokens, except two global layers, 11 and 23 (App. A).
2. **The cross-decoder computes no keys or values.** It borrows them from the self-decoder: this is the YOCO design (§2).
3. **Bridging takes layer 11 and 23 inputs.** Its global layers build keys and values from them (**KV bridging**). Sparse layers reuse those (**KV reuse**).
4. **So the loop upgrades the shared memory.** A second pass changes what layers 11 and 23 receive. Every cross-decoder layer reads it (App. A).
5. 🧠 **Looping here is cheap to plumb.** The upper half needs no change; it just reads better keys and values.

<p class="rd-cap">Layer roles are real (§2, App. A). Arrows are simplified: three global cross-decoder layers, 29, 35, 41, are not all drawn.</p>

<p class="rd-take"><b>Loop the half that writes the memory, and the whole model reads the result.</b></p>

</article>

<article class="rd-page" id="order" data-part="The study" data-draw="order" markdown>

<p class="rd-crumb"><b>Study 3</b> First of two design choices. Uses the 22-layer block from page 4.</p>

## Repeat each layer in place, or the whole block?

1. **Layer loop: 2, 2, 3, 3, …** Each layer runs twice in a row, same weights (§2). Flip the toggle.
2. **Model loop: 2…23, then 2…23.** The whole block runs, then runs again on its own output.
3. **Same weights, same compute.** Only the order differs (§3). Neither adds a parameter.
4. **The block order wins clearly.** At 67B tokens on DeepSWE: 38.9% against 22.7% (Table E.1). [[38.9% vs 22.7% | DeepSWE pass rate, model vs layer loop]]
5. **It wins every small run too.** Lower validation and held-out loss at all checkpoints of the 12-layer runs (§3, Tables E.2, E.3).

<p class="rd-cap">Orders and pass rates are real (Fig. 2b, Table E.1). The chips show the first four layers only.</p>

<p class="rd-take"><b>Revisit the whole block, not each layer.</b> The layer loop was stopped early at 67B tokens (§2).</p>

</article>

<article class="rd-page" id="share" data-part="The study" data-draw="share" data-fast markdown>

<p class="rd-crumb"><b>Study 4</b> The second design choice. Uses the expert split from page 2.</p>

## What can the two passes share?

1. **Model loop: share everything.** Pass two reuses every weight. Zero added parameters (§2).
2. **Upcycling: share nothing.** Copy the block; train both copies separately. Adds 271B parameters, 38% (App. A).
3. **Expert-tied: share only experts.** Each pass gets its own attention, router, and norms. Experts stay common.
4. **That costs 0.74%.** The extra control copy is 5.26B parameters, both copies starting from the pretrained layer (App. A). [[+5.26B | parameters (0.74%) for the expert-tied loop]]
5. **This is MiMiMo.** HySparse2 with the expert-tied loop. "The loop" from here on means this one (§2).

<p class="rd-cap">Parameter counts are real (App. A, Fig. 1a). Bar lengths for added parameters are drawn to scale.</p>

<p class="rd-take"><b>Same compute in all three; only the sharing changes.</b> Upcycling is the fair compute-matched rival.</p>

</article>

<article class="rd-page" id="setup" data-part="The study" data-draw="setup" markdown>

<p class="rd-crumb"><b>Study 5</b> How the five models of pages 6–7 were compared.</p>

## What were all five models trained on?

1. **One pretrained checkpoint.** Vanilla, three loops, and upcycling all start from it, at 256K context (§2, App. A).
2. **Long agent trajectories.** About 84K tokens each, from 158 sources: coding, design, research, computer use (§2).
3. **Same samples, same order.** 87B tokens of SFT, same hyperparameters for all (§2). [[87B | fine-tuning tokens, identical for all models]]
4. **Two loss tests.** Validation: 8,555 unseen trajectories from training sources. Held-out: 5,047 from 36 other sources (§2).
5. **Three agent benchmarks.** DeepSWE (113 repo tasks), AutomationBench (600 workflows), an internal set of 200 feature requests (§2).
6. **A second, smaller study.** A 12-layer 24B model, 162B tokens, continued or from scratch (§2, App. C).

<p class="rd-cap">All counts are real (§2, App. B, App. C).</p>

<p class="rd-take"><b>Everything is held fixed except the second pass.</b></p>

</article>

<article class="rd-page" id="cost" data-part="The study" data-draw="cost" markdown>

<p class="rd-crumb"><b>Study 6</b> The bill for the 69 executions of page 4.</p>

## What does the second pass cost?

1. **About 1.5× the layer work.** 69 executions instead of 47 for every token (App. A).
2. **Training steps took 1.7×.** Measured for the model loop on the same GPUs (App. A). [[1.7× | training step time vs vanilla]]
3. **Inference pays too.** Every generated token runs 69 layers. The paper reports no serving speed.
4. **Memory barely moves.** The loop adds 0–0.74% parameters; upcycling adds 38% (App. A).
5. 🧠 **Fewer tokens may repay it.** Page 15 shows a third fewer tokens per rollout. Whether wall-clock time drops is not reported.

<p class="rd-cap">Ratios are real (App. A). Bars are to scale. Serving speed is not reported.</p>

<p class="rd-take"><b>A loop trades about 50% more compute per token for almost no memory.</b></p>

</article>

<article class="rd-page" id="which" data-part="Does it work?" data-draw="which" markdown>

<p class="rd-crumb"><b>Result 1</b> Compares the loops of pages 6–7.</p>

## Which of the three loops generalizes best?

1. **Vanilla gets worse with time.** Validation loss climbs from 0.562 to 0.643 (Table E.1).
2. **Every loop sits below it.** All three end with lower validation loss than vanilla (§4.1).
3. **Layer loop is weakest.** Half the model loop's gain at 67B tokens: 0.027 against 0.053 (§3).
4. **Expert-tied is lowest everywhere.** Below the model loop at every checkpoint (Fig. 3a). [[0.571 | final validation loss, expert-tied loop]]
5. **Toggle DeepSWE.** Expert-tied ends at 44.0%, model loop 37.2%, vanilla 23.0% (Table E.1).

<p class="rd-cap">All points are real (Table E.1). Lines join the five checkpoints; the layer loop stops at 67B.</p>

<p class="rd-take"><b>Block order plus private control weights wins.</b> From scratch the ranking flips: the model loop ends 0.016 ahead (§3).</p>

</article>

<article class="rd-page" id="upcycle" data-part="Does it work?" data-draw="upcycle" data-fast markdown>

<p class="rd-crumb"><b>Result 2</b> The headline. Uses the sharing options from page 7.</p>

## Can 0.74% extra parameters match 38%?

1. **Lowest validation loss.** Loop 0.571, upcycling 0.573, model loop 0.582, vanilla 0.643 after 87B tokens (§3).
2. **Lowest held-out loss.** 1.699 against 1.702, 1.710, and 1.756 (§3).
3. **Benchmarks: a tie with upcycling.** DeepSWE 44.0 vs 45.1, AutomationBench 44.3 vs 44.8, internal 49.7 vs 47.2 (§3).
4. **Upcycling fits training better.** Its extra experts lower training loss by 0.017, with no gain on unseen data (§3). [[1/50 | of upcycling's added parameters]]

<p class="rd-cap">Numbers are real (§3, Table E.1). Loss bars start at a cut-off axis to show small gaps.</p>

<p class="rd-take"><b>A second copy of 266B expert parameters bought nothing on unseen data.</b></p>

</article>

<article class="rd-page" id="reg" data-part="Does it work?" data-draw="reg" data-fast markdown>

<p class="rd-crumb"><b>Result 3</b> The gap from page 3, now with the loop.</p>

## Why is the loop's training loss higher but its validation lower?

1. **Early, the loop fits better.** At 27B tokens its training loss is 0.009 below vanilla (Table E.1).
2. **Then the curves cross.** As repeats fill the batches, the loop's training loss rises above vanilla's at about 46B tokens (§4.1).
3. **At the end: +0.014 training.** The loop fits seen data less closely (§4.1).
4. **But −0.072 validation.** That is 11% lower on unseen trajectories (§4.1). [[−11% | validation loss vs vanilla]]
5. **Without repeats, no crossing.** In a one-epoch run, the model loop's training loss stays below vanilla to the end (App. D).

<p class="rd-cap">Differences are computed from Table E.1 (loop minus vanilla). The paper's smoothed curve is Fig. 1b.</p>

<p class="rd-take"><b>The loop refuses to memorize repeats, and that is why it generalizes.</b> That is what "self-regularizing" means.</p>

</article>

<article class="rd-page" id="grows" data-part="Does it work?" data-draw="grows" markdown>

<p class="rd-crumb"><b>Result 4</b> Splits page 12's validation gain by how often a source repeats.</p>

## Does the gain grow with repetition?

1. **Sources seen once: small gain.** Grows from 0.023 to 0.030 between 27B and 87B tokens (§4.1).
2. **Sources seen eight times: big gain.** Grows from 0.036 to 0.105 (Fig. 6b). [[0.105 | validation gain on 8× sources]]
3. **Seen vs unseen, same sources.** On 8× sources, the loop is 0.029 worse on trained samples (Fig. 6a).
4. **And 0.089 better on unseen ones.** Fitting less is the price of generalizing more (§4.1).

<p class="rd-cap">The four gains are real (§4.1). The two middle groups (2–3×, 4–6×) are in Fig. 6b and not drawn.</p>

<p class="rd-take"><b>The more a source repeats, the more the loop helps.</b></p>

</article>

<article class="rd-page" id="tie" data-part="Does it work?" data-draw="tie" markdown>

<p class="rd-crumb"><b>Result 5</b> Uses the 12-layer study from page 8. Separates depth from sharing.</p>

## Is it the extra depth or the sharing that regularizes?

1. **Upcycling has the same depth.** But its two passes share no weights (§4.2).
2. **Heavier training: upcycling overfits.** Repeated text is read 6.9 times. Upcycling ends 0.020 above vanilla on validation (§4.2).
3. **The loop ends 0.060 below.** Same depth, shared experts (Fig. 7b). [[0.080 | validation gap, loop vs upcycling]]
4. **From scratch, the same story.** An 18-layer untied model ends 0.106 above vanilla; loops end 0.020–0.053 below (§4.2).
5. **Drift tracks overfitting.** Upcycling's two expert copies end 5.2% apart after SFT, but 79% after continued pretraining (§4.2).

<p class="rd-cap">Curves are real (Table E.2, validation on repeated sources, minus vanilla). Toggle to from-scratch for Table E.3.</p>

<p class="rd-take"><b>Depth fits; the tie between passes regularizes.</b> The authors call this a hypothesis (§4.2).</p>

</article>

<article class="rd-page" id="tokens" data-part="Does it work?" data-draw="tokens" data-fast markdown>

<p class="rd-crumb"><b>Result 6</b> Back to the 700B model of page 4, now as an agent.</p>

## Does the loop solve more tasks with fewer tokens?

1. **Pass rates rise everywhere.** DeepSWE 44.0% vs 23.0%. AutomationBench 44.3 vs 35.8. Internal 49.7 vs 40.5 (§5).
2. **Toggle to tokens.** Per rollout: 83K vs 122K, 7.8K vs 8.8K, 49K vs 77K (§5). [[−11% to −36% | tokens per rollout]]
3. **Fewer requests too.** 123 vs 185 on DeepSWE; 66 vs 103 on the internal set (§5).
4. **Even on tasks both solve.** A passing DeepSWE rollout: 70K tokens vs 104K (Fig. 9c).
5. 🧠 **Thinking moved inside.** Prior work argues depth can replace spelled-out reasoning (§6). This fits, but is not proven here.

<p class="rd-cap">All numbers are real (§5, Fig. 9). Bars are to scale within each view.</p>

<p class="rd-take"><b>More depth per token, fewer tokens per task.</b> This may repay the 1.5× compute of page 9.</p>

</article>

<article class="rd-page" id="code" data-part="Your move" markdown>

<p class="rd-crumb"><b>Your move 1</b> No code or weights released. Found by us: Xiaomi says MiMo-V3 will be open-sourced later.</p>

## What does a loop look like in code?

1. 💻 **Our sketch, not theirs.** Fifteen lines of PyTorch, written for this lesson. No official code exists yet.
2. 💻 **Model loop: one module list.** Running `block` twice reuses every weight. Gradients from both passes add up.
3. 💻 **Expert-tied: two control copies.** `ctrl[p]` holds attention and norms per pass; `ffn` is shared.
4. 💻 **Copy, don't re-initialize.** Both control copies start from the pretrained layer. From scratch, this design lost (§3).

<div class="rd-static" markdown>

```python
import copy, torch.nn as nn

class TiedLoopLayer(nn.Module):
    """One layer run in two passes: private control, shared FFN/experts."""
    def __init__(self, pretrained):            # pretrained has .attn, .norm1, .norm2, .ffn
        super().__init__()
        self.ffn = pretrained.ffn              # shared by both passes
        ctrl = nn.ModuleDict(attn=pretrained.attn, n1=pretrained.norm1, n2=pretrained.norm2)
        self.ctrl = nn.ModuleList([ctrl, copy.deepcopy(ctrl)])   # pass 0, pass 1

    def forward(self, x, p):
        c = self.ctrl[p]
        x = x + c["attn"](c["n1"](x))
        return x + self.ffn(c["n2"](x))

def run_block(layers, x):                      # layers = the looped block (e.g. 2..23)
    for p in (0, 1):                           # second pass reads the first pass's output
        for layer in layers:
            x = layer(x, p)
    return x
```

</div>

<p class="rd-take"><b>A loop is a for-loop over passes, with a choice of what to index by pass.</b></p>

</article>

<article class="rd-page" id="review" data-part="Your move" data-draw="review" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our questions, each checked against the paper.</p>

## What would a careful reviewer question?

1. **Is vanilla a fair baseline?** No: it gets 47 executions, not 69. Upcycling is the compute-matched rival (§2).
2. **How noisy are the results?** One run per model. No seeds or error bars are reported.
3. **Is held-out really out of domain?** Different sources and pipeline, but most domains also occur in training (App. B).
4. **Why only two passes?** No run tests three or more. The best pass count is open.
5. **Can anyone reproduce it?** No weights or code yet, and one benchmark is internal.

<p class="rd-cap">Each answer is checked against the paper (§2, App. B). The questions are ours.</p>

<p class="rd-take"><b>Strong controlled study, single seeds, and not yet reproducible.</b></p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> 🧠 For the goal: loop part of a speech model you fine-tune for many epochs on scarce data.</p>

## Should you loop your speech model when data is scarce?

1. **Data repeated many times?** That is where the gain grew: 0.105 on 8× sources, 0.030 on 1× (§4.1).
2. **Starting from a pretrained model?** Good: copy the block. From scratch, private copies lost (§3).
3. **Dense model, no experts?** Expert-tied does not apply. Try the model loop: zero parameters, still 0.061 better than vanilla (Table E.1).
4. **Can you pay 1.5× compute?** Training steps took 1.7×; streaming latency grows too (App. A).
5. **Tested on speech?** No. Only 24B and 700B text MoE models.

<p class="rd-cap">Numbers are real (§3, §4.1, Table E.1, App. A). The speech verdict is our judgment.</p>

<p class="rd-take"><b>Worth one cheap experiment, not a default.</b> Loop the middle of your encoder with a model loop when you train past three epochs.</p>

</article>

<article class="rd-page" id="ideas" data-part="Your move" data-draw="ideas" markdown>

<p class="rd-crumb"><b>Your move 4</b> 🧠 Ideas for a speech lab. Placement on the map is our guess.</p>

## What could you try next?

1. **Loop a WavLM middle block.** Fine-tune on a few hours of one language. Plot the train/validation gap per epoch.
2. **Tie FFNs, untie attention.** A dense analogue of expert-tied: share feed-forward weights, give pass two its own attention and norms.
3. **Count passes.** One, two, three passes on a small audio super-resolution model. The paper never tested three.
4. **Measure the drift.** Upcycle instead, and track how far the two copies move apart, like Fig. 7c.

<p class="rd-cap">Effort and payoff positions are our guesses, not measurements.</p>

<p class="rd-take"><b>Start with the cheapest one: a zero-parameter loop on data you already repeat.</b></p>

</article>

<article class="rd-page" id="check-order" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From page 6.</p>

## The layer loop and model loop use the same weights and compute. What differs?

- [ ] The layer loop adds a small copy of the router
- [x] Only the order: each layer twice in a row, versus the whole block twice
- [ ] The model loop runs three passes instead of two

<p class="rd-take"><b>Only the order of execution.</b> Same weights, same 69 executions; block order won, 38.9% vs 22.7% on DeepSWE at 67B (§3, Table E.1).</p>

</article>

<article class="rd-page" id="check-share" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From pages 2 and 7.</p>

## Why does the expert-tied loop add only 0.74% parameters?

- [ ] It runs the second pass on only 8 of the 384 experts
- [ ] It drops attention from the second pass
- [x] It shares the experts, which are 98% of the block, and copies only the small control parts

<p class="rd-take"><b>Experts are 98% of the block, and they are shared.</b> Only attention, router, norms, and projections get a second copy: 5.26B parameters (§2, App. A).</p>

</article>

<article class="rd-page" id="check-reg" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From pages 12–13.</p>

## On sources trained eight times, what does the loop do compared with vanilla?

- [ ] Lower loss on both seen and unseen samples
- [x] Higher loss on seen samples, lower loss on unseen samples
- [ ] Lower loss on seen samples, higher on unseen ones

<p class="rd-take"><b>It fits less and generalizes more.</b> +0.029 on trained samples, −0.089 on unseen ones (§4.1, Fig. 6a).</p>

</article>

<article class="rd-page" id="check-flaw" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From pages 7, 14, and 17.</p>

## A friend says: "The loop beats vanilla, so extra depth is what helps." What is wrong?

- [ ] Nothing; the loop has more depth and wins
- [ ] The loop actually has fewer layer executions than vanilla
- [x] Upcycling has the same depth without sharing, and it overfits under heavier training

<p class="rd-take"><b>Same depth without the tie overfits.</b> Upcycling ends 0.020 above vanilla in continued pretraining; the loop 0.060 below (§4.2).</p>

</article>
