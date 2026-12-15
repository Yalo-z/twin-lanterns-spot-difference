// The Twin Lanterns -- a spot-the-difference game in three scenes.
//
// Rules: twelve differences per scene, click either picture to mark
// one on both. A find scores 100 plus a streak bonus; a wrong click
// costs five seconds and the streak. Three hints per scene pulse a
// ring around a still-hidden difference. Clearing a scene banks a
// time bonus; clearing all three earns a grade. Keyboard play uses a
// magnifier cursor (arrows move, Tab switches picture, Enter marks).
import { SCENES, SHOWCASE, PANEL_W, PANEL_H, PANEL_X, PANEL_Y } from "./scenes.js";
import { drawGame, W, H } from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

export function newGame() {
  return {
    screen: "title", scene: 0, found: new Set(), score: 0,
    timeLeft: SCENES[0].time, hints: 3, streak: 0, bestStreak: 0,
    mistakes: 0, message: "", hint: null, hintUntil: 0,
    miss: null, missUntil: 0, t: 0, grade: "",
    cursor: { side: 0, x: PANEL_W / 2, y: PANEL_H / 2 },
    buttons: [],
  };
}

export function startScene(G, scene, keepScore = true) {
  G.scene = scene;
  G.found = new Set();
  G.timeLeft = SCENES[scene].time;
  G.hints = 3;
  G.streak = 0;
  G.hint = null;
  G.miss = null;
  G.screen = "play";
  G.message = SCENES[scene].tagline;
  if (!keepScore) { G.score = 0; G.mistakes = 0; G.bestStreak = 0; }
  return G;
}

export function markAt(G, side, x, y) {
  if (G.screen !== "play") return null;
  const diffs = SCENES[G.scene].diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    G.found.add(best);
    G.streak += 1;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gain = 100 + (G.streak - 1) * 20;
    G.score += gain;
    G.message = `Found: ${diffs[best].label}  +${gain}`;
    if (G.hint === best) G.hint = null;
    sfx.found(G.streak);
    if (G.found.size === diffs.length) {
      const bonus = Math.floor(G.timeLeft) * 2;
      G.score += bonus;
      if (G.scene === SCENES.length - 1) {
        G.screen = "won";
        G.grade = G.mistakes === 0 ? "S — flawless eyes"
          : G.mistakes <= 3 ? "A — lantern-keeper"
          : G.mistakes <= 8 ? "B — sharp spotter" : "C — determined squinter";
      } else {
        G.screen = "complete";
      }
      G.message = `Scene clear! Time bonus +${bonus}`;
      sfx.complete();
    }
    return best;
  }
  // Clicking an already-found ring is not a mistake.
  for (const i of G.found) {
    const d = diffs[i];
    if (Math.hypot(d.x - x, d.y - y) <= d.r) return null;
  }
  G.mistakes += 1;
  G.streak = 0;
  G.timeLeft = Math.max(0, G.timeLeft - 5);
  G.miss = { side, x, y };
  G.missUntil = G.t + 0.9;
  G.message = "Not there — minus 5 seconds.";
  sfx.miss();
  if (G.timeLeft <= 0) { G.screen = "timeup"; sfx.timeup(); }
  return -1;
}

export function useHint(G) {
  if (G.screen !== "play" || G.hints <= 0) return null;
  const hidden = SCENES[G.scene].diffs
    .map((d, i) => i).filter((i) => !G.found.has(i));
  if (!hidden.length) return null;
  // Deterministic pick (first hidden in a rotated order) so showcase
  // states and tests agree; in play it still feels like a nudge. The
  // hints-spent term rotates the pick so a second hint never repeats
  // the first while that difference is still hidden.
  const pick = hidden[(G.found.size + G.mistakes + (3 - G.hints)) % hidden.length];
  G.hints -= 1;
  G.hint = pick;
  G.hintUntil = G.t + 3;
  G.message = "Hint: a pink ring pulses around one hiding place...";
  sfx.hint();
  return pick;
}

export function stepGame(G, dt) {
  G.t += dt;
  if (G.screen === "play") {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      G.screen = "timeup";
      sfx.timeup();
    }
  }
  if (G.hint !== null && G.t > G.hintUntil) G.hint = null;
  if (G.miss && G.t > G.missUntil) G.miss = null;
  return G;
}

export function buildShowcase(kind) {
  const spec = SHOWCASE[kind] || SHOWCASE.market;
  const G = newGame();
  startScene(G, spec.scene, false);
  G.found = new Set(spec.found);
  G.score = spec.score;
  G.timeLeft = spec.timeLeft;
  G.hints = spec.hints;
  G.streak = spec.streak;
  G.bestStreak = spec.streak;
  G.message = spec.message;
  G.t = 12.4;
  if (spec.hint !== undefined) { G.hint = spec.hint; G.hintUntil = G.t + 3; }
  G.cursor = { side: 1, x: 296, y: 452 };
  return G;
}

// ---- browser wiring (skipped when imported headlessly) -------------
if (typeof document !== "undefined") {
  const canvas = document.getElementById("game");
  const status = document.getElementById("status");
  const ctx = canvas.getContext("2d");
  const params = new URLSearchParams(location.search);
  let G = params.has("shot") ? buildShowcase(params.get("shot")) : newGame();
  if (params.has("scene")) startScene(G, Math.min(2, Math.max(0, +params.get("scene") || 0)), false);

  function resize() {
    const scale = Math.min(innerWidth / W, innerHeight / H);
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${Math.floor(W * scale)}px`;
    canvas.style.height = `${Math.floor(H * scale)}px`;
  }
  addEventListener("resize", resize);
  resize();

  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return [(ev.clientX - r.left) * (W / r.width), (ev.clientY - r.top) * (H / r.height)];
  }
  function announce() {
    const left = 12 - G.found.size;
    status.textContent = `${SCENES[G.scene].name}. ${G.found.size} found, ${left} left. ${G.message}`;
  }
  function advance() {
    if (G.screen === "title") startScene(G, 0, false);
    else if (G.screen === "complete") startScene(G, G.scene + 1);
    else if (G.screen === "won") startScene(G, 0, false);
    else if (G.screen === "timeup") startScene(G, G.scene);
    announce();
  }
  canvas.addEventListener("pointerdown", (ev) => {
    const [x, y] = toGame(ev);
    if (G.screen !== "play") { advance(); return; }
    for (const b of G.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.label === "Hint") useHint(G);
        else if (b.label === "Restart") startScene(G, G.scene);
        else if (b.label === "Next scene") startScene(G, (G.scene + 1) % SCENES.length);
        announce();
        return;
      }
    }
    for (let side = 0; side < 2; side++) {
      const lx = x - PANEL_X[side], ly = y - PANEL_Y;
      if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
        G.cursor = { side, x: lx, y: ly };
        markAt(G, side, lx, ly);
        announce();
        return;
      }
    }
  });
  addEventListener("keydown", (ev) => {
    const k = ev.key;
    if (k === "Enter" || k === " ") {
      ev.preventDefault();
      if (G.screen !== "play") advance();
      else { markAt(G, G.cursor.side, G.cursor.x, G.cursor.y); announce(); }
    } else if (k.startsWith("Arrow")) {
      ev.preventDefault();
      const step = ev.shiftKey ? 4 : 16;
      if (k === "ArrowLeft") G.cursor.x = Math.max(0, G.cursor.x - step);
      if (k === "ArrowRight") G.cursor.x = Math.min(PANEL_W, G.cursor.x + step);
      if (k === "ArrowUp") G.cursor.y = Math.max(0, G.cursor.y - step);
      if (k === "ArrowDown") G.cursor.y = Math.min(PANEL_H, G.cursor.y + step);
    } else if (k === "Tab") {
      ev.preventDefault();
      G.cursor.side = 1 - G.cursor.side;
    } else if (k === "h" || k === "H") { useHint(G); announce(); }
    else if (k === "r" || k === "R") { startScene(G, G.scene); announce(); }
    else if (k === "n" || k === "N") {
      if (G.screen === "complete") advance();
      else if (G.screen === "play") startScene(G, (G.scene + 1) % SCENES.length);
      announce();
    } else if (["1", "2", "3"].includes(k)) { startScene(G, +k - 1); announce(); }
    else if (k === "m" || k === "M") {
      setMuted(!isMuted());
      G.message = isMuted() ? "Sound off." : "Sound on.";
    }
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!params.has("shot")) stepGame(G, dt);
    drawGame(ctx, G);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  announce();
}
