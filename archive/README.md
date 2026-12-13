# Archive

The build's memory — saved Claude conversations and the zip snapshots they go with,
so the whole history is in one place: what was tried, what worked, what was a
dead end, and why.

## Layout

```
archive/
  2026/
    07-july/
      17-thursday-screengov-and-the-15fps-hunt.md
      ...
    08-august/
    ...
```

- One folder per **year**, one per **month** (`NN-name`).
- One file per **day**, named `DD-weekday-short-title.md` — the day's Claude
  conversation(s) plus a one-line note on what it covered.

## Zip snapshots — a link, not a file

Snapshots of the repo (`Galaxy-Guardians-*.zip`) are tracked **by link**, not
committed. Each zip already carries its own readme, docs, and inline comments, so
a zip + its day's conversation is a self-contained record of that point in the
build. No `.gitignore` gymnastics — the repo stays light, the history stays whole.

`archive/zip-index.md` holds the running list: date · zip name · link · one line
on what changed.

## Contributor / donor rule

> **Add a zip *link*, not a zip file.**

Keep the repo small and the history downloadable. Drop the snapshot on a host
(Drive, etc.), add the link to `zip-index.md` with a date and a one-line summary.
Pairing a snapshot with the conversation that produced it is the point — it's how
someone (or an AI) can pick the project up, see the reasoning, and continue it.
