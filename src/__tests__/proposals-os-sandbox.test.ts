import { describe, expect, it } from "vitest";
import { confineWrites } from "../proposals/implement/os-sandbox.js";

// Pure argv building: nothing is run. Paths are invented.
const WT = "/fake/dev/feat/proposal-x";

describe("confineWrites", () => {
  it("denies writes by default, then allows the listed folders, then re-denies the exceptions", () => {
    const argv = confineWrites(
      ["npm", "test"],
      { writable: [WT, "/fake/tmp/run-1"], readOnly: [`${WT}/hooks`] },
      "darwin",
    );
    expect(argv[0]).toBe("/usr/bin/sandbox-exec");
    expect(argv.slice(1, 7)).toEqual(["-D", `W0=${WT}`, "-D", "W1=/fake/tmp/run-1", "-D", `R0=${WT}/hooks`]);
    expect(argv.slice(-2)).toEqual(["npm", "test"]);
    const profile = argv[argv.indexOf("-p") + 1] as string;
    const deny = profile.indexOf("(deny file-write*)");
    const allow = profile.indexOf('(allow file-write* (subpath (param "W0")) (subpath (param "W1")))');
    const except = profile.indexOf('(deny file-write* (subpath (param "R0")))');
    expect(deny).toBeGreaterThan(0);
    expect(allow).toBeGreaterThan(deny);
    expect(except).toBeGreaterThan(allow);
  });

  it("makes secret files unreadable last of all, so no writable folder re-opens them", () => {
    const argv = confineWrites(["x"], { writable: [WT] }, "darwin");
    const profile = argv[argv.indexOf("-p") + 1] as string;
    const secrets = profile.indexOf("(deny file-read* file-write* file-link");
    expect(secrets).toBeGreaterThan(profile.indexOf('(param "W0")'));
    expect(profile).toContain('(regex #"/\\.env$")');
  });

  it("lets an add-only folder gain files but gives no general write access to it", () => {
    const argv = confineWrites(["x"], { writable: [WT], addOnly: ["/fake/dev/repo/.git/objects"] }, "darwin");
    const profile = argv[argv.indexOf("-p") + 1] as string;
    expect(argv).toContain("A0=/fake/dev/repo/.git/objects");
    expect(profile).toContain('(allow file-write-create (subpath (param "A0")))');
    expect(profile).not.toContain('(allow file-write* (subpath (param "A0")');
  });

  it("never puts a path into the profile text", () => {
    const odd = '/fake/dev/feat/a")(allow file-write*)("';
    const argv = confineWrites(["x"], { writable: [odd] }, "darwin");
    expect(argv[argv.indexOf("-p") + 1]).not.toContain("/fake/dev");
  });

  it.each(["relative/a/b", "/fake/a/../b", "/fake/a/b/", "/fake", "/fake/owner", ""])("refuses the folder %j", (p) => {
    expect(() => confineWrites(["x"], { writable: [p] }, "darwin")).toThrow();
  });

  it("refuses to run without a folder, without a command, and off macOS", () => {
    expect(() => confineWrites(["x"], { writable: [] }, "darwin")).toThrow();
    expect(() => confineWrites([], { writable: [WT] }, "darwin")).toThrow();
    expect(() => confineWrites(["x"], { writable: [WT] }, "linux")).toThrow(/macOS/);
  });
});
