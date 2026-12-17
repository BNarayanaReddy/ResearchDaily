---
title: "Hojo-ASR"
paper_title: "HOJO-ASR Technical Report"
authors: ["HojoAI Team"]
year: 2026
venue: "arXiv preprint (technical report)"
arxiv_id: "2612.19049"
arxiv_version: v1
code: {url: "https://github.com/HojoAI/Hojo-ASR", license: "Apache-2.0", note: "inference code only (now for V1.5), read at commit 6807182; no training, RL, MOO, streaming, language-ID or punctuation code"}
model: {url: "https://huggingface.co/HojoAI/Hojo-ASR-V1", license: "Apache-2.0", note: "card and config read; not run here (12 GB bf16 weights, needs a CUDA GPU and FlashAttention). Multilingual sibling: HojoAI/Hojo-ASR-Multi-V1"}
paper_type: training-recipe
hook: "Bolt a speech encoder onto a 4B chat LLM, train one piece at a time, then let it grade its own transcripts. That recipe took second place on the Open ASR English leaderboard."
big_idea: "Connect Qwen3-Omni's audio encoder to Qwen3-4B through a small Conformer adapter, train the three parts in six freeze-and-unfreeze stages, then polish with GRPO (reward = 1 − WER, on clips of the right difficulty) and, for many languages, with per-language gradients merged by CAGrad."
goal: "Build an LLM-based ASR for a lower-resource language such as Telugu, with English code-switching."
difficulty: 2
difficulty_note: "Home turf: ASR, encoders, WER, Whisper features. New: GRPO with a WER reward (light, refreshed here) and gradient-conflict methods for multilingual training (CAGrad, PCGrad), built from scratch with 2-D vectors."
date_added: 2026-12-17
tags: [Speech, ASR, Multimodal, Reinforcement learning, Multilingual, Fine-tuning]
description: "Bolt a speech encoder onto a 4B chat LLM, train one piece at a time, then let it grade its own transcripts. That recipe took second place on the Open ASR English leaderboard."
---

<article class="rd-page" id="llm-asr" data-part="Toolbox" data-draw="llm-asr" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. Nothing earlier is needed.</p>

## How does a chat LLM learn to hear?

1. **CTC and attention decoders.** Classic ASR maps sound to text bottom-up. The paper says these struggle with noise, names and code-switching (§1).
2. **Borrow an LLM instead.** A **speech LLM** feeds audio features into a pretrained text LLM. The LLM then writes the transcript token by token (§1).
3. **Three parts.** A **speech encoder** turns sound into vectors. An **adapter** reshapes them into "fake word embeddings". The LLM reads them like a prompt (§2.1).
4. **What the LLM adds.** Grammar, world knowledge and context fix acoustically ambiguous words. "Lunch" or "launch"? The sentence decides.
5. **Same idea as Qwen-Audio and SALMONN.** Hojo-ASR follows this design and focuses on how to train it (§1).

<p class="rd-cap">The three-part design is real (§2.1, Fig. 1). The lunch/launch example is ours.</p>

<p class="rd-take"><b>A speech LLM is an encoder plus a translator into the LLM's embedding space.</b> The rest of this lesson is about training that combination well.</p>

</article>

<article class="rd-page" id="grpo-wer" data-part="Toolbox" data-draw="grpo-wer" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 2</b> A refresher on GRPO. The Unified Training lesson builds RL from scratch.</p>

## How can a WER score train a model?

1. **Transcribe one clip four times.** Sampling gives four different hypotheses for the same audio (§3.2).
2. **Reward = 1 − WER.** A perfect hypothesis scores 1. One wrong word in six scores 0.83 (§3.2).
3. **Compare within the group.** Advantage = (reward − group mean) ÷ group std. Above average gets pushed up; below average gets pushed down (§3.2).
4. **Switch to an easy clip.** All four hypotheses are perfect, so every advantage is 0. The model learns nothing from it.
5. **No reward model needed.** WER is computed against the reference transcript. That makes ASR a natural fit for GRPO. [[1 − WER | the whole reward (§3.2)]]

<p class="rd-cap">The reward and advantage formulas are real (§3.2). The four hypotheses are made up; advantages are computed live.</p>

<p class="rd-take"><b>GRPO learns only when hypotheses for the same clip differ.</b> That fact decides which clips Hojo-ASR uses for RL (page 9).</p>

</article>

<article class="rd-page" id="conflict" data-part="Toolbox" data-draw="conflict" markdown>

<p class="rd-crumb"><b>Toolbox 3</b> Nothing earlier is needed. Pages 11 and 12 build on this.</p>

## What happens when two languages pull opposite ways?

1. **One gradient per language.** German data says "move the weights this way". French data says "that way". Each arrow is a direction (§3.3).
2. **Training usually averages them.** One step follows the dashed average. That is what plain data-parallel training does.
3. **Turn the slider past 90°.** The arrows now **conflict**: their dot product is negative (§3.3).
4. **The small language loses.** French's arrow is shorter here. The average can point away from French, so French's loss goes up.
5. **No single right answer.** A **Pareto-optimal** model can't improve one language without hurting another (§3.3).

<p class="rd-cap">The definitions are real (§3.3). The two arrows are illustrative 2-D stand-ins for billion-dimensional gradients.</p>

<p class="rd-take"><b>Averaging conflicting gradients quietly sacrifices the weaker language.</b> Page 12 shows how Hojo-ASR picks a fairer direction.</p>

</article>

<article class="rd-page" id="whole" data-part="The recipe" data-draw="whole" data-fast markdown>

<p class="rd-crumb"><b>Recipe 1</b> Uses the three parts from page 1. From here, follow one 6-second meeting clip.</p>

## What is the whole machine?

1. **Our clip.** Six seconds from a noisy meeting: "let's push the launch to Friday".
2. **Encoder: about 0.6B.** The AuT audio encoder from Qwen3-Omni (§2.1). 💻 Its config has 32 layers, 1,280 wide.
3. **Adapter: about 46M.** A small Conformer: convolution for local detail, attention for context (§2.1). 💻 The config uses 2 blocks.
4. **LLM: Qwen3-4B.** It writes the transcript (§2.1). 💻 36 layers, 2,560 wide.
5. **Under 1% of the weights bridge the gap.** The adapter is tiny, yet everything depends on it. [[≈4.6B | parameters in total (§2.1)]]

<p class="rd-cap">Parameter counts are real (§2.1); layer counts are from the released config files. Boxes are scaled to parameters, with a minimum width so the adapter stays visible.</p>

<p class="rd-take"><b>A big encoder, a big LLM, and a tiny Conformer between them.</b> Next: what our clip looks like as numbers.</p>

</article>

<article class="rd-page" id="shapes" data-part="The recipe" data-draw="shapes" markdown>

<p class="rd-crumb"><b>Recipe 2</b> Follows the 6-second clip from page 4. 💻 All shapes from the released code.</p>

## What does our clip become inside the model?

1. **128 mel bands every 10 ms.** Six seconds give 600 frames, as in Whisper-large-v3 features. Move the slider to change the clip length.
2. **Encoder shrinks time by 8.** Three stride-2 convolutions leave 12.5 vectors per second. Each vector covers 80 ms.
3. **Adapter widens each vector.** From 2,048 numbers to 2,560, the width of Qwen3-4B's word embeddings.
4. **The whole prompt.** A start token, the speech vectors, then a `<BOT>` marker. 💻 The released code adds no text instruction.
5. **Then the LLM writes.** Beam search with 4 beams. Output is capped at twice the speech length plus 10, at most 200 tokens.

<p class="rd-cap">Shapes, rates and decoding settings are from the released code and config (commit 6807182). The paper's Fig. 1 also shows a text prompt; the code has none.</p>

<p class="rd-take"><b>Six seconds of speech become 75 fake word embeddings.</b> To the LLM, our clip is a 77-token prompt.</p>

</article>

<article class="rd-page" id="data" data-part="The recipe" data-draw="data" markdown>

<p class="rd-crumb"><b>Recipe 3</b> Where clips like ours come from.</p>

## What gets thrown out of the training data?

1. **Mostly Chinese and English.** Plus dialects, accented Mandarin, nine foreign languages and some TTS speech. Clips are at most 30 s (§2.2).
2. **Drop bad audio.** Low SNR, heavy interference, corruption or too much silence goes first (§2.2).
3. **Let several ASR models vote.** Each clip is transcribed by multiple models. A clip survives only if its sentence WER is under 25% (§2.2).
4. **Rule checks.** Language consistency, text normalization, and a text-to-audio duration rule (§2.2).
5. **Add the hard cases on purpose.** Erhua sounds, polyphonic characters, code-switching and long speech are mined and topped up with TTS (§2.2).
6. **How many hours?** Not reported. Neither is the size of any filter's cut.

<p class="rd-cap">Filters and the 25% threshold are real (§2.2, the paper's Fig. 2). Bar widths are illustrative because no counts are reported.</p>

<p class="rd-take"><b>Several models must agree before a clip counts as clean.</b> The data scale itself stays secret.</p>

</article>

<article class="rd-page" id="stages" data-part="The recipe" data-draw="stages" data-fast markdown>

<p class="rd-crumb"><b>Recipe 4</b> Uses the three parts from page 4.</p>

## Why train one piece at a time?

1. **Stage 1: adapter only.** Encoder and LLM are frozen. The adapter learns to map sound into the LLM's space. Chinese:English is 1:1 (§3.1).
2. **Stage 2: encoder only.** The LLM stays stable while the encoder sharpens accents, prosody and noise handling (§3.1).
3. **Stage 3: LLM only.** It learns speech-style text: fillers, code-switching, sentence breaks (§3.1).
4. **Stage 4: add dialects.** Repeat stages 2 and 3 with Chinese:English:dialect at 1:1:1 (§3.1).
5. **Stage 5: add nine foreign languages.** Encoder, then LLM, trained in turn (§3.1).
6. **Why bother?** Training everything at once gave unstable optimization and poor coupling, the authors say (§1). No stage ablation is shown.

<p class="rd-cap">Which part trains in which stage is real (§3.1). Stage 6, data fixing, is on the next page.</p>

<p class="rd-take"><b>Align first, then sharpen the ears, then teach the writer.</b> Each stage changes one thing while the others hold still.</p>

</article>

<article class="rd-page" id="stage6" data-part="The recipe" data-draw="stage6" markdown>

<p class="rd-crumb"><b>Recipe 5</b> Stage 6, after the five stages of page 7.</p>

## How does stage 6 find what to fix?

1. **Build a test set by topic.** Real recordings for many predefined domains and scenarios (§3.1).
2. **Find why it fails.** Error analysis names the causes: accent confusion, low-resource languages, interference, short utterances (§3.1).
3. **Synthesize the weak spots.** A multilingual TTS model generates the error-prone topics, sentence patterns and channels (§3.1).
4. **Add long-tail real speech.** Messy spoken Chinese, English and dialect clips of varied lengths (§3.1).
5. **Fine-tune and loop.** Several rounds of training and model selection (§3.1). The size of each round's gain is not reported.

<p class="rd-cap">The loop's steps are real (§3.1). Which modules train in stage 6 is not stated.</p>

<p class="rd-take"><b>Stage 6 is a data loop, not a new loss.</b> Measure, diagnose, synthesize, retrain.</p>

</article>

<article class="rd-page" id="rl-data" data-part="The recipe" data-draw="rl-data" data-fast markdown>

<p class="rd-crumb"><b>Recipe 6</b> Uses GRPO's "no variance, no signal" from page 2.</p>

## Which clips are worth reinforcement learning?

1. **Score every clip with the SFT model.** Its WER sorts clips into four bins (§3.2). Drag the slider to place our clip.
2. **5–25%: the main course.** Hypotheses differ in quality, so rewards vary within each group (§3.2).
3. **0%: a pinch.** A small share keeps existing skill intact and prevents repeated or garbled output (§3.2).
4. **25–50%: carefully.** These teach new cases, but too many let bad hypotheses dominate the gradient (§3.2).
5. **Over 50%: thrown out.** These usually mean misaligned audio, hallucination or a wrong label. Their rewards can't be trusted (§3.2).

<p class="rd-cap">Bin edges and reasons are real (§3.2). Mixing proportions are not reported.</p>

<p class="rd-take"><b>RL data is chosen by how unsure the model is, not by how hard the audio sounds.</b> Next: how the update itself stays safe.</p>

</article>

<article class="rd-page" id="leash" data-part="The recipe" data-draw="leash" markdown>

<p class="rd-crumb"><b>Recipe 7</b> The update step from page 2, with its safety leash.</p>

## Why keep the RL model on a leash?

1. **The reference stays frozen.** A copy of the SFT model holds its original token probabilities (§3.2).
2. **RL moves the policy.** Drag the slider: the RL model shifts probability toward "launch".
3. **KL measures the drift.** It is zero when both models agree and grows as they part (§3.2).
4. **Loss = policy loss + λ·KL.** Here λ = 0.002 (§3.2). PPO-clip also limits each step's size.
5. **What it prevents.** Repetitions, garbled tokens, broken word order: shortcuts that game WER (§3.2). 💻 Decoding also sets a repetition penalty of 2.0.

<p class="rd-cap">λ = 0.002 is real (§3.2); the repetition penalty is from the released config. The four-word distributions are made up; KL is computed live.</p>

<p class="rd-take"><b>RL fixes errors; the KL term keeps it from forgetting how to write.</b></p>

</article>

<article class="rd-page" id="moo" data-part="The recipe" data-draw="moo" data-fast markdown>

<p class="rd-crumb"><b>Recipe 8</b> Uses gradient conflict from page 3. Multilingual model only.</p>

## How do many languages train without fighting?

1. **One objective per language.** Each language and dialect gets its own loss, not one blended average (§3.3).
2. **One GPU, one language.** Each GPU sees only its language's data. Its gradient is purely German, purely French, and so on (§3.3).
3. **Switch off the usual all-reduce.** Data-parallel training normally averages gradients across GPUs. Here that averaging is disabled (§3.3).
4. **Merge on purpose.** A conflict-resolution rule combines the per-language gradients. CAGrad is the default (§3.3).
5. **Done in buckets.** Conflicts are resolved per parameter bucket, following Bucket-Level MOO (§3.3). The bucket size is not reported.

<p class="rd-cap">The setup is real (§3.3). Five GPUs are drawn for the five evaluated languages; the real GPU count is not reported.</p>

<p class="rd-take"><b>Hojo-ASR replaces "average the GPUs" with "negotiate between languages".</b> Next: the negotiation rule.</p>

</article>

<article class="rd-page" id="cagrad" data-part="The recipe" data-draw="cagrad" markdown>

<p class="rd-crumb"><b>Recipe 9</b> Same two arrows as page 3.</p>

## How does CAGrad pick a fair direction?

1. **Start from the average.** It favours German, and French's progress is negative (§3.3).
2. **PCGrad: cut the conflict.** Remove from each arrow its part that points against the other, then add (§3.3).
3. **CAGrad: search near the average.** Stay inside a circle around it. Pick the direction where the worst language gains most (§3.3).
4. **Read the numbers.** Both languages now make progress. German gives up some: +0.57 with the average, +0.34 here.
5. **MGDA: the third option.** It finds the best common descent direction over mixtures of the gradients (§3.3).

<p class="rd-cap">The rules are as the paper describes (§3.3). Arrows are illustrative. The circle radius c = 0.5 is our choice; the paper does not report it.</p>

<p class="rd-take"><b>CAGrad slows the strong language so that no language goes backwards.</b></p>

</article>

<article class="rd-page" id="stream" data-part="The recipe" data-draw="stream" markdown>

<p class="rd-crumb"><b>Recipe 10</b> An extension. Uses the 80 ms vectors from page 5.</p>

## How does it transcribe while you are still talking?

1. **Cut audio into 320 ms chunks.** That is four 80 ms speech vectors per chunk, by our arithmetic (§5.1).
2. **Speech, then text, then speech.** After each chunk, the LLM writes that chunk's words. The next chunk is appended after them (§5.1).
3. **The prompt keeps growing.** Earlier speech and earlier text both stay in context. Move the slider to add chunks.
4. **Labels from CTC alignment.** Forced alignment decides which words belong to which chunk in the training data (§5.1).
5. **Starts from the full model.** The streaming model is initialized from it, with a left context of 5 chunks (§5.1). Not released yet.

<p class="rd-cap">Chunk size, left context and the interleaving are real (§5.1). Four vectors per chunk is our arithmetic from the code's 12.5 Hz rate. No streaming accuracy is reported.</p>

<p class="rd-take"><b>Streaming is just interleaving speech and text chunks in one growing prompt.</b></p>

</article>

<article class="rd-page" id="lid" data-part="The recipe" data-draw="lid" markdown>

<p class="rd-crumb"><b>Recipe 11</b> An extension. Uses the encoder from page 4.</p>

## How fast can it tell which language you speak?

1. **A head on the encoder.** Average the encoder's layer-25 features over time, then classify. Layer 25 worked best (§5.2).
2. **After 1 second.** Chinese is right 98.5% of the time. English only 89.2% (Table 5).
3. **After 2 seconds.** Most languages pass 98%. Japanese is stuck near 94% (Table 5).
4. **Japanese plateaus.** 93.8% at both 1.5 s and 2.0 s, and 94.3% at 2.5 s (Table 5). The paper doesn't explain why.

<p class="rd-cap">Accuracies are real (Table 5). The test sets and class count behind them are not reported.</p>

<p class="rd-take"><b>About two seconds of speech is enough to pick the language.</b> Japanese is the exception.</p>

</article>

<article class="rd-page" id="punct" data-part="The recipe" data-draw="punct" markdown>

<p class="rd-crumb"><b>Recipe 12</b> An extension. Uses the LLM from page 4 and our clip.</p>

## How does it add punctuation without retraining ASR?

1. **Keep ASR frozen.** Punctuated multilingual ASR data is scarce, and joint training hurts ASR (§5.3).
2. **A small head on the last LLM layer.** It labels every output token with a punctuation mark (§5.3).
3. **Each label goes left of its token.** Most tokens get `<blank>`. The end token carries the sentence's final mark (§5.3).
4. **Toggle to a question.** "Should we push the launch to Friday" ends in "?". The head infers it from meaning, not just pauses (§5.3).

<p class="rd-cap">The labelling scheme is real (§5.3; the paper's example is "You good" → "!"). Our sentences are illustrative; tokens are shown as words.</p>

<p class="rd-take"><b>Punctuation becomes a cheap tagging task on top of the frozen recognizer.</b></p>

</article>

<article class="rd-page" id="english" data-part="Does it work?" data-draw="english" markdown>

<p class="rd-crumb"><b>Result 1</b> The English model, Hojo-ASR-V1.</p>

## Where does it rank on English?

1. **Seven test sets, one average.** The Open ASR Leaderboard averages WER over meetings, earnings calls, podcasts, audiobooks and parliament speech (§4).
2. **Second on the average.** 4.46%, just behind modulate's 4.43% (Table 1).
3. **Best on GigaSpeech.** 6.14%, the lowest of the six shown (Table 1).
4. **Worst on LibriSpeech.** Clean 1.30% and Other 3.24%: last among the six (Table 1).
5. **Bigger than its open rival.** Qwen3-ASR-1.7B averages 5.02% with under half the parameters (Table 1). [[4.46% | average WER (Table 1)]]

<p class="rd-cap">All WERs are real (Table 1, a partial leaderboard chosen by the authors).</p>

<p class="rd-take"><b>Strong on messy real speech, weaker on clean read audiobooks.</b> Next: how much of that came from RL.</p>

</article>

<article class="rd-page" id="rl-gain" data-part="Does it work?" data-draw="rl-gain" data-fast markdown>

<p class="rd-crumb"><b>Result 2</b> Tests the RL recipe of pages 9 and 10.</p>

## What did reinforcement learning buy?

1. **RL improved all seven sets.** Average WER fell from 4.89% to 4.46% (Table 3).
2. **Meetings: −0.98 points.** AMI dropped from 8.51% to 7.53%, the biggest absolute gain (Table 3).
3. **Look at relative gains.** Toggle to %: LibriSpeech-Clean improved most, 22.6%, by our arithmetic.
4. **So "noisy gains most" is half true.** The paper says gains are larger on hard sets (§4.3). In relative terms, clean audiobooks gained most.
5. **One run, no error bars.** No seeds or confidence intervals are reported. [[−8.8% | relative average WER (our arithmetic, Table 3)]]

<p class="rd-cap">SFT and RL WERs are real (Table 3). Relative changes are our arithmetic.</p>

<p class="rd-take"><b>GRPO on a WER reward cut errors by about 9% with no new data labels.</b></p>

</article>

<article class="rd-page" id="multi" data-part="Does it work?" data-draw="multi" markdown>

<p class="rd-crumb"><b>Result 3</b> Tests the MOO recipe of pages 11 and 12.</p>

## Did multi-objective training help every language?

1. **Five languages, small gains.** The average falls from 3.66% to 3.57% (Table 4).
2. **French improved too.** 3.65% to 3.60% in Table 4. Yet the text says French dropped slightly (§4.4). Table and text disagree.
3. **Switch to the leaderboard.** Hojo-ASR-Multi-V1 averages 3.56% (Table 2).
4. **Beats the open baseline.** Qwen3-ASR-1.7B averages 5.04% (Table 2).
5. **Behind the commercial APIs.** Azure averages 2.61% and ElevenLabs 2.65% (Table 2).

<p class="rd-cap">All WERs are real (Tables 2 and 4). Table 2's 3.56 and Table 4's 3.57 differ slightly; the paper doesn't say why.</p>

<p class="rd-take"><b>MOO bought about 0.1 points of WER.</b> Useful, but much smaller than RL's gain.</p>

</article>

<article class="rd-page" id="code" data-part="Your move" data-draw="code" markdown>

<p class="rd-crumb"><b>Your move 1</b> 💻 Read at commit 6807182 of HojoAI/Hojo-ASR (Apache-2.0).</p>

## Where is each part in the code?

1. 💻 **Encoder.** `qwen3_omni_audioencoder.py`. Attention windows are widened to the full 30 s.
2. 💻 **Adapter.** WeNet's `ConformerEncoder`, called `bottleneck` in `hojo_asr_model.py`, then a LayerNorm.
3. 💻 **Prompt and decoding.** `HOJO_ASR.infer`: start token, speech, `<BOT>`, then beam search.
4. 💻 **Fast batching.** `continuous_batching/` runs many utterances through shared beams. The leaderboard lists RTFx 78.8.
5. 💻 **Not released.** Training, RL, MOO, streaming, language ID and punctuation code.

<p class="rd-cap">File names are real at that commit. RTFx 78.77 is from the model card's leaderboard file. The repo's README now describes V1.5.</p>

<p class="rd-take"><b>You can run the model, but not reproduce the recipe.</b></p>

</article>

<article class="rd-page" id="reviewer" data-part="Your move" data-draw="reviewer" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our review.</p>

## What would a careful reviewer question?

1. **How much data?** Hours per language and the size of each filter's cut are not reported (§2.2).
2. **Do the stages matter?** No ablation compares six stages with joint training (§3.1).
3. **Are the gains real?** One run each, no seeds. MOO's 0.09 points could be noise (Table 4).
4. **Does the text match the tables?** French "drops" in §4.4 but improves in Table 4. Table 2 says 3.56, Table 4 says 3.57.
5. 🧠 **Steelman.** Weights are open, the leaderboard scores are independent, and RL helps on every English set.

<p class="rd-cap">Each point cites the paper section or table it rests on. The verdicts are ours.</p>

<p class="rd-take"><b>A credible engineering report with thin ablations.</b> Trust the leaderboard numbers more than the recipe's attributions.</p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> Reader goal: an LLM-based ASR for Telugu with English code-switching. 🧠 Our verdict.</p>

## Should you build your Telugu ASR this way?

1. **Copy the three-part design.** The encoder and Qwen3-4B are open. Only the 46M adapter starts from scratch (§2.1).
2. **Copy the staged training.** Adapter-only first is cheap and safe. It's the step most likely to fail if skipped.
3. **Copy the RL bins.** RL cut English WER by 8.8% relative (Table 3). It needs only your existing transcripts.
4. **MOO can wait.** It bought 0.09 points across five languages (Table 4). With Telugu plus English, start with plain averaging.
5. **Budget the size.** About 4.6B parameters and 12 GB of weights. Telugu data needs are unknown: the paper reports no hours.

<p class="rd-cap">Numbers are real (§2.1, Tables 3 and 4; weight size from the model files). Telugu is not covered by the paper; the advice is ours.</p>

<p class="rd-take"><b>Yes: take the staging and the WER-bin GRPO first.</b> They are the cheapest and best-evidenced parts.</p>

</article>

<article class="rd-page" id="try" data-part="Your move" data-draw="try" markdown>

<p class="rd-crumb"><b>Your move 4</b> 🧠 Weekend-sized experiments. Placement is our guess.</p>

## What could you try next?

1. 🧠 **WER-bin GRPO on your model.** Score your training set, keep 5–25% clips, run GRPO with KL. Compare against one more SFT epoch.
2. 🧠 **Adapter-only warm-up.** Freeze your encoder and LLM, train just a small Conformer adapter. Then measure how fast full fine-tuning converges.
3. 🧠 **Stage-6 loop with your TTS.** Find your worst topics and synthesize them with your own TTS. Retrain and measure real-speech WER.
4. 🧠 **PCGrad for Telugu vs English.** One GPU per language, project conflicting gradients. Track how often the two conflict.

<p class="rd-cap">Ideas and their placement are our suggestions, not the paper's.</p>

<p class="rd-take"><b>Start with the RL bins: one script, measurable in a weekend.</b></p>

</article>

<article class="rd-page" id="check-rl" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From pages 2 and 9.</p>

## Why are 5–25% WER clips the best RL data?

- [ ] They have the highest average reward
- [x] Their hypotheses differ, so rewards vary within each group
- [ ] Clips above 25% always have wrong labels
- [ ] The KL term only works on clean audio

<p class="rd-take"><b>GRPO needs spread within a group.</b> Identical rewards give zero advantage. Clips above 50% are dropped for unreliable labels, but 25–50% clips are still used (§3.2).</p>

</article>

<article class="rd-page" id="check-stage" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From page 7.</p>

## What trains in stage 1?

- [ ] The encoder and adapter together
- [ ] The LLM, with LoRA
- [x] Only the adapter
- [ ] Everything, at a low learning rate

<p class="rd-take"><b>Only the adapter.</b> Encoder and LLM are frozen while it learns to map sound into the LLM's space (§3.1).</p>

</article>

<article class="rd-page" id="check-french" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From page 18. Spot the flaw.</p>

## The text says MOO hurt French. What does Table 4 show?

- [ ] French got worse, 3.60% to 3.65%
- [x] French improved, 3.65% to 3.60%
- [ ] French was not evaluated
- [ ] Only the overall average is given

<p class="rd-take"><b>French improved in the table.</b> §4.4 says it dropped. Always check the text against the numbers.</p>

</article>
