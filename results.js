import {expression} from "./mascot.js";
import {rival, realms} from "./regions.js";
import {icon} from "./art.js";

export function resultCard(game, stars, fresh, total) {
  const {level,score,boxes} = game;
  const n = level+1, region = Math.floor(level/10);
  const boss = stars > 0 && n%10===0, final = boss && n===100;
  const opponent = rival(level);
  const draw = score[1]===score[2];
  const title = final ? "Büyük Kale senin!" : stars ? "Zafer!" : draw ? "Berabere" : opponent.name+" kazandı";
  const stats = [
    ["Kare",()=>true],
    ["Altın kare",b=>b.gold],
    ["Patlayan bomba",b=>b.revealed?.type==="bomb"],
    ["Tetiklenen tuzak",b=>b.revealed?.type==="trap"]
  ].map(([label,match],i)=>`<tr style="--i:${i}"><td>${label}</td>${[1,2].map(p=>
    `<td>${boxes.filter(b=>b.v===p && match(b)).length}</td>`).join("")}</tr>`).join("");
  const medal = stars ? `<div class="reward" aria-label="${stars} yıldız">${[0,1,2].map(i=>
    `<span class="${i<stars?'earned':'emptyStar'}" style="--i:${i}">${icon("gold")}</span>`).join("")}</div>` : "";
  let note = draw ? "Başa baş bir maçtı. Rövanşa hazır mısın?" :
    score[2]-score[1]<=3 ? "Çok yaklaştın! Bir kez daha dene." : "Rakibine üçüncü kenarı bırakmamaya çalış.";
  if (stars) note = final ? `100 arena tamamlandı! ★ ${total} / 300` :
    fresh && boss ? `<img src="${rival(n).image}" alt=""><span>${realms[region+1][0]} açıldı!<small>Sıradaki rakip · ${rival(n).name}</small></span>` :
    fresh ? `<i class="openLock"></i>Bölüm ${n+1} açıldı!` : `Karşılaşmayı ${score[1]-score[2]} puan farkla kazandın.`;
  return `<div class="outcome ${stars?'victory':draw?'draw':'defeat'} ${boss?'champion':''}">
    <div class="confetti" aria-hidden="true"></div>
    <div class="podium">
      <div class="caption">${boss ? realms[region][0]+" Kupası" : "Bölüm "+n}</div>
      <h3>${title}</h3>
      <div class="stage">
        ${stars?`<div class="trophy"><img src="cup.webp" alt="Altın kupa">${boss?`<b>${region+1}</b>`:""}</div>`:""}
        <div class="reaction"><img src="${opponent.image}" alt="${opponent.name}">${expression(level,stars?"sad":draw?"worry":"cheer")}<span>${stars?'…':draw?'?!':'!'}</span></div>
      </div>
      ${medal}
    </div>
    <div class="summary">
      <div class="scoreline"><div>Sen <b>${score[1]}</b></div><div><b>${score[2]}</b> ${opponent.name}</div></div>
      <table aria-label="Maç istatistikleri"><thead><tr><th></th><th>Sen</th><th>${opponent.name}</th></tr></thead><tbody>${stats}</tbody></table>
      <div class="news ${fresh?'unlocked':''}">${note}</div>
      <div class="actions">
        ${stars&&!final?'<button class="green" id="next">Sonraki bölüm ›</button>':''}
        <button class="${!stars?'green':''}" id="again">Tekrar oyna</button>
        <button class="${final?'green':''}" id="exit">Harita</button>
      </div>
    </div>
  </div>`;
}
