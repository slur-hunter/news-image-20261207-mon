# Leader Study — news-image, Monday 7 December 2026

## Live board for THIS competition
`/rounds` returns 3 rounds, judged 0, next cutoff 2026-12-07T00:15:52Z; `/leaderboard`
returns metrics withheld, blind rounds. `/rounds/sample` (band 51–100) returns no
entries. **No live entry is visible yet.** Per the brief, the leader study falls back
to the closest past news-image final: **news-image-20261203** (final, ~7,000+ entries).
Its top 3 artifacts were downloaded and read at full size (1024x1024 webp) on
7 Dec ~02:00 WIB: `/tmp/leaders-20261203/01a23e92-*.webp` (#1),
`01a23fda-*.webp` (#2), `01a2409c-*.webp` (#3).

## Leader 1 — ade-alam, 01a23e92, 168,940 bytes
- **29 sourced stories, 13 drawn scenes.** The tightest page: fewest stories of the
  three, but every card is full quality. No weak filler.
- Masthead: huge serif date + "THE WORLD IN ONE DAY" + story/scene counts +
  "ALL TIMES UTC". Red ticker line of headlines directly under the masthead.
- Number strip: 6 numbers ("THURSDAY IN NUMBERS"), each with a short label.
- 3 large lead cards on top + 10 smaller scenes below. Every card: red number badge
  + key figure, drawn illustration, region tag, headline, 2-sentence body, source +
  status tag (CONFIRMED / OFFICIAL / REPORTED / CLAIM). Leads also carry a
  "WHY IT MATTERS" line — editorial depth the other two do not match.
- World map with numbered pins matching stories 1–13 (red) and 14+ (navy).
- "ALSO ON" list of numbered one-line stories (place + source).
- Date-check / EXCLUDED box with real other-day stories clearly labelled as left out.
- Footer: status legend + "all stories happened or were first reported on
  Thu 3 Dec 2026" + "drawn scenes, not photos".
- **What it lacks:** no region bars (only rank 2 has them), no UTC timeline.
- **Specific strength to match:** the "WHY IT MATTERS" line on leads, and the
  discipline of 29 stories with zero filler cards.

## Leader 2 — tarekujjaman, 01a23fda, 285,408 bytes
- **45 stories, 13 regions, 13 drawn scenes.** The broadest page: most stories and
  most regions of the three.
- Same skeleton as #1 (masthead + ticker + 6-number strip + 3 leads + 10 smaller +
  map + ALSO ON + date-check + footer), PLUS region bars (13 regions with counts)
  and a UTC timeline.
- **Specific strength to match:** region bars make breadth visible at a glance;
  the UTC timeline reinforces the one-day claim.
- **Its risk (my opening):** 45 stories is the densest page. The 25 Nov live data
  proves story count does NOT win (winner 39 stories at 81.59% vs our 50 at
  42.18%). Density is #2's weakness to beat on legibility, not to copy.

## Leader 3 — tidy-panda-88, 01a2409c, 243,526 bytes
- **29 dated stories, 13 drawn scenes, 11 regions, sources on every story.**
- Same skeleton as #1. The most consistent sourcing: no story without a named
  source and a date.
- **Specific strength to match:** source + date on EVERY story, no exceptions.
- **What it lacks:** fewer regions than #2 (11 vs 13), no region bars.

## Common pattern (all three — the bar)
- Exactly **13 drawn scenes** in all three. 3 large leads + 10 smaller.
- Masthead serif date + "THE WORLD IN ONE DAY" + counts + ALL TIMES UTC.
- Red ticker under masthead. 6-number strip. Map pins 1–13 red, 14+ navy.
- ALSO ON list (16–32 one-liners, numbered, place + source).
- Date-check box with 2–5 real other-day stories labelled as left out.
- Status tags per story (CONFIRMED / OFFICIAL / REPORTED / CLAIM) and a footer
  status legend. "Drawn scenes, not photos."

## Our 3 Dec entry (01a23b2b) — why it finished #4,356
- 31 stories but only **6 regions** (winners: 11–13). Coverage breadth lost.
- No reviewer verdict ("belum terverifikasi") — deterministic checks passing
  (kit check, byte-identical runs, 300px legibility) did NOT equal judge rank.
- Our 4 Dec entry's defect register (verified 5 Dec from the submit commit):
  D-02 "LOK SABHA SEATS" covered by 850 (number strip), D-03 "177-65 AYES-NOES"
  cut off (story 1), D-04 "4 OFFICERS" partly cut off (story 4), D-05 overlapping
  ALSO ON lines. Only D-01 (date-check line spacing 13→15px) was fixed.

## BEAT-THE-LEADERS plan (specific, for THIS page)
- **Match the skeleton exactly:** 13 drawn scenes (3 leads + 10 smaller), masthead
  + ticker + 6-number strip, map pins 1–13 red / 14+ navy, ALSO ON list,
  date-check box, source + date + status tag on EVERY story, footer legend.
  31 stories total (13 scenes + 18 ALSO ON).
- **Beat #1 on breadth:** region bars (which #1 lacks) with 8 region tags
  (Gulf, Eastern Europe, Levant, Oceania, East Asia, South Asia, North America,
  Western Europe) — #1 has no region bars at all.
- **Beat #2 on legibility, not count:** 31 stories, NOT 45. Larger body text,
  date-check line-height 15px minimum, and a full-frame overlap sweep (L8) so
  no region repeats the 4 Dec defects.
- **Beat #3 on sourcing:** source + date on every story including every ALSO ON
  line, plus a "WHY IT MATTERS" line on all 3 leads (matching #1's edge).
- **Fix the 4 Dec defects by construction (not by hope):**
  - D-02: number-strip labels sit BELOW the numbers with a fixed gap, never
    beside them, so a number can never cover a label.
  - D-03/D-04: key figures are separate text elements with width measured by
    the font before drawing; headline text starts below the figure row.
  - D-05: ALSO ON lines use fixed line height with textwrap fitted to the
    measured column width, exactly one line per story, no wrapping.
- **Date correctness (the 7 Dec trap):** the Dec 7 briefing lists several Dec 4–6
  events as "Dec 7 news". Every Monday story below was verified against a
  Dec-7-dated live source; every verified other-day story goes ONLY in the
  date-check box, labelled as left out.

## Verified Monday 7 December 2026 stories (all in Dec-7-dated sources)
1. LEAD — Doha Forum diplomacy: six foreign ministers (Saudi Arabia, Iran,
   Turkey, Qatar, Egypt, Pakistan) urge diplomacy; Iran FM Abbas Araghchi says
   Tehran has begun talks with Gulf states on a regional security framework;
   Qatar PM Mohammed bin Abdulrahman Al Thani says mediation faces stalemates.
   Source: Al Jazeera, 7 Dec 2026. Region: Gulf.
2. Ukraine energy grid, overnight strikes: Russia launches 653 drones + 51
   missiles overnight; power facilities damaged in 8 regions; 29 injured in
   Zaporizhzhia (incl. 4 children); Dnipro hydroelectric plant hit; Zelenskyy
   warns of fresh attacks to cripple energy before Christmas. Source: AP,
   7 Dec 2026. Region: Eastern Europe.
3. Israel — top Hamas militant targeted in Gaza strike: Nafiz Sabih, Hamas
   military wing leader, killed in overnight airstrike; Hamas confirmed.
   Source: The Daily Jagran / AP, 7 Dec 2026. Region: Levant.
4. NZ cabinet reshuffle: Luxon takes finance from 9 Dec; Simeon Brown picks up
   associate finance + Attorney-General; James Meagher Transport, Simon Watts
   Infrastructure, Mark Mitchell Defence. Source: Newstalk ZB, 7 Dec 2026.
   Region: Oceania.
5. Labour wins Wairarapa recount (second recount): Butterick 10 votes closer,
   still 71 behind Labour's Kieran McAnulty. Source: Newstalk ZB, 7 Dec 2026.
   Region: Oceania.
6. Japan BOJ plans rate hike 1.25% → 1.5% at 17–18 Dec meeting.
   Source: Jagran Josh, 7 Dec 2026. Region: East Asia.
7. India–US trade pact advances; front-page lead of Monday's Chandigarh paper.
   Source: Bright Punjab Express, 7 Dec 2026. Region: South Asia.
8. FAA Part 108 drone rule deadline: Monday 7 Dec 2026; rule still pending,
   draft at White House review office since 10 Jul. Source: Tomorrow's Tech
   Future, 7 Dec 2026. Region: North America.
9. UK MI6 chief warns of AI peril; says conflict with Russia not "inexorable".
   Source: The Daily Jagran, 7 Dec 2026. Region: Western Europe.
10. Sri Lanka arrests 120 in Chinese-backed scam crackdown.
    Source: The Daily Jagran, 7 Dec 2026. Region: South Asia.
11. US launches audit of H-1B visa and PERM programmes to weed out fraud.
    Source: The Daily Jagran, 7 Dec 2026. Region: North America.
12. India U-19 women's cricket beats England by 7 wickets in 5th T20, Surat;
    completes 5–0 series win. Source: Jagran Josh, 7 Dec 2026. Region: South Asia.
13. NZ women's sevens win Cape Town final 41–10 vs Australia.
    Source: Newstalk ZB, 7 Dec 2026. Region: Oceania.

## ALSO ON (18 one-liners, place + source, all Dec-7-dated sources)
14. Congress wins Ladakh council seats (Bright Punjab Express, 7 Dec).
15. Air Chief Marshal on grey-zone warfare (Bright Punjab Express, 7 Dec).
16. Santana Minerals Otago mine draft approval (Newstalk ZB, 7 Dec).
17. Court confiscations skyrocket: 1,600+ items seized last year, doubling since
    2022 (Newstalk ZB, 7 Dec).
18. F1: Verstappen pips Piastri in Abu Dhabi finale (Newstalk ZB, 7 Dec).
19. Fairweather 7th in 200m freestyle, World Short Course, Beijing
    (Newstalk ZB, 7 Dec).
20. Canada wins CONCACAF women's title 3–1 vs Jamaica (The Daily Jagran, 7 Dec).
21. IPL: Shedge to Gujarat Titans for Brar (The Daily Jagran, 7 Dec).
22. India's chamomile flowers exported to Germany, first time (Jagran Josh, 7 Dec).
23. Indian markets reopen Monday; new closing-auction rules take effect
    (Jagran Josh, 7 Dec).
24. Ukraine peace-talks date still being set (Jagran Josh, 7 Dec).
25. Lebanese protest injuries (Bright Punjab Express, 7 Dec).
26. Iranian oil tanker explosions (Bright Punjab Express, 7 Dec).
27. China's undersea capabilities (Bright Punjab Express, 7 Dec).
28. Man arrested at Bondi Beach ahead of shooting-anniversary event
    (The Daily Jagran, 7 Dec).
29. Kremlin sceptical on Ukraine talks (Bright Punjab Express, 7 Dec).
30. CBSE opens portal for special-needs exam exemptions (Jagran Josh, 7 Dec).
31. UGC-NET exam schedule: 14–18 Dec and 21 Dec (Jagran Josh, 7 Dec).

## Date-check box (verified other-day stories, clearly labelled LEFT OUT)
- Reko Diq mine attack, Balochistan — night of Fri 4 Dec into Sat 5 Dec
  (16 deaths). Source: Wikipedia / AP. LEFT OUT.
- China tunnel truck fire, Jikeng tunnel, Fujian — Fri 4 Dec, 26 killed.
  Source: AP. LEFT OUT.
- US F-16 shot down near Strait of Hormuz — Fri 4 Dec, pilot rescued.
  Source: AP. LEFT OUT.
- RBI repo rate hike to 6% — announced Fri 4 Dec (MPC 2–4 Dec).
  Source: RBI / Jagran Josh. LEFT OUT.
- (Also verified other-day, not used: Le Pen–Meloni Rome meeting Sun 6 Dec;
  Eisenkot coalition deadline Sun 6 Dec midnight; Schumer won't seek
  re-election, announced Sun 6 Dec; Yemen Saudi airstrikes kill 8, Sat 6 Dec;
  MI5 sabotage warning 24 Nov; Sarov nuclear-centre fire Thu 3 Dec, 5 killed;
  Norway ousts Nobel Peace Committee head, reported 4 Dec; surfer killed in
  shark attack, Narooma NSW, Sun 6 Dec.)

## Monday in numbers (6)
653 drones (Ukraine overnight) · 51 missiles · 8 regions hit · 120 arrests
(Sri Lanka) · 5–0 India U-19 series · 1.5% BOJ target rate.

## TS port note (7 Dec, after the Python entry was rejected twice)
- The Python entry (PIL + DejaVu) was rejected twice by the grader
  (run_completes, exit 1): the grader runs bare python:3.13-slim, which
  has no Pillow and no fonts. The entry was ported to main.ts (Node
  stdlib only, hand-written PNG encoder, 5x7 bitmap font), following the
  proven 4 Dec main.ts that passed the grader.
- Layout changes forced by the bitmap font (12px/char at scale 2 vs
  TrueType's narrower glyphs): the ticker was dropped; the masthead was
  compressed (ends y=90, was 110); lead bodies run 7 lines (the font
  wraps wider, so the same bodies need one more line); small cards run
  4-line headlines + 4-line bodies at H=168; the map shrank to a 34px
  locator strip (pins are the readable element, continents are thin).
- Content is unchanged: same 31 stories, 13 scenes, 8 regions, 6-number
  strip, ALSO ON, date-check box, source + date on every story.
- How this render differs from the leaders: the leaders are TrueType
  (smooth, narrow glyphs, room for a ticker and a 110px map). This
  render is bitmap (blocky glyphs, no ticker, 34px map) — a legibility
  trade forced by the grader, not a design choice. The binding
  constraint is criterion 2 (legibility at full size): every headline,
  body, source and date is complete and non-overlapping at 1024px,
  verified in the 200% zoom crops (gate L8). Small-card headlines are
  not readable at 300px (density tradeoff, same as the leaders' own
  small cards at that size).
