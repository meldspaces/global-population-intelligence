// @ts-nocheck
/** Crisp share card. Draws the stored series, a written date, and the GPI mark. */
import { PNG } from "pngjs";

const WIDTH = 1200;
const HEIGHT = 630;
const PAPER = [243, 239, 230, 255];
const INK = [28, 25, 21, 255];
const COPPER = [180, 83, 42, 255];
const SLATE = [62, 92, 115, 255];
const OLIVE = [107, 124, 74, 255];
const MUTED = [111, 103, 94, 255];
const LINE = [228, 220, 208, 255];
export const SERIES_COLORS = [INK, COPPER, SLATE, OLIVE, [138, 98, 50, 255]];

const FONT = {
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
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
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  6: ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "00100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
};

function setPixel(png, x, y, color) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const index = (png.width * y + x) << 2;
  png.data[index] = color[0];
  png.data[index + 1] = color[1];
  png.data[index + 2] = color[2];
  png.data[index + 3] = color[3];
}

function fillRect(png, x, y, w, h, color) {
  for (let row = 0; row < h; row += 1) {
    for (let col = 0; col < w; col += 1) setPixel(png, x + col, y + row, color);
  }
}

function textWidth(text, scale) {
  return [...String(text)].length * (6 * scale);
}

function drawText(png, text, x, y, scale, color) {
  let cursor = x;
  for (const char of String(text).toUpperCase()) {
    const glyph = FONT[char] ?? FONT[" "];
    for (let row = 0; row < glyph.length; row += 1) {
      for (let col = 0; col < glyph[row].length; col += 1) {
        if (glyph[row][col] !== "1") continue;
        fillRect(png, cursor + col * scale, y + row * scale, scale, scale, color);
      }
    }
    cursor += 6 * scale;
  }
}

function line(png, x0, y0, x1, y1, color) {
  let steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  let ax = steep ? y0 : x0;
  let ay = steep ? x0 : y0;
  let bx = steep ? y1 : x1;
  let by = steep ? x1 : y1;
  if (ax > bx) {
    [ax, bx] = [bx, ax];
    [ay, by] = [by, ay];
  }
  const dx = bx - ax || 1;
  const dy = Math.abs(by - ay);
  let error = dx / 2;
  const step = ay < by ? 1 : -1;
  let y = ay;
  for (let x = ax; x <= bx; x += 1) {
    setPixel(png, steep ? y : x, steep ? x : y, color);
    error -= dy;
    if (error < 0) {
      y += step;
      error += dx;
    }
  }
}

function cleanText(text) {
  return String(text ?? "").replace(/[^A-Za-z0-9 .,'%:/ -]/g, " ").replace(/\s+/g, " ").trim();
}

function fit(text, maxWidth, scale) {
  const raw = cleanText(text);
  if (textWidth(raw, scale) <= maxWidth) return raw;
  let cut = raw;
  while (cut.length > 1 && textWidth(`${cut}...`, scale) > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trim()}...`;
}

function wrap(text, maxWidth, scale, maxLines) {
  const words = cleanText(text).split(" ").filter(Boolean);
  const lines = [];
  let current = "";
  let used = 0;
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && textWidth(next, scale) > maxWidth) {
      lines.push(current);
      used += current.split(" ").length;
      current = word;
      if (lines.length === maxLines) break;
    } else current = next;
  }
  if (lines.length === maxLines) {
    lines[maxLines - 1] = fit(lines[maxLines - 1], maxWidth, scale);
    return lines;
  }
  if (current) {
    lines.push(current);
    used += current.split(" ").length;
  }
  if (used < words.length && lines.length) lines[lines.length - 1] = fit(lines[lines.length - 1], maxWidth, scale);
  return lines;
}

function indexed(points) {
  const values = points.map((point) => point.value).filter((value) => Number.isFinite(value));
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = high - low || 1;
  return points.map((point) => ({ year: point.year, value: ((point.value - low) / span) * 100 }));
}

function stroke(png, x0, y0, x1, y1, color) {
  line(png, x0, y0, x1, y1, color);
  line(png, x0, y0 + 1, x1, y1 + 1, color);
  line(png, x0 + 1, y0, x1 + 1, y1, color);
}

/**
 * @param {{ title: string, description: string, dateLabel: string, lines: { name: string, points: { year: number, value: number }[] }[] }} card
 */
export function renderOgPng(card) {
  const png = new PNG({ width: WIDTH, height: HEIGHT });
  fillRect(png, 0, 0, WIDTH, HEIGHT, PAPER);
  fillRect(png, 0, 0, 16, HEIGHT, COPPER);
  drawText(png, fit(card.title || "Global Population Intelligence", 1080, 5), 48, 36, 5, INK);
  drawText(png, fit(card.dateLabel || "", 700, 3), 48, 86, 3, COPPER);
  const description = wrap(card.description || "", 1080, 3, 2);
  description.forEach((row, index) => drawText(png, row, 48, 124 + index * 28, 3, INK));

  const plot = { x: 72, y: 196, w: 1056, h: 250 };
  fillRect(png, plot.x, plot.y + plot.h, plot.w, 2, INK);
  fillRect(png, plot.x, plot.y, 2, plot.h, INK);

  const lines = (card.lines ?? []).filter((item) => item.points?.length > 1).slice(0, 5);
  const years = [...new Set(lines.flatMap((item) => item.points.map((point) => point.year)))].sort((a, b) => a - b);
  if (years.length >= 2) {
    const minYear = years[0];
    const maxYear = years[years.length - 1];
    lines.forEach((item, index) => {
      const color = SERIES_COLORS[index % SERIES_COLORS.length];
      const ordered = indexed(item.points).sort((a, b) => a.year - b.year);
      let previous = null;
      for (const point of ordered) {
        const x = plot.x + ((point.year - minYear) / (maxYear - minYear || 1)) * (plot.w - 8);
        const y = plot.y + plot.h - 8 - (point.value / 100) * (plot.h - 16);
        if (previous) stroke(png, previous.x, previous.y, x, y, color);
        previous = { x, y };
      }
    });
    drawText(png, String(minYear), plot.x, plot.y + plot.h + 10, 3, MUTED);
    const end = String(maxYear);
    drawText(png, end, plot.x + plot.w - textWidth(end, 3), plot.y + plot.h + 10, 3, MUTED);
    drawText(png, "Each line indexed 0-100", plot.x + 280, plot.y + plot.h + 10, 3, MUTED);
    lines.forEach((item, index) => {
      const color = SERIES_COLORS[index % SERIES_COLORS.length];
      const column = index % 3;
      const row = Math.floor(index / 3);
      const x = 48 + column * 370;
      const y = 500 + row * 32;
      fillRect(png, x, y + 4, 22, 22, color);
      drawText(png, fit(item.name, 320, 3), x + 32, y, 3, INK);
    });
  } else {
    drawText(png, "No available data", plot.x + 24, plot.y + 100, 4, INK);
  }

  drawText(png, "Global Population Intelligence", 48, 582, 3, INK);
  drawText(png, "MeldSpaces", 980, 582, 3, COPPER);
  return PNG.sync.write(png);
}
