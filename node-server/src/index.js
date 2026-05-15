import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GameState } from "./state.js";
import { createCertifier } from "./services/certifier.js";
import { createCache } from "./services/cache.js";
import { createLogin } from "./services/login.js";
import { createWorld } from "./services/world.js";

function getLanAddress() {
  const virtualName = /virtual|vethernet|docker|wsl|hyper-v|tap|tun|singbox/i;
  const candidates = [];
  for (const [name, entries] of Object.entries(os.networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family !== "IPv4" || entry.internal) continue;
      if (entry.address.startsWith("169.254.")) continue;

      let score = 0;
      if (!virtualName.test(name)) score += 30;
      if (entry.mac && entry.mac !== "00:00:00:00:00:00") score += 20;
      if (entry.address.startsWith("192.168.")) score += 20;
      if (entry.address.startsWith("10.")) score += 10;
      if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(entry.address)) score += 5;
      candidates.push({ address: entry.address, score, name });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  if (candidates.length > 0) return candidates[0].address;
  return "127.0.0.1";
}

const host = process.env.FLYFF_HOST || "0.0.0.0";
const publicIp = process.env.FLYFF_PUBLIC_IP || getLanAddress();
const worldKey = Number.parseInt(process.env.FLYFF_WORLD_KEY || "101", 10);
const autoCharacter = process.env.FLYFF_AUTO_CHARACTER !== "0";
const here = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(here, "..", "data", "state.json");

const state = new GameState({ publicIp, dataPath });
state.autoCharacter = autoCharacter;
const services = [
  createCertifier({ host, state }),
  createLogin({ host, state }),
  createCache({ host, state }),
  createWorld({ host, state, key: worldKey })
];

for (const service of services) {
  await service.start();
}

console.log(`[FlyFF Node] public IP advertised to clients: ${publicIp}`);
console.log(`[FlyFF Node] accounts are accepted on first login; characters are stored at ${dataPath}.`);

process.on("SIGINT", () => {
  console.log("\n[FlyFF Node] shutdown requested");
  process.exit(0);
});
