// The database is scoped to this game. Never ship a shared secret in the client.
import {load,save} from "./save.js";
import {collection,guardDay} from "./rewards.js";
const game="kk-arena-v2", chest="kk-chests-v1";
const encoder=new TextEncoder();
function connect(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("kare-kapmaca-local",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("records");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=request.onblocked=()=>reject(new Error("Kayıt alanı açılamadı."));
  });
}
function read(db){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("records"), store=tx.objectStore("records");
    const reads=["key","version","main","copy","previous"].map(k=>store.get(k));
    tx.oncomplete=()=>resolve(reads.map(r=>r.result));
    tx.onabort=()=>reject(tx.error);
  });
}
// Compare and write within a single transaction, including the recovery copies.
function commit(db,key,expected,packet,prior){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("records","readwrite"), store=tx.objectStore("records");
    const current=store.get("version");
    tx.onabort=()=>reject(new Error("Kayıt güncellenemedi. Diğer sekmeleri kapatıp yeniden aç."));
    tx.oncomplete=resolve;
    current.onsuccess=()=>{
      if(current.result!==expected){tx.abort();return}
      if(expected===undefined)store.put(key,"key");
      if(prior)store.put(prior,"previous");
      store.put(packet,"main");
      store.put(packet,"copy");
      store.put(packet.version,"version");
    };
  });
}
const params=(iv,v)=>({name:"AES-GCM",iv,additionalData:encoder.encode("kk-v1/"+v)});
async function decode(key,p,version){
  if(!p||p.version!==version)throw Error();
  const plain=await crypto.subtle.decrypt(params(p.iv,version),key,p.body);
  const data=JSON.parse(new TextDecoder().decode(plain));
  if(typeof data[game]!=="string"||typeof data[chest]!=="string")throw Error();
  return data;
}
export async function openVault(legacy,notice){
  const db=await connect();
  db.onversionchange=()=>db.close();
  let [key,version,main,copy,previous]=await read(db);
  let values,prior;
  if(!key && version===undefined && !main && !copy && !previous){
    if(!legacy)throw Error("Eski kayıt alanına erişilemedi.");
    key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    // Legacy records are read once. Keep the originals untouched for recovery.
    for(const k of [game,chest,"kk-strategy-v1"])legacy.getItem(k);
    const old=load(legacy), rewards=collection(legacy);
    values={[chest]:JSON.stringify(rewards)};
    save(old,{setItem:(k,v)=>values[k]=v});
  }else{
    for(const [p,v] of [[main,version],[copy,version],[previous,version-1]]){
      try {values=await decode(key,p,v);prior=p;break} catch {}
    }
    if(!values)throw Error("Kayıt doğrulanamadı. Verilerin korunuyor. Bu oturum kaydedilmeyecek.");
  }
  let queue=Promise.resolve();
  function flush(){
    const input=encoder.encode(JSON.stringify(values));
    queue=queue.then(async()=>{
      const v=(version??0)+1,iv=crypto.getRandomValues(new Uint8Array(12));
      const body=await crypto.subtle.encrypt(params(iv,v),key,input);
      const packet={version:v,iv,body};
      await commit(db,key,version,packet,prior);
      prior=packet;version=v;
    });
    return queue;
  }
  if(!prior||prior!==main){
    const recovered=!!prior;
    await flush();
    if(recovered)notice("Kayıt yedekten kurtarıldı.",true);
  }
  const storage={
    getItem:k=>values[k]??null,
    setItem(k,v){values[k]=v},
    flush
  };
  guardDay(Math.max(JSON.parse(values[game]).missions.day,collection(storage).day));
  return storage;
}
