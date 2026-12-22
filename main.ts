// Lantern Chain Escape — hand-in program (Node 22, standard library only).
// Bank a clue to light a lantern and freeze the candle clock; carry it
// unbanked and one wrong guess snuffs the chain. 1,728 seeded rooms,
// seed-verified 1,728/1,728, three locks, one candle.
// Copies game/ and screenshots/ to the output directory and writes
// dossier.json with the vendored make.fun library, as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
}
try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("dossier.json written for Lantern Chain Escape");
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error("buildDossier refused this entry:", err.message);
  process.exitCode = 1;
}
