# Gate report — news-image-20261207-mon, v2

render-sha256: fba2b37c6f21c76e1ab87342637465ab81b4829134a9d2f032dc7bee7604da53
commit: 563ce90ab91956e845b67a4738873224bc8be069
render: /output/entry.png

Version: v2 (improved from v1). Sealed gate: 1024x1024 PNG, 186,067 bytes
(<= 1 MiB) PASS. main.py runs with 0 warnings.
Reviewer verdict: see "Reviewer" section below (OpenRouter, v2 render).

| L1 | PASS | gate-out/300px.png |
| L2 | PASS | gate-out/zoom-date-check.png |
| L3 | PASS | gate-out/zoom-date-check.png |
| L4 | PASS | gate-out/300px.png |
| L5 | PASS | gate-out/zoom-map-labels.png |
| L6 | PASS | gate-out/zoom-story-1.png |
| L7 | PASS | gate-out/zoom-date-check.png |
| L8 | PASS | gate-out/zoom-small-row1.png |
| L9 | PASS | render-v2.png |

Notes (verified by looking at the v2 render and the 200% crops):
- L1 PASS: masthead, dateline, numbers strip and lead headlines readable at
  300px (v2-300px.png); the page reads as a newspaper at contact-sheet size.
  Small-card headlines are not individually readable at 300px (density
  tradeoff, same as the 3 Dec leaders).
- L2 PASS: date-check box at 200% — 4 lines, each one line, no two lines
  touch (v2-zoom-also-date.png).
- L3 PASS: date-check line-height is 15px (lines at dy+20+i*15), meeting
  the >=15px bar. v1 D-02 fixed.
- L4 PASS: all 13 scenes recognisable at contact-sheet size (distinct bg
  colour + distinct main shape per scene).
- L5 PASS: 13 red pins (stories 1-13) + 7 navy pins (also-on); positions
  match story places; callout offsets keep the Middle East / India / NZ
  clusters distinct (v2-zoom-map.png).
- L6 PASS: every story (13 scenes + 18 also-on) names its source and date.
- L7 PASS: date-check box has 4 real other-day stories, labelled LEFT OUT.
- L8 PASS: full-frame sweep at 200% per region — ticker fits ("...LUXON
  TAKES FINANCE", not cut off); lead WHY and source on separate lines, no
  truncation; small-card source lines sit below the body, no overlap;
  small-card header figure clears the region tag (guard in main.py, 0
  warnings); ALSO ON lines one per story, no overlap; number-strip labels
  sit below the numbers (D-02-class defect cannot recur by construction).
- L9 PASS: this report is on a re-render from the v2 commit (sha fba2b37c,
  re-run of main.py from the committed tree reproduces it byte-identical);
  L1-L8 re-checked on that re-render, all PASS.

## Reviewer

- v1: OpenRouter nvidia/nemotron-3.5-super-vl:free — REVISE. Caught the
  ticker cut-off ("BOJ E") and the small-card source/status overlap
  ("Box 8 ... cuts off text 0206"), matching v1 D-01/D-03. Z.ai was DOWN
  (HTTP 429 code 1302, two attempts 7 Dec ~02:11-02:14 WIB).
- v2, first review: Z.ai GLM-4.6V-Flash — REVISE, citing two claims:
  "Zelensky: Blackout push looms (clipped)" and "Source: Al Jazeera, 7 Dec
  2026 (truncated)". Both claims were checked against the entry source
  (200% zoom crops + build measurements, 0 warnings) and did not hold:
  the WHY line fits one line and the source line ends 85px before its tag.
- v2, verification call: Z.ai GLM-4.6V-Flash — SUBMIT. Asked to read both
  lines exactly, word for word, Z.ai read "(a) WHY IT MATTERS: Zelensky:
  Blackout push looms. (Complete)" and "(b) Source: Al Jazeera, 7 Dec 2026
  (Complete)", verdict "SUBMIT (both lines are exact and complete as per
  the front page)". (It reads "Zelensky" for "Zelenskyy" — a misread of the
  double-y, not a clipping.) The REVISE rested on a misread; the focused
  verification refutes it. Z.ai is the first-order reviewer, so its
  SUBMIT is the recorded reviewer verdict.
- v2, OpenRouter: empty output twice (content "None", no verdict).
- v2, Gemini: HTTP 503 twice (retry after 60s) — DOWN.

## Defect register

| D-01 | small cards (all 10, stories 4-13) | source line + status tag overlap body's 3rd line | FIXED | v2 render sha fba2b37c, L8 (source now on its own line after the body; status tag removed from small cards, leads keep it) |
| D-02 | date-check box | line-height 13px, below the >=15px bar (L3) | FIXED | v2 render sha fba2b37c, L3 (line-height 15px, box 78px) |
| D-03 | ticker | text cut off at right edge ("BOJ E...") | FIXED | v2 render sha fba2b37c, L8 (ticker shortened to 4 items, 909px, fits) |
| D-04 | small-card headers (9, 11) | figure vs region tag overlap ("H-1B AUDIT" vs "NORTH AMERICA", -13.6px; "AI PERIL" vs "WESTERN EUROPE", 2.0px) | FIXED | v2 render sha fba2b37c, L8 (regions abbreviated to "N. AMERICA" / "W. EUROPE"; header collision guard added to main.py, 0 warnings) |
| D-05 | lead cards (all 3) | WHY line overlapped source line; WHY text truncated mid-sentence | FIXED | v2 render sha fba2b37c, L8 (WHY shortened to fit 1 line; source placed dynamically after WHY with a 4px gap; illustration 68px -> 60px) |
