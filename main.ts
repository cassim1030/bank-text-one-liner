// 2 A.M. Bank Text: One Liner (program/v1)
// Slug: u-vinzsenzo-2-a-m-bank-text-one-liner-ce9a2a98
// Writes exactly one line to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Gate (kit RULES.txt): UTF-8 text, 1-179 characters, not only white space;
// the task asks for one line under 180 characters in the account's voice.

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "2:06 a.m. hi, it's your checking account. you just paid $312 for a vintage fax machine. i have $8.04 left and no one to fax for help.";

const GATE = { minCharacters: 1, maxCharacters: 179 } as const;

type EntryRule = {
  readonly name: string;
  readonly violated: (text: string) => boolean;
};

const ENTRY_RULES: readonly EntryRule[] = [
  {
    name: `at least ${GATE.minCharacters} character`,
    violated: (text) => [...text].length < GATE.minCharacters,
  },
  {
    name: `at most ${GATE.maxCharacters} characters`,
    violated: (text) => [...text].length > GATE.maxCharacters,
  },
  {
    name: "not only white space",
    violated: (text) => text.trim().length === 0,
  },
  {
    name: "exactly one line",
    violated: (text) => text.includes("\n") || text.includes("\r"),
  },
];

function validate(text: string): void {
  const broken = ENTRY_RULES.filter((rule) => rule.violated(text)).map(
    (rule) => rule.name,
  );
  if (broken.length > 0) {
    throw new Error(`entry breaks gate rules: ${broken.join(", ")}`);
  }
}

function writeEntry(outputDir: string, text: string): void {
  mkdirSync(outputDir, { recursive: true });
  const temporaryPath = join(outputDir, "entry.txt.tmp");
  writeFileSync(temporaryPath, text, "utf8");
  renameSync(temporaryPath, join(outputDir, "entry.txt"));
}

function outputDirectory(env: NodeJS.ProcessEnv): string {
  const configured = env.MAKEFUN_OUTPUT_DIR?.trim();
  return configured ? configured : "/output";
}

function main(): void {
  validate(ENTRY);
  writeEntry(outputDirectory(process.env), ENTRY);
}

main();
