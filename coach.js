import {choose} from "./ai.js";

export function guided(s) {
  return s.level>=0 && s.level<5 && s.phase==="play" && !s.done;
}

export function suggest(s) {
  if(!guided(s) || s.turn!==1)return null;
  const edges=s.edges;
  const boxes=s.boxes.map(({a,v,gold,items})=>({a,v,gold,mine:items[1]}));
  const id=choose({edges,boxes});
  if(id<0)return null;
  const adjacent=edges[id].b.map(k=>boxes[k]);
  const count=b=>b.a.filter(i=>edges[i].v).length;
  const take=adjacent.filter(b=>count(b)===3);
  const text=take.length===2?"Tek çizgiyle iki kareyi kapat":
    take.length?take[0].gold?"Altın kareyi kapat · +3":"Son kenarı çiz, kareyi kapat":
    adjacent.some(b=>count(b)===2)?"Öneri · Zincir riskini hesapla":"Öneri · Üçüncü kenarı bırakma";
  return {id,text};
}
