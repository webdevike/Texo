# Change request

D1 stores the current state. Only the watcher claims jobs and deploys them. A browser approval unlocks publication. A History restore of an already published version is inserted as approved.

```mermaid
stateDiagram-v2
  [*] --> queued
  state "queued" as queued
  state "editing" as editing
  state "preview" as preview
  state "approved" as approved
  state "publishing" as publishing
  state "live" as live
  live --> [*]
  state "failed" as failed
  failed --> [*]
  state "discarded" as discarded
  discarded --> [*]
  queued --> editing: claim
  editing --> preview: ready
  editing --> failed: fail
  preview --> approved: approve
  preview --> discarded: discard
  approved --> publishing: publish
  publishing --> live: done
  publishing --> failed: fail
```
