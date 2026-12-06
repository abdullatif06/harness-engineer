# Harness change: eval checklist

Copy this for each change. Fill it in before you edit anything.

## 1. The failure
- One-sentence symptom (observable):
- Smallest prompt that triggers it:
- How often it happens (e.g. 4 of 5 runs):

## 2. Diagnosis
- Layer (context / instructions / tools / enforcement / context size / model limit):
- Evidence (turn in the transcript, file, setting):

## 3. The one change
- File and line:
- Prediction: "If the cause is ___, this change will make ___ pass."

## 4. Pass condition (written before running)
- Mechanical check (command, file, or "path X not touched"):

## 5. Runs
| Task | Before (passes/runs) | After (passes/runs) |
|---|---|---|
| The failing task | | |
| A task that used to pass | | |
| A second task that used to pass | | |

Each run in a fresh session.

## 6. Decision
- [ ] Fixed the failure
- [ ] Nothing that used to pass now fails
- [ ] Keep / [ ] Revert

## 7. After
- Added the failing task to the regression set: [ ]
- Anything I deliberately left alone:
