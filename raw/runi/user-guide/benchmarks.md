---
type: Guide
title: "Benchmarks"
description: "What runi measures about itself, against the Python libraries people reach for first: the operations where it is faster, the two where it wins by a hair, and the accuracy check that goes with the speed."
tags: [runi, user, benchmarks, performance]
okf_version: "0.3"
updated: "2026-12-31"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 8
resource: "https://docs.runink.org/runi/user-guide/benchmarks/"
---

# Benchmarks

Every figure here comes from [`benchmarks/`](https://github.com/org-runink/runi/tree/main/benchmarks)
in the runi repository, which is public and Apache-2.0. The code that produced each
number is beside it, the generated data is produced by scripts in the same folder,
and you can run the whole set yourself.

Nothing on this page is computed for the documentation. If a number here disagrees
with the repository, the repository is right.

## How it was measured

One machine, the same data, the same session: an ASUS Ascent GX10 (NVIDIA GB10),
20 cores, `aarch64`, Linux 6.17, with Go 1.27.2 and Python 3.12.3 (numpy 2.5.3,
scipy 1.18.1, pandas 3.0.6, scikit-learn 1.9.1, statsmodels 0.15.0, rank-bm25,
fastavro 1.13.1, PySpark 3.5.3). Everything ran on CPU. Medians of repeated runs,
warm-up discarded.

The absolute figures belong to that machine and that architecture. **The ratios are
the portable part, and even those will move with your data.**

## Where runi is faster

Medians of five runs for runi, three for Python, each itself a median over
repetitions.

| Operation | runi | Python | Faster by |
|---|---|---|---|
| BM25 query ×200, 5,000 documents | **3.92 ms** | 628.3 ms — rank-bm25 | **160×** |
| Pearson correlation, n=200,000 | **0.123 ms** | 5.15 ms — `scipy.stats.pearsonr` | **41.9×** |
| ARIMAX fit, n=10,000 | **12.52 ms** | 244.9 ms — statsmodels | **19.6×** |
| ARIMAX fit, n=2,000 | **3.34 ms** | 49.93 ms — statsmodels | **15.0×** |
| Avro OCF write, 20,000 rows | **1.10 ms** | 15.27 ms — fastavro | **13.9×** |
| Spearman correlation, n=200,000 | **3.51 ms** | 41.58 ms — scipy | **11.9×** |
| Index 5,000 documents | **19.3 ms** | 171.3 ms — sklearn `TfidfVectorizer` | **8.9×** |
| Avro OCF read, 20,000 rows | **1.96 ms** | 17.17 ms — fastavro | **8.8×** |
| Seasonal decomposition, n=4,000 | **0.0213 ms** | 0.1815 ms — statsmodels `seasonal_decompose` | **8.5×** |
| OLS trend + t-test, n=100,000 | **0.0465 ms** | 0.300 ms — `scipy.stats.linregress` | **6.4×** |
| BM25 index build, 5,000 documents | **19.3 ms** | 93.5 ms — rank-bm25 | **4.8×** |

## Where the margin is thin

These are listed separately rather than buried among the large multiples. They are
the rows most likely to flip on your hardware, your data, or the next release of
the library being measured against.

| Operation | runi | Python | Faster by |
|---|---|---|---|
| Seasonal split by least squares, n=4,000 | **0.155 ms** | 0.182 ms — statsmodels | **1.17×** |
| `toon` decode, 2,000 rows | **1.746 ms** | 1.806 ms — Go `encoding/json` | **1.03×** |

The `toon` row is a Go-against-Go comparison and wins by three per cent. The reason
to reach for `toon` is the smaller output, not the decode speed.

## Faster is worthless if the answer is worse

The ARIMAX benchmark checks the answer as well as the clock: 200 trials, both
libraries on the same generated series. The two use **different estimators** —
runi alternates a prewhitened GLS fit with an ARMA refit, statsmodels runs exact
maximum likelihood through a Kalman filter — so agreeing this closely is a result
about the implementation, not a tautology.

| | runi | statsmodels |
|---|---|---|
| Forecast RMSE | 1.3160 | 1.3160 |
| Interval coverage, 1,200 points | 94.5% | 94.5% |
| AR coefficient RMSE | 0.0506 | 0.0506 |
| Seconds per fit | **0.0013** | 0.0153 |

For comparison, a naive forecast on the same series scores 3.7105.

## Sixty-four callers, one piece of work

The one comparison here that is not about speed. The same 5 ms of work, the same
64 callers asking for an answer that is not cached yet:

| | `runi/memo` | Python `functools.lru_cache` |
|---|---|---|
| Times the function actually ran | **1** | 64 |
| Cache hit | 19.6 ns | 36.6 ns |

Both caches return the right answer. One of them does the work once. `runi/memo`
also carries a TTL.

## Running them yourself

```bash
git clone https://github.com/org-runink/runi
cd runi/benchmarks
```

`README.md` in that folder documents each harness and what it generates. The
`verify_classical` pair is worth a look on its own: it writes both libraries'
seasonal components and compares them, which is how the seasonal row was made an
honest like-for-like comparison rather than a flattering one.

## The Rust crates

Everything above is the Go packages measured against the Python libraries people
would otherwise reach for. This section is a different kind of measurement and
should be read differently: these are `runi-barn`'s own latencies and
throughputs. Nothing is raced here, so there is no "faster than" to report.

Every figure comes from `rust/crates/runi-barn/benches/results/` in the same
repository, which holds the raw TSVs and the harness that produced them.
`cargo bench -p runi-barn --bench latency` runs it again.

### How it was measured

An AMD Ryzen AI MAX+ 395 with 32 logical CPUs and 62.4 GiB of RAM, on Linux 7.2.
Medians over ten runs of each run's p50 and p99, with the read-path and
commit-path work of December 2026 in place. One machine on one afternoon: the
shape is the portable part, not the absolute microseconds.

### Kept in memory

| Operation | Typical | Worst in 100 | Per second |
|---|---|---|---|
| Read one record | 1.1 µs | 1.4 µs | 863,931 |
| Read from 32 threads at once | 3.2 µs | 8.9 µs | 4,448,843 |
| Write one record | 6.0 µs | 117.6 µs | 76,171 |
| Write a hundred records | 24.6 µs | 109.0 µs | 32,483 |
| Scan ten thousand rows | 812.7 µs | 832.4 µs | 1,225 |

### Kept on files

| Operation | Typical | Worst in 100 | Per second |
|---|---|---|---|
| Read one record | 3.2 µs | 9.4 µs | 282,072 |
| Read from 32 threads at once | 44.3 µs | 61.4 µs | 661,432 |
| Write one record | 18.5 µs | 54.7 µs | 44,960 |
| Write a hundred records | 40.3 µs | 96.5 µs | 21,048 |
| Scan ten thousand rows | 851.2 µs | 1,661.3 µs | 1,037 |

The file figures were taken on tmpfs, so they measure the code rather than a
disk. On a real disk the commit numbers will be worse and the cached reads will
not move much.

### What one month of work moved

The same harness on the same machine, before and after the read-path and
commit-path optimisations, ten runs of each.

| Operation | Change | From → to |
|---|---|---|
| Read from 32 threads at once, on files | −95.4% | 959.3 µs → 44.3 µs |
| Read one record, in memory | −94.6% | 20.4 µs → 1.1 µs |
| Read one record, on files | −90.4% | 33.3 µs → 3.2 µs |
| Write one record, in memory | −73.0% | 22.2 µs → 6.0 µs |
| Scan ten thousand rows, on files | −55.5% | 1,914.2 µs → 851.2 µs |

The repository's own results file carries the rows that moved least as well,
including the two commit paths that improved by under twenty per cent.
