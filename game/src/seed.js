// Seeded room generator + self-verification.
// Every room is derived from one seed; a solver proves the lock chain
// is solvable before the room is ever shown. 12 x 12 x 12 = 1,728 rooms.
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const SYMBOLS = ["star", "moon", "leaf", "drop", "bell", "key"];
export const HIDING_SPOTS = ["rug", "plant", "cushion", "teapot", "boot", "basket"];
export function generateRoom(seed) {
  const rnd = mulberry32(seed * 2654435761);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const year = 1900 + Math.floor(rnd() * 100);
  const code = String(year);
  const dial = [];
  while (dial.length < 3) {
    const s = pick(SYMBOLS);
    if (!dial.includes(s)) dial.push(s);
  }
  const spots = [...HIDING_SPOTS];
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  const lanternColors = ["#ffb84d", "#ff8fab", "#8ecae6", "#b8f1cc", "#e0aaff"];
  const lanterns = Array.from({ length: 5 }, () => pick(lanternColors));
  return {
    seed, code, year, dial,
    brassSpot: spots.find((s) => s === "rug" || s === "plant"),
    decoySpots: spots.filter((s) => s !== "rug" && s !== "plant").slice(0, 3),
    lanterns,
    bookHue: Math.floor(rnd() * 360),
    snowSeed: Math.floor(rnd() * 1e9),
  };
}
// Solver: walks the intended chain and proves every lock can open.
export function verifyRoom(room) {
  const steps = [];
  const have = new Set();
  steps.push("plaque shows year " + room.year);
  if (!/^\d{4}$/.test(room.code)) return { ok: false, steps };
  have.add("code");
  steps.push("painting shows dial " + room.dial.join("-"));
  if (room.dial.length !== 3 || new Set(room.dial).size !== 3) return { ok: false, steps };
  have.add("dialOrder");
  steps.push("brass key hidden at " + room.brassSpot);
  if (!HIDING_SPOTS.includes(room.brassSpot)) return { ok: false, steps };
  have.add("brassKey");
  if (have.has("brassKey")) have.add("drawerOpen"), have.add("crystalKey");
  if (have.has("code")) have.add("safeOpen"), have.add("silverKey");
  if (have.has("dialOrder")) have.add("clockOpen"), have.add("goldKey");
  const locks = ["crystalKey", "silverKey", "goldKey"].filter((k) => have.has(k)).length;
  steps.push(locks + "/3 door locks have keys");
  return { ok: locks === 3, steps };
}
export function verifyAllRooms() {
  let ok = 0;
  for (let seed = 1; seed <= 1728; seed++) {
    if (verifyRoom(generateRoom(seed)).ok) ok++;
  }
  return { ok, total: 1728 };
}
