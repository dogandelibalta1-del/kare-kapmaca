let ctx, music, settings;
const sounds = {
  tap: [650],
  line: [330, 495],
  box: [523, 784],
  gold: [660, 880, 1320],
  bomb: [115, 65, 42],
  trap: [740, 370, 185],
  star: [1046, 1568],
  win: [392, 523, 659, 784, 1046],
  loss: [392, 330, 247],
  unlock: [784, 988, 1175, 1568],
};
function note(hz, at, duration, gain, wave = "sine") {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = wave;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(at);
  o.stop(at + duration);
}
export function sound(name) {
  if (!settings.sound || !ctx) return;
  sounds[name].forEach((hz, i) =>
    note(
      hz,
      ctx.currentTime + i * (name === "line" ? 0.04 : 0.09),
      name === "tap" ? 0.1 : 0.32,
      0.1,
      name === "bomb" ? "sawtooth" : name === "trap" ? "triangle" : "sine",
    ),
  );
  if (settings.haptic && ["bomb", "trap", "box", "gold"].includes(name))
    navigator.vibrate?.(18);
}
export function tune(d) {
  settings = d;
  clearInterval(music);
  if (!ctx || !d.music) return;
  let beat = 0;
  music = setInterval(() => {
    if (!document.hidden)
      note(
        [
          262, 392, 494, 392, 220, 330, 440, 523, 196, 294, 392, 494, 175, 262,
          330, 392,
        ][beat++ % 16],
        ctx.currentTime,
        0.85,
        0.028,
      );
  }, 430);
}
export function audio(d) {
  tune(d);
  document.addEventListener(
    "pointerdown",
    (e) => {
      try {
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          tune(d);
        }
        if (ctx.state === "suspended") ctx.resume();
        if (e.target.closest("button")) sound("tap");
      } catch {}
    },
    true,
  );
}
export function burst(parent, x, y, type, label = "", count = 15) {
  const colors = {
    bomb: ["#ff3c2c", "#ffae21", "#fff"],
    trap: ["#be67fe", "#efbafa", "#fff"],
    gold: ["#fff", "#fff549", "#ff9d00"],
    win: ["#89f943", "#fff533", "#ff58ac", "#64eaff"],
  };
  const palette = colors[type] || ["#fffaad", "#fff", "#7af3ff"];
  function particle(css, html, frames, ms) {
    const el = document.createElement("i");
    el.className = "fx";
    el.style.cssText = "left:" + x + "px;top:" + y + "px;" + css;
    el.innerHTML = html;
    parent.append(el);
    el.animate(frames, { duration: ms, easing: "ease-out" }).onfinish = () =>
      el.remove();
  }
  for (let i = 0; i < count; i++) {
    const a = (i * 6.28) / count,
      r =
        (0.45 + Math.random()) *
        (type === "win" ? 230 : type === "bomb" ? 78 : 42);
    particle(
      "background:" +
        palette[i % palette.length] +
        ";width:6px;height:9px;border-radius:" +
        (type === "bomb" ? "50%" : "2px"),
      "",
      [
        { transform: "scale(.5)" },
        {
          transform:
            "translate(" +
            Math.cos(a) * r +
            "px," +
            Math.sin(a) * r +
            "px) rotate(220deg)",
        },
        {
          transform:
            "translate(" +
            Math.cos(a) * r * 1.2 +
            "px," +
            (Math.sin(a) * r + 55) +
            "px) rotate(450deg)",
          opacity: 0,
        },
      ],
      type === "win" ? 1400 : 550,
    );
  }
  if (type === "trap")
    particle(
      "border:4px solid #eb8bff;width:55px;height:55px;border-radius:12px",
      "",
      [
        { transform: "scale(2) rotate(-90deg)" },
        { transform: "scale(.5)", opacity: 0 },
      ],
      540,
    );
  if (label)
    particle(
      "white-space:nowrap;color:" + (type === "bomb" ? "#ff9b82" : "#ffef80"),
      label,
      [
        { transform: "scale(.5)" },
        { transform: "translateY(-15px) scale(1.3)" },
        { transform: "translateY(-44px)", opacity: 0 },
      ],
      890,
    );
}
