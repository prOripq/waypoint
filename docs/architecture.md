# System architecture

![Waypoint architecture showing the app shell, four features, Context providers, mock API and browser storage](architecture.png)

## Module boundaries

```mermaid
flowchart TD
    App[App shell and hash routes]
    Overview[Overview container and presenters]
    Board[Task board and editor]
    Settings[Settings container and presenter]
    TaskState[Task Context and reducer]
    Prefs[Preferences Context]
    API[Injected asynchronous task API]
    Corpus[Research corpus container]
    CorpusRepo[Asynchronous corpus repository]
    File[Versioned JSON export]
    Storage[(Browser localStorage)]
    Pilot[Offline Python experiment] -->|generates| Results[Aggregate results JSON]
    Pilot -->|reads| Data[Pinned KazFakeCorpus revision]
    Overview -->|reads at build time| Results
    App --> Overview & Board & Settings & Corpus
    Corpus -->|list, add, review| CorpusRepo
    CorpusRepo -->|corpus records| Storage
    Corpus -->|download| File
    Overview -->|reads task data| TaskState
    Board -->|reads and saves tasks| TaskState
    Settings -->|edits preferences| Prefs
    Settings -.->|requests one demo failure| TaskState
    Prefs -.->|profile and alert preference| App
    TaskState -->|list, create, update| API
    API -->|task records| Storage
    Prefs -->|profile and alerts| Storage
```

- **App shell** owns the page, editor visibility, and confirmation notification. The entry point constructs the API and injects it into the task provider through `App`. Hash navigation supports direct links and browser Back on a static host.
- **Overview** reads the task snapshot and calculates metrics from it. **Task board** reads that same snapshot and owns its search filter. **Task editor** owns its draft and reports mutation errors without replacing the form.
- **Settings** manages a local name and confirmation preference through the preferences provider. Its demo control calls the task provider’s failure simulation; it has no dependency on the overview or board.
- **Presenters** accept data and callbacks from containers. Context consumers and side effects stay at the container or provider boundary. Shared components render task status, loading and errors consistently.
- **Research corpus** owns article selection, evidence review, and exporting a snapshot. Its repository manages corpus records in browser storage. The overview and task board measure research tasks.
- **Core** validates tasks, reduces actions to state and adapts the asynchronous storage interface. The mock API alone reads and writes task records. The two providers share no storage key.

## Offline experiment and live reviews

The Python experiment reads the pinned public dataset and emits only aggregate scores, counts and a feature diagnostic. Vite bundles this JSON with the Overview feature. The **Pilot results** view selects one of three precomputed groups. Switching languages changes the displayed matrix and scores locally. Task requests and browser-held annotations are independent of this offline run.

## Task update

1. A presenter sends a submit event to the task editor container.
2. `TaskProvider.saveTask` locks the mutation, dispatches `saveStarted` and calls the injected API.
3. The API validates the draft and persists the updated collection. An acknowledgement returns a single task.
4. `saveSucceeded` upserts the returned task by ID and places it first in the recent list. The board and overview both read the next snapshot through Context.
5. On rejection, `saveFailed` clears the busy state and preserves existing tasks. The editor displays the error and keeps the draft.

## Read and recovery

The provider issues a cancellable `list` call on startup and on retry. A successful read replaces the snapshot. A failed read shows the same retry component on both data views. The mock failure is consumed once, so a retry can read the existing browser records. A cancelled effect cannot overwrite state or consume the demo failure.
