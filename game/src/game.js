// Lantern Chain Escape — bank a clue to light a lantern and freeze the
// candle clock; carry it unbanked and one wrong guess snuffs the chain.
import { generateRoom, verifyAllRooms, SYMBOLS } from "./seed.js";
import { drawRoom, callout, W, H, HOTSPOTS } from "./room.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || (1 + Math.floor(Math.random() * 1728)));
const room = generateRoom(seed);
const verified = verifyAllRooms();
const st = {
  tick: 0, banked: 0, carried: 0, chain: 0, bestChain: 0,
  inventory: [], log: ["Locked in the treehouse library. Three locks, one candle."],
  noteRead: false, drawerOpen: false, safeOpen: false, clockOpen: false,
  keypad: "", dialState: ["star", "star", "star"],
  locksOpen: [false, false, false], escaped: false,
  candle: 300, started: Date.now(), frozenUntil: 0, message: "",
  searched: new Set(), cluesFound: new Set(),
};
const CLUES = { painting: "dial order", plaque: "planting year", note: "code hint" };
function say(msg) { st.message = msg; st.log.unshift(msg); st.log = st.log.slice(0, 5); }
function findClue(id) {
  if (st.cluesFound.has(id)) return;
  st.cluesFound.add(id); st.carried++;
  say(`Clue carried: ${CLUES[id]}. Bank it at the fireplace, or gamble?`);
}
function bankClues() {
  if (!st.carried) { say("No carried clue. The lanterns wait."); return; }
  st.banked += st.carried; st.chain += st.carried;
  st.bestChain = Math.max(st.bestChain, st.chain);
  st.frozenUntil = Date.now() + 20000 * st.carried;
  say(`${st.carried} clue(s) banked — lantern lit, candle frozen 20s each. Chain x${st.chain}!`);
  st.carried = 0;
}
function wrongGuess(what) {
  if (st.carried) {
    say(`Wrong ${what}! The draft snuffs your chain — ${st.carried} unbanked clue(s) lost.`);
    st.carried = 0; st.chain = 0;
  } else say(`Wrong ${what}. The candle gutters…`);
  st.candle = Math.max(0, st.candle - 15);
}
function gain(item, msg) {
  if (!st.inventory.includes(item)) st.inventory.push(item);
  say(msg);
}
function searchSpot(spot) {
  if (st.searched.has(spot)) { say(`Already searched the ${spot}.`); return; }
  st.searched.add(spot);
  if (room.brassSpot === spot) gain("brass key", `Under the ${spot}: a brass key!`);
  else say(`Nothing under the ${spot} but dust and acorns.`);
}
function clickHotspot(id) {
  if (st.escaped) return;
  if (id === "painting") { findClue("painting"); say(`Painting lanterns: ${room.dial.join(" → ")}. Clue in plain sight!`); }
  else if (id === "plaque") { findClue("plaque"); say(`Plaque: planted in ${room.year}.`); }
  else if (id === "bookshelf") {
    st.noteRead = true; findClue("note");
    say("A note slips out: “the safe code is the planting year.”");
  } else if (id === "fireplace") bankClues();
  else if (id === "rug") searchSpot("rug");
  else if (id === "plant") searchSpot("plant");
  else if (id === "desk") {
    if (st.drawerOpen) say("Drawer is open and empty now.");
    else if (st.inventory.includes("brass key")) {
      st.drawerOpen = true; gain("crystal key", "Brass key turns — crystal key inside the drawer!");
    } else say("Drawer locked. A small brass keyhole winks at you.");
  } else if (id === "safe") say("Type the 4-digit code on the keypad (keys 0-9 work too).");
  else if (id === "clock") say("Click a dial to turn it. The painting knows the order.");
  else if (id === "door") tryDoor();
}
function tryDoor() {
  const keys = ["crystal key", "silver key", "gold key"];
  let opened = 0;
  keys.forEach((k, i) => {
    if (!st.locksOpen[i] && st.inventory.includes(k)) { st.locksOpen[i] = true; opened++; }
  });
  if (st.locksOpen.every(Boolean)) {
    st.escaped = true;
    const secs = Math.round((Date.now() - st.started) / 1000);
    say(`ESCAPED in ${secs}s · best lantern chain x${st.bestChain} · seed #${seed} of 1,728`);
  } else if (opened) say(`${opened} lock(s) click open. ${3 - st.locksOpen.filter(Boolean).length} to go.`);
  else say("Three locks: crystal, silver, gold. Find all three keys.");
}
function pressDigit(d) {
  if (st.safeOpen) return;
  st.keypad = (st.keypad + d).slice(-4);
  if (st.keypad.length === 4) {
    if (st.keypad === room.code) {
      st.safeOpen = true; gain("silver key", "Keypad chirps — silver key in the safe!");
    } else { wrongGuess("code"); st.keypad = ""; }
  }
}
function turnDial(i) {
  if (st.clockOpen) return;
  const cur = SYMBOLS.indexOf(st.dialState[i]);
  st.dialState[i] = SYMBOLS[(cur + 1) % SYMBOLS.length];
  if (st.dialState.join() === room.dial.join()) {
    st.clockOpen = true; gain("gold key", "The clock chimes — gold key behind the face!");
  }
}
// --- screenshot states: real game states, arranged for the camera ---
const shot = params.get("shot");
if (shot === "1") { // cover: mid-game, chain lit, annotations on
  st.cluesFound = new Set(["painting", "plaque"]); st.banked = 2; st.chain = 2; st.bestChain = 2;
  st.carried = 1; st.noteRead = true; st.inventory = ["brass key"];
  st.log = ["Clue carried: code hint. Bank it, or gamble?", "2 clues banked — lantern lit, candle frozen. Chain x2!"];
  st.message = "Bank clues to light lanterns — or gamble the chain?";
} else if (shot === "2") { // keypad moment
  st.banked = 3; st.chain = 3; st.bestChain = 3; st.noteRead = true;
  st.inventory = ["brass key", "crystal key"]; st.drawerOpen = true; st.keypad = room.code.slice(0, 2);
  st.message = "Code = planting year, hidden in plain sight";
  st.log = ["Brass key turns — crystal key inside the drawer!"];
} else if (shot === "3") { // dials + inventory full
  st.banked = 3; st.chain = 3; st.bestChain = 3; st.noteRead = true; st.drawerOpen = true;
  st.safeOpen = true; st.keypad = room.code; st.dialState = [...room.dial];
  st.inventory = ["brass key", "crystal key", "silver key"];
  st.message = "Painting order set on the clock dials…";
  st.log = ["Keypad chirps — silver key in the safe!"];
} else if (shot === "4") { // escape
  st.banked = 3; st.chain = 3; st.bestChain = 3; st.noteRead = true;
  st.drawerOpen = true; st.safeOpen = true; st.clockOpen = true; st.keypad = room.code;
  st.dialState = [...room.dial]; st.locksOpen = [true, true, true]; st.escaped = true;
  st.inventory = ["brass key", "crystal key", "silver key", "gold key"];
  st.message = "ESCAPED! All 3 locks open under the lantern chain";
  st.log = [`ESCAPED · best lantern chain x3 · seed #${seed} of 1,728`];
}
function drawHud() {
  ctx.fillStyle = "#1d2b53e6"; ctx.beginPath(); ctx.roundRect(14, 640, 1252, 66, 12); ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe9b8"; ctx.font = "bold 21px Georgia";
  ctx.fillText("🎒 " + (st.inventory.join(" · ") || "inventory empty"), 30, 662);
  ctx.font = "18px Georgia"; ctx.fillStyle = "#cfe3ff";
  ctx.fillText(st.message || st.log[0], 30, 690);
  ctx.textAlign = "right"; ctx.fillStyle = "#ffd166"; ctx.font = "bold 20px Georgia";
  const frozen = Date.now() < st.frozenUntil;
  ctx.fillText(`🕯 ${Math.ceil(st.candle)}s${frozen ? " ❄ frozen" : ""}   ⛓ chain x${st.chain}   🏮 banked ${st.banked}`, 1250, 662);
  ctx.font = "16px Georgia"; ctx.fillStyle = "#cfe3ff";
  ctx.fillText(`seed #${seed}/1,728 · seed-verified ${verified.ok}/${verified.total} rooms`, 1250, 690);
  // title ribbon
  ctx.textAlign = "left"; ctx.fillStyle = "#1d2b53d9";
  ctx.beginPath(); ctx.roundRect(14, 12, 560, 44, 10); ctx.fill();
  ctx.fillStyle = "#ffe9b8"; ctx.font = "bold 24px Georgia";
  ctx.fillText("🏮 Lantern Chain Escape — 3 locks, 1 candle", 28, 35);
}
function drawAnnotations() {
  if (shot === "1") {
    callout(ctx, 245, 185, 60, 300, "clue in plain sight: dial order");
    callout(ctx, 450, 479, 120, 430, "locked drawer");
    callout(ctx, 725, 455, 760, 360, "keypad safe");
    callout(ctx, 1125, 286, 900, 560, "door · 3 locks");
    callout(ctx, 155, 470, 300, 600, "bank clues here = lantern + frozen candle");
  } else if (shot === "2") {
    callout(ctx, 475, 150, 560, 120, "year on the plaque…");
    callout(ctx, 725, 455, 820, 520, "…is the keypad code");
    callout(ctx, 685, 326, 420, 300, "note: code = planting year");
  } else if (shot === "3") {
    callout(ctx, 905, 240, 940, 330, "3 symbol dials");
    callout(ctx, 245, 185, 60, 300, "order from the painting");
    callout(ctx, 200, 662, 120, 590, "inventory: 2 of 3 keys");
  } else if (shot === "4") {
    callout(ctx, 1125, 286, 880, 560, "crystal + silver + gold = out!");
    callout(ctx, 640, 58, 480, 120, "every lantern lit");
  }
}
function frame() {
  st.tick++;
  if (!shot && !st.escaped && Date.now() >= st.frozenUntil && st.tick % 60 === 0) {
    st.candle = Math.max(0, st.candle - 1);
    if (st.candle === 0) say("The candle died… but the lanterns relight it. Keep going!");
    if (st.candle === 0) st.candle = 120;
  }
  drawRoom(ctx, room, st);
  drawHud();
  drawAnnotations();
  requestAnimationFrame(frame);
}
canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  // keypad buttons
  if (x > 656 && x < 792 && y > 480 && y < 570) {
    const col = Math.floor((x - 660) / 44), row = Math.floor((y - 484) / 28);
    if (col >= 0 && col < 3 && row >= 0 && row < 3) { pressDigit(String(row * 3 + col + 1)); return; }
  }
  // clock dials
  for (let i = 0; i < 3; i++) {
    if (Math.hypot(x - (862 + i * 43), y - 240) < 22) { turnDial(i); return; }
  }
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { clickHotspot(id); return; }
  }
});
addEventListener("keydown", (e) => {
  if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
  if (e.key === "b" || e.key === "B") bankClues();
  if (e.key === "Enter") tryDoor();
});
window.__escape = { st, room, verified, clickHotspot, pressDigit, turnDial, bankClues };
frame();
