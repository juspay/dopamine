import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

const inTempArea = (dir: string) => {
  const rel = path.relative(fs.realpathSync(os.tmpdir()), fs.realpathSync(dir));
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
};

it("gives tests, and the processes they start, a home folder inside the temp area", () => {
  const child = execFileSync(process.execPath, ["-p", "require('node:os').homedir()"], { encoding: "utf8" }).trim();
  expect(inTempArea(os.homedir())).toBe(true);
  expect(inTempArea(child)).toBe(true);
});
