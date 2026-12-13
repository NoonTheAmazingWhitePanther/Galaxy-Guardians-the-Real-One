
## drew

One call, in the branch where the draw actually happens — after both
`shouldDraw()` and `GuiGovernor.shouldRenderCanvas()`, because either can refuse
and a count taken before them would be a count of intentions.

It is unconditional by design. See `de_vsync-probe.md#drawring`.
