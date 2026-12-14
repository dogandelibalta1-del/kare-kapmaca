import { maps } from "./levels.js";
const histories = new WeakMap();
function emptyBoard(level) {
  const map = maps[level],
    edges = [],
    boxes = [],
    points = new Map(),
    ids = new Map();
  function edge(x, y, d) {
    const key = d + ":" + x + "," + y;
    if (!ids.has(key)) {
      ids.set(key, edges.length);
      edges.push({ x, y, d, v: 0, b: [] });
      for (const [a, b] of [
        [x, y],
        [x + (d ? 0 : 1), y + (d ? 1 : 0)],
      ])
        points.set(a + "," + b, { x: a, y: b });
    }
    return ids.get(key);
  }
  for (let y = 0; y < map.length; y++)
    for (let x = 0; x < map[y].length; x++)
      if (map[y][x] === "1") {
        const a = [
            edge(x, y, 0),
            edge(x, y + 1, 0),
            edge(x, y, 1),
            edge(x + 1, y, 1),
          ],
          k = boxes.length;
        boxes.push({
          x,
          y,
          a,
          v: 0,
          gold: false,
          items: [null, null, null],
          revealed: null,
        });
        a.forEach((i) => edges[i].b.push(k));
      }
  const s = {
    level,
    edges,
    boxes,
    dots: [...points.values()],
    w: Math.max(...map.map((a) => a.length)) + 1,
    h: map.length + 1,
    turn: 1,
    done: false,
    score: [0, 0, 0],
    phase: "setup",
    limits:
      level < 3
        ? { bomb: 1, trap: 1, gold: 1 }
        : level < 6
          ? { bomb: 2, trap: 1, gold: 2 }
          : level < 10
            ? { bomb: 2, trap: 2, gold: 3 }
            : level < 25
              ? { bomb: 3, trap: 2, gold: 4 }
              : level < 50
                ? { bomb: 3, trap: 3, gold: 5 }
                : { bomb: 4, trap: 3, gold: 6 },
  };
  return s;
}
function make(level) {
  const s=emptyBoard(level), {boxes}=s;
  {
    let pool = boxes.map((_, i) => i);
    for (let i = 0; i < s.limits.gold; i++) {
      let j = Math.floor(Math.random() * pool.length);
      boxes[pool.splice(j, 1)[0]].gold = true;
    }
  }
  auto(s, 2);
  return s;
}
function inventory(s, who) {
  return {
    bomb: s.limits.bomb - s.boxes.filter((b) => b.items[who] === "bomb").length,
    trap: s.limits.trap - s.boxes.filter((b) => b.items[who] === "trap").length,
  };
}
function place(s, k, who, type) {
  if (
    s.phase !== "setup" ||
    !s.boxes[k] ||
    ![null, "bomb", "trap"].includes(type)
  )
    return false;
  let b = s.boxes[k];
  if (b.items[who] === type) {
    b.items[who] = null;
    return true;
  }
  if (type && inventory(s, who)[type] <= 0) return false;
  b.items[who] = type;
  return true;
}
function auto(s, who) {
  for (const type of ["bomb", "trap"]) {
    while (inventory(s, who)[type] > 0) {
      const pool = s.boxes
        .map((b, i) => ({ b, i }))
        .filter((o) => !o.b.items[who]);
      if (!pool.length) break;
      let max = Math.max(
        ...pool.map(
          (o) =>
            o.b.a.reduce((n, j) => n + (s.edges[j].b.length === 2 ? 1 : 0), 0) +
            (type === "trap" && o.b.gold ? 1 : 0),
        ),
      );
      let options = pool.filter(
        (o) =>
          o.b.a.reduce((n, j) => n + (s.edges[j].b.length === 2 ? 1 : 0), 0) +
            (type === "trap" && o.b.gold ? 1 : 0) >=
          max - 1,
      );
      place(
        s,
        options[Math.floor(Math.random() * options.length)].i,
        who,
        type,
      );
    }
  }
}
function apply(s, i, who) {
  if (
    !Number.isInteger(i) ||
    s.phase !== "play" ||
    s.done ||
    s.turn !== who ||
    !s.edges[i] ||
    s.edges[i].v
  )
    return null;
  histories.get(s)?.moves.push([i,who]);
  s.edges[i].v = who;
  let captured = [],
    events = [],
    stop = false;
  const opponent = 3 - who;
  for (const k of s.edges[i].b) {
    const b = s.boxes[k];
    if (b.v || !b.a.every((j) => s.edges[j].v)) continue;
    b.v = who;
    captured.push(k);
    const gain = b.gold ? 3 : 1;
    s.score[who] += gain;
    if (b.gold) events.push({ type: "gold", who, k });
    const item = b.items[opponent];
    if (item) {
      b.revealed = { type: item };
      if (item === "bomb") {
        s.score[who] -= 3;
        stop = true;
        events.push({ type: "bomb", who, k });
      } else {
        stop = true;
        events.push({ type: "trap", who, k });
      }
    }
  }
  if (!captured.length || stop) s.turn = opponent;
  s.done = s.boxes.every((b) => b.v);
  return { captured, events, stop };
}

function start(s, audit=false) {
  if (s.phase !== "setup") return false;
  auto(s, 2);
  for (const b of s.boxes) Object.freeze(b.items);
  if(audit)histories.set(s,{
    level:s.level, moves:[],
    setup:s.boxes.map(b=>({gold:b.gold,items:[...b.items]}))
  });
  s.phase = "play";
  return true;
}
function view(s) {
  return {
    level: s.level,
    edges: s.edges,
    boxes: s.boxes.map(({ a, v, gold, items }) => ({
      a,
      v,
      gold,
      mine: items[2],
    })),
  };
}
export { make, inventory, place, auto, apply, start, view };

// Only human-facing matches are logged. The worker never sees this history.
// Consume a completed history once, without rerolling items or running the AI.
export function verifiedResult(s, level) {
  const history=histories.get(s);
  if(!history || !s.done)return null;
  histories.delete(s);
  if(level!==history.level || s.level!==level)return null;
  const check=emptyBoard(level);
  if(history.moves.length!==check.edges.length || s.edges.length!==check.edges.length ||
     history.setup.length!==check.boxes.length || s.boxes.length!==check.boxes.length)return null;
  const {setup}=history;
  if(setup.filter(b=>b.gold).length!==check.limits.gold)return null;
  for(const [k,b] of setup.entries()){
    if(typeof b.gold!=="boolean" || ![1,2].every(p=>[null,"bomb","trap"].includes(b.items[p])))return null;
    Object.assign(check.boxes[k],b);
  }
  const player=inventory(check,1),bot=inventory(check,2);
  if(player.bomb<0 || player.trap<0 || bot.bomb!==0 || bot.trap!==0)return null;
  check.phase="play";
  let run=0;
  check.bestTurn=0;
  for(const [edge,who] of history.moves){
    const result=apply(check,edge,who);
    if(!result || s.edges[edge].v!==who)return null;
    if(who===1){
      run+=result.captured.length;
      check.bestTurn=Math.max(run,check.bestTurn);
      if(check.turn!==1)run=0;
    }
  }
  if(!check.done || check.turn!==s.turn || check.score[1]!==s.score[1] || check.score[2]!==s.score[2])return null;
  for(const [k,b] of check.boxes.entries()){
    const live=s.boxes[k];
    if(b.v!==live.v || b.gold!==live.gold || b.revealed?.type!==live.revealed?.type ||
       b.items[1]!==live.items[1] || b.items[2]!==live.items[2])return null;
  }
  return check;
}
