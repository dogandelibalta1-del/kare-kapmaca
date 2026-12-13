import {collection,prizes} from "./rewards.js";
import {rival, realms} from "./regions.js";
import {total, unlocked} from "./save.js";
import {icon} from "./art.js";

export function achievements(d) {
  const completed = d.stars.filter(Boolean).length;
  return [
    ["İlk Zafer","İlk maçını kazan",+(d.wins>0 || completed>0),1,"cup"],
    ["Kare Avcısı","100 kare kazan",d.boxes,100,"◆"],
    ["Altın Avcısı","50 altın kare kazan",d.goldBoxes,50,"gold"],
    ["Bomba Ustası","Rakibin 25 bombana yakalansın",d.bombs,25,"bomb"],
    ["Yenilmez","Üst üste 10 maç kazan",d.bestRun,10,"♛"],
    ["Kusursuz","10 bölümden üçer yıldız al",d.stars.filter(n=>n===3).length,10,"★★★"],
    ["Büyük Hükümdar","100 bölümü tamamla",completed,100,"cup"]
  ];
}

const frames = ["Altın","Buz","Ametist","Zümrüt"];
const cup = '<img src="cup.webp" alt="">';
export function portrait(a,f) {
  return `<span class="portrait rim${f}"><img alt="" src="${rival(a*10).image}"></span>`;
}
function stats(d) {
  const rate = d.games ? "%"+Math.round(100*d.wins/d.games) : "—";
  const rows = [
    ["Maç",d.games],["Kazanma oranı",rate],["Galibiyet",d.wins],
    ["Beraberlik",d.draws],["Mağlubiyet",Math.max(0,d.games-d.wins-d.draws)],
    ["Kazanılan kare",d.boxes],["Altın kare",d.goldBoxes],
    ["Rakibe patlayan bomba",d.bombs],["Rakibin düştüğü tuzak",d.traps],
    ["Galibiyet serisi",d.run],["En uzun galibiyet serisi",d.bestRun],
    ["Tek turda en çok kare",d.bestTurn]
  ];
  return '<dl>'+rows.map(([label,n])=>`<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')+'</dl>'+
    (d.earlier?'<small>Altın kare, bomba, tuzak ve seri kayıtları profil güncellemesiyle başladı. Eski yıldızlar korunuyor.</small>':'');
}
function badges(list) {
  return list.map(([title,desc,n,max,art])=>{
    const symbol=art==="cup"?cup:["gold","bomb"].includes(art)?icon(art):art;
    return `<div class="badgeRow ${n>=max?'earnedBadge':''}">
      <span class="medallion">${symbol}</span>
      <div>${title}<small>${desc}</small><progress max="${max}" value="${Math.min(max,n)}"></progress></div>
      <b>${n>=max?'✓':n+'/'+max}</b></div>`;
  }).join('');
}
function trophies(d) {
  return '<div class="cabinet">'+realms.map(([name],i)=>{
    const won=d.stars[i*10+9]>0;
    return `<div class="${won?'wonCup':''}">${cup}${name}<small>${won?'Kazanıldı':(i+1)*10+'. bölümü kazan'}</small></div>`;
  }).join('')+'</div>';
}
export function setupProfile(d,persist,storage) {
  const card=document.querySelector('#career'),button=document.querySelector('#profile');
  const get=q=>card.querySelector(q);
  function refresh(){
    button.innerHTML=portrait(d.avatar,d.frame);
    button.setAttribute("aria-label",d.nickname+" · Oyuncu profili");
  }
  function show(tab=0){
    const list=achievements(d);
    const count=list.filter(([, ,n,max])=>n>=max).length;
    const cups=d.stars.filter((n,i)=>n && i%10===9).length;
    const tabs=["Kariyer","Rozetler "+count+"/7","Kupalar "+cups+"/10"];
    card.innerHTML=`<div class="profileHead">
      <button class="profileClose" aria-label="Kapat">×</button>
      <button class="profileEdit" aria-label="Profili düzenle">${portrait(d.avatar,d.frame)}<span><strong></strong><small>Profili düzenle ✎</small></span></button>
      <div class="levelTag">Bölüm ${unlocked(d)+1}　${icon('gold')} ${total(d)} / 300</div></div>
      <div class="careerTabs">${tabs.map((t,i)=>`<button aria-pressed="${i===tab}" data-tab="${i}">${t}</button>`).join('')}</div>
      <div class="profileBody">${tab===0?stats(d):tab===1?badges(list):trophies(d)}</div>`;
    get('strong').textContent=d.nickname;
    get('.profileClose').onclick=()=>card.close();
    get('.profileEdit').onclick=()=>edit(tab);
    card.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>show(+el.dataset.tab));
    if(!card.open)card.showModal();
    card.scrollTop=0;
  }
  function edit(tab){
    let avatar=d.avatar,frame=d.frame;
    card.innerHTML=`<form><h3>Profilini düzenle</h3>
      <label>Oyuncu adı<input id="nickname" maxlength="16" required autocomplete="off" spellcheck="false"></label>
      <fieldset><legend>Avatar</legend><div class="faces">${realms.map(([,name],i)=>`<button type="button" data-avatar="${i}" aria-label="${name}">${portrait(i,frame)}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Çerçeve</legend><div class="rims">${frames.concat(prizes.slice(0,collection(storage).count)).map((name,i)=>`<button type="button" data-frame="${i}">${portrait(avatar,i)}${name}</button>`).join('')}</div></fieldset>
      <button type="button" id="discard">Vazgeç</button><button class="green" type="submit">Kaydet</button></form>`;
    const input=get('input');
    input.value=d.nickname;
    function paint(){
      card.querySelectorAll('[data-avatar]').forEach(el=>{
        el.setAttribute('aria-pressed',+el.dataset.avatar===avatar);
        el.firstChild.className='portrait rim'+frame;
      });
      card.querySelectorAll('[data-frame]').forEach(el=>{
        el.setAttribute('aria-pressed',+el.dataset.frame===frame);
        el.querySelector('img').src=rival(avatar*10).image;
      });
    }
    card.querySelectorAll('[data-avatar]').forEach(el=>el.onclick=()=>{avatar=+el.dataset.avatar;paint()});
    card.querySelectorAll('[data-frame]').forEach(el=>el.onclick=()=>{frame=+el.dataset.frame;paint()});
    get('#discard').onclick=()=>show(tab);
    input.oninput=()=>input.setCustomValidity('');
    get('form').onsubmit=e=>{
      e.preventDefault();
      const nickname=input.value.trim();
      if(!nickname){input.setCustomValidity('Bir oyuncu adı gir.');input.reportValidity();return}
      Object.assign(d,{nickname,avatar,frame});
      persist();refresh();show(tab);
    };
    paint();card.scrollTop=0;
  }
  refresh();
  button.onclick=()=>show();
  return refresh;
}
