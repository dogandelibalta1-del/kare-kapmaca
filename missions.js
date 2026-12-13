import {localDay,clockIssue} from "./rewards.js";
import {icon} from "./art.js";

const goals = [
  ["3 maç kazan",3,'<img src="cup.webp" alt="">'],
  ["5 altın kare kazan",5,icon("gold")],
  ["Rakibini 2 bombana yakala",2,icon("bomb")]
];
export function missions(raw, day=localDay()){
  if(clockIssue() && raw?.day)day=raw.day;
  const valid = Number.isInteger(raw?.day) && raw.day>=day && raw.day<=100000;
  const values=goals.map(([,limit],i)=>{
    const value=raw?.values?.[i];
    return valid && Number.isInteger(value) && value>=0 && value<=limit ? value : 0;
  });
  const medals=Number.isSafeInteger(raw?.medals)&&raw.medals>0?raw.medals:0;
  return {day:valid?raw.day:day,values,medals};
}
export function completed(state){
  return goals.filter(([,limit],i)=>state.values[i]===limit).length;
}
export function advance(raw, gains, day=localDay()){
  const state=missions(raw,day);
  if(clockIssue() || state.day!==day || completed(state)===goals.length)return state;
  state.values=goals.map(([,limit],i)=>Math.min(limit,state.values[i]+gains[i]));
  if(completed(state)===goals.length)state.medals++;
  return state;
}
const medal='<svg viewBox="0 0 80 90" aria-hidden="true"><path d="M8 3H29L53 40H30Z" fill="#ff4863" stroke="#ffb291" stroke-width="3"/><path d="M72 3H51L27 40H50Z" fill="#3a96ff" stroke="#7cffff" stroke-width="3"/><circle cx="40" cy="57" r="29" fill="#c56b14"/><circle cx="40" cy="53" r="28" fill="#ffbb19" stroke="#fff99b" stroke-width="4"/><circle cx="40" cy="53" r="21" fill="#ed8620"/><path d="m40 34 6 12 14 2-10 10 2 13-12-7-12 7 2-13-10-10 14-2Z" fill="#fff695" stroke="#ffca29" stroke-width="2"/></svg>';
export function setupMissions(d){
  const button=document.querySelector("#tasks"),panel=document.querySelector("#missions");
  function refresh(){
    const state=missions(d.missions),count=completed(state);
    button.querySelector('b').textContent=count===3?'✓':count+'/3';
    button.setAttribute('aria-label','Günlük görevler, tamamlanan '+count+'/3');
    if(!panel.open)return;
    panel.innerHTML=`<h3>Günlük görevler</h3>
      <div class="medalBox ${count===3?'won':''}">${medal}<div>${count===3?'Günün madalyasını kazandın!':'Üç görevi bitir, madalyayı kazan!'}<small>Toplam madalya · ${state.medals}</small></div></div>
      ${goals.map(([label,limit,image],i)=>{
        const n=state.values[i];
        return `<div class="missionRow ${n===limit?'done':''}">${image}<div>${label}<progress value="${n}" max="${limit}"></progress></div><b>${n===limit?'✓ ':''}${n}/${limit}</b></div>`;
      }).join('')}
      <small>${clockIssue()?'Tarihi kontrol edip oyunu yeniden aç. Görevler duraklatıldı.':'Yalnızca biten maçlar sayılır. Görevler gece yarısı yenilenir.'}</small>
      <button class="green">Haritaya dön</button>`;
    panel.querySelector('button').onclick=()=>panel.close();
  }
  button.onclick=()=>{panel.showModal();refresh();panel.scrollTop=0};
  refresh();
  return refresh;
}
