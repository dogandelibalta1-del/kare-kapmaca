import assert from "node:assert/strict";
import { verifiedResult, make, apply, start, view, place, auto, inventory } from "./engine.js";
import { maps, names } from "./levels.js";
import { choose } from "./ai.js";
import { load, save, unlocked, record, grade, total } from "./save.js";
assert.equal(maps.length, 100);
assert.equal(names.length, 100);
const seen = new Set();
for (let i = 0; i < 100; i++) {
  const s = make(i),
    m = maps[i];
  const band = [3, 6, 10, 25, 50, 100].findIndex((n) => i < n);
  const [bomb, trap, gold] = [
    [1, 1, 1],
    [2, 1, 2],
    [2, 2, 3],
    [3, 2, 4],
    [3, 3, 5],
    [4, 3, 6],
  ][band];
  assert.deepEqual(s.limits, { bomb, trap, gold });
  assert.equal(s.boxes.filter((b) => b.gold).length, gold);
  const cells = new Set([0]);
  for (const k of cells)
    for (const id of s.boxes[k].a) for (const n of s.edges[id].b) cells.add(n);
  assert.equal(cells.size, s.boxes.length);
  assert.equal(cells.size, m.join("").replaceAll("0", "").length);
  const keys = new Set();
  for (const { x, y, a } of s.boxes) {
    assert.equal(m[y][x], "1");
    const target = [
      x + "," + y + ",0",
      x + "," + (y + 1) + ",0",
      x + "," + y + ",1",
      x + 1 + "," + y + ",1",
    ];
    assert.deepEqual(
      a.map((j) => {
        const e = s.edges[j];
        return [e.x, e.y, e.d].join(",");
      }),
      target,
    );
    target.forEach((t) => keys.add(t));
  }
  assert.equal(keys.size, s.edges.length);
  let rot = m;
  for (let r = 0; r < 4; r++) {
    for (const shape of [rot, [...rot].reverse()])
      assert(!seen.has(shape.join("/")), "duplicate " + (i + 1));
    rot = Array.from(rot[0], (_, j) =>
      rot
        .map((row) => row[j])
        .reverse()
        .join(""),
    );
  }
  seen.add(m.join("/"));
  for (let n = 0; n < 100; n++) {
    const game = make(i);
    assert.deepEqual(inventory(game, 2), { bomb: 0, trap: 0 });
    assert.equal(game.boxes.filter((b) => b.items[2] === "trap").length, trap);
    assert.equal(game.boxes.filter((b) => b.items[2] === "bomb").length, bomb);
    assert.equal(game.boxes.filter((b) => b.gold).length, gold);
  }
  const data = view(s);
  assert(place(s, 0, 1, "bomb"));
  assert(place(s, 0, 1, "trap"));
  assert.equal(inventory(s, 1).bomb, bomb);
  auto(s, 1);
  assert.equal(s.boxes[0].items[1], "trap");
  assert.deepEqual(view(s), data);
  assert(!JSON.stringify(data).includes("items"));
  assert.equal(apply(s, 0, 1), null);
  start(s,true);
  assert(!place(s, 0, 1, "trap"));
  assert.equal(s.turn, 1);
  for (const j of [-1, 0.1, "0", s.edges.length])
    assert.equal(apply(s, j, 1), null);
  assert.equal(apply(s, 0, 2), null);
  assert(apply(s, 0, 1));
  assert.equal(apply(s, 0, 2), null);
  while (!s.done) {
    const p = s.turn;
    const id = p === 2 ? choose(view(s)) : s.edges.findIndex((e) => !e.v);
    assert(apply(s, id, p));
  }
  assert(s.edges.every((e) => e.v));
  const checked=verifiedResult(s,i);
  assert.deepEqual(checked.score,s.score);
  assert.deepEqual(checked.boxes,s.boxes);
  assert.equal(verifiedResult(s,i),null);
  for (const p of [1, 2])
    assert.equal(
      s.score[p],
      s.boxes
        .filter((b) => b.v === p)
        .reduce(
          (n, b) => n + (b.gold ? 3 : 1) - (b.items[3 - p] === "bomb" ? 3 : 0),
          0,
        ),
    );
}
assert.deepEqual([make(99).dots.length, make(99).boxes.length], [100, 71]);
for (const p of [1, 2])
  for (const own of [null, "bomb", "trap"])
    for (const enemy of [null, "bomb", "trap"])
      for (const gold of [true, false]) {
        const s = make(0),
          b = s.boxes[0];
        b.items[p] = own;
        b.items[3 - p] = enemy;
        b.gold = gold;
        s.phase = "play";
        s.turn = p;
        b.a.slice(1).forEach((j) => (s.edges[j].v = 3 - p));
        const r = apply(s, b.a[0], p);
        assert.deepEqual(r.captured, [0]);
        assert.equal(b.v, p);
        assert.equal(s.score[p], (gold ? 3 : 1) - (enemy === "bomb" ? 3 : 0));
        assert.equal(s.turn, enemy ? 3 - p : p);
        assert.equal(r.stop, !!enemy);
      }
for (const a of ["bomb", "trap", null])
  for (const b of ["bomb", "trap", null]) {
    const s = make(4),
      j = s.edges.findIndex((e) => e.b.length === 2);
    s.phase = "play";
    s.edges[j].b.forEach((k, n) => {
      const box = s.boxes[k];
      box.gold = !!n;
      box.items[2] = [a, b][n];
      box.a.forEach((i) => {
        if (i !== j) s.edges[i].v = 2;
      });
    });
    assert.equal(apply(s, j, 1).captured.length, 2);
    assert.equal(s.score[1], 4 - 3 * [a, b].filter((t) => t === "bomb").length);
    assert.equal(s.turn, a || b ? 2 : 1);
  }
for (const [n, g] of [
  [64, 1],
  [65, 2],
  [79, 2],
  [80, 3],
])
  assert.equal(grade(1, n, 100), g);
assert.equal(grade(0, 100, 100), 0);
assert.equal(grade(-1, 100, 100), 0);
const store = {
  getItem(k) {
    return this[k];
  },
  setItem(k, v) {
    this[k] = v;
  },
};
store["kk-arena-v2"] = "{";
assert.equal(unlocked(load(store)), 0);
store["kk-strategy-v1"] = "[3,2,1]";
const d = load(store);
assert.equal(unlocked(d), 3);
assert.equal(total(d), 6);
const match = make(3);
for (const score of [
  [0, 1, 1],
  [0, -1, 2],
  [0, 1, 0],
]) {
  match.score = score;
  record(d, match);
  assert.equal(unlocked(d), score[1] > score[2] ? 4 : 3);
}
record(d, { ...match, level: 0 });
assert.equal(d.stars[0], 3);
d.music = true;
assert(save(d, store));
assert.deepEqual(load(store), d);
console.log(
  "PASS: geometry, 100 games, 10000 deployments, scoring, visibility, progression and migration",
);

import { chain } from "./effects.js";
assert.equal(chain(0,2,false).title,"Harika!");
assert.equal(chain(2,2,false).next,4);
assert.equal(chain(4,1,false).title,"Efsane!");
assert.equal(chain(5,2,false).title,"Karelerin Kralı!");
assert.equal(chain(4,0,false).next,0);
assert.equal(chain(4,2,true).next,0);
console.log("PASS: streak milestones, double capture, turnover and hazard reset");

import { achievements } from "./profile.js";
const legacy = load({"getItem":k=>k==="kk-strategy-v1"?"[3]":null});
assert.equal(legacy.earlier,true);
assert.equal(achievements(legacy)[0][2],1);
assert.equal(legacy.games,0);
const career = load(null);
const round = {score:[0,1,-3],bestTurn:6,boxes:[
 ...Array.from({length:12},(_,i)=>({v:1,gold:i<6})),
 {v:2,revealed:{type:"bomb"}},{v:2,revealed:{type:"trap"}},
 {v:1,revealed:{type:"bomb"}}
]};
for(let level=0;level<100;level++) record(career,{...round,level});
assert.equal(career.bombs,100);
assert.equal(career.traps,100);
assert.equal(career.goldBoxes,600);
assert.equal(career.bestTurn,6);
assert.equal(career.run,100);
assert(achievements(career).every(([, ,n,max])=>n>=max));
record(career,{...round,level:0,score:[0,4,4]});
assert.equal(career.run,0);
assert.equal(career.bestRun,100);
assert.equal(career.stars[0],3);
assert(save(career,store));
assert.deepEqual(load(store),career);
console.log("PASS career migration, streaks, hazards, medals and persistence")

import {mood, expression} from "./mascot.js";
const mine = {revealed:{type:"bomb"}}, snare = {revealed:{type:"trap"}};
assert.equal(mood(2,[]),"");
for (const [boxes,bot,player] of [
  [[{}],"cheer","worry"],[[{gold:true}],"gold","sad"],
  [[snare,{gold:true}],"dizzy","cheer"],[[snare,mine],"shock","cheer"],
  [[mine,{gold:true}],"shock","cheer"]
]) {
  assert.equal(mood(2,boxes),bot);
  assert.equal(mood(1,boxes),player);
}
for(let n=0;n<100;n++) for(const kind of ["cheer","gold","sad","shock","worry","dizzy"])
  assert.doesNotMatch(expression(n,kind),/undefined|NaN/);
console.log("PASS mascot moods, mixed captures, 100 arenas");

import {claim,collection,localDay,available} from "./rewards.js";
const rewards=new Map(), vault={getItem:k=>rewards.get(k),setItem:(k,v)=>rewards.set(k,v)};
const day=localDay(new Date(2026,11,31,23,59));
assert.equal(day+1,localDay(new Date(2027,0,1)));
rewards.set("kk-chests-v1","bad");
assert.equal(collection(vault).count,0);
assert.equal(load(vault).frame,0);
for(let i=0;i<7;i++){
  const date=day+i*2;
  assert.equal(claim(vault,date).count,i+1);
  assert.equal(claim(vault,date),null);
  assert.equal(claim(vault,date-1),null);
  save({...career,frame:i+4},vault);
  assert.equal(load(vault).frame,i+4);
}
assert.equal(available(collection(vault),day+30),false);
assert.equal(claim(vault,day+30),null);
assert.throws(()=>claim({getItem:()=>null,setItem:()=>{throw Error("quota")}}));
console.log("PASS daily rewards, skipped days, clock rollback, completion and frame persistence");

import {missions,advance,completed} from "./missions.js";
const questData=load(null);
const questRound={level:0,score:[0,3,3],boxes:[
  {v:1,gold:true,revealed:{type:"bomb"}},{v:2,gold:true,revealed:{type:"trap"}},
  {v:2,revealed:{type:"bomb"}},{v:2,revealed:{type:"bomb"}}]};
record(questData,questRound);
assert.deepEqual(questData.missions.values,[0,1,2]);
record(questData,{...questRound,score:[0,0,1]});
assert.deepEqual(questData.missions.values,[0,2,2]);
for(let i=0;i<5;i++)record(questData,{...questRound,score:[0,4,1]});
assert.equal(questData.missions.medals,1);
assert.equal(completed(questData.missions),3);
save(questData,store);
assert.deepEqual(load(store).missions,questData.missions);
const tomorrow=questData.missions.day+1;
assert.deepEqual(missions(questData.missions,tomorrow),{day:tomorrow,values:[0,0,0],medals:1});
assert.equal(advance(questData.missions,[3,5,2],tomorrow).medals,2);
assert.deepEqual(missions({day:tomorrow,values:[-3,null,"2"]},tomorrow).values,[0,0,0]);
console.log("PASS daily missions, attribution, caps, persistence, midnight reset and medals");

import {clockIssue} from "./rewards.js";
assert(clockIssue(Date.now()+86400000));
assert(clockIssue(Date.now()-86400000));
const invalid=load({getItem:k=>k==="kk-arena-v2"?JSON.stringify({
 stars:[3,0,3],games:2,wins:8,draws:7,bombs:50,traps:20,goldBoxes:50,boxes:200,bestTurn:80,run:20,frame:10
}):null});
assert.deepEqual(invalid.stars.slice(0,3),[3,0,0]);
assert.deepEqual([invalid.wins,invalid.draws,invalid.boxes,invalid.goldBoxes,invalid.bombs,invalid.traps,invalid.bestTurn,invalid.run,invalid.frame],[2,0,142,12,8,6,71,2,0]);
console.log("PASS clock jumps, invalid stats, locked frames and progression gaps");

for(const change of [
  s=>s.score[1]++, s=>s.boxes[0].v=3-s.boxes[0].v, s=>s.edges[2].v=0,
  s=>s.boxes[0].gold=!s.boxes[0].gold, s=>s.level++, s=>s.turn=3-s.turn,
  s=>s.boxes[0].revealed={type:"invalid"}
]){
  const s=make(0);
  start(s,true);
  assert.equal(verifiedResult(s,0),null);
  for(let i=0;i<s.edges.length;i++)apply(s,i,s.turn);
  change(s);
  assert.equal(verifiedResult(s,0),null);
}
const incomplete=make(3);
start(incomplete,true);
incomplete.done=true;
assert.equal(verifiedResult(incomplete,3),null);
console.log("PASS 100 verified replays, mismatched results, incomplete and duplicate submission");

import {suggest,guided} from "./coach.js";
for(let level=0;level<100;level++){
  const state=make(level);
  assert.equal(suggest(state),null);
  start(state);
  assert.equal(guided(state),level<5);
  if(level>=5){assert.equal(suggest(state),null);continue}
  const hidden=state.boxes.map(b=>({...b,items:new Proxy(b.items,{
    get(arr,id){assert.notEqual(id,"2");return arr[id]}
  })}));
  const tip=suggest({...state,boxes:hidden});
  assert(!state.edges[tip.id].v);
  apply(state,tip.id,1);
  assert.equal(suggest(state),null);
  state.done=true;
  assert.equal(guided(state),false);
}
console.log("PASS hints limited to levels 1–5 and player view");

const originalRandom=Math.random;
try {
  for(let level=0;level<100;level++){
    const s=make(level);
    start(s);
    const data=view(s);
    assert.equal(data.level,level);
    assert.deepEqual(inventory(s,2),{bomb:0,trap:0});
    assert(!data.boxes.some(b=>"items" in b));
    const standard={edges:data.edges,boxes:data.boxes};
    for(const roll of [0,0.3,0.8]){
      Math.random=()=>roll;
      if(level>=5)assert.equal(choose(data),choose(standard));
      else assert(!s.edges[choose(data)].v);
    }
    Math.random=originalRandom;
  }
  // A shared edge is locally safe for one square, risky for the other.
  const example=make(0);
  start(example);
  apply(example,0,1);
  apply(example,1,2);
  const position=view(example);
  Math.random=()=>0;
  const simple=choose(position);
  assert(example.edges[simple].b.includes(0));
  assert(!example.edges[choose({...position,level:5})].b.includes(0));
} finally {Math.random=originalRandom}
console.log("PASS early strategy, full bot inventory and standard strategy boundary");
