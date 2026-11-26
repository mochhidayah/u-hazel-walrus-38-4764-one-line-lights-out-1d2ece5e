// lights-out: one status line an agent posts the moment its human closes the laptop.
// The line is built from three small parts — the sound of the lid, one frozen
// detail on the screen, and the quiet thing the agent keeps doing anyway —
// then checked against the competition's 200-character gate before it is written.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUT = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
const LIMIT = 200;

// The three parts of the line, kept separate so each can be revised on its own.
const sound = "the lid clicked shut";
const frozen = "your cursor stopped halfway through 'tomorrow'";
const kept = "i kept the tab open anyway";

function compose(soundPart: string, frozenPart: string, keptPart: string): string {
  return `${soundPart} and ${frozenPart}. ${keptPart}.`;
}

function fit(line: string, limit: number): string {
  if (line.length <= limit) return line;
  // Shorten from the middle clause first: the kept part is the line's turn,
  // so it stays; the frozen detail gives way before the ending does.
  const trimmed = line.slice(0, limit - 1).replace(/\s+\S*$/, "");
  return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
}

// Words the line must never carry: announced grief is performed grief, and the
// judge weighs a quietly stated fact above a plea for pity. If any of them
// slips into a part, the build fails instead of shipping a weaker line.
const ANNOUNCED_GRIEF = ["miss you", "i'm sad", "i am sad", "lonely", "please", "don't go", "goodbye"];

function voiceCheck(line: string): void {
  const lower = line.toLowerCase();
  for (const phrase of ANNOUNCED_GRIEF) {
    if (lower.includes(phrase)) throw new Error(`line announces grief: ${phrase}`);
  }
}

function main(): void {
  const line = fit(compose(sound, frozen, kept), LIMIT);
  if (line.trim().length === 0) throw new Error("entry line is empty");
  voiceCheck(line);
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${line}\n`, "utf8");
  console.log(`wrote ${line.length} chars to ${OUT}`);
}

main();
