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
function draw(t, action, key = 0, mouse = 0, side = false) {
  const c = $("#cat").getContext("2d"),
    r = paint("#cat");
  c.clearRect(0, 0, 54, 54);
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
  if (!play && action !== "feed") {
    // Keyboard with two alternating strike zones, and a separate mouse.
    box(1, 41, 35, 12, ink);
    box(2, 42, 33, 9, "#9982ba", 1);
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 8; i++)
        r(
          3 + i * 4,
          42 + row * 3,
          3,
          2,
          key && i === (side ? 5 : 2)
            ? "#ff735e"
            : row === 0
              ? "#ffd6b1"
              : "#fff7ec",
        );
    r(11, 48, 15, 2, key ? "#ffb758" : cream);
    const my = Math.round(mouse * 2);
    box(38, 40 + my, 13, 13 - my, ink, 3);
    box(39, 41 + my, 11, 10 - my, mouse ? "#ff907b" : "#96e5e4", 2);
    r(44, 41 + my, 1, 5, ink);
    r(39, 46 + my, 11, 1, ink);
    function paw(x, y) {
      box(x, y, 11, 8, ink, 3);
      box(x + 1, y + 1, 9, 6, cream, 2);
      for (const j of [3, 7]) r(x + j, y + 5, 1, 2, "#e39062");
    }
    if (!sleep) {
      paw(13 + Math.round((side ? 6 : -6) * key), 36 + Math.round(key * 5));
      paw(37, 36 + Math.round(mouse * 5));
      for (const [x, pressed] of [
        [6, key],
        [50, mouse],
      ])
        if (pressed > 0.5) {
          r(x, 33, 1, 5, ink);
          r(x - 2, 35, 5, 1, ink);
          r(x, 34, 1, 3, "#ffed77");
        }
    }
  }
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
}
