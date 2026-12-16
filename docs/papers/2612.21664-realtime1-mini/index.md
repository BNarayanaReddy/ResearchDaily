---
title: "Realtime1-Mini"
paper_title: "Fish Audio Realtime1-Mini Technical Report"
authors: ["Yifan Cheng", "Shijia Liao", "Jiahua Liu", "Qingzheng Wang", "Chang Zeng", "Haoyang Zhang", "Xiangyu Zhang", "Xin Chen", "Zeyuan Cui", "Tianyi Guan", "Shidong Li", "Tianyu Li", "Songting Liu", "Yun Liu", "Gangin Park", "Jiawei Qian", "Xuan Shi", "Xuehao Yang"]
year: 2026
venue: "arXiv preprint (technical report)"
arxiv_id: "2612.21664"
arxiv_version: v1
code: {url: "https://github.com/fishaudio/fish-realtime", license: "Fish Audio Community License 1.1", note: "serving, turn-detector and eval code, read at commit 502ff2d; no training code"}
model: {url: "https://huggingface.co/collections/fishaudio/fish-audio-realtime1-mini", license: "Fish Audio Community License 1.1", note: "35B-A3B open weights; not run by us (about 70 GB in BF16, no GPU here)"}
paper_type: training-recipe
goal: "Decide whether to copy this post-training recipe (a frozen encoder plus GRPO with a reference-answer reward) for your own speech-in LLM task, such as spoken emotion labels."
hook: "A phone agent that hears callers directly, thinks before it speaks, and was taught to think less by one simple reward on whole simulated calls."
big_idea: "Make a speech encoder causal, align it to a frozen 35B-A3B LLM and freeze it, then post-train the LLM through mid-training, two SFT steps and three GRPO stages, the last scoring whole noisy phone calls with one outcome reward plus per-turn style and thinking-length penalties."
difficulty: 3
difficulty_note: "Home turf: log-mels, streaming encoders, phone audio. New: the post-training ladder, GRPO without std or KL, and turning one call's reward into per-turn advantages. Math is a few averages and one piecewise cost."
date_added: 2026-12-16
tags: [Speech, Multimodal, Reinforcement learning, Fine-tuning, Agents, Reasoning]
description: "A phone agent that hears callers directly, thinks before it speaks, and was taught to think less by one simple reward on whole simulated calls."
---

<article class="rd-page" id="stages" data-part="Toolbox" data-draw="stages" markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. Nothing earlier is needed.</p>

## What changes in a model after pre-training?

1. **Pre-training gives raw ability.** The Thinker starts from Qwen3.5-35B-A3B, a text model that never heard audio (§2.1).
2. **Mid-training adds a new skill.** About 97K steps mix audio and text, so audio is learned without losing text (§3.1).
3. **SFT copies chosen behaviour.** Short runs on curated dialogues: 1.8K and 0.8K steps (§3.2). The loss sits only on the assistant's text.
4. **RL scores what it does.** The model writes its own answers, and a reward ranks them (§3.3). No target text is needed.
5. **Each rung is smaller and gentler.** Peak learning rate falls from \(2{\times}10^{-5}\) to \(10^{-6}\) (App. B). [[97K → 0.8K | steps, mid-training vs SFT 2 (Table 7)]]

<p class="rd-cap">Step counts and learning rates are real (Table 7). RL step counts are not reported, so their bar is drawn short on purpose.</p>

<p class="rd-take"><b>Post-training is a ladder of ever smaller, ever more targeted updates.</b> Next: how the RL rung turns scores into updates.</p>

</article>

<article class="rd-page" id="grpo" data-part="Toolbox" data-draw="grpo" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 2</b> A refresher focused on this paper's variant.</p>

## How does GRPO turn 8 phone calls into a learning signal?

1. **Run the same task 8 times.** Each group holds 8 calls under matched caller settings (§3.3).
2. **Score each call.** Here 1 means the task succeeded, 0 means it failed. Drag the slider to change how many succeed.
3. **Subtract the group mean.** Advantage = reward − mean. Winners get pushed up, losers down (§3.3).
4. **No division by the std.** Toggle it on: a group with 7 wins blows its advantages up about 3×. Fish skips that (App. B).
5. **All-equal groups teach nothing.** If all 8 succeed or all fail, every advantage is zero. Try 0 or 8.

<p class="rd-cap">G = 8 and the no-std choice are real (§3.3, Table 7). Rewards are 0/1 to keep the arithmetic visible; the real reward adds penalties (page 11).</p>

<p class="rd-take"><b>GRPO needs no value network: the group is its own baseline.</b> Only groups with mixed outcomes move the model.</p>

</article>

<article class="rd-page" id="leash" data-part="Toolbox" data-draw="leash" markdown>

<p class="rd-crumb"><b>Toolbox 3</b> Builds on the advantages from page 2.</p>

## What stops an RL update from going too far?

1. **The ratio measures the change.** \(r\) = new probability ÷ old probability of each sampled token. Here \(r = 1\) means unchanged.
2. **Clipping caps the gain.** With a positive advantage, credit stops growing past \(r = 1.2\). Clip ratio 0.2 (§3.3).
3. **A KL term usually adds a leash.** It charges any drift from the starting model, on every token.
4. **Fish drops the KL term.** All three RL stages run with no KL penalty (§3.3). Toggle it to see the leash vanish.
5. **🧠 Small steps do the guarding.** Learning rate \(10^{-6}\), one update per batch in two stages (§3.3). That keeps \(r\) near 1 anyway.

<p class="rd-cap">Clip 0.2, no KL and the learning rate are real (§3.3). The curves show the standard PPO-style objective for one token; the KL strength shown is illustrative.</p>

<p class="rd-take"><b>Clip limits one step; KL limits the whole journey.</b> This paper keeps only the first and leans on tiny steps.</p>

</article>

<article class="rd-page" id="whole" data-part="The machine" data-draw="whole" data-fast markdown>

<p class="rd-crumb"><b>Machine 1</b> Meet our caller, Asha. She reads her account number, 4-7-1-9, over a noisy line.</p>

## What is the whole voice agent?

1. **A turn detector listens first.** Fish Audio ATD decides every 320 ms whether Asha's turn has ended (§2.1).
2. **A causal encoder hears her.** Log-mels become 13 audio tokens per second, with no transcript (§2.1).
3. **A projector translates.** Two layers map encoder vectors (1,280 wide) into the Thinker's 2,048-wide space (Table 1).
4. **The Thinker thinks, then acts.** It writes a thinking block, then a reply or a tool call (§2.1).
5. **TTS speaks the reply.** Speech synthesis is a separate engine, so the Thinker only writes text (§2.1).

<p class="rd-cap">Components and sizes are real (Table 1, Fig. 2). The paper's own diagram is Fig. 2; box widths here are not to scale.</p>

<p class="rd-take"><b>Realtime1-Mini is the middle: speech in, text out.</b> Everything trained in this lesson lives in the Thinker.</p>

</article>

<article class="rd-page" id="causal" data-part="The machine" data-draw="causal" data-fast markdown>

<p class="rd-crumb"><b>Machine 2</b> Follows Asha's audio from page 4 into the encoder.</p>

## Why make the audio encoder causal?

1. **The original encoder peeks ahead.** Qwen3-Omni's encoder attends both ways inside segments of about 8 s (§2.2).
2. **So it must wait or redo.** Mid-segment, it either waits for the end or re-encodes as audio arrives (§2.2).
3. **The new one only looks back.** Each token sees itself and the previous 255 tokens, about 20 s (§2.2).
4. **One-second blocks, encoded once.** The stem still reads within a block, so a token peeks at most 70 ms ahead (§2.2).
5. **Drag the call length.** Tokens grow by 13 a second, each computed once. [[780 | audio tokens per minute of speech (§2.1)]]

<p class="rd-cap">Segment, window and token rates are real (§2.1, §2.2). The re-encoding count assumes 1-second updates, as an illustration.</p>

<p class="rd-take"><b>Causal means audio is encoded once, as it arrives.</b> The paper admits it is less accurate than the bidirectional original (§2.2).</p>

</article>

<article class="rd-page" id="thinker" data-part="The machine" data-draw="thinker" markdown>

<p class="rd-crumb"><b>Machine 3</b> Asha's 780 tokens per minute now enter the Thinker.</p>

## Why does a 35B model cost like a 3B one?

1. **Forty layers in a repeating pattern.** Ten times: three Gated DeltaNet layers, then one full-attention layer (Table 1).
2. **DeltaNet keeps a fixed-size state.** Its memory does not grow with the call (§2.1).
3. **Only 10 layers keep a growing cache.** Drag the call length: only those caches grow (§2.1).
4. **Every layer is a mixture of experts.** 256 experts, 8 chosen per token, plus one shared (Table 1).
5. **So 3B of 35B work per token.** Sessions cut time to first token from 250–300 ms to 77–85 ms (§2.1).

<p class="rd-cap">Layer pattern, expert counts and latency are real (Table 1, §2.1); latency was measured on an earlier checkpoint. Cache sizes are relative, not bytes.</p>

<p class="rd-take"><b>Experts make each token cheap; linear attention makes long calls cheap.</b> Both matter on a phone line.</p>

</article>

<article class="rd-page" id="format" data-part="The machine" data-draw="format" markdown>

<p class="rd-crumb"><b>Machine 4</b> Asha has finished her turn. What does the Thinker read?</p>

## What does one turn of a call look like to the model?

1. **Rules and tools come first.** The system prompt holds the agent's instructions and tool definitions (§2.1).
2. **Asha arrives only as audio.** Her turns are audio tokens, with no transcript. Tool results come back as text (§2.1).
3. **Every answer opens with thinking.** A `<think>` block, then a reply or a tool call (§2.1).
4. **Old thinking is dropped.** Earlier turns keep only replies and tool calls, so context grows with actions (§2.1).

<p class="rd-cap">The format is real (§2.1); the token strings and Asha's call are our running example.</p>

<p class="rd-take"><b>Hear audio, think, then speak or act; forget the thinking afterwards.</b> Training must teach this exact shape.</p>

</article>

<article class="rd-page" id="recipe" data-part="The machine" data-draw="recipe" data-fast markdown>

<p class="rd-crumb"><b>Machine 5</b> The full ladder from page 1, with what each rung may change.</p>

## What does each training stage touch?

1. **Alignment trains only the bridge.** The projector first, then encoder plus projector. The Thinker stays bitwise unchanged (§2.2).
2. **Then the encoder freezes for good.** In the final model, 521 of 525 encoder-module tensors match the end of alignment (§2.2).
3. **Mid-training and SFT train the Thinker.** The projector and the MTP drafting layer train too (Table 7).
4. **RL mostly trains the Thinker alone.** Only dialogue RL also updates the projector (Table 7).
5. **🧠 Freezing pins the audio space.** Every later stage adapts to the same audio vectors. Nothing downstream can drift them.

<p class="rd-cap">Stages, steps and trained modules are real (Table 7, §2.2). The paper's version is Fig. 3.</p>

<p class="rd-take"><b>Fix the ears early, then spend all post-training on the brain.</b> Next: the first thing that broke.</p>

</article>

<article class="rd-page" id="sft" data-part="The machine" data-draw="sft" markdown>

<p class="rd-crumb"><b>Machine 6</b> Zooms into the two SFT rungs of page 8.</p>

## Why did the model stop answering after mid-training?

1. **The bug: thinking never closed.** Asked about audio, the model sometimes ended inside `<think>`, so nothing was said (§3.2).
2. **SFT 1 re-anchors the format.** 1,801 steps teach audio prompts the text habit: think, close, answer (Table 7).
3. **Empty thinking for easy tasks.** Transcription gets an empty block with no loss, so audio does not trigger stopping (§3).
4. **SFT 2 teaches the phone job.** 791 steps: confirm names and numbers, accept corrections, keep it short after interruptions (§3.2).

<p class="rd-cap">The failure, fixes and step counts are real (§3, §3.2, Table 7). The token strips are illustrative.</p>

<p class="rd-take"><b>SFT here is surgical: a format repair, then a job description.</b> Behaviour that needs judgement is left to RL.</p>

</article>

<article class="rd-page" id="rl3" data-part="The machine" data-draw="rl3" markdown>

<p class="rd-crumb"><b>Machine 7</b> Uses GRPO from page 2.</p>

## What does each RL stage reward?

1. **Shared settings.** GRPO, 8 samples per prompt, Adam at \(10^{-6}\), no KL (§3.3).
2. **Stage 1: right answers about audio.** Audio plus a question with a reference answer. Rules and an LLM judge check it (§3.3).
3. **Stage 2: good conversation.** A judge grades the next reply against a conversation-specific rubric (§3.3).
4. **Empty or unclosed thinking scores zero.** The bug from page 9 becomes a hard penalty (§3.3).
5. **Stage 3: did the call succeed?** Simulated callers, noise, interruptions; one outcome per whole call (§3.3).

<p class="rd-cap">Reward sources are real (§3.3). RL step counts and how long each stage ran are not reported.</p>

<p class="rd-take"><b>The reward moves from checking answers to judging replies to judging whole calls.</b> Next: the stage-3 reward, term by term.</p>

</article>

<article class="rd-page" id="reward" data-part="The machine" data-draw="reward" data-fast markdown>

<p class="rd-crumb"><b>Machine 8</b> Asha's call, scored. Uses advantages from page 2.</p>

## How does one call's outcome become per-turn advantages?

1. **The call earns one reward.** \(R = s - 0.3\,m\): success minus the share of replies that sound unspeakable (Eq. 1).
2. **Successes always beat failures.** Since 0.3 < 1, a sloppy success still outranks any failure (§3.3).
3. **Each turn becomes a sample.** Every turn shares the call's \(R - \bar R\) (Eq. 1).
4. **Then turn-level fines.** Minus \(\alpha c\) for overthinking, minus 0.5 if this turn breaks spoken style (Eq. 1).
5. **Move the sliders.** Try a failed call with tidy turns against a success with a long think.

<p class="rd-cap">The formula and constants are real (Eq. 1, §3.3). The group mean and Asha's turns are our example; α is set to its final 0.6.</p>

<p class="rd-take"><b>One outcome for the whole call, plus fines exactly where they were earned.</b> No other behaviour is rewarded (§3.3).</p>

</article>

<article class="rd-page" id="thinkcost" data-part="The machine" data-draw="thinkcost" markdown>

<p class="rd-crumb"><b>Machine 9</b> Zooms into the \(\alpha c\) term of page 11.</p>

## How is long thinking charged?

1. **A free budget per turn.** \(B\) = 512 tokens for replies and read-only tool calls (§3.3).
2. **Irreversible actions get more.** Writes and handoffs cannot be undone, so \(B\) = 1,024 (§3.3).
3. **Beyond 2,500, tokens count twice.** \(c = \min(2, [\max(0,t-B)+\max(0,t-2500)]/2500)\) (§3.3).
4. **The weight ramps up.** α grows from 0 to 0.6 early in the stage. Failed calls pay too (§3.3).

<p class="rd-cap">The cost function and constants are real (§3.3). Drag the slider for a turn's thinking length; the plot is computed live.</p>

<p class="rd-take"><b>Thinking is free until it delays the caller.</b> The model is charged where the wait happens.</p>

</article>

<article class="rd-page" id="cascade" data-part="The machine" data-draw="cascade" markdown>

<p class="rd-crumb"><b>Machine 10</b> Asha's "4-7-1-9" again, heard two ways.</p>

## Why can one reward reach what the model hears?

1. **A cascade writes a transcript first.** Suppose ASR hears "4-7-9". The LLM never sees what was lost.
2. **The transcript blocks gradients.** It is a discrete decision, so RL on the LLM can't fix the recognizer (§3.3).
3. **Here the audio sits in context.** The Thinker reads Asha's audio tokens directly (§3.3).
4. **The reward trains how it listens.** Whatever use of the audio helps calls succeed gets reinforced (§3.3). Confirming a digit is our example.
5. **🧠 But the ears stay frozen.** Encoder and projector don't change in agentic RL (§3.3). Only the use of audio is trained.

<p class="rd-cap">The argument is the paper's (§3.3). The misheard digit is our example; the paper reports no cascade experiment.</p>

<p class="rd-take"><b>End-to-end RL lets the outcome shape listening, not just reasoning.</b> The paper argues this but does not test it against a cascade.</p>

</article>

<article class="rd-page" id="r-think" data-part="Does it work?" data-draw="rthink" data-fast markdown>

<p class="rd-crumb"><b>Result 1</b> Tests the thinking cost of page 12.</p>

## Did the agent actually learn to think less?

1. **Mean thinking fell 21%.** From 179 to 142 tokens per turn, on 352 held-out simulated calls (Table 2).
2. **Long thinkers halved.** Turns over 512 tokens fell from 7.1% to 3.7% (Table 2).
3. **The median fell too.** 97 to 85 tokens, though most turns were already within budget (§3.3).
4. **Per call: 17% less.** 4,090 to 3,379 tokens, with about 4% more turns per call (Table 2).
5. **No run without the cost.** The paper did not ablate it, so cause is unproven (§3.3).

<p class="rd-cap">All numbers are real (Table 2), from the training environment's held-out calls, one run each.</p>

<p class="rd-take"><b>Thinking got shorter and success rose, but RL itself may have done part of it.</b></p>

</article>

<article class="rd-page" id="r-s2s" data-part="Does it work?" data-draw="rs2s" data-fast markdown>

<p class="rd-crumb"><b>Result 2</b> The whole agent of page 4, tested live by Artificial Analysis.</p>

## How does it rank against big labs' voice agents?

1. **Index 84.9, third of seven here.** Behind Gemini 4 Live (High) at 86.6 and Grok Voice 3.0 at 85.5 (Table 3).
2. **Best on spoken reasoning.** Big Bench Audio: 99.7 (Table 3).
3. **Best on tool-using calls.** τ-Voice 2.0: 80.7; telecom alone 95.3 (Table 3).
4. **Worst on live task success.** 82.6, below every system shown (Table 3). Use the toggle.
5. **Slow to first audio.** 1.448 s, 29th of 41 systems (§4.1).

<p class="rd-cap">Scores are real (Table 3, §4.1), from Artificial Analysis's board of December 11, 2026.</p>

<p class="rd-take"><b>Strong reasoning and scripted calls; weaker at finishing open-ended live tasks.</b> The paper names this as its main weakness (§5).</p>

</article>

<article class="rd-page" id="r-audio" data-part="Does it work?" data-draw="raudio" markdown>

<p class="rd-crumb"><b>Result 3</b> The Thinker alone, offline, text out.</p>

## Does it understand audio as well as bigger models?

1. **MMSU: best among peers.** 84.3, against 75.9 for Step-Audio-R1 (Table 4).
2. **MMAR: also ahead.** 72.0, against 66.4 (Table 4).
3. **MMAU: on par.** 76.9, close to 77.5 and 77.7 (Table 4).
4. **Bigger models still lead.** Qwen3.5-Omni-Plus scores 82.2 on MMAU and 80.0 on MMAR (Table 4).
5. **Multi-turn dialogue: 63.6%.** Self-evaluated with a different judge than the board's (§4.2). Toggle to compare.

<p class="rd-cap">Scores are real (Tables 4, 5). Other models' numbers come from their own reports or boards, as the paper notes.</p>

<p class="rd-take"><b>Among open models of its size it leads two of three audio benchmarks.</b> Larger models remain ahead.</p>

</article>

<article class="rd-page" id="code" data-part="Your move" data-draw="code" markdown>

<p class="rd-crumb"><b>Your move 1</b> 💻 We read fish-realtime at commit 502ff2d.</p>

## What can you actually run from the release?

1. **💻 Weights: yes.** Thinker, encoder and turn detector are on Hugging Face, under the Fish Audio Community License.
2. **💻 A duplex server: yes.** `realtime/` wires turn detector, Thinker and S2-Pro TTS behind the OpenAI Realtime protocol.
3. **💻 Evals: yes.** `evals/` holds τ-Voice and audio-understanding harnesses.
4. **💻 Training code: no.** Nothing for alignment, SFT or the three RL stages.
5. **We did not run it.** 35B parameters need about 70 GB in BF16; this lesson's workspace has no GPU.

<p class="rd-cap">Repository contents as read by us. The memory figure is our arithmetic: 2 bytes per parameter, before caches.</p>

<p class="rd-take"><b>You can serve and evaluate it, not retrain it.</b> The recipe lives only in the paper.</p>

</article>

<article class="rd-page" id="review" data-part="Your move" data-draw="review" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our questions, each tied to the paper.</p>

## What would a careful reviewer question?

1. **🧠 Does the thinking cost work?** No run without it (§3.3).
2. **🧠 Is dropping KL safe?** No ablation, and RL step counts are missing (Table 7).
3. **🧠 Whose judge?** Switching judges moves the dialogue score by 4.2 points (App. C.1).
4. **🧠 Same-environment test.** Table 2 uses held-out calls of the training simulator, not new domains.
5. **🧠 Steelman.** Big Bench Audio and τ-Voice 2.0 were run by a third party (§4.1).

<p class="rd-cap">Each concern cites what the paper reports; the judgement is ours.</p>

<p class="rd-take"><b>Strong external results; the post-training choices themselves are unablated.</b></p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> Your goal: post-train your own speech-in LLM, say for spoken emotion labels.</p>

## Should you copy this RL recipe for your own audio task?

1. **Labels are a ready reward.** RL stage 1 used audio plus reference answers, checked by rules (§3.3).
2. **Freeze the encoder first.** Fish trained only the Thinker in that stage (Table 7).
3. **Watch for dead groups.** With 0/1 rewards, groups of 8 that agree give zero signal (page 2).
4. **Fix the format before RL.** SFT 1 repaired unclosed thinking first (§3.2).
5. **🧠 Verdict: copy stage 1, pilot the rest.** Its pieces are simple and standard. The no-KL and thinking-cost choices are unablated.

<p class="rd-cap">Recipe numbers are real (§3.2, §3.3, Table 7). The emotion task is our example; the verdict is ours.</p>

<p class="rd-take"><b>Frozen ears, a format repair, then GRPO with 8 samples on a checkable answer.</b> Start there before adding judges or penalties.</p>

</article>

<article class="rd-page" id="try" data-part="Your move" data-draw="try" markdown>

<p class="rd-crumb"><b>Your move 4</b> 🧠 Weekend-sized experiments.</p>

## What could you try next?

1. **🧠 Ablate the thinking cost.** On a small audio LLM, run GRPO with and without it. The paper left this open.
2. **🧠 KL on versus off.** Track your benchmark across steps both ways.
3. **🧠 Std on versus off.** Count how often 7-of-8 groups dominate updates.
4. **🧠 Cascade versus end-to-end.** Same reward, one with an ASR transcript in between.

<p class="rd-cap">Placement on the map is our guess.</p>

<p class="rd-take"><b>Each idea tests one choice the paper made without an ablation.</b></p>

</article>

<article class="rd-page" id="check-margin" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From page 11.</p>

## Why does a successful call with sloppy style still beat every failed call?

- [ ] Style penalties apply only to failed calls
- [x] The style share is weighted 0.3, which is less than the 1 for success
- [ ] Advantages are divided by the group's std

<p class="rd-take"><b>R = s − 0.3m with m ≤ 1, so any success scores at least 0.7.</b> Every failure scores at most 0 (Eq. 1, §3.3).</p>

</article>

<article class="rd-page" id="check-frozen" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From pages 8 and 13.</p>

## What did agentic RL update?

- [ ] The encoder, projector and Thinker together
- [x] Only the Thinker
- [ ] Only the projector, to adapt to phone noise

<p class="rd-take"><b>Only the Thinker.</b> The encoder froze after alignment and the projector froze in agentic RL; the reward trains how the Thinker uses audio (§3.3, Table 7).</p>

</article>

<article class="rd-page" id="check-std" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From page 2.</p>

## In a group where 7 of 8 calls succeed, what would dividing by the std do?

- [ ] Nothing, since the mean is already subtracted
- [ ] Set every advantage to zero
- [x] Multiply every advantage by about 3

<p class="rd-take"><b>The std is 0.33 here, so advantages triple.</b> An evenly split group (std 0.5) would only double. Fish keeps the plain difference (§3.3).</p>

</article>

<article class="rd-page" id="check-cause" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From page 14.</p>

## What can Table 2 not tell you?

- [ ] Whether thinking got shorter on held-out calls
- [x] Whether the thinking cost caused the shorter thinking
- [ ] Whether long-thinking turns became rarer

<p class="rd-take"><b>There is no run without the cost.</b> The median fell too, so RL itself may explain part of it (§3.3).</p>

</article>
