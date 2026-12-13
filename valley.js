// All decorations stay inside the existing SVG cell coordinates.
export const valleyPaint = `<defs>
  <radialGradient id="pearl" cx="34%" cy="26%" r="74%">
    <stop stop-color="white"/><stop offset=".38" stop-color="#fffdf0"/><stop offset=".8" stop-color="#d7edf4"/><stop offset="1" stop-color="#7ca6be"/>
  </radialGradient>
  <linearGradient id="jade" x2="0" y2="1">
    <stop style="stop-color:var(--table-top,#368685)"/><stop offset=".48" style="stop-color:var(--table-mid,#226969)"/><stop offset="1" style="stop-color:var(--table-low,#134651)"/>
  </linearGradient>
  <linearGradient id="honey" x2=".3" y2="1">
    <stop stop-color="#ffcf41"/><stop offset=".5" stop-color="#d1810c"/><stop offset="1" stop-color="#9f4304"/>
  </linearGradient>
</defs>`;

export function bevel(x,y,gold) {
  return `<g transform="translate(${x},${y})">
    <path d="M4 30Q4 37 10 37H32Q38 37 38 30" fill="none" stroke="#001e33" stroke-opacity=".32" stroke-width="2"/>
    <path d="M5 12Q5 5 11 5H31Q37 5 37 12" fill="none" stroke="${gold?'#fffabc':'#acffef'}" stroke-opacity=".54" stroke-width="1.25"/>
    ${gold?'<path d="M7 13L14 6H22L7 21Z" fill="#fff9ae" opacity=".25"/>':''}
  </g>`;
}

// Surface, tile highlights and shadows, metal trim, controls and seam colors.
const palettes = [
  null,
  ["#103420","#498956","#276444","#19422f","#eabe72","#268752","#b0ebbf"],
  ["#382336","#a87146","#84502e","#5f3427","#ffe182","#008992","#f6dbab"],
  ["#201443","#8959bd","#573784","#392269","#e0b1ff","#7840ca","#e4caff"],
  ["#113253","#51a2ba","#317994","#20536e","#ccfaff","#12778e","#c2f6ff"],
  ["#102c35","#437777","#275158","#143641","#abef81","#28866a","#9ee9d2"],
  ["#211929","#635262","#403745","#282032","#ffb050","#aa4d21","#ffcc99"],
  ["#1c3655","#73a1bd","#48809b","#295274","#ffedb2","#167c9c","#dcf9ff"],
  ["#361432","#994366","#69294b","#481937","#ffdc8d","#9c2765","#ffd4e1"],
  ["#210e40","#714c9e","#4e3076","#311d53","#ffdd74","#713ab2","#e3cdfc"]
];

export function dressTable(screen, game) {
  const region = Math.floor(game.level / 10);
  screen.classList.toggle("regional", region !== 0);
  const vars = ["felt","top","mid","low","rim","control","seam","land","rail","thickness"];
  if (!region) {
    for (const key of vars) screen.style.removeProperty("--table-"+key);
    return;
  }
  const span = Math.max(game.w, game.h)-1;
  const values = [...palettes[region], 'url(lands/'+region+'.webp)', 'url(frames/'+region+'.webp)', (span>=9?7.3:span>=8?8:span>=7?8.8:10)+'%'];
  vars.forEach((key,i)=>screen.style.setProperty("--table-"+key, values[i]));
}
