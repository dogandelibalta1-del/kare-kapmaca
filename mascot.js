// Eye centres and radii in the original portraits, normalised to 200 units.
const eyes = [
  [[31,90,14],[82,77,19]], [[55,106,12],[107,103,23]],
  [[47,108,11],[98,103,22]], [[53,105,12],[104,95,20]],
  [[52,96,12],[105,88,21]], [[52,98,11],[104,88,21]],
  [[49,95,12],[102,86,20]], [[46,98,10],[99,91,22]],
  [[47,97,10],[93,90,18]], [[37,101,10],[87,90,20]]
];

export function mood(who, hits) {
  if (!hits.length) return "";
  if (hits.some(b=>b.revealed?.type==="bomb")) return who===2?"shock":"cheer";
  if (hits.some(b=>b.revealed?.type==="trap")) return who===2?"dizzy":"cheer";
  if (hits.some(b=>b.gold)) return who===2?"gold":"sad";
  return who===2?"cheer":"worry";
}

const star = '<path d="M0 -23 7 -8 23 -6 11 5 14 21 0 13 -14 21 -11 5 -23 -6 -7 -8Z" fill="#ffde34" stroke="#803211" stroke-width="4" stroke-linejoin="round"/>';
const eye = {
  gold: star,
  shock: '<circle r="21" fill="white" stroke="#30133d" stroke-width="4"/><circle r="7" fill="#291739"/>',
  dizzy: '<circle r="20" fill="#fff"/><path d="M0 0q5 -8 9 0t-9 12T-16 -4T5 -19T21 7" fill="none" stroke="#6124a8" stroke-width="6"/>',
  cheer: '<path d="M-18 5Q0 -20 18 5" fill="none" stroke="#fff1c2" stroke-width="16" stroke-linecap="round"/><path d="M-18 5Q0 -20 18 5" fill="none" stroke="#301531" stroke-width="10" stroke-linecap="round"/>'
};
const drop = '<path d="M0 0Q-25 34 0 35Q25 34 0 0" fill="#40dbff" stroke="#1552ad" stroke-width="3"/><path d="M-5 21l4 -7" stroke="white" stroke-width="4" stroke-linecap="round"/>';
export function expression(level, kind) {
  const pair = eyes[Math.floor(level/10)];
  const [x,y,r] = pair[1];
  const gaze = eye[kind] ? pair.map(([cx,cy,size]) =>
    `<g transform="translate(${cx} ${cy}) scale(${size/19})">${eye[kind]}</g>`).join("") : "";
  const detail = {
    sad: `<g transform="translate(${x+5} ${y+r-5})"><g class="tear">${drop}</g></g>`,
    worry: `<g transform="translate(155 24) scale(1.6)">${drop}</g>`,
    shock: '<path d="M151 38l7 -34m8 46 26 -21" stroke="#fff780" stroke-width="13" stroke-linecap="round"/>',
    dizzy: '<path d="M25 27Q66 -5 140 17" fill="none" stroke="#ecdfff" stroke-width="8"/>',
    cheer: `<g transform="translate(162 34)">${star}</g>`,
    gold: `<g transform="translate(162 34) scale(1.3)">${star}</g><g transform="translate(12 28) scale(.7)">${star}</g>`
  };
  return `<svg class="emotion" aria-hidden="true" viewBox="0 0 200 200">${gaze}${detail[kind]||""}</svg>`;
}

// Only use resolved captures. No placements or timers survive a match change.
export function react(face, level, kind, later) {
  if (!kind) return;
  face.querySelector("svg")?.remove();
  face.insertAdjacentHTML("beforeend", expression(level,kind));
  const overlay = face.lastElementChild;
  face.dataset.mood = kind;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const frames = {
      shock:["scale(.9)","translateY(-9px) rotate(-14deg) scale(1.2)","rotate(11deg)","rotate(-8deg)","rotate(4deg)"],
      dizzy:["rotate(17deg)","rotate(-18deg)","rotate(12deg)","rotate(-9deg)"],
      sad:["rotate(-8deg)","translateY(4px) rotate(-12deg)","translateY(4px) rotate(-12deg)"],
      worry:["rotate(8deg)","rotate(-8deg)","rotate(4deg)"],
      cheer:["translateY(-6px) rotate(9deg)","rotate(-4deg)","translateY(-4px) rotate(5deg)"],
      gold:["translateY(-8px) rotate(-9deg) scale(1.23)","rotate(6deg)","translateY(-6px) scale(1.15)"]
    };
    face.getAnimations().forEach(a=>a.cancel());
    face.animate(["none",...frames[kind],"none"].map(transform=>({transform})),{duration:550,easing:"ease-out"});
  }
  later(()=>{
    if (overlay.parentNode !== face) return;
    overlay.remove();
    delete face.dataset.mood;
  },650);
}
