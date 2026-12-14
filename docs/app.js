const bridge = location.protocol === "file:" && location.hash === "#desktop",
  cat = $("#cat");
if (bridge) document.body.classList.add("float");
let night = localStorage.night === "true",
  sleeping = localStorage.sleeping === "true",
  action = "",
  timer,
  drag,
  pos = Number(localStorage.pos || 50);
let appearance = "hand";
function setAppearance(value) {
  appearance = value === "pixel" ? "pixel" : "hand";
  for (const style of ["hand", "pixel"])
    $("#" + style).setAttribute("aria-pressed", String(style === appearance));
  if (!bridge) localStorage.appearance = appearance;
  render();
}
for (const style of ["hand", "pixel"])
  $("#" + style).onclick = () => setAppearance(style);
function theme() {
  document.body.classList.toggle("night", night);
  $("#theme").textContent = night ? "☀ 切换晚霞" : "☾ 切换夜景";
  if (!bridge) landscape(night);
}
$("#theme").onclick = () => {
  night = !night;
  localStorage.night = night;
  theme();
};
function place() {
  if (bridge) return;
  cat.style.left = pos - 12 + "%";
  $("output").style.left = Math.min(70, Math.max(30, pos)) + "%";
}
function act(key) {
  clearTimeout(timer);
  if (key === "sleep" || (key === "pet" && sleeping))
    key = sleeping ? "wake" : "sleep";
  action = key;
  sleeping = key === "sleep";
  localStorage.sleeping = sleeping;
  $("#sleep").textContent = sleeping ? "☀️ 叫醒" : "💤 睡觉";
  $("#status").textContent =
    "小橘  ·  " +
    ({ sleep: "熟睡中", feed: "吃鱼中", play: "追球中", pet: "呼噜呼噜" }[
      key
    ] || "陪伴中");
  $("output").classList.remove("keys");
  shown = 0;
  $("output").textContent = {
    sleep: "呼噜噜… 晚安",
    wake: "伸个懒腰～",
    feed: "小鱼干！好香呀",
    play: "看我接住它！",
    pet: ["再摸一下嘛 ♡", "最喜欢你啦！", "喵呜～ 好舒服"][
      (Math.random() * 3) | 0
    ],
    idle: window.startHint || "试试按住 W + D",
  }[key];
  $("output").hidden = false;
  timer = setTimeout(() => {
    action = sleeping ? "sleep" : "";
    $("output").hidden = true;
    $("#status").textContent = sleeping ? "小橘  ·  熟睡中" : "小橘  ·  陪伴中";
  }, 3000);
}
for (const key of ["feed", "play", "sleep"])
  $("#" + key).onclick = () => act(key);
cat.onpointerdown = (e) => {
  if (e.button !== 0) return;
  if (bridge) return;
  cat.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, pos };
};
cat.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 4) drag.moved = true;
  if (drag.moved) {
    pos = Math.min(
      82,
      Math.max(18, drag.pos + (dx * 100) / $("section").clientWidth),
    );
    place();
  }
};
cat.onpointerup = () => {
  if (!drag) return;
  if (!drag.moved) act("pet");
  else localStorage.pos = pos;
  drag = null;
};
cat.onpointercancel = () => (drag = null);
cat.onkeydown = (e) => {
  if ([" ", "Enter"].includes(e.key)) {
    e.preventDefault();
    act("pet");
  }
};
function tick() {
  $("time").textContent = new Date().toTimeString().slice(0, 5);
}
let shown = 0;
theme();
place();
tick();
setInterval(tick, 10000);
act(sleeping ? "sleep" : "idle");

function syncLighting(state) {
  held.clear();
  flash.clear();
  render();
  notice(
    state === 1
      ? "键位高亮已开启"
      : state === 0
        ? "未授权 · 右键开启"
        : "键位高亮已暂停",
  );
}
function notice(message) {
  const bubble = $("output");
  bubble.classList.remove("keys");
  bubble.textContent = message;
  bubble.hidden = false;
  setTimeout(() => {
    if (bubble.textContent === message) bubble.hidden = true;
  }, 3500);
}
let held = new Set(),
  side = false,
  keyStart = -Infinity,
  mouseStart = -Infinity;
const flash = new Map();
function pulse(key, mouse, positions = [...held]) {
  const now = performance.now();
  const incoming = new Set(positions);
  // Preserve the order of real presses, even if native key IDs arrive sorted.
  const next = new Set([...held].filter((id) => incoming.has(id)));
  for (const id of incoming) next.add(id);
  for (const id of flash.keys())
    if (next.size && !next.has(id)) flash.delete(id);
  for (const id of next)
    if (!held.has(id)) {
      key = true;
      if (!sleeping) flash.set(id, now + (window.tryKeys ? 450 : 95));
    }
  held = next;
  if (sleeping) return;
  if (key) {
    side = !side;
    keyStart = now;
  }
  if (mouse) mouseStart = now;
  render();
}
function visibleKeys(now) {
  const visible = new Set(held);
  for (const [id, end] of flash) {
    if (end > now && !held.size) visible.add(id);
    else if (end > now && held.has(id)) continue;
    else flash.delete(id);
  }
  return visible;
}
function render() {
  const now = performance.now();
  const press = (start) =>
    Math.max(0, Math.min(1, (230 - (now - start)) / 115));
  const visible = sleeping ? new Set() : visibleKeys(now);
  const bubble = $("output");
  const badge = [13, 0, 1, 2]
    .filter((id) => visible.has(id) && !sleeping)
    .map((id) => keyLayout.find((k) => k.id === id).label)
    .join(" + ");
  if (badge && (badge !== shown || bubble.hidden)) {
    bubble.classList.add("keys");
    bubble.hidden = false;
    bubble.textContent = badge;
  } else if (!badge && shown) {
    bubble.hidden = true;
    bubble.classList.remove("keys");
  }
  shown = badge;
  const paintFrame = appearance === "pixel" ? drawPixel : draw;
  paintFrame(
    now / 1000,
    visible.size ? "" : action,
    press(keyStart),
    press(mouseStart),
    side,
    visible,
  );
}
if (!bridge) {
  const controls = new Map(
    keyLayout.flatMap((k) => k.codes.map((code) => [code, k.id])),
  );
  const pressed = new Set();
  function update(e) {
    if (e.type === "keydown") pressed.add(e.code);
    else pressed.delete(e.code);
    pulse(
      e.type === "keydown",
      false,
      [...pressed]
        .filter((code) => controls.has(code))
        .map((code) => controls.get(code)),
    );
  }
  window.addEventListener("keydown", update);
  window.addEventListener("keyup", update);
  window.addEventListener("blur", () => {
    pressed.clear();
    held.clear();
    flash.clear();
    render();
  });
  window.addEventListener("pointerdown", () => pulse(false, true));
}
setAppearance(bridge ? window.initialAppearance : localStorage.appearance);
function animate() {
  render();
  requestAnimationFrame(animate);
}
if (typeof requestAnimationFrame === "function") requestAnimationFrame(animate);
