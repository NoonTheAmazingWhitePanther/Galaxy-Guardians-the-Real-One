# pt_loose

## File

Free particles: heat, decay, sun and body gravity, and a hard survivor cap.

## The cap is a budget, not a limit

Above 400 loose particles the loop stops pushing survivors past 350. It walks
**backwards** through the array, so under pressure the newest debris survives
and the oldest is dropped. A debris storm therefore costs a bounded amount of
frame rather than growing without limit.

## Heat is read twice

Once before integration to classify the particle — burn zone, critical zone —
and once after, at the new position, to update its stored heat. A particle that
moves into the sun's plume heats on the same frame it arrives.

## A dead branch was removed

The original tested `if (inCritical) continue;` twice, before and after the
decay block. `inCritical` is a `const` computed above both and never reassigned,
so the second test could never be true when the first was false. It is gone.

## Its own bracket

`tickLoose` records `physics.tick.loose` itself rather than going through
`pt_phase`, because it is called separately by the frame steps and is not part
of the body tick's substep structure.
