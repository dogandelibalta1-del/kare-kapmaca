import {suggest} from './coach.js';
import {make,auto,start,view,apply} from './engine.js';
import {choose} from './ai.js';
import assert from 'node:assert/strict';
const N=+process.argv[2]||100;
let seed;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function play(level,careful,old,i){
  seed=20261214+level*100000+i;
  const s=make(level);
  auto(s,1); start(s);
  while(!s.done){
    let id;
    if(s.turn===2){
      const publicBoard=view(s);
      if(old)delete publicBoard.level;
      id=choose(publicBoard);
    }else if(!old && level<5){id=suggest(s).id;}else{
      let best=-Infinity;
      s.edges.forEach((e,j)=>{
        if(e.v)return;
        let rating=Math.random();
        for(const k of e.b){
          const box=s.boxes[k],count=box.a.filter(a=>s.edges[a].v).length;
          if(count===3)rating+=box.gold?12:4;
          if(count===2&&careful)rating-=2;
        }
        if(rating>best){best=rating;id=j}
      });
    }
    assert(apply(s,id,s.turn));
  }
  return +(s.score[1]>s.score[2]);
}
for(let level=0;level<6;level++){
 let row=[];
 for(const careful of [false,true])for(const old of [true,false]){
  let wins=0;
  for(let i=0;i<N;i++)wins+=play(level,careful,old,i);
  row.push(wins);
 }
 console.log(level+1,N,...row)
}
