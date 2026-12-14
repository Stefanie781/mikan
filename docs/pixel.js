// Keep the two forelegs independent. Key lights follow the real keys;
// elbows stay close to the chest even at the ends of the keyboard.
const drawPixel = (() => {
  const joints = {};
  let lastFrame;
  function poseFor(t, mask, mouse, key, side) {
    const elapsed = t - lastFrame;
    lastFrame = t;
    function spring(name, goal, rate) {
      const reset = !(elapsed >= 0 && elapsed < 0.4);
      if (reset || !joints[name]) joints[name] = { p: goal, v: 0 };
      const j = joints[name],
        dt = reset ? 0 : elapsed;
      const offset = j.p - goal,
        velocity = j.v + rate * offset;
      const decay = Math.exp(-rate * dt);
      j.p = goal + (offset + velocity * dt) * decay;
      j.v = (j.v - rate * velocity * dt) * decay;
      return j.p;
    }
    const targets = [null, null];
    let focus = 104;
    for (const raw of mask) {
      const id = { 60: 56, 62: 59, 61: 58, 54: 55 }[raw] ?? raw;
      const k = keyLayout.find((k) => k.id === id);
      if (!k) continue;
      focus = 130 + (85 - k.x - k.w / 2) * (1 - (k.y + 8 - 114) * 0.00125);
      const index = focus < 107 && !mouse ? 0 : 1;
      targets[index] = { x: focus, y: 202 - (k.y + 16 - 114) * 0.84 };
    }
    const lean = spring(
      "lean",
      mask.size ? (focus - 108) * 0.129 : -3 * mouse,
      17,
    );
    const forward = spring(
      "forward",
      Math.max(0, ...targets.map((p) => (p ? (p.y - 125) * 0.12 : 0))),
      20,
    );
    const paws = targets.map((goal, i) => {
      const rest = i ? 136 : 31;
      const xGoal = goal
        ? Math.max(i ? 111 : 59, Math.min(i ? 170 : 93, goal.x))
        : rest;
      const yGoal = goal
        ? Math.max(102, Math.min(147, goal.y - 20))
        : i
          ? 119
          : 139;
      const x = spring("x" + i, xGoal, 44);
      const y = spring("y" + i, yGoal, 40);
      const lift = Math.min(
        9,
        Math.hypot(joints["x" + i].v, joints["y" + i].v) * 0.012,
      );
      const contact = spring(
        "press" + i,
        goal ? 1 : i ? (!mask.size ? key : 0) : mouse,
        48,
      );
      return { x, y: y + contact * 5 - lift, contact, lift };
    });
    return { paws, lean, forward };
  }
  function draw(t, action, key = 0, mouse = 0, side = false, mask = new Set()) {
    const c = $("#cat").getContext("2d"),
      r = paint("#cat");
    c.setTransform(8, 0, 0, 8, 0, 0);
    c.clearRect(0, 0, 54, 54);
    c.save();
    const pose = poseFor(t, mask, mouse, key, side);
    c.translate(8.5 + pose.lean / 4, 3.25 + pose.forward / 4);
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
    // Keep the eyes centered while adding height from ears to chin.
    c.save();
    c.translate(27.5, 25);
    c.scale(1.08, 1.16);
    c.translate(-27.5, -25);
    for (let side of [0, 1]) {
      c.save();
      if (side) {
        c.translate(55, 0);
        c.scale(-1, 1);
      }
      for (let i = 0; i < 13; i++) {
        r(11 - Math.floor(i / 5), 9 + i, 4 + i + Math.floor(i / 5), 1, ink);
        if (i > 0)
          r(
            12 - Math.floor(i / 5),
            9 + i,
            2 + i + Math.floor(i / 5),
            1,
            orange,
          );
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
      desk(
        c,
        key,
        mouse,
        side,
        sleep ? new Set() : mask,
        sleep,
        pose,
        t,
        pixelPaws,
      );
  }
  function pixelPaws(c, key, mouse, active, asleep, pose, t) {
    if (asleep) return;
    // Build the silhouette on a grid matching the head sprite.
    c.save();
    c.scale(2.5, 2.5);
    const stamp = (x, y, r, color) => {
      c.fillStyle = color;
      for (let k = -r; k <= r; k++) {
        const span = Math.floor(Math.sqrt((r + 0.32) ** 2 - k * k));
        c.fillRect(x - span, y + k, span * 2 + 1, 1);
      }
    };
    for (const [index, p] of pose.paws.entries()) {
      const sign = index ? 1 : -1;
      const x = Math.round(p.x / 2.5),
        y = Math.round(p.y / 2.5);
      const sx = Math.round((index ? 137 : 69) / 2.5 + pose.lean * 0.32);
      const sy = Math.round((115 + pose.forward + Math.sin(t * 3) * 0.9) / 2.5);
      const ex =
        sx +
        (x - sx) * 0.45 +
        sign * (5 - Math.min(3, Math.abs(x - sx) * 0.12));
      const ey = sy + Math.max(1, (y - sy) * 0.14) + p.lift * 0.14;
      const points = [];
      for (let i = 0; i <= 28; i++) {
        const u = i / 28,
          v = 1 - u;
        const point = [
          Math.round(v * v * sx + 2 * v * u * ex + u * u * x),
          Math.round(v * v * sy + 2 * v * u * ey + u * u * (y - 2)),
          i < 17 ? 4 : 3,
        ];
        points.push(point);
      }
      c.fillStyle = "#39234044";
      c.fillRect(x - 5, y + 3 + Math.round(p.lift / 3), 11, 3);
      const steps = points.filter(
        ([x, y, r], i) =>
          !i ||
          x !== points[i - 1][0] ||
          y !== points[i - 1][1] ||
          r !== points[i - 1][2],
      );
      for (const [a, b, r] of steps) stamp(a, b, r, ink);
      for (const [a, b, r] of steps) stamp(a, b, r - 1, orange);
      // Blend at the shoulder, then shade the outside of the elbow.
      stamp(sx - sign, sy, 3, orange);
      const [a, b] = points[10];
      c.fillStyle = stripe;
      c.fillRect(a + sign * 2 - 1, b - 2, 2, 3);
      if (y - sy > 9) {
        const [u, v] = points[17];
        c.fillRect(u + sign * 2 - 1, v, 2, 2);
      }
      const pressed = p.contact > 0.7 && p.lift < 2;
      const paw = pressed
        ? [
            "...#####...",
            ".##ccccc##.",
            "#ccccccccc#",
            "#ccccccccc#",
            "#ccccccccc#",
            "#ccscccscc#",
            ".##tooot##.",
            "...#####...",
          ]
        : [
            "...#####...",
            "..#ccccc#..",
            ".#ccccccc#.",
            "#ccccccccc#",
            "#ccccccccc#",
            "#ccccccccc#",
            "#ccscccscc#",
            ".#ctccctc#.",
            "..#ooooo#..",
            "...#####...",
          ];
      const palette = {
        "#": ink,
        c: cream,
        t: "#c87547",
        s: "#e4a05e",
        o: "#ffd096",
      };
      for (const [row, pixels] of paw.entries()) {
        for (const [col, ch] of [...pixels].entries())
          if (ch !== ".") {
            c.fillStyle = palette[ch];
            c.fillRect(x - 5 + col, y - (pressed ? 3 : 5) + row, 1, 1);
          }
      }
    }
    c.restore();
  }
  return draw;
})();
