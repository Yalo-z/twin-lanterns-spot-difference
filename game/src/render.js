// All drawing for The Twin Lanterns: flat-shape canvas art, no assets,
// no gradients (banded skies), no Math.random in render -- star and
// grass layouts come from a seeded generator built once, so a frame
// is a pure function of game state and screenshots are reproducible.
import { SCENES, PANEL_W, PANEL_H, PANEL_X, PANEL_Y } from "./scenes.js";

export const W = 1280;
export const H = 800;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261215);
const STARS = Array.from({ length: 90 }, () => [rng() * PANEL_W, rng() * 260, 0.8 + rng() * 1.8]);
const TUFTS = Array.from({ length: 70 }, () => [rng() * PANEL_W, 400 + rng() * 150]);
const COBBLES = Array.from({ length: 46 }, () => [24 + rng() * (PANEL_W - 48), 512 + rng() * 42, 14 + rng() * 26]);

// ---- small shape helpers (only plain canvas ops) -------------------
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
function text(ctx, str, x, y, font, fill, align = "left", baseline = "alphabetic") {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}
function bands(ctx, colors, y0, y1) {
  const h = (y1 - y0) / colors.length;
  colors.forEach((c, i) => rect(ctx, 0, y0 + i * h, PANEL_W, h + 1, c));
}
function glow(ctx, x, y, r, color) {
  ctx.globalAlpha = 0.16; circle(ctx, x, y, r, color);
  ctx.globalAlpha = 0.22; circle(ctx, x, y, r * 0.62, color);
  ctx.globalAlpha = 1;
}
function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 44 * s, 17 * s, fill);
  ellipse(ctx, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ellipse(ctx, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ellipse(ctx, x + 2 * s, y - 12 * s, 28 * s, 15 * s, fill);
}
function lantern(ctx, x, y, color, s = 1) {
  glow(ctx, x, y, 30 * s, color);
  ellipse(ctx, x, y, 15 * s, 18 * s, color);
  ellipse(ctx, x - 5 * s, y - 4 * s, 5 * s, 10 * s, "rgba(255,255,255,0.35)");
  rect(ctx, x - 7 * s, y - 21 * s, 14 * s, 5 * s, "#7a4a21");
  rect(ctx, x - 7 * s, y + 16 * s, 14 * s, 5 * s, "#7a4a21");
  line(ctx, x, y + 21 * s, x, y + 32 * s, "#e8b64c", 2.5 * s);
  circle(ctx, x, y + 35 * s, 3.5 * s, "#e8b64c");
}

// ---- Scene 1: Lantern Market ---------------------------------------
function drawMarket(ctx, v) {
  bands(ctx, ["#1b1f4b", "#252a63", "#35306e", "#4a3570", "#6b3f66"], 0, 330);
  for (const [x, y, r] of STARS) circle(ctx, x, y, r, "rgba(255,244,214,0.85)");
  // Moon (diff: crescent on the twin)
  glow(ctx, 492, 74, 62, "#f7e3ae");
  circle(ctx, 492, 74, 34, "#f7e3ae");
  circle(ctx, 480, 64, 6, "#e8d096"); circle(ctx, 504, 86, 4.5, "#e8d096");
  if (v) circle(ctx, 512, 62, 30, "#232862");
  // Rooftop skyline
  const roofs = [[0, 250, 150], [128, 222, 170], [286, 246, 150], [424, 218, 172]];
  for (const [x, y, w] of roofs) {
    rect(ctx, x, y, w, 340 - y, "#241d42");
    poly(ctx, [[Math.max(0, x - 8), y], [x + w / 2, y - 42], [Math.min(PANEL_W, x + w + 8), y]], "#171233");
    line(ctx, Math.max(0, x - 8), y, Math.min(PANEL_W, x + w + 8), y, "#3d2f63", 4);
  }
  // Lit windows; one goes dark on the twin (diff at 262,252)
  const wins = [[52, 282], [104, 300], [196, 262], [262, 252], [330, 286], [470, 262], [528, 292]];
  for (const [x, y] of wins) {
    const dark = v && x === 262;
    rect(ctx, x - 11, y - 14, 22, 28, dark ? "#14102e" : "#ffca7a");
    line(ctx, x, y - 14, x, y + 14, "#241d42", 2.5);
    line(ctx, x - 11, y, x + 11, y, "#241d42", 2.5);
  }
  // Roof cat (diff: tail up vs curled down)
  const cx = 58, cy = 234;
  ellipse(ctx, cx, cy, 24, 13, "#8d76b8");
  circle(ctx, cx + 22, cy - 10, 11, "#8d76b8");
  poly(ctx, [[cx + 14, cy - 18], [cx + 18, cy - 28], [cx + 22, cy - 18]], "#8d76b8");
  poly(ctx, [[cx + 24, cy - 19], [cx + 30, cy - 28], [cx + 32, cy - 17]], "#8d76b8");
  circle(ctx, cx + 26, cy - 11, 1.8, "#ffd76a");
  if (v) curve(ctx, cx - 22, cy, cx - 40, cy + 12, cx - 30, cy + 22, "#8d76b8", 6);
  else curve(ctx, cx - 22, cy - 2, cx - 42, cy - 22, cx - 34, cy - 40, "#8d76b8", 6);
  // Bird on the middle roof (diff: only on the twin)
  if (v) {
    ellipse(ctx, 330, 196, 13, 9, "#0f0c26");
    circle(ctx, 342, 189, 6.5, "#0f0c26");
    poly(ctx, [[348, 189], [357, 192], [348, 195]], "#e8b64c");
    poly(ctx, [[318, 194], [304, 186], [306, 200]], "#0f0c26");
    circle(ctx, 344, 188, 1.6, "#ffd76a");
  }
  // Lantern strings across the street
  const strings = [
    { y: 96, sag: 46, xs: [52, 148, 244, 340, 436, 532] },
    { y: 150, sag: 38, xs: [100, 196, 292, 388, 484] },
  ];
  const palette = ["#e8452c", "#f2a03d", "#e8452c", "#2ea8a0", "#f2a03d", "#e8452c"];
  strings.forEach((s, si) => {
    curve(ctx, 0, s.y, PANEL_W / 2, s.y + s.sag * 2, PANEL_W, s.y, "rgba(20,16,44,0.9)", 2.5);
    s.xs.forEach((x, i) => {
      const t = x / PANEL_W;
      const y = s.y + s.sag * 2 * 2 * t * (1 - t) + 24;
      let color = palette[(i + si * 2) % palette.length];
      if (si === 0 && x === 148) color = v ? "#2ea8a0" : "#e8452c"; // colour diff
      line(ctx, x, y - 24, x, y - 18, "#14102e", 2);
      lantern(ctx, x, y, color, 0.92);
    });
  });
  // The missing-lantern spot sits on its own short string (diff 392,128)
  curve(ctx, 320, 84, 392, 118, 464, 84, "rgba(20,16,44,0.9)", 2.5);
  if (!v) { line(ctx, 392, 102, 392, 110, "#14102e", 2); lantern(ctx, 392, 128, "#f2a03d", 0.95); }
  // Ground and cobbles
  rect(ctx, 0, 500, PANEL_W, 60, "#2c2148");
  for (const [x, y, w] of COBBLES) ellipse(ctx, x, y, w / 2, 5, "rgba(140,120,190,0.35)");
  // Left stall: striped awning (diff), counter, apple crate, jars
  const stripeA = v ? "#2ea8a0" : "#e8452c";
  for (let i = 0; i < 8; i++) {
    const x0 = 36 + i * 30;
    poly(ctx, [[x0, 352], [x0 + 30, 352], [x0 + 38, 318], [x0 + 8, 318]],
      i % 2 ? "#f6ead2" : stripeA);
    ellipse(ctx, x0 + 15, 352, 15, 7, i % 2 ? "#f6ead2" : stripeA);
  }
  rect(ctx, 36, 348, 240, 8, "#7a4a21");
  line(ctx, 52, 356, 52, 500, "#5d3a1a", 7); line(ctx, 260, 356, 260, 500, "#5d3a1a", 7);
  rect(ctx, 44, 430, 224, 16, "#8a5a2b");
  rect(ctx, 44, 446, 224, 54, "#6e4520");
  for (let i = 0; i < 6; i++) line(ctx, 66 + i * 36, 448, 66 + i * 36, 498, "rgba(40,24,10,0.5)", 3);
  // Apple crate (diff: red vs green)
  rect(ctx, 52, 474, 82, 34, "#9a6a35");
  line(ctx, 52, 486, 134, 486, "#6e4520", 3); line(ctx, 52, 497, 134, 497, "#6e4520", 3);
  const apple = v ? "#7ac74f" : "#d63a2f";
  [[68, 468], [92, 462], [116, 468], [80, 478], [104, 478]].forEach(([x, y]) => {
    circle(ctx, x, y, 11, apple);
    curve(ctx, x, y - 10, x + 3, y - 16, x + 8, y - 15, "#4a7a35", 2.5);
  });
  // Jars on the counter (diff: one lid gone)
  [[196, "#2ea8a0"], [238, "#e8452c"], [268, "#f2a03d"]].forEach(([x, c], i) => {
    rrect(ctx, x - 15, 392, 30, 40, 7, c);
    ellipse(ctx, x - 5, 404, 4, 11, "rgba(255,255,255,0.35)");
    if (!(v && i === 1)) rect(ctx, x - 16, 384, 32, 9, "#7a4a21");
  });
  // Stall keeper silhouette
  poly(ctx, [[136, 432], [144, 404], [172, 404], [180, 432]], "#2a7a8c");
  poly(ctx, [[148, 432], [150, 410], [166, 410], [168, 432]], "#f6ead2");
  circle(ctx, 158, 390, 14, "#f0b98a");
  ellipse(ctx, 158, 378, 23, 7, "#e8b64c");
  circle(ctx, 153, 390, 1.8, "#241d42"); circle(ctx, 163, 390, 1.8, "#241d42");
  curve(ctx, 152, 397, 158, 401, 164, 397, "#b33a2b", 2);
  // Right stall: sign (diff TEA/PIE), pot with steam (diff), balloons (diff)
  rect(ctx, 330, 330, 226, 12, "#5d3a1a");
  line(ctx, 346, 342, 346, 500, "#5d3a1a", 7); line(ctx, 540, 342, 540, 500, "#5d3a1a", 7);
  for (let i = 0; i < 7; i++) {
    const x0 = 330 + i * 33;
    poly(ctx, [[x0, 334], [x0 + 33, 334], [x0 + 41, 302], [x0 + 8, 302]],
      i % 2 ? "#f6ead2" : "#35508f");
    ellipse(ctx, x0 + 16, 334, 16, 7, i % 2 ? "#f6ead2" : "#35508f");
  }
  line(ctx, 452, 300, 452, 238, "#14102e", 3);
  rrect(ctx, 404, 238, 96, 48, 8, "#f6ead2");
  rrect(ctx, 404, 238, 96, 48, 8, null);
  ctx.strokeStyle = "#b33a2b"; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, v ? "PIE" : "TEA", 452, 272, "bold 30px Georgia, serif", "#b33a2b", "center");
  rect(ctx, 338, 438, 210, 14, "#8a5a2b");
  rect(ctx, 338, 452, 210, 48, "#6e4520");
  // Steaming pot
  ellipse(ctx, 356, 428, 34, 12, "#22223a");
  poly(ctx, [[324, 428], [388, 428], [378, 452], [334, 452]], "#31314f");
  ellipse(ctx, 356, 426, 30, 8, "#f2a03d");
  if (!v) {
    curve(ctx, 342, 414, 330, 398, 344, 386, "rgba(246,234,210,0.85)", 4);
    curve(ctx, 362, 414, 374, 398, 360, 384, "rgba(246,234,210,0.7)", 4);
  }
  // Bowls and a customer
  [[420, "#2ea8a0"], [462, "#e8452c"]].forEach(([x, c]) => {
    poly(ctx, [[x - 20, 424], [x + 20, 424], [x + 12, 440], [x - 12, 440]], c);
    ellipse(ctx, x, 424, 20, 5, "#f6ead2");
  });
  rrect(ctx, 486, 352, 52, 64, 6, "#241d42");
  ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 2.5; ctx.stroke();
  [366, 382, 398].forEach((y, i) => {
    circle(ctx, 498, y, 4, ["#e8452c", "#f2a03d", "#2ea8a0"][i]);
    line(ctx, 508, y, 528, y, "#d9c9f2", 3);
  });
  // Balloon bunch tied to the stall post (diff: 3 vs 2)
  const balloons = v
    ? [[500, 380, "#e8452c"], [528, 368, "#f2a03d"]]
    : [[492, 386, "#2ea8a0"], [516, 366, "#e8452c"], [540, 388, "#f2a03d"]];
  for (const [x, y, c] of balloons) {
    curve(ctx, 540, 452, (540 + x) / 2, (452 + y) / 2 + 16, x, y + 24, "rgba(246,234,210,0.7)", 1.8);
    ellipse(ctx, x, y, 19, 24, c);
    ellipse(ctx, x - 6, y - 8, 5, 9, "rgba(255,255,255,0.4)");
  }
}

// ---- Scene 2: Harbor at Dusk ---------------------------------------
function drawHarbor(ctx, v) {
  bands(ctx, ["#f7c59f", "#f2a488", "#e88ca0", "#c97b9b", "#8d6b9e"], 0, 350);
  // Sun (diff: smaller on the twin)
  glow(ctx, 110, 118, 84, "#ffd76a");
  circle(ctx, 110, 118, v ? 27 : 40, "#ffd76a");
  circle(ctx, 110, 118, v ? 21 : 32, "#ffe9a8");
  cloud(ctx, 226, 70, 0.8, "rgba(255,236,220,0.9)");
  cloud(ctx, 356, 140, 1.0, "rgba(255,226,214,0.92)");
  if (v) ellipse(ctx, 356, 112, 30, 20, "rgba(255,226,214,0.92)"); // extra puff
  cloud(ctx, 92, 212, 0.65, "rgba(255,220,205,0.8)");
  // Gulls (diff: middle one gone)
  const gull = (x, y, s) => {
    curve(ctx, x - 16 * s, y, x - 6 * s, y - 9 * s, x, y, "#3a2a52", 3);
    curve(ctx, x, y, x + 6 * s, y - 9 * s, x + 16 * s, y, "#3a2a52", 3);
  };
  gull(252, 96, 1); if (!v) gull(300, 84, 1.15); gull(348, 100, 0.9); gull(180, 140, 0.8);
  // Distant headland
  poly(ctx, [[0, 350], [0, 300], [120, 272], [250, 318], [340, 350]], "rgba(90,64,110,0.75)");
  // Sea
  bands(ctx, ["#3d7ea6", "#35718f", "#2c637d", "#24556d"], 350, PANEL_H);
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 9; i++) ellipse(ctx, 110 + (i % 3 - 1) * 16, 372 + i * 20, 42 - i * 2, 4, "#ffd76a");
  ctx.globalAlpha = 1;
  // Wave foam strokes; one patch changes (diff 452,492)
  const foam = (x, y, s) => {
    curve(ctx, x - 26 * s, y, x - 8 * s, y - 8 * s, x + 4 * s, y, "rgba(240,250,255,0.8)", 3.5);
    curve(ctx, x + 2 * s, y + 9 * s, x + 16 * s, y + 2 * s, x + 30 * s, y + 9 * s, "rgba(240,250,255,0.6)", 3);
  };
  foam(90, 430, 1); foam(300, 500, 1.1); foam(520, 430, 0.9); foam(180, 530, 1);
  if (v) { foam(452, 492, 1.25); foam(452, 516, 0.9); } else foam(452, 492, 0.7);
  // Lighthouse on rocks (lamp, stripe and window diffs)
  poly(ctx, [[420, 560], [448, 452], [540, 452], [576, 560]], "#4a3a5e");
  poly(ctx, [[448, 452], [540, 452], [528, 420], [460, 420]], "#5d4a73");
  const stripeCols = ["#f6ead2", "#d63a2f", "#f6ead2", "#d63a2f", "#f6ead2"];
  for (let i = 0; i < 5; i++) {
    const y = 168 + i * 52;
    const wTop = 30 + i * 3.4, wBot = 30 + (i + 1) * 3.4;
    let c = stripeCols[i];
    if (v && i === 1) c = "#2ea8a0"; // stripe diff near y=238
    poly(ctx, [[492 - wTop, y], [492 + wTop, y], [492 + wBot, y + 52], [492 - wBot, y + 52]], c);
  }
  rect(ctx, 462, 150, 60, 10, "#3a2a52");
  rect(ctx, 470, 112, 44, 40, "#3a2a52");
  if (!v) { glow(ctx, 492, 108, 66, "#ffd76a"); rect(ctx, 478, 118, 28, 28, "#ffd76a"); }
  else rect(ctx, 478, 118, 28, 28, "#241d42");
  poly(ctx, [[464, 112], [492, 84], [520, 112]], "#b33a2b");
  circle(ctx, 492, 80, 5, "#b33a2b");
  // Keeper's window (diff: lights up on the twin)
  rect(ctx, 481, 318, 22, 28, v ? "#ffd76a" : "#3a2a52");
  line(ctx, 492, 318, 492, 346, "#f6ead2", 2);
  rect(ctx, 480, 386, 24, 42, "#3a2a52");
  // Harbor house with flag (diff: flag flips)
  rect(ctx, 372, 262, 76, 66, "#f0e2cc");
  poly(ctx, [[364, 262], [410, 226], [456, 262]], "#8d4a3a");
  rect(ctx, 392, 288, 18, 24, "#ffca7a"); rect(ctx, 420, 288, 18, 24, "#ffca7a");
  line(ctx, 408, 226, 408, 172, "#3a2a52", 4);
  if (v) poly(ctx, [[408, 174], [376, 184], [408, 196]], "#2ea8a0");
  else poly(ctx, [[408, 174], [442, 184], [408, 196]], "#e8452c");
  // Main boat: sail emblem and hull colour diffs
  line(ctx, 196, 392, 196, 196, "#5d3a1a", 6);
  poly(ctx, [[204, 204], [204, 372], [292, 372]], "#fbf3df");
  poly(ctx, [[188, 220], [188, 372], [116, 372]], "#f3e3c2");
  if (v) { // star emblem
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? 11 : 26;
      const px = 232 + Math.cos(a) * rr, py = 300 + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = "#e8452c"; ctx.fill();
  } else {
    circle(ctx, 232, 300, 24, "#e8452c");
    circle(ctx, 232, 300, 15, "#f2a03d");
  }
  poly(ctx, [[104, 392], [296, 392], [268, 436], [134, 436]], v ? "#7a4a9e" : "#b33a2b");
  rect(ctx, 104, 384, 192, 10, "#7a4a21");
  circle(ctx, 160, 412, 8, "#f6ead2"); circle(ctx, 200, 412, 8, "#f6ead2"); circle(ctx, 240, 412, 8, "#f6ead2");
  ellipse(ctx, 200, 448, 104, 9, "rgba(240,250,255,0.45)");
  // Small background boat
  poly(ctx, [[330, 386], [330, 322], [372, 386]], "#e8dcc4");
  poly(ctx, [[318, 392], [386, 392], [372, 410], [330, 410]], "#35508f");
  // Jumping fish (diff: only on the twin)
  if (v) {
    curve(ctx, 306, 470, 330, 428, 356, 468, "rgba(240,250,255,0.85)", 3);
    ellipse(ctx, 330, 452, 20, 9, "#7ac7d9");
    poly(ctx, [[348, 452], [364, 442], [364, 462]], "#4a9db5");
    circle(ctx, 318, 450, 2.6, "#173a4a");
    ellipse(ctx, 306, 472, 16, 4, "rgba(240,250,255,0.7)");
    ellipse(ctx, 356, 472, 16, 4, "rgba(240,250,255,0.7)");
  }
  // Dock with barrels (diff: 3 vs 2)
  rect(ctx, 0, 500, 190, 14, "#7a5230");
  for (let i = 0; i < 6; i++) line(ctx, 16 + i * 32, 502, 16 + i * 32, 512, "#5d3a1a", 3);
  line(ctx, 26, 514, 26, 560, "#5d3a1a", 9); line(ctx, 160, 514, 160, 560, "#5d3a1a", 9);
  const barrel = (x, y) => {
    rrect(ctx, x - 19, y - 30, 38, 44, 9, "#9a6a35");
    line(ctx, x - 19, y - 18, x + 19, y - 18, "#5d3a1a", 4);
    line(ctx, x - 19, y + 2, x + 19, y + 2, "#5d3a1a", 4);
  };
  barrel(52, 486); barrel(112, 486);
  if (!v) barrel(84, 458);
  // Crates and rope coil
  rect(ctx, 140, 462, 40, 38, "#b0814a");
  line(ctx, 140, 462, 180, 500, "#7a5230", 3); line(ctx, 180, 462, 140, 500, "#7a5230", 3);
  ring(ctx, 216, 508, 17, "#d9b878", 5); ring(ctx, 216, 508, 9, "#d9b878", 4);
}

// ---- Scene 3: Crystal Garden ---------------------------------------
function drawGarden(ctx, v) {
  bands(ctx, ["#bfe8dd", "#cdeedd", "#dff3dc", "#eef6d8"], 0, 330);
  glow(ctx, 520, 70, 64, "#ffd76a");
  circle(ctx, 520, 70, 30, "#ffd76a");
  cloud(ctx, 130, 92, 1.0, "rgba(255,255,255,0.95)");
  if (v) ellipse(ctx, 104, 66, 34, 22, "rgba(255,255,255,0.95)"); // cloud shape diff
  cloud(ctx, 330, 62, 0.7, "rgba(255,255,255,0.85)");
  // Hills
  const hill = (cx, cy, rx, ry, color) => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      pts.push([Math.max(0, Math.min(PANEL_W, cx + Math.cos(a) * rx)), cy + Math.sin(a) * ry]);
    }
    pts.push([PANEL_W, PANEL_H], [0, PANEL_H]);
    poly(ctx, pts, color);
  };
  hill(90, 430, 300, 150, "#8fce8f");
  hill(520, 440, 320, 160, "#7cc47f");
  rect(ctx, 0, 440, PANEL_W, 120, "#6db873");
  hill(300, 470, 340, 62, "#79c47e");
  // Blossom tree (diff: one cluster gone)
  curve(ctx, 478, 420, 470, 320, 452, 240, "#6e4520", 20);
  curve(ctx, 466, 320, 420, 260, 392, 218, "#6e4520", 11);
  curve(ctx, 470, 300, 512, 250, 536, 206, "#6e4520", 11);
  const blossom = (x, y, r) => {
    circle(ctx, x, y, r, "#f4a9c0");
    circle(ctx, x - r * 0.5, y + r * 0.3, r * 0.62, "#f7bfd2");
    circle(ctx, x + r * 0.45, y - r * 0.25, r * 0.55, "#efa0ba");
    circle(ctx, x - 4, y - 4, 3.4, "#fff0f4"); circle(ctx, x + 9, y + 7, 3, "#fff0f4");
  };
  blossom(392, 196, 42); blossom(536, 184, 46); blossom(486, 128, 40);
  if (!v) blossom(452, 150, 38);
  blossom(548, 256, 32); blossom(420, 262, 30);
  // Falling petals
  [[430, 320], [486, 352], [398, 366], [522, 318]].forEach(([x, y]) =>
    ellipse(ctx, x, y, 6, 3.6, "rgba(247,191,210,0.9)"));
  // Crystal cluster (diff: tall crystal colour)
  const crystal = (x, y, h, w, c) => {
    poly(ctx, [[x - w, y], [x - w * 0.55, y - h * 0.72], [x, y - h], [x + w * 0.55, y - h * 0.72], [x + w, y]], c);
    poly(ctx, [[x, y - h], [x + w * 0.55, y - h * 0.72], [x + w, y], [x, y]], "rgba(255,255,255,0.28)");
  };
  glow(ctx, 104, 320, 66, v ? "#f2a03d" : "#9a7ae0");
  crystal(66, 392, 86, 24, "#57c4b8");
  crystal(104, 398, 128, 30, v ? "#f2a03d" : "#9a7ae0");
  crystal(142, 394, 70, 20, "#57c4b8");
  crystal(88, 400, 44, 15, "#7ad9c9");
  // Butterfly (diff: wing colour) and bee (diff: arrives)
  const wing = v ? "#9a7ae0" : "#f28c3d";
  ellipse(ctx, 282, 184, 21, 13, wing); ellipse(ctx, 318, 184, 21, 13, wing);
  ellipse(ctx, 286, 206, 16, 10, wing); ellipse(ctx, 314, 206, 16, 10, wing);
  ellipse(ctx, 300, 196, 4.5, 15, "#3a2a52");
  curve(ctx, 298, 182, 288, 168, 280, 166, "#3a2a52", 2.2);
  curve(ctx, 302, 182, 312, 168, 320, 166, "#3a2a52", 2.2);
  if (v) {
    ellipse(ctx, 196, 250, 15, 11, "#f7c948");
    line(ctx, 190, 240, 190, 260, "#3a2a52", 5); line(ctx, 202, 240, 202, 260, "#3a2a52", 5);
    ellipse(ctx, 192, 236, 10, 6, "rgba(255,255,255,0.8)");
    ellipse(ctx, 206, 236, 10, 6, "rgba(255,255,255,0.8)");
  }
  // Fence (diff: one picket missing)
  for (let i = 0; i < 6; i++) {
    const x = 22 + i * 24;
    if (v && i === 4) continue;
    poly(ctx, [[x, 448], [x, 402], [x + 8, 392], [x + 16, 402], [x + 16, 448]], "#c9a06a");
  }
  rect(ctx, 14, 416, 140, 7, "#b0814a");
  // Flower row (diff: tulip colour)
  const tulip = v ? "#f7c948" : "#e86a92";
  for (let i = 0; i < 7; i++) {
    const x = 262 + i * 23, y = 392 + (i % 2) * 8;
    line(ctx, x, y + 26, x, y + 4, "#3f7a45", 3.5);
    poly(ctx, [[x - 8, y - 12], [x - 3, y - 2], [x, y - 14], [x + 3, y - 2], [x + 8, y - 12], [x + 6, y + 6], [x - 6, y + 6]], tulip);
  }
  // Stone lantern (diff: lit on the twin)
  rect(ctx, 512, 392, 16, 44, "#8d99a6");
  rect(ctx, 498, 430, 44, 10, "#7a8794");
  rrect(ctx, 500, 338, 40, 38, 5, "#9aa7b4");
  if (v) { glow(ctx, 520, 356, 44, "#ffd76a"); rect(ctx, 510, 346, 20, 20, "#ffd76a"); }
  else rect(ctx, 510, 346, 20, 20, "#5d6a76");
  poly(ctx, [[492, 338], [520, 314], [548, 338]], "#7a8794");
  circle(ctx, 520, 310, 6, "#8d99a6");
  // Mushrooms (diff: spots)
  const mushroom = (x, y, s, spotted) => {
    rect(ctx, x - 7 * s, y - 20 * s, 14 * s, 22 * s, "#f6ead2");
    ctx.beginPath(); ctx.ellipse(x, y - 20 * s, 26 * s, 17 * s, 0, Math.PI, Math.PI * 2);
    ctx.closePath(); ctx.fillStyle = "#d63a2f"; ctx.fill();
    if (spotted) {
      circle(ctx, x - 11 * s, y - 28 * s, 4.4 * s, "#fff6e8");
      circle(ctx, x + 8 * s, y - 33 * s, 3.6 * s, "#fff6e8");
      circle(ctx, x + 14 * s, y - 22 * s, 3 * s, "#fff6e8");
    }
  };
  mushroom(150, 492, 1.15, !v);
  mushroom(196, 500, 0.75, true);
  // Pond, lily pads, frog (diff), lily flower (diff), stepping stones (diff)
  ellipse(ctx, 392, 506, 168, 48, "#7fc8d9");
  ellipse(ctx, 392, 500, 150, 40, "#93d4e3");
  ellipse(ctx, 300, 512, 44, 13, "#57a773");
  ellipse(ctx, 452, 522, 52, 14, "#57a773");
  ellipse(ctx, 238, 478, 34, 11, "#57a773");
  if (!v) {
    ellipse(ctx, 238, 466, 21, 14, "#4c9455");
    circle(ctx, 226, 452, 8, "#4c9455"); circle(ctx, 250, 452, 8, "#4c9455");
    circle(ctx, 226, 451, 3.2, "#173a2a"); circle(ctx, 250, 451, 3.2, "#173a2a");
    curve(ctx, 230, 470, 238, 475, 246, 470, "#3f7a45", 2.4);
  }
  if (v) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, 392 + Math.cos(a) * 13, 486 + Math.sin(a) * 6, 11, 6, "#f4a9c0");
    }
    circle(ctx, 392, 486, 7, "#f7c948");
  } else {
    poly(ctx, [[380, 494], [386, 468], [392, 494]], "#e86a92");
    poly(ctx, [[392, 494], [398, 468], [404, 494]], "#f4a9c0");
  }
  const stones = v ? [[438, 532], [478, 512], [518, 534]] : [[438, 532], [470, 500], [518, 534]];
  for (const [x, y] of stones) ellipse(ctx, x, y, 21, 9, "#a8b4be");
  // Grass tufts and scattered small flowers
  for (const [x, y] of TUFTS) {
    if (y > 500 && x > 230 && x < 560) continue;
    line(ctx, x, y, x - 4, y - 11, "#4c9455", 2.2);
    line(ctx, x + 3, y, x + 5, y - 13, "#4c9455", 2.2);
  }
  [[210, 430], [356, 448], [120, 528], [556, 462]].forEach(([x, y]) => {
    circle(ctx, x, y, 4.6, "#ffffff"); circle(ctx, x, y, 2, "#f7c948");
  });
}

const PAINTERS = [drawMarket, drawHarbor, drawGarden];

// ---- HUD and frame ---------------------------------------------------
function pill(ctx, x, y, w, label, value, accent) {
  rrect(ctx, x, y, w, 52, 12, "#241d42");
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + 19, "bold 11px sans-serif", "#b9a8d9", "center");
  text(ctx, value, x + w / 2, y + 43, "bold 21px sans-serif", "#fdf6e3", "center");
}

export function drawGame(ctx, G) {
  rect(ctx, 0, 0, W, H, "#14102a");
  const scene = SCENES[G.scene];
  const left = scene.diffs.length - G.found.size;
  text(ctx, "THE TWIN LANTERNS", 32, 48, "bold 34px Georgia, serif", "#fdf6e3");
  text(ctx, scene.name + "  ·  spot the 12 differences", 34, 76, "16px sans-serif", "#b9a8d9");
  pill(ctx, 560, 22, 118, "FOUND", `${G.found.size} / 12`, "#e8b64c");
  pill(ctx, 690, 22, 118, "STILL HIDING", `${left} left`, "#e86a92");
  const mm = Math.floor(Math.max(0, G.timeLeft) / 60);
  const ss = String(Math.floor(Math.max(0, G.timeLeft) % 60)).padStart(2, "0");
  pill(ctx, 820, 22, 118, "TIME", `${mm}:${ss}`, G.timeLeft < 30 ? "#e8452c" : "#2ea8a0");
  pill(ctx, 950, 22, 140, "SCORE", `${G.score}`, "#7ac7d9");
  pill(ctx, 1102, 22, 146, "HINTS (H)", `${"●".repeat(G.hints)}${"○".repeat(3 - G.hints)}`, "#f2a03d");

  for (let side = 0; side < 2; side++) {
    ctx.save();
    ctx.translate(PANEL_X[side], PANEL_Y);
    rect(ctx, 0, 0, PANEL_W, PANEL_H, "#1b1f4b");
    PAINTERS[G.scene](ctx, side === 1);
    // Found markers on both panels
    for (const i of G.found) {
      const d = scene.diffs[i];
      const r = Math.max(24, d.r * 0.74);
      ring(ctx, d.x, d.y, r + 3, "rgba(20,16,44,0.65)", 6);
      ring(ctx, d.x, d.y, r, "#ffd76a", 4);
      ring(ctx, d.x, d.y, r - 6, "rgba(255,255,255,0.85)", 2);
    }
    // Hint pulse
    if (G.hint !== null && G.hint !== undefined) {
      const d = scene.diffs[G.hint];
      const pulse = 30 + 12 * Math.sin((G.t || 0) * 6);
      ring(ctx, d.x, d.y, pulse + 8, "rgba(232,106,146,0.4)", 8);
      ring(ctx, d.x, d.y, pulse, "#e86a92", 4);
    }
    // Mistake X
    if (G.miss && G.miss.side === side) {
      const { x, y } = G.miss;
      ring(ctx, x, y, 20, "rgba(232,69,44,0.35)", 8);
      line(ctx, x - 11, y - 11, x + 11, y + 11, "#e8452c", 5);
      line(ctx, x + 11, y - 11, x - 11, y + 11, "#e8452c", 5);
    }
    // Keyboard magnifier cursor
    if (G.cursor && G.cursor.side === side && G.screen === "play") {
      const { x, y } = G.cursor;
      ring(ctx, x, y, 26, "rgba(255,255,255,0.95)", 3.5);
      ring(ctx, x, y, 26, "rgba(20,16,44,0.5)", 1.5);
      line(ctx, x + 18, y + 18, x + 34, y + 34, "#fdf6e3", 6);
      line(ctx, x - 8, y, x + 8, y, "rgba(255,255,255,0.9)", 2.5);
      line(ctx, x, y - 8, x, y + 8, "rgba(255,255,255,0.9)", 2.5);
    }
    ctx.restore();
    rrect(ctx, PANEL_X[side], PANEL_Y, PANEL_W, PANEL_H, 14, null);
    ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 3; ctx.stroke();
    rrect(ctx, PANEL_X[side] + 14, PANEL_Y + 12, 104, 28, 14, "rgba(20,16,44,0.72)");
    text(ctx, side === 0 ? "ORIGINAL" : "THE TWIN", PANEL_X[side] + 66, PANEL_Y + 31,
      "bold 13px sans-serif", "#fdf6e3", "center");
  }

  // Footer: progress dots, message, buttons, help
  for (let i = 0; i < 12; i++) {
    circle(ctx, 44 + i * 30, 716, 10, G.found.has(i) ? "#ffd76a" : "#3d2f63");
    if (G.found.has(i)) {
      line(ctx, 39 + i * 30, 716, 43 + i * 30, 721, "#241d42", 2.6);
      line(ctx, 43 + i * 30, 721, 50 + i * 30, 711, "#241d42", 2.6);
    }
  }
  text(ctx, G.message || scene.tagline, 32, 762, "17px sans-serif", "#fdf6e3");
  text(ctx, "Click either picture · Arrows + Enter = magnifier · H hint · R restart · 1/2/3 scene · M mute",
    32, 788, "13.5px sans-serif", "#8d7fb8");
  const buttons = [["Hint", 876], ["Restart", 1012], ["Next scene", 1148]];
  G.buttons = buttons.map(([label, x]) => ({ label, x, y: 696, w: 120, h: 44 }));
  for (const b of G.buttons) {
    rrect(ctx, b.x, b.y, b.w, b.h, 12, "#2c2450");
    ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + 29, "bold 16px sans-serif", "#fdf6e3", "center");
  }
  if (G.streak >= 2 && G.screen === "play") {
    text(ctx, `Streak x${G.streak} — bonus growing`, 900, 762, "bold 15px sans-serif", "#f2a03d");
  }

  if (G.screen === "title") {
    ctx.globalAlpha = 0.82; rect(ctx, 0, 0, W, H, "#100c24"); ctx.globalAlpha = 1;
    text(ctx, "THE TWIN LANTERNS", W / 2, 250, "bold 64px Georgia, serif", "#fdf6e3", "center");
    text(ctx, "Two pictures. Twelve differences. One sharp pair of eyes.", W / 2, 300,
      "21px sans-serif", "#d9c9f2", "center");
    const lines = [
      "Click a difference in either picture to mark it on both.",
      "Wrong clicks cost 5 seconds. Streaks earn bonus points.",
      "Three hints per scene — press H when the last few hide.",
      "Clear all three scenes: Lantern Market, Harbor, Crystal Garden.",
    ];
    lines.forEach((s, i) => text(ctx, s, W / 2, 368 + i * 34, "18px sans-serif", "#fdf6e3", "center"));
    rrect(ctx, W / 2 - 130, 530, 260, 58, 16, "#e8452c");
    text(ctx, "START  (Enter)", W / 2, 568, "bold 22px sans-serif", "#ffffff", "center");
  }
  if (G.screen === "complete" || G.screen === "won") {
    ctx.globalAlpha = 0.72; rect(ctx, 0, 0, W, H, "#100c24"); ctx.globalAlpha = 1;
    rrect(ctx, W / 2 - 300, 250, 600, 280, 22, "#241d42");
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, G.screen === "won" ? "ALL THREE SCENES CLEAR!" : "SCENE COMPLETE!",
      W / 2, 330, "bold 38px Georgia, serif", "#ffd76a", "center");
    text(ctx, `Score ${G.score}   ·   Mistakes ${G.mistakes}   ·   Best streak x${G.bestStreak}`,
      W / 2, 382, "19px sans-serif", "#fdf6e3", "center");
    text(ctx, G.screen === "won" ? "Grade: " + G.grade + " — the twin lanterns burn alike again."
      : "Time bonus banked. The next picture pair is waiting.",
      W / 2, 420, "17px sans-serif", "#d9c9f2", "center");
    rrect(ctx, W / 2 - 140, 452, 280, 54, 14, "#e8452c");
    text(ctx, G.screen === "won" ? "PLAY AGAIN  (Enter)" : "NEXT SCENE  (Enter)",
      W / 2, 487, "bold 19px sans-serif", "#ffffff", "center");
  }
  if (G.screen === "timeup") {
    ctx.globalAlpha = 0.72; rect(ctx, 0, 0, W, H, "#100c24"); ctx.globalAlpha = 1;
    rrect(ctx, W / 2 - 300, 250, 600, 280, 22, "#241d42");
    ctx.strokeStyle = "#e8452c"; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, "TIME'S UP", W / 2, 330, "bold 42px Georgia, serif", "#e86a92", "center");
    text(ctx, `${left} difference${left === 1 ? "" : "s"} stayed hidden in ${scene.name}.`,
      W / 2, 382, "19px sans-serif", "#fdf6e3", "center");
    rrect(ctx, W / 2 - 140, 452, 280, 54, 14, "#e8452c");
    text(ctx, "TRY AGAIN  (Enter)", W / 2, 487, "bold 19px sans-serif", "#ffffff", "center");
  }
}
