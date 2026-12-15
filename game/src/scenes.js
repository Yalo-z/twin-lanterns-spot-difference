// Scene definitions for The Twin Lanterns.
//
// Each scene is drawn twice from the same code (render.js); the right
// panel applies one variant per difference. A difference is a named
// spot in panel coordinates (596x560) with a click radius and the
// plain-words label shown when it is found. Twelve per scene, mixed
// kinds on purpose: a colour swap, a missing object, a count change,
// a lit/unlit window, a shape change -- so scanning for one kind of
// change never clears a scene.

export const PANEL_W = 596;
export const PANEL_H = 560;
export const PANEL_X = [32, 652];
export const PANEL_Y = 112;

export const SCENES = [
  {
    id: "market",
    name: "Scene 1 · Lantern Market",
    tagline: "Dusk over the noodle stalls. Something is off in twelve places.",
    time: 180,
    diffs: [
      { id: "moon", x: 492, y: 74, r: 42, label: "The moon lost a bite" },
      { id: "lantern-colour", x: 148, y: 150, r: 34, label: "One lantern changed colour" },
      { id: "lantern-missing", x: 392, y: 128, r: 34, label: "A lantern is missing" },
      { id: "cat", x: 66, y: 230, r: 40, label: "The roof cat's tail moved" },
      { id: "window", x: 262, y: 252, r: 34, label: "A window went dark" },
      { id: "sign", x: 452, y: 262, r: 42, label: "The stall sign changed" },
      { id: "awning", x: 150, y: 334, r: 52, label: "The awning stripes changed" },
      { id: "apples", x: 92, y: 468, r: 44, label: "The apples changed colour" },
      { id: "jar", x: 238, y: 408, r: 38, label: "A jar lost its lid" },
      { id: "steam", x: 356, y: 402, r: 40, label: "The steam swirl vanished" },
      { id: "balloons", x: 512, y: 392, r: 44, label: "One balloon drifted away" },
      { id: "bird", x: 330, y: 196, r: 34, label: "A bird landed on the roof" },
    ],
  },
  {
    id: "harbor",
    name: "Scene 2 · Harbor at Dusk",
    tagline: "Boats in, lamps lit, gulls arguing. Twelve things differ.",
    time: 180,
    diffs: [
      { id: "sun", x: 110, y: 118, r: 46, label: "The sun shrank" },
      { id: "gull", x: 300, y: 84, r: 36, label: "A gull flew off" },
      { id: "lamp", x: 492, y: 108, r: 40, label: "The lighthouse lamp went out" },
      { id: "stripe", x: 492, y: 238, r: 44, label: "A lighthouse stripe changed" },
      { id: "flag", x: 414, y: 186, r: 36, label: "The flag turned around" },
      { id: "sail", x: 228, y: 296, r: 48, label: "The sail emblem changed" },
      { id: "hull", x: 196, y: 408, r: 52, label: "The hull changed colour" },
      { id: "cloud", x: 356, y: 140, r: 44, label: "A cloud grew a puff" },
      { id: "fish", x: 330, y: 452, r: 40, label: "A fish jumped" },
      { id: "barrels", x: 84, y: 472, r: 44, label: "A barrel is missing" },
      { id: "window", x: 492, y: 332, r: 34, label: "The keeper's window lit up" },
      { id: "foam", x: 452, y: 492, r: 42, label: "The wave foam changed" },
    ],
  },
  {
    id: "garden",
    name: "Scene 3 · Crystal Garden",
    tagline: "Morning in the crystal garden. Twelve quiet changes.",
    time: 180,
    diffs: [
      { id: "crystal", x: 104, y: 330, r: 48, label: "A crystal changed colour" },
      { id: "blossom", x: 452, y: 150, r: 52, label: "A blossom cluster vanished" },
      { id: "butterfly", x: 300, y: 196, r: 38, label: "The butterfly changed wings" },
      { id: "lantern", x: 520, y: 356, r: 40, label: "The stone lantern lit up" },
      { id: "frog", x: 238, y: 470, r: 40, label: "The frog hopped away" },
      { id: "lily", x: 392, y: 486, r: 42, label: "The lily opened" },
      { id: "mushroom", x: 150, y: 472, r: 40, label: "The mushroom lost its spots" },
      { id: "flowers", x: 330, y: 386, r: 44, label: "The flower row changed colour" },
      { id: "fence", x: 126, y: 420, r: 38, label: "A fence picket is missing" },
      { id: "bee", x: 196, y: 250, r: 34, label: "A bee arrived" },
      { id: "stones", x: 470, y: 500, r: 42, label: "A stepping stone moved" },
      { id: "cloud", x: 130, y: 92, r: 46, label: "A cloud changed shape" },
    ],
  },
];

// Deterministic showcase states for screenshots: real game states with
// a believable mid-hunt spread of found markers, so every shot shows
// both panels, markers on found differences, several still unfound,
// and the remaining counter. `hint` pulses one unfound difference.
export const SHOWCASE = {
  market: { scene: 0, found: [0, 1, 3, 6, 7], score: 640, timeLeft: 121, hints: 2, streak: 3,
    message: "Found: The awning stripes changed  +140" },
  harbor: { scene: 1, found: [2, 5, 6, 9], score: 1510, timeLeft: 96, hints: 2, streak: 2,
    message: "Found: The hull changed colour  +120" },
  garden: { scene: 2, found: [0, 2, 5, 7, 10], score: 2380, timeLeft: 142, hints: 1, streak: 4,
    message: "Found: The lily opened  +160" },
  hint: { scene: 0, found: [4, 8], score: 260, timeLeft: 58, hints: 1, streak: 0, hint: 10,
    message: "Hint: look near the balloons..." },
};
