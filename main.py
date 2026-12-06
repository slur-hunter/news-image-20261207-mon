#!/usr/bin/env python3
"""news-image-20261207-mon — Today's News in One Image: Monday 7 December 2026.

Draws ONE newspaper-style front page (1024x1024 PNG, <=1 MiB) to
/output/entry.png. Deterministic: same run, same page. No network, no time.
All stories verified against Dec-7-dated live sources; older stories only in
the date-check box, labelled as left out. See leader-study.md.
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 1024
MARGIN = 12
CW = W - 2 * MARGIN  # 1000

# ---------------------------------------------------------------- fonts
FD = "/usr/share/fonts/truetype/dejavu"
FL = "/usr/share/fonts/truetype/liberation"


def F(path, size):
    return ImageFont.truetype(path, size)


SERIF_B = lambda s: F(f"{FD}/DejaVuSerif-Bold.ttf", s)
SERIF = lambda s: F(f"{FD}/DejaVuSerif.ttf", s)
SANS = lambda s: F(f"{FD}/DejaVuSans.ttf", s)
SANS_B = lambda s: F(f"{FD}/DejaVuSans-Bold.ttf", s)
SANS_I = lambda s: F(f"{FL}/LiberationSans-Italic.ttf", s)

# ---------------------------------------------------------------- colours
PAPER = (253, 251, 244)
INK = (22, 22, 22)
RED = (178, 30, 30)
RED_DK = (140, 20, 20)
NAVY = (28, 58, 108)
GRAY = (105, 105, 105)
LINE = (205, 200, 190)
CARD = (255, 255, 255)
CARD_LINE = (210, 205, 195)
TINT = (245, 242, 235)

# ---------------------------------------------------------------- data
# figure = key figure shown in the card; status = CONFIRMED / OFFICIAL /
# REPORTED / CLAIM. Bodies are sized to fit: leads ~150 chars (3 lines @11px
# in 312px), small ~95 chars (3 lines @10px in 177px).
LEADS = [
    dict(n=1, region="MIDDLE EAST", status="REPORTED", figure="6 MINISTERS",
         scene="doha",
         headline="Six powers urge diplomacy at Doha Forum",
         body=("Foreign ministers of Saudi Arabia, Iran, Turkey, Qatar, Egypt "
               "and Pakistan met at the Doha Forum. Iran's Araghchi said "
               "Tehran has begun Gulf security talks."),
         why="First Iran-Gulf talks since Feb.",
         source="Al Jazeera, 7 Dec 2026"),
    dict(n=2, region="EASTERN EUROPE", status="CONFIRMED", figure="653 DRONES",
         scene="ukraine",
         headline="Russia hits Ukraine grid with 653 drones",
         body=("Russia launched 653 drones and 51 missiles overnight, "
               "damaging power in eight regions. Twenty-nine were injured "
               "in Zaporizhzhia, four of them children."),
         why="Zelenskyy: blackout push looms.",
         source="AP, 7 Dec 2026"),
    dict(n=3, region="LEVANT", status="REPORTED", figure="TOP COMMANDER",
         scene="israel",
         headline="Israel targets top Hamas commander in Gaza",
         body=("Israel says it targeted Nafiz Sabih, the latest leader of "
               "Hamas's military wing, in an overnight Gaza strike. Hamas "
               "confirmed his death on Sunday."),
         why="Coalition talks hit their deadline.",
         source="The Daily Jagran / AP, 7 Dec 2026"),
]

SMALL = [
    dict(n=4, region="OCEANIA", status="CONFIRMED", figure="FINANCE",
         scene="parliament",
         headline="Luxon takes finance in caretaker reshuffle",
         body=("Acting PM Luxon takes finance from 9 Dec; Brown adds "
               "associate finance and Attorney-General."),
         source="Newstalk ZB, 7 Dec 2026"),
    dict(n=5, region="OCEANIA", status="CONFIRMED", figure="71 VOTES",
         scene="recount",
         headline="Labour wins second Wairarapa recount",
         body=("Butterick closed 10 votes on the recount but still trails "
               "Labour's Kieran McAnulty by 71."),
         source="Newstalk ZB, 7 Dec 2026"),
    dict(n=6, region="EAST ASIA", status="REPORTED", figure="1.5%",
         scene="boj",
         headline="Bank of Japan plans rate rise to 1.5%",
         body=("The bank is reportedly set to lift its policy rate from "
               "1.25% at its 17-18 December meeting."),
         source="Jagran Josh, 7 Dec 2026"),
    dict(n=7, region="SOUTH ASIA", status="REPORTED", figure="TRADE PACT",
         scene="trade",
         headline="India and US press ahead on trade pact",
         body=("The pact leads Monday's front pages in Chandigarh as "
               "New Delhi-Washington talks advance."),
         source="Bright Punjab Express, 7 Dec 2026"),
    dict(n=8, region="N. AMERICA", status="OFFICIAL", figure="PART 108",
         scene="drone",
         headline="Drone rule deadline passes, rule pending",
         body=("The Part 108 deadline falls today, but the rule is still "
               "pending at White House review since July."),
         source="Tomorrow's Tech Future, 7 Dec 2026"),
    dict(n=9, region="W. EUROPE", status="REPORTED", figure="AI PERIL",
         scene="mi6",
         headline="MI6 chief warns of AI peril",
         body=("Britain's spy chief warns of AI peril but says conflict "
               "with Russia is not 'inexorable'."),
         source="The Daily Jagran, 7 Dec 2026"),
    dict(n=10, region="SOUTH ASIA", status="CONFIRMED", figure="120 HELD",
         scene="srilanka",
         headline="Sri Lanka arrests 120 in scam crackdown",
         body=("Police arrested 120 people in a crackdown on a "
               "Chinese-backed scam network, officials said."),
         source="The Daily Jagran, 7 Dec 2026"),
    dict(n=11, region="N. AMERICA", status="OFFICIAL", figure="H-1B AUDIT",
         scene="h1b",
         headline="US launches audit of H-1B visas",
         body=("Washington opens an audit of H-1B visa and PERM programmes "
               "to weed out fraud, officials said."),
         source="The Daily Jagran, 7 Dec 2026"),
    dict(n=12, region="SOUTH ASIA", status="CONFIRMED", figure="5-0",
         scene="cricket",
         headline="India U-19 women whitewash England 5-0",
         body=("India beat England by seven wickets in the fifth T20 in "
               "Surat to complete a 5-0 series win."),
         source="Jagran Josh, 7 Dec 2026"),
    dict(n=13, region="OCEANIA", status="CONFIRMED", figure="41-10",
         scene="rugby",
         headline="NZ sevens storm to Cape Town title",
         body=("New Zealand's women beat Australia 41-10 in the Cape Town "
               "final to lift the sevens crown."),
         source="Newstalk ZB, 7 Dec 2026"),
]

ALSO_ON = [
    (14, "Congress wins Ladakh council seats", "Ladakh", "Bright Punjab Express"),
    (15, "Air Chief Marshal on grey-zone warfare", "India", "Bright Punjab Express"),
    (16, "Santana Minerals Otago mine wins draft approval", "Otago", "Newstalk ZB"),
    (17, "Court confiscations hit 1,600+ items, doubling since 2022", "NZ", "Newstalk ZB"),
    (18, "Verstappen pips Piastri in Abu Dhabi finale", "Abu Dhabi", "Newstalk ZB"),
    (19, "Fairweather 7th in 200m freestyle, Beijing", "Beijing", "Newstalk ZB"),
    (20, "Canada wins CONCACAF women's title 3-1 vs Jamaica", "Canada", "The Daily Jagran"),
    (21, "IPL: Shedge to Gujarat Titans for Brar", "India", "The Daily Jagran"),
    (22, "India's chamomile exported to Germany, first time", "India", "Jagran Josh"),
    (23, "Indian markets reopen; new closing-auction rules begin", "India", "Jagran Josh"),
    (24, "Ukraine peace-talks date still being set", "Kyiv", "Jagran Josh"),
    (25, "Lebanese protest injuries reported", "Beirut", "Bright Punjab Express"),
    (26, "Iranian oil tanker explosions reported", "Gulf", "Bright Punjab Express"),
    (27, "China's undersea capabilities in focus", "Beijing", "Bright Punjab Express"),
    (28, "Man arrested at Bondi Beach before anniversary event", "Sydney", "The Daily Jagran"),
    (29, "Kremlin sceptical on Ukraine talks", "Moscow", "Bright Punjab Express"),
    (30, "CBSE opens portal for special-needs exam help", "India", "Jagran Josh"),
    (31, "UGC-NET exams set for 14-18 and 21 Dec", "India", "Jagran Josh"),
]

NUMBERS = [
    ("653", "DRONES OVER UKRAINE"),
    ("51", "MISSILES OVERNIGHT"),
    ("8", "REGIONS HIT"),
    ("120", "ARRESTS IN SRI LANKA"),
    ("5-0", "INDIA U-19 SERIES"),
    ("1.5%", "BOJ TARGET RATE"),
]

REGION_BARS = [
    ("Middle East", 2), ("Eastern Europe", 3), ("Levant", 2), ("Oceania", 8),
    ("East Asia", 2), ("South Asia", 10), ("North America", 3), ("Western Europe", 1),
]

DATE_CHECK = [
    ("Reko Diq mine attack, Balochistan", "Fri 4-Sat 5 Dec, 16 killed", "Wikipedia / AP"),
    ("China tunnel truck fire, Jikeng tunnel, Fujian", "Fri 4 Dec, 26 killed", "AP"),
    ("US F-16 shot down near Strait of Hormuz", "Fri 4 Dec, pilot rescued", "AP"),
    ("RBI repo rate hike to 6%", "announced Fri 4 Dec (MPC 2-4 Dec)", "RBI / Jagran Josh"),
]

TICKER = ("DOHA: SIX POWERS URGE DIPLOMACY \u2022 UKRAINE: 653 DRONES \u2022 "
          "ISRAEL TARGETS HAMAS CHIEF \u2022 LUXON TAKES FINANCE")

# ---------------------------------------------------------------- helpers
WARN = []


def wrap(text, font, max_w):
    """Word-wrap text to pixel width; returns list of lines."""
    words = text.split()
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= max_w:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_wrapped(d, lines, x, y, font, fill, lh):
    for ln in lines:
        d.text((x, y), ln, font=font, fill=fill)
        y += lh
    return y


def text_w(font, s):
    return font.getlength(s)


def badge(d, cx, cy, r, n, fill=RED):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=(255, 255, 255), width=1)
    f = SANS_B(13 if r >= 11 else 11)
    t = str(n)
    d.text((cx - text_w(f, t) / 2, cy - (13 if r >= 11 else 11) / 2 - 1), t,
           font=f, fill=(255, 255, 255))


def status_tag(d, x, y, status):
    """Small outlined status tag; returns width used."""
    f = SANS_B(9)
    w = text_w(f, status) + 10
    col = {"CONFIRMED": (30, 120, 60), "OFFICIAL": NAVY,
           "REPORTED": (120, 80, 0), "CLAIM": (150, 40, 40)}[status]
    d.rectangle([x, y, x + w, y + 13], outline=col, width=1)
    d.text((x + 5, y + 2), status, font=f, fill=col)
    return w


# ---------------------------------------------------------------- scenes
def scene_bg(d, x, y, w, h, col):
    d.rectangle([x, y, x + w, y + h], fill=col)
    d.rectangle([x, y, x + w, y + h], outline=CARD_LINE, width=1)


def sc_doha(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (198, 220, 236))
    d.ellipse([x + w - 26, y + 6, x + w - 8, y + 24], fill=(245, 205, 90))  # sun
    # forum hall
    d.rectangle([x + 8, y + h - 34, x + w - 8, y + h - 6], fill=(150, 110, 70))
    d.polygon([(x + 8, y + h - 34), (x + w / 2, y + 14), (x + w - 8, y + h - 34)],
              fill=(120, 85, 55))
    d.rectangle([x + w / 2 - 14, y + h - 26, x + w / 2 + 14, y + h - 6], fill=(90, 60, 40))
    # six flags on the roof line
    cols = [(0, 130, 60), (200, 40, 40), (255, 255, 255), (30, 60, 140),
            (20, 20, 20), (240, 200, 40)]
    for i, c in enumerate(cols):
        fx = x + 14 + i * ((w - 28) / 6)
        d.line([fx, y + 12, fx, y + 30], fill=(60, 60, 60), width=1)
        d.polygon([(fx, y + 12), (fx + 11, y + 16), (fx, y + 20)], fill=c,
                  outline=(60, 60, 60))


def sc_ukraine(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (24, 34, 58))
    # skyline, mostly dark, a few lit windows
    for i, bh in enumerate([26, 40, 30, 46, 34, 22]):
        bx = x + 6 + i * ((w - 12) / 6)
        bw = (w - 12) / 6 - 3
        d.rectangle([bx, y + h - 8 - bh, bx + bw, y + h - 8], fill=(12, 16, 30))
        if i in (1, 3, 4):
            d.rectangle([bx + 3, y + h - 8 - bh + 8, bx + 8, y + h - 8 - bh + 13],
                        fill=(245, 200, 60))
    # power pylon
    px = x + w - 26
    d.line([px, y + 8, px, y + h - 8], fill=(150, 150, 160), width=2)
    d.line([px - 12, y + 16, px + 12, y + 16], fill=(150, 150, 160), width=2)
    d.line([px - 9, y + 26, px + 9, y + 26], fill=(150, 150, 160), width=2)
    # drone + missile streak
    dx, dy = x + 16, y + 12
    d.ellipse([dx - 3, dy - 2, dx + 3, dy + 2], fill=(200, 200, 210))
    for ox, oy in ((-7, -5), (7, -5), (-7, 5), (7, 5)):
        d.ellipse([dx + ox - 3, dy + oy - 2, dx + ox + 3, dy + oy + 2],
                  fill=(120, 120, 135))
    d.ellipse([dx - 1, dy - 1, dx + 1, dy + 1], fill=(255, 60, 60))
    d.line([x + w / 2 - 14, y + 6, x + w / 2 + 22, y + 16], fill=(255, 150, 50), width=2)


def sc_israel(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (222, 200, 176))
    for i, bh in enumerate([30, 44, 36, 52, 28]):
        bx = x + 6 + i * ((w - 12) / 5)
        bw = (w - 12) / 5 - 3
        d.rectangle([bx, y + h - 8 - bh, bx + bw, y + h - 8], fill=(120, 110, 100))
    # smoke plume + flash
    sx = x + w / 2
    for i, r in enumerate([9, 12, 10, 13]):
        d.ellipse([sx - r + i * 3, y + 8 + i * 10 - r, sx + r + i * 3, y + 8 + i * 10 + r],
                  fill=(150, 140, 130))
    d.ellipse([sx - 8, y + h - 30, sx + 8, y + h - 14], fill=(255, 140, 40))
    d.ellipse([sx - 4, y + h - 26, sx + 4, y + h - 18], fill=(255, 220, 90))


def sc_parliament(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (228, 234, 240))
    # parliament building: pediment + columns
    d.polygon([(x + 10, y + 26), (x + w / 2, y + 10), (x + w - 10, y + 26)],
              fill=(200, 200, 205))
    d.rectangle([x + 10, y + 26, x + w - 10, y + h - 10], fill=(235, 235, 238))
    for i in range(5):
        cx = x + 18 + i * ((w - 36) / 4)
        d.rectangle([cx - 3, y + 30, cx + 3, y + h - 14], fill=(255, 255, 255),
                    outline=(160, 160, 165))
    d.rectangle([x + w / 2 - 12, y + h - 26, x + w / 2 + 12, y + h - 10],
                fill=(90, 60, 40))
    # flag
    d.line([x + w / 2, y + 2, x + w / 2, y + 12], fill=(60, 60, 60), width=1)
    d.polygon([(x + w / 2, y + 2), (x + w / 2 + 12, y + 5), (x + w / 2, y + 8)],
              fill=RED)


def sc_recount(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (240, 234, 218))
    # ballot paper (clear white sheet with lines) dropping into the box
    d.polygon([(x + w / 2 - 16, y + 6), (x + w / 2 + 14, y + 10),
               (x + w / 2 + 8, y + h - 30), (x + w / 2 - 22, y + h - 34)],
              fill=(255, 255, 255), outline=(120, 120, 120))
    d.line([x + w / 2 - 12, y + 12, x + w / 2 + 8, y + 15], fill=(150, 150, 150))
    d.line([x + w / 2 - 13, y + 18, x + w / 2 + 7, y + 21], fill=(150, 150, 150))
    d.line([x + w / 2 - 14, y + 24, x + w / 2 + 6, y + 27], fill=(150, 150, 150))
    # ballot box + slot
    d.rectangle([x + 12, y + h - 30, x + w - 40, y + h - 8], fill=(40, 80, 140))
    d.rectangle([x + 12, y + h - 36, x + w - 40, y + h - 30], fill=(30, 60, 110))
    d.rectangle([x + w / 2 - 14, y + h - 38, x + w / 2 + 14, y + h - 36],
                fill=(20, 20, 20))
    # magnifier + green check
    d.line([x + w - 34, y + 12, x + w - 22, y + 24], fill=(60, 60, 60), width=3)
    d.ellipse([x + w - 46, y + 6, x + w - 18, y + 34], outline=(60, 60, 60), width=2)
    d.line([x + w - 40, y + 18, x + w - 34, y + 26], fill=(30, 140, 60), width=3)
    d.line([x + w - 34, y + 26, x + w - 24, y + 12], fill=(30, 140, 60), width=3)


def sc_boj(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (218, 234, 218))
    # bank + rising arrow + yen
    d.polygon([(x + 10, y + 24), (x + w / 2, y + 10), (x + w - 10, y + 24)],
              fill=(170, 170, 175))
    d.rectangle([x + 12, y + 24, x + w - 12, y + h - 10], fill=(240, 240, 242))
    for i in range(4):
        cx = x + 20 + i * ((w - 40) / 3)
        d.rectangle([cx - 3, y + 28, cx + 3, y + h - 14], fill=(255, 255, 255),
                    outline=(160, 160, 165))
    # green up arrow
    ax = x + w - 26
    d.polygon([(ax, y + 12), (ax + 10, y + 22), (ax + 4, y + 22), (ax + 4, y + 40),
               (ax - 4, y + 40), (ax - 4, y + 22), (ax - 10, y + 22)],
              fill=(20, 130, 60))
    d.text((x + 12, y + 8), "\u00a5", font=SERIF_B(20), fill=(20, 90, 50))


def sc_trade(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (208, 224, 240))
    # India flag (left) + US flag (right)
    fx = x + 12
    d.rectangle([fx, y + 8, fx + 34, y + 14], fill=(255, 153, 51))
    d.rectangle([fx, y + 14, fx + 34, y + 20], fill=(255, 255, 255))
    d.rectangle([fx, y + 20, fx + 34, y + 26], fill=(19, 136, 8))
    d.ellipse([fx + 13, y + 14, fx + 21, y + 20], outline=(0, 0, 128))
    ux = x + w - 46
    for i in range(4):
        d.rectangle([ux, y + 8 + i * 5, ux + 34, y + 11 + i * 5],
                    fill=(178, 34, 52) if i % 2 == 0 else (255, 255, 255))
    d.rectangle([ux, y + 8, ux + 14, y + 18], fill=(60, 59, 110))
    for i in range(3):
        d.ellipse([ux + 3 + i * 4, y + 11, ux + 5 + i * 4, y + 13], fill=(255, 255, 255))
    # cargo ship
    d.polygon([(x + 14, y + h - 22), (x + w - 14, y + h - 22),
               (x + w - 22, y + h - 8), (x + 22, y + h - 8)], fill=(40, 40, 55))
    for i, c in enumerate([(200, 60, 60), (60, 120, 200), (240, 180, 40)]):
        d.rectangle([x + 24 + i * 18, y + h - 36, x + 38 + i * 18, y + h - 24], fill=c)


def sc_drone(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (188, 214, 240))
    d.ellipse([x + 8, y + 8, x + 34, y + 18], fill=(255, 255, 255))
    d.ellipse([x + w - 40, y + 14, x + w - 12, y + 24], fill=(255, 255, 255))
    # quadcopter
    cx, cy = x + w / 2, y + h / 2 - 2
    for ox, oy in ((-16, -10), (16, -10), (-16, 10), (16, 10)):
        d.line([cx, cy, cx + ox, cy + oy], fill=(50, 50, 60), width=2)
        d.ellipse([cx + ox - 6, cy + oy - 2, cx + ox + 6, cy + oy + 2],
                  fill=(120, 120, 135))
    d.ellipse([cx - 9, cy - 5, cx + 9, cy + 5], fill=(40, 40, 50))
    d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=(255, 60, 60))
    # clock (deadline)
    kx, ky = x + w - 24, y + h - 22
    d.ellipse([kx - 11, ky - 11, kx + 11, ky + 11], fill=(255, 255, 255),
              outline=(60, 60, 60), width=2)
    d.line([kx, ky, kx, ky - 7], fill=(60, 60, 60), width=2)
    d.line([kx, ky, kx + 5, ky + 2], fill=(60, 60, 60), width=2)


def sc_mi6(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (38, 44, 62))
    # circuit nodes + lines
    for i in range(4):
        nx = x + 14 + i * ((w - 28) / 3)
        ny = y + 12 + (10 if i % 2 else 0)
        d.ellipse([nx - 3, ny - 3, nx + 3, ny + 3], fill=(90, 180, 220))
        if i < 3:
            d.line([nx + 3, ny, x + 14 + (i + 1) * ((w - 28) / 3) - 3,
                    y + 12 + (0 if (i + 1) % 2 else 10)], fill=(90, 180, 220), width=1)
    # spy silhouette
    cx = x + w / 2
    d.ellipse([cx - 13, y + 24, cx + 13, y + 50], fill=(12, 14, 22))
    d.polygon([(cx - 22, y + h - 8), (cx - 12, y + 50), (cx + 12, y + 50),
               (cx + 22, y + h - 8)], fill=(12, 14, 22))
    d.polygon([(cx - 16, y + 26), (cx + 16, y + 26), (cx + 11, y + 20),
               (cx - 11, y + 20)], fill=(20, 22, 34))
    # eye
    d.ellipse([cx - 8, y + 34, cx + 8, y + 42], fill=(255, 255, 255))
    d.ellipse([cx - 3, y + 35, cx + 3, y + 41], fill=(20, 20, 30))


def sc_srilanka(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (234, 230, 222))
    # police badge
    bx, by = x + 16, y + 12
    d.polygon([(bx, by), (bx + 22, by), (bx + 22, by + 16), (bx + 11, by + 28),
               (bx, by + 16)], fill=(220, 180, 60), outline=(150, 110, 20))
    d.ellipse([bx + 7, by + 6, bx + 15, by + 14], fill=(255, 255, 255))
    # phone with warning
    px = x + w - 40
    d.rectangle([px, y + 10, px + 26, y + h - 16], fill=(30, 30, 38))
    d.rectangle([px + 3, y + 14, px + 23, y + h - 22], fill=(255, 250, 220))
    d.polygon([(px + 13, y + 20), (px + 20, y + 34), (px + 6, y + 34)],
              fill=(230, 160, 20))
    d.text((px + 11, y + 24), "!", font=SANS_B(10), fill=(120, 60, 0))
    # handcuffs
    d.ellipse([x + 14, y + h - 24, x + 30, y + h - 8], outline=(80, 80, 90), width=3)
    d.ellipse([x + 34, y + h - 24, x + 50, y + h - 8], outline=(80, 80, 90), width=3)
    d.line([x + 30, y + h - 16, x + 34, y + h - 16], fill=(80, 80, 90), width=2)


def sc_h1b(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (234, 234, 228))
    # document + AUDIT stamp + magnifier
    d.rectangle([x + 12, y + 8, x + w - 34, y + h - 10], fill=(255, 255, 255),
                outline=(150, 150, 150))
    for i in range(4):
        d.line([x + 18, y + 16 + i * 9, x + w - 42, y + 16 + i * 9],
               fill=(170, 170, 170), width=1)
    d.rectangle([x + w - 52, y + h - 34, x + w - 10, y + h - 16],
                outline=RED, width=2)
    d.text((x + w - 48, y + h - 31), "AUDIT", font=SANS_B(9), fill=RED)
    d.ellipse([x + w - 34, y + 10, x + w - 12, y + 32], outline=(60, 60, 60), width=2)
    d.line([x + w - 16, y + 30, x + w - 8, y + 40], fill=(60, 60, 60), width=2)


def sc_cricket(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (178, 218, 158))
    d.rectangle([x + w / 2 - 16, y + 10, x + w / 2 + 16, y + h - 8],
                fill=(210, 190, 150))  # pitch
    for i in range(3):  # stumps
        sx = x + w / 2 - 8 + i * 8
        d.rectangle([sx, y + 12, sx + 3, y + 30], fill=(240, 210, 90))
    d.rectangle([x + w / 2 - 9, y + 10, x + w / 2 + 9, y + 13], fill=(240, 210, 90))
    # bat
    d.polygon([(x + 14, y + h - 12), (x + 22, y + h - 16), (x + w / 2 - 4, y + 22),
               (x + w / 2 - 12, y + 26)], fill=(150, 105, 55))
    d.ellipse([x + w - 24, y + 12, x + w - 12, y + 24], fill=(185, 40, 40))  # ball
    d.ellipse([x + w - 21, y + 15, x + w - 18, y + 18], fill=(255, 255, 255))


def sc_rugby(d, x, y, w, h):
    scene_bg(d, x, y, w, h, (168, 214, 148))
    # goalposts
    gx = x + w / 2
    d.line([gx - 16, y + 10, gx - 16, y + h - 8], fill=(255, 255, 255), width=3)
    d.line([gx + 16, y + 10, gx + 16, y + h - 8], fill=(255, 255, 255), width=3)
    d.line([gx - 16, y + 34, gx + 16, y + 34], fill=(255, 255, 255), width=3)
    # ball
    d.ellipse([x + 12, y + h - 26, x + 34, y + h - 10], fill=(140, 90, 50))
    d.line([x + 16, y + h - 18, x + 30, y + h - 18], fill=(255, 255, 255), width=1)
    # runner silhouette
    rx = x + w - 30
    d.ellipse([rx - 5, y + 18, rx + 5, y + 28], fill=(20, 30, 60))
    d.line([rx, y + 28, rx + 2, y + 44], fill=(20, 30, 60), width=4)
    d.line([rx, y + 44, rx - 6, y + h - 10], fill=(20, 30, 60), width=3)
    d.line([rx + 2, y + 44, rx + 10, y + h - 12], fill=(20, 30, 60), width=3)
    d.line([rx, y + 32, rx - 10, y + 40], fill=(20, 30, 60), width=3)


SCENES = {
    "doha": sc_doha, "ukraine": sc_ukraine, "israel": sc_israel,
    "parliament": sc_parliament, "recount": sc_recount, "boj": sc_boj,
    "trade": sc_trade, "drone": sc_drone, "mi6": sc_mi6,
    "srilanka": sc_srilanka, "h1b": sc_h1b, "cricket": sc_cricket,
    "rugby": sc_rugby,
}

# ---------------------------------------------------------------- map
# Coarse continent polygons in (lon, lat); drawn equirectangular.
CONTINENTS = [
    [(-168, 66), (-140, 70), (-120, 72), (-95, 80), (-75, 73), (-60, 60),
     (-55, 47), (-70, 42), (-75, 35), (-80, 26), (-85, 20), (-90, 15),
     (-95, 16), (-100, 20), (-110, 25), (-120, 35), (-125, 48), (-140, 60)],
    [(-45, 60), (-30, 68), (-20, 70), (-35, 76), (-55, 74), (-58, 64)],
    [(-80, 10), (-75, 5), (-70, 0), (-60, -5), (-50, -5), (-40, -10),
     (-35, -20), (-40, -30), (-50, -35), (-60, -40), (-70, -45), (-70, -55),
     (-75, -50), (-75, -35), (-80, -20), (-80, -10)],
    [(-10, 36), (-5, 44), (0, 48), (5, 53), (10, 55), (15, 58), (20, 60),
     (25, 65), (30, 70), (35, 68), (30, 60), (25, 55), (20, 50), (15, 45),
     (10, 40), (5, 38), (0, 36)],
    [(-10, 35), (0, 36), (10, 37), (20, 32), (30, 31), (35, 28), (40, 15),
     (45, 11), (50, 10), (48, 0), (42, -10), (38, -20), (35, -28), (30, -35),
     (20, -35), (15, -30), (12, -18), (10, -5), (8, 4), (0, 5), (-8, 5),
     (-15, 12), (-17, 20), (-15, 28)],
    [(35, 68), (45, 70), (60, 70), (75, 73), (90, 75), (110, 75), (130, 72),
     (150, 70), (170, 66), (180, 65), (170, 60), (160, 55), (150, 45),
     (140, 40), (130, 35), (127, 33), (120, 30), (110, 20), (105, 10),
     (100, 8), (95, 15), (90, 22), (85, 20), (80, 15), (75, 8), (70, 20),
     (65, 25), (60, 25), (55, 26), (50, 29), (45, 30), (40, 35), (35, 40),
     (35, 45), (35, 55)],
    [(113, -22), (114, -30), (115, -35), (120, -34), (125, -32), (130, -32),
     (135, -35), (140, -38), (145, -38), (150, -37), (153, -32), (150, -25),
     (146, -19), (142, -11), (137, -12), (132, -12), (126, -14), (122, -17),
     (118, -20)],
    [(167, -45), (170, -42), (173, -40), (175, -38), (177, -38), (174, -41),
     (172, -43), (168, -46)],
]

# pins: (n, lon, lat, colour, dx, dy) — dx/dy = screen callout offset (px)
PINS = [
    (1, 51.5, 25.3, RED, 0, 0), (2, 30.5, 50.5, RED, 0, 0),
    (3, 35.2, 31.8, RED, 0, 0), (4, 174.8, -41.3, RED, 0, 0),
    (5, 175.6, -41.0, RED, 16, -10), (6, 139.7, 35.7, RED, 0, 0),
    (7, 77.2, 28.6, RED, 0, 0), (8, -77.0, 38.9, RED, -14, -6),
    (9, -0.1, 51.5, RED, 0, 0), (10, 79.9, 6.9, RED, 14, 6),
    (11, -77.0, 38.9, RED, 14, 6), (12, 72.8, 21.2, RED, -14, 8),
    (13, 18.4, -33.9, RED, 0, 0),
    (14, 77.5, 34.2, NAVY, 16, -12), (16, 170.5, -45.9, NAVY, -16, 4),
    (18, 54.4, 24.5, NAVY, 14, 8), (19, 116.4, 39.9, NAVY, 0, 0),
    (20, -76.8, 18.0, NAVY, 0, 12), (22, 13.4, 52.5, NAVY, 0, 0),
    (28, 151.2, -33.9, NAVY, 0, 0),
]


def lonlat(box, lon, lat):
    x0, y0, x1, y1 = box
    fx = (lon + 170.0) / 360.0
    fy = (75.0 - lat) / 130.0
    return x0 + fx * (x1 - x0), y0 + fy * (y1 - y0)


# ---------------------------------------------------------------- layout
REGIONS = {}


def reg(name, x, y, w, h):
    REGIONS[name] = {"name": name, "x": int(x), "y": int(y), "w": int(w), "h": int(h)}


def build():
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    y = 8

    # ---- masthead
    f_title = SERIF_B(44)
    t = "THE WORLD IN ONE DAY"
    d.text((W / 2 - text_w(f_title, t) / 2, y), t, font=f_title, fill=INK)
    y += 46
    f_date = SANS_B(20)
    f_meta = SANS(14)
    f_utc = SANS_B(14)
    d.text((MARGIN, y), "MONDAY 7 DECEMBER 2026", font=f_date, fill=INK)
    mid = "31 STORIES  \u2022  13 SCENES  \u2022  8 REGIONS"
    d.text((W / 2 - text_w(f_meta, mid) / 2, y + 3), mid, font=f_meta, fill=INK)
    u = "ALL TIMES UTC"
    d.text((W - MARGIN - text_w(f_utc, u), y + 3), u, font=f_utc, fill=RED)
    y += 24
    d.line([MARGIN, y, W - MARGIN, y], fill=INK, width=2)
    y += 4

    # ---- ticker (red band)
    ty = y
    d.rectangle([MARGIN, ty, W - MARGIN, ty + 20], fill=RED)
    f_tick = SANS_B(13)
    tw = text_w(f_tick, TICKER)
    if tw > CW - 16:
        WARN.append(f"ticker too wide: {tw:.0f}px > {CW - 16}")
    d.text((MARGIN + 8, ty + 3), TICKER, font=f_tick, fill=(255, 255, 255))
    y = ty + 20 + 2

    # ---- numbers strip (label BELOW number — D-02 fix)
    ny = y
    f_nh = SANS_B(11)
    d.text((MARGIN, ny), "MONDAY IN NUMBERS", font=f_nh, fill=RED)
    cell_w = CW / 6.0
    f_num = SERIF_B(26)
    f_lab = SANS(10)
    for i, (num, lab) in enumerate(NUMBERS):
        cx = MARGIN + cell_w * i + cell_w / 2
        d.text((cx - text_w(f_num, num) / 2, ny + 12), num, font=f_num, fill=INK)
        if text_w(f_lab, lab) > cell_w - 8:
            WARN.append(f"number label too wide: {lab}")
        d.text((cx - text_w(f_lab, lab) / 2, ny + 40), lab, font=f_lab, fill=GRAY)
    d.line([MARGIN, ny + 50, W - MARGIN, ny + 50], fill=LINE, width=1)
    reg("number-strip", MARGIN, ny, CW, 52)
    y = ny + 52 + 2

    # ---- 3 lead cards
    ly = y
    lead_w = (CW - 16) / 3.0
    lead_h = 210
    for i, s in enumerate(LEADS):
        x = MARGIN + i * (lead_w + 8)
        d.rectangle([x, ly, x + lead_w, ly + lead_h], fill=CARD, outline=CARD_LINE)
        d.rectangle([x, ly, x + lead_w, ly + 3], fill=RED)
        cx = x + 8
        cy = ly + 6
        badge(d, cx + 11, cy + 11, 11, s["n"])
        f_fig = SERIF_B(19)
        d.text((cx + 28, cy + 2), s["figure"], font=f_fig, fill=INK)
        f_reg = SANS_B(10)
        if (28 + text_w(f_fig, s["figure"]) >
                lead_w - 8 - text_w(f_reg, s["region"]) - 3):
            WARN.append(f"lead {s['n']} header collision: figure "
                        f"'{s['figure']}' vs region '{s['region']}'")
        d.text((x + lead_w - 8 - text_w(f_reg, s["region"]), cy + 5),
               s["region"], font=f_reg, fill=RED)
        iy = ly + 34
        SCENES[s["scene"]](d, x + 8, iy, lead_w - 16, 60)
        hy = iy + 60 + 5
        f_h = SERIF_B(15)
        hl = wrap(s["headline"], f_h, lead_w - 16)
        if len(hl) > 2:
            WARN.append(f"lead {s['n']} headline {len(hl)} lines")
        hy = draw_wrapped(d, hl[:2], x + 8, hy, f_h, INK, 17)
        f_b = SANS(11)
        bl = wrap(s["body"], f_b, lead_w - 16)
        if len(bl) > 3:
            WARN.append(f"lead {s['n']} body {len(bl)} lines: {s['body'][:40]}")
        hy = draw_wrapped(d, bl[:3], x + 8, hy + 2, f_b, INK, 13)
        f_w = SANS_I(10)
        wl = wrap("WHY IT MATTERS: " + s["why"], f_w, lead_w - 16)
        if len(wl) > 1:
            WARN.append(f"lead {s['n']} WHY truncated to 1 line")
        hy = draw_wrapped(d, wl[:1], x + 8, hy + 2, f_w, (90, 60, 20), 12)
        f_s = SANS(10)
        src = "Source: " + s["source"]
        src_y = hy + 4
        if src_y + 12 > ly + lead_h - 3:
            WARN.append(f"lead {s['n']} source overflows card bottom")
        d.text((x + 8, src_y), src, font=f_s, fill=GRAY)
        sw = status_tag(d, x + lead_w - 8 - 62, src_y, s["status"])
        reg(f"story-{s['n']}", x, ly, lead_w, lead_h)
    y = ly + lead_h + 2

    # ---- 10 small cards, 2 rows of 5
    small_w = (CW - 32) / 5.0
    small_h = 160
    for row in range(2):
        ry = y + row * (small_h + 6)
        for col in range(5):
            s = SMALL[row * 5 + col]
            x = MARGIN + col * (small_w + 8)
            d.rectangle([x, ry, x + small_w, ry + small_h], fill=CARD, outline=CARD_LINE)
            cy = ry + 5
            badge(d, x + 8 + 9, cy + 9, 9, s["n"])
            f_fig = SERIF_B(13)
            d.text((x + 26, cy + 2), s["figure"], font=f_fig, fill=INK)
            f_reg = SANS_B(9)
            # header collision guard: figure must clear the region tag
            if (26 + text_w(f_fig, s["figure"]) >
                    small_w - 6 - text_w(f_reg, s["region"]) - 3):
                WARN.append(f"small {s['n']} header collision: figure "
                            f"'{s['figure']}' vs region '{s['region']}'")
            d.text((x + small_w - 6 - text_w(f_reg, s["region"]), cy + 4),
                   s["region"], font=f_reg, fill=RED)
            iy = ry + 28
            SCENES[s["scene"]](d, x + 6, iy, small_w - 12, 46)
            hy = iy + 46 + 4
            f_h = SERIF_B(12)
            hl = wrap(s["headline"], f_h, small_w - 12)
            if len(hl) > 2:
                WARN.append(f"small {s['n']} headline {len(hl)} lines")
            hy = draw_wrapped(d, hl[:2], x + 6, hy, f_h, INK, 14)
            f_b = SANS(10)
            bl = wrap(s["body"], f_b, small_w - 12)
            if len(bl) > 3:
                WARN.append(f"small {s['n']} body {len(bl)} lines")
            hy = draw_wrapped(d, bl[:3], x + 6, hy + 1, f_b, INK, 12)
            # source on its own line AFTER the body (never a fixed y, never
            # sharing the line with a status tag — that overlap was v1 D-01).
            # Small cards carry no status tag; the leads carry the tags and
            # the footer legend defines them.
            f_s = SANS(9)
            src_txt = s["source"]
            if text_w(f_s, src_txt) > small_w - 12:
                WARN.append(f"small {s['n']} source too wide: "
                            f"{text_w(f_s, src_txt):.0f}px")
                src_txt = src_txt.replace(", 7 Dec 2026", ", 7 Dec")
            src_y = max(ry + small_h - 14, hy + 4)
            if src_y + 10 > ry + small_h - 2:
                WARN.append(f"small {s['n']} source overflows card bottom")
            d.text((x + 6, src_y), src_txt, font=f_s, fill=GRAY)
    reg("small-row1", MARGIN, y, CW, small_h)
    reg("small-row2", MARGIN, y + small_h + 6, CW, small_h)
    y = y + 2 * small_h + 6 + 2

    # ---- region bars
    ry = y
    f_rb = SANS(11)
    parts = []
    for name, cnt in REGION_BARS:
        parts.append(f"{name} {cnt}")
    rb = "REGIONS  \u2014  " + "  \u2022  ".join(parts)
    if text_w(f_rb, rb) > CW:
        WARN.append(f"region bars too wide: {text_w(f_rb, rb):.0f}px")
    d.text((MARGIN, ry), rb, font=f_rb, fill=INK)
    reg("region-bars", MARGIN, ry, CW, 20)
    y = ry + 20 + 4

    # ---- world map with numbered pins
    my = y
    f_ml = SANS_B(11)
    d.text((MARGIN, my), "THE WORLD \u2014 WHERE THE STORIES ARE",
           font=f_ml, fill=INK)
    d.text((W - MARGIN - text_w(f_ml, "RED = STORIES 1-13   \u2022   NAVY = ALSO ON"),
            my), "RED = STORIES 1-13   \u2022   NAVY = ALSO ON",
           font=SANS(10), fill=GRAY)
    mbox = (MARGIN + 6, my + 16, W - MARGIN - 6, my + 84)
    d.rectangle([mbox[0] - 4, mbox[1] - 4, mbox[2] + 4, mbox[3] + 4],
                fill=(226, 234, 242), outline=CARD_LINE)
    for poly in CONTINENTS:
        pts = [lonlat(mbox, lo, la) for lo, la in poly]
        d.polygon(pts, fill=(214, 204, 178), outline=(150, 140, 120))
    for n, lo, la, col, dx, dy in PINS:
        px, py = lonlat(mbox, lo, la)
        cx, cy = px + dx, py + dy
        if dx or dy:
            d.line([px, py, cx, cy], fill=GRAY, width=1)
            d.ellipse([px - 2, py - 2, px + 2, py + 2], fill=col)
        r = 7 if col == RED else 6
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col,
                  outline=(255, 255, 255), width=1)
        f_p = SANS_B(8)
        t = str(n)
        d.text((cx - text_w(f_p, t) / 2, cy - 5), t, font=f_p, fill=(255, 255, 255))
    reg("map-labels", MARGIN, my, CW, 88)
    y = my + 88 + 4

    # ---- ALSO ON (two columns, one line per story — D-05 fix)
    ay = y
    f_ah = SANS_B(12)
    d.text((MARGIN, ay), "ALSO ON \u2014 MONDAY 7 DECEMBER 2026", font=f_ah, fill=INK)
    f_a = SANS(9)
    col_w = (CW - 16) / 2.0
    lh = 10
    for i, (n, head, place, src) in enumerate(ALSO_ON):
        col = 0 if i < 9 else 1
        row = i if i < 9 else i - 9
        x = MARGIN + col * (col_w + 16)
        line = f"{n}. {head} \u2014 {place}, {src}, 7 Dec"
        if text_w(f_a, line) > col_w:
            WARN.append(f"also-on {n} too wide: {text_w(f_a, line):.0f}px > {col_w:.0f}")
        d.text((x, ay + 16 + row * lh), line, font=f_a, fill=INK)
    reg("also-on", MARGIN, ay, CW, 104)
    y = ay + 104 + 4

    # ---- date-check box (line-height >= 15px — L3)
    dy = y
    d.rectangle([MARGIN, dy, W - MARGIN, dy + 78], fill=(255, 248, 240),
                outline=RED, width=1)
    f_dc = SANS_B(11)
    d.text((MARGIN + 8, dy + 5), "DATE CHECK \u2014 LEFT OUT: NOT MONDAY 7 DECEMBER",
           font=f_dc, fill=RED)
    f_d = SANS(10)
    for i, (what, when, src) in enumerate(DATE_CHECK):
        line = f"\u2022  {what} \u2014 {when} ({src}) \u2014 LEFT OUT"
        if text_w(f_d, line) > CW - 16:
            WARN.append(f"date-check {i} too wide")
        d.text((MARGIN + 8, dy + 20 + i * 15), line, font=f_d, fill=INK)
    reg("date-check", MARGIN, dy, CW, 78)
    y = dy + 78 + 4

    # ---- footer
    fy = y
    f_f = SANS(10)
    leg = ("\u25a0 CONFIRMED   \u25a0 OFFICIAL   \u25a0 REPORTED   \u25a0 CLAIM    "
           "All 31 stories happened or were first reported on Mon 7 Dec 2026 "
           "(any time zone). Drawn scenes, not photos.")
    if text_w(f_f, leg) > CW:
        WARN.append(f"footer too wide: {text_w(f_f, leg):.0f}px")
    d.text((MARGIN, fy), leg, font=f_f, fill=GRAY)
    y = fy + 16

    if y > H - 4:
        WARN.append(f"page overflow: bottom y={y} > {H - 4}")
    return img


def main():
    img = build()
    out = "/output/entry.png"
    os.makedirs("/output", exist_ok=True)
    img.save(out, "PNG")
    size = os.path.getsize(out)
    print(f"wrote {out}: {img.size[0]}x{img.size[1]}, {size} bytes "
          f"({'OK' if size <= 1048576 else 'OVER 1 MiB'})")
    # regions.json next to this file (build dir), from layout constants.
    # Gate-only artifact: main.py never reads it at runtime and it is already
    # committed. The grader mounts /bot read-only, so a write there raises
    # PermissionError — skip gracefully instead of failing the run.
    here = os.path.dirname(os.path.abspath(__file__))
    try:
        with open(os.path.join(here, "regions.json"), "w") as f:
            json.dump({"regions": [REGIONS[k] for k in sorted(REGIONS)]}, f, indent=2)
        print(f"wrote regions.json: {sorted(REGIONS)}")
    except OSError as e:
        print(f"regions.json not written (dir read-only, skipped): {e}")
    if WARN:
        print("WARNINGS:")
        for w in WARN:
            print(f"  !! {w}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
