# Waypoint for bilingual news research

Waypoint is a modular React workspace for the dissertation *Development and Research of Methods and Algorithms for Automated Fake News Detection Using Natural Language Processing*. The research board tracks work on the project. The corpus module lets a researcher compare a Russian or Kazakh claim with a reference, record a decision, and export the evidence for later analysis.

## Run locally

Install Node.js 22.12+ on the 22.x line or a compatible newer LTS release. Run these commands in the directory containing `package.json`.

```shell
npm ci
npm run dev
```

Open [the application](http://127.0.0.1:5173/) or [the research corpus](http://127.0.0.1:5173/#/corpus). In Windows PowerShell, `npm.cmd` also works.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the task-flow and corpus tests. |
| `npm run build` | Build the SPA into `dist/`. |
| `npm run preview` | Serve the production build at [http://127.0.0.1:4173](http://127.0.0.1:4173). |

## Reproduce the exploratory model run

Open **Overview → Pilot results** to inspect the confusion matrix for all 280 external documents or filter by Russian and Kazakh. A local Python script trained a TF-IDF logistic regression model on the public KazFakeCorpus export. It assigned REAL to every external text and missed all 146 FAKE cases. The interface reads the saved metrics. It keeps the manual review form independent of predictions.

Running the experiment again is optional. The following commands use Python 3.13 on Windows and install the research packages in a dedicated virtual environment.

~~~powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r research/requirements.txt
.venv\Scripts\python.exe research/pilot.py
~~~

The script retrieves two JSON files from the [pinned dataset revision](https://github.com/Anargul-Aimuratovna/news-veracity-corpus/tree/bd9bdd36d1171f0031cc448c808ebee6ecacd6d0) and verifies their SHA-256 hashes. For an offline run, supply `--data-dir PATH` where the directory contains both original files. The script deduplicates normalized training texts, evaluates on the separate external file, and regenerates [the aggregate results](src/features/overview/pilot-results.json). Run `npm run build` again to refresh the preview bundle.

**Dataset credit.** Lamasheva et al. (2026), [KazFakeCorpus](https://doi.org/10.3390/bdcc10060183). The authors provide the dataset under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Only derived statistics are included here. See [the research protocol](docs/research-protocol.md) for the difference between the published corpus size and the accessible data snapshot.

## Use the corpus

1. Open **Research corpus** and choose a language. Each starter record contains a fictional claim and fictional reference for practicing the workflow.
2. Compare the claim with the reference. Choose an evidence label, write a rationale, and save the review. An unsupported detail can remain **Insufficient evidence** when the reference does not address it.
3. Use **Add article** for a sourced record. Enter one checkable claim, its original URL, a reference excerpt and the reference URL.
4. Use **Export JSON** to download all records. The versioned export includes the two texts, language, provenance, label, rationale, and review timestamp. Exclude records marked `synthetic-demo` from scientific evaluation. The independent review and dataset split are described in the [research protocol in Russian](docs/research-protocol.md).

## Feature modules

| Module | Responsibility |
| --- | --- |
| Overview | Reads the research task snapshot and derives completion, status totals and recent activity. A second tab shows model scores and errors by language. |
| Task board | Creates and edits tasks, filters work by status, and searches by title or assignee. |
| Research corpus | Collects claim/reference pairs, stores human evidence assessments, filters records by language, and exports them as JSON. |
| Settings | Updates the local profile and task confirmations. **Simulate load error** demonstrates the shared task-loading and retry flow. |

The app runs locally. Tasks, preferences and corpus records are stored in the current browser origin. Four fictional corpus examples and twelve sample planning tasks are provided for the demonstration. Each export captures the corpus as it exists at that moment. The research prototype keeps local annotations separate from the published data used by the pilot.

## Project structure

```text
src/
  app/                  Shell, hash routes, composition and layout
  core/                 Task model, mock API, reducer and shared providers
  features/
    overview/           Task summaries, chart, pilot results and language filter
    tasks/              Board and editor
    corpus/             Corpus view, manual review, article form and repository
    settings/           Profile, notification preferences and error demo
  shared/               Reusable UI for avatars, task status and request state
  main.jsx              React entry point and API dependency wiring
research/               Reproducible Python pilot and its dependencies
scripts/                Automated tests for task and corpus workflows
docs/                   Architecture, technical report, protocol and defense
```

[Architecture](docs/architecture.md) · [Technical report](docs/technical-report.pdf) · [Six-minute demonstration](docs/demo-and-defense.md) · [Research protocol in Russian (PDF)](docs/research-protocol.pdf)
## Assignment 2 — baseline

Open /#/explorer. The eagerly imported table filters and sorts all 2,106 records on every selection and renders every matching row. Data derived from the credited Label Studio export below, before deduplication. Each row retains NEWS_ID and doc_label, plus whitespace token count, character count, digit count and literal question marks. No article bodies are distributed.
