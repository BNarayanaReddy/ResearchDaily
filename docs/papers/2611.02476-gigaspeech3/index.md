---
title: "GigaSpeech 3"
paper_title: "GigaSpeech 3: Scaling Multi-Dialect Arabic Speech Recognition with Weakly Labeled Data"
authors: ["Junzhe Liu", "Yujie Tu", "Yifan Yang", "Peng Wang", "Haoran Wang", "Guodong Lin"]
year: 2026
venue: "arXiv preprint (submitted to IEEE TASLP)"
arxiv_id: "2611.02476"
arxiv_version: v2
code: {url: "https://github.com/Antares-97/GigaSpeech3", license: "Apache-2.0 (code); corpus research-only", note: "dialect-specific Zipformer training and decoding recipe at commit 69e593a; multi-dialect and Qwen recipes not released"}
model: {url: "https://huggingface.co/Antares97/gigaspeech3_model", note: "not run here: Hugging Face is unreachable from our sandbox"}
paper_type: benchmark-dataset
hook: "Sixty hours of hand transcripts per Arabic dialect became 39,000 hours of training data, and a small model trained on it beats GPT-4o Transcribe, Whisper and Gemini on four of five dialects."
big_idea: "Turn 60 hours of manual transcripts per dialect into a strong labeling model with ASR-biased self-supervised learning, let it transcribe tens of thousands of hours of dialect-matched web audio, and the filtered weak labels train fresh recognizers that beat both their labelers and large commercial systems."
goal: "Decide whether this recipe (about 60 labeled hours plus web audio, ASR-biased SSL, weak labels) is how you should build ASR for a low-resource language or dialect such as a regional Telugu variety."
difficulty: 2
difficulty_note: "Speech ASR, your home ground. New pieces are Arabic dialect structure, ASR-biased HuBERT-style targets and noisy-student refinement; no new math beyond a masked cross-entropy."
date_added: 2026-11-28
tags: [Speech, ASR, Weak supervision, Self-supervised, Datasets]
description: "Sixty hours of hand transcripts per Arabic dialect became 39,000 hours of training data, and a small model trained on it beats GPT-4o Transcribe, Whisper and Gemini on four of five dialects."
---

<article class="rd-page" id="dialects" data-part="Toolbox" data-draw="dialects" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. Nothing earlier is needed.</p>

## Why isn't Arabic one language for ASR?

1. **MSA is the formal layer.** Modern Standard Arabic dominates news and education. Everyday speech is regional (§I).
2. **Five broad dialect groups.** Maghrebi, Egyptian, Levantine, Gulf and Iraqi differ in sounds, words, morphology and spelling (§II-D).
3. **One country stands for each.** Algeria (DZA), Egypt (EGY), Syria (SYR), Saudi Arabia (SAU), Iraq (IRQ) (§III-A).
4. **Gold data is tiny.** Dialect-labeled corpora like Casablanca and CARDAMOM hold 40–48 hours (Table III).
5. **Big data lacks dialect labels.** YODAS v3 has about 25,000 Arabic hours but no reliable country labels (§II-C). [[39k h | GigaSpeech 3, with dialect labels (Table III)]]

<p class="rd-cap">Hours are real (Table III). The map positions are schematic.</p>

<p class="rd-take"><b>The gap is not Arabic audio but dialect-labeled transcripts.</b> Next: making transcripts without people.</p>

</article>

<article class="rd-page" id="weak-labels" data-part="Toolbox" data-draw="weak-labels" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 2</b> Fills page 1's gap with machine transcripts.</p>

## How can a model learn from another model's transcripts?

1. **A teacher transcribes unlabeled audio.** Its hypotheses become **weak labels**: cheap, plentiful and sometimes wrong (§I).
2. **Filter the worst.** Duration, score, duplicates and text checks drop unreliable pairs (§IV-C).
3. **Train a student on the pairs.** It sees thousands of hours instead of the teacher's few dozen (§I).
4. **The real test: beat the teacher.** A student started from scratch can only beat its teacher if the transcripts carry real information (§IV-C).

<p class="rd-cap">The logic is §I and §IV-C. The example transcripts are illustrative.</p>

<p class="rd-take"><b>Weak labels are worth releasing only if a fresh student beats the teacher.</b> 🧠 Like Whisper's web transcripts, but made by your own model.</p>

</article>

<article class="rd-page" id="pipeline" data-part="The machine" data-draw="pipeline" data-fast markdown>

<p class="rd-crumb"><b>Machine 1</b> From here on, follow Syrian Arabic (SYR).</p>

## What is the whole pipeline?

1. **Collect web audio by dialect.** SYR gets 59.0 hours hand-transcribed and 14,905 hours unlabeled (Table II).
2. **Build a labeling model.** VietASR's ASR-biased SSL turns both into one strong recognizer (§IV-B).
3. **Transcribe and filter.** The labeler writes weak labels; selection keeps the reliable pairs (§IV-C).
4. **Refine SAU and SYR.** Four noisy-student rounds clean their labels further (§IV-D).
5. **Validate with fresh models.** New Zipformers and a fine-tuned Qwen3-ASR test the corpus (§IV-F). [[4,361 h | SYR's released weak labels (Table II)]]

<p class="rd-cap">Structure from Fig. 1; hours from Table II. Our redraw.</p>

<p class="rd-take"><b>Few gold hours, one labeler, many weak hours, then fresh students.</b> Next: where the audio comes from.</p>

</article>

<article class="rd-page" id="data" data-part="The machine" data-draw="data" markdown>

<p class="rd-crumb"><b>Machine 2</b> Step 1 of page 3, close up.</p>

## Where does the audio come from, and how is it split?

1. **Public web channels, screened by metadata.** Channel IDs, titles, dates and duration filter out unsuitable sources (§III-B).
2. **Split by channel, not by clip.** Labeled, unlabeled and test channels never overlap (§III-B).
3. **So no speaker leaks into the test.** Recurring hosts or rooms can't appear on both sides (§III-B).
4. **The pools are very uneven.** Pick a dialect: 51–63 labeled hours against 12,183–20,135 unlabeled (Table II).

<p class="rd-cap">Hours from Table II. The channel icons are illustrative.</p>

<p class="rd-take"><b>Channel-disjoint splits make the labeler generalize to unseen channels.</b> Next: how 59 hours become a good labeler.</p>

</article>

<article class="rd-page" id="labeler" data-part="The machine" data-draw="labeler" data-fast markdown>

<p class="rd-crumb"><b>Machine 3</b> Step 2 of page 3, for SYR.</p>

## How do 59 hours become a good labeler?

1. **Iter0: train on the gold hours only.** A Zipformer transducer on 59 hours of SYR scores 58.88% WER (Table V).
2. **Cluster its encoder's features.** Units come from a model that already knows text, not raw MFCCs as in HuBERT (§IV-B).
3. **Pretrain a fresh encoder on 14,905 hours.** Mask Fbank spans; predict each masked frame's cluster (Eq. 1).
4. **Iter1: fine-tune on the same 59 hours.** Same gold data, now 15.11% WER (Table V). [[−74.3% | SYR relative WER, Iter0 → Iter1 (§VI-A)]]

<p class="rd-cap">WERs are real (Table V, GigaSpeechBench). The cluster dots are illustrative.</p>

<p class="rd-take"><b>ASR-biased targets let unlabeled audio do most of the work.</b> 🧠 HuBERT with its first iteration seeded by a tiny ASR model.</p>

</article>

<article class="rd-page" id="select" data-part="The machine" data-draw="select" markdown>

<p class="rd-crumb"><b>Machine 4</b> Step 3 of page 3: from hypotheses to corpus.</p>

## How much of the transcribed audio survives?

1. **Decode only unseen channels.** Iter1 transcribes the unlabeled pool, never the gold or test channels (§IV-C).
2. **Normalize, then screen.** Duration, recognition score, duplication and text quality decide each segment (§IV-C).
3. **Keep rates differ a lot.** Pick a dialect. EGY keeps 70%, SAU only 22% (Table II).
4. **No common target.** Selection is per dialect, since label reliability differs (§IV-C). [[39,028 h | kept from 80,566 h (Table II)]]

<p class="rd-cap">Keep rates are our arithmetic from Table II (refined ÷ unlabeled hours). Exact thresholds aren't reported.</p>

<p class="rd-take"><b>About half the audio survives, and the share depends on the dialect.</b> Next: the test that matters.</p>

</article>

<article class="rd-page" id="scratch" data-part="The machine" data-draw="scratch" markdown>

<p class="rd-crumb"><b>Machine 5</b> Applies page 2's test to SYR.</p>

## Why train the new model from scratch?

1. **A fine-tuned student proves little.** It could just inherit the labeler's pretrained weights (§IV-C).
2. **So start from random weights.** A Zipformer2 transducer, trained on weak labels only (§IV-D).
3. **It never sees the gold hours.** Neither the 59 manual hours nor Iter1's parameters (§VI-A).
4. **Anyone can rerun it.** The audio–text pairs alone reproduce it, no checkpoint needed (§IV-D).

<p class="rd-cap">Design from §IV-C–D. Diagram is ours.</p>

<p class="rd-take"><b>Random init turns "the corpus is useful" into a testable claim.</b> Next: refining the labels in rounds.</p>

</article>

<article class="rd-page" id="nst" data-part="The machine" data-draw="nst" markdown>

<p class="rd-crumb"><b>Machine 6</b> Step 4 of page 3, for SAU and SYR.</p>

## What does noisy-student refinement add?

1. **One round = filter, train, relabel.** Each round trains a new recognizer \(r_k\) and regenerates its labels (§IV-D).
2. **r0 is the first student.** SYR starts at 14.95% WER, SAU at 13.13% (Table X).
3. **Every round helps, a little.** SYR falls to 14.25% after four rounds (Table X).
4. **Only two dialects get it.** The recipe needs an accurate labeler first (§IV-D). [[−4.7% | SYR relative WER, r0 → r4 (Table X)]]

<p class="rd-cap">WERs from Table X. Lines join measured points.</p>

<p class="rd-take"><b>Refinement polishes; the big jump came from the labeler.</b> SSL cut SYR by 74%, NST by 5%.</p>

</article>

<article class="rd-page" id="multi" data-part="The machine" data-draw="multi" markdown>

<p class="rd-crumb"><b>Machine 7</b> One model for all of page 1's dialects.</p>

## How does one model handle all five dialects?

1. **Pool everything.** Five weak-label partitions plus MGB-2's labeled MSA (§IV-E).
2. **Prepend a dialect token.** Training transcripts start with the true dialect, like Whisper's language token (§IV-E).
3. **The model predicts the token itself.** At inference it guesses the dialect, then transcribes (§IV-E).
4. **One shared vocabulary.** 1,500 BPE units, against 500 per dialect-specific model (§V-B).

<p class="rd-cap">Design from §IV-E and §V-B. The Arabic text is placeholder.</p>

<p class="rd-take"><b>Dialect ID becomes the first token of the transcript.</b> Its mistakes get a page of their own (page 12).</p>

</article>

<article class="rd-page" id="beats-labeler" data-part="Does it work?" data-draw="beats-labeler" data-fast markdown>

<p class="rd-crumb"><b>Result 1</b> Page 2's test, answered for all five dialects.</p>

## Do the students beat their teachers?

1. **SSL helps everywhere.** Iter1 beats gold-only Iter0 on all five dialects (Table V).
2. **Most on the weakest.** SYR drops 74.3%; SAU, already at 13.17%, only 1.4% (§VI-A).
3. **Students win on all five.** Fresh dialect-specific models beat Iter1 by 4.3–12.6% relative (§VI-A).
4. **SYR: 15.11 → 14.25.** The NST r4 student beats its labeler (Table V). [[5 / 5 | dialects where the student beats its labeler]]

<p class="rd-cap">WERs on GigaSpeechBench from Table V.</p>

<p class="rd-take"><b>The weak labels carry real information beyond the labeler's weights.</b> Next: against commercial systems.</p>

</article>

<article class="rd-page" id="third-party" data-part="Does it work?" data-draw="third-party" data-fast markdown>

<p class="rd-crumb"><b>Result 2</b> The headline table.</p>

## How does it compare with big commercial ASR?

1. **Whisper Large v3 averages 48.95%.** GPT-4o Transcribe: 51.19% (Table VI).
2. **Best third party: 28.62%.** Qwen3.5-Omni-Plus, among 15 systems (Table VI).
3. **Dialect-specific Zipformers: 23.86%.** A 16.6% relative reduction (§VI-B).
4. **But not on SYR or IRQ.** Toggle SYR: Qwen3.5-Omni-Plus 13.76% beats our 14.25% (Table VI). [[23.86% | macro WER, five dialects (Table VI)]]

<p class="rd-cap">WERs from Table VI (GigaSpeechBench v3). Six of 15 third-party systems shown.</p>

<p class="rd-take"><b>Compact models on matched data beat giant general ones on average.</b> They still lose two dialects.</p>

</article>

<article class="rd-page" id="lid" data-part="Does it work?" data-draw="lid" markdown>

<p class="rd-crumb"><b>Result 3</b> The cost of page 9's guessed token.</p>

## How much do dialect-ID mistakes cost?

1. **MSA is easy: 98.8%.** Dialects are identified only 58–74% of the time (Table VIII).
2. **The usual mistake: "it's MSA".** 30% of DZA, 30% of SAU and 31% of EGY go to MSA (Table VIII).
3. **SYR also leaks to IRQ.** 11% of Syrian utterances are tagged Iraqi; only 59.9% are right (Table VIII).
4. **Giving the true ID helps.** Macro WER drops 25.51 → 23.62; SYR 16.33 → 13.18 (Table VI). [[+3.15 | SYR WER points lost to routing (§VI-E)]]

<p class="rd-cap">Confusion counts are row percentages from Table VIII.</p>

<p class="rd-take"><b>Routing, not recognition, is the multi-dialect bottleneck.</b> With the true ID, SYR beats the best third party.</p>

</article>

<article class="rd-page" id="short" data-part="Does it work?" data-draw="short" markdown>

<p class="rd-crumb"><b>Result 4</b> Why page 12's errors happen.</p>

## Why do short clips get called MSA?

1. **Under 3 seconds, little dialect evidence.** SAU is identified 8.4% of the time, DZA 39.8% (Table IX).
2. **The default guess is MSA.** 69.3% of short SAU clips get the MSA tag (§VI-E).
3. **3–10 s fixes most dialects.** DZA reaches 85.0%, IRQ 84.6% (Table IX).
4. **Longer isn't always better.** EGY falls from 65.6% to 54.1% as clips lengthen (Table IX).

<p class="rd-cap">Accuracies from Table IX; different utterances per bucket, not the same clip trimmed.</p>

<p class="rd-take"><b>Short clips sound like MSA, but duration doesn't explain everything.</b> 🧠 Keep channel metadata when you have it.</p>

</article>

<article class="rd-page" id="external" data-part="Does it work?" data-draw="external" markdown>

<p class="rd-crumb"><b>Result 5</b> Leaves page 11's benchmark.</p>

## Does it hold on other Arabic corpora?

1. **Eight conditions, three corpora.** MASC (5 dialects), Casablanca (2) and SADA (SAU) (§V-C).
2. **A Zipformer of ours wins every one.** Among six evaluated systems (§VI-C).
3. **Pooled vs specialized flips by corpus.** Multi-dialect leads on MASC; dialect-specific on Casablanca and SADA (Table VII).
4. **Only six systems compared.** The paper claims generalization, not state of the art (§VI-C). [[31.95% | multi-dialect avg, 8 conditions (Table VII)]]

<p class="rd-cap">WERs from Table VII. MASC-DZA is only 0.1 h (Table IV).</p>

<p class="rd-take"><b>The gains travel beyond GigaSpeechBench.</b> Next: does it help a big pretrained model?</p>

</article>

<article class="rd-page" id="qwen" data-part="Does it work?" data-draw="qwen" markdown>

<p class="rd-crumb"><b>Result 6</b> Page 7's test with a different model family.</p>

## Does the corpus help a big pretrained model too?

1. **Start from Qwen3-ASR-1.7B.** It averages 38.42% over five dialects plus MSA (Table XI).
2. **Fine-tune on GigaSpeech 3 plus MGB-2.** Average falls to 28.28%, a 26.4% cut (§VI-G).
3. **Every variety improves.** SYR 18.50 → 15.93 (Table XI).
4. **External corpora too.** Average 47.10 → 37.78 across eight conditions (Table VII).

<p class="rd-cap">WERs from Tables VII and XI, predicted-LID decoding.</p>

<p class="rd-take"><b>The corpus helps both a from-scratch Zipformer and a 1.7B pretrained model.</b> So its value isn't tied to one recipe.</p>

</article>

<article class="rd-page" id="code" data-part="Your move" data-draw="code" markdown>

<p class="rd-crumb"><b>Your move 1</b> 💻 The release, at commit 69e593a.</p>

## What can you actually download and run?

1. **💻 Data on Hugging Face.** Tar shards plus a Parquet index per dialect, research-only license (§VIII).
2. **💻 One recipe script.** `scripts/run.py`: manifests and Fbank, a 500-unit SentencePiece, Zipformer training, decoding.
3. **💻 Code is Apache-2.0.** Built on icefall and Lhotse, with VietASR's pretraining code.
4. **💻 Not released yet.** Multi-dialect LID–ASR and Qwen adaptation recipes (README).

<p class="rd-cap">From the repo README at commit 69e593a. We didn't run the checkpoints; Hugging Face is unreachable from our sandbox.</p>

<p class="rd-take"><b>You can rebuild a dialect-specific model from the released pairs.</b></p>

</article>

<article class="rd-page" id="review" data-part="Your move" data-draw="review" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our questions for the authors.</p>

## What would a careful reviewer question?

1. **🧠 How noisy are the labels?** No WER on held-out weak labels is reported, and nothing was fully human-checked (§VIII).
2. **🧠 Scale or quality?** Hours, confidence and diversity aren't varied separately (§VIII).
3. **🧠 Fair against commercial APIs?** Ours train on channels matched to the benchmark's style; theirs don't.
4. **🧠 Is WER the right measure?** Arabic spelling variation counts as errors (§VIII).

<p class="rd-cap">Our questions, built on the paper's own limitations (§VIII).</p>

<p class="rd-take"><b>Solid validation, but label quality and data scale aren't separated.</b></p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> 🧠 Our pick of goal: ASR for a low-resource variety, such as regional Telugu.</p>

## Should you build your dialect ASR this way?

1. **Yes, if web audio is plentiful.** About 60 labeled hours plus 12,000+ unlabeled hours per dialect worked (Table II).
2. **Do ASR-biased SSL first.** It gave the big jump: 28–74% relative, except SAU (§VI-A).
3. **Split by channel.** Otherwise your test WER flatters you (§III-B).
4. **Keep dialect tags from metadata.** Predicted IDs cost 1.9 points of average WER (Table VI).
5. **🧠 Verdict: a strong default recipe.** Budget for SSL compute; treat NST as optional polish.

<p class="rd-cap">Our verdict. Numbers from Tables II, V, VI and §VI-A.</p>

<p class="rd-take"><b>Gold seed, ASR-biased SSL, weak labels, fresh student: worth copying.</b></p>

</article>

<article class="rd-page" id="check-teacher" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From pages 2 and 7.</p>

## Why train the student from random weights instead of fine-tuning the labeler?

- [ ] Random initialization trains faster on 10 million segments
- [x] So any gain over the labeler must come from the weak labels themselves
- [ ] The labeler's weights are too large to fine-tune

<p class="rd-take"><b>To isolate the corpus.</b> A fine-tuned student could win by inheriting pretrained weights (§IV-C).</p>

</article>

<article class="rd-page" id="check-ssl" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From page 5.</p>

## What makes VietASR's SSL targets "ASR-biased"?

- [ ] The pretraining loss is CTC instead of cross-entropy
- [ ] Transcripts of the unlabeled audio are used as targets
- [x] The clusters come from an encoder already trained on the gold transcripts

<p class="rd-take"><b>The codebook comes from a supervised encoder.</b> Iter0's representations are clustered, instead of raw acoustic features (§IV-B).</p>

</article>

<article class="rd-page" id="check-lid" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From pages 12 and 13.</p>

## A 2-second Saudi clip goes to the multi-dialect model. What is the most likely dialect tag?

- [ ] SAU, since the model saw 4,512 hours of Saudi speech
- [x] MSA
- [ ] IRQ, since Gulf and Iraqi are close

<p class="rd-take"><b>MSA.</b> 69.3% of Saudi clips under 3 s are tagged MSA; only 8.4% get SAU (Table IX, §VI-E).</p>

</article>

<article class="rd-page" id="check-flaw" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From pages 8 and 10.</p>

## Which claim does the paper NOT support?

- [ ] Final dialect-specific models beat their labelers on all five dialects
- [x] Every weak-label model already beats its labeler before refinement
- [ ] Noisy-student rounds lowered SYR WER at every round

<p class="rd-take"><b>SAU's first student was worse.</b> r0 scored 13.13% against Iter1's 12.98%; only the r4 model wins (§VI-F).</p>

</article>
