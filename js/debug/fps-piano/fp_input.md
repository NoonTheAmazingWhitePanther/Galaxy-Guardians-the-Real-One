# fp_input

## File

One down / move / up trio over the shared hitboxes.

## Order of interest

`handleDown` tests the slider, then slots, then the checkup strip, then the AUTO
latch, then ordinary buttons, then the document viewport. The first hit wins and
the rest are not consulted.

## Two kinds of gesture

The slider **tracks**: it sets a value on down and follows every move. It is the
only continuous control in the Piano.

The keys **paint**: the first key touched decides the mode for the whole
gesture, `0 → 1` paints and `1 → 0` erases, and the pointer path is interpolated
at three-pixel steps so a fast finger leaves no gaps.

Everything else **taps**: it arms a pending action and fires on release only if
the finger stayed still. Past the slop it becomes a scroll and the action is
cancelled. Chips get the tighter 5px slop, larger buttons get 8px.

## Swallowing

`handleDown` returns true whenever the Piano is open, so the Piano takes all
pointer input while visible and nothing leaks through to the game beneath.

## What was removed

The old handler kept a `_titleScrollDrag` record whose move branch computed a
track width, a total and a `maxScroll`, discarded all three, and then assigned
zero to a variable nothing read. The rate strip was documented as swipeable and
was not: dragging it only cancelled the tap.

The strip fits its width by construction and has never needed to scroll, so the
scroll record, the discarded arithmetic and the write-only variable are all
gone rather than preserved.
