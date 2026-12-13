# Emergence · Motif Lab

An exhaustive search for small seeds that produce clocks in Conway’s Life, plus a minimal experiment coupling one of those clocks to a conserved cargo pool.

[Download the standalone demo](https://github.com/Drjackxiaoyuchen/emergence-motif-lab/releases/latest/download/index.html) or save the repository's index.html and open it locally. The controls are in Chinese. Choose the pulse, closed or open gate and press Start (开始). Jump (跳至振荡期) replays both systems to generation 34.

![Life driving a compartment model](preview.png)

## Search and reproducibility

Run these commands from this directory with Python 3.10+ and Node 18+. No package installation or network access is required.

```sh
python3 mine.py
node verify.js
python3 build.py
```

The search evaluates all 65,535 nonempty masks in a 4×4 box, reducing translations and the eight square symmetries to 7,625 classes. Each class is counted once, without weighting for orbit size. The unbounded B3/S23 simulator compares exact sets of occupied coordinates through generation 48, including the seed at zero. The first repeated state supplies the transient and fundamental period.

| Outcome | Seed classes |
|---|---:|
| Empty | 2,374 |
| Nonempty fixed point | 2,459 |
| Period 2 | 1,030 |
| Period 3 | 7 |
| No exact repeat or extinction by 48 | 1,755 |

A clock here means a whole-field repeat at a fixed location. Multiple independent objects can form a single repeating field. Moving patterns may remain unresolved. Different seeds often converge on the same object. All seven period-3 cases match the known [Pulsar](https://catagolue.hatsya.com/object/xp3_co9nas0san9oczgoldlo0oldlogz1047210127401/b3s23) exactly up to translation at cycle entry. No previously unknown oscillator is claimed.

Python accumulates sparse neighbor counts. JavaScript independently sweeps bounding rectangles and checks all 1,037 clock trajectories, periods and sensor bits. This cross-check covers positive results only. The JSON contains one sensor per nonconstant bit string per seed. The first five ranked seeds are also provided in RLE. Ranking favors longer periods, then longer delays, then smaller seeds.

## A controlled transport experiment

Seed 1 contains nine live cells. It first reaches Pulsar at generation 34. A sensor at (−6, −1) first switches on at 35 and repeats 010 from 34 onward. At tick t the sensor controls import for the transition to t+1. The gate reads Life in one direction. Cargo has no influence on Life.

The three pools start at (90,0,0). Each tick can import 6 available outside units when open, convert 3 internal units to spent material, export 1 spent unit and recycle up to 2 remaining spent units inside. Each flux uses beginning-of-tick stocks. Counts represent abstract conserved units. Exported material is immediately eligible for reimport on the following tick.

| Gate from t=0 through 89 | Outside | Usable | Spent | Cumulative imports |
|---|---:|---:|---:|---:|
| Closed | 90 | 0 | 0 | 0 |
| Seed 1 | 29 | 58 | 3 | 114 |
| Open | 1 | 86 | 3 | 177 |

The pulse includes a long startup delay. The separate pulse control in verify.js starts periodic gating immediately. Cumulative throughput can exceed the initial pool because units circulate. Rates, pools and sensor placement are illustrative. There is no concentration gradient, membrane potential, energy accounting, spatial diffusion or fitted biological regulation here.

## Biology and provenance

Kinase–substrate predictions can motivate a regulatory edge. They do not determine transport flux, causal sign or time scale. An example with experimental evidence is [Richardson et al., 2008](https://pubmed.ncbi.nlm.nih.gov/18270262/) on NCC regulation. This demo uses no predicted protein data. A calibrated model would need independent evidence for regulation, compartments, stoichiometry and measured time courses.

The 4×4 enumeration is a local benchmark, separate from [Catagolue's C1 census](https://catagolue.hatsya.com/census/b3s23/C1). The latter uses independently generated soups and its own submission client. See [the community guide](https://conwaylife.com/wiki/Tutorials/Contributing%20to%20Catagolue).

## Community submission

[Catagolue receipt, 2026-12-13](https://catagolue.hatsya.com/haul/b3s23/C1/18222a1b26c0434ce8716d4133b95eb6) records one anonymous B3/S23/C1 haul using [apgsearch](https://gitlab.com/apgoucher/apgmera) v5.43-ll2.5.9, seed root `k_Xt7KkB2qzus3`. It reports 10,000,000 soups and 218,452,235 objects across 412 types. The exported count table is in results/catagolue.csv. Count totals were checked against the receipt. Do not resubmit the same seed range.

The haul included one [Mazing](https://catagolue.hatsya.com/object/xp4_ssj3744zw3/b3s23) and six [Figure eights](https://catagolue.hatsya.com/object/xp8_gk2gb3z11/b3s23). Both have existing catalogue entries. A listing establishes submission only. We make no claim of peer verification, a new species of oscillator or a leaderboard record.
