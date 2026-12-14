const $ = (s) => document.querySelector(s),
  ink = "#422e46",
  cream = "#fff6da",
  orange = "#ffa64f",
  stripe = "#e67237";
function paint(target) {
  const c = $(target).getContext("2d");
  return (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
}
const logo = paint("#logo");
for (let [x, y, w, h, c] of [
  [2, 5, 12, 9, ink],
  [1, 7, 14, 5, ink],
  [4, 4, 8, 11, ink],
  [3, 6, 10, 7, orange],
  [2, 8, 12, 3, orange],
  [5, 5, 6, 9, orange],
  [4, 7, 2, 2, cream],
  [7, 1, 2, 5, ink],
  [9, 1, 5, 3, ink],
  [10, 2, 3, 1, "#84af69"],
])
  logo(x, y, w, h, c);
function landscape(n) {
  const r = paint("#sky"),
    p = n
      ? [
          "#292851",
          "#474783",
          "#8175b7",
          "#dc9dac",
          "#575184",
          "#443966",
          "#322c51",
        ]
      : [
          "#9386d7",
          "#ef9db0",
          "#ffc28e",
          "#ffe2a2",
          "#c0809c",
          "#936890",
          "#605076",
        ];
  const c = $("#sky").getContext("2d"),
    g = c.createLinearGradient(0, 0, 0, 145);
  p.slice(0, 4).forEach((v, i) => g.addColorStop(i / 3, v));
  r(0, 0, 360, 190, g);
  let seed = 42,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 76; i++) {
    let x = rand() * 360,
      y = rand() * 98;
    r(x, y, 1, 1, cream);
    if (i % 7 === 0) {
      r(x - 2, y, 5, 1, cream);
      r(x, y - 2, 1, 5, cream);
    }
  }
  for (let y = -18; y <= 18; y++) {
    let a = Math.round(Math.sqrt(324 - y * y));
    r(277 - a, 48 + y, a * 2, 1, cream);
    if (n && y < 12 && y > -18) {
      let b = Math.round(Math.sqrt(225 - (y + 3) ** 2));
      r(271 - b, 48 + y, 2 * b, 1, g);
    }
  }
  for (let [x, y] of [
    [-12, 39],
    [43, 76],
    [114, 26],
    [222, 90],
    [300, 57],
    [-37, 96],
  ]) {
    for (let j = 0; j < 8; j++) {
      let h = Math.floor(rand() * 8) + 3 + (j === 3 ? 8 : 0);
      r(x + j * 11, y - h, 17, h, n ? "#827bb5" : "#ffdfbd");
      r(x + j * 11, y - h, 17, 2, n ? "#aaa1d1" : "#fff2d2");
    }
    r(x - 6, y, 107, 3, n ? "#6965a2" : "#f9b09e");
    r(x + 17, y + 6, 40, 2, n ? "#938bc2" : cream);
  }
  for (let k = 0; k < 3; k++)
    for (let x = -5; x < 360;) {
      let w = 10 + Math.floor(rand() * 20),
        y =
          98 +
          k * 18 +
          Math.floor(rand() * 25) -
          Math.round(Math.abs(180 - x) * 0.09);
      r(x, y, w, 80, p[k + 4]);
      r(x + 3, y - 4, 6, 4, p[k + 4]);
      if (rand() < 0.4) r(x + 5, y - 15, 1, 15, p[k + 4]);
      for (let i = 3; i < w - 2; i += 5)
        for (let j = y + 4; j < 165; j += 7)
          if (rand() < 0.4)
            r(x + i, j, 2, 3, rand() < 0.5 ? "#ffda91" : "#f9a893");
      x += w;
    }
  r(0, 156, 360, 34, ink);
  r(0, 158, 360, 23, n ? "#967ca0" : "#ec996c");
  r(0, 158, 360, 3, n ? "#cab1dd" : "#ffcf8a");
  for (let i = 0; i < 55; i++)
    r(
      rand() * 360,
      162 + rand() * 17,
      (rand() * 18) | 0,
      1,
      n ? "#715882" : "#cf7658",
    );
  r(0, 183, 360, 7, n ? "#654e74" : "#ac584e");
  for (let [x, y] of [
    [24, 164],
    [340, 162],
  ]) {
    for (let i = -2; i <= 2; i++) {
      let h = (22 + rand() * 19) | 0;
      for (let j = 0; j < h; j++) {
        let a = Math.round(4 * Math.sin((Math.PI * j) / h));
        r(x + i * j * 0.29 - a, y - j, 2 * a + 1, 1, ink);
        if (a > 1)
          r(
            x + i * j * 0.29 - a + 1,
            y - j,
            2 * a - 1,
            1,
            i % 2 ? "#459386" : "#88bb75",
          );
      }
    }
    r(x - 11, y - 14, 23, 16, ink);
    r(x - 9, y - 12, 19, 12, "#de6853");
    r(x - 13, y - 17, 27, 7, ink);
    r(x - 11, y - 15, 23, 3, "#ffa675");
  }
}
// Keyboard contact is immediate. A damped spring lets the paws, chest and
// gaze settle at different speeds without restarting when a key repeats.
const joints = {};
let lastFrame;
function poseFor(t, mask, mouse, key, side) {
  const dt = t - lastFrame;
  lastFrame = t;
  function follow(name, goal, speed) {
    if (!joints[name] || !(dt >= 0 && dt < 0.4))
      joints[name] = { p: goal, v: 0 };
    const j = joints[name],
      d = j.p - goal,
      v = j.v + speed * d;
    const elapsed = dt >= 0 && dt < 0.4 ? dt : 0;
    const decay = Math.exp(-speed * elapsed);
    j.p = goal + (d + v * elapsed) * decay;
    j.v = (j.v - v * elapsed) * decay;
    return j.p;
  }
  let near,
    far,
    aim = 100;
  const rows = [null, null];
  for (const raw of mask) {
    const id = { 60: 56, 62: 59, 61: 58, 54: 55 }[raw] ?? raw;
    const k = keyLayout.find((k) => k.id === id);
    if (!k) continue;
    aim = 130 + (85 - k.x - k.w / 2) * (1 - (k.y + 8 - 114) * 0.00125);
    if (aim < 104 && !mouse) {
      near = aim;
      rows[0] = k.y;
    } else {
      far = aim;
      rows[1] = k.y;
    }
  }
  const pressing = mask.size > 0;
  const idle = Math.sin(t * 1.7) * 0.9 + Math.sin(t * 0.91) * 0.55;
  const dx = follow(
    "body",
    pressing ? (aim - 110) * 0.105 : mouse ? -4 : idle,
    15,
  );
  const dip = follow("dip", pressing ? 3.2 : mouse ? 1.5 : 0, 21);
  const glance = follow(
    "gaze",
    pressing ? (aim - 105) * 0.044 : mouse ? -3 : Math.sin(t * 0.87) * 1.4,
    33,
  );
  const tilt = follow(
    "tilt",
    pressing ? (aim - 110) * 0.00072 : Math.sin(t * 1.24) * 0.026,
    11,
  );
  const breath = Math.sin(t * 2.48) * 1.45;
  const paws = [near, far].map((goal, i) => {
    const home = i ? 141 : 28;
    const reach =
      goal == null
        ? home
        : Math.max(i ? 115 : 53, Math.min(i ? 176 : 89, goal));
    const x = follow("paw" + i, reach, 39);
    const lift = Math.min(9, Math.abs(joints["paw" + i].v) * 0.012);
    const tap = goal != null ? 1 : i ? (!pressing ? key : 0) : mouse;
    const down = follow("down" + i, tap, 48);
    const landing =
      rows[i] == null
        ? i
          ? 141
          : 156
        : Math.min(161, 52 + 0.76 * (202 - (rows[i] + 16 - 114) * 0.84) - 19);
    const y = follow("rest" + i, landing, 32) + down * 5 - lift;
    return { x, y, down, lift };
  });
  return { dx, dip, glance, tilt, breath, paws };
}

function draw(t, action, key = 0, mouse = 0, side = false, mask = new Set()) {
  const c = $("#cat").getContext("2d");
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 216, 216);
  c.lineJoin = c.lineCap = "round";
  const sleep = action === "sleep",
    happy = action === "pet" || action === "play";
  const pose = poseFor(t, mask, mouse, key, side);
  const { dx, dip, glance, tilt, breath, paws } = pose;
  const outline = "#502e32",
    milk = "#fff5df",
    amber = "#ffae58",
    tabby = "#da6a30";
  function shape(color, border = outline, width = 3.2) {
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function oval(x, y, w, h, color, border = null, width = 3.2) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    shape(color, border, width);
  }
  function curve(color, width, x, y, ...points) {
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i < points.length; i += 4)
      c.quadraticCurveTo(...points.slice(i, i + 4));
    shape(null, color, width);
  }
  function shade(y, h, a, b) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  const cx = 100 + dx,
    cy = 93 + breath + dip + (sleep ? 12 : 0);
  // The tail curls behind the body. Motion travels from its base to the tip.
  const wave = Math.sin(t * 1.92) * 7 + Math.sin(3 * t) * 2;
  c.save();
  c.translate(146 + dx * 0.4, 134);
  c.scale(0.94, 0.94);
  c.beginPath();
  c.moveTo(-12, 0);
  c.bezierCurveTo(28, 8, 60, -12, 40 + wave, -40);
  c.quadraticCurveTo(34 + wave, -48, 27 + wave, -41);
  shape(null, outline, 25);
  shape(null, amber, 18);
  curve(
    tabby,
    5,
    29 + wave * 0.45,
    -15,
    34 + wave * 0.45,
    -14,
    40 + wave * 0.45,
    -9,
  );
  curve(
    tabby,
    5,
    34 + wave * 0.8,
    -27,
    41 + wave * 0.8,
    -27,
    47 + wave * 0.8,
    -23,
  );
  curve(milk, 17, 40 + wave, -40, 34 + wave, -48, 27 + wave, -41);
  c.restore();
  // Round shoulders and a cream bib behind the chin.
  oval(
    cx + 2,
    128 + breath * 0.3,
    60,
    34,
    shade(97, 54, amber, "#ef8039"),
    outline,
  );
  oval(cx, 131, 35, 24, milk);
  for (let i = 0; i < 2; i++) {
    const sign = i ? 1 : -1;
    const p = paws[i],
      sx = cx + sign * 39;
    const elbow = sx + sign * 16;
    const arm = (color, w) =>
      curve(color, w, sx, 123 + breath * 0.4, elbow, 120, p.x, p.y - 6);
    arm(outline, 31);
    arm(amber, 25);
    curve(
      tabby,
      4,
      sx + sign * 7,
      114,
      sx + sign * 11,
      117,
      sx + sign * 12,
      121,
    );
  }
  // Soft triangular ears, moving independently of the cheeks.
  c.save();
  c.translate(cx, cy);
  c.rotate(tilt);
  c.scale(0.82, 0.87);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.translate(44, -25);
    const twitch = Math.pow(Math.max(0, Math.cos(t * 1.52 + s * 1.8)), 50);
    c.rotate(0.035 + twitch * 0.17 + (sleep ? 0.14 : 0));
    c.beginPath();
    c.moveTo(-26, -8);
    c.bezierCurveTo(-14, -23, 3, -38, 10, -36);
    c.bezierCurveTo(19, -35, 23, -5, 17, 17);
    c.closePath();
    shape(amber);
    c.beginPath();
    c.moveTo(-13, -7);
    c.quadraticCurveTo(6, -33, 10, -25);
    c.quadraticCurveTo(15, -10, 12, 6);
    c.closePath();
    shape("#ff937e", null);
    c.restore();
  }
  function cheeks() {
    c.beginPath();
    c.moveTo(-60, -20);
    c.bezierCurveTo(-45, -54, 41, -55, 60, -20);
    c.bezierCurveTo(72, 1, 76, 21, 54, 34);
    c.bezierCurveTo(29, 50, -29, 50, -54, 34);
    c.bezierCurveTo(-76, 21, -72, 0, -60, -20);
    c.closePath();
  }
  cheeks();
  shape(shade(-45, 90, "#ffcc79", "#fc9745"), null);
  c.save();
  c.clip();
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    curve(tabby, 6, 20, -48, 21, -41, 16, -33);
    curve(tabby, 5.8, 69, -6, 63, -3, 54, -2);
    curve(tabby, 5, 72, 7, 65, 10, 56, 10);
    c.restore();
  }
  curve(tabby, 7, 0, -49, 0, -38, 0, -28);
  c.beginPath();
  c.moveTo(-71, 22);
  c.bezierCurveTo(-41, 19, -31, 29, -16, 12);
  c.bezierCurveTo(-8, 2, 7, 2, 16, 12);
  c.bezierCurveTo(31, 29, 41, 19, 71, 22);
  c.lineTo(71, 55);
  c.lineTo(-71, 55);
  c.closePath();
  shape(milk, null);
  c.restore();
  c.beginPath();
  c.moveTo(-60, -20);
  c.bezierCurveTo(-72, 0, -76, 21, -54, 34);
  c.bezierCurveTo(-29, 50, 29, 50, 54, 34);
  c.bezierCurveTo(76, 21, 72, 1, 60, -20);
  shape(null, outline, 3.4);
  curve(outline, 3.4, -27, -40.2, -2, -48.6, 27, -40.2);
  c.save();
  c.translate(glance, Math.min(3, dip));
  const blink = Math.min(1, Math.abs(Math.sin(t * 0.84 + 0.78)) * 12);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    oval(40, 14, 9, 4.4, "#ff8974");
    if (sleep || happy || blink < 0.2)
      curve(outline, 3.4, 19, 4, 26, happy ? -5 : 11, 33, 4);
    else {
      oval(26, 3, 6.4, 8.6 * blink, outline);
      oval(24, 3 - 3.6 * blink, 2.3, 2.3 * blink, "#fff");
      oval(28, 3 + 4.2 * blink, 1.45, 1.35 * blink, "#bd8162");
    }
    curve(outline, 1.7, 48, 19, 62, 16, 75, 17);
    curve(outline, 1.7, 48, 23, 58, 23, 71, 28);
    c.restore();
  }
  if (action === "feed" || happy)
    oval(0, 22, 5, 5 + Math.sin(t * 9) * 2, "#fc8578", outline, 2);
  curve(outline, 2.5, -10, 18, -5, 24, 0, 17, 5, 24, 10, 18);
  c.beginPath();
  c.moveTo(-4, 12);
  c.quadraticCurveTo(0, 10, 4, 12);
  c.quadraticCurveTo(0, 21, -4, 12);
  shape("#bd6154", outline, 1.8);
  c.restore();
  c.restore();
  c.save();
  c.scale(4, 4);
  desk(c, key, mouse, side, mask, sleep, pose, t);
  c.restore();
  if (sleep || happy) {
    c.fillStyle = sleep ? "#8869b0" : "#f25269";
    c.font = "bold 19px sans-serif";
    c.fillText(sleep ? "Zz" : "♥", 175, 64 + Math.sin(t * 3) * 3);
  }
  if (action === "play") {
    const x = 105 + Math.sin(t * 4) * 65;
    oval(x, 184, 16, 16, "#f97583", outline);
    curve("#ffd7c4", 2, x - 11, 179, x, 179, x + 9, 192);
    curve("#ffd7c4", 2, x - 6, 173, x + 6, 178, x + 12, 187);
  }
  if (action === "feed") {
    oval(101, 177, 22, 10, "#83dbea", outline);
    oval(87, 176, 2, 2, outline);
    curve(outline, 3, 122, 177, 133, 162, 133, 177, 133, 191, 122, 177);
  }
}
// Keyboard coordinates are defined from Mikan's seat, then rotated as a unit.
const keyLayout = [];
function addKey(x, row, w, label, id, ...codes) {
  keyLayout.push({ x, y: 118 + row * 18, w, label, id, codes });
}
function row(labels, ids, y, x) {
  [...labels].forEach((label, i) =>
    addKey(x + 16 * i, y, 15, label, ids[i], (y ? "Key" : "Digit") + label),
  );
}
row("1234567890", [18, 19, 20, 21, 23, 22, 26, 28, 25, 29], 0, 6);
row("QWERTYUIOP", [12, 13, 14, 15, 17, 16, 32, 34, 31, 35], 1, 6);
row("ASDFGHJKL", [0, 1, 2, 3, 5, 4, 38, 40, 37], 2, 6);
row("ZXCVBNM", [6, 7, 8, 9, 11, 45, 46], 3, 20);
addKey(150, 2, 15, "↵", 36, "Enter", "NumpadEnter");
addKey(6, 3, 13, "⇧", 56, "ShiftLeft", "ShiftRight");
addKey(132, 3, 15, ",", 43, "Comma");
addKey(148, 3, 17, ".", 47, "Period");
addKey(6, 4, 15, "⌃", 59, "ControlLeft", "ControlRight");
addKey(22, 4, 15, "⌥", 58, "AltLeft", "AltRight");
addKey(38, 4, 15, "⌘", 55, "MetaLeft", "MetaRight");
addKey(54, 4, 40, "—", 49, "Space");
["←", "↑", "↓", "→", "⌫"].forEach((label, i) =>
  addKey(
    95 + 14 * i,
    4,
    13,
    label,
    [123, 126, 125, 124, 51][i],
    ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight", "Backspace"][i],
  ),
);
function desk(c, key, mouse, side, pressed, asleep, pose, t, pixelPaws = null) {
  c.save();
  c.scale(0.25, 0.25);
  const active = new Set(
    [...pressed].map((id) => ({ 60: 56, 62: 59, 61: 58, 54: 55 })[id] ?? id),
  );
  function panel(x, y, w, h, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  // View the keyboard from across the desk. The front edge is wider.
  function ramp(x, y, u, v, ...colors) {
    const g = c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  }
  const widthAt = (y) => 1 - (y - 114) * 0.00125;
  const px = (x, y) => 130 + (85 - x) * widthAt(y);
  const py = (y) => 202 - (y - 114) * 0.84;
  function slab(offset, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(57, 121 + offset);
    c.lineTo(203, 121 + offset);
    c.quadraticCurveTo(209, 121 + offset, 209, 127 + offset);
    c.lineTo(215, 196 + offset);
    c.quadraticCurveTo(216, 204 + offset, 208, 204 + offset);
    c.lineTo(52, 204 + offset);
    c.quadraticCurveTo(44, 204 + offset, 45, 196 + offset);
    c.lineTo(51, 127 + offset);
    c.quadraticCurveTo(51, 121 + offset, 57, 121 + offset);
    c.fill();
  }
  c.save();
  function perspective() {
    if (!pixelPaws) {
      c.translate(0, 52);
      c.scale(1, 0.76);
    }
  }
  perspective();
  slab(11, "#29163147");
  slab(9, ink);
  slab(
    6,
    ramp(45, 0, 215, 0, "#755488", "#cba3d7", "#9776af", "#785995", "#553a71"),
  );
  slab(2, "#644878");
  slab(0, ink);
  c.save();
  c.translate(130, 162);
  c.scale(0.97, 0.94);
  c.translate(-130, -162);
  slab(0, ramp(55, 122, 70, 204, "#ffecf6", "#c2a6d6", "#9376b0", "#ddc5ed"));
  c.restore();
  panel(57, 204, 146, 1.4, 0.7, "#f1cff8");
  for (let i = 0; i < 3; i++)
    panel(58 + i * 5, 206, 3, 2, 1, active.size ? "#ffec86" : "#93ffe6");
  function keycap({ x, y, w, label, id }) {
    const down = active.has(id),
      special = [13, 0, 1, 2].includes(id);
    const center = px(x + w / 2, y + 8),
      top = py(y + 16);
    const width = w * widthAt(y + 8),
      left = center - width / 2;
    const depth = down ? 1 : 3.6;
    const front = top + 14;
    const surface = front - depth - 10.8;
    if (down) panel(left - 1.2, top - 1, width + 2.4, 16, 3, "#ffe784");
    panel(left, top + 0.4, width, 14.2, 2.4, down ? "#9b183e" : "#58425e");
    panel(
      left + 0.55,
      surface + 0.5,
      width - 1.1,
      front - surface - 1.1,
      2,
      down ? "#9b183e" : special ? "#be6134" : "#b69faa",
    );
    panel(
      left + 0.9,
      surface,
      width - 1.8,
      11,
      2,
      down
        ? "#f22750"
        : special
          ? ramp(0, surface, 0, surface + 11, "#ffe296", "#ffae49")
          : ramp(0, surface, 0, surface + 11, "#fffef5", "#f5e6db"),
    );
    panel(
      left + 2,
      surface + 0.3,
      width - 4,
      1,
      0.5,
      down ? "#ff99a0" : "#ffffff",
    );
    if (!down)
      panel(
        left + 2,
        surface + 11,
        width - 4,
        0.85,
        0.4,
        special ? "#ffdc82" : "#efdbcb",
      );
    c.save();
    c.translate(center, surface + 5.3);
    c.rotate(Math.PI);
    c.fillStyle = down ? "white" : ink;
    c.font = "bold " + (special ? 10.8 : 9.4) + "px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(label, 0, 0);
    c.restore();
  }
  [...keyLayout].reverse().forEach(keycap);
  // A domed palm rest, split buttons and an inset rubber wheel.
  function shell(offset, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(23, 126 + offset);
    c.bezierCurveTo(3, 126 + offset, 5, 147 + offset, 2, 165 + offset);
    c.bezierCurveTo(-1, 190 + offset, 6, 196 + offset, 22, 196 + offset);
    c.bezierCurveTo(40, 196 + offset, 45, 186 + offset, 42, 165 + offset);
    c.bezierCurveTo(40, 146 + offset, 42, 126 + offset, 23, 126 + offset);
    c.fill();
  }
  shell(10, "#31193544");
  shell(7, ink);
  shell(4, ramp(2, 0, 42, 0, "#366680", "#4baca9", "#24536a"));
  shell(1, ink);
  c.save();
  c.translate(22, 161);
  c.scale(0.88, 0.925);
  c.translate(-22, -161);
  const sheen = c.createRadialGradient(15, 143, 1, 22, 153, 39);
  ["#ecfff3", "#95f5e8", "#55c1c4", "#398899"].forEach((color, i) =>
    sheen.addColorStop(i / 3, color),
  );
  shell(0, sheen);
  c.clip();
  const drop = mouse * 3;
  for (let i = 0; i < 2; i++) {
    const left = i ? 23 : 0;
    panel(
      left,
      162 + drop,
      21,
      36,
      3,
      ramp(
        left,
        164,
        left + 14,
        194,
        ...(mouse > 0
          ? ["#ffdbac", "#ff906e", "#d85951"]
          : ["#d3fff6", "#82e5df", "#439ca9"]),
      ),
    );
    panel(left + 2, 163 + drop, 17, 1.4, 0.7, "#fff9db");
  }
  panel(21, 163, 2, 34, 1, ink);
  panel(1, 160 + drop, 42, 2.2, 1, ink);
  panel(17, 165 + drop, 10, 20, 5, "#337784");
  panel(18, 166 + drop, 8, 18, 4, ink);
  panel(20, 168 + drop, 4, 13, 2, "#ffe2a4");
  for (let i = 0; i < 3; i++)
    panel(20, 171 + drop + i * 3, 4, 1, 0.5, "#c58c63");
  c.restore();
  c.restore();
  if (pixelPaws) pixelPaws(c, key, mouse, active, asleep, pose, t, ramp);
  else
    for (const [index, p] of pose.paws.entries()) {
      const x = p.x,
        y = p.y + (asleep ? 1 : 0);
      c.save();
      c.translate(x, y);
      c.fillStyle = "#381e343d";
      c.beginPath();
      c.ellipse(1, 8 + p.lift, 17, 7, 0, 0, Math.PI * 2);
      c.fill();
      c.rotate(
        Math.max(-0.31, Math.min(0.31, (index ? 145 - x : 53 - x) * 0.009)),
      );
      c.scale(0.92 + p.down * 0.08, 0.94 - p.down * 0.09);
      c.beginPath();
      c.moveTo(-16, 2);
      c.bezierCurveTo(-17, -17, 14, -19, 16, 0);
      c.quadraticCurveTo(17, 11, 7, 11);
      c.quadraticCurveTo(0, 15, -7, 11);
      c.quadraticCurveTo(-16, 12, -16, 2);
      c.closePath();
      c.fillStyle = ramp(0, -11, 0, 13, "#fffef1", "#fff5df", "#ffd19a");
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = "#502e32";
      c.stroke();
      c.lineCap = "round";
      c.strokeStyle = "#bc7549";
      c.lineWidth = 1.8;
      for (const u of [-5, 5]) {
        c.beginPath();
        c.moveTo(u, 6);
        c.lineTo(u, 10);
        c.stroke();
      }
      c.restore();
    }
  if (active.size) {
    c.save();
    perspective();
    keyLayout.filter((k) => active.has(k.id)).forEach(keycap);
    c.restore();
  }
  c.restore();
}
