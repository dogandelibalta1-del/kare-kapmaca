import {clockIssue,guardDay,prizes,collection,available,claim} from './rewards.js';
import {portrait} from './profile.js';
import {sound} from './effects.js';

export function setupDaily(d,storage,persist,refresh,refreshMissions){
  const button=document.querySelector('#daily'), panel=document.querySelector('#calendar');
  const chest='<img src="chest.svg" alt="">';
  function update(){
    const state=collection(storage);
    button.classList.toggle("ready",available(state));
    button.setAttribute('aria-label',available(state)?'Günlük sandığın hazır':'Günlük ödüller');
    if(panel.open) show();
  }
  function show(won=false){
    const state=collection(storage), n=state.count, ready=available(state);
    const complete=n===prizes.length;
    const index=won||!ready?n-1:n;
    const paused=clockIssue()&&!complete;
    panel.innerHTML=`<button class="profileClose" aria-label="Kapat">×</button>
      <h3>${won?prizes[index]:complete?'Koleksiyon tamam!':'Günlük sandık'}</h3>
      <div class="treasure ${won?'reveal':''}">${chest}${won?chest:""}${won?portrait(d.avatar,index+4):''}</div>
      <div aria-live="polite">${won?'Yeni çerçeven açıldı!':paused?'Günlük ödüller duraklatıldı':ready?(n+1)+'. gün · '+prizes[n]:'7 çerçeveden '+n+' tanesi senin'}</div>
      <div class="week">${prizes.map((name,i)=>`<div class="${i<n?'owned':i===n&&ready?'today':''}"><b>${i+1}. gün</b>${portrait(d.avatar,i+4)}${name}</div>`).join('')}</div>
      <small>${paused?'Cihazın tarihini kontrol edip oyunu yeniden aç.':complete?'Çerçevelerini profilinden değiştirebilirsin.':ready?'Her gün bir sandık aç. Gün kaçırırsan ilerlemen korunur.':'Bugünkü sandığı açtın. Yarın tekrar gel!'}</small>
      <button class="green" id="collect">${won?'Çerçeveyi tak':ready?'Sandığı aç':'Haritaya dön'}</button>`;
    panel.querySelector('.profileClose').onclick=()=>panel.close();
    panel.querySelector('#collect').onclick=async e=>{
      e.currentTarget.disabled=true;
      if(won){
        d.frame=index+4;
        await persist();refresh();panel.close();
      }else if(ready){
        let result;
        try {
          result=claim(storage);
          if(result){
            try {await storage.flush()} catch(error){
              storage.setItem("kk-chests-v1",JSON.stringify(state));
              throw error;
            }
            guardDay(result.day);
          }
        } catch {
          panel.querySelector('small').textContent='Ödül kaydedilemedi. Cihaz depolamasını kontrol et.';
          return;
        }
        button.classList.remove("ready");
        if(panel.open)show(!!result);
        if(result) sound("unlock");
      }else panel.close();
    };
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
  }
  button.onclick=()=>show();
  update();
  window.addEventListener("storage",e=>{if(e.key==="kk-chests-v1")update()});
  let timer;
  function schedule(){
    clearTimeout(timer);
    if(document.hidden)return;
    const now=new Date();
    timer=setTimeout(()=>{refreshMissions();update();schedule()},new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now+100);
  }
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden) {
      refreshMissions();
      const ready=available(collection(storage));
      if(ready!==button.classList.contains('ready'))update();
    }
    schedule();
  });
  schedule();
}
