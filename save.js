import {missions,advance} from "./missions.js";
import {collection,guardDay,clockIssue} from "./rewards.js";
const key = "kk-arena-v2";
export function load(storage) {
  function read(k) {
    try {
      return JSON.parse(storage.getItem(k));
    } catch {
      return null;
    }
  }
  const old = read("kk-strategy-v1"),
    data = read(key) || {};
  const valid = (n) => (Number.isInteger(n) && n > 0 && n <= 3 ? n : 0);
  const stars = Array.from({ length: 100 }, (_, i) =>
    Math.max(valid(old?.[i]), valid(data.stars?.[i])),
  );
  const count = (k) =>
    Number.isSafeInteger(data[k]) && data[k] > 0 ? data[k] : 0;
  const gap=stars.indexOf(0);
  if(gap>=0)stars.fill(0,gap);
  const games=count("games"), wins=Math.min(games,count("wins"));
  const boxes=Math.min(count("boxes"),games*71);
  const bestRun=Math.min(wins,Math.max(count("bestRun"),count("run")));
  return {
    stars,
    missions: missions(data.missions),
    sound: data.sound !== false,
    music: data.music === true,
    haptic: data.haptic === true,
    taught: data.taught === true,
    nickname: typeof data.nickname === "string" ? data.nickname.trim().slice(0,16) || "Oyuncu" : "Oyuncu",
    avatar: count("avatar") < 10 ? count("avatar") : 0,
    frame: count("frame") < 4 + collection(storage).count ? count("frame") : 0,
    goldBoxes: Math.min(boxes,games*6,count("goldBoxes")),
    bombs: Math.min(games*4,count("bombs")),
    traps: Math.min(games*3,count("traps")),
    run: Math.min(bestRun,count("run")),
    bestRun,
    bestTurn: Math.min(71,count("bestTurn")),
    earlier: data.earlier === true || (data.bestTurn === undefined && (count("games")>0 || stars.some(Boolean))),
    games,wins,boxes,
    draws: Math.min(games-wins,count("draws")),
  };
}
export function unlocked(d) {
  const first = d.stars.indexOf(0);
  return first < 0 ? 99 : first;
}
export function total(d) {
  return d.stars.reduce((x, y) => x + y, 0);
}
export function save(d, storage) {
  try {
    storage.setItem(
      key,
      JSON.stringify({ ...d, total: total(d), open: unlocked(d) + 1 }),
    );
    return true;
  } catch {
    return false;
  }
}
export function grade(diff, count, n) {
  return diff <= 0
    ? 0
    : count * 100 >= 80 * n
      ? 3
      : count * 100 >= 65 * n
        ? 2
        : 1;
}
export function record(d, s) {
  const count = s.boxes.filter((b) => b.v === 1).length,
    diff = s.score[1] - s.score[2],
    stars = grade(diff, count, s.boxes.length);
  d.run = diff > 0 ? d.run + 1 : 0;
  d.bestRun = Math.max(d.bestRun, d.run);
  d.bestTurn = Math.max(d.bestTurn, s.bestTurn || 0);
  const goldBefore=d.goldBoxes, bombsBefore=d.bombs;
  for (const box of s.boxes) {
    if (box.v === 1 && box.gold) d.goldBoxes++;
    if (box.v !== 2) continue;
    if (box.revealed?.type === "bomb") d.bombs++;
    if (box.revealed?.type === "trap") d.traps++;
  }
  d.missions=advance(d.missions,[+(diff>0),d.goldBoxes-goldBefore,d.bombs-bombsBefore]);
  if(!clockIssue())guardDay(d.missions.day);
  d.games++;
  d.boxes += count;
  d.wins += +(diff > 0);
  d.draws += +(diff === 0);
  d.stars[s.level] = Math.max(stars, d.stars[s.level]);
  return stars;
}
