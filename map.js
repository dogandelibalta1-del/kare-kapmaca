import { icon } from "./art.js";
import { total, unlocked } from "./save.js";
export const regions = [
  "Başlangıç Vadisi",
  "Yeşil Orman",
  "Altın Çöl",
  "Kristal Mağaraları",
  "Buz Diyarı",
  "Gizemli Bataklık",
  "Volkan Vadisi",
  "Gökyüzü Adaları",
  "Kraliyet Toprakları",
  "Büyük Kale",
];
export function map(d, enter) {
  const world = document.querySelector("#world"),
    open = unlocked(d);
  document.querySelector("#total").innerHTML = icon("gold") + total(d);
  document.querySelector("#prefs").innerHTML = icon("gear");
  world.replaceChildren();
  for (let r = 9; r >= 0; r--) {
    const zone = document.createElement("section");
    const xs = [50, 65, 70, 53, 33, 29, 45, 65, 66, 50];
    let path = "M50 980",
      nodes = "";
    for (let j = 0; j < 10; j++) {
      const i = r * 10 + j,
        y = 885 - j * 83,
        x = xs[j],
        locked = i > open;
      path +=
        " C" +
        (xs[j - 1] || 50) +
        " " +
        (y + 40) +
        " " +
        x +
        " " +
        (y + 40) +
        " " +
        x +
        " " +
        y;
      nodes +=
        '<button data-level="' +
        i +
        '" aria-label="Bölüm ' +
        (i + 1) +
        '" style="left:' +
        x +
        "%;top:" +
        y +
        'px" class="node ' +
        (j === 9 ? "boss " : "") +
        (i === open ? "here " : "") +
        (d.stars[i] ? "won" : "") +
        '" ' +
        (locked ? "disabled" : "") +
        ">" +
        (locked ? icon("lock") : "") +
        (i + 1) +
        (d.stars[i]
          ? "<small>" + icon("gold").repeat(d.stars[i]) + "</small>"
          : "") +
        "</button>";
    }
    path += " L50 0";
    zone.innerHTML =
      '<div class="land" style="background:' +
      (r
        ? "url(realms.webp) " +
          ((r - 1) % 3) * 50 +
          "% " +
          Math.floor((r - 1) / 3) * 50 +
          "% / 301% 301%"
        : "url(valley.webp) center/100% 100%") +
      '"></div><svg class="road" viewBox="0 0 100 980" preserveAspectRatio="none">' +
      ["#925325", "#ffd783", "#e4994e"]
        .map(
          (c, i) =>
            '<path d="' +
            path +
            '" vector-effect="non-scaling-stroke" stroke="' +
            c +
            '" stroke-width="' +
            [34, 28, 5][i] +
            '" ' +
            (i === 2 ? 'stroke-dasharray="7 10"' : "") +
            "/>",
        )
        .join("") +
      "</svg>" +
      nodes +
      "<h2>" +
      regions[r] +
      "</h2>";
    world.append(zone);
  }
  world.onclick = (e) => {
    const el = e.target.closest("button");
    if (el && !el.disabled) enter(+el.dataset.level);
  };
  const f = document.querySelector("#focus"),
    scroll = document.querySelector("#scroll");
  f.textContent = d.stars[open]
    ? "Tekrar oyna · 100"
    : "Oyna · Bölüm " + (open + 1);
  f.onclick = () => enter(open);
  const node = world.querySelector(".here");
  scroll.scrollTop =
    node.parentElement.offsetTop + node.offsetTop - scroll.clientHeight * 0.68;
}
