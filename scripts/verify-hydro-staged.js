const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const siteRoot = path.resolve(__dirname, "..");
const guardedPaths = [
  "assets/workbench-data.js",
  "companies.html",
  "data/hydro-company-weekly-source.csv",
];

function git(args) {
  return spawnSync("git", args, { cwd: siteRoot, encoding: null, maxBuffer: 16 * 1024 * 1024 });
}

function normalizeText(buffer) {
  return buffer.toString("utf8").replace(/\r\n/g, "\n");
}

for (const relativePath of guardedPaths) {
  const stagedDiff = git(["diff", "--cached", "--quiet", "--", relativePath]);
  if (stagedDiff.status === 0) continue;
  const staged = git(["show", `:${relativePath}`]);
  if (staged.status !== 0) throw new Error(`Guarded hydro file is staged for deletion or missing: ${relativePath}`);
  const worktreePath = path.join(siteRoot, ...relativePath.split("/"));
  if (!fs.existsSync(worktreePath)) throw new Error(`Guarded hydro file deleted from working tree: ${relativePath}`);
  const worktree = fs.readFileSync(worktreePath);
  if (normalizeText(staged.stdout) !== normalizeText(worktree)) {
    throw new Error(`${relativePath}: staged content differs from the verified working tree; regenerate, stage all hydro outputs together, and retry`);
  }
}

console.log(JSON.stringify({ status: "staged hydro files match verified working tree" }));
