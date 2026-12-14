// Original pixel tabby, with its own independent motion state.
const drawPixel = (() => {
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
  function pixelPaws(c, key, mouse, active, asleep, pose, t, ramp) {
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
    }
  }
  return draw;
})();
