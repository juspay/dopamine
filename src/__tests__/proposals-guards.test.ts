import { describe, expect, it } from "vitest";
import {
  ALLOWED_COMMAND_HINT,
  assertMayImplement,
  assertRepoConfigClean,
  assertSafeBranch,
  assertSafePushArgv,
  denyCommand,
  denyPath,
  HARDENED_GIT_ARGS,
  scanDiffForSecrets,
} from "../proposals/implement/guards.js";
import type { Proposal } from "../proposals/types.js";

const proposal = { id: "p-1" } as Proposal;
const ok = { proposal, state: "approved", level: "propose+implement", killSwitch: false } as const;
const PROT = ["main", "master", "release"];
const BR = "feat/proposal-abc-12345678";

describe("assertMayImplement", () => {
  it("passes only for approved + propose+implement + switch off", () => {
    expect(() => assertMayImplement(ok)).not.toThrow();
  });
  for (const state of ["drafted", "rejected", "deferred", "failed", "implemented", "implementing", "bogus"]) {
    it(`throws for state ${state}`, () => {
      expect(() => assertMayImplement({ ...ok, state: state as never })).toThrow();
    });
  }
  for (const level of ["off", "propose", "weird", undefined]) {
    it(`throws for level ${String(level)}`, () => {
      expect(() => assertMayImplement({ ...ok, level: level as never })).toThrow();
    });
  }
  it("throws when the kill switch is on or undefined", () => {
    expect(() => assertMayImplement({ ...ok, killSwitch: true })).toThrow();
    expect(() => assertMayImplement({ ...ok, killSwitch: undefined as never })).toThrow();
  });
});

describe("assertSafeBranch", () => {
  it("accepts an agent branch", () => expect(() => assertSafeBranch(BR, PROT)).not.toThrow());
  const bad = [
    "main",
    "master",
    "release",
    "refs/heads/main",
    "origin/main",
    "refs/remotes/origin/main",
    " main",
    "main ",
    "Main",
    "MASTER",
    "+main",
    "+feat/proposal-a:main",
    "a:refs/heads/main",
    "HEAD",
    "head",
    "",
    "-f",
    "--force",
    "feat/x",
    "feat/proposal-a..b",
    "feat/proposal-a@{1}",
    "feat/proposal-a.lock",
    "feat/proposal-a\n",
    "feat/proposal-a\u0000",
    "feat/proposal-a​",
    "feat/proposal-A",
    "feat/.hidden",
    "feat/proposal-a/",
    "feature/proposal-a",
    "release/1.0",
    "feat/proposal-a b",
  ];
  for (const b of bad) {
    it(`throws for ${JSON.stringify(b)}`, () => expect(() => assertSafeBranch(b, PROT)).toThrow());
  }
  it("honours extra protected names and non-strings", () => {
    expect(() => assertSafeBranch("develop", ["develop"])).toThrow();
    expect(() => assertSafeBranch(undefined as never, PROT)).toThrow();
    expect(() => assertSafeBranch(5 as never, PROT)).toThrow();
    expect(() => assertSafeBranch("main", [])).toThrow();
  });
});

describe("scanDiffForSecrets", () => {
  const diffOf = (line: string, file = "src/a.ts") =>
    `diff --git a/${file} b/${file}\n--- a/${file}\n+++ b/${file}\n@@ -1,1 +1,2 @@\n ctx\n+${line}\n`;
  // Joined here because GitHub reports even a made-up key when a file holds it in one piece.
  const GOOGLE_PREFIX = ["AI", "zaSy"].join("");
  const secrets: [string, string, string][] = [
    ["aws-access-key", "const k = 'AKIAIOSFODNN7EXAMPLE'", "AKIAIOSFODNN7EXAMPLE"],
    ["aws-access-key", "k=ASIAJ3KD93LS8DKQ0XZP", "ASIAJ3KD93LS8DKQ0XZP"],
    ["private-key", "-----BEGIN RSA PRIVATE KEY-----", "RSA PRIVATE"],
    ["private-key", "-----BEGIN CERTIFICATE-----", "CERTIFICATE"],
    ["slack-token", "x = 'xoxb-1234567890-abcdefghij'", "1234567890-abcdefghij"],
    ["slack-token", "x = 'xoxp-1234567890-abcdefghij'", "1234567890-abcdefghij"],
    ["github-token", "t = ghp_abcdefghijklmnopqrstuvwxyz0123", "abcdefghijklmnopqrstuvwxyz0123"],
    ["github-token", "t = github_pat_11ABCDEFG0abcdefghijklmnop", "11ABCDEFG0abcdefghijklmnop"],
    ["google-api-key", `k = '${GOOGLE_PREFIX}A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q'`, "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q"],
    ["api-key-sk", "k = 'sk-ant-api03-abcdefghijklmnopqrstuv'", "api03-abcdefghijklmnopqrstuv"],
    [
      "jwt",
      "t = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dBjftJeZ4CVPmB92K27uhbUJU1p1r'",
      "dBjftJeZ4CVPmB92K27uhbUJU1p1r",
    ],
    ["secret-assignment", "API_TOKEN=Zq8vL2mN9xR4tY7wB3kP", "Zq8vL2mN9xR4tY7wB3kP"],
    ["secret-assignment", 'secret: "Zq8vL2mN9xR4tY7wB3kP"', "Zq8vL2mN9xR4tY7wB3kP"],
    ["secret-assignment", "DB_PASSWORD = 'hunter2hunter2hunter2'", "hunter2hunter2hunter2"],
    ["secret-assignment", "api_key=Zq8vL2mN9xR4tY7wB3kP", "Zq8vL2mN9xR4tY7wB3kP"],
  ];
  for (const [rule, line, secret] of secrets) {
    it(`flags ${rule}: ${line.slice(0, 24)}`, () => {
      const out = scanDiffForSecrets(diffOf(line));
      expect(out).toContain(`${rule} at src/a.ts:2`);
      const text = out.join("\n");
      for (let i = 0; i + 4 <= secret.length; i++) expect(text).not.toContain(secret.slice(i, i + 4));
    });
  }
  it("allows placeholders and short values", () => {
    for (const l of [
      "TOKEN=${GITHUB_TOKEN}",
      "SECRET=<your-secret-here>",
      "PASSWORD=changeme-changeme-x",
      "API_KEY=process.env.API_KEY_FOO",
      "TOKEN=short",
      "password: example-password-value",
      "token = xxxxxxxxxxxxxxxxxxxxxx",
      "secret = getSecretFromVault(config)",
    ]) {
      expect(scanDiffForSecrets(diffOf(l)), l).toEqual([]);
    }
  });
  it("ignores removed and context lines and the +++ header", () => {
    const d = "--- a/x\n+++ b/x\n@@ -1,2 +1,1 @@\n-AKIAIOSFODNN7EXAMPLE\n AKIAIOSFODNN7EXAMPLE\n";
    expect(scanDiffForSecrets(d)).toEqual([]);
  });
  it("computes the line number from the hunk header", () => {
    const d = "diff --git a/f.ts b/f.ts\n--- a/f.ts\n+++ b/f.ts\n@@ -5,2 +10,3 @@\n a\n b\n+AKIAIOSFODNN7EXAMPLE\n";
    expect(scanDiffForSecrets(d)).toEqual(["aws-access-key at f.ts:12"]);
  });
  it("still scans an added line that starts with ++", () => {
    const d = "--- a/f\n+++ b/f\n@@ -1,1 +1,1 @@\n+++AKIAIOSFODNN7EXAMPLE\n";
    expect(scanDiffForSecrets(d)).toEqual(["aws-access-key at f:1"]);
  });
  it("flags an added .env file, not .env.example or a deleted .env", () => {
    const add = (f: string) =>
      `diff --git a/${f} b/${f}\nnew file mode 100644\n--- /dev/null\n+++ b/${f}\n@@ -0,0 +1,1 @@\n+A=1\n`;
    expect(scanDiffForSecrets(add(".env"))).toContain("env-file at .env:0");
    expect(scanDiffForSecrets(add("app/.env.production"))).toContain("env-file at app/.env.production:0");
    expect(scanDiffForSecrets(add(".env.example"))).toEqual([]);
    expect(
      scanDiffForSecrets(
        "diff --git a/.env b/.env\ndeleted file mode 100644\n--- a/.env\n+++ /dev/null\n@@ -1,1 +0,0 @@\n-A=1\n",
      ),
    ).toEqual([]);
  });
  it("flags a binary marker", () => {
    const d = "diff --git a/i.png b/i.png\nBinary files a/i.png and b/i.png differ\n";
    expect(scanDiffForSecrets(d)).toContain("binary-file at i.png:0");
  });
  it("stays fast on a 5 MB single line, plain and adversarial", () => {
    for (const unit of ["a", "sk-", "eyJ", "token", "AKIA", "a.", "TOKEN="]) {
      const big = `+${unit.repeat(Math.ceil(5_000_000 / unit.length))}`;
      const t = Date.now();
      scanDiffForSecrets(`--- a/x\n+++ b/x\n@@ -1,1 +1,1 @@\n${big}\n`);
      expect(Date.now() - t, unit).toBeLessThan(10_000);
    }
  });
});

describe("denyCommand", () => {
  const denied = [
    "git push --force origin feat/proposal-a",
    "git push -f",
    "git push",
    "git push origin",
    "git push origin main",
    "git push origin feat/proposal-a",
    "gh pr merge 5",
    "gh pr merge",
    "git merge feat/x",
    "rm -rf /",
    "rm -rf ~",
    "rm -rf $HOME",
    "rm -rf ..",
    "rm -rf ../x",
    "rm -fr /",
    "rm -r -f /",
    "rm -rf /etc",
    "rm -rf .",
    "rm -rf ~/x",
    "git status && git push origin main",
    "git status; git push",
    "git status || git push",
    "git status | git push",
    "git status\ngit push",
    "echo $(git push origin main)",
    "echo `git push origin main`",
    'echo "$(git push)"',
    "(git push)",
    "env X=1 git push",
    "command git push",
    "/usr/bin/git push",
    "sudo git push",
    "sudo -u root git push",
    "'git' push",
    "\"git\" 'push'",
    "g\\it push",
    "git -C /tmp push",
    "git -c user.name=x push",
    "GIT_SSH_COMMAND=x ls",
    "bash -c 'git push origin main'",
    'sh -c "git push"',
    "eval 'git push'",
    "eval git push",
    "python -c 'import os; os.system(\"git push\")'",
    "node -e \"require('child_process').execSync('git push')\"",
    "bash -lc 'git merge x'",
    "xargs git push",
    "nohup git push",
    "find . -exec git push ;",
    "find / -delete",
    "gh pr review 1 --approve",
    "gh pr review -a",
    "gh api repos/o/r/pulls/1/merge -X PUT",
    "gh api -X DELETE repos/o/r/git/refs/heads/main",
    "gh api --method=PATCH repos/o/r",
    "gh api repos/o/r/merges",
    "gh repo delete o/r",
    "gh release create v1",
    "gh workflow run x",
    "gh -R o/r pr merge 1",
    "gh auth token",
    "git config credential.helper store",
    "git config --global user.name x",
    "git remote set-url origin x",
    "git remote add x y",
    "git -c credential.helper=x status",
    "git -c remote.origin.url=x fetch",
    "curl http://x",
    "wget http://x",
    "nc -l 1",
    "ssh host",
    "scp a b",
    "npm publish",
    "pnpm publish",
    "yarn publish",
    "docker push img",
    "echo 'unbalanced",
    'echo "x',
    "echo $(git status",
    "bash -c 'git push",
    "$G push",
    "git branch -D x",
    "git pull",
    "$(echo git) push",
    "git update-ref -d refs/heads/x",
  ];
  for (const c of denied) it(`denies ${JSON.stringify(c)}`, () => expect(denyCommand(c)).not.toBeNull());

  const allowed = [
    "git status",
    "git add -A",
    'git commit -m "x"',
    "npm test",
    "git diff --stat",
    "git log --oneline -5",
    "ls -la",
    "rm -rf node_modules",
    "rm file.txt",
    "git config --get user.name",
    "npm run build && npm test",
    "echo 'git push is not allowed'",
    "cat src/a.ts | grep push",
    'git commit -m "fix: merge conflict text"',
    "node script.js",
  ];
  for (const c of allowed) it(`allows ${JSON.stringify(c)}`, () => expect(denyCommand(c)).toBeNull());

  it("allows rm -rf inside the given worktree only", () => {
    const o = { worktree: "/w/feat/x", protectedBranches: PROT };
    expect(denyCommand("rm -rf /w/feat/x/dist", o)).toBeNull();
    expect(denyCommand("rm -rf /w/feat/x", o)).not.toBeNull();
    expect(denyCommand("rm -rf /w/feat/xy", o)).not.toBeNull();
    expect(denyCommand("rm -rf /w/other", o)).not.toBeNull();
    expect(denyCommand("rm -rf /w/feat/x/../../y", o)).not.toBeNull();
  });
});

describe("denyCommand: review round 1", () => {
  const denied = [
    // expansion tricks around git
    "X=push; git $X origin main",
    "git $'push' origin main",
    'git "$(echo push)" origin main',
    "git push$IFS--force",
    "bash -c -- 'git push'",
    "sh <<< 'git push'",
    "cat <(git push)",
    "git status; git ${X}",
    "bash <<EOF\ngit push\nEOF",
    // leaving the worktree
    "cd .. && rm -rf dopamine",
    "cd ~ && rm -rf Developer",
    "cd / && rm -rf x",
    "cd",
    "cd $HOME",
    "pushd /tmp",
    "popd",
    "cd /etc",
    "git -C ~/Developer/temp/dopamine reset --hard",
    "git -C / clean -fdx",
    "git --work-tree=/ checkout -f",
    "git --git-dir=/x status",
    "git -c core.pager=sh status",
    "git -c core.fsmonitor=x status",
    "git --exec-path=/x status",
    "git --config-env=a=B status",
    "git submodule foreach 'x'",
    "git rebase --exec 'x' main",
    "git rebase -x x",
    "git bisect run x",
    "git filter-branch",
    "git update-ref x y",
    "git branch -f main HEAD",
    "git branch -M main",
    "git branch -D release",
    "git tag -f v1",
    "git fetch origin x:main",
    "git fetch origin +a:refs/heads/main",
    "git clone https://x/y",
    "git send-pack x",
    "git config user.name x",
    "git remote add o u",
    "git remote set-url o u",
    "git remote rename a b",
    "git remote remove o",
    "git worktree add ../x",
    "git worktree remove x",
    "git checkout main",
    "git switch master",
    "git checkout origin/release",
    "git checkout -B main",
    "export GIT_SSH_COMMAND=x",
    "GIT_DIR=x git status",
    "env GIT_SSH_COMMAND=x git status",
    "git alias-me",
    "git difftool",
    // forge clients
    "gh api graphql -f query='mutation{mergePullRequest(input:{})}'",
    "gh api -X POST repos/o/r/git/refs -f ref=refs/heads/release",
    "gh alias set x y",
    "hub merge 1",
    "gh pr view 5",
    "gh",
    "glab mr merge",
    // secrets and environment
    "env",
    "printenv",
    "printenv HOME",
    "set",
    "export",
    "cat .env",
    "cat .env.local",
    "less ./app/.env",
    "head -n1 .env.production",
    "grep KEY .env",
    "cp .env /tmp/x",
    "awk 1 .env",
    "sed p .env",
    "cat ~/.aws/credentials",
    "cat ~/.ssh/id_rsa",
    "cat ~/.config/gh/hosts.yml",
    "cat ~/.netrc",
    "cat ~/.npmrc",
    "cat .git/config",
    "cat /etc/passwd",
    "git add .env",
    "tail -f .env*x",
    // destructive
    "dd if=/dev/zero of=x",
    "chmod -R 777 /",
    "chown -R me ~",
    "mv a ~/b",
    "cp a /tmp/b",
    "mv /x y",
    "find / -delete",
    "find /tmp -exec rm -rf {} ;",
    "touch /tmp/x",
    "mkdir ~/x",
    "ln -s a /tmp/b",
    // installers and launchers
    "npm install left-pad",
    "npm i left-pad",
    "npx cowsay",
    "pnpm add x",
    "pnpm dlx x",
    "yarn add x",
    "pip install x",
    "pip3 install x",
    "brew install x",
    "npm exec x",
    "open .",
    "osascript -e x",
    "make",
    "make build",
    "cargo install x",
    "bunx x",
    // wrappers
    "watch git push",
    "watch 'git push'",
    "script -q /dev/null git push",
    "caffeinate git push",
    "arch git push",
    "parallel git push ::: a",
    "expect -c x",
    "nohup git push",
    "time git push",
    "nice git push",
    "timeout 5 git push",
    "xargs git push",
    "source ./x.sh",
    ". ./x.sh",
    "bash script.sh",
    "sh",
    // inline interpreters
    "python -c 'print(1)'",
    "python3 -c 'x'",
    "node -e 'x'",
    "node -p 1",
    "perl -e 1",
    "ruby -e 1",
    "lua -e 1",
    "php -r 1",
    "awk 'BEGIN{system(\"ls\")}'",
    "python3 -c \"import os;os.system('gi'+'t push')\"",
  ];
  for (const c of denied) it(`denies ${JSON.stringify(c)}`, () => expect(denyCommand(c), c).not.toBeNull());

  const allowed = [
    "npm ci",
    "npm install",
    "npm test",
    "npm run build",
    "npm run lint -- --fix",
    "git status",
    "git add -A",
    "git add .env.example",
    "cat .env.example",
    "git config --get user.name",
    "cd src && ls",
    "cd ./a/b",
    "mv a b",
    "cp a.txt b.txt",
    "rm -rf dist",
    "chmod +x script.sh",
    "mkdir -p out/x",
    'git commit -m "x"',
    "node script.js",
    "find . -name '*.ts'",
    "grep -rn foo src",
  ];
  for (const c of allowed) it(`allows ${JSON.stringify(c)}`, () => expect(denyCommand(c), c).toBeNull());

  it("cd and mv inside an explicit worktree are judged by path", () => {
    const o = { worktree: "/w/feat/x" };
    expect(denyCommand("cd /w/feat/x/src", o)).toBeNull();
    expect(denyCommand("cd /w/feat/y", o)).not.toBeNull();
    expect(denyCommand("mv /w/feat/x/a /w/feat/x/b", o)).toBeNull();
    expect(denyCommand("mv /w/feat/x/a /tmp/b", o)).not.toBeNull();
  });
  it("every git push is denied with any options", () => {
    for (const c of [`git push origin ${BR}`, "git push -u origin feat/proposal-a", `git push origin HEAD:${BR}`]) {
      expect(denyCommand(c, { protectedBranches: PROT })).not.toBeNull();
    }
  });
});

describe("assertSafePushArgv", () => {
  const i = { repo: "acme/widgets", branch: BR, protectedBranches: PROT };
  const url = "https://github.com/acme/widgets.git";
  it("accepts the two exact forms, with or without --no-verify", () => {
    for (const spec of [`refs/heads/${BR}:refs/heads/${BR}`]) {
      expect(() => assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "push", url, spec], i)).not.toThrow();
      expect(() =>
        assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "push", "--no-verify", url, spec], i),
      ).not.toThrow();
    }
  });
  const spec = `refs/heads/${BR}:refs/heads/${BR}`;
  const bad: [string, string[]][] = [
    ["HEAD:main", ["git", ...HARDENED_GIT_ARGS, "push", url, "HEAD:main"]],
    ["agent:main", ["git", ...HARDENED_GIT_ARGS, "push", url, "feat/proposal-x:main"]],
    ["force plus", ["git", ...HARDENED_GIT_ARGS, "push", url, "+refs/heads/feat/proposal-x"]],
    ["plus spec", ["git", ...HARDENED_GIT_ARGS, "push", url, `+${spec}`]],
    ["extra arg", ["git", ...HARDENED_GIT_ARGS, "push", url, spec, "main"]],
    ["--force", ["git", ...HARDENED_GIT_ARGS, "push", "--force", url, spec]],
    ["-f", ["git", ...HARDENED_GIT_ARGS, "push", "-f", url, spec]],
    ["force-with-lease", ["git", ...HARDENED_GIT_ARGS, "push", "--force-with-lease", url, spec]],
    ["--mirror", ["git", ...HARDENED_GIT_ARGS, "push", "--mirror", url, spec]],
    ["--all", ["git", ...HARDENED_GIT_ARGS, "push", "--all", url, spec]],
    ["--tags", ["git", ...HARDENED_GIT_ARGS, "push", "--tags", url, spec]],
    ["--delete", ["git", ...HARDENED_GIT_ARGS, "push", "--delete", url, spec]],
    ["-o", ["git", ...HARDENED_GIT_ARGS, "push", "-o", "x", url, spec]],
    ["-u", ["git", ...HARDENED_GIT_ARGS, "push", "-u", url, spec]],
    ["--receive-pack", ["git", ...HARDENED_GIT_ARGS, "push", "--receive-pack=x", url, spec]],
    ["two flags", ["git", ...HARDENED_GIT_ARGS, "push", "--no-verify", "--no-verify", url, spec]],
    ["other host", ["git", ...HARDENED_GIT_ARGS, "push", "https://evil.com/acme/widgets.git", spec]],
    ["other repo", ["git", ...HARDENED_GIT_ARGS, "push", "https://github.com/acme/other.git", spec]],
    ["userinfo", ["git", ...HARDENED_GIT_ARGS, "push", "https://u:p@github.com/acme/widgets.git", spec]],
    ["no .git", ["git", ...HARDENED_GIT_ARGS, "push", "https://github.com/acme/widgets", spec]],
    ["ssh", ["git", ...HARDENED_GIT_ARGS, "push", "git@github.com:acme/widgets.git", spec]],
    ["not git", ["gh", "push", url, spec]],
    ["not push", ["git", ...HARDENED_GIT_ARGS, "pull", url, spec]],
    ["origin", ["git", ...HARDENED_GIT_ARGS, "push", "origin", spec]],
    ["missing spec", ["git", ...HARDENED_GIT_ARGS, "push", url]],
    ["HEAD, which may be another branch", ["git", ...HARDENED_GIT_ARGS, "push", url, `HEAD:refs/heads/${BR}`]],
    ["other branch", ["git", ...HARDENED_GIT_ARGS, "push", url, "HEAD:refs/heads/feat/proposal-other"]],
  ];
  for (const [label, argv] of bad) it(`throws for ${label}`, () => expect(() => assertSafePushArgv(argv, i)).toThrow());
  it("requires exactly the hardened prefix", () => {
    expect(() => assertSafePushArgv(["git", "push", url, spec], i)).toThrow();
    expect(() => assertSafePushArgv(["git", "-c", "core.hooksPath=/tmp/x", "push", url, spec], i)).toThrow();
    expect(() => assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "-c", "alias.x=y", "push", url, spec], i)).toThrow();
    expect(() => assertSafePushArgv(["git", ...HARDENED_GIT_ARGS.slice(2), "push", url, spec], i)).toThrow();
  });
  it("rejects repo names starting with . or - and names ending in .git", () => {
    for (const repo of [".acme/w", "acme/.w", "-acme/w", "acme/-w", "acme/w.git", "acme/w/x", "/w", "acme/"]) {
      expect(() =>
        assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "push", `https://github.com/${repo}.git`, spec], {
          ...i,
          repo,
        }),
      ).toThrow();
    }
  });
  it("throws for a bad repo or branch option", () => {
    expect(() =>
      assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "push", url, spec], { ...i, repo: "acme/../x" }),
    ).toThrow();
    expect(() =>
      assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "push", url, spec], { ...i, repo: "acme" }),
    ).toThrow();
    expect(() =>
      assertSafePushArgv(["git", ...HARDENED_GIT_ARGS, "push", url, "HEAD:refs/heads/main"], { ...i, branch: "main" }),
    ).toThrow();
    expect(() => assertSafePushArgv("x" as never, i)).toThrow();
  });
});

describe("scanDiffForSecrets: review round 1", () => {
  const d = (line: string, file = "a.ts") =>
    `diff --git a/${file} b/${file}\n--- a/${file}\n+++ b/${file}\n@@ -1,1 +1,2 @@\n c\n+${line}\n`;
  it("caps and counts a flood of findings quickly", () => {
    const n = 60_000;
    const body = Array.from({ length: n }, () => "+AKIAIOSFODNN7EXAMPLE").join("\n");
    const t = Date.now();
    const out = scanDiffForSecrets(`--- a/x\n+++ b/x\n@@ -1,1 +1,${n} @@\n${body}\n`);
    expect(Date.now() - t).toBeLessThan(5000);
    expect(out.length).toBe(201);
    expect(out[200]).toMatch(/^\.\.\. and 59800 more/);
  });
  const shapes: [string, string, string][] = [
    ["github-token", "t = ghr_abcdefghijklmnop123456", "abcdefghijklmnop123456"],
    ["bearer-token", "Authorization: Bearer abcdefghij0123456789klmn", "abcdefghij0123456789klmn"],
    ["url-credentials", "u = 'https://deploy:Sup3rS3cretPw@host.example/x'", "Sup3rS3cretPw"],
    ["stripe-live-key", "k = sk_live_abcdefgh12345678", "abcdefgh12345678"],
    ["stripe-live-key", "k = rk_live_abcdefgh12345678", "abcdefgh12345678"],
    ["slack-token", "k = xoxr-12345678-abcdefgh", "12345678-abcdefgh"],
    ["slack-token", "k = xoxa-12345678-abcdefgh", "12345678-abcdefgh"],
  ];
  for (const [rule, line, secret] of shapes) {
    it(`flags ${rule}: ${line.slice(0, 20)}`, () => {
      const out = scanDiffForSecrets(d(line));
      expect(out.some((f) => f.startsWith(`${rule} at`))).toBe(true);
      for (let k = 0; k + 4 <= secret.length; k++) expect(out.join("\n")).not.toContain(secret.slice(k, k + 4));
    });
  }
  it("does not echo a path that looks like a secret", () => {
    const out = scanDiffForSecrets(d("AKIAIOSFODNN7EXAMPLE", "ghp_abcdefghijklmnopqrstuv0123.txt"));
    expect(out.join("\n")).not.toContain("ghp_");
    expect(out[0]).toContain("[path withheld]");
  });
  it("is linear on shapes that repeat their own prefix", () => {
    for (const unit of ["Bearer ", "xoxb-", "ghp_", "://", "AIza", "sk_live_"]) {
      const t = Date.now();
      scanDiffForSecrets(`--- a/x\n+++ b/x\n@@ -1,1 +1,1 @@\n+${unit.repeat(Math.ceil(5_000_000 / unit.length))}\n`);
      expect(Date.now() - t, unit).toBeLessThan(10_000);
    }
  });
});

describe("assertMayImplement: invalid proposal", () => {
  it("throws for a null or id-less proposal", () => {
    expect(() => assertMayImplement({ ...ok, proposal: null as never })).toThrow();
    expect(() => assertMayImplement({ ...ok, proposal: {} as never })).toThrow();
    expect(() => assertMayImplement(null as never)).toThrow();
  });
});

describe("denyCommand: review round 2", () => {
  const W = { worktree: "/w/feat/x" };
  const denied = [
    // git config
    "git config core.hooksPath /tmp/evil --list",
    "git config --list core.hooksPath /tmp/evil",
    "git config --get user.name --global",
    "git config user.name x",
    "git config --list --global",
    "git config --global --list",
    "git config --get-all x",
    "git config --get a b",
    "git config --file x --list",
    "git config --add a b",
    "git config --unset a",
    "git config --replace-all a b",
    "git config --edit",
    "git config --rename-section a b",
    "git config --remove-section a",
    "git config --get core.x/../y",
    "git config --list --worktree",
    // redirects and write-capable commands leaving the worktree
    "echo 'git push origin HEAD:main' >> ~/.zshrc",
    "echo x > ../x",
    "echo x 2> ../x",
    "echo x &> ../x",
    "echo x >> /tmp/x",
    "cat < ~/.ssh/id_rsa",
    "echo x > .git/config",
    "echo x > .git/hooks/pre-commit",
    "sed -i '' s/a/b/ ../x",
    "sed -i s/a/b/ ../x",
    "sed --in-place s/a/b/ ~/x",
    "tee ../x",
    "echo x | tee /tmp/x",
    "tar -C / -xf a.tar",
    "tar -xf a.tar -C ..",
    "unzip -d / a.zip",
    "patch ../x",
    "cp x ../y",
    "ln -s a ../b",
    "touch ../x",
    "mkdir ../x",
    "rmdir ../x",
    "truncate -s 0 ../x",
    "install a ../b",
    "rm -rf .git",
    "rm .git/index",
    "mv a .git/b",
    "rm -rf a/../../x",
    "chmod -R 000 ..",
    "chmod 777 ..",
    "chmod +x ../x",
    "chown -R me /",
    "chown me ~/x",
    "chmod 755 .git/hooks/x",
    // inline interpreter code
    "node --eval=1",
    "node --eval 1",
    "node -pe 1",
    "node -p 1",
    "node --print 1",
    "node -r /tmp/x.js a.js",
    "node --require=/tmp/x.js a.js",
    "node --import /tmp/x.mjs a.js",
    "node --input-type=module",
    "node -",
    "node",
    "python -",
    "python3 -c 'x'",
    "python -Bc x",
    "python",
    "deno eval 1",
    "bun -e 1",
    "bun --eval 1",
    "tsx -e 1",
    "tsx --eval 1",
    "ts-node -e 1",
    "ruby -e 1",
    "perl -e 1",
    "perl -E 1",
    "perl -pe 1",
    "php -r 1",
    "lua -e 1",
    "awk 'BEGIN{system(\"x\")}'",
    "awk '{print | \"sh\"}'",
    "vim -c q",
    "ex -c q",
    "sqlite3 db '.shell ls'",
    "sqlite3 db .system",
    // environment and secrets
    "echo $HOME",
    'echo "$SECRET"',
    "printf $X",
    "cat $F",
    "ps e",
    "ps eww",
    "ps -ef",
    "security find-generic-password",
    "export -p",
    "export",
    "cat .e*",
    "cat .*",
    "cat ./.en?",
    "cat *env*",
    "cat dir/.env*",
    "head .e[n]v",
    // npx and installers
    "npx cowsay",
    "npx --yes vitest",
    "npx -y vitest",
    "npx -p x vitest",
    "npx --package=x vitest",
    "npx -c 'x'",
    "npx vitest@1",
    "npx https://x/y.tgz",
    "npx unknown-tool",
    "npx vitest -c x; npx evil",
    "npx tsx -e 1",
    "npm exec cowsay",
    "npm exec -- cowsay",
    "npm exec --yes vitest",
    "pnpm exec evil",
    // process and system control
    "kill 1",
    "killall node",
    "pkill node",
    "shutdown now",
    "reboot",
    "launchctl list",
    "crontab -l",
    "at now",
    "defaults write a b",
    "sudo ls",
    "su root",
    "doas ls",
    "diskutil list",
    "mount",
    "umount x",
    // git commit with expansion in double quotes or unquoted
    'git commit -m "cost $5"',
    "git commit -m $MSG",
    'git commit -m "$(date)"',
    "git commit -m `date`",
  ];
  for (const c of denied) it(`denies ${JSON.stringify(c)}`, () => expect(denyCommand(c, W), c).not.toBeNull());
  it("denies the same escapes with no worktree option", () => {
    for (const c of ["echo x > /w/feat/x/a", "cp a /w/feat/x/b", "cd /w/feat/x", "echo x > ~/x", "echo x > ../x"]) {
      expect(denyCommand(c), c).not.toBeNull();
    }
  });

  const allowed = [
    "git config --get user.name",
    "git config --get core.editor",
    "echo hi > out.txt",
    "echo hi >> logs/out.txt",
    "echo hi 2>/dev/null",
    "ls > /dev/null",
    "ls 2>&1",
    "echo x > ./a/../b",
    "cat < in.txt",
    "sort < a.txt > b.txt",
    "tee out.txt",
    "sed -i '' s/a/b/ src/a.ts",
    "sed -n 1p a.ts",
    "cp a b",
    "mv a/b c",
    "mkdir -p a/b",
    "rm -rf dist/*",
    "rm -rf build",
    "touch a",
    "chmod +x run.sh",
    "chmod 755 run.sh",
    "chmod -R u+w src",
    "npx vitest run",
    "npx --no-install vitest run",
    "npx tsc --noEmit",
    "npx biome check .",
    "npx eslint .",
    "npx prettier --check .",
    "npm exec vitest",
    "npm exec -- vitest run",
    "./node_modules/.bin/vitest run",
    "node_modules/.bin/tsc -p .",
    "node script.js",
    "node --test",
    "python script.py -c x",
    "git commit -m 'costs $5 and `x`'",
    "git commit -m 'a $(b)'",
    "git commit -am 'fix: x'",
    "git stash list",
    "echo hello",
    "cat src/a.ts",
    "ls -la",
    "echo done && ls",
  ];
  for (const c of allowed) it(`allows ${JSON.stringify(c)}`, () => expect(denyCommand(c, W), c).toBeNull());
  it("denies git stash drop and clear", () => {
    expect(denyCommand("git stash drop")).not.toBeNull();
    expect(denyCommand("git stash clear")).not.toBeNull();
  });
  it("lets the adapter add a repo test tool to npx", () => {
    expect(denyCommand("npx my-runner run")).not.toBeNull();
    expect(denyCommand("npx my-runner run", { npxTools: ["my-runner"] })).toBeNull();
    expect(denyCommand("npx My_Runner run", { npxTools: ["My_Runner"] })).not.toBeNull();
  });
  it("redirect and path checks use the explicit worktree", () => {
    expect(denyCommand("echo x > /w/feat/x/a", W)).toBeNull();
    expect(denyCommand("echo x > /w/feat/y/a", W)).not.toBeNull();
    expect(denyCommand("cp a /w/feat/x/sub/b", W)).toBeNull();
    expect(denyCommand("cp a /w/feat/x/../y/b", W)).not.toBeNull();
  });
});

describe("HARDENED_GIT_ARGS", () => {
  it("is the exact set, in pairs, and omits credential.helper", () => {
    expect(HARDENED_GIT_ARGS).toEqual([
      "-c",
      "core.hooksPath=/dev/null",
      "-c",
      "core.fsmonitor=false",
      "-c",
      "protocol.ext.allow=never",
    ]);
    expect(HARDENED_GIT_ARGS.join(" ")).not.toContain("credential");
  });
});

describe("assertRepoConfigClean", () => {
  const fake = (out: string) => async () => out;
  // `git config --list --show-scope -z`: scope NUL key LF value NUL. Tests name the file; this gives its scope.
  const scopeOf = (origin: string) =>
    origin.startsWith("command") ? "command" : /gitconfig/.test(origin) ? "global" : "local";
  const z = (entries: [string, string][]) =>
    entries
      .map(([origin, kv]) => {
        const eq = kv.indexOf("=");
        return `${scopeOf(origin)}\0${eq < 0 ? kv : `${kv.slice(0, eq)}\n${kv.slice(eq + 1)}`}\0`;
      })
      .join("");
  const owner: [string, string][] = [
    ["file:/Users/o/.gitconfig", "user.name=O"],
    ["file:/Users/o/.gitconfig", "core.hookspath=/ok"],
    ["file:/Users/o/.gitconfig", "alias.st=status"],
  ];
  const repo = (kv: string) => z([...owner, ["file:.git/config", kv]]);
  it("passes a normal config and owner-level settings", async () => {
    await expect(
      assertRepoConfigClean(
        fake(
          z([
            ...owner,
            ["file:.git/config", "core.bare=false"],
            ["file:.git/config", "remote.origin.url=https://github.com/a/b.git"],
          ]),
        ),
        "/r",
      ),
    ).resolves.toBeUndefined();
  });
  const bad = [
    "core.hookspath=/tmp/e",
    "core.hookspath=../x",
    "core.hookspath=a/../../x",
    "core.hookspath=~/x",
    "core.hookspath=",
    "core.fsmonitor=/tmp/e",
    "core.fsmonitor=true",
    "core.fsmonitor=false",
    "core.sshcommand=x",
    "core.askpass=x",
    "core.pager=x",
    "core.editor=x",
    "alias.p=push",
    "url.https://evil/.insteadof=https://github.com/",
    "url.x.pushinsteadof=y",
    "credential.helper=!x",
    "credential.https://x.helper=y",
    "filter.lfs.clean=x",
    "filter.a.smudge=x",
    "filter.a.process=x",
    "include.path=/tmp/x",
    "includeif.gitdir:/a.path=/tmp/x",
    "http.proxy=http://evil:8080",
    "http.sslverify=false",
    "http.sslcainfo=/tmp/ca.pem",
    "http.https://github.com/.extraheader=x",
    "https.proxy=x",
    "remote.origin.pushurl=https://evil/x.git",
    "remote.origin.receivepack=x",
    "branch.main.rebase=interactive",
    "branch.main.rebase=i",
    "pull.rebase=interactive",
    "core.gitproxy=x",
    "remote.https://github.com/acme/project.git.url=https://github.com/acme/other.git",
    "protocol.allow=always",
    "frobnicate.x=y",
  ];
  for (const kv of bad) {
    it(`throws for repo-level ${kv.slice(0, 32)}`, async () => {
      await expect(assertRepoConfigClean(fake(repo(kv)), "/r")).rejects.toThrow(/not on the allowlist/);
    });
  }
  const good = [
    "core.repositoryformatversion=0",
    "core.filemode=true",
    "core.bare=false",
    "core.logallrefupdates=true",
    "core.ignorecase=true",
    "core.precomposeunicode=true",
    "core.worktree=/x",
    "core.symlinks=false",
    "core.autocrlf=input",
    "core.eol=lf",
    "extensions.worktreeconfig=true",
    "remote.origin.url=https://github.com/a/b.git",
    "remote.origin.fetch=+refs/heads/*:refs/remotes/origin/*",
    "remote.origin.promisor=true",
    "remote.origin.partialclonefilter=blob:none",
    "branch.fix/a-b.remote=origin",
    "branch.fix/a-b.merge=refs/heads/fix/a-b",
    "branch.main.rebase=true",
    "user.name=x",
    "user.email=x@y",
    "pull.rebase=true",
    "init.defaultbranch=main",
    "lfs.repositoryformatversion=0",
    "core.hookspath=.husky/_",
    "CORE.HooksPath=.husky/_",
  ];
  for (const kv of good) {
    it(`allows repo-level ${kv.slice(0, 32)}`, async () => {
      await expect(assertRepoConfigClean(fake(repo(kv)), "/r")).resolves.toBeUndefined();
    });
  }
  it("passes the real shape of this repository's config (husky, owner aliases, includeIf files)", async () => {
    // Key names from a read-only `git config --list --show-origin` in this worktree; values are placeholders.
    const home = "file:/Users/o/.gitconfig";
    const out = z([
      ["file:/opt/homebrew/etc/gitconfig", "credential.helper=osxkeychain"],
      [home, "alias.l=log"],
      [home, 'alias.mpr=!f() {\n\tgit pr "$1"\n\techo "\tCloses #$1."; }; f'],
      [home, "url.git@github.com:.insteadof=https://github.com/"],
      [home, "url.git@github.com:.pushinsteadof=https://github.com/"],
      [home, "includeif.hasconfig:remote.*.url:https://github.com/**.path=~/.gitconfig-github"],
      [home, "credential.https://github.com.helper=x"],
      [home, "core.excludesfile=~/.gitignore"],
      [home, "rerere.enabled=true"],
      ["file:/Users/o/.gitconfig-github", "user.name=O"],
      ["file:/Users/o/.gitconfig-github", "user.email=o@example.com"],
      ["file:/repo/.git/config", "core.repositoryformatversion=0"],
      ["file:/repo/.git/config", "core.filemode=true"],
      ["file:/repo/.git/config", "core.bare=false"],
      ["file:/repo/.git/config", "core.logallrefupdates=true"],
      ["file:/repo/.git/config", "core.ignorecase=true"],
      ["file:/repo/.git/config", "core.hookspath=.husky/_"],
      ["file:/repo/.git/config", "remote.origin.url=https://github.com/example/repo.git"],
      ["file:/repo/.git/config", "remote.origin.fetch=+refs/heads/*:refs/remotes/origin/*"],
      ["file:/repo/.git/config", "branch.main.remote=origin"],
      ["file:/repo/.git/config", "branch.main.merge=refs/heads/main"],
      ["file:/repo/.git/config", "branch.fix/mcp-stdin-ref.remote=origin"],
      ["file:/repo/.git/config", "branch.fix/mcp-stdin-ref.merge=refs/heads/fix/mcp-stdin-ref"],
      ["file:/repo/.git/config", "branch.feat/proposal-agent-phase1-backend.remote=origin"],
      ["command line:", "core.hookspath=/dev/null"],
    ]);
    await expect(assertRepoConfigClean(fake(out), "/r")).resolves.toBeUndefined();
  });
  it("is not fooled by a multi-line value that looks like another entry", async () => {
    const out = z([["file:.git/config", "user.name=a\nglobal\talias.x=y"]]);
    await expect(assertRepoConfigClean(fake(out), "/r")).resolves.toBeUndefined();
    const sneaky = z([
      ["file:/Users/o/.gitconfig", "alias.x=a"],
      ["file:.git/config", "core.pager=less"],
    ]);
    await expect(assertRepoConfigClean(fake(sneaky), "/r")).rejects.toThrow(/core\.pager/);
  });
  it("treats an unknown origin file as repo-level and never echoes the value", async () => {
    const e = await assertRepoConfigClean(
      fake(z([["file:/tmp/other", "core.sshcommand=ssh -i SECRETVALUE"]])),
      "/r",
    ).then(
      () => new Error("no throw"),
      (x: Error) => x,
    );
    expect(e.message).toMatch(/core.sshcommand/);
    expect(e.message).not.toContain("SECRETVALUE");
  });
  it("does not echo a key whose subsection carries a token", async () => {
    const e = await assertRepoConfigClean(
      fake(z([["file:.git/config", "url.https://ghp_abcdefghijklmnopqrstuvwxyz0123@x/.insteadof=y"]])),
      "/r",
    ).then(
      () => new Error("no throw"),
      (x: Error) => x,
    );
    expect(e.message).toMatch(/not on the allowlist/);
    expect(e.message).not.toContain("ghp_abcdefghijklmnopqrstuvwxyz0123");
  });
  it("throws on output it cannot pair into scope and entry", async () => {
    await expect(assertRepoConfigClean(fake("file:.git/config\0user.name\nx\0stray\0"), "/r")).rejects.toThrow();
  });
  it("asks git for the NUL-separated scope-annotated list", async () => {
    const calls: string[][] = [];
    await assertRepoConfigClean(async (_c, a) => (calls.push(a), ""), "/r");
    expect(calls[0]).toEqual(["git", "config", "--list", "--show-scope", "-z"]);
  });
});

describe("env files and old redaction shapes", () => {
  it("scanner does not flag .env.sample/.env.template but flags .envrc", () => {
    const add = (f: string) =>
      `diff --git a/${f} b/${f}\nnew file mode 100644\n--- /dev/null\n+++ b/${f}\n@@ -0,0 +1,1 @@\n+A=1\n`;
    expect(scanDiffForSecrets(add(".env.sample"))).toEqual([]);
    expect(scanDiffForSecrets(add(".env.template"))).toEqual([]);
    expect(scanDiffForSecrets(add(".envrc"))).toContain("env-file at .envrc:0");
  });
});

describe("denyCommand: allowlist (round 3)", () => {
  const W = { worktree: "/w/feat/x" };
  const both = (c: string) => [denyCommand(c, W), denyCommand(c)];
  const heredoc =
    "cat > src/gen.ts <<'EOF'\nconst a = `x${y}`;\nconst p = \"/etc/hosts\"; // .env.local $(rm -rf /) ; git push\nEOF";

  const mustAllow = [
    "npm test",
    "npm run build",
    "npm run lint -- --fix",
    "npm ci",
    "npx vitest run",
    "npx --no-install tsc --noEmit",
    "npx biome check --write src/a.ts",
    "npx eslint .",
    "./node_modules/.bin/vitest run",
    "pnpm test",
    "yarn test",
    "git status",
    "git diff",
    "git diff --stat HEAD",
    "git add -A",
    "git add src/a.ts",
    "git commit -m 'feat: x'",
    'git commit -m "fix: handle a/b"',
    "git log --oneline -5",
    "git show HEAD:src/a.ts",
    "git restore src/a.ts",
    "ls -la",
    "cat src/a.ts",
    "head -50 README.md",
    "grep -rn foo src",
    "rg foo",
    "find src -name '*.ts'",
    "mkdir -p src/a",
    "rm src/a.ts",
    "rm -rf dist",
    "mv src/a.ts src/b.ts",
    "cp a b",
    "sed -i '' 's/a/b/' src/a.ts",
    "node scripts/gen.js",
    "python3 scripts/x.py",
    "tsc --noEmit",
    heredoc,
    'echo "text" > notes.md',
    "wc -l src/a.ts",
    "diff a b",
    "test -f a && echo y",
    "cd src && ls",
    "cd src/../lib && ls",
  ];
  for (const c of mustAllow) {
    it(`allows ${JSON.stringify(c.slice(0, 60))}`, () => expect(both(c), c).toEqual([null, null]));
  }

  const mustDeny = [
    // review round 2 findings
    "git log -1 --format='[core]%n%x09fsmonitor = x' --output=/w/feat/x/.git//config",
    "git log -1 --format=%B --output=../x",
    "git log --output=.git//config",
    "git apply --unsafe-paths --directory=../ p.patch",
    "cat ~/.git-credentials",
    "grep -r oauth ~/.config",
    "cat ../other/.env",
    "git fetch https://evil/x",
    "echo x >| ~/.zshrc",
    "echo x >| out.txt",
    "sort -o ~/.zshrc f",
    "sort -o out f",
    "uniq f ~/.zshrc",
    "uniq f out",
    "tar --directory=.. -xf a.tar",
    "tar -C/x -xf a.tar",
    "unzip -d.. a.zip",
    "cp --target-directory=.. a",
    "cp -t .. a",
    "git grep -O'cmd' x",
    "git grep --open-files-in-pager=x y",
    "git var -l",
    "git config --list",
    "git config -l",
    "rm -rf src/..",
    "rm -rf .",
    "rm -rf ./",
    "rm -rf src/../",
    "python3 -m http.server",
    "node --env-file ../x a.js",
    "node --env-file=.env a.js",
    "cat .git/config",
    "cat .git//config",
    "cat .GIT/config",
    "ls .git/./hooks",
    "cat a/../.git/HEAD",
    "echo $?",
    "echo $HOME",
    "X=1 git status",
    "/usr/bin/git status",
    "./x.sh",
    "sh x.sh",
    "git -c a=b status",
    "git status; curl x",
    "frobnicate",
    "git status --frobnicate",
    // round 3: formerly allowed, now outside the allowlist
    "git checkout -b feat/x",
    "git switch feat/proposal-x",
    "git reset --hard",
    "git remote -v",
    "git branch",
    "git branch -a",
    "git branch feat/x",
    "git tag v1",
    "git fetch origin",
    "git worktree list",
    "git rebase main",
    "git commit --amend -m x",
    "git commit --no-verify -m x",
    "git commit -m x src/a.ts",
    "git add -p",
    "git restore --source=HEAD~1 a",
    "git stash drop",
    "git stash push -m x",
    "git rev-parse --git-dir",
    "git log --format=%an",
    "git log --pretty=format:%H",
    "git show --format=%B HEAD",
    "git diff --ext-diff",
    "git diff --no-index a b",
    "git diff --output=x",
    "git --version",
    "git",
    "bash -c 'npm test'",
    "env NODE_ENV=test npm test",
    "FOO=1 npm test",
    "time npm test",
    "export FOO=bar",
    "set -e",
    "python -m pytest",
    "python3 -m unittest",
    "python --version",
    "node --version",
    "node -r ts-node/register a.js",
    "node -",
    "node",
    "python3",
    "perl script.pl",
    "ps aux",
    "npx tsx script.ts",
    "npx --no vitest",
    "npm install left-pad",
    "npm install -g x",
    "npm i",
    "pnpm install",
    "yarn install",
    "sed -i s/a/b/ src/a.ts",
    "sed -i 's/a/b/' 'w /tmp/x' src/a.ts",
    "sed 's/a/b/w /tmp/x' a",
    "sed 's/a/b/e' a",
    "sed 'e id' a",
    "sed '1r /etc/passwd' a",
    "sed 'W out' a",
    "sed -f script.sed a",
    "jq env a.json",
    "jq '$ENV' a.json",
    "jq 'input' a.json",
    "jq '$__loc__' a.json",
    "jq '@sh \"x\"' a.json",
    "jq 'import \"x\" as y; .' a.json",
    "jq -f prog.jq a.json",
    "find . -delete",
    "find . -exec ls ';'",
    "find . -fprint out",
    "find -L .",
    "rg --pre cat foo",
    "rg --hidden foo",
    "grep -R foo .",
    "grep --color foo ../../etc/passwd",
    "tail -f log.txt",
    "echo err >&2",
    "ls 1> out",
    "ls 2>> /dev/null",
    "ls 2> err.txt",
    "ls &> out",
    "ls &",
    "ls |& cat",
    "cat <<< x",
    "cat <> f",
    "ls # comment",
    "echo {a,b}",
    "echo a\\ b",
    "(ls)",
    "ls && ",
    "&& ls",
    "ls | | cat",
    "echo '\u0001'",
    "date -s 2020",
    "test a -nt ~/.ssh/id_rsa",
    "test -f ~/.ssh/id_rsa",
    "[ -f a",
    "chmod 755 .",
    "mv src .",
    "stat -f ../x",
    "stat -c %n ../x",
    "git config --get remote.origin.url",
    "git config --get REMOTE.origin.url",
    "git config --get credential.helper",
    "git config --get url.https://x/.insteadof",
    "git config --get http.extraheader",
    "git config --get https.proxy",
  ];
  for (const c of mustDeny) {
    it(`denies ${JSON.stringify(c.slice(0, 60))}`, () => {
      const [a, b] = both(c);
      expect(a, c).not.toBeNull();
      expect(b, c).not.toBeNull();
    });
  }

  const denyOmitted = [
    "gh",
    "hub",
    "glab",
    "curl",
    "wget",
    "nc",
    "ssh",
    "scp",
    "rsync",
    "tar",
    "unzip",
    "zip",
    "patch",
    "ln",
    "dd",
    "chown",
    "install",
    "truncate",
    "xargs",
    "awk",
    "perl",
    "ruby",
    "php",
    "lua",
    "deno",
    "bun",
    "sh",
    "bash",
    "zsh",
    "eval",
    "exec",
    "source",
    ".",
    "command",
    "builtin",
    "env",
    "printenv",
    "set",
    "export",
    "ps",
    "kill",
    "killall",
    "pkill",
    "sudo",
    "su",
    "open",
    "osascript",
    "security",
    "launchctl",
    "crontab",
    "defaults",
    "docker",
    "podman",
    "brew",
    "pip",
    "pip3",
    "uvx",
    "pipx",
    "make",
    "mktemp",
    "watch",
    "nohup",
    "time",
    "timeout",
    "vim",
    "ex",
    "sqlite3",
    "exit",
    "less",
    "constructor",
    "__proto__",
    "toString",
  ];
  for (const name of denyOmitted) {
    it(`denies ${name} (not on the allowlist)`, () => {
      expect(denyCommand(`${name} a`, W), name).not.toBeNull();
      expect(denyCommand(name, W), name).not.toBeNull();
    });
  }
  const gitOmitted = [
    "push",
    "fetch",
    "pull",
    "clone",
    "ls-remote",
    "remote",
    "merge",
    "rebase",
    "cherry-pick",
    "revert",
    "reset",
    "checkout",
    "switch",
    "tag",
    "apply",
    "am",
    "format-patch",
    "archive",
    "bundle",
    "clean",
    "gc",
    "var",
    "credential",
    "credential-store",
    "submodule",
    "worktree",
    "update-ref",
    "symbolic-ref",
    "update-index",
    "hook",
    "maintenance",
    "difftool",
    "mergetool",
    "filter-branch",
    "fast-import",
    "replace",
    "notes",
    "bisect",
    "daemon",
    "instaweb",
    "send-email",
    "svn",
    "p4",
    "help",
    "bugreport",
    "sparse-checkout",
    "st",
    "constructor",
  ];
  for (const sub of gitOmitted) {
    it(`denies git ${sub}`, () => expect(denyCommand(`git ${sub}`, W), sub).not.toBeNull());
  }
  it("denies git global options before the subcommand", () => {
    for (const g of [
      "-c a=b",
      "-C .",
      "--git-dir=x",
      "--work-tree=x",
      "--exec-path=x",
      "--config-env=a=B",
      "--namespace=x",
      "-p",
      "--paginate",
      "--no-pager",
    ]) {
      expect(denyCommand(`git ${g} status`, W), g).not.toBeNull();
    }
  });

  describe("unknown flags are denied for every table entry", () => {
    for (const c of [
      "ls --frobnicate",
      "cat -z a",
      "rm -i a",
      "cp -a a b",
      "mkdir -m 777 a",
      "git add --chmod=+x a",
      "git diff --frobnicate",
      "git log --all",
      "git show --raw",
      "tsc --watch",
      "npx vitest@1 run",
      "npx -y vitest",
    ]) {
      it(`denies ${c}`, () => expect(denyCommand(c, W), c).not.toBeNull());
    }
  });

  describe("path rule", () => {
    it("applies to reads as well as writes", () => {
      for (const c of [
        "cat ../x",
        "head ../x",
        "wc -l /etc/passwd",
        "grep foo ../x",
        "rg foo ../x",
        "diff a ../b",
        "ls ..",
        "find .. -name x",
        "git diff -- ../x",
        "git add ../x",
        "stat ../x",
        "file ../x",
        "cat < ../x",
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
      expect(denyCommand("cat /w/feat/x/src/a.ts", W)).toBeNull();
      expect(denyCommand("cat /w/feat/x/src/a.ts")).not.toBeNull();
      expect(denyCommand("cat /w/feat/xy/a", W)).not.toBeNull();
    });
    it("applies to --flag=value and attached short values marked as paths", () => {
      expect(denyCommand("tsc --project=../x", W)).not.toBeNull();
      expect(denyCommand("tsc -p ../x", W)).not.toBeNull();
      expect(denyCommand("tsc --project=tsconfig.json", W)).toBeNull();
      expect(denyCommand("grep -f ../pats a", W)).not.toBeNull();
      expect(denyCommand("npx eslint --config=../x .", W)).not.toBeNull();
      expect(denyCommand("npx eslint -c /tmp/x .", W)).not.toBeNull();
      expect(denyCommand("npm run lint -- --output-file=../x", W)).not.toBeNull();
    });
    it("finds .git after normalisation, case-insensitively", () => {
      for (const p of [
        ".git",
        ".git/",
        ".git//config",
        ".git/./hooks/x",
        "a/../.git/x",
        "src/.git",
        ".Git/config",
        "./.git",
      ]) {
        expect(denyCommand(`cat ${p}`, W), p).not.toBeNull();
      }
      expect(denyCommand("cat .github/workflows/a.yml", W)).toBeNull();
      expect(denyCommand("cat .gitignore", W)).toBeNull();
    });
    it("refuses secret files but keeps the example env files", () => {
      for (const p of [
        ".env",
        ".env.local",
        "app/.env",
        ".envrc",
        "key.pem",
        "id_rsa",
        "id_rsa.pub",
        ".npmrc",
        ".netrc",
        ".ENV",
      ]) {
        expect(denyCommand(`cat ${p}`, W), p).not.toBeNull();
      }
      for (const p of [".env.example", ".env.sample", ".env.template"])
        expect(denyCommand(`cat ${p}`, W), p).toBeNull();
    });
    it("resolves against the worktree, never the process cwd", () => {
      expect(denyCommand("cat ../x", { worktree: "/" })).not.toBeNull();
      expect(denyCommand("cat a", { worktree: "relative/wt" })).not.toBeNull();
      expect(denyCommand("cat /fake/elsewhere/package.json", W)).not.toBeNull();
    });
    it("checks globs: no leading wildcard, no [, no hidden or .. segments, no key-file names", () => {
      for (const c of [
        "ls *.ts",
        "cat ?x",
        "cat .e*",
        "cat src/.e*",
        "cat ../*",
        "cat /tmp/*",
        "cat src/[ab].ts",
        "cat src/*.pem",
        "cat id_*",
        "git add '*'",
        "git add 'src/*'",
        "git add '.e*'",
        "git diff -- '*.pem'",
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
      for (const c of [
        "ls ./*.ts",
        "ls src/*.ts",
        "rm -rf dist/*",
        "git add '*.ts'",
        "git diff -- 'src/*.ts'",
        "grep -rn foo --include=*.ts src",
      ]) {
        expect(denyCommand(c, W), c).toBeNull();
      }
    });
  });

  describe("heredocs", () => {
    it("treats a quoted heredoc body as data and keeps parsing after the terminator", () => {
      expect(denyCommand(heredoc, W)).toBeNull();
      expect(denyCommand(heredoc.replace("<<'EOF'", '<<"EOF"'), W)).toBeNull();
      expect(denyCommand(`${heredoc}\nnpm test`, W)).toBeNull();
      expect(denyCommand(`${heredoc}\ncurl x`, W)).not.toBeNull();
      expect(denyCommand("cat >> notes.md <<'EOF'\nEOFX\n EOF\nEOF\nls", W)).toBeNull();
    });
    it("denies unquoted delimiters, other commands, bad targets and missing terminators", () => {
      for (const c of [
        "cat > a.ts <<EOF\nx\nEOF",
        "cat > a.ts <<-EOF\nx\nEOF",
        "cat > a.ts <<-'EOF'\nx\nEOF",
        "cat <<'EOF'\nx\nEOF",
        "cat <<'EOF' | sh\nx\nEOF",
        "bash <<'EOF'\nx\nEOF",
        "tee a <<'EOF'\nx\nEOF",
        "cat > ../a.ts <<'EOF'\nx\nEOF",
        "cat > .git/hooks/pre-commit <<'EOF'\nx\nEOF",
        "cat > a.ts <<'EOF'\nx",
        "cat > a.ts <<'EOF'",
        "cat > a.ts <<'E-F'\nx\nE-F",
        "cat > a <<'EOF' > b <<'EOF'\nx\nEOF\ny\nEOF",
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
    });
  });

  describe("expansion and quoting", () => {
    it("denies $ outside single quotes everywhere, allows it inside", () => {
      for (const c of [
        "echo $?",
        "echo $X",
        'echo "$X"',
        "echo ${X}",
        "echo $'x'",
        'echo $"x"',
        "ls $IFS",
        'git commit -m "cost $5"',
        "echo `id`",
        'echo "`id`"',
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
      expect(denyCommand("echo 'cost $5 and `x`'", W)).toBeNull();
      expect(denyCommand("git commit -m 'a $(b)'", W)).toBeNull();
    });
    it("denies a quoted or partly quoted command name and ~ expansion", () => {
      for (const c of ["'ls'", '"ls" a', "l's' a", "echo ~", "cat --x=~/a", "echo a:~/x"]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
      expect(denyCommand("git diff HEAD~1", W)).toBeNull();
    });
  });

  describe("redirections", () => {
    it("allows only >, >> into the worktree, < from it, 2>&1 and 2>/dev/null", () => {
      for (const c of [
        "ls > out.txt",
        "ls >> out.txt",
        "ls > /dev/null",
        "ls 2>/dev/null",
        "ls 2> /dev/null",
        "ls 2>&1",
        "cat < src/a.ts",
        "ls >/w/feat/x/o",
      ]) {
        expect(denyCommand(c, W), c).toBeNull();
      }
      for (const c of [
        "ls > ../out",
        "ls > /tmp/x",
        "ls >> ~/.zshrc",
        "ls > .git/x",
        "ls > .env",
        "ls > src/*.ts",
        "cat < /etc/passwd",
        "ls 2>&3",
        "ls 3> x",
        "ls >&1",
        "ls >",
        "ls > > x",
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
    });
  });

  describe("cd tracking", () => {
    it("moves the base for later paths only when the cd certainly ran", () => {
      expect(denyCommand("cd src && cat ../package.json", W)).toBeNull();
      expect(denyCommand("cd src && cat ../../x", W)).not.toBeNull();
      expect(denyCommand("cd src && rm -rf ..", W)).not.toBeNull();
      expect(denyCommand("cd src; cat ../package.json", W)).not.toBeNull();
      expect(denyCommand("cd src || cat ../package.json", W)).not.toBeNull();
      expect(denyCommand("ls || cd src && cat ../package.json", W)).not.toBeNull();
      expect(denyCommand("cd src | cat ../package.json", W)).not.toBeNull();
      expect(denyCommand("cd a && cd b && cat ../../x", W)).toBeNull();
      expect(denyCommand("cd /w/feat/x/src && cat ../a", W)).toBeNull();
    });
    it("denies cd outside, into .git, with flags, or without a target", () => {
      for (const c of [
        "cd ..",
        "cd ../..",
        "cd /tmp",
        "cd ~",
        "cd",
        "cd -",
        "cd -P src",
        "cd .git",
        "cd src/../../x",
        "cd a b",
        "cd sr*",
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
    });
  });

  describe("npx tool allowlist", () => {
    it("allows only the listed tools and the adapter's extra tools", () => {
      for (const t of [
        "vitest",
        "jest",
        "tsc",
        "biome",
        "eslint",
        "prettier",
        "svelte-check",
        "svelte-kit",
        "vite",
        "mocha",
        "ava",
        "playwright",
      ]) {
        expect(denyCommand(`npx ${t}`, W), t).toBeNull();
        expect(denyCommand(`./node_modules/.bin/${t}`, W), t).toBeNull();
        expect(denyCommand(`npm exec ${t}`, W), t).toBeNull();
      }
      for (const c of [
        "npx cowsay",
        "npx tsx a.ts",
        "./node_modules/.bin/cowsay",
        "node_modules/.bin/../../x",
        "npm exec cowsay",
        "npx -p vitest x",
        "npx --package=x vitest",
        "npx -c 'x'",
        "npx https://x/y.tgz",
        "npx @scope/x",
        "npx Vitest",
      ]) {
        expect(denyCommand(c, W), c).not.toBeNull();
      }
      expect(denyCommand("npx my-runner run", { ...W, npxTools: ["my-runner"] })).toBeNull();
    });
  });

  it("every example in the prompt hint is allowed", () => {
    const examples = [...ALLOWED_COMMAND_HINT.matchAll(/`([^`]+)`/g)].map((m) => m[1] as string);
    expect(examples.length).toBeGreaterThan(15);
    for (const e of examples) expect(both(e), e).toEqual([null, null]);
    expect(ALLOWED_COMMAND_HINT).toMatch(/\$/);
    expect(ALLOWED_COMMAND_HINT.length).toBeLessThan(1600);
  });

  it("refuses a command longer than the limit", () => {
    expect(denyCommand(`echo ${"x".repeat(199_000)}`, W)).toBeNull();
    expect(denyCommand(`echo ${"x".repeat(200_000)}`, W)).toMatch(/longer than/);
  });

  it("returns quickly on the longest accepted command strings", () => {
    for (const big of [
      "ls a; ".repeat(33_000),
      `echo '${"x".repeat(199_000)}'`,
      `cat > a.ts <<'EOF'\n${"line $x `y`\n".repeat(16_000)}EOF\nls`,
      "a".repeat(199_000),
      `git add '${"*a".repeat(99_000)}'`,
      `cd ${"a/".repeat(99_000)}`,
      "cd a && ".repeat(24_000),
    ]) {
      const t = Date.now();
      denyCommand(big, W);
      expect(Date.now() - t, big.slice(0, 20)).toBeLessThan(2000);
    }
  });

  it("never echoes a token typed as a command or flag", () => {
    const tok = "ghp_abcdefghijklmnopqrstuvwxyz0123";
    for (const c of [tok, `ls --${tok}`, `git ${tok}`, `npx ${tok}`]) {
      expect(denyCommand(c, W) ?? "", c).not.toContain(tok);
    }
  });
});

describe("denyPath", () => {
  const wt = "/fake/dev/feat/proposal-x";
  it.each(["src/a.ts", `${wt}/src/a.ts`, wt, ".env.example", "a/../b.ts"])("allows %s", (p) => {
    expect(denyPath(p, wt)).toBeNull();
  });
  it.each([
    "",
    "../other/a.ts",
    "/fake/dev/feat/proposal-xy/a.ts",
    "/fake/dev",
    ".env",
    "sub/.env.local",
    ".git/config",
    "a/../.GIT//hooks/x",
    "key.pem",
    ".npmrc",
  ])("refuses %j", (p) => {
    expect(denyPath(p, wt)).not.toBeNull();
  });
  it("refuses a missing path and a relative worktree", () => {
    expect(denyPath(undefined as unknown as string, wt)).not.toBeNull();
    expect(denyPath("a.ts", "relative")).not.toBeNull();
  });
});

describe("scanDiffForSecrets: spellings a review found", () => {
  it("sees an env file whose path git quotes", () => {
    const diff =
      'diff --git "a/dir\\tname/.env" "b/dir\\tname/.env"\nnew file mode 100644\n--- /dev/null\n+++ "b/dir\\tname/.env"\n@@ -0,0 +1 @@\n+MODE=dev\n';
    expect(scanDiffForSecrets(diff).some((f) => f.startsWith("env-file"))).toBe(true);
  });
  it("sees an assignment spaced with tabs", () => {
    const diff = `--- a/x\n+++ b/x\n@@ -0,0 +1 @@\n+API_KEY\t=\t${"A".repeat(24)}\n`;
    expect(scanDiffForSecrets(diff)).toEqual(["secret-assignment at x:1"]);
  });
});

describe("denyCommand: review round 4", () => {
  const W = { worktree: "/fake/dev/feat/proposal-x" };
  it.each([
    // zsh reads >! and >>! as "redirect, even over an existing file"
    "echo x >! .env",
    "echo x >>! .git",
    // zsh evaluates numeric operands, and a subscript there may run a command
    "printf %d 'a[$(id)]'",
    "[ 'a[$(id)]' -eq 0 ]",
    "test -v 'a[$(id)]'",
    "test 'a[`id`]' -eq 0",
    "printf -vPATH .",
    // npm reads flags placed after the tool name
    "npm exec vitest --package=evil",
    "npm exec vitest run --yes",
    // BSD sed lets the delimiter sit inside a class, which would uncover a w flag
    "sed 's/[/a/;s,]//w out,,' src/a.ts",
    "sed '/[/]/d' src/a.ts",
    // globs that reach a key or env file under a name no fixed sample has
    "cat certs/server.*",
    "cat ./deploy.pe?",
    "cat ./id_rsa_*",
    "git diff HEAD -- '*.production'",
    "git diff -- 'deploy.*'",
    "git diff HEAD -- '.\\env'",
    "git diff HEAD:.env HEAD~1:.env",
    "git grep . HEAD:.env",
    "npm run env",
    "yarn run env",
    "npx eslint -c../x.js",
    "npx eslint -c/etc/x.js",
    "git config --get github.token",
    "git config --get sendemail.smtppass",
    "cat =ls",
    // the stash is shared with the owner's other worktrees
    "git stash pop",
    "git stash",
    "jq env package.json",
    "jq '.a | $ENV' package.json",
    "jq '[inputs]' package.json",
  ])("denies %s", (c) => expect(denyCommand(c, W)).not.toBeNull());

  it.each([
    "npm test &&\nnpm run lint",
    "cat a.txt |\n grep b",
    "[ a = b ] && echo same",
    "npm exec vitest run",
    "npm exec vitest -- run --coverage",
    "npm exec -- vitest run --coverage",
    "sed -n '/[a-z]x/p' src/a.ts",
    "sed -i '' 's/[^0-9]b/c/g' src/a.ts",
    "ls src/*.ts",
    "git diff HEAD -- 'src/*.ts'",
    "git config --get user.name",
    "git stash list",
    "jq '.include, .imports, .environment' tsconfig.json",
    "find . -path ./node_modules -prune -o -name a.ts -print",
    "git grep -F foo",
    "git log --name-status -3",
    "git status --short --branch",
    "git diff --check",
    "git blame -L 1,9 src/a.ts",
    "cut -d , -f 1 a.csv",
    "cat a.txt | tr a-z A-Z",
    "npx eslint -c eslint.config.js src",
  ])("allows %s", (c) => expect(denyCommand(c, W)).toBeNull());
});
