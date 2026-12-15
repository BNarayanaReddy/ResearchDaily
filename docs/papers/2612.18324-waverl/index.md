---
title: "WaveRL"
paper_title: "WaveRL: Reinforcement Learning for Expressive Speech Distillation in Large Audio Language Models"
authors: ["Tianle Liang", "Chong Deng", "Yifu Chen", "Shengpeng Ji", "Yijun Chen", "Jingyu Lu", "Qian Chen", "Xiangang Li", "Xiaoda Yang", "Changhao Pan", "Yangzhuo Li", "Fan Zhuo", "Zhou Zhao"]
year: 2026
venue: "arXiv preprint"
arxiv_id: "2612.18324"
arxiv_version: v1
code: {url: "https://github.com/MM-Speech/WaveRL", license: "Apache-2.0", note: "training and inference code for both students, read at commit 547b157; checkpoints not released yet"}
paper_type: method
hook: "A voice assistant and a TTS model speak in different token languages, so the TTS can't teach it directly. Play the assistant's answer out loud, let the TTS listen, and use how likely it finds the sound as an RL reward."
big_idea: "Decode the student's speech tokens to a waveform, re-encode it with a frozen TTS teacher's own tokenizer, and use the teacher's silence-masked mean log-probability of that speech (given the reply text and a style instruction) as a GRPO reward, alongside a text judge and quality penalties."
goal: "Choose a reward for post-training your own speech-generating model (a voice agent or an LLM-based TTS) to sound more expressive."
difficulty: 3
difficulty_note: "Home turf: TTS, codecs, teacher forcing. New: GRPO and on-policy distillation (refreshed in the toolbox; the full build-up is in the Unified Training and OPD Scaling lessons) and how a likelihood becomes a reward. Light math: one log-softmax and some averages."
date_added: 2026-12-16
tags: [Speech, TTS, Multimodal, Reinforcement learning, Distillation, Fine-tuning]
description: "A voice assistant and a TTS model speak in different token languages, so the TTS can't teach it directly. Play the assistant's answer out loud, let the TTS listen, and use how likely it finds the sound as an RL reward."
---

<article class="rd-page" id="lalm" data-part="Toolbox" data-draw="lalm" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. Nothing earlier is needed.</p>

## How does a voice assistant speak its answer?

1. **Speech in, speech out.** A **large audio language model** (LALM) hears the user and answers aloud. It writes the reply's text and its speech tokens (§3.1).
2. **Fun-Audio-Chat-8B: two heads.** An LLM backbone writes text. A separate **speech token decoder** turns it into speech tokens (§4.1).
3. **StepAudio2-mini: one stream.** A single model writes text and speech tokens interleaved in one sequence (§4.1).
4. **Tokens become sound.** Each student has its own waveform decoder. That decoder is never trained here (App. H.2).
5. **They still sound flat.** LALMs lag behind specialist TTS models in expressiveness (§1). This paper tries to close that gap.

<p class="rd-cap">Module names and sizes are real (§4.1, App. D.3). Box sizes are not to scale.</p>

<p class="rd-take"><b>An LALM speaks through its own speech tokens and its own decoder.</b> Next: why those tokens differ from a TTS model's.</p>

</article>

<article class="rd-page" id="tokens" data-part="Toolbox" data-draw="tokens" markdown>

<p class="rd-crumb"><b>Toolbox 2</b> Uses the speech tokens from page 1.</p>

## Why can't two speech models read each other's tokens?

1. **One second of audio.** Feed the same waveform to two TTS tokenizers. Toggle between them.
2. **CosyVoice3: one row.** One token every 0.04 s, so 25 tokens per second (App. B.2).
3. **Qwen3-TTS: a grid.** One frame every 0.08 s, with 16 codebook tokens per frame (App. A.2). That is 200 tokens per second.
4. **Different vocabularies too.** Token 812 means one sound to one model and something else to the other. Lengths, codebooks and timing all differ (§1).
5. **One lucky match.** Fun-Audio-Chat happens to share CosyVoice3's 6,561 codec tokens (App. D.4). StepAudio2-mini shares nothing with either teacher.

<p class="rd-cap">Rates, codebook count and the 6,561 vocabulary are real (Table 5, App. A.2, App. D.4). Token values are made up.</p>

<p class="rd-take"><b>Two speech models rarely share a token language.</b> That blocks the usual way of distilling one into the other (page 4).</p>

</article>

<article class="rd-page" id="grpo" data-part="Toolbox" data-draw="grpo" markdown>

<p class="rd-crumb"><b>Toolbox 3</b> A refresher. The Unified Training lesson builds RL from scratch.</p>

## How does GRPO learn from four tries?

1. **Answer one prompt four times.** WaveRL samples a group of \(G = 4\) candidates per input (Table 12).
2. **Score each one.** Any number works as a reward. Bigger means better.
3. **Compare within the group.** Advantage = (reward − group mean) ÷ group std (§3.4). Drag the slider: only the gaps matter.
4. **Push every token the same way.** Each token of a candidate gets that candidate's advantage (App. D.2). Above-average candidates become likelier.
5. **Small, leashed steps.** The ratio is clipped at \(\varepsilon = 0.2\). A KL term with \(\beta = 0.01\) pulls back toward the starting model (Table 12).

<p class="rd-cap">G, ε and β are real (Table 12). The four rewards are made up; the advantages are computed live.</p>

<p class="rd-take"><b>GRPO only needs a number per candidate.</b> It never asks where the number came from, which WaveRL exploits.</p>

</article>

<article class="rd-page" id="opd" data-part="Toolbox" data-draw="opd" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 4</b> Uses tokens (page 2). The OPD Scaling lesson goes deeper.</p>

## What does on-policy distillation need that we lack?

1. **The student speaks first.** In **on-policy distillation** (OPD), the student generates. The teacher then grades the student's own output (§1).
2. **Compare whole distributions.** At each position, both models give probabilities over the same tokens. The loss is the KL between them (Eq. 26).
3. **That needs a shared vocabulary.** Position \(j\) must mean the same moment, and token \(v\) the same sound, for both.
4. **Speech breaks this.** Toggle to Qwen3-TTS: 16 codebooks at 0.08 s against one row at 0.04 s. Nothing lines up (§1).
5. **So OPD ran only once.** The paper's OPD baseline pairs Fun-Audio-Chat with CosyVoice3, the one compatible pair (§4.1).

<p class="rd-cap">The rule (Eq. 26) and token rates are real. Bar heights are illustrative.</p>

<p class="rd-take"><b>Token-level distillation needs teacher and student to share a token language.</b> WaveRL keeps the teacher's judgement and drops that need.</p>

</article>

<article class="rd-page" id="forcing" data-part="Toolbox" data-draw="forcing" markdown>

<p class="rd-crumb"><b>Toolbox 5</b> Teacher forcing, as in training any autoregressive TTS.</p>

## How can a TTS model score speech it didn't make?

1. **Feed it the answer.** Give the TTS the text, the style instruction, and the observed speech tokens. This is **teacher forcing** (§3.2).
2. **Read one prediction.** At each position, the TTS predicts the next token from the ones before it (Eq. 2).
3. **Look up the observed token.** Its log-probability is \(\ell = g[z] - \log\sum_v e^{g[v]}\), a log-softmax (Eq. 3).
4. **The instruction moves it.** Toggle "sad" and "cheerful". A gentle token is likelier when the TTS was asked for sadness.
5. **No sampling, one pass.** Scoring a clip costs one forward pass. The teacher never generates audio of its own (App. A.1).

<p class="rd-cap">The formula is Eq. 3. The logits and the two instructions' effect are made up to show the idea.</p>

<p class="rd-take"><b>A TTS can grade speech by how likely it finds each token.</b> High likelihood means "this is how I would have said it".</p>

</article>

<article class="rd-page" id="whole" data-part="The machine" data-draw="whole" data-fast markdown>

<p class="rd-crumb"><b>Machine 1</b> From here on, follow one user who just lost their dog.</p>

## What is WaveRL in one picture?

1. **A sad request.** The user says, sounding upset, "My dog died this morning." An LLM wrote the style: "speak softly, gentle and sad" (App. D.1).
2. **Four candidate replies.** The student answers four times. Each answer has text and speech tokens (§3.1).
3. **Play them out loud.** Each answer is decoded to a waveform, then re-tokenized by a frozen TTS teacher (Eq. 1).
4. **Three scorers.** The teacher scores how it sounds. A text judge scores what it says. Penalties catch broken audio (§3.3).
5. **GRPO updates the student.** The four totals become advantages (page 3). At inference the teacher is gone (§1).

<p class="rd-cap">The pipeline follows §3 and Fig. 1; the drawing is ours. The dog request and style text are our running example.</p>

<p class="rd-take"><b>WaveRL is GRPO with a TTS listening as the reward.</b> The next pages open each box.</p>

</article>

<article class="rd-page" id="bridge" data-part="The machine" data-draw="bridge" markdown>

<p class="rd-crumb"><b>Machine 2</b> Fixes the token mismatch from pages 2 and 4.</p>

## Why go through the waveform?

1. **Student tokens first.** Candidate B is a 3.2 s gentle reply, written in the student's own tokens.
2. **Decode to sound.** The student's decoder makes waveform \(w_i = D_S(u_i)\) (Eq. 1). Every model can hear a waveform.
3. **Re-encode for the teacher.** The teacher's tokenizer gives \(z_i = E_T(w_i)\) (Eq. 1). Move the slider: 3.2 s is 40 frames, 640 tokens.
4. **No alignment needed.** Student token 7 never has to match teacher token 7. The sound is the only interface (§3.2).
5. **Any pair works.** The same bridge serves both students and both teachers (§4.1).

<p class="rd-cap">Frame rates and codebook counts are real (Table 5). The 3.2 s reply is our example; token counts are our arithmetic.</p>

<p class="rd-take"><b>Waveforms are the common language of all speech models.</b> Decoding and re-encoding costs compute but removes the vocabulary problem.</p>

</article>

<article class="rd-page" id="score" data-part="The machine" data-draw="score" data-fast markdown>

<p class="rd-crumb"><b>Machine 3</b> Uses teacher forcing (page 5) on candidate B's 640 tokens.</p>

## How does the teacher turn a clip into one number?

1. **Condition the teacher.** It reads the reply text and the style instruction "speak softly, gentle and sad" (Eq. 2).
2. **Score every token.** Each of the 640 tokens gets its log-probability \(\ell\) (Eq. 3). The grid shows a corner of it.
3. **Average the codebooks.** Qwen3-TTS has 16 tokens per frame. Average them into one score per frame (Eq. 9).
4. **Average the frames.** The mean over frames is the **acoustic reward** \(R^{TTS}\), with weight \(\lambda_T = 1\) (Eq. 4, Table 5).
5. **Higher is better.** Near zero means the teacher would have said it exactly so. Candidate B scores −3.9 in our example.

<p class="rd-cap">The averaging is real (Eq. 4, Eq. 9). All ℓ values are made up to show the arithmetic.</p>

<p class="rd-take"><b>The acoustic reward is the teacher's mean log-probability of the student's speech.</b> But averages can be gamed, as the next page shows.</p>

</article>

<article class="rd-page" id="silence" data-part="The machine" data-draw="silence" markdown>

<p class="rd-crumb"><b>Machine 4</b> A flaw in the average from page 3.</p>

## Why would silence fool the teacher?

1. **Silence is easy to predict.** After one silent frame, another silent frame is very likely. Its tokens score close to zero (§3.2).
2. **Padding raises the mean.** Drag the slider to add silence to candidate C. The raw average climbs.
3. **The paper measured it.** Inserting 0.5–3 s of silence into 500 clips raised both teachers' raw reward steadily (Fig. 2).
4. **Mask the silent frames.** Frames mostly silent are left out of the average. The masked score stays flat (Eq. 4).
5. **Then add a cost.** A separate penalty makes long edge silence lose reward (Fig. 2, page 8).

<p class="rd-cap">The trend is real (Fig. 2, its version is drawn there). The ℓ values for speech and silence are made up.</p>

<p class="rd-take"><b>Without the mask, the cheapest win is to say nothing slowly.</b> Next: how silent frames are found.</p>

</article>

<article class="rd-page" id="quiet" data-part="The machine" data-draw="quiet" markdown>

<p class="rd-crumb"><b>Machine 5</b> The mask from page 4, step by step.</p>

## How does it find the silent frames?

1. **Measure loudness.** Compute RMS energy over 20 ms windows every 10 ms (Eq. 10, Table 6).
2. **Set a relative bar.** Threshold = the 90th percentile of loudness, minus 50 dB (Eq. 11). Quiet voices get a lower bar.
3. **Keep real pauses only.** Runs shorter than 0.12 s are ignored. Edges next to speech shrink by 0.02 s (Table 6).
4. **Map to teacher frames.** A 0.08 s frame is masked if at least 80% of it is silent (Table 6, App. B.2).
5. **Mask after scoring.** Silent tokens stay in the teacher's context. Only the average skips them (App. B.3).

<p class="rd-cap">All thresholds are real (Table 6). The loudness curve of candidate C is made up.</p>

<p class="rd-take"><b>Silence is judged from the sound itself, per candidate.</b> The teacher still hears it; only the score ignores it.</p>

</article>

<article class="rd-page" id="judge" data-part="The machine" data-draw="judge" markdown>

<p class="rd-crumb"><b>Machine 6</b> The second scorer from page 1.</p>

## Why add a text judge?

1. **The teacher trusts the text.** It scores how the reply sounds given its text. A wrong answer said beautifully scores well (§3.3).
2. **A frozen LLM grades content.** Qwen3.8-27B reads the request and the reply, and gives 1 to 5 (App. C.1).
3. **Map to a small range.** \(R^{sem} = 0.5\,(s-3)/2\), so −0.5 to +0.5 (Table 7). Click through the scores.
4. **Failures stay neutral.** If no score can be parsed, it counts as 3 (App. C.1).
5. **Our dog example.** All four candidates say kind, sensible words. Each gets 5, so +0.5 each.

<p class="rd-cap">The judge, mapping and fallback are real (App. C.1, Table 7). The judge's scores for our four candidates are made up.</p>

<p class="rd-take"><b>The text judge keeps the content honest while the teacher tunes the voice.</b> Page 4 of the results shows what happens without it.</p>

</article>

<article class="rd-page" id="penalties" data-part="The machine" data-draw="penalties" markdown>

<p class="rd-crumb"><b>Machine 7</b> The third scorer from page 1.</p>

## What stops it from cheating on quality?

1. **Say the words you wrote.** An ASR model transcribes the audio. WER above 3% costs 2 per unit, capped at 2 (Eq. 14). Try the slider.
2. **Sound clean enough.** DNSMOS below 2.0 costs a little (Eq. 15). It is a floor, not a goal (App. C.2).
3. **Don't pad the edges.** Silence over 0.5 s at either end costs 0.6 per second (Eq. 16).
4. **Stop properly, don't clip.** A missing end token costs 0.5. Clipped samples above 0.1% cost up to 0.5 (Eq. 17, Eq. 19).
5. **Broken audio: −40.** Empty or near-silent output skips all scoring and gets −40 (Eq. 21).

<p class="rd-cap">All weights and thresholds are real (Table 8, App. C.3). The WER slider computes Eq. 14 live.</p>

<p class="rd-take"><b>Penalties are zero for decent speech and grow only when something breaks.</b> They guard the reward; they don't chase higher quality.</p>

</article>

<article class="rd-page" id="total" data-part="The machine" data-draw="total" data-fast markdown>

<p class="rd-crumb"><b>Machine 8</b> All three scorers on our four dog replies.</p>

## How do four candidates become four pushes?

1. **Add the parts.** \(R = R^{TTS} + R^{sem} - P^{quality}\) (Eq. 5). No part is normalized on its own first (App. D.2).
2. **A: cheerful.** Clear and correct, but the teacher was asked for sadness. Its acoustic score is low.
3. **B: gentle.** The style the teacher expects. Best acoustic score, no penalties.
4. **C pads, D mumbles.** C's 2 s tail costs 0.9. D's 33% WER costs 0.6.
5. **Group-normalize.** B gets a large positive advantage; the rest go negative (page 3). Change D's WER and watch.

<p class="rd-cap">The formulas are real (Eq. 5, Eq. 14, Eq. 16, §3.4). Every candidate value is made up; totals and advantages are computed live.</p>

<p class="rd-take"><b>One sum, one normalization, one push per candidate.</b> The gentle reply wins because the teacher heard what was asked for.</p>

</article>

<article class="rd-page" id="trained" data-part="The machine" data-draw="trained" markdown>

<p class="rd-crumb"><b>Machine 9</b> Where the push from page 8 lands.</p>

## Which weights actually change?

1. **Fun-Audio-Chat, full WaveRL.** Backbone, text head and speech token decoder all train: about 8.75B weights (App. D.3).
2. **Without the judge: decoder only.** Only the 559.65M-weight speech decoder trains (App. D.3). The text can't change.
3. **StepAudio2-mini: everything shared.** Its 7.66B shared model trains. The same advantage hits text, speech and control tokens (§4.4).
4. **Ears stay frozen.** Audio encoders and waveform decoders never change (App. D.3, App. H.2).
5. **A leash to the start.** The KL term compares to the original student, in the student's own tokens (App. D.2).

<p class="rd-cap">Trainable ranges and sizes are real (Table 13, App. D.3). Box sizes are not to scale.</p>

<p class="rd-take"><b>What trains depends on how the student is built.</b> That detail decides the semantic-reward ablation later.</p>

</article>

<article class="rd-page" id="data" data-part="The machine" data-draw="data" markdown>

<p class="rd-crumb"><b>Machine 10</b> What the loop from page 8 runs on.</p>

## What does the student practise on?

1. **12,000 spoken requests.** 28.36 hours in total, 8.51 s on average (Table 11).
2. **Two-thirds expressive.** Acoustic instructions and UltraVoice samples make up 65.9% (Table 9).
3. **A little general work.** Conversation, course questions and maths keep content skills in use (§4.1).
4. **All synthetic speech.** IndexTTS-2.5 voiced the expressive requests (App. D.1). 7,907 samples carry a style condition.
5. **96 candidates per update.** 24 questions × 4 candidates (Table 12). 💻 The released config runs 500 steps, one pass over the data.

<p class="rd-cap">Counts are real (Tables 9, 11, 12). The 500 steps come from the released config at commit 547b157; the paper doesn't state it.</p>

<p class="rd-take"><b>A small, mostly expressive dataset, seen about once.</b> RL needs only prompts, not target audio.</p>

</article>

<article class="rd-page" id="emotion" data-part="Can you trust the reward?" data-draw="emotion" markdown>

<p class="rd-crumb"><b>Trust 1</b> Tests the claim from page 5.</p>

## Does the instruction really change the score?

1. **Real acted emotion.** 600 RAVDESS recordings, six emotions, normal and strong intensity (App. G.1).
2. **Swap only the instruction.** Same audio, same text, six instructions like "speak with a clearly sad tone" (App. G.1).
3. **Count the wins.** Does the true emotion's instruction beat each wrong one? Chance would be 50% (Eq. 30).
4. **Usually, yes.** About 83% at normal intensity, 86–87% when acted strongly (Fig. 5). Toggle the teachers.
5. **Some pairs blur.** CosyVoice3 separates sadness from fear only 71% of the time, then 61% when strong (App. G.3).

<p class="rd-cap">Matching rates are real (Fig. 5, App. G.3). The paper calls the 600 clips an exploratory subset.</p>

<p class="rd-take"><b>The teacher's likelihood does listen to the requested emotion.</b> Not perfectly, and not for every pair.</p>

</article>

<article class="rd-page" id="agree" data-part="Can you trust the reward?" data-draw="agree" markdown>

<p class="rd-crumb"><b>Trust 2</b> Checks the mask (page 4) against people.</p>

## Does the teacher prefer what people prefer?

1. **286 pairs.** Two spoken answers to one question; people picked the better one (§4.5).
2. **Raw likelihood: fair.** Qwen3-TTS agrees with people 70.98% of the time; CosyVoice3 76.57% (Table 4).
3. **The mask helps a lot.** Masking silence lifts them to 79.37% and 82.52% (Table 4).
4. **Penalties: mixed.** They lift CosyVoice3 to 83.22% but drop Qwen3-TTS to 77.62% (Table 4).
5. **As good as Gemini.** Gemini-3.1-Pro-Preview also scored 83.22% (Table 4).

<p class="rd-cap">All agreement rates are real (Table 4).</p>

<p class="rd-take"><b>A masked TTS likelihood matches a frontier judge on these pairs.</b> It is also far cheaper than calling one per candidate.</p>

</article>

<article class="rd-page" id="vstyle" data-part="Does it work?" data-draw="vstyle" data-fast markdown>

<p class="rd-crumb"><b>Result 1</b> The full machine (pages 6–13) against the alternatives.</p>

## Did the voices get more expressive?

1. **VStyle, 1 to 5.** 761 English prompts on attribute control, instructions, role play and empathy, judged by Gemini-2.5-Pro (App. E.1).
2. **WaveRL beats Base.** 3.82 → 4.14 on Fun-Audio-Chat (Table 1). The 95% interval is +0.22 to +0.42 (Table 15).
3. **It beats GRPO with a judge model.** Using Qwen3-Omni's 1–5 scores as reward reaches 4.04 (Table 1).
4. **SFT is close.** SFT on stronger LLM text reaches 4.06. The gap's interval touches zero (Table 15).
5. **Toggle StepAudio2-mini.** 3.20 → 3.49, but the cascade with Qwen3-TTS still scores 3.65 (Table 1).

<p class="rd-cap">Scores are real (Table 1); intervals from paired bootstrap (Table 15).</p>

<p class="rd-take"><b>WaveRL is the best trained student on both models.</b> Its edge over good SFT is small; over Base and judge-GRPO it is clear.</p>

</article>

<article class="rd-page" id="vs-opd" data-part="Does it work?" data-draw="vsopd" markdown>

<p class="rd-crumb"><b>Result 2</b> The fair fight page 4 promised.</p>

## Does it beat token-level distillation with the same teacher?

1. **Same teacher, same student.** CosyVoice3 teaches Fun-Audio-Chat. Both train only the speech decoder (Table 13).
2. **VStyle: WaveRL wins.** 3.92 against 3.83 for OPD; Base is 3.82 (Table 3). Toggle the metric.
3. **Emotion: clear gap.** EmoAlign 40.81 against 34.92 (Table 3).
4. **Clearer speech too.** WER 1.89% against 2.33% (Table 3).
5. **It even beats the teacher's cascade.** Base text spoken by CosyVoice3 scores 3.87 (Table 3).

<p class="rd-cap">Numbers are real (Table 3). WaveRL here has no text judge, to match OPD.</p>

<p class="rd-take"><b>Rewarding whole candidates beat copying token distributions.</b> 🧠 Our guess: relative feedback lets the student keep its own voice while improving.</p>

</article>

<article class="rd-page" id="voicebench" data-part="Does it work?" data-draw="voicebench" markdown>

<p class="rd-crumb"><b>Result 3</b> The price check for page 13's training.</p>

## Did it forget how to answer questions?

1. **VoiceBench, nine tasks.** Spoken QA, reasoning, instruction following and safety, averaged to 0–100 (Eq. 28).
2. **SFT pays a price.** Fun-Audio-Chat falls from 82.38 to 78.94 and 77.87 (Table 2).
3. **Mostly in reasoning.** BBH drops from 75.70 to 59.10 after SFT on LLM text (Table 2).
4. **WaveRL holds.** 82.60, slightly above Base (Table 2).
5. **Toggle StepAudio2-mini.** WaveRL 64.62 beats Base 62.73. Judge-GRPO does better, at 66.20 (Table 2).

<p class="rd-cap">Scores are real (Table 2).</p>

<p class="rd-take"><b>RL on its own samples kept general skills; imitation did not.</b> Also smaller weight changes: 48% smaller median update than SFT on LLM text (§4.7).</p>

</article>

<article class="rd-page" id="no-judge" data-part="Does it work?" data-draw="nojudge" markdown>

<p class="rd-crumb"><b>Result 4</b> Removes the text judge from page 7.</p>

## What happens without the text judge?

1. **Fun-Audio-Chat barely minds.** 4.14 → 3.98 on VStyle (Table 1). Only its speech decoder trained, so text couldn't drift (page 9).
2. **StepAudio2-mini collapses.** VStyle falls to 2.65, below its Base of 3.20 (Table 1).
3. **Empathy breaks.** 4.45 with the judge, 2.40 without (Table 1).
4. **And general skills slip.** VoiceBench 64.62 → 57.76 (Table 2).
5. **🧠 Why.** One shared model writes text and speech. An acoustic-only reward then reshapes what it says, unchecked (§4.4).

<p class="rd-cap">Numbers are real (Tables 1, 2). The explanation is the paper's (§4.4); the 🧠 wording is ours.</p>

<p class="rd-take bad"><b>If text and speech share weights, an acoustic reward alone can wreck the content.</b> Always pair it with a content check.</p>

</article>

<article class="rd-page" id="human" data-part="Does it work?" data-draw="human" markdown>

<p class="rd-crumb"><b>Result 5</b> People, not judge models.</p>

## Do people hear the difference?

1. **50 VStyle prompts.** Listeners compared WaveRL with each baseline for expressiveness (§4.6).
2. **Beats Base most.** 74% wins on Fun-Audio-Chat, 70% on StepAudio2-mini (Fig. 3).
3. **Beats every trained baseline.** Against judge-GRPO, the closest, 60% and 58% (Fig. 3).
4. **Content: mostly ties.** For semantic appropriateness, most comparisons tie (§4.6).
5. **🧠 Small study.** Fifty prompts give wide error bars; the paper reports no interval here.

<p class="rd-cap">Win rates are real (§4.6, Fig. 3). Tie and loss shares are in Fig. 3, not the text.</p>

<p class="rd-take"><b>People prefer WaveRL's delivery over every baseline.</b> The margins shrink against the strongest ones.</p>

</article>

<article class="rd-page" id="code-map" data-part="Your move" data-draw="codemap" markdown>

<p class="rd-crumb"><b>Your move 1</b> 💻 The released code, commit 547b157, Apache-2.0.</p>

## Where is each piece in the code?

1. **💻 The reward.** `rewards/rewards.py`, `score_versioned`: ASR, audio checks, teacher encode, score, mask. `reward_model.py` adds the parts.
2. **💻 Teacher scoring.** `rewards/teacher.py`, `_score_z`: one teacher-forced pass, then `log_softmax` in FP32.
3. **💻 The silence mask.** `rewards/teacher_mask.py`: `quiet_frame_weights` and `aggregate_teacher_logps`.
4. **💻 GRPO.** `training/objective.py`: population-std advantages and the clipped loss with KL.
5. **💻 What's missing.** No checkpoints yet. The README says training ran on PPU-ZW810 accelerators.

<p class="rd-cap">Paths are under <code>Code/Fun-Audio-Chat/GRPO/src/fac_grpo/</code> at commit 547b157; StepAudio2-mini mirrors them.</p>

<p class="rd-take"><b>The whole reward folder is about 1,000 lines you can read.</b> Start with <code>rewards.py</code>.</p>

</article>

<article class="rd-page" id="reviewer" data-part="Your move" data-draw="reviewer" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our questions, each tied to the paper.</p>

## What would a careful reviewer question?

1. **🧠 Judge models judge the results.** VStyle and VES are scored by Gemini-2.5-Pro (App. E.1). People agreed (Fig. 3), but on only 50 prompts.
2. **🧠 Whose voice wins?** The teacher scores as speaker "Vivian" (App. A.2). Speaker similarity to the original voice is never reported.
3. **🧠 Is it better than SFT?** Against SFT on LLM text, the VStyle interval includes zero (Table 15).
4. **🧠 How much compute?** Training steps and hardware hours are not in the paper.
5. **🧠 Steelman.** Gains hold across two students, two teachers, humans and statistics.

<p class="rd-cap">Each concern cites what the paper reports; the judgement is ours.</p>

<p class="rd-take"><b>Solid against Base and judge-GRPO; thin against strong SFT; voice identity unmeasured.</b></p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> Your goal: a reward for post-training your own speech model.</p>

## Should your speech model learn from a TTS teacher's likelihood?

1. **You need an instruct TTS.** The teacher must accept style instructions, in your language. The paper is English-only (App. A.2, App. E).
2. **Mask silence, always.** Without it, human agreement drops from 82.52% to 76.57% (Table 4).
3. **Keep a content check.** Without one, StepAudio2-mini fell from 3.49 to 2.65 (Table 1).
4. **Budget the scorers.** Each of 96 candidates per update needs a decode, ASR, DNSMOS, a teacher pass and a 27B judge (Table 12).
5. **🧠 Verdict: yes, worth trying.** It beat judge-GRPO and same-teacher OPD, without your teacher sharing tokens.

<p class="rd-cap">Numbers are real (Tables 1, 4, 12). The verdict is ours.</p>

<p class="rd-take"><b>If a strong instruct TTS exists for your language, its likelihood is a cheap, decent expressiveness reward.</b> Pair it with a silence mask and a content check.</p>

</article>

<article class="rd-page" id="try" data-part="Your move" data-draw="try" markdown>

<p class="rd-crumb"><b>Your move 4</b> 🧠 Ideas, each a weekend or two.</p>

## What could you try next?

1. **🧠 Score your own TTS.** Use a fine-tuned TTS in your language as teacher for a smaller speech model.
2. **🧠 Drop the 27B judge for TTS.** A TTS reading fixed text needs no content judge; WER covers it.
3. **🧠 Measure voice drift.** Track speaker similarity to the student's original voice during training.
4. **🧠 Teacher ensembles.** Average Qwen3-TTS and CosyVoice3 rewards to blunt each one's blind spots.

<p class="rd-cap">Placement on the map is our guess.</p>

<p class="rd-take"><b>The cheapest first step is measuring voice drift.</b> It answers the reviewer's biggest open question.</p>

</article>

<article class="rd-page" id="check-bridge" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From pages 2, 4 and Machine 2.</p>

## Why does WaveRL decode the student's speech to a waveform?

- [ ] Because the teacher can only score audio it generated itself
- [x] Because student and teacher use different speech tokens, and the waveform is the one form both can read
- [ ] Because ASR and DNSMOS need audio, and the teacher reuses their outputs

<p class="rd-take"><b>The waveform is the shared interface.</b> It is re-encoded into the teacher's own tokens (Eq. 1), so no vocabulary or alignment has to match.</p>

</article>

<article class="rd-page" id="check-silence" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From Machine 4 and 5.</p>

## What would the student learn if the silence mask were removed?

- [ ] Nothing changes, since silent tokens score badly under the teacher
- [ ] To speak faster, since short clips have fewer tokens to average
- [x] To pad its replies with silence, since silent tokens are easy to predict and lift the mean

<p class="rd-take"><b>Silence inflates the average.</b> Raw rewards rise with inserted silence for both teachers (Fig. 2); masking frames ≥80% silent removes that (Table 6).</p>

</article>

<article class="rd-page" id="check-judge" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From Machine 9 and Result 4.</p>

## Why did removing the text judge hurt StepAudio2-mini far more?

- [ ] StepAudio2-mini's teacher was weaker
- [x] Its text and speech share one model, so the acoustic reward also changed what it said
- [ ] It trained for more steps without the judge

<p class="rd-take"><b>Shared weights let an acoustic reward reshape content.</b> Fun-Audio-Chat without the judge trained only its speech decoder (App. D.3), so its text couldn't drift.</p>

</article>

<article class="rd-page" id="check-flaw" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From Result 1.</p>

## What is wrong with "WaveRL clearly beats SFT on Fun-Audio-Chat: 4.14 vs 4.06"?

- [ ] Nothing; 0.08 is a large gain on a 5-point scale
- [ ] SFT used a different teacher, so they can't be compared
- [x] The 95% interval for that gap runs from −0.003 to 0.170, so it may be zero

<p class="rd-take"><b>Check the interval, not just the means.</b> Paired bootstrap gives +0.083 [−0.003, 0.170] against SFT (LLM-Text) (Table 15).</p>

</article>
