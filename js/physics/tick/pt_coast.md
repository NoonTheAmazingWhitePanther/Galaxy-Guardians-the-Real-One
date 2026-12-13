# pt_coast

## File

A dormant body advanced by a coast multiplier greater than one has moved
further in a single step than a normal body would. That is a tunnelling risk,
so the jump is swept against every same-plane body and rewound to first contact.

## The sweep

The jump is treated as a ray from the pre-jump centre. For each candidate the
solve is a quadratic in `t` over the combined radii. A candidate already
overlapping at the start yields `t = 0` and stops the search immediately.

On a hit the body is rewound to slightly before contact — `bestT − 0.02` — so it
rests just outside rather than exactly touching, then `Dormancy.wake` is called
and an impact pulse is queued through `QueOps` rather than being applied inline.

## O(N²), and now named

Bodies against bodies, every frame any body coasted. It used to sit inside the
bracket called `cleanup` alongside eight other things. It now has
`physics.tick.coast` to itself, which is the only way to find out whether it
matters.

## Same plane only

Bodies on different planes cannot collide, so the plane test comes before the
arithmetic.
