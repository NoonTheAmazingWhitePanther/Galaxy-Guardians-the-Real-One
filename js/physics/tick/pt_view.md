# pt_view

## File

One structure-of-arrays snapshot per body: spring endpoints, stiffness, rest
length and its square, the squared break length, and the two mass weights.

## When it rebuilds

Only when the spring count or the particle count changes. Everything the view
holds is derived from those two lengths plus per-spring constants, so a body
that is merely moving reuses its view forever.

## Eviction

Every hit stamps the view with a monotonic counter. Past 512 entries, anything
older than 4096 stamps is dropped. This is a cache for a world where bodies are
created and destroyed constantly, and without the sweep the map would hold a
view for every body that ever existed.

## Broken on sight

A spring whose endpoint index is out of range is marked broken during the build
rather than being carried into the solver. The solver then skips it on every
subsequent frame at the cost of one boolean test.
