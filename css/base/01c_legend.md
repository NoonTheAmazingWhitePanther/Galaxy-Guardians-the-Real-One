# 01c_legend.css

## file

The Legend page — full-screen wiki overlay. Every colour is a `--win-*` token `01b_window.css` already
declares (`ru_08` — one producer of the window's palette, not a second one for this page).

## lvl-on

`--win-accent-ink` is the real token. A first draft referenced `--win-accent-strong`, which
`01b_window.css` does not declare — the CSS fallback (`var(x, y)`) would have silently degraded the
"on" state to look identical to "off," so the toggle would have rendered with no visible selection at
all and nothing would have thrown to say so. Caught by reading `01b_window.css`'s real declarations
rather than trusting the fallback to cover the gap.

## sticky

Sits between the level toggle and the scrolling body, always visible, updated by
`IntersectionObserver` (`lg_view.md#sticky`) rather than pinned with `position: sticky` inside the
scroller — a fixed bar outside the scroll region can never visually jitter against the content it is
describing.
