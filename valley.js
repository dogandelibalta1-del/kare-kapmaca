// All decorations stay inside the existing SVG cell coordinates.
export const valleyPaint = `<defs>
  <radialGradient id="pearl" cx="34%" cy="26%" r="74%">
    <stop stop-color="white"/><stop offset=".38" stop-color="#fffdf0"/><stop offset=".8" stop-color="#d7edf4"/><stop offset="1" stop-color="#7ca6be"/>
  </radialGradient>
  <linearGradient id="jade" x2="0" y2="1">
    <stop stop-color="#368685"/><stop offset=".48" stop-color="#226969"/><stop offset="1" stop-color="#134651"/>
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
