---
title: "Audio for ML"
paper_title: "Audio-For-ML: notebooks and a wiki from sinusoids to MFCCs (GitHub repo, no paper)"
authors: ["Siddharth Lalwani (ZoroZoro95)"]
year: 2026
venue: "GitHub repository: Jupyter notebooks, a wiki and a small Mini Audio Analyzer project; not a paper"
source: model-release
source_id: "audio-for-ml"
sources:
  - {label: "Repository", url: "https://github.com/ZoroZoro95/Audio-For-ML/tree/b7bae079b0857373f54d81722c133b2b25415afe", note: "read at commit b7bae07 (2026-10-19); pointers like (§Matching_freq) name a notebook, (§wiki DFT) a wiki page"}
code: {url: "https://github.com/ZoroZoro95/Audio-For-ML", license: "no license file in the repo", note: "notebooks re-run by us with librosa 1.1.0 where a number was not printed; the AudioFiles clips are not in the repo, so those pages use synthetic stand-ins"}
paper_type: survey
hook: "Every speech model starts by turning a list of numbers into a picture. Here is every step of that picture, from one sine wave to an MFCC, with the arithmetic you can move."
big_idea: "Audio is a list of samples; multiplying it by test waves and summing gives a spectrum, slicing it into windowed frames gives a spectrogram, and warping, logging and compressing that spectrogram gives the log-mel and MFCC features models read, with sampling rate, windows and hop deciding what survives."
goal: "Build and debug the audio front end (resampling, STFT, log-mel) of a 16 kHz speech model, and know why each setting is what it is."
difficulty: 2
difficulty_note: "Home turf (spectrograms, mels), but taken all the way down: complex test waves, DFT by hand, leakage, aliasing and the DCT, each on its own page with live arithmetic. No paper: pointers name the repo's notebooks and wiki pages."
date_added: 2026-12-14
tags: [Audio, Speech, Theory]
description: "Every speech model starts by turning a list of numbers into a picture. Here is every step of that picture, from one sine wave to an MFCC, with the arithmetic you can move."
---

<article class="rd-page" id="samples" data-part="Waves" data-draw="samples" markdown>

<p class="rd-crumb"><b>Waves 1</b> Start here. No paper: pointers like (§sinosuids) name a notebook in the repo.</p>

## What is a digital audio signal, really?

1. **Sound is pressure changing over time.** A microphone turns it into a voltage that rises and falls. The smooth teal curve is that voltage.
2. **Sampling keeps one number per tick.** At 1,000 samples per second, one tick is 1 ms. Move the slider to sample faster or slower.
3. **The array carries no clock.** Sample n means time n / fs. The repo builds time as `np.arange(N) / sample_rate` (§sinosuids).
4. **Real clips are long arrays.** A 30-second Debussy clip at 22,050 Hz holds 661,500 samples (§AmpEnvelope). [[661,500 | samples in 30 s at 22,050 Hz]]

<p class="rd-cap">The 5 Hz wave and the sample rates are illustrative, in the style of §sinosuids. The 661,500 and 22,050 are printed in §AmpEnvelope.</p>

<p class="rd-take"><b>Digital audio is a list of numbers plus one sample rate.</b> Everything in this lesson is arithmetic on that list.</p>

</article>

<article class="rd-page" id="sinusoid" data-part="Waves" data-draw="sinusoid" markdown>

<p class="rd-crumb"><b>Waves 2</b> Uses the sampled wave from page 1.</p>

## What do frequency, amplitude and phase each do to a sine?

1. **One formula, three knobs.** \(y(t) = A\sin(2\pi f t + \phi)\). The repo's first notebook plots exactly this (§sinosuids).
2. **Frequency sets cycles per second.** 8 Hz packs eight cycles into one second. Higher frequency sounds higher.
3. **Amplitude sets the height.** At A = 0.5 the wave swings between −0.5 and 0.5. Bigger swings sound louder.
4. **Phase slides the wave sideways.** The notebook uses \(\phi = \pi\), which flips the sine upside down. For one tone alone, your ear can't tell.
5. **Phase matters once tones mix.** Add a tone to its π-shifted twin and you get silence. The dashed line shows the sum. Page 9 returns to this.

<p class="rd-cap">Waves are computed live from the formula. The dashed grey wave is the reference: 5 Hz, A = 1, no phase.</p>

<p class="rd-take"><b>Frequency is how fast, amplitude is how big, phase is where it starts.</b> A spectrum must recover all three.</p>

</article>

<article class="rd-page" id="superposition" data-part="Waves" data-draw="superposition" data-fast markdown>

<p class="rd-crumb"><b>Waves 3</b> This three-tone wave is the running example for the Fourier chapters.</p>

## How do three pure tones become one messy wave?

1. **Take three tones.** 5 Hz at amplitude 1.0, 12 Hz at 0.6, 25 Hz at 0.3, sampled at 1 kHz for 1 s (§Matching_freq).
2. **Add them sample by sample.** At t = 0.1 s the tones read 0, 0.571 and 0. The sum there is 0.571.
3. **The sum hides the recipe.** Nothing in the blue curve says "5, 12, 25". The recipe is hidden, not lost.
4. **Fourier runs it backwards.** Any such wave splits back into sines (§wiki Sinusoids). The next chapter builds that machine.
5. 🧠 **Speech is the same, only richer.** A vowel is dozens of tones at multiples of the pitch. Step 5 draws one with a 120 Hz pitch.

<p class="rd-cap">Tones and amplitudes are from §Matching_freq; waves are computed live. The vowel-like wave on step 5 is illustrative.</p>

<p class="rd-take"><b>A complex wave is a sum of sines.</b> The hard part is reading the recipe back out.</p>

</article>

<article class="rd-page" id="convolution" data-part="Waves" data-draw="convolution" markdown>

<p class="rd-crumb"><b>Waves 4</b> A side road the repo takes before Fourier. Nothing earlier is needed.</p>

## What does convolving a signal with a filter do?

1. **Start tiny.** Signal [1, 2, 1], filter [1, 0.5] (§Convolutions).
2. **Flip the filter and slide it along.** At each shift, multiply the numbers that overlap, then add.
3. **Each output mixes neighbours.** Output 1 is 2 × 1 + 1 × 0.5 = 2.5.
4. **The output is longer.** 3 + 2 − 1 = 4 samples: [1, 2.5, 2, 0.5]. [[1, 2.5, 2, 0.5 | np.convolve, mode full]]
5. 🧠 **A Conv1d layer is this sum.** Strictly it skips the flip (a correlation). Its kernel is learned instead of chosen.

<p class="rd-cap">All numbers are from §Convolutions' printed output.</p>

<p class="rd-take"><b>Convolution is a sliding weighted sum.</b> Next: the same sum with a 1,601-tap filter makes an echo.</p>

</article>

<article class="rd-page" id="echo" data-part="Waves" data-draw="echo" markdown>

<p class="rd-crumb"><b>Waves 5</b> Uses the sliding sum from page 4.</p>

## How can one convolution add an echo?

1. **The filter is an impulse response.** It says what a single click turns into. Here: [1, 0, …, 0, 0.5] (§Convolutions).
2. **The 0.5 sits 100 ms later.** At 16 kHz, 0.1 s is 1,600 samples. So the filter has 1,601 taps.
3. **Convolving copies the input twice.** Once at full height, once 1,600 samples later at half height.
4. **The output grows.** The 0.5 s tone has 8,000 samples; 8,000 + 1,601 − 1 = 9,600, or 0.6 s. [[9,600 | output samples]]
5. **Here the copies line up.** 0.1 s holds exactly 44 cycles of 440 Hz. So peaks add, to 1.5.
6. 🧠 **Rooms do this with thousands of echoes.** Convolving clean speech with a measured room response is the standard reverb augmentation for ASR.

<p class="rd-cap">Settings (440 Hz, 16 kHz, 0.5 s, echo 0.5 at 100 ms) are from §Convolutions. The waves are drawn as envelopes, not every cycle.</p>

<p class="rd-take"><b>An impulse response fully describes a linear filter.</b> Convolve with it and you hear the room.</p>

</article>

<article class="rd-page" id="matching" data-part="The Fourier idea" data-draw="matching" data-fast markdown>

<p class="rd-crumb"><b>Fourier 1</b> Uses the three-tone wave from page 3.</p>

## How can you tell if 12 Hz is hiding inside a wave?

1. **Make a test wave.** A pure 12 Hz sine, the same length as the signal (§Matching_freq).
2. **Multiply point by point.** Where both waves have the same sign, the product is positive. The shaded area is the product.
3. **Add up every product.** That one sum is the similarity score.
4. **A match scores big.** 12 Hz scores 300: the hidden 12 Hz part lines up with the test on every cycle. [[300 | score for a 12 Hz test]]
5. **A miss scores zero.** At 8 Hz the products cancel. The notebook prints 9.9e-14, which is zero plus rounding error.

<p class="rd-cap">Scores are computed live and match §Matching_freq's printout: 5 Hz 500, 8 Hz 0, 12 Hz 300, 18 Hz 0, 25 Hz 150.</p>

<p class="rd-take"><b>Multiply-and-sum is a frequency detector.</b> Next: run it for every test frequency.</p>

</article>

<article class="rd-page" id="scan" data-part="The Fourier idea" data-draw="scan" markdown>

<p class="rd-crumb"><b>Fourier 2</b> Uses the score from page 6.</p>

## What does scanning every test frequency reveal?

1. **Score every whole frequency, 1 to 40 Hz.** The notebook loops and keeps the absolute scores (§Matching_freq).
2. **Three spikes appear.** 5 Hz scores 500, 12 Hz 300, 25 Hz 150. Everything else is zero.
3. **The spikes follow the amplitudes.** 1.0 : 0.6 : 0.3 is the same ratio as 500 : 300 : 150.
4. **This plot is a spectrum.** It says how much of each frequency the wave holds. The FFT computes the same list, faster.

<p class="rd-cap">Scores are computed live with the notebook's sine test wave (§Matching_freq).</p>

<p class="rd-take"><b>The list of scores is the spectrum.</b> But why 500, and not 1?</p>

</article>

<article class="rd-page" id="half" data-part="The Fourier idea" data-draw="half" markdown>

<p class="rd-crumb"><b>Fourier 3</b> Explains the 500 on page 7.</p>

## Why does a matching tone score exactly A × N / 2?

1. **A match multiplies a sine by itself.** Each product is \(A\sin^2\), which is never negative.
2. **sin² averages one half.** \(\sin^2\theta = (1 - \cos 2\theta)/2\). The cosine part averages out to zero.
3. **So the sum is A × N / 2.** With N = 1,000 samples and A = 1: 500. With A = 0.6: 300 (§Matching_freq).
4. **Divide by N / 2 to read amplitude.** 300 × 2 / 1,000 = 0.6. Page 18 uses exactly this scaling.

<p class="rd-cap">The curve and the sums are computed live. Move the sliders: the sum is always A × N / 2.</p>

<p class="rd-take"><b>Raw scores grow with the signal's length.</b> Divide by N / 2 to get the amplitude back.</p>

</article>

<article class="rd-page" id="phase-miss" data-part="The Fourier idea" data-draw="phase-miss" markdown>

<p class="rd-crumb"><b>Fourier 4</b> Uses multiply-and-sum (page 6) and phase (page 2).</p>

## Why does a sine-only test miss a shifted wave?

1. **Shift a 5 Hz tone a quarter cycle.** \(\sin(2\pi 5t + \pi/2)\) is just a cosine (§fft_intuition).
2. **Test it with a sine.** Sine times cosine is positive half the time and negative half the time. Score: 0.
3. **Test it with a cosine.** Now the shapes match. Score: 500. [[0 vs 500 | sine test vs cosine test]]
4. **The tone was there all along.** A sine-only detector would report silence. We need a second test.

<p class="rd-cap">Scores are computed live; the notebook prints 1.4e-14 and 500.0 (§fft_intuition).</p>

<p class="rd-take"><b>One test wave sees only one phase.</b> Next: two tests together see them all.</p>

</article>

<article class="rd-page" id="two-tests" data-part="The Fourier idea" data-draw="two-tests" markdown>

<p class="rd-crumb"><b>Fourier 5</b> Fixes the blind spot from page 9.</p>

## How do a sine test and a cosine test recover any phase?

1. **Run both tests at four phases.** The notebook tries 0, π/4, π/2 and 3π/4 (§fft_intuition).
2. **The scores trade off.** At π/4 both read 353.55. At π/2 they read 0 and 500.
3. **Plot them as a point.** Sine score across, cosine score up. Move the phase slider: the point circles.
4. **The radius never changes.** \(\sqrt{353.55^2 + 353.55^2} = 500\), at every phase. That radius is the strength. [[500 | magnitude at every phase]]
5. **The angle is the phase.** Two numbers hold strength and timing together. A complex number is exactly two numbers.

<p class="rd-cap">The four marked points are §fft_intuition's printout; the moving point is computed live.</p>

<p class="rd-take"><b>Two tests make a point on a circle: radius is strength, angle is phase.</b> Next: one complex number does both tests.</p>

</article>

<article class="rd-page" id="euler" data-part="The Fourier idea" data-draw="euler" markdown>

<p class="rd-crumb"><b>Fourier 6</b> Packs page 10's two tests into one number.</p>

## How does one complex number run both tests?

1. **Euler's formula.** \(e^{-i\theta} = \cos\theta - i\sin\theta\) (§wiki Complex Numbers).
2. **Real part is the cosine test.** The imaginary part is minus the sine test. One complex product does both multiplications.
3. **As time runs, it spins.** \(e^{-i2\pi f t}\) turns clockwise f times per second. Drag the time slider.
4. **The notebook checks it.** `np.exp(-2j*np.pi*f*t)` against cos − i·sin: `np.allclose` prints True (§FourierCoefficient_manual).

<p class="rd-cap">The 1 Hz arrow and its traces are computed live from Euler's formula.</p>

<p class="rd-take"><b>A complex test wave is a cosine and a sine, spinning together.</b> Next: what multiplying by it does to a signal.</p>

</article>

<article class="rd-page" id="winding" data-part="The Fourier idea" data-draw="winding" markdown>

<p class="rd-crumb"><b>Fourier 7</b> Uses the spinning test wave from page 11.</p>

## What does wrapping a signal around a circle look like?

1. **Multiply the signal by the spinning arrow.** Each sample becomes a point: angle from the arrow, distance from the signal (§Complex Numbers notebook).
2. **Wrong speed: the shape balances.** At 1.6 turns per second the loops spread around the origin. Their centre of gravity (amber) sits near 0.
3. **Right speed: the shape tips over.** At 1 turn per second the peaks land on one side. The centre moves away.
4. **Scan the speed.** The right panel tracks the centre's distance. Peaks at 1, 2 and 3 Hz: the signal's three tones.
5. **Sum, don't average.** The centre times N is the Fourier coefficient. Its distance is strength; its angle is phase.

<p class="rd-cap">The signal is the notebook's sin(1 Hz) + sin(2 Hz) + sin(3 Hz), run for 4 s instead of its 1 s so the peaks are sharp; everything is computed live.</p>

<p class="rd-take"><b>The Fourier transform is the centre of gravity of a wrapped signal.</b> It leaves the origin only at matching speeds.</p>

</article>

<article class="rd-page" id="coefficient" data-part="The Fourier idea" data-draw="coefficient" markdown>

<p class="rd-crumb"><b>Fourier 8</b> One coefficient from page 12, computed in full.</p>

## What does one complex coefficient tell you?

1. **Score one bin by hand.** Signal: a 5 Hz sine with phase π/4, 1,000 samples. Test: \(e^{-i2\pi 5t}\) (§FourierCoefficient_manual).
2. **The sum is one complex number.** 353.55 − 353.55i.
3. **Its length is the strength.** |X| = 500, which is A × N / 2 again. [[500 | magnitude]]
4. **Its angle is the phase.** np.angle gives −0.785, or −π/4. The reference is a cosine: \(\sin(\theta + \pi/4) = \cos(\theta - \pi/4)\).
5. **A spectrum is N of these.** One complex number per frequency. The next chapter computes all of them.

<p class="rd-cap">All numbers are printed in §FourierCoefficient_manual.</p>

<p class="rd-take"><b>One complex number per frequency holds amplitude and phase.</b> np.abs and np.angle read them out.</p>

</article>

<article class="rd-page" id="dft-hand" data-part="DFT and FFT" data-draw="dft-hand" markdown>

<p class="rd-crumb"><b>DFT 1</b> Page 13's sum, written for samples instead of time.</p>

## How does the DFT compute one bin, sample by sample?

1. **The formula.** \(X[k] = \sum_n x[n]\,e^{-i2\pi kn/N}\) (§wiki DFT). Bin k tests k cycles per N samples.
2. **n = 0: the test value is 1.** x[0] = 1, so the product is 1. Running sum: 1.
3. **n = 1: the test value is −i.** But x[1] = 0, so nothing is added.
4. **n = 2: the test value is −1.** x[2] = −1, so the product is +1. Running sum: 2.
5. **n = 3 adds nothing either.** The bin is 2 + 0i, exactly as §Manual_DFT prints. [[2 + 0i | bin 1 of 1, 0, −1, 0]]

<p class="rd-cap">Signal and products are from §Manual_DFT's printed loop. The 1e-16 leftovers it shows are rounding.</p>

<p class="rd-take"><b>One bin is N multiplications and one sum.</b> Next: all N bins.</p>

</article>

<article class="rd-page" id="dft-all" data-part="DFT and FFT" data-draw="dft-all" markdown>

<p class="rd-crumb"><b>DFT 2</b> Repeats page 14 for every k.</p>

## What do all four bins of a 4-sample DFT say?

1. **Loop over k as well.** N bins times N samples: N² products (§Manual_DFT).
2. **Bin 0 is the sum.** Its test wave is constant 1. 1 + 0 − 1 + 0 = 0: no offset.
3. **Bin 1 finds the wave.** [1, 0, −1, 0] is one cycle per 4 samples. Score 2.
4. **Bin 2 is the fastest wave.** It alternates +1, −1. Score 0.
5. **Bin 3 mirrors bin 1.** For real signals, X[N−k] is the conjugate of X[k]. The result [0, 2, 0, 2] matches np.fft.fft. [[0, 2, 0, 2 | the whole spectrum]]

<p class="rd-cap">The grid shows the real part of each test value; the result is §Manual_DFT's output.</p>

<p class="rd-take"><b>The DFT is a matrix of test waves times the signal.</b> Next: which hertz each row means.</p>

</article>

<article class="rd-page" id="bins" data-part="DFT and FFT" data-draw="bins" markdown>

<p class="rd-crumb"><b>DFT 3</b> Puts hertz on page 15's bins.</p>

## Which frequency in hertz does bin k stand for?

1. **Bin k means k cycles per window.** A window of N samples lasts N / fs seconds.
2. **So bin k sits at k·fs/N hertz.** The spacing is Δf = fs / N (§fft_intuition).
3. **One second at 1 kHz: 1 Hz bins.** X[5] is 5 Hz and X[12] is 12 Hz.
4. **rfft keeps 0 Hz up to fs / 2.** That is N/2 + 1 = 501 bins (§FFT_python). [[501 | rfft bins for N = 1,000]]
5. **Speech frames have coarser bins.** 2,048 samples at 16 kHz: 7.8125 Hz apart, 1,025 bins. Flip the toggles.

<p class="rd-cap">Bin counts and spacings are computed live; the 501 and 1 Hz match §FFT_python.</p>

<p class="rd-take"><b>Δf = fs / N: more samples, finer bins.</b> Next: why fft also returns negative frequencies.</p>

</article>

<article class="rd-page" id="two-sided" data-part="DFT and FFT" data-draw="two-sided" markdown>

<p class="rd-crumb"><b>DFT 4</b> Uses bin frequencies from page 16.</p>

## Why does np.fft.fft return negative frequencies?

1. **fft returns all N = 1,000 coefficients.** fftfreq labels them 0, 1, …, 499, then −500, …, −1 (§FFT_python).
2. **A real sine is two spinning arrows.** \(\sin\theta = (e^{i\theta} - e^{-i\theta})/2i\). One spins each way.
3. **So each tone appears twice.** The 5 Hz tone peaks at +5 and −5 Hz, each 500 tall.
4. **For real audio the halves mirror.** The negative half holds no new information. Keep 0 up to fs / 2.

<p class="rd-cap">Signal from §FFT_python: 1.0 × 5 Hz + 0.5 × 12 Hz, 1 kHz, 1 s. Peak heights are A × N / 2.</p>

<p class="rd-take"><b>Real signals have mirror-image spectra.</b> rfft simply skips the mirror.</p>

</article>

<article class="rd-page" id="scaling" data-part="DFT and FFT" data-draw="scaling" markdown>

<p class="rd-crumb"><b>DFT 5</b> Uses A × N / 2 (page 8) and the mirror (page 17).</p>

## Why is the 5 Hz peak 500 and not 1?

1. **Raw peaks scale with N.** The tones are 1.0 and 0.5. The raw peaks are 500 and 250 (§FFT_python).
2. **Divide by N.** Now 0.5 and 0.25: half of each tone sits in its mirror bin.
3. **Double the interior bins.** Folding −f onto +f gives 1.0 and 0.5. [[1.0 and 0.5 | recovered amplitudes]]
4. **Don't double DC or Nyquist.** They have no mirror twin. Hence `amplitude[1:-1] *= 2` (§FFT_python).

<p class="rd-cap">Peaks are computed live from the §FFT_python signal; the notebook prints 1.0 and 0.5000000000000001.</p>

<p class="rd-take"><b>Amplitude = 2|X[k]| / N, except at 0 Hz and Nyquist.</b> Windows change the divisor (page 23).</p>

</article>

<article class="rd-page" id="fft-speed" data-part="DFT and FFT" data-draw="fft-speed" markdown>

<p class="rd-crumb"><b>DFT 6</b> Same answer as page 15, much faster.</p>

## How much faster is the FFT than a direct DFT?

1. **The direct DFT costs N² products.** For 1,000 samples, that's a million (§wiki FFT).
2. **Split the samples into evens and odds.** Each half is a DFT of half the size. Combining them costs about N steps.
3. **Split again, log₂N times.** The total is about N × log₂N.
4. **The gap explodes with N.** One 2,048-sample frame: 4.2 million products directly, 22,528 by FFT. [[186× | fewer products at N = 2,048]]

<p class="rd-cap">Operation counts are computed live from N² and N log₂N; constant factors are ignored.</p>

<p class="rd-take"><b>The FFT computes the exact DFT in N log N.</b> That is why spectrograms are cheap.</p>

</article>

<article class="rd-page" id="leakage" data-part="Leakage and windows" data-draw="leakage" data-fast markdown>

<p class="rd-crumb"><b>Leakage 1</b> Uses 1 Hz bins (page 16) and scaling (page 18).</p>

## What happens to a 5.5 Hz tone in 1 Hz bins?

1. **5 Hz lands on a bin.** One second at 1 kHz gives 1 Hz bins. The tone gives one clean spike of 1.0 (§spectral_leakage).
2. **5.5 Hz falls between bins.** No test wave matches it, so no bin gets the full amplitude.
3. **The energy smears out.** Bins 5 and 6 read 0.67 and 0.61. Even 0 Hz reads 0.12. [[0.667 | tallest bin; true amplitude 1.0]]
4. **This is spectral leakage.** The sound is still one 5.5 Hz tone. The smear comes from the finite window.

<p class="rd-cap">Spectra are computed live; values match our rerun of §spectral_leakage. Drag the slider to any frequency.</p>

<p class="rd-take"><b>Off-bin tones leak into every bin.</b> Next: where the leak comes from.</p>

</article>

<article class="rd-page" id="seam" data-part="Leakage and windows" data-draw="seam" markdown>

<p class="rd-crumb"><b>Leakage 2</b> Explains page 20's smear.</p>

## Why does an off-bin tone leak?

1. **The DFT treats the window as one loop.** It assumes the 1-second clip repeats forever (§wiki Spectral Leakage).
2. **5 Hz loops cleanly.** Five whole cycles end where they began. The seam is invisible.
3. **5.5 Hz leaves a cliff.** It ends mid-cycle, then the loop restarts. The jump is a sharp new feature.
4. **Sharp jumps need many frequencies.** Building a cliff out of sines takes a wide spread. That spread is the leakage.

<p class="rd-cap">Three copies of the same 1-second window are drawn end to end; the amber marks are the seams.</p>

<p class="rd-take"><b>Leakage is the price of a seam.</b> Remove the seam and most leakage goes.</p>

</article>

<article class="rd-page" id="hann" data-part="Leakage and windows" data-draw="hann" markdown>

<p class="rd-crumb"><b>Leakage 3</b> Removes page 21's seam.</p>

## What does a Hann window fix, and what does it cost?

1. **Taper both ends to zero.** Multiply by \(0.5 - 0.5\cos(2\pi n/(N-1))\): np.hanning (§spectral_leakage).
2. **The cliff disappears.** Both ends are 0, so the loop has no jump.
3. **Far bins go quiet.** 0 Hz drops from 0.116 to 0.004. 11 Hz drops from 0.039 to 0.002.
4. **The peak gets wider.** Bins 5 and 6 both read 0.85; bins 4 and 7 read 0.17. A wide main lobe blurs close tones.
5. **Every spectrogram frame uses one.** Real tones never sit on exact bins. librosa's STFT applies Hann by default.

<p class="rd-cap">Spectra are computed live with gain correction (page 23); numbers match our rerun of §spectral_leakage.</p>

<p class="rd-take"><b>A window trades a wider peak for much lower leakage.</b> Almost always worth it.</p>

</article>

<article class="rd-page" id="window-gain" data-part="Leakage and windows" data-draw="window-gain" markdown>

<p class="rd-crumb"><b>Leakage 4</b> Fixes the scaling from page 18 for windowed frames.</p>

## Why does a windowed peak come out half as tall?

1. **The window shrinks the signal.** Hann's average height is 0.5, its coherent gain (§spectral_leakage).
2. **So 2|X| / N reads half.** A 1.0 tone on a bin reads 0.4995 after Hann.
3. **Divide by the window's sum instead.** Σw = 499.5 for N = 1,000. Amplitude = 2|X| / Σw = 1.0. [[499.5 | sum of a 1,000-point Hann]]
4. 💻 **The analyzer project does this.** compute_spectrum_amplitude takes a normalization_factor for windowed signals (§Mini Audio Analyzer).

<p class="rd-cap">Bars are computed live from a 5 Hz tone of amplitude 1.0; the dashed line is Hann's mean.</p>

<p class="rd-take"><b>After windowing, divide by Σw, not N.</b> Spectrograms usually skip this, since dB with ref=max cancels it.</p>

</article>

<article class="rd-page" id="zeropad" data-part="Leakage and windows" data-draw="zeropad" markdown>

<p class="rd-crumb"><b>Leakage 5</b> Uses Δf = fs / N from page 16.</p>

## Does zero-padding give you finer frequency resolution?

1. **A 25 ms frame of 440 Hz.** At 16 kHz that is 400 samples (§Zero_padding_and_FFT_size).
2. **Without padding, bins are 40 Hz apart.** 16,000 / 400 = 40. The peak bin reads 440 Hz.
3. **Pad with zeros to 2,048.** Bins are now 7.8125 Hz apart. The curve looks smooth.
4. **The peak moved to 437.5 Hz.** Padding added no information. It sampled the same blurry curve more finely. [[437.5 Hz | peak bin after padding]]
5. **True resolution comes from duration.** Tones closer than about 1 / 0.025 s = 40 Hz still blur. Only a longer frame separates them.

<p class="rd-cap">Spectra are computed live. 40 Hz, 7.8125 Hz, 440 and 437.5 Hz are printed in §Zero_padding_and_FFT_size.</p>

<p class="rd-take"><b>Zero-padding interpolates; it never resolves.</b> Longer frames resolve, at a cost in time (page 28).</p>

</article>

<article class="rd-page" id="fft-blind" data-part="Time and frequency" data-draw="fft-blind" markdown>

<p class="rd-crumb"><b>STFT 1</b> Uses the one-sided spectrum from page 18.</p>

## Why can't one FFT tell you when a tone played?

1. **A clip that changes.** 100 Hz for the first second, then 300 Hz, at 1 kHz (§STFT_manual).
2. **One FFT over both seconds.** Two peaks, at 100 and 300 Hz, each about half height.
3. **Swap the order.** 300 Hz first, then 100 Hz. The magnitude spectrum is identical.
4. **Timing hid in the phase.** Swapping halves is a circular shift, and shifts change only phase. Magnitudes can't say what came first.

<p class="rd-cap">Spectra are computed live from the §STFT_manual signal (2,000 samples, 0.5 Hz bins).</p>

<p class="rd-take"><b>A whole-clip spectrum says what, never when.</b> Next: spectra of short slices.</p>

</article>

<article class="rd-page" id="stft" data-part="Time and frequency" data-draw="stft" data-fast markdown>

<p class="rd-crumb"><b>STFT 2</b> Uses windows (page 22) on page 25's clip.</p>

## How does the STFT turn a signal into a spectrogram?

1. **Cut a 256-sample frame.** At 1 kHz that is 256 ms (§STFT_manual).
2. **Taper it with Hann.** Page 22's window, applied to every frame.
3. **FFT the frame.** rfft gives 129 magnitudes from 0 to 500 Hz, 3.9 Hz apart.
4. **Hop 128 samples and repeat.** Frames overlap by half. The loop yields 14 frames.
5. **Stack the frames side by side.** Columns are time, rows are frequency. That image is the spectrogram. [[129 × 14 | bins × frames]]

<p class="rd-cap">The spectrogram is our rerun of §STFT_manual's loop (frame 256, hop 128, Hann); its shape matches the notebook's print.</p>

<p class="rd-take"><b>A spectrogram is a row of windowed FFTs.</b> Now we can see the switch at 1 s.</p>

</article>

<article class="rd-page" id="frame-times" data-part="Time and frequency" data-draw="frame-times" markdown>

<p class="rd-crumb"><b>STFT 3</b> Puts clock times on page 26's columns.</p>

## Where exactly does each frame sit in time?

1. **Frames start every hop.** Frame m starts at sample 128m, which is 0.128m seconds.
2. **The last frame must fit.** Starts run 0, 128, …, 1,664. The next would end past 2,000 samples.
3. **The tail is dropped.** Samples 1,920 to 1,999 are never analysed by the manual loop (§STFT_manual).
4. **librosa pads instead.** With center=True it pads n_fft/2 on each side. Frames centre on 0, hop, 2 × hop, and so on.
5. **That gives 1 + ⌊N / hop⌋ frames.** Our 2 s clip at 16 kHz, hop 512: 1 + 62 = 63 frames (§mel_spectrogram). [[63 | frames in librosa's 2-second spectrogram]]

<p class="rd-cap">Frame positions are computed live. The 63 is printed in §mel_spectrogram as the shape (80, 63).</p>

<p class="rd-take"><b>Know whether your frames are centred.</b> It shifts every timestamp by half a frame.</p>

</article>

<article class="rd-page" id="tradeoff" data-part="Time and frequency" data-draw="tradeoff" markdown>

<p class="rd-crumb"><b>STFT 4</b> Uses Δf = fs / N (page 16) for whole frames.</p>

## Why can't a spectrogram be sharp in both time and frequency?

1. **Frame length sets bin spacing.** Δf = fs / N. Longer frames give finer bins.
2. **Frame length also sets time blur.** An event anywhere in the frame fills the whole column.
3. **Short frames: sharp time, blurry pitch.** 256 samples at 16 kHz is 16 ms with 62.5 Hz bins. The click is sharp; the two tones merge.
4. **Long frames: sharp pitch, smeared time.** 2,048 samples is 128 ms with 7.8 Hz bins (§wiki Window vs Hop). The tones split; the click smears.
5. **The product is fixed.** Δt × Δf = 1 for every N. You choose where to spend it.

<p class="rd-cap">The test clip (400 and 450 Hz tones plus a click at 0.25 s) is ours; spectrograms are computed live with hop N/4.</p>

<p class="rd-take"><b>Window length buys frequency detail with time detail.</b> There is no free setting.</p>

</article>

<article class="rd-page" id="hop" data-part="Time and frequency" data-draw="hop" markdown>

<p class="rd-crumb"><b>STFT 5</b> The other STFT knob, after page 28's window.</p>

## What does the hop length control?

1. **Hop is the stride between frames.** It sets frames per second: fs / hop.
2. **Overlap is 1 − hop / N.** A 2,048 frame with hop 512 overlaps 75% (§wiki Window vs Hop).
3. **Smaller hops give smoother tracks.** More columns, same blur per column. Cost grows in step.
4. **Hops longer than the frame leave gaps.** Samples between frames are never seen.

<p class="rd-cap">Frames are drawn live for 0.5 s at 16 kHz with a 2,048-sample window.</p>

<p class="rd-take"><b>Hop sets the frame rate; window sets the blur.</b> They are separate choices.</p>

</article>

<article class="rd-page" id="speech-frames" data-part="Time and frequency" data-draw="speech-frames" markdown>

<p class="rd-crumb"><b>STFT 6</b> Puts pages 28 and 29 in milliseconds.</p>

## What window and hop do speech models actually use?

1. 🧠 **Think in milliseconds.** Speech sounds change every 10 to 30 ms. A stop burst lasts a few ms.
2. **The repo's notebooks use 128 ms frames.** n_fft 2,048, hop 512 at 16 kHz: 128 ms and 32 ms (§mel_spectrogram).
3. **Whisper uses 25 ms and 10 ms.** A 400-sample window, a 160-sample hop, 80 mels; found by us in the Whisper paper.
4. **That gives 100 frames per second.** A 30 s window becomes 3,000 frames. [[100 / s | frames at a 10 ms hop]]
5. 🧠 **The repo's settings suit music better.** 128 ms frames resolve pitch finely but smear short consonants.

<p class="rd-cap">Frame lengths are arithmetic from each setting. The Whisper settings are from its paper (§2.2 there), not from this repo.</p>

<p class="rd-take"><b>Speech front ends use 25 ms windows and 10 ms hops.</b> Notebook defaults are not speech defaults.</p>

</article>

<article class="rd-page" id="nyquist" data-part="Sampling" data-draw="nyquist" markdown>

<p class="rd-crumb"><b>Sampling 1</b> Back to page 1's samples, now pushed to the limit.</p>

## How many samples does one cycle need?

1. **Samples per cycle is fs / f.** At 1 kHz, a 200 Hz tone gets 5 samples per cycle (§Aliasing).
2. **The ceiling is fs / 2.** That's the Nyquist frequency: 500 Hz here, 8 kHz for 16 kHz audio.
3. **Exactly two per cycle can fail.** 500 Hz sampled at 1 kHz is sin(πn) = 0 at every sample. Silence. [[0, 0, 0, … | 500 Hz sampled at 1 kHz]]
4. **So keep a margin.** fs > 2 × f_max, strictly (§Resampling_and_AntiAliasing_Filter).

<p class="rd-cap">The wave and its samples are computed live; the 200 Hz and 500 Hz cases are from the notebooks.</p>

<p class="rd-take"><b>You need more than two samples per cycle.</b> Next: what happens with fewer.</p>

</article>

<article class="rd-page" id="alias" data-part="Sampling" data-draw="alias" data-fast markdown>

<p class="rd-crumb"><b>Sampling 2</b> Breaks page 31's rule on purpose.</p>

## Where does a 700 Hz tone go when sampled at 1 kHz?

1. **700 Hz is above Nyquist.** fs = 1,000 Hz, so the ceiling is 500 Hz (§Aliasing).
2. **Its samples fit a 300 Hz tone.** The amber 300 Hz curve passes through every dot, flipped in sign.
3. **The FFT reports 300 Hz.** The notebook's peak bin reads exactly 300.0. [[300 Hz | what a 700 Hz tone looks like]]
4. **Nothing downstream can undo it.** The samples hold no hint of 700. Aliasing must be stopped before sampling.

<p class="rd-cap">Curves and dots are computed live; the 300.0 is printed in §Aliasing.</p>

<p class="rd-take"><b>Too-high tones don't vanish; they disguise themselves as low ones.</b></p>

</article>

<article class="rd-page" id="alias-rule" data-part="Sampling" data-draw="alias-rule" markdown>

<p class="rd-crumb"><b>Sampling 3</b> Generalises page 32.</p>

## How do you predict any alias frequency?

1. **Frequencies repeat every fs.** After sampling, f and f ± k × fs give identical samples (§wiki Resampling).
2. **Fold at Nyquist.** Above fs/2, reflect downward: 700 is 200 above 500, so it lands 200 below, at 300.
3. **The formula.** \(f_{alias} = |f - k f_s|\), with k chosen to land in [0, fs/2]. 1,300 Hz becomes 300 Hz too.
4. **Sweep a tone upward.** The observed frequency zigzags between 0 and Nyquist. Move the slider.

<p class="rd-cap">The zigzag is computed live for fs = 1 kHz; 700 → 300 and 1,300 → 300 are from §Aliasing.</p>

<p class="rd-take"><b>Sampling folds the frequency axis at fs/2, like a concertina.</b></p>

</article>

<article class="rd-page" id="downsample" data-part="Sampling" data-draw="downsample" markdown>

<p class="rd-crumb"><b>Sampling 4</b> Applies page 33's fold to resampling.</p>

## What goes wrong with signal[::3]?

1. **48 to 16 kHz keeps every third sample.** 48,000 samples become 16,000 (§Resampling_and_AntiAliasing_Filter).
2. **The new Nyquist is 8 kHz.** The clip holds 3 kHz and 10 kHz tones. 10 kHz no longer fits.
3. **Slicing folds it to 6 kHz.** 16 − 10 = 6. Our rerun shows a full-height 6 kHz peak.
4. **librosa.resample filters first.** It removes content above 8 kHz, then decimates. The 6 kHz ghost drops to 0.00005. [[−85 dB | alias left by librosa.resample]]
5. 🧠 **Mixed-rate datasets need this.** Corpora mix 44.1, 48 and 16 kHz files. Resample all of them with a filtered resampler.

<p class="rd-cap">Spectrum heights are from our rerun of the notebook's cells (amplitude 1.0 vs 5.4e-5 at 6 kHz).</p>

<p class="rd-take"><b>Low-pass first, then drop samples.</b> Slicing alone invents tones.</p>

</article>

<article class="rd-page" id="upsample" data-part="Sampling" data-draw="upsample" markdown>

<p class="rd-crumb"><b>Sampling 5</b> The reverse of page 34.</p>

## Does upsampling add any new detail?

1. **16 to 48 kHz needs new samples.** Two in every three must be invented (§wiki Resampling).
2. **Interpolation guesses them.** 1, ?, 3, ?, 5 becomes 1, 2, 3, 4, 5 with straight lines.
3. **Nothing above the old Nyquist appears.** The 16 kHz file had nothing above 8 kHz. The 48 kHz copy still has nothing there.
4. 🧠 **Filling that band is a learning problem.** A model must predict plausible 8–24 kHz content. That task is audio super-resolution.

<p class="rd-cap">The 1, 3, 5 example is from §wiki Resampling. The spectrum bands are a sketch, not measured.</p>

<p class="rd-take"><b>Upsampling adds samples, not information.</b> Only a model can add plausible highs.</p>

</article>

<article class="rd-page" id="framing" data-part="Time-domain features" data-draw="framing" markdown>

<p class="rd-crumb"><b>Features 1</b> Same frames as the STFT (page 26), without the FFT.</p>

## How are frame-level features laid out?

1. **Cut overlapping frames.** 1,024 samples each, hop 512 (§AmpEnvelope).
2. **Each frame becomes one number.** A feature maps 1,024 samples to one value.
3. **30 s at 22,050 Hz gives 1,292 values.** A frame starts every 512 samples: ⌈661,500 / 512⌉ = 1,292. [[1,292 | values for a 30 s clip]]
4. **frames_to_time puts them on a clock.** Frame m sits at m × 512 / 22,050 s, about 23 ms apart.

<p class="rd-cap">The 1,292 is printed in §AmpEnvelope; the waveform here is illustrative.</p>

<p class="rd-take"><b>A time-domain feature is one number per frame.</b> Next three pages: which number.</p>

</article>

<article class="rd-page" id="amp-env" data-part="Time-domain features" data-draw="amp-env" markdown>

<p class="rd-crumb"><b>Features 2</b> Uses page 36's frames.</p>

## What does the amplitude envelope measure?

1. **Take the biggest sample in each frame.** AE = max |x| over the frame (§wiki Time-Domain Features).
2. **It traces the outline.** Drawn over the wave, it hugs the peaks.
3. **It jumps at onsets.** A note's attack lifts it at once. That is why onset detectors use it.
4. **One outlier rules it.** A single click at 0.45 s sets its whole frame.
5. 💻 **The notebook drops the absolute value.** It takes max(frame), not max(|frame|). Toggle to see it under-read (§AmpEnvelope).

<p class="rd-cap">The two notes and the click are synthetic; AE is computed live with frame 1,024 and hop 512 at 22,050 Hz.</p>

<p class="rd-take"><b>AE is the per-frame peak.</b> Good for onsets, fragile to clicks.</p>

</article>

<article class="rd-page" id="rms" data-part="Time-domain features" data-draw="rms" markdown>

<p class="rd-crumb"><b>Features 3</b> Compares with page 37's envelope.</p>

## Why is RMS a better loudness measure than the peak?

1. **Square, average, then square-root.** \(\sqrt{\tfrac1K \sum x^2}\) over each frame (§RMSandZCR).
2. **Every sample counts.** The click barely moves RMS, while AE jumps to its height.
3. **For a sine, RMS is A / √2.** A 0.5 tone gives 0.354. Our librosa rerun prints 0.352: frames hold partial cycles.
4. **The manual loop differs slightly.** librosa pads to centre frames; the loop doesn't. The notebook shows differences near 0.018 (§RMSandZCR).

<p class="rd-cap">Same synthetic clip as page 37; RMS and AE are computed live.</p>

<p class="rd-take"><b>RMS measures energy, not the loudest moment.</b> It tracks perceived loudness better.</p>

</article>

<article class="rd-page" id="zcr" data-part="Time-domain features" data-draw="zcr" markdown>

<p class="rd-crumb"><b>Features 4</b> A third per-frame number, after pages 37 and 38.</p>

## What does the zero-crossing rate tell apart?

1. **Count sign flips per sample.** [0.2, 0.1, −0.3, −0.4, 0.5] flips twice in 5 samples: ZCR 0.4 (§RMSandZCR).
2. **A tone crosses twice per cycle.** 300 Hz at 16 kHz: 600 flips per second, so ZCR ≈ 0.0375.
3. **Noise flips constantly.** White noise changes sign about half the time. Our rerun gives 0.52. [[0.037 vs 0.52 | tone vs noise]]
4. 🧠 **Speech alternates between both.** Vowels are low; "s" and "sh" are high. It is a crude voiced/unvoiced detector.

<p class="rd-cap">Tone and seeded noise are ours; ZCR is computed live on 1,024-sample frames.</p>

<p class="rd-take"><b>ZCR is a cheap stand-in for "how high or noisy is this frame".</b></p>

</article>

<article class="rd-page" id="power-mag" data-part="Spectrogram features" data-draw="power-mag" markdown>

<p class="rd-crumb"><b>Spectrogram 1</b> From here on, follow one 2 s clip: 300 Hz, then 700 Hz, at 16 kHz (§mel_spectrogram).</p>

## Is a power spectrogram different from a magnitude one?

1. **Magnitude is |X|; power is |X|².** Same STFT, one extra square (§powervsmagnitude_spec).
2. **Squaring stretches contrast.** With a 0.4 tone beside a 1.0 tone, magnitude reads 0.43 and power 0.19.
3. **In decibels they are identical.** amplitude_to_db uses 20·log10; power_to_db uses 10·log10. Both give −7.3 dB here.
4. **Match the function to the input.** Power fed to amplitude_to_db doubles every dB value. It fails silently.

<p class="rd-cap">Uses §powervsmagnitude_spec's signal (300 Hz + 0.4 × 900 Hz). Ratios are our rerun: 0.43, not 0.40, because 900 Hz sits between bins.</p>

<p class="rd-take"><b>Power and magnitude differ only until you take dB.</b> Then use the matching function.</p>

</article>

<article class="rd-page" id="decibels" data-part="Spectrogram features" data-draw="decibels" markdown>

<p class="rd-crumb"><b>Spectrogram 2</b> Uses 10·log10 from page 40.</p>

## Why do we look at spectrograms in decibels?

1. **Ears hear ratios.** Each doubling of power sounds like a similar step. A log scale matches that.
2. **dB = 10 log10(P / P_ref).** With ref=np.max, the loudest cell is 0 dB (§decibels).
3. **A 0.1 tone sits near −20 dB.** Amplitude 0.1 is power 0.01, and 10 log10(0.01) = −20. Our rerun reads −19.3.
4. **Linear plots hide quiet detail.** On a linear scale the 900 Hz line is 1% of the peak. In dB it is plainly visible.

<p class="rd-cap">Uses §decibels' signal (300 Hz + 0.1 × 900 Hz); one frame's spectrum is computed live.</p>

<p class="rd-take"><b>dB turns a 1% detail into a visible line.</b> Next: how far down to look.</p>

</article>

<article class="rd-page" id="top-db" data-part="Spectrogram features" data-draw="top-db" markdown>

<p class="rd-crumb"><b>Spectrogram 3</b> Clips page 41's dB scale.</p>

## What does top_db = 80 throw away?

1. **Silence heads to minus infinity.** log10(0) is undefined, and near-silent cells give huge negative values.
2. **top_db sets a floor.** Anything more than 80 dB below the maximum becomes −80 (§decibels).
3. **The printout proves it.** Maximum 0.0, minimum −80.0.
4. **Most cells sit on the floor.** In our rerun, 93% of the 1,025 × 63 cells are clipped. [[93% | cells at −80 dB]]
5. **The floor is a choice.** Lower it and quiet leakage disappears. Whisper also keeps 80 dB below the max, found by us in its code.

<p class="rd-cap">The image is our rerun of the running clip's dB spectrogram, 0–1 kHz shown; the slider re-clips it live.</p>

<p class="rd-take"><b>top_db fixes the dynamic range your model sees.</b> Pick it on purpose.</p>

</article>

<article class="rd-page" id="mel-scale" data-part="Spectrogram features" data-draw="mel-scale" data-fast markdown>

<p class="rd-crumb"><b>Spectrogram 4</b> Warps the frequency axis of page 42's image.</p>

## Why does the mel scale squash high frequencies?

1. **Ears hear pitch steps as ratios.** 100 → 200 Hz is a big jump; 7,000 → 7,100 Hz barely registers.
2. **Mel stretches lows and squeezes highs.** HTK formula: \(m = 2595\log_{10}(1 + f/700)\) (§freq_to_mel).
3. **Read the curve.** 1,000 Hz is about 1,000 mel. 8,000 Hz is only 2,840 mel. [[2,840 mel | for 8,000 Hz]]
4. **Above 1 kHz, octaves get similar room.** 2 → 4 kHz spans 625 mel; 4 → 8 kHz spans 694.
5. **librosa's default is Slaney, not HTK.** Linear below 1 kHz, logarithmic above. Same shape, different numbers.

<p class="rd-cap">Dots are §freq_to_mel's printed HTK values; the curve is the formula.</p>

<p class="rd-take"><b>Mel gives each octave roughly equal space, like hearing does.</b></p>

</article>

<article class="rd-page" id="fb-toy" data-part="Spectrogram features" data-draw="fb-toy" markdown>

<p class="rd-crumb"><b>Spectrogram 5</b> Puts page 43's warp into a matrix.</p>

## How does a filterbank turn FFT bins into bands?

1. **Five power bins.** [2, 4, 8, 6, 2] (§freq_to_mel).
2. **Two triangle filters.** [0, .5, 1, .5, 0] and [0, 0, .5, 1, .5]. Each weights a run of bins.
3. **Band 1 is a weighted sum.** 0 + 2 + 8 + 3 + 0 = 13.
4. **Band 2 likewise.** 0 + 0 + 4 + 6 + 1 = 11.
5. **It is one matrix multiply.** (2 × 5) times 5 bins gives [13, 11]. librosa's real one is 80 × 1,025. [[13, 11 | the two band energies]]

<p class="rd-cap">All numbers are §freq_to_mel's printed output.</p>

<p class="rd-take"><b>A mel spectrogram is a filterbank matrix times a power spectrogram.</b></p>

</article>

<article class="rd-page" id="fb-real" data-part="Spectrogram features" data-draw="fb-real" markdown>

<p class="rd-crumb"><b>Spectrogram 6</b> The real version of page 44.</p>

## What does an 80-band mel filterbank look like?

1. **80 triangles from 0 to 8 kHz.** librosa.filters.mel(sr=16000, n_fft=2048, n_mels=80) is 80 × 1,025 (§freq_to_mel).
2. **Narrow at the bottom.** Low bands are about 37 Hz apart, under five FFT bins each.
3. **Wide at the top.** The top bands are about 300 Hz apart. One band sums dozens of bins.
4. **Our tones land in bands 7 and 18.** Each lights its band and the neighbours.
5. **On a mel axis, triangles space evenly.** Flip the toggle. Slaney scaling makes wide triangles shorter, so bands sum comparable energy.

<p class="rd-cap">Band edges are librosa's Slaney mel frequencies, computed by us with the notebook's settings.</p>

<p class="rd-take"><b>Fine bands where speech detail lives, coarse bands above.</b></p>

</article>

<article class="rd-page" id="mel-spec" data-part="Spectrogram features" data-draw="mel-spec" markdown>

<p class="rd-crumb"><b>Spectrogram 7</b> Applies page 45's filterbank to the running clip.</p>

## What does our clip look like as a mel spectrogram?

1. **Power STFT first.** n_fft 2,048, hop 512: 1,025 × 63 (§powervsmagnitude_spec).
2. **Apply the filterbank.** mel_filters @ power gives 80 × 63. melspectrogram does the same in one call (§mel_spectrogram). [[80 × 63 | mel bands × frames]]
3. **On a linear scale it looks empty.** Two bright lines, and almost nothing else.
4. **The switch at 1 s is clear.** 300 Hz sits near band 7, then 700 Hz near band 18.

<p class="rd-cap">Images are our rerun of §mel_spectrogram (Hann, n_fft 2,048, hop 512, 80 Slaney mels). Step 1 shows only 0–1 kHz.</p>

<p class="rd-take"><b>A mel spectrogram is short, wide and mostly dark.</b> Next: the log brings it to life.</p>

</article>

<article class="rd-page" id="log-mel" data-part="Spectrogram features" data-draw="log-mel" markdown>

<p class="rd-crumb"><b>Spectrogram 8</b> Takes page 46's image to dB (pages 41–42).</p>

## Why take the log of the mel spectrogram?

1. **power_to_db on the mel bands.** ref=np.max, so values run from 0 down to −80 (§log_mel_spec).
2. **Quiet structure appears.** The leakage skirts around each tone become visible.
3. **Vertical stripes at 0, 1 and 2 s.** The signal starts, switches and stops abruptly. A sudden jump contains all frequencies (§log_mel_spec).
4. **Horizontal means steady; vertical means sudden.** Fading the edges would weaken the stripes.
5. 🧠 **This grid is what ASR models read.** Whisper's input is the same object with a 10 ms hop.

<p class="rd-cap">Our rerun of §log_mel_spec with its settings; the stripe explanation is the notebook's own.</p>

<p class="rd-take"><b>Log-mel is the standard input picture for speech models.</b></p>

</article>

<article class="rd-page" id="dct" data-part="Spectrogram features" data-draw="dct" markdown>

<p class="rd-crumb"><b>Spectrogram 9</b> A new transform, needed for MFCCs on page 50.</p>

## Why does the DCT pack a smooth signal into a few numbers?

1. **Cosines only, real numbers out.** \(C[k] = \sum_n x[n]\cos(\tfrac{\pi}{N}(n + \tfrac12)k)\) (§wiki DCT).
2. **Each coefficient measures one cosine shape.** Basis 0 is flat; higher k wiggle faster.
3. **Feed it a smooth ramp.** 1.0, 1.1, …, 1.7 (§DCT_Compression).
4. **Energy piles into the first two.** 3.818 and −0.644. The rest are below 0.07. [[3.818 | the flat-shape coefficient]]
5. **Even-index terms vanish for a ramp.** Indices 2, 4 and 6 are exactly 0. A ramp is antisymmetric about its middle.

<p class="rd-cap">Coefficients are §DCT_Compression's printout (type 2, norm="ortho"); bases are computed live.</p>

<p class="rd-take"><b>Smooth inputs need only low DCT coefficients.</b> That's energy compaction.</p>

</article>

<article class="rd-page" id="dct-keep" data-part="Spectrogram features" data-draw="dct-keep" markdown>

<p class="rd-crumb"><b>Spectrogram 10</b> Uses page 48's coefficients.</p>

## How much survives if you keep 3 of 8 DCT coefficients?

1. **Zero everything from index 3 on.** Keep 3 numbers out of 8 (§DCT_Compression).
2. **Invert with idct.** norm="ortho" makes the inverse exact when nothing is dropped.
3. **The ramp comes back close.** 1.03, 1.08, 1.17, …, 1.67. The worst error is 0.034, at the ends. [[0.034 | worst error, 3 of 8 kept]]
4. 🧠 **This is lossy compression.** JPEG uses the DCT on 8 × 8 blocks; MP3 uses a close relative.

<p class="rd-cap">The reconstruction with 3 kept is §DCT_Compression's printout; the slider recomputes it live.</p>

<p class="rd-take"><b>Keep the low coefficients, drop the rest, lose almost nothing.</b> MFCCs do this to each spectrum.</p>

</article>

<article class="rd-page" id="mfcc" data-part="Spectrogram features" data-draw="mfcc" data-fast markdown>

<p class="rd-crumb"><b>Spectrogram 11</b> Uses log-mel (page 47) and the DCT (page 49).</p>

## How do MFCCs come out of a log-mel spectrogram?

1. **Start from log-mel.** Our clip: 80 bands × 63 frames (§MFCC).
2. **Take a DCT down each column.** Each frame's 80 mel values become 80 cosine coefficients.
3. **Keep the first 13.** They describe the spectrum's smooth shape. Result: 13 × 63. [[13 × 63 | MFCC matrix]]
4. **"Cepstrum" flips "spectrum".** It is a transform of a log spectrum. The notebook calls this a deliberate wordplay (§MFCC).
5. **One call does it.** librosa.feature.mfcc, from audio or from S=log_mel, runs this pipeline.

<p class="rd-cap">Images are our rerun of §MFCC's second cell; shapes match its printout.</p>

<p class="rd-take"><b>MFCC = DCT of log-mel, truncated.</b> Next: what a row means.</p>

</article>

<article class="rd-page" id="mfcc-rows" data-part="Spectrogram features" data-draw="mfcc-rows" markdown>

<p class="rd-crumb"><b>Spectrogram 12</b> Reads page 50's rows.</p>

## What does one MFCC row mean, if not a frequency?

1. **Row k scores a k-wiggle shape.** It runs across all mel bands. It is not k Hz (§DCT_Compression).
2. **Row 0 is overall level.** It is the column's scaled sum: loud frames high, quiet frames low.
3. **Row 1 is the tilt.** Positive when energy leans low, negative when it leans high.
4. **Our switch moves the pattern.** Compare a frame from each second: the 700 Hz frame has a lower row 1.
5. 🧠 **Low rows are the envelope.** Keeping 13 keeps the vocal-tract shape and drops pitch harmonics. That suited classic ASR.

<p class="rd-cap">The log-mel column is our rerun of the running clip; the coefficient is computed live as a DCT-II with ortho scaling.</p>

<p class="rd-take"><b>MFCC rows are shapes across the spectrum, not frequencies.</b></p>

</article>

<article class="rd-page" id="code-map" data-part="Your move" data-draw="code-map" markdown>

<p class="rd-crumb"><b>Your move 1</b> Where every page came from.</p>

## Where does each idea live in the repo?

1. **Waves.** 1_Basics_and_Waveforms: sinusoids, sums and convolution (pages 1–5).
2. **The Fourier idea.** 2_Fourier_Transform_Concepts: matching, complex test waves, the manual DFT, leakage (pages 6–15, 20–23).
3. **Transforms.** 3_Advanced_Transforms: FFT in numpy, the STFT by hand, the DCT (pages 16–19, 25–27, 48–49).
4. **Features.** 4_Audio_Features and spectrograms/: AE, RMS, ZCR, padding, dB, mel and MFCC (pages 24, 36–51).
5. **Sampling.** 5_General_theory_and_observations: window vs hop, Nyquist, aliasing, resampling (pages 28–35).
6. 💻 **Mini Audio Analyzer.** A tested FFT and window module. Its stft.py and test_stft.py are still empty.

<p class="rd-cap">Folder names are the repo's at b7bae07; page numbers are this lesson's.</p>

<p class="rd-take"><b>The notebooks run in this lesson's order.</b> The analyzer is where to practise next.</p>

</article>

<article class="rd-page" id="review" data-part="Your move" data-draw="review" markdown>

<p class="rd-crumb"><b>Your move 2</b> Found by us while re-running the notebooks.</p>

## What would a careful reviewer fix in these notebooks?

1. **Titles that disagree with code.** combining_sinosuids labels 0.6 and 0.3 amplitudes, but its code uses 1.0 for all three.
2. **A missing absolute value.** The envelope takes max(frame), as page 37 showed (§AmpEnvelope).
3. **A notebook that won't run fresh.** Fourier Transform.ipynb plots `frequency` and `magnitude` after commenting out their definitions.
4. **Frame times at starts, not centres.** STFT_manual labels frame starts; the wiki adds half a frame (page 27).
5. **Real audio is missing.** The AudioFiles folder isn't in the repo, so the music and voice notebooks can't be re-run.

<p class="rd-cap">Each item was checked by us against the notebooks at commit b7bae07.</p>

<p class="rd-take"><b>Small slips, solid concepts.</b> Fixing them is good practice.</p>

</article>

<article class="rd-page" id="verdict" data-part="Your move" data-draw="verdict" data-fast markdown>

<p class="rd-crumb"><b>Your move 3</b> The goal: a front end for a 16 kHz speech model.</p>

## Which front-end settings should your speech model use?

1. **Sample rate: 16 kHz.** Nyquist 8 kHz covers most speech cues. Resample with a filter, never by slicing (page 34).
2. **Window: 25 ms Hann.** 400 samples. Long enough for pitch harmonics, short enough for consonants (pages 22, 30).
3. **Hop: 10 ms.** 160 samples, 100 frames per second (page 30).
4. **n_fft: 400, or pad to 512.** Padding smooths, it doesn't resolve (page 24).
5. **Features: 80 log-mel bands, power, 80 dB floor.** Use power_to_db for power (pages 40–47).
6. 🧠 **MFCCs only for small or classic models.** Neural networks do better with the full log-mel picture (page 51).

<p class="rd-cap">Our recommendation, built from this lesson's pages; the 25 ms, 10 ms and 80-mel values are Whisper's (page 30).</p>

<p class="rd-take"><b>16 kHz, 25 ms Hann, 10 ms hop, 80 log-mels.</b> Change any of them only for a reason you can name.</p>

</article>

<article class="rd-page" id="next" data-part="Your move" data-draw="next" markdown>

<p class="rd-crumb"><b>Your move 4</b> Ideas to try. Placement on the map is our guess.</p>

## What could you build next to lock these ideas in?

1. **Finish the analyzer's STFT.** Write stft.py and test it against librosa.stft to 1e-6 (§Mini Audio Analyzer).
2. **Rebuild Whisper's log-mel in numpy.** Match its 400/160/80 front end bit for bit.
3. **Hear aliasing on real speech.** Slice a 48 kHz clip with [::3] and listen for the ghosts.
4. **Invert a mel spectrogram.** Griffin-Lim recovers audio without phase. Hear what phase carries.
5. **Build a tiny voice detector.** RMS plus ZCR, tested on noisy clips.

<p class="rd-cap">Effort and payoff positions are our judgement, not measurements.</p>

<p class="rd-take"><b>Rebuilding a real model's front end is the best single test.</b></p>

</article>

<article class="rd-page" id="check-bins" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 1</b> From pages 16 and 24.</p>

## A 400-sample frame at 16 kHz is zero-padded to 4,096. What improves?

- [ ] It can now separate two tones 10 Hz apart
- [x] The spectrum is sampled more finely, so it looks smoother
- [ ] Leakage drops, as with a Hann window

<p class="rd-take"><b>Only the sampling of the spectrum gets finer.</b> Real resolution is set by the 25 ms of data: about 40 Hz (page 24).</p>

</article>

<article class="rd-page" id="check-alias" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 2</b> From pages 33 and 34.</p>

## A 10 kHz tone is cut from 48 kHz to 16 kHz with signal[::3]. What do you see?

- [ ] Nothing: 10 kHz is simply lost above the new Nyquist
- [ ] A tone at 2 kHz
- [x] A full-height tone at 6 kHz

<p class="rd-take"><b>It folds to 16 − 10 = 6 kHz.</b> Slicing has no filter, so nothing removes it first (page 34).</p>

</article>

<article class="rd-page" id="check-db" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 3</b> From pages 40 and 41.</p>

## A teammate feeds a power spectrogram into amplitude_to_db. What goes wrong?

- [ ] Nothing, since ref=np.max normalises it anyway
- [x] Every dB value doubles, so −20 dB reads −40 dB
- [ ] Values get clipped at −40 instead of −80

<p class="rd-take"><b>20·log10 of a power doubles the dB.</b> Use power_to_db for |X|² (page 40).</p>

</article>

<article class="rd-page" id="check-mfcc" data-part="Check yourself" data-quiz markdown>

<p class="rd-crumb"><b>Check 4</b> Spot the flaw. From pages 49 to 51.</p>

## "MFCC row 5 is the energy near 5 × the mel spacing." What's wrong?

- [ ] Nothing; MFCC rows are frequency bands like mel rows
- [ ] Row 5 is the 5th harmonic of the pitch
- [x] Row 5 scores a 5-wiggle cosine shape across all mel bands, not one band

<p class="rd-take"><b>After the DCT, rows are shapes across the spectrum.</b> Only low rows survive truncation, so MFCCs keep the envelope (page 51).</p>

</article>
