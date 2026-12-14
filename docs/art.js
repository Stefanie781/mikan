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
// Retarget mid-stride from the current pose, without delaying the key lights.
const tracks = [{}, {}];
function approach(t, target, index) {
  const track = tracks[index],
    homeX = index ? 137 : 25,
    homeY = index ? 119 : 148;
  const id = target?.id ?? -1;
  if (track.last == null || t < track.last || t - track.last > 0.45)
    Object.assign(track, {
      time: t - 1,
      fromX: homeX,
      fromY: homeY,
      x: homeX,
      y: homeY,
      id: -1,
    });
  track.last = t;
  if (id !== track.id)
    Object.assign(track, { time: t, fromX: track.x, fromY: track.y, id });
  const u = Math.min(1, (t - track.time) / (target ? 0.078 : 0.16));
  const mix = u * u * (3 - 2 * u),
    lift = Math.sin(Math.PI * u);
  const x = target
    ? 130 +
      (85 - target.x - target.w / 2) * (1 - (target.y + 8 - 114) * 0.00125)
    : homeX;
  const y = target ? 202 - (target.y + 16 - 114) * 0.84 - 6 : homeY;
  track.x = track.fromX + (x - track.fromX) * mix;
  track.y = track.fromY + (y - track.fromY) * mix - 8 * lift;
  return { x: track.x, y: track.y, lift, contact: target ? mix : 0 };
}
function poseFor(t, mask, mouse) {
  const targets = [null, null];
  for (const raw of mask) {
    const id = { 60: 56, 62: 59, 61: 58, 54: 55 }[raw] ?? raw;
    const k = keyLayout.find((k) => k.id === id);
    if (k) targets[k.x + k.w / 2 > 106 && !mouse ? 0 : 1] = k;
  }
  const left = approach(t, targets[0], 0),
    right = approach(t, targets[1], 1);
  return {
    left,
    right,
    lean: (right.x - 137) * 0.13 - (left.x - 25) * 0.07,
    forward: Math.max(0, right.y - 121, left.y - 149) * 0.19,
  };
}
function draw(t, action, key = 0, mouse = 0, side = false, mask = new Set()) {
  const c = $("#cat").getContext("2d"),
    r = paint("#cat");
  c.setTransform(8, 0, 0, 8, 0, 0);
  c.clearRect(0, 0, 54, 54);
  c.save();
  const pose = poseFor(t, mask, mouse);
  c.translate(11 + pose.lean / 4, 2 + pose.forward / 4);
  c.scale(0.66, 0.66);
  const sleep = action === "sleep",
    play = action === "play",
    happy = action === "pet" || play;
  const lift = play ? Math.round(Math.abs(Math.sin(t * 6)) * 10) : 0;
  function box(x, y, w, h, color, d = 2) {
    for (let i = 0; i <= d; i++)
      r(x + d - i, y + i, w - 2 * (d - i), h - 2 * i, color);
  }
  function fur(x, y, w, h, d = 2) {
    box(x, y, w, h, ink, d);
    box(x + 1, y + 1, w - 2, h - 2, orange, d);
  }
  box(6, 47, 43, 4, "#35244055", 2);
  c.save();
  c.translate(0, -lift - 3 + Math.round(Math.max(key, mouse)));
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < 15; i++) {
      let x = 34 + i,
        y = 44 - 0.065 * i * i + Math.sin(t * 3) * i * 0.22;
      box(
        x - 4 + pass,
        y - 4 + pass,
        9 - 2 * pass,
        9 - 2 * pass,
        pass ? (i > 11 ? cream : i % 5 < 2 ? stripe : orange) : ink,
        2,
      );
    }
  fur(12, 28, 29, 21, 4);
  box(18, 33, 17, 15, cream, 3);
  if (play || action === "feed")
    for (let x of [15, 29]) {
      box(x, 43, 9, 6, ink);
      box(x + 1, 44, 7, 4, cream, 1);
    }
  c.translate(0, (sleep ? 9 : 0) + Math.round(Math.sin(t * (sleep ? 2 : 3))));
  for (let side of [0, 1]) {
    c.save();
    if (side) {
      c.translate(55, 0);
      c.scale(-1, 1);
    }
    for (let i = 0; i < 13; i++) {
      r(11 - Math.floor(i / 5), 9 + i, 4 + i + Math.floor(i / 5), 1, ink);
      if (i > 0)
        r(12 - Math.floor(i / 5), 9 + i, 2 + i + Math.floor(i / 5), 1, orange);
      if (i > 3) r(13, 9 + i, i - 2, 1, "#ff9684");
    }
    c.restore();
  }
  fur(7, 16, 41, 22, 5);
  r(10, 16, 9, 6, orange);
  r(36, 16, 9, 6, orange);
  for (let i = -1; i <= 1; i++) r(26 + i * 5, 17, 3, i ? 4 : 6, stripe);
  for (let x of [8, 43]) {
    r(x, 24, 4, 2, stripe);
    r(x, 28, 4, 2, stripe);
  }
  box(15, 30, 25, 7, cream, 3);
  box(22, 28, 11, 6, cream);
  for (let x of [16, 35]) {
    if (sleep || happy || t % 4 < 0.16) {
      r(x - 1, 27, 5, 1, ink);
      if (happy) r(x, 26, 3, 1, ink);
    } else {
      r(x, 24, 3, 5, ink);
      r(x, 24, 1, 1, "white");
    }
    r(x - 2, 30, 5, 2, "#ff9183");
  }
  r(26, 29, 3, 1, ink);
  r(27, 30, 1, 2, ink);
  r(24, 32, 3, 1, ink);
  r(28, 32, 3, 1, ink);
  if (action === "feed") {
    r(25, 33, 5, 2, ink);
    r(26, 34, 3, 2, "#f37787");
  }
  c.restore();
  if (action === "feed") {
    box(17, 40, 21, 8, "#448eb2");
    r(19, 41, 16, 2, "#94e0df");
    r(34, 41, 4, 6, "#448eb2");
    r(21, 43, 2, 2, ink);
  }
  if (play) {
    box(38 + Math.sin(t * 6) * 4, 43, 10, 10, "#e0526b");
    r(40 + Math.sin(t * 6) * 4, 46, 6, 2, "#ffbebe");
  }
  if (action === "pet" || sleep) {
    c.fillStyle = sleep ? "#fff" : "#ff4e73";
    c.font = "bold 10px monospace";
    c.fillText(sleep ? "Zz" : "♥", 39, 10 + Math.sin(t * 4) * 2);
  }
  c.restore();
  if (!play && action !== "feed")
    desk(c, key, mouse, side, sleep ? new Set() : mask, sleep, pose, t);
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
function desk(c, key, mouse, side, pressed, asleep, pose, t) {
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
  // Draw a tapered, curved foreleg with a tucked elbow and a soft wrist.
  function paw(x, y, rootX, rootY, sign, pressure) {
    const dx = x - rootX,
      dy = y - rootY;
    const length = Math.hypot(dx, dy);
    const bend = Math.max(4, 23 - length * 0.14);
    const elbowX = rootX + dx * 0.54 + sign * bend;
    const elbowY = rootY + dy * 0.3 + Math.max(0, 12 - dy * 0.4);
    const wristX = x + (elbowX - x) * 0.16,
      wristY = y - 7;
    const path = (u) => {
      const v = 1 - u;
      return [
        v * v * rootX + 2 * v * u * elbowX + u * u * wristX,
        v * v * rootY + 2 * v * u * elbowY + u * u * wristY,
      ];
    };
    c.save();
    c.lineJoin = "round";
    c.lineCap = "round";
    const edge = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16,
        [a, b] = path(u);
      const angle = Math.atan2(
        (1 - u) * (elbowY - rootY) + u * (wristY - elbowY),
        (1 - u) * (elbowX - rootX) + u * (wristX - elbowX),
      );
      const radius = 11.5 - 4 * u;
      edge.push({
        a,
        b,
        nx: Math.sin(angle) * radius,
        ny: -Math.cos(angle) * radius,
      });
    }
    c.beginPath();
    for (const { a, b, nx, ny } of edge) c.lineTo(a + nx, b + ny);
    for (const { a, b, nx, ny } of edge.slice().reverse())
      c.lineTo(a - nx, b - ny);
    c.closePath();
    c.strokeStyle = ink;
    c.lineWidth = 5.4;
    c.stroke();
    c.fillStyle = ramp(rootX, rootY, x, y, orange, orange, "#ef893d");
    c.fill();
    // Blend the shoulder into the orange coat.
    c.beginPath();
    c.arc(rootX, rootY, 11.6, 0, Math.PI * 2);
    c.fill();
    if (length > 25) {
      for (const i of [6, 10]) {
        const { a, b, nx, ny } = edge[i];
        c.strokeStyle = stripe;
        c.lineWidth = 3.4;
        c.beginPath();
        c.moveTo(a + sign * nx * 0.79, b + sign * ny * 0.79);
        c.lineTo(a + sign * nx * 0.06, b + sign * ny * 0.06);
        c.stroke();
      }
    }
    c.translate(x, y);
    c.rotate(Math.max(-0.5, Math.min(0.5, -dx / 118)));
    c.scale(1 + pressure * 0.08, 1 - pressure * 0.1);
    c.beginPath();
    c.moveTo(-12, 1);
    c.bezierCurveTo(-12, -13, 11, -15, 12, 0);
    c.quadraticCurveTo(13, 9, 5, 9);
    c.quadraticCurveTo(0, 12, -5, 9);
    c.quadraticCurveTo(-12, 10, -12, 1);
    c.closePath();
    c.lineWidth = 2.8;
    c.strokeStyle = ink;
    c.fillStyle = ramp(0, -8, 0, 10, "#fffef0", "#fff2d0", "#ffcf93");
    c.fill();
    c.stroke();
    for (const toe of [-4, 4]) {
      c.strokeStyle = "#b8734f";
      c.lineWidth = 1.55;
      c.beginPath();
      c.moveTo(toe, 5);
      c.lineTo(toe, 8);
      c.stroke();
    }
    c.restore();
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
  if (!asleep) {
    const breathe = Math.sin(t * 3) * 1.4;
    const contact = pose.right.contact;
    const tap = !active.size && pose.right.y < 125 ? key * 4 : 0;
    function shadow(x, y, lift) {
      c.fillStyle = "rgba(46,23,58," + (0.24 - 0.12 * lift) + ")";
      c.beginPath();
      c.ellipse(x, y + 8 + lift * 3, 12 + lift * 2, 5, 0, 0, Math.PI * 2);
      c.fill();
    }
    const mx = pose.left.x + mouse * 4,
      my = pose.left.y + mouse * 10 + breathe * 0.28;
    const kx = pose.right.x,
      ky = pose.right.y + tap + (active.size ? 1 : breathe * 0.55);
    shadow(mx, my, pose.left.lift);
    shadow(kx, ky, pose.right.lift);
    paw(
      mx,
      my,
      82 + pose.lean * 0.45,
      110 + pose.forward * 0.65 + breathe,
      -1,
      Math.max(mouse, pose.left.contact),
    );
    paw(kx, ky, 144 + pose.lean, 110 + pose.forward + breathe, 1, contact);
    // Keep each lit key legible even during a multi-key chord.
    if (active.size) {
      keyLayout.filter((k) => active.has(k.id)).forEach(keycap);
    }
  }
  c.restore();
}
