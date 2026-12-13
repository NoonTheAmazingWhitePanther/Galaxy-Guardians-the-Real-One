# tp_physics.js

## file

Test templates for the PHYSICS section. Four: `tp-fidelity`, `tp-gravity`, `tp-collisions`,
`tp-fidelity-knobs`.

## why

Physics templates are the ones most able to lie by omission. A frame time that improves because
bodies stopped colliding is not an improvement, so `needs` here carries body count and the fidelity
tier, and `eye` asks whether the simulation still LOOKS like the same world — a question no probe in
this engine can answer.

See `tp_render.md#what-a-template-is` for the shape, and `#eye-never-zero` for why the questions are
not optional.

## manual

Stamped by the barrel — `ma_ai-templates.md#manual`.
