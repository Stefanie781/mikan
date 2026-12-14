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
function draw(t, action, key = 0, mouse = 0, side = false, mask = 0) {
  const c = $("#cat").getContext("2d"),
    r = paint("#cat");
  c.setTransform(8, 0, 0, 8, 0, 0);
  c.clearRect(0, 0, 54, 54);
  c.save();
  c.translate(11, 2);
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
  c.translate(0, -lift - 3 + Math.round(Math.max(key, mouse) * 2));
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
    desk(c, key, mouse, side, sleep ? 0 : mask, sleep);
}
// Draw the hardware at a finer resolution than the pixel-art character.
function desk(c, key, mouse, side, mask, asleep) {
  c.save();
  c.scale(0.25, 0.25);
  function panel(x, y, w, h, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  panel(1, 124, 169, 89, 9, ink);
  panel(4, 127, 163, 81, 6, "#947cb3");
  panel(5, 127, 161, 77, 5, "#c2aed8");
  function cap(x, y, w, label, down = false, special = false) {
    const depth = down ? 3 : 0;
    panel(x, y, w, 17, 3, down ? "#b4384d" : "#695679");
    panel(
      x + 0.75,
      y + depth,
      w - 1.5,
      13,
      2,
      down ? "#ed375d" : special ? "#ffbe64" : "#fff8e8",
    );
    panel(x + 2, y + depth, w - 4, 1, 0, down ? "#ffb3bd" : "#fff");
    c.fillStyle = down ? "white" : ink;
    c.font = "bold " + (special ? 13 : 10) + "px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(label, x + w / 2, y + 7.5 + depth);
  }
  const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  rows.forEach((row, i) => {
    const x = [6, 9, 20][i],
      y = 129 + 19 * i;
    [...row].forEach((letter, j) => {
      const bit = "WASD".indexOf(letter);
      cap(
        x + 16 * j,
        y,
        15,
        letter,
        bit >= 0 && !!(mask & (1 << bit)),
        bit >= 0,
      );
    });
  });
  cap(153, 148, 12, "↵");
  cap(6, 167, 13, "↑");
  cap(132, 167, 15, ",");
  cap(148, 167, 17, ".");
  cap(6, 186, 21, "fn");
  cap(28, 186, 20, "⌘");
  cap(49, 186, 75, "——");
  cap(125, 186, 19, "◀");
  cap(145, 186, 20, "▶");
  const m = Math.round(mouse * 6);
  panel(174, 141 + m, 41, 66 - m, 18, ink);
  panel(177, 144 + m, 35, 57 - m, 16, mouse ? "#ff997f" : "#8de2dc");
  panel(193, 144 + m, 3, 25, 1, ink);
  panel(177, 167 + m, 35, 3, 1, ink);
  panel(191, 151 + m, 7, 12, 3, ink);
  panel(193, 153 + m, 3, 7, 1, cream);
  if (!asleep) {
    function paw(x, y, base) {
      c.strokeStyle = ink;
      c.lineWidth = 20;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(base, 114);
      c.lineTo(x, y);
      c.stroke();
      c.strokeStyle = orange;
      c.lineWidth = 14;
      c.stroke();
      panel(x - 14, y - 10, 28, 21, 9, ink);
      panel(x - 11, y - 7, 22, 15, 7, cream);
      for (const dx of [-4, 4]) panel(x + dx - 1, y + 3, 2, 5, 1, stripe);
    }
    const target =
      mask & 8
        ? 48
        : mask & 4
          ? 32
          : mask & 2
            ? 16
            : mask & 1
              ? 30
              : side
                ? 115
                : 70;
    const strike = mask ? Math.max(0.68, key) : key;
    paw(80 + (target - 80) * strike, 116 + 11 * strike, 84);
    paw(180 + 9 * mouse, 133 + 13 * mouse, 148);
  }
  c.restore();
}
