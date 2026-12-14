import {suggest} from './coach.js';
import {make,auto,start,view,apply} from './engine.js';
import {choose} from './ai.js';
import assert from 'node:assert/strict';
const N=+process.argv[2]||100;
let seed;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function play(level,strategy,old,i){
  seed=20261214+level*100000+i;
  const s=make(level);
  auto(s,1); start(s);
  while(!s.done){
    let id;
    if(s.turn===2){
      const publicBoard=view(s);
      if(old)delete publicBoard.level;
      id=choose(publicBoard);
    }else if(strategy==="guided" && level<5){id=suggest(s).id;}else{
      let best=-Infinity;
      s.edges.forEach((e,j)=>{
        if(e.v)return;
        let rating=Math.random();
        for(const k of e.b){
          const box=s.boxes[k],count=box.a.filter(a=>s.edges[a].v).length;
          if(count===3)rating+=box.gold?12:4;
          if(count===2&&strategy==="safe")rating-=2;
        }
        if(rating>best){best=rating;id=j}
      });
    }
    assert(apply(s,id,s.turn));
  }
  return +(s.score[1]>s.score[2]);
}
console.log("Level N greedy(old/new) safe(old/new) guided(old/new)");
for(let level=0;level<6;level++){
 let row=[];
 for(const strategy of ["greedy","safe","guided"])for(const old of [true,false]){
  let wins=0;
  for(let i=0;i<N;i++)wins+=play(level,strategy,old,i);
  row.push(wins);
 }
 if(level===5)for(let j=0;j<6;j+=2)assert.equal(row[j],row[j+1]);
 console.log(level+1,N,...row)
}
