import {rival} from "./regions.js";
import { icon } from "./art.js";
import { names } from "./levels.js";
import { regions } from "./map.js";

function miniature({w,h,boxes}) {
  const cells = boxes.map(({x,y,gold}) =>
    `<rect x="${x*20+1}" y="${y*20+1}" width="18" height="18" rx="3"
      fill="${gold ? '#ffbc23' : 'url(#ice)'}" stroke="${gold ? '#fffabe' : '#87e8ff'}"/>
      ${gold ? `<g transform="translate(${x*20+10},${y*20+10})"><path fill="#fff" d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2Z"/></g>` : ''}`
  ).join('');
  return `<svg class="miniature" viewBox="0 0 ${20*(w-1)} ${20*(h-1)}" aria-label="Arena önizlemesi">
    <defs><linearGradient id="ice" x2="0" y2="1"><stop stop-color="#53ddff"/><stop offset="1" stop-color="#2173ef"/></linearGradient></defs>${cells}</svg>`;
}

export function preview(game, best, onPlay) {
  const {level,limits,boxes} = game;
  const opponent = rival(level);
  const card = document.getElementById('matchup');
  const final = (level+1)%10 === 0;
  const stars = [1,2,3].map(n => `<span class="${n>best?'empty':''}">${icon('gold')}</span>`).join('');
  card.classList.toggle('milestone',final);
  card.innerHTML = `
    <button id="dismiss" aria-label="Haritaya dön">×</button>
    <div class="chapter">${regions[Math.floor(level/10)]} ${final?'· Final':''}</div>
    <h3 id="arenaName">Bölüm ${level+1}</h3>
    <div class="arenaTitle">${names[level]}</div>
    <div class="best" aria-label="En iyi sonuç ${best} yıldız">${stars}</div>
    <div class="versus">
      <div>${miniature(game)}<strong>${boxes.length} kare</strong></div>
      <div><img src="${opponent.image}" alt=""><strong>Rakip · ${opponent.name}</strong></div>
    </div>
    <div class="allowances">
      <span>${icon("bomb")}${limits.bomb} bomba</span>
      <span>${icon("trap")}${limits.trap} tuzak</span>
      <span>${icon("gold")}${limits.gold} altın</span>
    </div>
    <small>Bomba ve tuzaklar kişi başı, altın kareler ortak.</small>
    <button class="green" id="playArena" autofocus>Oyna</button>`;
  card.querySelector('#dismiss').onclick = () => card.close();
  card.querySelector('#playArena').onclick = () => {
    card.close();
    onPlay(game);
  };
  card.onclose = () => {if (!card.open) card.replaceChildren()};
  card.showModal();
}
