# pt_split

## File

What happens to bodies after the substeps finish.

## Split now or split later

A body that lost a particle to the sun (`_burnDied`) or broke a spring has
changed shape and is split immediately. A body where neither happened is
enqueued through `QueOps` at cost 2 instead.

This is the load-shedding decision in the physics tick. Splitting every body
every frame is the naive version; splitting only what changed, and deferring
even that when nothing changed, is what keeps the tail bounded.

## staleIf

The queued job holds only the body **id**, and re-looks-up the body when it
runs. `staleIf` drops the job if the body has died or lost its springs in the
meantime.

Capturing the body object instead would keep a dead body alive in the closure
and split something that no longer exists. The id-plus-lookup shape is the
correct one and it survived the split unchanged.

## Compaction is in place

Dead bodies are removed by a write-index sweep over the same array rather than
by building a new one, so the array identity every other module holds stays
valid.
