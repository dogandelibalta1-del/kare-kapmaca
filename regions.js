// Cosmetic themes only. No level-dependent AI parameters.
export const realms = [
  ["Başlangıç Vadisi", "Fındık", "butterfly"],
  ["Yeşil Orman", "Kurnaz", "leaf"],
  ["Altın Çöl", "Sahra", "sand"],
  ["Kristal Mağaraları", "Kristal", "glint"],
  ["Buz Diyarı", "Ayaz", "snow"],
  ["Gizemli Bataklık", "Mantar", "firefly"],
  ["Volkan Vadisi", "Kor", "ember"],
  ["Gökyüzü Adaları", "Poyraz", "cloud"],
  ["Kraliyet Toprakları", "Aslan", "petal"],
  ["Büyük Kale", "Ejder", "spark"],
];

export function rival(level) {
  const region = Math.floor(level / 10);
  return {
    name: realms[region][1],
    image: region ? `rivals/${region}.webp` : "rivals/findik.webp",
  };
}

export function scenery(region) {
  const type = realms[region][2];
  const { image, name } = rival(region * 10);
  const count = type === "cloud" ? 5 : type === "butterfly" ? 6 : 16;
  let pieces = "";
  for (let i = 0; i < count; i++) {
    const right = i % 2;
    const offset = 4 + (i * 17 % 15);
    const y = (i + .5) * 94 / count + 3;
    const duration = (type === "cloud" ? 17 : type === "glint" ? 2 : 5) + i % 4;
    pieces += `<i style="left:${right ? 97-offset : offset}%;top:${y}%;--time:${duration}s;--phase:-${(i*1.37).toFixed(2)}s;--size:${.65+(i%4)*.17}"></i>`;
  }
  return `<div class="ambient ${type}" aria-hidden="true">${pieces}</div>
    <div class="guardian" aria-hidden="true"><img loading="lazy" src="${image}" alt=""><b>${name}</b></div>`;
}

let observer;
export function observeRegions(world) {
  observer?.disconnect();
  const sections = world.querySelectorAll("section");
  if (!("IntersectionObserver" in window)) return;
  observer = new IntersectionObserver(entries => {
    for (const entry of entries)
      entry.target.classList.toggle("in-view", entry.isIntersecting);
  }, {root:world.parentElement});
  sections.forEach(section => observer.observe(section));
}
