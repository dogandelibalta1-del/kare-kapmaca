import { make, apply, start, auto, view } from "./engine.js";
import { choose } from "./ai.js";
import { strict as assert } from "node:assert";
import { writeFileSync } from "node:fs";
const rows = [
  "level,strategy,games,moves,delta,wins,draws,losses,bombs,traps,goldDelta,botMs,peakMs",
];
for (let l = 0; l < 100; l++) {
  for (const strategy of ["greedy", "safe", "search"]) {
    let games = strategy === "search" ? 20 : 40,
      wins = 0,
      draws = 0,
      delta = 0,
      moves = 0,
      bombs = 0,
      traps = 0,
      gold = 0,
      time = 0,
      peak = 0,
      calls = 0;
    for (let i = 0; i < games; i++) {
      const s = make(l);
      auto(s, 1);
      start(s);
      const v = view(s),
        mirror = {
          edges: s.edges,
          boxes: s.boxes.map((b) => ({
            a: b.a,
            gold: b.gold,
            mine: b.items[1],
          })),
        };
      while (!s.done) {
        let id;
        if (s.turn === 2) {
          let t = performance.now();
          id = choose(v);
          let ms = performance.now() - t;
          time += ms;
          calls++;
          peak = Math.max(peak, ms);
        } else if (strategy === "search") id = choose(mirror);
        else {
          let best = -Infinity;
          s.edges.forEach((e, j) => {
            if (e.v) return;
            let val = Math.random();
            for (const k of e.b) {
              const b = s.boxes[k],
                count = b.a.reduce((n, a) => n + !!s.edges[a].v, 0);
              if (count === 3) val += b.gold ? 12 : 4;
              if (count === 2 && strategy === "safe") val -= 2;
            }
            if (val > best) {
              best = val;
              id = j;
            }
          });
        }
        const result = apply(s, id, s.turn);
        assert(result);
        moves++;
        for (const k of result.captured)
          v.boxes[k].v = mirror.boxes[k].v = s.boxes[k].v;
        for (const e of result.events) {
          bombs += e.type === "bomb";
          traps += e.type === "trap";
          if (e.type === "gold") gold += e.who === 1 ? 1 : -1;
        }
      }
      assert(s.edges.every((e) => e.v));
      const d = s.score[1] - s.score[2];
      delta += d;
      wins += d > 0;
      draws += d === 0;
    }
    rows.push(
      [
        l + 1,
        strategy,
        games,
        moves / games,
        delta / games,
        wins,
        draws,
        games - wins - draws,
        bombs / games,
        traps / games,
        gold / games,
        time / calls,
        peak,
      ].join(","),
    );
  }
  writeFileSync("balance.csv", rows.join("\n"));
}
