# dn_marquee

## File

The last resort. A press that hit nothing arms the marquee on a hold timer.

## Six conditions

Master enabled, not console mode, no selection tool, primary button, pan not
locked, and either the aim overlay is off or the event is the aim shim. All six
must hold. They are gathered into `allowed()` because six conditions spread
across a multi-line `if` at the bottom of a 374-line method is where reading
stops.

## m

The marquee record carries both coordinate spaces. `scx` / `scy` are client
coordinates and `x0` / `y0` through `x1` / `y1` are panel coordinates. The
timer publishes only the panel pair to `DEBUG_STATE`; the client pair is for
`id_move` to measure travel against the slop.

## The timer re-checks

The hold callback does not trust the world it was scheduled in. It confirms the
record is still the current one and still armed, then re-tests master, console
and stats mode, and clears rather than firing if any of them moved.

This is the correct shape for any deferred action and it survived the split
unchanged. A timer that fires into a world that has changed underneath it is the
usual source of a marquee appearing over a panel that was opened during the
hold.
