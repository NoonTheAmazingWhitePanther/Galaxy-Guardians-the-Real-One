# km_input.js

## file

GESTURE RECOGNITION for the master page — tap, long press, drag. Decides WHICH
gesture, never what it means.

Written 1.008.

## why

Four gestures share one finger and must be mutually exclusive, or a scroll ends
in a selection and a long press ends in a value change. The ordering is the
whole file: down commits to nothing; past slop it is a drag and can never become
a tap; past 420ms it is a long press and the release is swallowed; otherwise it
is a tap, handed to the selection model, which owns the double-tap question.

LONG PRESS FIRES ON THE CLOCK, NOT ON RELEASE. A long press that fires on
release cannot tell the person it has happened until it is too late to not do
it. Firing with the finger still down means the description appears under the
thumb and lifting is how you dismiss it. That is the only version a person can
abort.

SLOP IS 10px, NOT 3. A thumb resting on a phone drifts several pixels without
intent, and a mouse-tight slop turns every deliberate tap on a POCO into a
one-pixel drag that selects nothing. Erring toward TAP is safe only because
`km_select`'s double-tap guard catches the accident.
