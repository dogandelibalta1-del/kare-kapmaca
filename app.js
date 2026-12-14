import {guided,suggest} from "./coach.js";
import {openVault} from "./vault.js";
import {mood, react} from "./mascot.js";
import {setupMissions,completed} from "./missions.js";
import {setupDaily} from "./daily.js";
import {setupProfile} from "./profile.js";
import {valleyPaint, bevel, dressTable} from "./valley.js";
import {resultCard} from "./results.js";
import {rival} from "./regions.js";
import { preview as matchup } from "./preview.js";
import * as E from "./engine.js";
import { choose } from "./ai.js";
import { names } from "./levels.js";
import { load, save, total, record, unlocked } from "./save.js";
import { map } from "./map.js";
import { icons, icon } from "./art.js";
import { sound, audio, tune, burst, chain, flourish, accent } from "./effects.js";
const $ = (id) => document.getElementById(id),
  svg = $("board"),
  step = 42,
  pad = 16;
let s,
  lv = 0,
  token = 0,
  preview = -1,
  lastMove = -1,
  lastBot = -1,
  selection = "bomb",
  lastEvent = "",
  lastCaptured = [],
  pointer = null;
function ep(e) {
  let x = pad + e.x * step,
    y = pad + e.y * step;
  return [x, y, x + (e.d ? 0 : step), y + (e.d ? step : 0)];
}
function line(e, a) {
  let [x, y, X, Y] = ep(e);
  return (
    '<line x1="' +
    x +
    '" y1="' +
    y +
    '" x2="' +
    X +
    '" y2="' +
    Y +
    '" ' +
    a +
    "/>"
  );
}
function glyph(t, x, y, size) {
  return (
    '<svg class="' +
    (t === "gold" ? "sparkle" : "piece") +
    '" x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24">' +
    icons[t] +
    "</svg>"
  );
}
function board() {

  let out =
    '<defs><linearGradient id="blue" x2="0" y2="1"><stop stop-color="#4dcaff"/><stop offset="1" stop-color="#3277f0"/></linearGradient><linearGradient id="red" x2="0" y2="1"><stop stop-color="#ff9a8b"/><stop offset="1" stop-color="#ef496f"/></linearGradient><linearGradient id="tile" x2="0" y2="1"><stop stop-color="#243651"/><stop offset="1" stop-color="#192942"/></linearGradient><linearGradient id="goldtile" x2="0" y2="1"><stop stop-color="#63502c"/><stop offset="1" stop-color="#332d2c"/></linearGradient></defs>';
  out += valleyPaint;
  for (let i = 0; i < s.boxes.length; i++) {
    let b = s.boxes[i],
      x = pad + b.x * step,
      y = pad + b.y * step,
      own = b.items[1],
      fill = b.v === 1 ? "url(#blue)" : b.v === 2 ? "url(#red)" :
        b.gold ? "url(#honey)" : "url(#jade)";
    out +=
      '<rect x="' +
      (x + 3) +
      '" y="' +
      (y + 3) +
      '" width="36" height="36" rx="6" fill="' +
      fill +
      '" stroke="' +
      (b.gold ? "#ffed70" : "var(--table-top,#68b4ab)") +
      '" stroke-width="' +
      (b.gold ? 1.2 : 0.6) +
      '" ' +
      (lastCaptured.includes(i) ? 'class="captured"' : "") +
      "/>";
    out += bevel(x,y,b.gold);
    if (b.v) {
      out +=
        '<text x="' +
        (x + 21) +
        '" y="' +
        (y + 21) +
        '" class="mark" fill="' +
        (b.v === 1 ? "#a4e7ff" : "#ffc1cb") +
        '">' +
        (b.gold ? "+3" : b.v === 1 ? "S" : "B") +
        "</text>";
      if (b.revealed) out += glyph(b.revealed.type, x + 23, y + 3, 15);
    } else {
      if (b.gold)
        out += glyph(
          "gold",
          x + (own ? 4 : 8),
          y + (own ? 14 : 8),
          own ? 21 : 26,
        );
      if (own)
        out += glyph(
          own,
          x + (b.gold ? 21 : 8),
          y + (b.gold ? 3 : 8),
          b.gold ? 18 : 26,
        );
    }
  }
  // Solid SVG strokes are visible even for perfectly horizontal and vertical lines.
  for (let i = 0; i < s.edges.length; i++) {
    const e = s.edges[i];
    if (i === preview) {
      out += line(e, 'class="preview"');
      continue;
    }
    if (!e.v) {
      out += line(
        e,
        'stroke="#7185a5" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 5" opacity=".7"',
      );
      continue;
    }
    const color = e.v === 1 ? "#38c9ff" : "#ff607e",
      highlight = e.v === 1 ? "#b8f2ff" : "#ffd0d8";
    const ink = i === lastMove ? 'class="ink" ' : "";
    if (i === lastBot && e.v === 2)
      out += line(
        e,
        'stroke="#ffd27e" stroke-width="13" opacity=".48" stroke-linecap="round"',
      );
    out += line(
      e,
      ink +
        'stroke="' +
        color +
        '" stroke-width="10" opacity=".22" stroke-linecap="round"',
    );
    out += line(
      e,
      ink + 'stroke="' + color + '" stroke-width="6.4" stroke-linecap="round"',
    );
    out += line(
      e,
      ink +
        'stroke="' +
        highlight +
        '" stroke-width="1.4" opacity=".85" stroke-linecap="round"',
    );
  }
  for (const p of s.dots) {
    let x = pad + p.x * step,
      y = pad + p.y * step;
    out +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="4.1" fill="url(#pearl)" stroke="#06313a" stroke-width="1"/><circle cx="' +
      (x - 0.8) +
      '" cy="' +
      (y - 0.8) +
      '" r="1.1" fill="#e6f3ff"/>';
  }
  svg.innerHTML = out;
  lastMove = -1;
  lastCaptured = [];
}
let coaching=true;
function showTip(){
  const button=$("coach");
  button.hidden=!guided(s);
  if(button.hidden)return;
  button.textContent=coaching?"İpucu açık":"İpucu kapalı";
  button.setAttribute("aria-pressed",coaching);
  svg.querySelector(".tipEdge")?.remove();
  if(!coaching || s.turn!==1)return;
  const tip=suggest(s);
  if(!tip)return;
  const [x,y,X,Y]=ep(s.edges[tip.id]);
  const dx=(X-x)*.16,dy=(Y-y)*.16;
  svg.insertAdjacentHTML("beforeend",`<path class="tipEdge" d="M${x+dx} ${y+dy} L${X-dx} ${Y-dy}"/>`);
  $("event").textContent=tip.text;
}
$("coach").onclick=()=>{
  coaching=!coaching;
  $("event").textContent=lastEvent||"Boş çizgiye dokun veya iki noktayı birleştir.";
  showTip();
};
function render(skipBoard = false) {
  $("level").textContent = "Bölüm " + (lv + 1) + " · " + names[lv];
  $("meta").textContent =
    s.dots.length + " nokta · " + s.boxes.length + " kare";
  $("pScore").textContent = s.score[1];
  $("bScore").textContent = s.score[2];
  $("pCard").classList.toggle(
    "active",
    s.phase === "play" && s.turn === 1 && !s.done,
  );
  $("bCard").classList.toggle(
    "active",
    s.phase === "play" && s.turn === 2 && !s.done,
  );
  const setup = s.phase === "setup",
    inv = E.inventory(s, 1);
  $("setup").hidden = !setup;
  $("begin").hidden = !setup;
  $("bombN").textContent = inv.bomb + "/" + s.limits.bomb;
  $("trapN").textContent = inv.trap + "/" + s.limits.trap;
  $("bomb").classList.toggle("selected", selection === "bomb");
  $("trap").classList.toggle("selected", selection === "trap");
  $("status").textContent = setup
    ? "Savunmanı hazırla"
    : s.done
      ? s.score[1] > s.score[2]
        ? "Zafer!"
        : s.score[1] === s.score[2]
          ? "Berabere"
          : rival(lv).name + " kazandı"
      : s.turn === 1
        ? "Sıra sende"
        : preview >= 0
          ? "Bot hamlesini çiziyor"
          : rival(lv).name + " düşünüyor";
  $("status").style.color = setup
    ? "#f6d27c"
    : s.turn === 1
      ? "#81d8ff"
      : "#ff9eaf";
  $("event").textContent =
    lastEvent ||
    (setup
      ? "Bir yetenek seç, ardından bir kareye dokun."
      : "Boş çizgiye dokun veya iki noktayı birleştir.");
  if (!skipBoard) board();
  showTip();
}
function point(e) {
  let p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
function near(p) {
  let best = -1,
    dist = step * 0.32;
  s.edges.forEach((e, i) => {
    if (e.v) return;
    let [x, y, X, Y] = ep(e),
      t = ((p.x - x) * (X - x) + (p.y - y) * (Y - y)) / (step * step);
    if (t < 0.1 || t > 0.9) return;
    let d = Math.hypot(p.x - x - t * (X - x), p.y - y - t * (Y - y));
    if (d < dist) {
      dist = d;
      best = i;
    }
  });
  return best;
}
function dot(p) {
  let x = Math.round((p.x - pad) / step),
    y = Math.round((p.y - pad) / step);
  return s.dots.some((d) => d.x === x && d.y === y) &&
    Math.hypot(p.x - pad - x * step, p.y - pad - y * step) < step * 0.4
    ? { x, y }
    : null;
}
svg.addEventListener("pointerdown", (e) => {
  if (busy || s.done || s.turn !== 1 || pointer) return;
  e.preventDefault();
  pointer = { p: point(e), id: e.pointerId };
  try {
    svg.setPointerCapture(e.pointerId);
  } catch {}
});
svg.addEventListener("pointerup", (e) => {
  if (!pointer || pointer.id !== e.pointerId) return;
  e.preventDefault();
  let a = pointer.p,
    p = point(e);
  pointer = null;
  if (busy || s.done || s.turn !== 1) return;
  if (s.phase === "setup") {
    const x = Math.floor((p.x - pad) / step),
      y = Math.floor((p.y - pad) / step),
      k = s.boxes.findIndex((b) => b.x === x && b.y === y);
    if (k >= 0) {
      if (!E.place(s, k, 1, selection))
        lastEvent = "Bu yetenekten hakkın kalmadı.";
      else lastEvent = "Aynı öğeye dokunarak kaldırabilirsin.";
      render();
      animateItems();
    }
    return;
  }
  let i = -1;
  if (Math.hypot(p.x - a.x, p.y - a.y) > step * 0.4) {
    let A = dot(a),
      B = dot(p);
    if (A && B && Math.abs(A.x - B.x) + Math.abs(A.y - B.y) === 1)
      i = s.edges.findIndex(
        (e) =>
          !e.v &&
          e.x === Math.min(A.x, B.x) &&
          e.y === Math.min(A.y, B.y) &&
          e.d === (A.x === B.x ? 1 : 0),
      );
  } else i = near(p);
  if (i >= 0) move(i, 1);
});
svg.addEventListener("pointercancel", () => (pointer = null));
svg.addEventListener("lostpointercapture", () => (pointer = null));
const slot = $("boardSlot"),
  frame = $("boardFrame");
function fitBoard() {
  const size = Math.floor(Math.min(slot.clientWidth, slot.clientHeight));
  if (size > 0) {
    frame.style.width = size + "px";
    frame.style.height = size + "px";
  }
}
if (typeof ResizeObserver !== "undefined") {
  const observer = new ResizeObserver(fitBoard);
  observer.observe(slot);
}
window.addEventListener("resize", fitBoard);
if (window.visualViewport)
  window.visualViewport.addEventListener("resize", fitBoard);
let storage,
  worker,
  busy = false;
function notice(message,temporary=false){
  const w=$("warning");
  w.textContent=message;
  w.hidden=false;
  if(temporary)setTimeout(()=>{if(w.textContent===message)w.hidden=true},5000);
}
try {
  storage=await openVault(localStorage,notice);
} catch(error) {
  notice(error.message?.startsWith("Kayıt doğrulanamadı")?error.message:"Kayıt açılamadı. Bu oturum kaydedilmeyecek.");
  storage={getItem:()=>null,setItem:()=>{throw Error("Kayıt kapalı")}};
}
const d = load(storage),
  panel = $("panel"),
  pending = new Set();
function persist() {
  if(!save(d,storage))return Promise.resolve(false);
  return storage.flush().then(()=>true,()=>{notice("Kayıt yapılamadı. Depolamayı ve açık sekmeleri kontrol et.");return false});
}
audio(d);
const refreshMissions=setupMissions(d);
setupDaily(d, storage, persist, setupProfile(d, persist, storage), refreshMissions);
function later(fn, ms) {
  const epoch = token;
  const id = setTimeout(() => {
    pending.delete(id);
    if (epoch === token) fn();
  }, ms);
  pending.add(id);
}
let streak = 0;
function cancel() {
  $("face").getAnimations().forEach(a => a.cancel());
  $("face").querySelector("svg")?.remove();
  delete $("face").dataset.mood;
  streak = 0;
  token++;
  pointer = null;
  busy = false;
  pending.forEach(clearTimeout);
  pending.clear();
  worker?.terminate();
  worker = null;
  document.querySelectorAll(".fx").forEach((el) => el.remove());
  panel.close();
  panel.classList.remove("resultPanel");
}
function showMap() {
  refreshMissions();
  cancel();
  $("gameScreen").hidden = true;
  $("home").hidden = false;
  map(d, selectArena);
}
function selectArena(n) {
  if (!Number.isInteger(n) || n < 0 || n > unlocked(d)) return;
  matchup(E.make(n), d.stars[n], game => enter(n, game));
}
function enter(n, prepared) {
  if (n < 0 || n > unlocked(d)) return;
  cancel();
  $("rules").disabled = false;
  lv = n;
  const opponent = rival(n);
  $("rivalName").textContent = opponent.name;
  $("bCard").querySelector("img").src = opponent.image;
  s = prepared ?? E.make(n);
  preview = lastMove = lastBot = -1;
  lastCaptured = [];
  lastEvent = "";
  selection = "bomb";
  $("home").hidden = true;
  $("gameScreen").hidden = false;
  dressTable($("gameScreen"), s);
  $("gameScreen").classList.toggle("final", n === 99);
  const bw = 2 * pad + (s.w - 1) * step,
    bh = 2 * pad + (s.h - 1) * step,
    side = Math.max(bw, bh);
  svg.setAttribute(
    "viewBox",
    [(bw - side) / 2, (bh - side) / 2, side, side].join(" "),
  );
  render();
  fitBoard();
  if (!d.taught) lesson(0);
}
function animateItems() {
  svg.querySelectorAll(".piece").forEach((el) => el.classList.add("placed"));
}
for (const type of ["bomb", "trap"]) {
  $(type + "Icon").innerHTML = icon(type);
  $(type).onclick = () => {
    selection = type;
    render();
  };
}
$("auto").onclick = () => {
  E.auto(s, 1);
  lastEvent = "Bütün hakların yerleştirildi.";
  render();
  animateItems();
};
$("begin").onclick = () => {
  pointer = null;
  if (E.start(s,true)) {
    lastEvent = "";
    render();
    fitBoard();
  }
};
$("restart").onclick = () => enter(lv);
$("backMap").onclick = () => {
  if (
    s.phase === "play" &&
    !s.done &&
    !confirm("Maç iptal edilip haritaya dönülsün mü?")
  )
    return;
  showMap();
};
function bot() {
  const epoch = token;
  function previewMove(i) {
    if (epoch !== token || s.done || s.turn !== 2) return;
    preview = i;
    svg.insertAdjacentHTML("beforeend", line(s.edges[i], 'class="preview"'));
    $("status").textContent = rival(lv).name + " çizgiyi seçti";
    later(() => {
      preview = -1;
      move(i, 2);
    }, 330);
  }
  const data = E.view(s);
  try {
    worker ??= new Worker("./worker.js", { type: "module" });
    worker.onmessage = (e) => previewMove(e.data);
    worker.onerror = (e) => {
      e.preventDefault();
      if (epoch !== token) return;
      worker.terminate();
      worker = null;
      previewMove(choose(data));
    };
    worker.postMessage(data);
  } catch {
    previewMove(choose(data));
  }
}
function move(id, who) {
  const r = E.apply(s, id, who);
  if (!r) return;
  busy = true;
  lastMove = id;
  if (who === 2) lastBot = id;
  sound("line");
  board();
  const combo = chain(streak, r.captured.length, r.stop);
  const previousMedals=d.missions.medals;
  const old = unlocked(d);
  let stars=0;
  if (s.done) {
    const verified=lv<=old && E.verifiedResult(s,lv);
    if(!verified){
      dialog(`<h3>Maç doğrulanamadı</h3><p>Bu maç kaydedilmedi. Önceki ilerlemen korundu.</p>
        <button id="again" class="green">Tekrar oyna</button><button id="exit">Harita</button>`);
      $("again").onclick=()=>enter(lv);
      $("exit").onclick=showMap;
      return;
    }
    stars=record(d,verified);
    persist();
    $("rules").disabled = true;
  }
  later(() => {
    const hits = r.captured.map((k) => s.boxes[k]);
    const messages = hits.map(
      (b) =>
        (b.gold ? "Altın +3" : "+1") +
        (b.revealed?.type === "bomb"
          ? " · Bomba −3"
          : b.revealed
            ? " · Tuzak"
            : ""),
    );
    lastEvent = messages.join(" / ") + (r.stop ? " • Sıra değişti" : "");
    lastCaptured = r.captured;
    render(!hits.length);
    react($("face"), lv, mood(who, hits), later);

    streak = combo.next;
    const target = $(who === 1 ? "pScore" : "bScore");
    const screen = $("gameScreen");
    const base = screen.getBoundingClientRect();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (combo.title) {
      screen.querySelector(".combo")?.remove();
      const badge = document.createElement("div");
      const anchor = $("status").getBoundingClientRect();
      badge.className = "fx combo" + (who === 2 ? " rival" : "");
      badge.textContent = (who === 1 ? combo.title : rival(lv).name + " serisi") + " · " + combo.count + " kare";
      badge.style.left = (anchor.left + anchor.width / 2 - base.left) + "px";
      badge.style.top = (anchor.top + anchor.height / 2 - base.top) + "px";
      screen.append(badge);
      badge.animate(reduced ? [{opacity:1},{opacity:1}] : [
        {transform:"scale(.5)",opacity:0},
        {transform:"scale(1.09)",offset:.17},
        {transform:"scale(1)",offset:.32},
        {transform:"scale(1)",offset:.85},
        {transform:"translateY(-7px)",opacity:0}
      ], 680).onfinish = () => badge.remove();
      if (who === 1 && !r.stop) flourish(combo.count);
    }
    for (const b of hits) {
      const type = b.revealed?.type || (b.gold ? "gold" : "box");
      const p = new DOMPoint(
        pad + (b.x + 0.5) * step,
        pad + (b.y + 0.5) * step,
      ).matrixTransform(svg.getScreenCTM());
      const rect = frame.getBoundingClientRect();
      if (b.gold) accent(screen, p.x-base.left, p.y-base.top, "gold", target, icon("gold"));
      if (b.revealed) accent(screen, p.x-base.left, p.y-base.top, type, target, icon(type));
      burst(
        frame,
        p.x - rect.x - frame.clientLeft,
        p.y - rect.y - frame.clientTop,
        type,
        type === "bomb"
          ? "−3"
          : type === "trap"
            ? "Tuzak"
            : b.gold
              ? "+3"
              : "+1",
        reduced ? 0 : 10 + Math.min(combo.count, 6) * 2,
      );
      if (r.stop || !combo.title || who === 2 || b.gold) sound(type);
    }
    if (hits.length && !reduced) {
      const pulse = () => target.animate(
        [{ transform: "scale(1.45)", color: "#ffed76" }, { transform: "scale(1)" }], 240);
      if (hits.some(b => b.gold)) later(pulse, 395);
      else pulse();
    }
    if (s.done) later(() => finish(stars, old, d.missions.medals>previousMedals), 760);
    else if (s.turn === 2) later(bot, hits.length ? 620 : 260);
    else later(() => (busy = false), hits.length ? 310 : 0);
  }, 185);
}
function dialog(html) {
  panel.innerHTML = html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
panel.oncancel = (e) => {
  if (s?.done && !$("gameScreen").hidden) e.preventDefault();
};
function finish(stars, old, earnedMedal) {
  const final = lv === 99 && stars > 0,
    fresh = unlocked(d) > old;
  panel.classList.add("resultPanel");
  dialog(resultCard(s, stars, fresh, total(d)));
  const caption=panel.querySelector(".caption");
  if(earnedMedal) caption.textContent="Günlük madalya kazandın!";
  else if((lv+1)%10!==0) caption.textContent+=" · Görevler "+completed(d.missions)+"/3";
  $("again").onclick = () => enter(lv);
  $("exit").onclick = () => {
    showMap();
    if (fresh) document.querySelector(".here")?.classList.add("newlyOpen");
  };
  if ($("next")) $("next").onclick = () => { showMap(); selectArena(lv + 1); };
  sound(stars ? "win" : s.score[1] === s.score[2] ? "box" : "loss");
  if (stars) {
    const celebrate = () =>
      !matchMedia("(prefers-reduced-motion: reduce)").matches && burst(
        panel.querySelector(".confetti"),
        panel.clientWidth / 2,
        panel.clientHeight * 0.4,
        "win",
        "",
        final ? 70 : (lv+1)%10===0 ? 52 : 32,
      );
    celebrate();
    for (let i = 0; i < stars; i++) later(() => sound("star"), 220 * i + 340);
    if (fresh || final)
      later(() => {
        sound("unlock");
        celebrate();
      }, 920);
    if (final) for (let i = 1; i <= 4; i++) later(celebrate, 1000 + i * 450);
  }
}
function settings() {
  const toggles = [
    ["sound", "Ses"],
    ["music", "Müzik"],
    ["haptic", "Titreşim"],
  ];
  dialog(
    "<h3>Ayarlar</h3>" +
      toggles
        .map(
          ([k, n]) =>
            '<button id="' +
            k +
            '">' +
            n +
            " " +
            (d[k] ? "✓" : "×") +
            "</button>",
        )
        .join("") +
      "<p>" +
      d.games +
      " maç · " +
      d.wins +
      " galibiyet · " +
      d.draws +
      " beraberlik<br>" +
      d.boxes +
      " kare · " +
      total(d) +
      ' yıldız</p><p>Son kenarı çiz, kareyi al ve tekrar oyna. Normal kare 1, altın kare 3 puan.</p><p>Rakibin bombası 3 puan düşürür. Bomba ve tuzak sırayı değiştirir. Kendi öğelerin sana zarar vermez.</p><p>Galibiyet 1 yıldız getirir. Karelerin %65’ini alırsan 2, %80’ini alırsan 3 yıldız kazanırsın.</p><button id="teach">Nasıl oynanır?</button><button id="close">Tamam</button>',
  );
  for (const [k] of toggles)
    $(k).onclick = () => {
      d[k] = !d[k];
      persist();
      tune(d);
      settings();
    };
  $("close").onclick = () => panel.close();
  $("teach").onclick = () => lesson(0);
}
$("rules").onclick = $("prefs").onclick = settings;
function lesson(i) {
  const hints = [
    "Parlayan kenara dokun.",
    "Son kenarı kapat ve kareyi kazan.",
    "+1 puan! Tekrar oyna.",
    "Kareye dokunarak gizli bomba koy.",
    "Şimdi tuzak yerleştir.",
    "Altın karenin son kenarını çiz.",
    "Altın kare toplam 3 puan! Devam et.",
    "Rakibin gizli bombasını keşfet.",
    "+1 −3 = −2 puan. Sıra rakipte.",
    "Rakibin tuzaklı karesini kapat.",
    "+1 puan sende. Tuzak sırayı rakibe verdi.",
  ];
  const action = [0, 1, 2, 5, 7, 9].includes(i),
    closed = [6, 8, 10].includes(i);
  const item =
    i === 3 || i === 8
      ? "bomb"
      : i === 4 || i === 10
        ? "trap"
        : i === 5 || i === 6
          ? "gold"
          : "";
  dialog(
    "<h3>Nasıl oynanır?</h3><small>" +
      (i + 1) +
      " / " +
      hints.length +
      "</small><p>" +
      hints[i] +
      '</p><button id="demo" style="background:#102455">' +
      '<svg width="118" height="118" viewBox="0 0 100 100"><rect class="captured" x="10" y="10" width="80" height="80" fill="' +
      (closed ? "#1387da" : "#213760") +
      '"/><path d="' +
      (i === 0 || i === 2 ? "M10 10H90" : "M10 90V10H90V90") +
      '" fill="none" stroke="' +
      (action ? "#65caff" : "#657398") +
      '" stroke-width="6"/><path d="M10 90H90" class="' +
      (action && !closed ? "preview" : "") +
      '" stroke="' +
      (closed ? "#58dbff" : "#647198") +
      '" stroke-width="6"/>' +
      [
        [10, 10],
        [10, 90],
        [90, 10],
        [90, 90],
      ]
        .map(
          ([x, y]) =>
            '<circle cx="' + x + '" cy="' + y + '" r="6" fill="white"/>',
        )
        .join("") +
      (item ? glyph(item, 23, 23, 54) : "") +
      '</svg></button><br><button id="skip">' +
      (i === 10 ? "Anladım" : "Atla") +
      "</button>",
  );
  const done = () => {
    d.taught = true;
    persist();
    panel.close();
  };
  $("skip").onclick = done;
  $("demo").onclick = () => {
    if (i === 10) return done();
    if (action) {
      const btn = $("demo");
      btn.disabled = true;
      const edge = btn.querySelector(".preview");
      edge.classList.remove("preview");
      edge.setAttribute("stroke", "#27caff");
      edge.setAttribute("stroke-width", "6");
      edge.animate(
        [
          { strokeDasharray: "80", strokeDashoffset: 80 },
          { strokeDasharray: "80", strokeDashoffset: 0 },
        ],
        200,
      );
      if (i !== 0 && i !== 2)
        btn.querySelector("rect").setAttribute("fill", "#1387da");
      sound(i === 5 ? "gold" : i === 7 ? "bomb" : i === 9 ? "trap" : "line");
      later(() => {
        if (panel.open && btn.isConnected) lesson(i + 1);
      }, 420);
      return;
    }
    if (i === 3 || i === 4) {
      $("demo").classList.add("done");
      $("demo").disabled = true;
      const btn = $("demo");
      later(() => {
        if (panel.open && btn.isConnected) lesson(i + 1);
      }, 470);
      return;
    }
    sound(i === 5 ? "gold" : i === 7 ? "bomb" : i === 9 ? "trap" : "line");
    lesson(i + 1);
  };
}
showMap();
function welcome() {
  const intro = $("intro");
  let timer;
  function dismiss() {
    clearTimeout(timer);
    intro.remove();
    $("home").inert = false;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return dismiss();
  intro.onclick = dismiss;
  intro.onkeydown = e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      dismiss();
    }
  };
  timer = setTimeout(() => {
    intro.classList.add("leaving");
    timer = setTimeout(dismiss, 270);
  }, 1450);
}
welcome();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {
    $("warning").textContent = "Çevrimdışı yükleme başarısız.";
    $("warning").hidden = false;
  });
