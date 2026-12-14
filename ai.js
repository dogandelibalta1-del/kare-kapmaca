export function choose(s) {
  const { edges, boxes } = s,
    free = edges.map((e, i) => (e.v ? -1 : i)).filter((i) => i >= 0),
    c = boxes.map((b) => b.a.filter((i) => edges[i].v).length),
    weight = (k) => (boxes[k].gold ? 3 : 1),
    rand = (a) => a[Math.floor(Math.random() * a.length)];
  if (!free.length) return -1;

  const beginner = Number.isInteger(s.level) && s.level >= 0 && s.level < 5;
  // Evaluate score difference from the bot's perspective. Known hazards only.
  if (free.length <= (beginner ? 4 : 12)) {
    const masks = boxes.map(() => 0);
    free.forEach((id, i) => {
      for (const k of edges[id].b) masks[k] |= 1 << i;
    });
    const size = 1 << free.length,
      memo = new Int16Array(size * 2).fill(-999);
    function value(left, i, bot) {
      const bit = 1 << i;
      let gain = 0,
        again = false,
        stop = false;
      for (const k of edges[free[i]].b)
        if ((masks[k] & left) === bit) {
          again = true;
          gain += weight(k);
          if (!bot && boxes[k].mine) {
            stop = true;
            if (boxes[k].mine === "bomb") gain -= 3;
          }
        }
      return (
        (bot ? gain : -gain) + solve(left ^ bit, again && !stop ? bot : !bot)
      );
    }
    function solve(left, bot) {
      if (!left) return 0;
      const key = left + (bot ? size : 0);
      if (memo[key] !== -999) return memo[key];
      let best = bot ? -999 : 999;
      for (let bits = left; bits; bits &= bits - 1) {
        const v = value(left, 31 - Math.clz32(bits & -bits), bot);
        best = bot ? Math.max(best, v) : Math.min(best, v);
      }
      return (memo[key] = best);
    }
    const scores = free.map((_, i) => value(size - 1, i, true)),
      best = Math.max(...scores);
    return rand(free.filter((_, i) => scores[i] === best));
  }
  const cap = free.filter((i) => edges[i].b.some((k) => c[k] === 3));
  if (cap.length) {
    const n = (i) =>
        edges[i].b
          .filter((k) => c[k] === 3)
          .reduce((a, k) => a + weight(k) - (boxes[k].mine ? 0.15 : 0), 0),
      max = Math.max(...cap.map(n));
    return rand(cap.filter((i) => n(i) === max));
  }
  if (beginner) {
    // Look at one nearby box at a time. Early opponents tend to extend
    // outlines, without checking both neighbours for long chains.
    const local = free.filter(i => edges[i].b.some(k => c[k] < 2));
    if (local.length) return rand(local);
    const cost = i => edges[i].b.reduce((sum,k) => sum + weight(k),0);
    const least = Math.min(...free.map(cost));
    return rand(free.filter(i => cost(i) === least));
  }
  const safe = free.filter((i) => edges[i].b.every((k) => c[k] < 2));
  if (safe.length) {
    const n = (i) =>
        edges[i].b.filter((k) => c[k] === 1).reduce((a, k) => a + weight(k), 0),
      min = Math.min(...safe.map(n));
    return rand(safe.filter((i) => n(i) === min));
  }
  function loss(i) {
    const used = edges.map((e) => !!e.v),
      n = c.slice(),
      q = [];
    let total = 0,
      stopped = false;
    function put(j, first) {
      if (used[j] || stopped) return;
      used[j] = true;
      for (const k of edges[j].b) {
        n[k]++;
        if (n[k] === 4 && !first) {
          total += weight(k);
          if (boxes[k].mine === "bomb") {
            total -= 3;
            stopped = true;
          }
          if (boxes[k].mine === "trap") stopped = true;
        }
        if (n[k] === 3) {
          const a = boxes[k].a.find((t) => !used[t]);
          if (a !== undefined) q.push(a);
        }
      }
    }
    put(i, true);
    for (let j = 0; j < q.length && !stopped; j++) put(q[j], false);
    return total;
  }
  const ranked = free.map((i) => [i, loss(i)]),
    min = Math.min(...ranked.map((a) => a[1]));
  return rand(ranked.filter((a) => a[1] === min))[0];
}
