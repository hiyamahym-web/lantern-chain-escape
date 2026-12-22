// Lantern-lit Paper-Cut Winter: one treehouse library room, one frame.
import { mulberry32 } from "./seed.js";
export const W = 1280, H = 720;
export const HOTSPOTS = {
  painting: { x: 120, y: 90, w: 250, h: 190, label: "Painting" },
  plaque: { x: 400, y: 110, w: 150, h: 80, label: "Tree plaque" },
  bookshelf: { x: 580, y: 80, w: 210, h: 300, label: "Bookshelf" },
  clock: { x: 830, y: 70, w: 150, h: 230, label: "Symbol clock" },
  door: { x: 1030, y: 80, w: 190, h: 430, label: "Door · 3 locks" },
  desk: { x: 300, y: 400, w: 300, h: 150, label: "Desk drawer" },
  safe: { x: 640, y: 420, w: 170, h: 150, label: "Keypad safe" },
  rug: { x: 120, y: 560, w: 340, h: 90, label: "Rug" },
  plant: { x: 850, y: 430, w: 120, h: 160, label: "Plant" },
  fireplace: { x: 60, y: 330, w: 190, h: 220, label: "Fireplace" },
};
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function lantern(c, x, y, color, lit, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (lit) {
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 70);
    g.addColorStop(0, color + "cc"); g.addColorStop(1, color + "00");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fill();
  }
  c.strokeStyle = "#5b3a29"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, -46); c.lineTo(0, -26); c.stroke();
  c.fillStyle = lit ? color : "#8a7a6a";
  c.beginPath(); c.ellipse(0, 0, 24, 30, 0, 0, 7); c.fill();
  c.strokeStyle = "#00000033"; c.lineWidth = 2;
  for (const dx of [-14, 0, 14]) {
    c.beginPath(); c.ellipse(dx / 2, 0, Math.abs(dx) || 4, 30, 0, 0, 7); c.stroke();
  }
  c.fillStyle = "#5b3a29"; rr(c, -10, -34, 20, 8, 3); rr(c, -10, 26, 20, 8, 3);
  c.restore();
}
export function drawSymbol(c, name, x, y, s, color) {
  c.save(); c.translate(x, y); c.fillStyle = color; c.strokeStyle = color;
  c.lineWidth = 3; c.font = `${s}px serif`; c.textAlign = "center"; c.textBaseline = "middle";
  const glyph = { star: "★", moon: "☾", leaf: "❧", drop: "💧", bell: "♪", key: "⚷" }[name] || "?";
  c.fillText(glyph, 0, 0); c.restore();
}
export function drawRoom(c, room, st) {
  // wall + floor
  const wall = c.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, "#3d2b4f"); wall.addColorStop(0.72, "#5b3a5e"); wall.addColorStop(0.73, "#7a4a2b"); wall.addColorStop(1, "#5e3820");
  c.fillStyle = wall; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#00000022"; c.lineWidth = 2;
  for (let x = 0; x < W; x += 90) { c.beginPath(); c.moveTo(x, 525); c.lineTo(x - 60, H); c.stroke(); }
  // round snowy window behind bookshelf gap
  c.save();
  c.beginPath(); c.arc(905, 165, 0, 0, 7); c.clip(); c.restore();
  // garland of lanterns across the top: lit ones = banked clues
  c.strokeStyle = "#2e1f16"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 18);
  for (let x = 0; x <= W; x += 80) c.lineTo(x, 18 + Math.sin(x / 160) * 16);
  c.stroke();
  room.lanterns.forEach((col, i) => {
    const x = 430 + i * 195, y = 58 + Math.sin(x / 160) * 14;
    lantern(c, x, y, col, i < st.banked, 0.9);
  });
  // painting: clue in plain sight, dial order as three lantern symbols
  c.fillStyle = "#8a5a33"; rr(c, 112, 82, 266, 206, 8);
  c.fillStyle = "#1d2b53"; rr(c, 124, 94, 242, 182, 4);
  const rnd = mulberry32(room.snowSeed);
  c.fillStyle = "#ffffffcc";
  for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(130 + rnd() * 230, 100 + rnd() * 120, 1.8, 0, 7); c.fill(); }
  c.fillStyle = "#e8f4ff"; c.beginPath(); c.ellipse(245, 268, 130, 34, 0, Math.PI, 0); c.fill();
  room.dial.forEach((sym, i) => {
    lantern(c, 175 + i * 72, 185, room.lanterns[i], true, 0.85);
    drawSymbol(c, sym, 175 + i * 72, 185, 26, "#3d2b4f");
  });
  c.fillStyle = "#ffe9b8"; c.font = "italic 17px Georgia"; c.textAlign = "center";
  c.fillText("the lanterns remember…", 245, 248);
  // plaque with the year (keypad code, hidden in plain sight)
  c.fillStyle = "#a9743f"; rr(c, 398, 108, 154, 84, 10);
  c.fillStyle = "#5e3820"; rr(c, 406, 116, 138, 68, 8);
  c.fillStyle = "#ffe9b8"; c.font = "15px Georgia";
  c.fillText("this tree was planted", 475, 140);
  c.font = "bold 34px Georgia"; c.fillText(String(room.year), 475, 172);
  // bookshelf
  c.fillStyle = "#6b4226"; rr(c, 578, 78, 214, 304, 6);
  const brnd = mulberry32(room.seed * 7 + 1);
  for (let shelf = 0; shelf < 3; shelf++) {
    let x = 592;
    while (x < 760) {
      const bw = 14 + brnd() * 16, bh = 62 + brnd() * 26;
      c.fillStyle = `hsl(${(room.bookHue + brnd() * 160) % 360} 55% ${38 + brnd() * 22}%)`;
      rr(c, x, 168 + shelf * 96 - bh, bw, bh, 2);
      x += bw + 3;
    }
    c.fillStyle = "#4e2e18"; c.fillRect(586, 168 + shelf * 96, 198, 8);
  }
  if (st.noteRead) {
    c.fillStyle = "#fff6dd"; rr(c, 648, 300, 74, 52, 3);
    c.fillStyle = "#5b3a29"; c.font = "11px Georgia";
    c.fillText("code = the", 685, 320); c.fillText("planting year", 685, 336);
  }
  // symbol clock with three dials
  c.fillStyle = "#6b4226"; rr(c, 828, 68, 154, 234, 12);
  c.fillStyle = "#fff6dd"; c.beginPath(); c.arc(905, 140, 56, 0, 7); c.fill();
  c.strokeStyle = "#5b3a29"; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    c.fillStyle = "#5b3a29"; c.beginPath();
    c.arc(905 + Math.sin(a) * 46, 140 - Math.cos(a) * 46, 3, 0, 7); c.fill();
  }
  c.strokeStyle = "#3d2b4f"; c.lineWidth = 5;
  c.beginPath(); c.moveTo(905, 140); c.lineTo(905, 104); c.stroke();
  c.beginPath(); c.moveTo(905, 140); c.lineTo(932, 152); c.stroke();
  st.dialState.forEach((sym, i) => {
    c.fillStyle = st.clockOpen ? "#b8f1cc" : "#ffe9b8";
    c.beginPath(); c.arc(862 + i * 43, 240, 19, 0, 7); c.fill();
    c.strokeStyle = "#5b3a29"; c.lineWidth = 2; c.stroke();
    drawSymbol(c, sym, 862 + i * 43, 241, 22, "#3d2b4f");
  });
  c.fillStyle = "#ffe9b8"; c.font = "14px Georgia";
  c.fillText(st.clockOpen ? "clock open · gold key taken" : "click dials to turn", 905, 282);
  // door with three locks
  c.fillStyle = "#4e2e18"; rr(c, 1024, 72, 202, 446, 10);
  c.fillStyle = st.escaped ? "#ffe9b8" : "#7a4a2b"; rr(c, 1038, 86, 174, 418, 8);
  c.strokeStyle = "#00000033";
  for (let i = 0; i < 3; i++) { c.strokeRect(1052, 104 + i * 128, 146, 108); }
  const lockCols = ["#8ecae6", "#e8e8f0", "#ffd166"];
  const lockNames = ["crystal", "silver", "gold"];
  lockCols.forEach((col, i) => {
    const x = 1125, y = 158 + i * 128;
    c.fillStyle = st.locksOpen[i] ? "#7bc47f" : col;
    c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill();
    c.strokeStyle = "#3d2b4f"; c.lineWidth = 3; c.stroke();
    c.fillStyle = "#3d2b4f"; c.font = "bold 20px Georgia";
    c.fillText(st.locksOpen[i] ? "✓" : "🔒", x, y + 1);
    c.font = "14px Georgia"; c.fillStyle = "#ffe9b8";
    c.fillText(lockNames[i] + " lock", x, y + 44);
  });
  // fireplace
  c.fillStyle = "#8a4a3a"; rr(c, 56, 326, 198, 228, 8);
  c.fillStyle = "#2e1a12"; rr(c, 84, 386, 142, 140, 60);
  const flick = 1 + Math.sin(st.tick / 9) * 0.08;
  for (const [dx, col, s] of [[-26, "#ff8c42", 46], [0, "#ffb84d", 62], [26, "#ff6b35", 42]]) {
    c.fillStyle = col; c.beginPath();
    c.ellipse(155 + dx, 512, s * 0.42, s * flick, 0, 0, 7); c.fill();
  }
  c.fillStyle = "#5e3820"; rr(c, 104, 514, 104, 16, 8);
  lantern(c, 92, 356, "#ffb84d", true, 0.55);
  lantern(c, 218, 356, "#ff8fab", st.banked > 1, 0.55);
  // desk + drawer
  c.fillStyle = "#6b4226"; rr(c, 296, 398, 308, 26, 6);
  c.fillStyle = "#7a4a2b"; rr(c, 316, 424, 268, 118, 6);
  c.fillStyle = st.drawerOpen ? "#3d2b4f" : "#8a5a33"; rr(c, 386, 446, 128, 66, 6);
  c.fillStyle = "#ffd166"; c.beginPath(); c.arc(450, 479, 9, 0, 7); c.fill();
  c.fillStyle = "#ffe9b8"; c.font = "14px Georgia";
  c.fillText(st.drawerOpen ? "drawer open · crystal key" : "locked drawer", 450, 532);
  // teapot + books on desk
  c.fillStyle = "#8ecae6"; c.beginPath(); c.ellipse(350, 384, 26, 20, 0, 0, 7); c.fill();
  c.fillStyle = "#ff8fab"; rr(c, 512, 378, 58, 12, 2);
  c.fillStyle = "#b8f1cc"; rr(c, 518, 366, 48, 12, 2);
  // keypad safe
  c.fillStyle = "#3a3f4a"; rr(c, 636, 416, 178, 158, 12);
  c.fillStyle = "#22262e"; rr(c, 656, 434, 138, 40, 6);
  c.fillStyle = "#7bf1a8"; c.font = "bold 26px monospace";
  c.fillText(st.keypad.padEnd(4, "·"), 725, 455);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = "#4a505c"; rr(c, 660 + (i % 3) * 44, 484 + Math.floor(i / 3) * 28, 36, 22, 5);
    c.fillStyle = "#e8f4ff"; c.font = "15px monospace";
    c.fillText(String(i + 1), 678 + (i % 3) * 44, 496 + Math.floor(i / 3) * 28);
  }
  c.fillStyle = "#ffe9b8"; c.font = "14px Georgia";
  
  // plant (a hiding spot)
  c.fillStyle = "#b5654a"; rr(c, 878, 520, 64, 62, 8);
  c.strokeStyle = "#4a7c59"; c.lineWidth = 6;
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(910, 524);
    c.quadraticCurveTo(910 + i * 26, 470, 910 + i * 34, 436 + Math.abs(i) * 14); c.stroke();
  }
  // rug (a hiding spot)
  c.fillStyle = "#9d4edd"; c.beginPath(); c.ellipse(290, 606, 190, 46, 0, 0, 7); c.fill();
  c.fillStyle = "#c77dff"; c.beginPath(); c.ellipse(290, 606, 140, 32, 0, 0, 7); c.fill();
  c.fillStyle = "#e0aaff"; c.beginPath(); c.ellipse(290, 606, 88, 20, 0, 0, 7); c.fill();
  // snow at the door gap
  c.fillStyle = "#e8f4ff"; c.beginPath(); c.ellipse(1125, 516, 96, 12, 0, 0, 7); c.fill();
}
export function callout(c, x, y, tx, ty, text) {
  c.save();
  c.strokeStyle = "#ffd166"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
  c.fillStyle = "#ffd166"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
  c.font = "bold 19px Georgia"; c.textAlign = "left";
  const w = c.measureText(text).width + 22;
  c.fillStyle = "#1d2b53e6"; rr(c, tx, ty - 20, w, 40, 10);
  c.strokeStyle = "#ffd166"; c.lineWidth = 2; c.strokeRect(tx, ty - 20, w, 40);
  c.fillStyle = "#ffe9b8"; c.fillText(text, tx + 11, ty + 1);
  c.restore();
}
