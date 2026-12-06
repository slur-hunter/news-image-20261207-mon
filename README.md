# Today's News in One Image — Monday 7 December 2026

[![Bounty](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![Rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/slur-hunter/news-image-20261207-mon/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![Reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/slur-hunter/news-image-20261207-mon/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)

A program that draws one newspaper-style front page summing up the world news
of **Monday 7 December 2026** — 31 stories, 13 drawn scenes, 8 regions — as a
single 1024×1024 PNG.

## What it is

`main.py` (Python 3, Pillow only) renders the whole front page in code:
a masthead with the date, a red headline ticker, a "Monday in Numbers" strip,
3 lead stories and 10 smaller stories (each with a drawn scene, a headline,
sourced fact, and a status tag), region bars, a world map with numbered pins
matching the stories, an "Also On" list, a date-check box, and a footer.

Every story is real and was verified against a Dec-7-dated live news source
(Al Jazeera, AP, Newstalk ZB, Jagran Josh, Bright Punjab Express, The Daily
Jagran, Tomorrow's Tech Future). Older stories appear only in the date-check
box, clearly labelled as left out. See `leader-study.md` for the research,
the leader study of the 3 Dec final top 3, and the beat-the-leaders plan.

## Run it

```sh
python3 main.py
# writes /output/entry.png (1024x1024 PNG, <= 1 MiB)
```

No network, no clock: the same run produces the same page.

## Bounty

Built for [Today's News in One Image: sum up Monday 7 December 2026](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
on [make.fun](https://make.fun).
