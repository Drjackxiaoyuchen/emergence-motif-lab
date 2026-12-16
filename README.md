# Emergence · Minimal self-regulating cycles

[Pattern mining](https://drjackxiaoyuchen.github.io/emergence-motif-lab/mining.html) · [Run the interactive experiment](https://drjackxiaoyuchen.github.io/emergence-motif-lab/) · [Full search results](results/cycles.json) · [Offline demo](https://github.com/Drjackxiaoyuchen/emergence-motif-lab/releases/download/v0.2.0/index.html)

How many interacting material pools and what local rules can keep a regulated stock near its target while material circulates under persistent demand changes?

![Response to a sustained 25% demand decrease](preview.png)

## 2026-12-13 · First benchmark

Count each material stock as one node. With two pools, exchange can continue while the net current between them is zero. A directed circulation with nonzero net edge currents in a simple graph needs at least three distinct vertices. Our three-pool construction attains this structural bound under the tests below. A pair of physically distinct reaction channels between two pools would change this definition.

| Model | Configurations passing both loads | Selected gains in edge order | Worst late B error | Same network without feedback |
|---|---:|---|---:|---:|
| A → B → A | 29 / 37 | 4, 0 | 4.35% | 14.29% |
| A → B → C → A | 48 / 85 | 8, 0, 0 | 4.76% | 20.00% |

**One extra local feedback term suffices in this family.** B senses its own deviation from 1. Low B increases A → B flux, high B suppresses it. The stock of B stays near its target under both sustained shifts. Other stocks adjust. A nonzero offset remains, so the model achieves approximate homeostasis only.

Sensing, the reference value, actuation and energy for directed transport are implicit. They are excluded from the node count. These choices rule out a universal claim about the smallest cell, the smallest biochemical controller or the emergence of a setpoint. Other passive rate laws may pass. No protein-specific or experimental parameters are used.

## Protocol

1. Initialize every stock at 1. At time 2, permanently change the coefficient on B’s outgoing edge from 1 to either 0.75 or 1.25. Keep all others at 1. The driving input represents demand for conversion, with no loss of material.
2. For each edge i → j compute flux `clip(rate[i] * x[i] + gain[i] * (1 - x[j]), 0, 3 * x[i])`. Update all stocks simultaneously by forward Euler with step 0.05 times incoming minus outgoing flux. All flows are in normalized units per model time. The cap prevents overdrawing a source. Each transfer cancels in the sum of stocks.
3. Enumerate every subset of edges carrying destination feedback with shared integer gain 1 through 12, plus zero gain. This gives 37 and 85 distinct parameter settings. Rank passing configurations by number of feedback links, then gain, then enumeration order.
4. Require absolute B error ≤0.05 and every gross flux ≥0.25 at every sampled time from 12 through 16. Require the largest minus smallest simultaneous flow below 0.001 throughout that window. Require nonnegative stocks and absolute conservation drift below 1e−10 over the full run. Require the matched zero-gain baseline to fail at least one training load for a feedback advantage. The two-pool case is scored as exchange only.
5. Freeze the selected gains. Recheck under six additional combinations of demand and instantaneous redistribution at t=2. The redistribution adds a signed amount to B and subtracts it from A. See the exact pairs in results/cycles.json. Both selections pass. Halving the step also passes. These are computational stress tests, not external validation. Cutting the last return edge fails in both topologies with zero minimum flow.

## Analytic cross-check

For the selected inlet-only feedback, with n pools, demand d and gain g, all steady fluxes equal dB. Every stock after B and before A is dB, and A equals dB − g(1 − B). Conservation gives

```
B* = (n + g) / (1 + (n - 1)d + g)
```

The selected steady states are inside the clipping bounds. The worst of the two demand offsets occurs at d = 0.75. The exact steady error bound of 5% requires g ≥ 3.25 for exchange and g ≥ 7.5 for the ring. The smallest integer inlet gains are therefore 4 and 8. The numerical tests also check finite-time recovery. The analytic formula alone does not prove global convergence. A useful next falsification test is allowing unequal passive rates while matching the pre-disturbance stocks and fluxes.

## Reproduce

Run from the repository root with Node.js 18+ and Python 3.10+. No dependencies or network connection are required.

```sh
node research.js
python3 build.py
```

The first command runs the sweep, tests both winners against controls and analytic predictions, and regenerates the complete result file. The second embeds cycle.js in index.html. Open index.html to replay either topology. The interactive selector changes only inlet gain and scores one demand at a time. The chart displays the full response, while the cursor controls the time shown in the network.

The earlier [v0.1.0 Life census and clock-driven demo](https://github.com/Drjackxiaoyuchen/emergence-motif-lab/tree/v0.1.0) had no feedback from stocks to the gate. Its code and data are retained for provenance. Its results do not establish self-regulation.


## Pattern mining · Single-site recovery

Run `python3 damage.py`, `node perturb.js`, then `python3 build.py` to regenerate the second page. The scan uses the same 4×4 seed universe as the original clock study. Of 7,625 classes, 3,496 reach a nonempty fixed or periodic configuration by step 48. We canonicalize over spatial symmetries and all cycle phases. This yields 116 whole-field configurations, including composites. The ID is an index in this frozen catalogue.

For each phase, remove each occupied site separately. Follow unbounded Life through step 32 or the first return to the original orbit or extinction. Exact recovery requires matching the untreated control in position and phase. Each row in results/damage.json encodes zero-based phase, x, y, outcome and stopping generation. JavaScript checks these endpoints independently. The web button reruns the deletion scan on the saved catalogue.

Of 2,005 cases, 362 recovered exactly, all at step one. A filled 2×2 square contained the deleted site in 360 of these cases and in 24 failures. The two other recoveries arose in pattern 068. Of its six sites with three neighbors, all six return after deletion, but four cause a different site to die. The contrast button compares sites (1,2) and (0,1). Counting only closure would overstate restoration. The page proposes testing neighbor connectivity on independent tissue data. This exploratory observation is specific to these Life configurations and has no biological validation.

## [Civilization](https://drjackxiaoyuchen.github.io/emergence-motif-lab/civilization.html)

Explore four composed worlds on a 208 × 128 Conway Life grid. The Citadel sends gliders into collisions. Trade Winds wraps at the edges and repeats after 156 generations. The Frontier puts growing seeds between pulsars. Repair District applies a scripted diagonal wave of single-cell deletions over 125 generations. All worlds except Trade Winds have dead exterior cells. The city metaphor is a way to read the motion. These examples do not model metabolism or establish biological mechanisms.

Pause, place a pattern on the map and advance one generation at a time. Restart restores the original seed. Run `node verify-worlds.js` to check the update rule, boundary handling and periodic patterns. Run `python3 build.py` to rebuild the standalone pages.

[2026-12-14 research log · Paired catalysts and sustained loads](results/2026-12-14.md)

[2026-12-15 research log · Joint recovery and feedback location](results/2026-12-15.md)

[2026-12-16 research log · Two-site recovery and delayed feedback](results/2026-12-16.md)
