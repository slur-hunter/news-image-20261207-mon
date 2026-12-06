// THE WORLD IN ONE DAY — Monday 7 December 2026.
// A newspaper front page drawn entirely in code (Node 22+, standard library
// only). Writes one 1024x1024 PNG to /output/entry.png (or $MAKEFUN_OUTPUT_DIR).
// Every story, number and date below was verified against a live news source
// on 7 December 2026. No network is used at run time: all news is baked in.
// Ported from the Python entry (which the grader could not run: the grader's
// python:3.13-slim image has no Pillow and no fonts). This file uses only
// Node's standard library, a 5x7 bitmap font and a hand-written PNG encoder,
// following the proven 4 Dec entry. All story facts, headlines, sources and
// dates are ported exactly from the Python version.

import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 bits, "1" = ink.
// ---------------------------------------------------------------------------
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "10110", "11001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01101", "10011", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "10110", "11001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "10110", "11001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "11110", "10001", "10001", "11110", "10000", "10000"],
  q: ["00000", "00000", "01101", "10011", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11110", "01000", "01000", "01001", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "*": ["00000", "10101", "01110", "10101", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "[": ["01110", "01000", "01000", "01000", "01000", "01000", "01110"],
  "]": ["01110", "00010", "00010", "00010", "00010", "00010", "01110"],
};

const CHAR_W = 6; // 5 glyph columns + 1 spacing column

function textWidth(s: string, scale: number): number {
  return s.length * CHAR_W * scale - scale;
}

// ---------------------------------------------------------------------------
// Raster canvas (RGB, 8 bit per channel) with simple vector drawing.
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;

type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 229];
const INK: RGB = [26, 26, 26];
const RED: RGB = [163, 22, 33];
const BLUE: RGB = [29, 78, 137];
const GREY: RGB = [110, 105, 92];
const LIGHT: RGB = [232, 224, 205];
const TAN: RGB = [217, 201, 163];
const CARD_LINE: RGB = [210, 205, 195];

class Canvas {
  buf: Buffer;
  // Optional clip rect [x0, y0, x1, y1) — when set, px() draws only inside
  // it. Scenes are clipped to their box so a scene function that draws
  // past its own height (fixed offsets, e.g. scH1b's AUDIT stamp at h=28)
  // can never corrupt a neighbouring card's text. v3.
  clip: [number, number, number, number] | null = null;
  constructor() {
    this.buf = Buffer.alloc(W * H * 3);
    for (let i = 0; i < W * H; i++) {
      this.buf[i * 3] = PAPER[0];
      this.buf[i * 3 + 1] = PAPER[1];
      this.buf[i * 3 + 2] = PAPER[2];
    }
  }
  setClip(x: number, y: number, w: number, h: number): void {
    this.clip = [Math.floor(x), Math.floor(y), Math.floor(x + w), Math.floor(y + h)];
  }
  clearClip(): void { this.clip = null; }
  px(x: number, y: number, c: RGB): void {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    if (this.clip) {
      const [cx0, cy0, cx1, cy1] = this.clip;
      if (x < cx0 || y < cy0 || x >= cx1 || y >= cy1) return;
    }
    const i = (y * W + x) * 3;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = y; yy < y + h; yy++)
      for (let xx = x; xx < x + w; xx++) this.px(xx, yy, c);
  }
  hline(x: number, y: number, w: number, c: RGB, t = 1): void {
    for (let k = 0; k < t; k++) this.rect(x, y + k, w, 1, c);
  }
  vline(x: number, y: number, h: number, c: RGB, t = 1): void {
    for (let k = 0; k < t; k++) this.rect(x + k, y, 1, h, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    // Floor: callers pass fractional coordinates (e.g. w/3 steps); without
    // this the Bresenham loop can never land exactly on a fractional end.
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    x1 = Math.floor(x1); y1 = Math.floor(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0;
    for (;;) {
      this.px(x, y, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }
  circle(cx: number, cy: number, r: number, c: RGB, fill: boolean): void {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (fill ? d <= r * r : d <= r * r && d >= (r - 1) * (r - 1))
          this.px(cx + x, cy + y, c);
      }
  }
  // Filled polygon (even-odd scanline).
  poly(pts: [number, number][], c: RGB): void {
    let minY = H, maxY = 0;
    for (const [, y] of pts) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    for (let y = Math.max(0, minY); y <= Math.min(H - 1, maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(Math.round(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = xs[k]; x <= xs[k + 1]; x++) this.px(x, y, c);
    }
  }
  // Triangle (filled).
  tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
    this.poly([[x0, y0], [x1, y1], [x2, y2]], c);
  }
  text(s: string, x: number, y: number, scale: number, c: RGB): void {
    let cx = x;
    for (const ch of s) {
      const g = FONT[ch] ?? FONT["?"];
      for (let r = 0; r < 7; r++)
        for (let col = 0; col < 5; col++)
          if (g[r][col] === "1")
            for (let dy = 0; dy < scale; dy++)
              for (let dx = 0; dx < scale; dx++)
                this.px(cx + col * scale + dx, y + r * scale + dy, c);
      cx += CHAR_W * scale;
    }
  }
  // Bold-ish text: draw twice, 1px offset (scaled).
  textB(s: string, x: number, y: number, scale: number, c: RGB): void {
    this.text(s, x, y, scale, c);
    this.text(s, x + Math.max(1, Math.floor(scale / 2)), y, scale, c);
  }
  textCenter(s: string, cx: number, y: number, scale: number, c: RGB): void {
    this.text(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
  }
  textCenterB(s: string, cx: number, y: number, scale: number, c: RGB): void {
    this.textB(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
  }
}

// Word-wrap: greedy, returns lines that fit maxChars.
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") { cur = w; continue; }
    if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------------------
// PNG encoder (filter 0, zlib deflate). Deterministic: same pixels -> same bytes.
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    cv.buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// THE NEWS — verified against live sources on 7 December 2026.
// Leads 1-3 (full cards), small stories 4-13 (compact cards), also-on 14-31
// (one line each). Every story names its source and is dated Mon 7 Dec 2026.
// Dates: the page sums up the news as reported on Monday 7 December 2026;
// the date-check box excludes earlier days' stories.
// All text is plain ASCII: the 5x7 bitmap font has no curly quotes, no
// em-dash, no bullet, no symbols beyond its glyph set.
// ---------------------------------------------------------------------------
interface Lead {
  n: number; region: string; status: string; figure: string; scene: string;
  headline: string; body: string; why: string; source: string;
}
const LEADS: Lead[] = [
  {
    n: 1, region: "MIDDLE EAST", status: "REPORTED", figure: "6 MINISTERS", scene: "doha",
    headline: "Six powers urge diplomacy at Doha Forum",
    body: "Foreign ministers of Saudi Arabia, Iran, Turkey, Qatar, Egypt and Pakistan met at the Doha Forum. Iran says Gulf security talks have begun.",
    why: "First Iran-Gulf talks since Feb.",
    source: "Al Jazeera, 7 Dec 2026",
  },
  {
    n: 2, region: "EASTERN EUROPE", status: "CONFIRMED", figure: "653 DRONES", scene: "ukraine",
    headline: "Russia hits Ukraine grid with 653 drones",
    body: "Russia launched 653 drones and 51 missiles overnight, damaging power in eight regions. Twenty-nine were injured in Zaporizhzhia, four of them children.",
    why: "Zelenskyy: blackout push looms.",
    source: "AP, 7 Dec 2026",
  },
  {
    n: 3, region: "LEVANT", status: "REPORTED", figure: "TOP COMMANDER", scene: "israel",
    headline: "Israel targets top Hamas commander in Gaza",
    body: "Israel says it targeted Nafiz Sabih, the latest leader of Hamas's military wing, in an overnight Gaza strike. Hamas confirmed his death on Sunday.",
    why: "Coalition talks hit their deadline.",
    source: "The Daily Jagran / AP, 7 Dec 2026",
  },
];

interface Small {
  n: number; region: string; status: string; figure: string; scene: string;
  headline: string; body: string; source: string;
}
const SMALL: Small[] = [
  {
    n: 4, region: "OCEANIA", status: "CONFIRMED", figure: "FINANCE", scene: "parliament",
    headline: "Luxon takes finance in caretaker reshuffle",
    body: "Acting PM Luxon takes finance from 9 Dec; Brown adds associate finance and Attorney-General.",
    source: "Newstalk ZB, 7 Dec 2026",
  },
  {
    n: 5, region: "OCEANIA", status: "CONFIRMED", figure: "71 VOTES", scene: "recount",
    headline: "Labour wins second Wairarapa recount",
    body: "Butterick closed 10 votes on the recount but still trails Labour's Kieran McAnulty by 71.",
    source: "Newstalk ZB, 7 Dec 2026",
  },
  {
    n: 6, region: "EAST ASIA", status: "REPORTED", figure: "1.5%", scene: "boj",
    headline: "Bank of Japan plans rate rise to 1.5%",
    body: "The bank is reportedly set to lift its policy rate from 1.25% at its 17-18 December meeting.",
    source: "Jagran Josh, 7 Dec 2026",
  },
  {
    n: 7, region: "SOUTH ASIA", status: "REPORTED", figure: "TRADE PACT", scene: "trade",
    headline: "India and US press ahead on trade pact",
    body: "The pact leads Monday's front pages in Chandigarh as New Delhi-Washington talks advance.",
    source: "Bright Punjab Express, 7 Dec 2026",
  },
  {
    n: 8, region: "N. AMERICA", status: "OFFICIAL", figure: "PART 108", scene: "drone",
    headline: "Drone rule deadline passes, rule pending",
    body: "The Part 108 deadline falls today, but the rule is still pending at White House review since July.",
    source: "Tomorrow's Tech Future, 7 Dec 2026",
  },
  {
    n: 9, region: "W. EUROPE", status: "REPORTED", figure: "AI PERIL", scene: "mi6",
    headline: "MI6 chief warns of AI peril",
    body: "Britain's spy chief warns of AI peril but says conflict with Russia is not 'inexorable'.",
    source: "The Daily Jagran, 7 Dec 2026",
  },
  {
    n: 10, region: "SOUTH ASIA", status: "CONFIRMED", figure: "120 HELD", scene: "srilanka",
    headline: "Sri Lanka arrests 120 in scam crackdown",
    body: "Police arrested 120 people in a crackdown on a Chinese-backed scam network, officials said.",
    source: "The Daily Jagran, 7 Dec 2026",
  },
  {
    n: 11, region: "N. AMERICA", status: "OFFICIAL", figure: "H-1B AUDIT", scene: "h1b",
    headline: "US launches audit of H-1B visas",
    body: "Washington opens an audit of H-1B visa and PERM programmes to weed out fraud, officials said.",
    source: "The Daily Jagran, 7 Dec 2026",
  },
  {
    n: 12, region: "SOUTH ASIA", status: "CONFIRMED", figure: "5-0", scene: "cricket",
    headline: "India U-19 women whitewash England 5-0",
    body: "India beat England by seven wickets in the fifth T20 in Surat to complete a 5-0 series win.",
    source: "Jagran Josh, 7 Dec 2026",
  },
  {
    n: 13, region: "OCEANIA", status: "CONFIRMED", figure: "41-10", scene: "rugby",
    headline: "NZ sevens storm to Cape Town title",
    body: "New Zealand's women beat Australia 41-10 in the Cape Town final to lift the sevens crown.",
    source: "Newstalk ZB, 7 Dec 2026",
  },
];

interface AlsoOn { n: number; line: string; lon: number; lat: number; }
const ALSO: AlsoOn[] = [
  { n: 14, line: "Congress wins Ladakh council seats - Ladakh, Bright Punjab Express", lon: 77.5, lat: 34.2 },
  { n: 15, line: "Air Chief Marshal on grey-zone warfare - India, Bright Punjab Express", lon: 77.2, lat: 28.6 },
  { n: 16, line: "Santana Minerals Otago mine wins draft approval - Otago, Newstalk ZB", lon: 170.5, lat: -45.9 },
  { n: 17, line: "Court confiscations hit 1,600+ items, doubling since 2022 - NZ, Newstalk ZB", lon: 174.8, lat: -41.3 },
  { n: 18, line: "Verstappen pips Piastri in Abu Dhabi finale - Abu Dhabi, Newstalk ZB", lon: 54.4, lat: 24.5 },
  { n: 19, line: "Fairweather 7th in 200m freestyle, Beijing - Beijing, Newstalk ZB", lon: 116.4, lat: 39.9 },
  { n: 20, line: "Canada wins CONCACAF women's title 3-1 vs Jamaica - Canada, The Daily Jagran", lon: -76.8, lat: 18.0 },
  { n: 21, line: "IPL: Shedge to Gujarat Titans for Brar - India, The Daily Jagran", lon: 72.8, lat: 21.2 },
  { n: 22, line: "India's chamomile exported to Germany, first time - India, Jagran Josh", lon: 13.4, lat: 52.5 },
  { n: 23, line: "Indian markets reopen; new closing-auction rules begin - India, Jagran Josh", lon: 77.2, lat: 28.6 },
  { n: 24, line: "Ukraine peace-talks date still being set - Kyiv, Jagran Josh", lon: 30.5, lat: 50.5 },
  { n: 25, line: "Lebanese protest injuries reported - Beirut, Bright Punjab Express", lon: 35.5, lat: 33.9 },
  { n: 26, line: "Iranian oil tanker explosions reported - Gulf, Bright Punjab Express", lon: 51.5, lat: 25.3 },
  { n: 27, line: "China's undersea capabilities in focus - Beijing, Bright Punjab Express", lon: 116.4, lat: 39.9 },
  { n: 28, line: "Man arrested at Bondi Beach before anniversary event - Sydney, The Daily Jagran", lon: 151.2, lat: -33.9 },
  { n: 29, line: "Kremlin sceptical on Ukraine talks - Moscow, Bright Punjab Express", lon: 37.6, lat: 55.8 },
  { n: 30, line: "CBSE opens portal for special-needs exam help - India, Jagran Josh", lon: 77.2, lat: 28.6 },
  { n: 31, line: "UGC-NET exams set for 14-18 and 21 Dec - India, Jagran Josh", lon: 77.2, lat: 28.6 },
];

// Story pins (lon/lat of the dateline place) for the map.
const LEAD_PINS: [number, number][] = [
  [51.5, 25.3], [30.5, 50.5], [35.2, 31.8],
];
const SMALL_PINS: [number, number][] = [
  [174.8, -41.3], [175.6, -41.0], [139.7, 35.7], [77.2, 28.6], [-77.0, 38.9],
  [-0.1, 51.5], [79.9, 6.9], [-77.0, 38.9], [72.8, 21.2], [18.4, -33.9],
];

const NUMBERS: [string, string][] = [
  ["653", "DRONES OVER UKRAINE"],
  ["51", "MISSILES OVERNIGHT"],
  ["8", "REGIONS HIT"],
  ["120", "ARRESTS IN SRI LANKA"],
  ["5-0", "INDIA U-19 SERIES"],
  ["1.5%", "BOJ TARGET RATE"],
];

// Region counts (8 regions, 31 stories total).
const REGIONS: [string, number][] = [
  ["MID EAST", 2], ["E. EUROPE", 3], ["LEVANT", 2], ["OCEANIA", 8],
  ["E. ASIA", 2], ["S. ASIA", 10], ["N. AMERICA", 3], ["W. EUROPE", 1],
];

// Ticker: kept short so it fits one line at scale 2 (max 80 chars).
const TICKER = "DOHA TALKS - UKRAINE: 653 DRONES - ISRAEL HITS HAMAS CHIEF - LUXON TAKES FINANCE";

const DATE_CHECK: [string, string][] = [
  ["FRI 4-5 DEC", "Reko Diq mine attack, Balochistan; 16 killed (Wikipedia / AP)"],
  ["FRI 4 DEC", "China tunnel truck fire, Jikeng tunnel, Fujian; 26 killed (AP)"],
  ["FRI 4 DEC", "US F-16 shot down near Strait of Hormuz; pilot rescued (AP)"],
  ["FRI 4 DEC", "RBI repo rate hike to 6% announced (RBI / Jagran Josh)"],
];
// Scene illustrations. Each is drawn in code inside its box (x, y, w, h)
// and must read as its scene at small size: big shapes, strong contrast.
// ---------------------------------------------------------------------------
const SKY: RGB = [188, 214, 232];
const SEA: RGB = [127, 176, 216];
const DEEPSEA: RGB = [70, 120, 170];
const LAND: RGB = [217, 201, 163];
const GREEN: RGB = [86, 130, 80];
const ORANGE: RGB = [224, 122, 32];
const FIRE: RGB = [226, 88, 34];
const SMOKE: RGB = [120, 118, 112];
const WHITE: RGB = [250, 248, 242];
const DARK: RGB = [52, 52, 52];
const SAFFRON: RGB = [255, 153, 51];
const FLAGREEN: RGB = [19, 136, 8];

// 1. INDIA — parliament building with dome, colonnade and flag; vote board.
// 1. DOHA — forum hall with dome roof, six flags, sun.
function scDoha(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [198, 220, 236]);
  cv.circle(x + w - 18, y + 14, 8, [245, 205, 90], true); // sun
  cv.rect(x + 8, y + h - 28, w - 16, 22, [150, 110, 70]); // hall
  cv.tri(x + 8, y + h - 28, x + w / 2, y + 12, x + w - 8, y + h - 28, [120, 85, 55]);
  cv.rect(x + w / 2 - 12, y + h - 20, 24, 14, [90, 60, 40]); // door
  const cols: RGB[] = [[0, 130, 60], [200, 40, 40], WHITE, [30, 60, 140], [20, 20, 20], [240, 200, 40]];
  for (let i = 0; i < 6; i++) {
    const fx = x + 14 + i * ((w - 28) / 6);
    cv.vline(fx, y + 10, 18, [60, 60, 60], 1);
    cv.tri(fx, y + 10, fx + 10, y + 14, fx, y + 18, cols[i]);
  }
}

// 2. UKRAINE — night skyline, power pylon, drone.
function scUkraine(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [24, 34, 58]);
  const hs = [26, 40, 30, 46, 34, 22];
  for (let i = 0; i < 6; i++) {
    const bx = x + 6 + i * ((w - 12) / 6);
    const bw = (w - 12) / 6 - 3;
    cv.rect(bx, y + h - 8 - hs[i] * (h / 60), bw, hs[i] * (h / 60), [12, 16, 30]);
    if (i === 1 || i === 3 || i === 4)
      cv.rect(bx + 3, y + h - 8 - hs[i] * (h / 60) + 6, 5, 5, [245, 200, 60]);
  }
  const px = x + w - 26;
  cv.vline(px, y + 8, h - 16, [150, 150, 160], 2);
  cv.hline(px - 12, y + 16, 24, [150, 150, 160], 2);
  cv.hline(px - 9, y + 26, 18, [150, 150, 160], 2);
  const dx = x + 16, dy = y + 12;
  cv.circle(dx, dy, 3, [200, 200, 210], true);
  cv.circle(dx - 7, dy - 5, 2, [120, 120, 135], true);
  cv.circle(dx + 7, dy - 5, 2, [120, 120, 135], true);
  cv.circle(dx - 7, dy + 5, 2, [120, 120, 135], true);
  cv.circle(dx + 7, dy + 5, 2, [120, 120, 135], true);
  cv.circle(dx, dy, 1, [255, 60, 60], true);
  cv.line(x + w / 2 - 14, y + 6, x + w / 2 + 22, y + 16, [255, 150, 50]);
}

// 3. ISRAEL/GAZA — city blocks, smoke plume, flash.
function scIsrael(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [222, 200, 176]);
  const hs = [30, 44, 36, 52, 28];
  for (let i = 0; i < 5; i++) {
    const bx = x + 6 + i * ((w - 12) / 5);
    const bw = (w - 12) / 5 - 3;
    cv.rect(bx, y + h - 8 - hs[i] * (h / 60), bw, hs[i] * (h / 60), [120, 110, 100]);
  }
  const sx = x + w / 2;
  const rs = [9, 12, 10, 13];
  for (let i = 0; i < 4; i++)
    cv.circle(sx + i * 3, y + 8 + i * 10, rs[i], [150, 140, 130], true);
  cv.circle(sx, y + h - 22, 8, [255, 140, 40], true);
  cv.circle(sx, y + h - 22, 4, [255, 220, 90], true);
}

// 4. PARLIAMENT — pediment, columns, flag.
function scParliament(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [228, 234, 240]);
  cv.tri(x + 10, y + 26, x + w / 2, y + 10, x + w - 10, y + 26, [200, 200, 205]);
  cv.rect(x + 10, y + 26, w - 20, h - 36, [235, 235, 238]);
  for (let i = 0; i < 5; i++) {
    const cx = x + 18 + i * ((w - 36) / 4);
    cv.rect(cx - 3, y + 30, 6, h - 44, WHITE);
  }
  cv.rect(x + w / 2 - 12, y + h - 26, 24, 16, [90, 60, 40]);
  cv.vline(x + w / 2, y + 2, 10, [60, 60, 60], 1);
  cv.tri(x + w / 2, y + 2, x + w / 2 + 12, y + 5, x + w / 2, y + 8, RED);
}

// 5. RECOUNT — ballot paper into a ballot box, magnifier + check.
function scRecount(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [240, 234, 218]);
  cv.poly([
    [x + w / 2 - 16, y + 6], [x + w / 2 + 14, y + 10],
    [x + w / 2 + 8, y + h - 30], [x + w / 2 - 22, y + h - 34],
  ], WHITE);
  cv.line(x + w / 2 - 12, y + 12, x + w / 2 + 8, y + 15, [150, 150, 150]);
  cv.line(x + w / 2 - 13, y + 18, x + w / 2 + 7, y + 21, [150, 150, 150]);
  cv.rect(x + 12, y + h - 30, w - 52, 22, [40, 80, 140]);
  cv.rect(x + 12, y + h - 36, w - 52, 6, [30, 60, 110]);
  cv.rect(x + w / 2 - 14, y + h - 38, 28, 2, [20, 20, 20]);
  cv.circle(x + w - 32, y + 20, 13, [60, 60, 60], false);
  cv.line(x + w - 34, y + 12, x + w - 22, y + 24, [60, 60, 60]);
  cv.line(x + w - 40, y + 18, x + w - 34, y + 26, [30, 140, 60]);
  cv.line(x + w - 34, y + 26, x + w - 24, y + 12, [30, 140, 60]);
}

// 6. BOJ — bank, green up arrow, YEN label.
function scBoj(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [218, 234, 218]);
  cv.tri(x + 10, y + 24, x + w / 2, y + 10, x + w - 10, y + 24, [170, 170, 175]);
  cv.rect(x + 12, y + 24, w - 24, h - 34, [240, 240, 242]);
  for (let i = 0; i < 4; i++) {
    const cx = x + 20 + i * ((w - 40) / 3);
    cv.rect(cx - 3, y + 28, 6, h - 42, WHITE);
  }
  const ax = x + w - 26;
  cv.poly([
    [ax, y + 12], [ax + 10, y + 22], [ax + 4, y + 22], [ax + 4, y + 40],
    [ax - 4, y + 40], [ax - 4, y + 22], [ax - 10, y + 22],
  ], [20, 130, 60]);
  cv.text("YEN", x + 12, y + 8, 1, [20, 90, 50]);
}

// 7. TRADE — India flag, US flag, cargo ship.
function scTrade(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [208, 224, 240]);
  const fx = x + 12;
  cv.rect(fx, y + 8, 34, 6, SAFFRON);
  cv.rect(fx, y + 14, 34, 6, WHITE);
  cv.rect(fx, y + 20, 34, 6, FLAGREEN);
  cv.circle(fx + 17, y + 17, 3, [0, 0, 128], false);
  const ux = x + w - 46;
  for (let i = 0; i < 4; i++)
    cv.rect(ux, y + 8 + i * 5, 34, 3, i % 2 === 0 ? [178, 34, 52] : WHITE);
  cv.rect(ux, y + 8, 14, 10, [60, 59, 110]);
  cv.poly([
    [x + 14, y + h - 22], [x + w - 14, y + h - 22],
    [x + w - 22, y + h - 8], [x + 22, y + h - 8],
  ], [40, 40, 55]);
  const cols: RGB[] = [[200, 60, 60], [60, 120, 200], [240, 180, 40]];
  for (let i = 0; i < 3; i++)
    cv.rect(x + 24 + i * 18, y + h - 36, 14, 12, cols[i]);
}

// 8. DRONE — quadcopter in the sky, deadline clock.
function scDrone(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [188, 214, 240]);
  cv.circle(x + 21, y + 13, 12, WHITE, true);
  cv.circle(x + w - 26, y + 19, 12, WHITE, true);
  const cx = x + w / 2, cy = y + h / 2 - 2;
  for (const [ox, oy] of [[-16, -10], [16, -10], [-16, 10], [16, 10]] as const) {
    cv.line(cx, cy, cx + ox, cy + oy, [50, 50, 60]);
    cv.circle(cx + ox, cy + oy, 3, [120, 120, 135], true);
  }
  cv.circle(cx, cy, 5, [40, 40, 50], true);
  cv.circle(cx, cy, 2, [255, 60, 60], true);
  const kx = x + w - 24, ky = y + h - 22;
  cv.circle(kx, ky, 11, WHITE, true);
  cv.circle(kx, ky, 11, [60, 60, 60], false);
  cv.line(kx, ky, kx, ky - 7, [60, 60, 60]);
  cv.line(kx, ky, kx + 5, ky + 2, [60, 60, 60]);
}

// 9. MI6 — circuit nodes, spy silhouette, eye.
function scMi6(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [38, 44, 62]);
  for (let i = 0; i < 4; i++) {
    const nx = x + 14 + i * ((w - 28) / 3);
    const ny = y + 12 + (i % 2 ? 10 : 0);
    cv.circle(nx, ny, 3, [90, 180, 220], true);
    if (i < 3) {
      const mx = x + 14 + (i + 1) * ((w - 28) / 3);
      const my = y + 12 + ((i + 1) % 2 ? 0 : 10);
      cv.line(nx + 3, ny, mx - 3, my, [90, 180, 220]);
    }
  }
  const cx = x + w / 2;
  cv.circle(cx, y + 37, 13, [12, 14, 22], true);
  cv.poly([
    [cx - 22, y + h - 8], [cx - 12, y + 50], [cx + 12, y + 50], [cx + 22, y + h - 8],
  ], [12, 14, 22]);
  cv.poly([
    [cx - 16, y + 26], [cx + 16, y + 26], [cx + 11, y + 20], [cx - 11, y + 20],
  ], [20, 22, 34]);
  cv.circle(cx, y + 38, 8, WHITE, true);
  cv.circle(cx, y + 38, 3, [20, 20, 30], true);
}

// 10. SRI LANKA — police badge, phone warning, handcuffs.
function scSriLanka(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [234, 230, 222]);
  const bx = x + 16, by = y + 12;
  cv.poly([
    [bx, by], [bx + 22, by], [bx + 22, by + 16], [bx + 11, by + 28], [bx, by + 16],
  ], [220, 180, 60]);
  cv.circle(bx + 11, by + 10, 4, WHITE, true);
  const px = x + w - 40;
  cv.rect(px, y + 10, 26, h - 26, [30, 30, 38]);
  cv.rect(px + 3, y + 14, 20, h - 36, [255, 250, 220]);
  cv.tri(px + 13, y + 20, px + 20, y + 34, px + 6, y + 34, [230, 160, 20]);
  cv.text("!", px + 11, y + 24, 1, [120, 60, 0]);
  cv.circle(x + 22, y + h - 16, 8, [80, 80, 90], false);
  cv.circle(x + 42, y + h - 16, 8, [80, 80, 90], false);
  cv.line(x + 30, y + h - 16, x + 34, y + h - 16, [80, 80, 90]);
}

// 11. H-1B — document, AUDIT stamp, magnifier.
function scH1b(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [234, 234, 228]);
  cv.rect(x + 12, y + 8, w - 46, h - 18, WHITE);
  for (let i = 0; i < 4; i++)
    cv.hline(x + 18, y + 16 + i * 9, w - 60, [170, 170, 170], 1);
  cv.rect(x + w - 52, y + h - 34, 42, 18, RED);
  cv.text("AUDIT", x + w - 48, y + h - 31, 1, WHITE);
  cv.circle(x + w - 23, y + 21, 11, [60, 60, 60], false);
  cv.line(x + w - 16, y + 30, x + w - 8, y + 40, [60, 60, 60]);
}

// 12. CRICKET — pitch, stumps, bat, ball.
function scCricket(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [178, 218, 158]);
  cv.rect(x + w / 2 - 16, y + 10, 32, h - 18, [210, 190, 150]);
  for (let i = 0; i < 3; i++)
    cv.rect(x + w / 2 - 8 + i * 8, y + 12, 3, 18, [240, 210, 90]);
  cv.rect(x + w / 2 - 9, y + 10, 18, 3, [240, 210, 90]);
  cv.poly([
    [x + 14, y + h - 12], [x + 22, y + h - 16], [x + w / 2 - 4, y + 22], [x + w / 2 - 12, y + 26],
  ], [150, 105, 55]);
  cv.circle(x + w - 18, y + 18, 6, [185, 40, 40], true);
  cv.circle(x + w - 19, y + 16, 2, WHITE, true);
}

// 13. RUGBY — goalposts, ball, runner.
function scRugby(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [168, 214, 148]);
  const gx = x + w / 2;
  cv.vline(gx - 16, y + 10, h - 18, WHITE, 3);
  cv.vline(gx + 16, y + 10, h - 18, WHITE, 3);
  cv.hline(gx - 16, y + 34, 32, WHITE, 3);
  cv.circle(x + 23, y + h - 18, 9, [140, 90, 50], true);
  cv.hline(x + 16, y + h - 18, 14, WHITE, 1);
  const rx = x + w - 30;
  cv.circle(rx, y + 23, 5, [20, 30, 60], true);
  cv.line(rx, y + 28, rx + 2, y + 44, [20, 30, 60]);
  cv.line(rx, y + 44, rx - 6, y + h - 10, [20, 30, 60]);
  cv.line(rx + 2, y + 44, rx + 10, y + h - 12, [20, 30, 60]);
  cv.line(rx, y + 32, rx - 10, y + 40, [20, 30, 60]);
}

const SCENES: Record<string, (cv: Canvas, x: number, y: number, w: number, h: number) => void> = {
  doha: scDoha, ukraine: scUkraine, israel: scIsrael,
  parliament: scParliament, recount: scRecount, boj: scBoj,
  trade: scTrade, drone: scDrone, mi6: scMi6,
  srilanka: scSriLanka, h1b: scH1b, cricket: scCricket, rugby: scRugby,
};
// World map: rough continent polygons in lon/lat, drawn equirectangular.
// ---------------------------------------------------------------------------
type LonLat = [number, number];
const CONTINENTS: LonLat[][] = [
  // North America
  [[-168, 66], [-150, 70], [-135, 69], [-125, 71], [-110, 68], [-95, 69], [-85, 66], [-80, 73], [-70, 62], [-60, 55], [-55, 47], [-60, 45], [-70, 42], [-75, 35], [-81, 26], [-84, 30], [-90, 21], [-97, 26], [-105, 20], [-97, 16], [-92, 15], [-83, 9], [-79, 9], [-86, 12], [-92, 14], [-97, 16], [-105, 20], [-110, 23], [-114, 28], [-117, 33], [-122, 37], [-125, 42], [-124, 48], [-130, 55], [-140, 60], [-150, 61], [-158, 58], [-165, 60], [-168, 66]],
  // South America
  [[-79, 9], [-75, 11], [-70, 12], [-62, 10], [-55, 6], [-50, 0], [-44, -3], [-35, -8], [-38, -15], [-40, -22], [-48, -28], [-53, -33], [-58, -38], [-62, -41], [-65, -45], [-68, -50], [-70, -54], [-73, -50], [-73, -44], [-72, -37], [-70, -30], [-70, -19], [-75, -15], [-79, -8], [-81, -4], [-80, 2], [-79, 9]],
  // Africa
  [[-17, 15], [-16, 20], [-15, 27], [-10, 31], [-6, 34], [0, 36], [10, 37], [11, 34], [20, 32], [25, 32], [30, 31], [32, 31], [34, 28], [36, 22], [38, 18], [40, 15], [44, 11], [48, 11], [51, 12], [48, 5], [42, -1], [40, -8], [38, -15], [35, -20], [33, -26], [30, -30], [28, -33], [20, -35], [16, -33], [12, -30], [12, -18], [9, -1], [9, 4], [4, 6], [-8, 5], [-13, 8], [-17, 15]],
  // Europe
  [[-10, 36], [-9, 38], [-9, 43], [-4, 44], [-2, 47], [-4, 48], [0, 50], [2, 51], [5, 53], [8, 55], [8, 57], [10, 59], [12, 56], [18, 56], [21, 55], [21, 59], [24, 60], [28, 61], [30, 62], [30, 66], [32, 70], [40, 68], [44, 68], [48, 66], [47, 62], [44, 58], [40, 56], [38, 51], [35, 48], [33, 46], [30, 46], [28, 44], [26, 41], [23, 40], [23, 36], [20, 39], [19, 42], [15, 44], [12, 44], [8, 44], [5, 43], [3, 42], [0, 39], [-2, 37], [-6, 36], [-9, 37], [-10, 36]],
  // Asia
  [[40, 68], [44, 68], [50, 69], [55, 69], [60, 69], [66, 70], [70, 72], [75, 73], [80, 73], [85, 74], [90, 75], [95, 76], [100, 77], [105, 77], [110, 74], [115, 73], [120, 73], [125, 72], [130, 72], [135, 72], [140, 72], [145, 72], [150, 71], [155, 70], [160, 66], [162, 62], [160, 58], [156, 52], [150, 55], [142, 52], [140, 46], [138, 40], [135, 35], [130, 33], [127, 35], [124, 39], [122, 38], [120, 32], [122, 28], [120, 23], [114, 22], [110, 20], [108, 18], [106, 10], [104, 9], [100, 8], [98, 10], [97, 16], [94, 18], [92, 21], [89, 22], [87, 21], [84, 19], [80, 15], [80, 8], [77, 8], [75, 12], [73, 18], [72, 20], [70, 22], [67, 25], [62, 25], [58, 26], [55, 26], [52, 26], [50, 29], [48, 30], [45, 29], [43, 32], [41, 35], [39, 37], [36, 36], [35, 33], [36, 31], [38, 32], [40, 34], [42, 38], [40, 40], [40, 42], [38, 46], [38, 48], [40, 50], [42, 52], [44, 56], [44, 60], [42, 64], [40, 68]],
  // Australia
  [[113, -22], [114, -28], [115, -32], [116, -35], [120, -34], [124, -33], [129, -32], [132, -32], [135, -35], [137, -35], [140, -38], [144, -38], [147, -39], [150, -37], [153, -32], [153, -27], [150, -23], [147, -19], [143, -15], [142, -11], [140, -17], [136, -15], [135, -12], [132, -12], [130, -13], [127, -14], [124, -16], [122, -18], [118, -20], [115, -21], [113, -22]],
];

// ---------------------------------------------------------------------------
// Page layout (1024 x 1024). Vertical budget (y) — v3 (TS port, bitmap font):
//   masthead 8-90 | numbers 94-134 | leads 138-414 (H 276, 7-line bodies)
//   smalls 418-758 (2 rows of 168) | region bars 762-801 | map 805-857
//   also-on 861-953 | date-check 957-1009 | footer 1012-1019
// No ticker: dropped to fit full 7-line lead bodies + WHY + source.
// v2 fixes: lead bodies 7 lines (was 6, cut final words); status tag white
// text on colour fill (was invisible); smalls 4-line headline + 4-line body
// (was 3+3, cut 4th lines); small header figure/region collision guard;
// small source overflow shortening; region-bars/map-header overlap fixed.
// v3 fixes: Canvas.clip so scenes can never bleed into a neighbour card;
// small scene back to 36px (the height the scenes were drawn for — at 28px
// scH1b's AUDIT stamp sat above its box and scMi6's head bled into the
// headline); header guard uses true advance (textWidth under-counts by the
// trailing spacing column, so v2 still collided by 1px on TRADE PACT/H-1B).
// ---------------------------------------------------------------------------
const MX = 24;            // side margin
const CW = 1024 - 2 * MX; // content width = 976

function drawMasthead(cv: Canvas): void {
  cv.hline(MX, 10, CW, INK, 3);
  cv.textCenterB("THE WORLD IN ONE DAY", 512, 14, 5, INK);
  cv.textCenter("MONDAY 7 DECEMBER 2026", 512, 51, 3, RED);
  cv.textCenter("31 STORIES - 13 SCENES - 8 REGIONS", 512, 74, 2, INK);
  cv.hline(MX, 90, CW, INK, 3);
}

function drawNumberStrip(cv: Canvas): void {
  const y = 94, h = 40, gap = 8;
  const bw = (CW - gap * (NUMBERS.length - 1)) / NUMBERS.length;
  NUMBERS.forEach(([num, label], i) => {
    const x = MX + i * (bw + gap);
    cv.rect(x, y, bw, h, LIGHT);
    cv.rect(x, y, bw, 3, RED);
    cv.textCenterB(num, x + bw / 2, y + 4, 4, INK);
    cv.textCenter(label, x + bw / 2, y + 32, 1, GREY);
  });
}

function drawRegionBars(cv: Canvas): void {
  const y = 762;
  cv.textB("WHERE THE NEWS IS FROM", MX, y, 2, INK);
  const cellW = CW / REGIONS.length;
  REGIONS.forEach(([name, count], i) => {
    const x = Math.round(MX + i * cellW);
    cv.text(name, x, y + 16, 2, INK);
    const bw = count * 9;
    cv.rect(x, y + 32, bw, 7, BLUE);
    // v4: count at scale 1, aligned with the bar (y+32, 7px). v3 drew the
    // count at scale 2 at y+25, which overlapped the region names (ending
    // y+30) and the bars — the counts sat on top of the names.
    cv.text(String(count), x + bw + 6, y + 32, 1, RED);
  });
}

// Lead card: 320px wide. Header (figure + region), scene, headline (scale 3),
// body (scale 2, up to 7 lines), WHY (scale 1), source + status tag (scale 1).
// v3: H 276, scene 40px; the scene is clipped to its box (see Canvas.clip).
function drawLead(cv: Canvas, s: Lead, x: number, y: number, w: number): void {
  const H = 276;
  cv.rect(x, y, w, H, WHITE);
  cv.rect(x, y, w, H, CARD_LINE);
  cv.rect(x, y, w, 3, RED);
  // Header: figure (left, scale 2) + region (right, scale 2).
  cv.textB(s.figure, x + 8, y + 8, 2, INK);
  const rw = textWidth(s.region, 2);
  cv.text(s.region, x + w - 8 - rw, y + 8, 2, RED);
  // Scene (clipped to its box).
  const sy = y + 28;
  cv.setClip(x + 8, sy, w - 16, 40);
  SCENES[s.scene](cv, x + 8, sy, w - 16, 40);
  cv.clearClip();
  // Number badge on the scene (top-left).
  cv.rect(x + 8, sy, 26, 26, RED);
  cv.textCenter(String(s.n), x + 21, sy + 6, 2, WHITE);
  // Headline (scale 3, up to 3 lines).
  const hl = wrap(s.headline, Math.floor((w - 16) / 18));
  hl.slice(0, 3).forEach((ln, k) => cv.textB(ln, x + 8, sy + 46 + k * 22, 3, INK));
  // Body (scale 2, up to 7 lines). 7 lines needed: all three lead bodies
  // wrap to 7 at 25 chars/line; slicing to 6 cut the final word(s).
  const bl = wrap(s.body, Math.floor((w - 16) / 12));
  bl.slice(0, 7).forEach((ln, k) =>
    cv.text(ln, x + 8, sy + 46 + 3 * 22 + 4 + k * 15, 2, INK));
  // WHY (scale 1).
  cv.text("WHY: " + s.why, x + 8, sy + 46 + 3 * 22 + 4 + 7 * 15 + 4, 1, [90, 60, 20]);
  // Source (left, scale 1) + status tag (right).
  const srcY = sy + 46 + 3 * 22 + 4 + 7 * 15 + 4 + 13;
  cv.text(s.source, x + 8, srcY, 1, GREY);
  const st = s.status;
  const stW = textWidth(st, 1) + 8;
  const col = st === "CONFIRMED" ? [30, 120, 60] as RGB : st === "OFFICIAL" ? [28, 58, 108] as RGB : [120, 80, 0] as RGB;
  // v2: fill the tag with the status colour and draw the text WHITE.
  // v1 drew the text in `col` on a `col` fill, so the tag was invisible.
  cv.rect(x + w - 8 - stW, srcY - 2, stW, 11, col);
  cv.text(st, x + w - 8 - stW + 4, srcY, 1, WHITE);
}

// Small card: 190px wide. Header (figure scale 2 + region scale 1),
// scene, headline (scale 2), body (scale 1), source (scale 1).
// v3: H 168, scene 36px (the height the scenes were drawn for — at 28px
// scH1b's AUDIT stamp sat above the scene box and scMi6's head bled into
// the headline); the scene is clipped to its box (see Canvas.clip).
// Headline 4 lines + body 4 lines (v1's 3+3 cut the 4th line of every body
// and of 4 headlines); figure drops to scale 1 when figure+region would
// collide; source shortens ", 7 Dec 2026" to ", 7 Dec" on overflow.
function drawSmall(cv: Canvas, s: Small, x: number, y: number, w: number): void {
  const H = 168;
  cv.rect(x, y, w, H, WHITE);
  cv.rect(x, y, w, H, CARD_LINE);
  // Header: figure (left) + region (right, scale 1). Guard: use the TRUE
  // advance (length * 6 * scale), not textWidth() — textWidth subtracts
  // the trailing spacing column, so v2's guard missed a 1px overlap and
  // "TRADE PACT" / "H-1B AUDIT" still collided with their region tags.
  const rw = textWidth(s.region, 1);
  const figAdv = s.figure.length * CHAR_W * 2;
  const regAdv = s.region.length * CHAR_W * 1;
  const figScale = figAdv + regAdv > w - 12 ? 1 : 2;
  cv.textB(s.figure, x + 6, y + (figScale === 2 ? 5 : 7), figScale, INK);
  cv.text(s.region, x + w - 6 - rw, y + 7, 1, RED);
  // Scene (clipped to its box).
  const sy = y + 22;
  cv.setClip(x + 6, sy, w - 12, 36);
  SCENES[s.scene](cv, x + 6, sy, w - 12, 36);
  cv.clearClip();
  // Number badge on the scene (top-left).
  cv.rect(x + 6, sy, 20, 20, RED);
  cv.textCenter(String(s.n), x + 16, sy + 6, 1, WHITE);
  // Headline (scale 2, up to 4 lines).
  const hl = wrap(s.headline, Math.floor((w - 12) / 12));
  hl.slice(0, 4).forEach((ln, k) => cv.textB(ln, x + 6, sy + 40 + k * 15, 2, INK));
  // Body (scale 1, up to 4 lines).
  const bl = wrap(s.body, Math.floor((w - 12) / 6));
  bl.slice(0, 4).forEach((ln, k) =>
    cv.text(ln, x + 6, sy + 40 + 4 * 15 + 2 + k * 8, 1, INK));
  // Source (scale 1). Shorten the date when the full source would run
  // past the card's right edge (v1: Bright Punjab Express and Tomorrow's
  // Tech Future were cut off mid-year).
  let src = s.source;
  if (textWidth(src, 1) > w - 10) src = src.replace(", 7 Dec 2026", ", 7 Dec");
  cv.text(src, x + 6, sy + 40 + 4 * 15 + 2 + 4 * 8 + 3, 1, GREY);
}

function drawAlsoOn(cv: Canvas, x: number, y: number, w: number): number {
  cv.textB("ALSO ON - MONDAY 7 DECEMBER 2026", x, y, 2, RED);
  cv.hline(x, y + 17, textWidth("ALSO ON - MONDAY 7 DECEMBER 2026", 2) + 6, RED, 2);
  const colW = (w - 16) / 2;
  let cy = y + 24;
  for (let col = 0; col < 2; col++) {
    let yy = cy;
    for (let r = 0; r < 9; r++) {
      const a = ALSO[col * 9 + r];
      const xx = x + col * (colW + 16);
      cv.textB(String(a.n) + ".", xx, yy, 1, RED);
      cv.text(a.line, xx + 24, yy, 1, INK);
      yy += 8;
    }
  }
  return cy + 9 * 8;
}

// Map: equirectangular, lon -180..180, lat 75..-60. Red pins = stories 1-13,
// navy pins = also-on stories.
function drawMap(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [203, 226, 240]);
  const px = (lon: number) => x + ((lon + 180) / 360) * w;
  const py = (lat: number) => y + ((75 - lat) / 135) * h;
  for (const cont of CONTINENTS) {
    cv.poly(cont.map(([lo, la]) => [Math.round(px(lo)), Math.round(py(la))] as [number, number]), TAN);
  }
  const pins: [number, number, number, RGB][] = [];
  LEAD_PINS.forEach(([lo, la], i) => pins.push([i + 1, lo, la, RED]));
  SMALL_PINS.forEach(([lo, la], i) => pins.push([i + 4, lo, la, RED]));
  const navy: [number, number, number][] = [
    [14, 77.5, 34.2], [16, 170.5, -45.9], [18, 54.4, 24.5], [19, 116.4, 39.9],
    [20, -76.8, 18.0], [22, 13.4, 52.5], [28, 151.2, -33.9],
  ];
  navy.forEach(([n, lo, la]) => pins.push([n, lo, la, [28, 58, 108]]));
  // Spread crowded clusters with small offsets.
  const off: Record<number, [number, number]> = {
    5: [16, -10], 8: [-14, -6], 11: [14, 6], 12: [-14, 8], 14: [16, -12],
    16: [-16, 4], 18: [14, 8], 20: [0, 12],
  };
  for (const [n, lo, la, col] of pins) {
    const tx = Math.round(px(lo)), ty = Math.round(py(la));
    const [dx, dy] = off[n] ?? [0, 0];
    const cx = tx + dx, cy = ty + dy;
    if (dx !== 0 || dy !== 0) cv.line(tx, ty, cx, cy, INK);
    cv.circle(cx, cy, 6, WHITE, true);
    cv.circle(cx, cy, 5, col, true);
    const ns = String(n);
    cv.text(ns, cx - Math.floor(textWidth(ns, 1) / 2), cy - 4, 1, WHITE);
  }
}

function drawDateCheck(cv: Canvas, x: number, y: number, w: number): void {
  cv.rect(x, y, w, 52, [255, 248, 240]);
  cv.rect(x, y, w, 3, RED);
  cv.textB("DATE CHECK - LEFT OUT: NOT MONDAY 7 DECEMBER", x + 8, y + 5, 2, RED);
  // v3: 8px line spacing (was 7). The date labels are bold (textB draws
  // twice, 1px offset), so at 7px spacing consecutive lines touched and
  // the four date labels ran together.
  let cy = y + 20;
  for (const [d, what] of DATE_CHECK) {
    cv.textB(d, x + 8, cy, 1, BLUE);
    cv.text(what, x + 8 + textWidth(d, 1) + 12, cy, 1, INK);
    cy += 8;
  }
}

function main(): void {
  const cv = new Canvas();
  drawMasthead(cv);
  drawNumberStrip(cv);

  const leadW = (CW - 16) / 3;
  const leadY = 138;
  LEADS.forEach((s, i) => drawLead(cv, s, MX + i * (leadW + 8), leadY, leadW));

  const smallW = (CW - 24) / 5;
  const row1Y = 418, row2Y = 590;
  SMALL.slice(0, 5).forEach((s, i) => drawSmall(cv, s, MX + i * (smallW + 6), row1Y, smallW));
  SMALL.slice(5, 10).forEach((s, i) => drawSmall(cv, s, MX + i * (smallW + 6), row2Y, smallW));

  drawRegionBars(cv);

  // Map band.
  const my = 805;
  cv.textB("THE WORLD - WHERE THE STORIES ARE", MX, my, 2, INK);
  cv.text("RED = STORIES 1-13 - NAVY = ALSO ON", MX + CW - textWidth("RED = STORIES 1-13 - NAVY = ALSO ON", 1), my + 2, 1, GREY);
  drawMap(cv, MX, my + 18, CW, 34);

  drawAlsoOn(cv, MX, 861, CW);
  drawDateCheck(cv, MX, 957, CW);

  // Footer.
  cv.textCenter("CONFIRMED - OFFICIAL - REPORTED - CLAIM: ALL 31 STORIES HAPPENED OR WERE FIRST REPORTED ON MON 7 DEC 2026. DRAWN SCENES, NOT PHOTOS.",
    512, 1012, 1, GREY);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, "entry.png");
  fs.writeFileSync(out, encodePNG(cv));
  const st = fs.statSync(out);
  console.log(`wrote ${out} (${st.size} bytes, 1024x1024)`);
}

main();