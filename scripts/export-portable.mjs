
import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const outputOption = args.findIndex((arg) => arg === "-o" || arg === "--outdir");
const outputName = outputOption === -1 ? "out" : args[outputOption + 1];
if (!outputName || !/^out(?:-[\w-]+)?$/.test(outputName)) {
  throw new Error("Choose an output folder named out or out-<name>.");
}
if (outputOption !== -1) args.splice(outputOption, 2);
const output = path.join(root, outputName);
const work = await fs.mkdtemp(path.join(root, ".portable-export-"));
if (path.dirname(work) !== path.resolve(root)) throw new Error("Unexpected staging directory");
const backup = path.join(work, "previous");
const raw = path.join(work, "raw");
const nextBuild = path.join(work, "next");
const portable = path.join(work, "portable");
const next = require.resolve("next/dist/bin/next");
const convert = fileURLToPath(new URL("./make-chatvrm-portable.mjs", import.meta.url));
const options = {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    BASE_PATH: "/__chatvrm_export__",
    CHATRVM_EXPORT_BUILD: path.relative(root, nextBuild),
  },
};

let preserveBackup = false;
try {
  await fs.mkdir(path.join(nextBuild, "server", "pages", "api"), { recursive: true });
  execFileSync(process.execPath, [next, "build"], options);
  execFileSync(process.execPath, [next, "export", ...args, "-o", raw], options);
  execFileSync(process.execPath, [convert, raw, portable], options);

  try {
    await fs.rename(output, backup);
    preserveBackup = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  try {
    await fs.rename(portable, output);
  } catch (error) {
    if (preserveBackup) {
      await fs.rename(backup, output);
      preserveBackup = false;
    }
    throw error;
  }
  preserveBackup = false;
  console.log("Static ChatVRM export: " + output);
} finally {
  if (!preserveBackup) {
    await fs.rm(work, { recursive: true, force: true });
  } else {
    console.error("Previous export preserved at " + backup);
  }
}

