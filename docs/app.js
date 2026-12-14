const bridge = location.protocol === "file:" && location.hash === "#desktop",
  cat = $("#cat");
if (bridge) document.body.classList.add("float");
let night = localStorage.night === "true",
  sleeping = localStorage.sleeping === "true",
  action = "",
  timer,
  drag,
  pos = Number(localStorage.pos || 50);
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
  cat.style.left = pos - 10 + "%";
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
  $("output").textContent = {
    sleep: "呼噜噜… 晚安",
    wake: "伸个懒腰～",
    feed: "小鱼干！好香呀",
    play: "看我接住它！",
    pet: ["再摸一下嘛 ♡", "最喜欢你啦！", "喵呜～ 好舒服"][
      (Math.random() * 3) | 0
    ],
    idle: "试试打字或点鼠标～",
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
theme();
place();
tick();
setInterval(tick, 10000);
act(sleeping ? "sleep" : "idle");

// The native window passes only two booleans, never key codes or text.
let keyStart = -Infinity,
  mouseStart = -Infinity,
  side = false;
function pulse(key, mouse) {
  if (sleeping) return;
  const now = performance.now();
  if (key) {
    side = !side;
    keyStart = now;
  }
  if (mouse) mouseStart = now;
  render();
}
function render() {
  const now = performance.now();
  const press = (start) =>
    Math.max(0, Math.min(1, (225 - (now - start)) / 110));
  draw(now / 1000, action, press(keyStart), press(mouseStart), side);
}
if (!bridge) {
  window.addEventListener("keydown", () => pulse(true, false));
  window.addEventListener("pointerdown", () => pulse(false, true));
}
setInterval(render, 40);
