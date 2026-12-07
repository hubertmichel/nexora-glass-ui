# Manual acceptance — Nexora UI Kit 1.0.0

Status: not performed. Record tester, browser/OS version, device, date and result with evidence for each check; do not mark as passed merely because CI is green.

| Area | Procedure | Expected |
|---|---|---|
| Safari macOS/iOS | Open sidebar, navigate, change themes and open dialogs | Readable glass or opaque fallback; no clipped or inaccessible controls |
| Physical mobile | Portrait/landscape, tap controls, collapse sidebar, scroll dashboard | No horizontal overflow; actions reachable; no accidental page lock |
| Keyboard | Tab, Shift+Tab, skip link, Escape, dialog close and focus return | Logical focus order and visible focus; inactive views cannot be reached |
| Screen reader | NVDA/Firefox or Chrome; VoiceOver/Safari | Labels, active navigation, field errors, dialog titles and toast announcements conveyed |
| Contrast | Light/night, custom Graphite, reduced effects and forced colors | Text and controls remain distinguishable; review actual composited contrast |
| Zoom | 200% zoom and narrow reflow | Content usable without loss of information or action |
| Embedded scope | Two independent themes inside an existing host | Host styles unchanged; review incoming CSS and portal theme limitations |

Known boundaries: Chromium and axe-core automated checks are not WCAG certification. The release reviewer must assess any failing or incomplete manual checks before public distribution.
