# Assignment 2 · Performance evaluation

Compare assignment-2-baseline (43deb0c) to assignment-2-optimized. The table contains 2,106 original document IDs and labels, whitespace word counts, character counts, digits and question marks derived from KazFakeCorpus before deduplication. See the parent README for attribution and the dataset revision.

| Measurement | Baseline | Optimized | Reduction |
|---|---:|---:|---:|
| Mounted rows at top | 2106 | 17 | 99.2% |
| Production click to layout read, ms | 9.4 | 1.0 | 89.4% |
| React profiling commit, ms | 10.95 | 0.30 | 97.3% |
| CDP nodes | 31788 | 475 | 98.5% |
| Entry JS, decimal kB | 461.96 | 268.07 | 42.0% |
| Lighthouse page bytes | 485749 | 290638 | 40.2% |
| Lighthouse LCP, ms | 239.859 | 254.598 | -6.1% |

## Repeat on Windows

Use two separate checkouts or the two included project folders. In each root run npm.cmd ci. In PowerShell run npm.cmd run build, then copy dist as base or fast inside a fresh benchmark directory outside the projects. In each root set $env:PROFILE='1' and run npm.cmd run build again. Copy those dist directories as basep and fastp. Remove-Item Env:PROFILE restores normal builds in that shell.

To build memo in a disposable optimized copy, set start to 0 and end to rows.length in Explorer.jsx. Build normally and copy dist as memo. This retains caching and route splitting but disables windowing. Check the working directory contains base, fast, memo, basep and fastp, each with index.html. Copy the four .mjs files here. Install Chrome and Node 22.12, then run:

~~~powershell
npm.cmd install --no-save playwright@1.65.2 lighthouse@12.8.2 react-devtools-core@7.0.1
node production.mjs
node measure.mjs
node lh.mjs base fast
node view.mjs
~~~

Use an empty working directory for results. These commands overwrite matching measurement filenames. Chrome must have free loopback ports 4951, 4952, 4961, 4962. The HTTP server serves only the benchmark builds.

Discard the first selection and take medians of the next 20 production timings and 10 React commits. Alternate between the first two IDs. The timing ends at a forced layout read before paint. It is not INP. React DevTools Core runs only on the separate unminified profiling builds. The view images are custom plots of profiler data, not extension screenshots. CDP Performance.getMetrics samples heap and nodes before selection. No forced garbage collection. Lighthouse measures Overview once per build without artificial throttling or HTTP compression. The local pair does not establish a speedup in LCP.

## Six-minute defense

1. 0–1 min. Explain why a raw export contains 2,106 rows although the model trained on 2,039 unique texts.
2. 1–2 min. Select two IDs in baseline. Explain why a fresh callback and repeated sorting affect all rows.
3. 2–3 min. Compare memoized selection with windowing. Scroll to REAL_RU_NEWS_0448, then filter FAKE and verify 1,053 rows.
4. 3–4 min. Reload Overview with the Network panel open. Navigate to Corpus explorer to reveal the deferred JS and CSS requests.
5. 4–5 min. Compare profiler plots, production medians and Lighthouse evidence. Distinguish commit time from layout.
6. 5–6 min. Discuss memory, fixed heights, keyboard navigation across unmounted rows, the deferred first visit and repeated trials on other hardware.
