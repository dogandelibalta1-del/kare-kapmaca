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
  return {
    stars,
    sound: data.sound !== false,
    music: data.music === true,
    haptic: data.haptic === true,
    taught: data.taught === true,
    games: count("games"),
    wins: count("wins"),
    draws: count("draws"),
    boxes: count("boxes"),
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
  d.games++;
  d.boxes += count;
  d.wins += +(diff > 0);
  d.draws += +(diff === 0);
  d.stars[s.level] = Math.max(stars, d.stars[s.level]);
  return stars;
}
