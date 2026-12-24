[![Emergence · Open the interactive Game of Life pattern atlas](media/atlas.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/)

<p align="center">
  <a href="https://drjackxiaoyuchen.github.io/emergence-motif-lab/"><b>Explore 20 cases</b></a>　 · 　<a href="https://drjackxiaoyuchen.github.io/emergence-motif-lab/civilization.html">Edit a world</a>　 · 　<a href="https://drjackxiaoyuchen.github.io/emergence-motif-lab/mining.html">Test recovery</a>　 · 　<a href="https://drjackxiaoyuchen.github.io/emergence-motif-lab/cycles.html">Run the feedback model</a>
</p>

## What can a handful of cells do?

A pattern can keep time, carry a signal, or recover after damage. Each cell in Conway’s Game of Life follows the same rule. An empty cell with three live neighbors comes alive. A live cell survives with two or three. All cells update together.

**Pick a replay.** Pause, drag the timeline, or advance one generation at a time.

| [The Citadel](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#citadel) | [Pentadecathlon](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pentadecathlon) | [Gosper glider gun](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#source) |
| :--- | :--- | :--- |
| [![Four inward glider streams](media/citadel.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#citadel) | [![A fifteen-step oscillator](media/pentadecathlon.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pentadecathlon) | [![A repeating glider source](media/source.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#source) |
| Follow four streams to their first collision. | Count 15 steps between identical shapes. | A new signal leaves every 30 steps. |
| **[Mutual annihilation](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#collision)** | **[Diehard](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#diehard)** | **[Joint recovery](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pair-b)** |
| [![Two gliders collide](media/collision.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#collision) | [![Seven cells evolve and vanish](media/diehard.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#diehard) | [![Two changes heal in four steps](media/pair-b.gif)](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pair-b) |
| Two gliders leave an empty field at step 44. | Seven cells trigger a cascade that ends at step 130. | A ship and an eater restore their original shapes together. |

<details>
<summary><b>Browse all 20 cases by behavior</b></summary>

| Behavior | Replays |
|---|---|
| Systems | [The Citadel](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#citadel) · [Trade Winds](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#trade) · [The Frontier](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#frontier) |
| Rhythm | [Pulsar](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pulsar) · [Pentadecathlon](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pentadecathlon) · [Toad](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#toad) · [Beacon](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#beacon) |
| Motion | [Glider](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#glider) · [Lightweight spaceship](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#lwss) · [Gosper glider gun](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#source) |
| Collision | [Mutual annihilation](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#collision) · [Crossing paths](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#cross) |
| Growth | [Acorn](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#acorn) · [Diehard](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#diehard) · [R-pentomino](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#r) |
| Repair | [Missing corner](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#block) · [Broken beehive](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#hive) · [Joint recovery](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#joint) · [Two changes A](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pair-a) · [Two changes B](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#pair-b) |

</details>

## Can a pattern repair itself?

[Remove one cell from a block](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#block) and it returns immediately. [Try a beehive](https://drjackxiaoyuchen.github.io/emergence-motif-lab/#hive) and the entire pattern disappears. In our [single-site scan](https://drjackxiaoyuchen.github.io/emergence-motif-lab/mining.html), **362 of 2,005 deletions** returned to the same position and phase within 32 steps. Every exact recovery happened on the first step.

Two-site disturbances reveal a different story. Two of 6,325 trials restored the original field after several steps. Both rejoined a [known repair reaction](results/2026-12-16.md). The gallery includes classic objects, composed worlds and verified experiments. These counts describe simulations and establish no biological mechanism.

## Research notebook

| Experiment | Finding |
|---|---|
| [A boat survives one hit](results/2026-12-25.md) | Nine supports disappear while the boat recovers. A second glider tests what was lost. |
| [Moving the support closer](results/2026-12-24.md) | None of 814 glider impacts restored the boat. All 170 cycling outcomes resolved into familiar oscillators. |
| [Why timing matters](results/2026-12-23.md) | Two neighboring sites explain why a fixed boundary cannot reproduce the four-step boat repair. |
| [When a toad helps a boat](results/2026-12-22.md) | One phase absorbs eight gliders in a row. Switching phase erases the pair on the first hit. |
| [One glider, two phases](results/2026-12-21.md) | Changing a blinker’s phase switches one collision from four-step recovery to 32 cells of stable debris. |
| [Can two still lifes absorb a glider together?](results/2026-12-20.md) | All 166 clean returns reproduced the isolated eater reaction. |
| [Four local updates](results/2026-12-19.md) | A compatibility check separated 82 returns from 96 failures in wider patterns. |
| [Testing larger partners](results/2026-12-18.md) | Only 6 of 24 placements with the six shared sites recovered. |
| [Interchangeable repair partners](results/2026-12-17.md) | 26 still lifes reproduce the same three recovery sequences. |
| [Two-site damage and delay](results/2026-12-16.md) | Different starting states can share a recovery path. |
| [Joint recovery](results/2026-12-15.md) | Two still lifes recover together after an extra cell appears. |
| [Paired catalysts](results/2026-12-14.md) | Twelve starts converge on one known pulsar. |
| [Minimal cycles](RESEARCH.md) | A separate three-stock model tests how feedback sustains circulation under changing demand. |

[Methods and assumptions](RESEARCH.md) · [Data, RLE files and animations](results/) · [Search code](double.py)

## Run locally

Open [index.html](index.html) from a downloaded copy of the repository. The interactive pages work offline. To rebuild and verify the atlas, run the following from the project root with Python 3 and Node.js.

```sh
python3 build.py
node verify-atlas.js
node verify-worlds.js
node perturb.js
```

Edit [atlas.js](atlas.js) for case definitions and [atlas-template.html](atlas-template.html) for the player. The optional [preview renderer](media/render.py) uses Pillow and Avenir Next on macOS.
