# Waypoint demonstration and defense

**Target duration 6 minutes.** Open a private browser window at the local URL to start with the sample data. Keep the architecture diagram and `TaskProvider.jsx` available in separate tabs. Rehearse the controls once before presenting.

| Time | Show | Talking points |
| --- | --- | --- |
| 0:00–0:40 | Open **Overview**. Point to the total, status chart and recent tasks. | “Waypoint is a sprint workspace. Overview, Task board and Settings are three feature modules. The sample sprint starts with 12 tasks, five completed and a 42 percent completion rate after rounding.” |
| 0:40–1:45 | Click **New task**, enter **Prepare release checklist**, and create it. Open **Task board**, search for the new task, edit it and change the status to **Completed**. Return to **Overview**. | “Both pages read the same task snapshot from Context. When the save succeeds, the reducer replaces the task by ID. The total remains 13 after the status change, and the completed count goes from five to six. The completion rate is now 46 percent.” |
| 1:45–2:30 | In **Settings**, change the display name and save. Click **Simulate load error**, then **Try again**. Reload after recovery. | “Preferences use their own Context and storage key. The mock adapter deliberately fails one read. The screen shows loading, then an error, and retry restores the saved tasks. Reloading keeps the changes on this browser origin.” |
| 2:30–3:35 | Open the architecture diagram. Trace board → provider → API → storage, then provider → overview. | “Containers use hooks and pass values and callbacks to presenters. The component that displays the board does not own the data source. The entry point injects a mock adapter behind a small promise-based interface, so a REST adapter could implement the same operations.” |
| 3:35–4:45 | Show `TaskProvider.jsx`, `taskReducer.js` and `mockTaskApi.js`. | “An effect owns the read lifecycle. Cleanup aborts obsolete reads. A mutation has a single in-flight lock, and we commit only the data the API acknowledged. The reducer describes allowable transitions and the form retains a draft if saving fails. Overview derives its numbers from tasks.” |
| 4:45–6:00 | Discuss trade-offs and show the test command or its output. | “Context and a reducer fit one small task collection. The application writes data on this device. If it grows to multiple projects, API caching, invalidation and concurrent editing will matter. Redux Toolkit with RTK Query can handle cache lifecycles, and the backend would be responsible for identity, authorization and conflicting updates. The automated tests cover cancellation, one-time recovery, validation and the shared status calculation.” |

## Questions to practice

- **Where is business logic?** Task validation, statuses and summary calculations are in `core/tasks.js`. Persistent writes are in the adapter. Components render the results.
- **What prevents the board and overview from disagreeing?** Both read `TaskState`. The overview computes metrics from the current records rather than saving its own totals.
- **Why inject the API?** The provider depends on an operation contract. It can receive the mock implementation, a test double, or a REST implementation without moving data access into individual components.
- **What happens if storage fails during a save?** The API rejects, the store releases the save lock, the existing task snapshot stays visible, and the editor retains the draft with an error.
- **Why keep search in the board?** It is transient UI state. The status filter belongs in the URL so a link from the overview can set it and the browser can restore it.
- **What would you implement for a real team?** Server-side identity, authorization and durable storage first. Then per-project loading and cache invalidation, plus a version check for edits made concurrently by different users.
