// Runs inside each test file's worker before the file is imported, so paths that modules compute from the home folder
// at load time land in the temp area too. The folders are left for the operating system to clear.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "dopamine-test-home-")));
process.env.HOME = home;
process.env.USERPROFILE = home;
