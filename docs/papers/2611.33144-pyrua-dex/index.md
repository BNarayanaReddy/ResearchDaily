---
title: "PyRUA-Dex"
paper_title: "PyRUA-Dex: Learning Programmatic Policies for Dexterous Bimanual Manipulation with Coding Agents"
authors: ["Feixiang Ruan", "Guodong Lv", "Kewei Zhang", "Wenbo Huang", "Yintianrun Zhang", "Qiang Wang", "Ruiyang Si", "Shunyu Yang", "Shulong Jiang", "Weicheng Duan", "Rui Ni", "Jianxin Bi", "Lekai Wang", "Yuze Fan", "Haobo Li", "Zeliang Fu", "Jiankun Zhang", "Duomin Wang", "Enze Xie", "Daquan Zhou"]
year: 2026
venue: "arXiv preprint"
arxiv_id: "2611.33144"
arxiv_version: v1
code: {url: "https://github.com/DAGroup-PKU/PyRUA-Lean/tree/dex", license: "not stated", note: "README only at commit 4399010; the code is announced as coming soon"}
paper_type: method
hook: "No demonstrations, no trained network: coding agents write a Python program that drives two 22-joint robot hands, and it tops a 26-task benchmark."
big_idea: "Let coding agents spend their tokens once, during development: parallel agents explore a dexterous task in simulation, a refining agent repairs the weakest stage over hundreds of randomized layouts, and the frozen Python program that results beats demonstration-trained policies without calling a language model."
goal: "Decide whether to have coding agents develop a frozen program for a manipulation task instead of collecting demonstrations and training a policy."
difficulty: 3
difficulty_note: "New subfield (dexterous robot manipulation, simulation benchmarks), but the core math is one product of stage rates and its derivative. Nothing here needs training theory."
date_added: 2026-11-27
tags: [Robotics, Agents, Code, Robustness]
description: "No demonstrations, no trained network: coding agents write a Python program that drives two 22-joint robot hands, and it tops a 26-task benchmark."
---

<article class="rd-page" id="why-hard" data-part="Toolbox" data-draw="why-hard" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 1</b> Start here. Nothing earlier is needed.</p>

## Why are robot hands so hard to teach?

1. **Most robot skills come from demos.** Imitation learning and vision-language-action models train on teleoperated episodes (§1).
2. **Hand demos are scarce and poor.** Retargeted human video is imprecise. Teleoperators feel no force. Exoskeletons don't scale (§1).
3. **Every hand is different.** The benchmark's twelve hands have 6 to 22 driven joints, named differently on each robot (§3.2).
4. **So trained policies stay fragile.** The best trained policy on Bench2Dex succeeds in 58.6% of episodes (Table 1). [[6–22 | driven joints per hand (§3.2)]]

<p class="rd-cap">Joint counts and the 58.6% are real (§3.2, Table 1). The hand outlines are illustrative.</p>

<p class="rd-take"><b>Demos for multi-finger hands are scarce, poor and tied to one hand.</b> Next: a policy that needs no demos at all.</p>

</article>

<article class="rd-page" id="program-policy" data-part="Toolbox" data-draw="program-policy" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 2</b> An alternative to page 1's trained policies.</p>

## What is a programmatic policy?

1. **Same job as any policy.** At step t it maps observations so far to a joint target: \(a_t = \pi_\tau(o_{\le t})\) (Eq. 1).
2. **Same inputs as a trained policy.** Camera images with calibration, joint positions and fingertip touch maps (§3.1).
3. **But it is code, not weights.** You can read it, test one part, and verify it (§1).
4. **No cheating, no LLM.** It sees no simulator state or stage count, and calls no language model (§3.1). [[0 | language-model calls per test episode (Eq. 4)]]

<p class="rd-cap">The interface is Eq. 1 and §3.1. The code snippet is our sketch, not the paper's code.</p>

<p class="rd-take"><b>A programmatic policy is a policy you can read.</b> Next: why long programs fail so often.</p>

</article>

<article class="rd-page" id="stage-product" data-part="Toolbox" data-draw="stage-product" data-fast markdown>

<p class="rd-crumb"><b>Toolbox 3</b> Tasks are chains of stages. Uses page 2's program.</p>

## Why does a five-stage task fail so often?

1. **Tasks are ordered stages.** Grasp, lift, place, and so on. The simulator counts each the first time it's reached (§3.1).
2. **Each stage has its own rate.** \(r_k\) is the share of layouts reaching stage k among those that reached k−1 (Eq. 2).
3. **Success is their product.** \(\mathrm{SR} = s\prod_k r_k\) (Eq. 3). Move the slider.
4. **80% per stage is not enough.** Five stages at 80% give only 33% overall (§1). [[33% | five stages at 80% each]]
5. **The weakest stage caps everything.** The overall rate can never exceed the lowest stage rate (§1).

<p class="rd-cap">Eqs. 2–3 and the 80%→33% example are the paper's (§1). The slider runs that product live; s = 1 here.</p>

<p class="rd-take"><b>Robustness means making every stage reliable.</b> Next: how you measure that over many scenes.</p>

</article>

<article class="rd-page" id="layouts" data-part="Toolbox" data-draw="layouts" markdown>

<p class="rd-crumb"><b>Toolbox 4</b> Where page 3's stage rates are measured.</p>

## What is a layout, and who gets to see which?

1. **A layout is one starting scene.** Object poses, physics and appearance all vary between layouts \(\xi\) (§3.1).
2. **Training layouts are the agents' playground.** Only here do agents see the simulator's stage count (§3.1).
3. **32 validation layouts guard each task.** No agent sees them. A new program must be no worse here to replace the old one (§3.1).
4. **Held-out layouts show counts only.** Refinement checks progress on 32 of them, never their details (§3.4).
5. **Test layouts decide nothing.** The benchmark's test set is used once, at the end (App. A). [[32 | validation layouts per task (§3.1)]]

<p class="rd-cap">Split sizes are real (§3.1, §3.4, App. A). The scene thumbnails are illustrative.</p>

<p class="rd-take"><b>Four kinds of layouts keep the agents honest.</b> Next: the whole machine.</p>

</article>

<article class="rd-page" id="machine" data-part="The machine" data-draw="machine" data-fast markdown>

<p class="rd-crumb"><b>Machine 1</b> From here on, follow task 12: put two screwdrivers in a box, hammer a block, return the hammer.</p>

## What is the whole machine?

1. **Everything is learned in simulation.** Agents are Codex CLI sessions of GPT-6 Astra, each with a shell and a simulator (§3).
2. **Stage 1 explores.** Eight agents work on the task in parallel and share a memory (§3.3).
3. **A distiller writes one program.** It condenses successful attempts into a task library and one program (§3.3).
4. **Stage 2 refines.** One agent repairs the weakest stage over many randomized layouts (§3.4).
5. **The result runs frozen.** Task 12's final program has 2,241 lines in 22 files and calls no LLM (Fig. 7). [[2,241 | lines in task 12's program (Fig. 7)]]

<p class="rd-cap">Structure from Fig. 2 and §3; the line count is Fig. 7. Our redraw.</p>

<p class="rd-take"><b>Agents explore, distill, refine, then step away.</b> Next: the library that lets one program drive any hand.</p>

</article>

<article class="rd-page" id="codebox" data-part="The machine" data-draw="codebox" markdown>

<p class="rd-crumb"><b>Machine 2</b> Fixes page 1's problem that every hand is different.</p>

## How can one program drive twelve different hands?

1. **Build a hand model from its description.** The codebox reads the robot file, not joint names. Each fingertip link makes a finger (App. B).
2. **Group joints by what they do.** Bend, curl and spread, each scaled from open 0 to closed 1 (App. B).
3. **Grasp by width, not by angles.** The program asks to grasp a measured object. The codebox picks fingers and opening (App. B).
4. **Feel contact through lag.** A finger touching something falls behind its command. Touch maps help too (§3.2).
5. **Every call explains failure.** Arms report `ik_unreachable` or `table` before moving, so programs can retry (App. B).

<p class="rd-cap">Primitives and outcomes are from §3.2 and App. B. The 5-finger hand is illustrative.</p>

<p class="rd-take"><b>The codebox turns any hand into fingers, widths and touch.</b> Next: the shape every program takes.</p>

</article>

<article class="rd-page" id="program-shape" data-part="The machine" data-draw="program-shape" markdown>

<p class="rd-crumb"><b>Machine 3</b> Task 12, written as page 3's chain of stages.</p>

## What does every program look like?

1. **One setup, one function per stage.** `setup` measures the scene. Each \(f_k\) works toward stage k (§3.2).
2. **Each function grades itself.** It returns whether the stage holds, by the program's own measurement (§3.2).
3. **A failure doesn't end the episode.** Later functions check what they need on entry and carry on (§3.2).
4. **Failed stages get another pass.** With `AGAIN = True`, the runner retries them while steps remain (App. B). Watch the hammer stage.

<p class="rd-cap">The form follows Fig. 7 and App. B. Task 12's four stage names are our reading of §4.3; the exact stage list isn't given.</p>

<p class="rd-take"><b>Staged code makes failures local and retryable.</b> Next: how the agents first find a working version.</p>

</article>

<article class="rd-page" id="explore" data-part="The machine" data-draw="explore" markdown>

<p class="rd-crumb"><b>Machine 4</b> Stage 1 from page 5, close up.</p>

## How do eight agents search for a solution?

1. **Each agent takes an unsolved stage.** It gets the task library, its own training layout and one assignment (§3.3).
2. **Rewind instead of restart.** An agent checkpoints the simulator and resets up to eight times per layout (§3.3).
3. **Progress is shared.** Every finished attempt goes to a common memory, with stages reached and code (§3.3).
4. **One agent's win seeds the others.** A curator keeps the memory; agents see what's new in their next reply (§3.3).
5. **It costs real compute.** Exploration used a median of 427M tokens and 21.6 agent hours per task (App. C). [[8 × 8 × 8 | agents × layouts × resets (§4.1)]]

<p class="rd-cap">Counts and costs are real (§3.3, §4.1, App. C). The tree of attempts is illustrative.</p>

<p class="rd-take"><b>Parallel agents with rewinds turn search into teamwork.</b> Next: turning their attempts into one program.</p>

</article>

<article class="rd-page" id="distill" data-part="The machine" data-draw="distill" markdown>

<p class="rd-crumb"><b>Machine 5</b> Continues page 8's exploration.</p>

## How do many attempts become one program?

1. **A path becomes a recipe.** The harness compiles palm waypoints, relative to located objects, into a draft program (App. B).
2. **Recipes are open loop.** The agent closes the loop: measure before contact, check the grasp, name each failure (App. B).
3. **Test without the agent.** Every program that reached a stage runs alone on eight fresh training layouts (§3.3).
4. **Pick or compose.** The distiller takes the best record, or mixes each stage's best function into one program (§3.3).
5. **Pass the validation gate.** It replaces the current program only if no worse on the 32 validation layouts (§3.3).

<p class="rd-cap">The steps follow §3.3 and App. B. Agent records are illustrative.</p>

<p class="rd-take"><b>Only measured, agent-free success makes it into the program.</b> On task 12 this program completed 0 of 32 validation layouts (Table 5).</p>

</article>

<article class="rd-page" id="bottleneck" data-part="The machine" data-draw="bottleneck" data-fast markdown>

<p class="rd-crumb"><b>Machine 6</b> Uses page 3's product of stage rates.</p>

## Why fix the weakest stage first?

1. **Take the log of the product.** \(\log \mathrm{SR}\) is a sum of \(\log r_k\) (Eq. 3).
2. **Each stage's leverage is 1/r.** \(\partial \log \mathrm{SR}/\partial r_k = 1/r_k\), so low rates matter most (§3.1).
3. **Try it.** Add 10 points to any stage. The weakest gives the biggest jump in overall success.
4. **Task 12 had a clear bottleneck.** Screwdrivers went in almost always; the hammer returned on 0 of 32 held-out layouts (§4.3).
5. **Finding it needs many layouts.** A rate from a few layouts is too noisy to rank stages (§3.1). [[1 / r | gain per point for stage r (§3.1)]]

<p class="rd-cap">The derivative is §3.1; task 12's counts are §4.3. Slider stage rates start illustrative.</p>

<p class="rd-take"><b>The least reliable stage is where effort pays most.</b> Next: how refinement finds and fixes it.</p>

</article>

<article class="rd-page" id="refine" data-part="The machine" data-draw="refine" markdown>

<p class="rd-crumb"><b>Machine 7</b> Stage 2 from page 5, applying page 10.</p>

## How does refinement measure and keep its changes?

1. **Diagnose first.** The program runs alone on 32 fresh layouts. Results are grouped by first missed stage (§3.4).
2. **Repair, then rerun cheaply.** A partial rollout stops after the stage under work, so 30 layouts take one episode's time (§3.4).
3. **Reliable before fast.** During refinement episodes get twice the step budget (§3.4).
4. **Check in every 160 layouts.** The version runs on 32 fresh and 32 held-out layouts (§3.4).
5. **Stop at 1,500 layouts.** The best held-out version must still pass the validation gate (§3.4). [[1,500 | training layouts, at most (§4.1)]]

<p class="rd-cap">Budgets are real (§3.4, §4.1). The timeline of versions is illustrative.</p>

<p class="rd-take"><b>Refinement is a measured loop with a hard budget.</b> Task 12 used all 1,500 layouts and 309M tokens (Table 5).</p>

</article>

<article class="rd-page" id="sim2real" data-part="The machine" data-draw="sim2real" markdown>

<p class="rd-crumb"><b>Machine 8</b> The same two stages, for a real robot.</p>

## How does a program reach the real robot?

1. **Build the simulation from the robot.** Calibrated cameras and objects reconstructed from photos or a phone video (§5).
2. **Fit the hands' drives.** System identification tunes friction and armature per joint (App. D.1). Toggle the models.
3. **Randomize what's still unknown.** Gains, friction, camera poses, lighting and masses vary per layout (App. D.2).
4. **Refine in rounds.** Each robot run writes discrepancies back into the simulation (§5).
5. **Six tasks improved.** Validation completions rose from 119 to 168 of 192 (Table 3). [[0.12–0.18° | sim vs real joint error (Table 7)]]

<p class="rd-cap">Errors from Table 7 (fast five-finger grasp row shown); counts from Table 3.</p>

<p class="rd-take"><b>Lag-based touch only works if simulated fingers lag like real ones.</b> That's why the hands are identified first.</p>

</article>

<article class="rd-page" id="bench2dex" data-part="Does it work?" data-draw="bench2dex" data-fast markdown>

<p class="rd-crumb"><b>Result 1</b> The answer to page 1's fragile trained policies.</p>

## Does it beat policies trained on demos?

1. **Score blends three numbers.** Score = 0.45 SR + 0.45 LSCR + 10 Eff; LSCR is the mean fraction of stages reached (§4.1).
2. **Trained policies top out at 70.5.** ME-Dex 1.5 fine-tunes one checkpoint per task (Table 1).
3. **PyRUA-Dex scores 72.9.** That's a new SOTA, with 60.6% success and 82.3% stage completion (Table 1).
4. **Exploration alone is not enough.** Without refinement it scores 59.1 (Table 1). [[72.9 | Bench2Dex score (Table 1)]]
5. **It is less efficient.** Its Eff of 0.859 is the lowest of the top entries (Table 1).

<p class="rd-cap">All values are Table 1's four-channel means. Seven of its twelve trained entries are shown.</p>

<p class="rd-take"><b>Frozen code beats every trained policy on the benchmark as a whole.</b> Next: where the lead comes from.</p>

</article>

<article class="rd-page" id="robust" data-part="Does it work?" data-draw="robust" markdown>

<p class="rd-crumb"><b>Result 2</b> Follows page 13's table, channel by channel.</p>

## Why do perturbations barely hurt the programs?

1. **Four channels of 50 episodes.** None, Invariant, Equivariant (the right action changes), and Full (both) (§4.1).
2. **Trained policies drop when perturbed.** GR00T N1.7 falls from 39.4% to 13.2% on Equi. (Table 1).
3. **The programs barely move.** They vary only 4.1 points across channels; Equi. is their best (§4.2).
4. **🧠 Measuring beats remembering.** A program measures the scene each episode. A trained policy replays a mapping from its demos.

<p class="rd-cap">Success rates per channel are from Table 1.</p>

<p class="rd-take"><b>Code that measures the scene is robust to scene changes.</b> Next: what refinement adds.</p>

</article>

<article class="rd-page" id="refine-gain" data-part="Does it work?" data-draw="refine-gain" markdown>

<p class="rd-crumb"><b>Result 3</b> Tests page 10's bottleneck idea.</p>

## What does refinement actually add?

1. **Explored programs fail with steps to spare.** Of 341 failed runs, 68% left 30% of the budget unused; only 2% ran out (§4.3).
2. **Usually one stage breaks.** In 59%, one function failed and every later one returned at once (§4.3).
3. **Refinement lifts 20 of 26 tasks.** Stationery sorting went 6.5%→49.0% (Table 5).
4. **Task 12 went 0%→37%.** The hammer stage reached 15 of 32 held-out layouts, up from none (§4.3).
5. **The gain holds on unseen layouts.** Validation 43.6%→61.7%; test 44.6%→60.6% (Table 4). [[+16.0 | success-rate points from refinement (§4.3)]]

<p class="rd-cap">Bars are success rates from Table 5 (five of 26 tasks shown).</p>

<p class="rd-take"><b>Refinement fixes the stage that breaks, and the fix generalizes.</b> Next: why not keep the agent in the loop?</p>

</article>

<article class="rd-page" id="online" data-part="Does it work?" data-draw="online" data-fast markdown>

<p class="rd-crumb"><b>Result 4</b> The paper's central bet: pay for reasoning once.</p>

## Isn't an agent acting live even better?

1. **Same model, two ways.** An online GPT-6 Astra agent controls the robot every test episode (§4.1).
2. **At the normal step budget it loses.** 25.6% for the online agent, 61.5% for frozen programs (Full channel, §4.4).
3. **It needs ten times the steps.** It reaches 61.5% only at 10× budget, with 33.7M tokens per episode (§4.4).
4. **Development is paid once.** Median 427M + 214M tokens per task, then zero per episode (App. C).
5. **Cheaper over the benchmark too.** All 26 tasks cost under a third of the online agent's 5,200 episodes (§4.4). [[2.4× | success at the same step budget (§4.4)]]

<p class="rd-cap">Numbers from §4.4 and App. C. The online agent's 25.6% is on its 78 report episodes.</p>

<p class="rd-take"><b>Moving reasoning from test time to development wins on success and cost.</b> 🧠 Like distilling a big model once instead of running it per utterance.</p>

</article>

<article class="rd-page" id="dexjoco" data-part="Does it work?" data-draw="dexjoco" markdown>

<p class="rd-crumb"><b>Result 5</b> Repeats pages 13–16 on a different simulator and hand.</p>

## Does it work on another benchmark?

1. **DexJoCo changes everything.** MuJoCo instead of Isaac Lab, the 16-DoF Allegro hand, and no stage counts (§4.5).
2. **Best trained policy: 40.3%.** That's \(\pi_{0.5}\) under full randomization (Table 2).
3. **PyRUA-Dex: 81.0%.** It beats the best trained policy on all 11 tasks (§4.5).
4. **The online agent nearly ties.** 78.2% at the step budget, but 7.5M tokens per episode (§4.5). [[81.0% | rand-full success (Table 2)]]

<p class="rd-cap">Success rates under rand-full from Table 2.</p>

<p class="rd-take"><b>With success as its only feedback, the method still leads.</b> Next: where it loses.</p>

</article>

<article class="rd-page" id="limits" data-part="Your move" data-draw="limits" markdown>

<p class="rd-crumb"><b>Your move 1</b> The other side of pages 13–17.</p>

## Where do programs still lose?

1. **Sustained contact is the weak spot.** Trained policies lead on the frying pan, the hand-to-hand pour and the jigsaw (§6).
2. **Three tasks almost never succeed.** Each has a stage no agent solved: pan 2.5%, pour 0%, jigsaw 0% (Table 5).
3. **Simulated touch is coarse.** Bench2Dex tactile maps respond only on flat faces square to the pad (§6).
4. **Refinement can't create a stage.** It strengthens stages that already hold sometimes (§6). [[11 of 26 | tasks where a trained policy leads (§4.2)]]

<p class="rd-cap">Success rates are from Table 5.</p>

<p class="rd-take bad"><b>Explicit thresholds struggle where force and slip decide the task.</b></p>

</article>

<article class="rd-page" id="review" data-part="Your move" data-draw="review" markdown>

<p class="rd-crumb"><b>Your move 2</b> 🧠 Our questions for the authors.</p>

## What would a careful reviewer question?

1. **🧠 Is the comparison fair on effort?** Trained policies used 1.3K demos; agents used about 18B tokens and no limit on time (App. A, C).
2. **🧠 Was the test set really untouched?** Agents saw stage counts on training layouts, so goals were written to resist shortcuts (App. B).
3. **🧠 Real-robot reliability isn't measured on hardware.** Table 3 counts layouts in simulation (§6).
4. **🧠 Can anyone reproduce it?** The code isn't released yet, and GPT-6 Astra is a closed model.

<p class="rd-cap">Our questions. Facts from App. A–C, §6 and the repo README (commit 4399010).</p>

<p class="rd-take"><b>Strong results, but compute, hardware trials and code remain open.</b></p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> 🧠 Our pick of goal: a new manipulation task, with no demos yet.</p>

## Should you have agents write the program instead of collecting demos?

1. **Yes, if geometry and order decide it.** Piano melody reached 99.5%, against 32.0% for the best trained policy (§4.2).
2. **Budget the tokens.** Median 641M tokens and 36 agent hours per task, then free forever (App. C).
3. **You need a good simulator.** Hands must be system-identified; lag-based touch depends on it (App. D.1).
4. **Not for force-heavy contact.** Pours, pans and puzzles still favour trained policies (§6).
5. **🧠 Our verdict: a strong first try.** Use it for staged, precise tasks; add a learned controller for contact phases (§6).

<p class="rd-cap">Our verdict. Numbers from §4.2 and App. C (427M + 214M tokens, 21.6 + 14.8 hours).</p>

<p class="rd-take"><b>For precise, staged tasks, agent-written programs are worth trying first.</b></p>

</article>

<article class="rd-page" id="check-bottleneck" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From pages 3 and 10.</p>

## A program's stages succeed at 95%, 90%, 40% and 85%. Which fix helps most?

- [ ] Raise the 95% stage, since it runs first and gates the rest
- [x] Raise the 40% stage, since a point there is worth the most
- [ ] Double the step budget, since failures come from running out of steps

<p class="rd-take"><b>The weakest stage.</b> \(\partial \log \mathrm{SR}/\partial r_k = 1/r_k\), so the 40% stage has the most leverage (§3.1). Only 2% of failed runs ran out of steps (§4.3).</p>

</article>

<article class="rd-page" id="check-validation" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From pages 4 and 11.</p>

## What decides whether a refined program replaces the current one?

- [ ] Its score on the benchmark's test layouts
- [ ] Its stage counts on the agent's training layouts
- [x] Being no worse on 32 validation layouts no agent has seen

<p class="rd-take"><b>The validation gate.</b> Test layouts decide nothing, and training layouts are what the agent tuned on (§3.1, App. A).</p>

</article>

<article class="rd-page" id="check-online" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From page 16.</p>

## Why do frozen programs beat the online agent at the same step budget?

- [ ] They use a stronger language model
- [ ] They were trained on the benchmark's demonstrations
- [x] Reasoning happened during development, so test episodes spend no steps or tokens thinking

<p class="rd-take"><b>Same model, different timing.</b> Both use GPT-6 Astra; the online agent needs 10× the steps to reach 61.5% (§4.4).</p>

</article>

<article class="rd-page" id="check-flaw" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From pages 12 and 19.</p>

## Which claim does the paper NOT support?

- [ ] Identified hands track real joints to within 0.12–0.18°
- [x] The frozen programs succeed on most real-robot trials
- [ ] Validation completions rose from 119 to 168 of 192 in simulation

<p class="rd-take"><b>Hardware reliability isn't measured.</b> The robot runs are shown, but success is counted in the calibrated simulation (§6).</p>

</article>
