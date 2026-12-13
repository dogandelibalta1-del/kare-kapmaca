export const prizes = ["Yakut","Okyanus","Orman","Günbatımı","Kutup","Galaksi","Kraliyet"];
const key="kk-chests-v1";
export function localDay(now=new Date()){
  return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
}
export function collection(storage){
  try {
    const value=JSON.parse(storage.getItem(key));
    if(Number.isInteger(value?.count)&&value.count>0&&value.count<=prizes.length&&
       Number.isInteger(value.day)&&value.day>0&&value.day<=100000) return value;
  } catch {}
  return {day:0,count:0};
}
export function available(state,day=localDay()){
  return state.count<prizes.length && day>state.day;
}
export function claim(storage,day=localDay()){
  const current=collection(storage);
  if(!available(current,day)) return null;
  const next={count:current.count+1,day};
  storage.setItem(key,JSON.stringify(next));
  return next;
}
