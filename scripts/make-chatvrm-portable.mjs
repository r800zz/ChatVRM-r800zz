
import fs from "node:fs/promises";
import path from "node:path";

const [sourceArg, targetArg] = process.argv.slice(2);
if (!sourceArg || !targetArg) {
  throw new Error("Usage: node make-chatvrm-portable.mjs <Next export directory> <new destination>");
}
const source = path.resolve(sourceArg);
const target = path.resolve(targetArg);
if (target === source || target.startsWith(source + path.sep)) {
  throw new Error("Choose a new destination outside the source directory.");
}

const bootData = /(<script\b[^>]*\bid="__NEXT_DATA__"[^>]*>)([\s\S]*?)(<\/script>)/;
const index = await fs.readFile(path.join(source, "index.html"), "utf8");
const indexData = JSON.parse(index.match(bootData)?.[2] ?? "null");
const prefix = indexData?.assetPrefix;
if (typeof prefix !== "string" || !/^\/[\w./-]+$/.test(prefix) || prefix.endsWith("/")) {
  throw new Error("Build the source export with a nonempty BASE_PATH, e.g. /ChatVRMp.");
}

await fs.mkdir(target);
await fs.cp(source, target, { recursive: true });

async function listFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(file));
    else if (entry.isFile()) files.push(file);
  }
  return files;
}

const pages = await listFiles(target);
const baseVariable = "__chatVrmDeploymentPath";
for (const file of pages) {
  const name = path.relative(target, file);
  if (name.endsWith(".html")) {
    const depth = path.relative(target, path.dirname(file)).split(path.sep).filter(Boolean).length;
    const relative = depth ? "../".repeat(depth) : "./";
    const html = await fs.readFile(file, "utf8");
    if (!bootData.test(html)) continue;
    const loader = '<script>(function(){var root=new URL(' + JSON.stringify(relative) +
      ',location.href).pathname.replace(/\\/$/,"");window.' + baseVariable +
      '=root;var el=document.getElementById("__NEXT_DATA__");var data=JSON.parse(el.textContent);' +
      'data.assetPrefix=root;data.runtimeConfig=Object.assign({},data.runtimeConfig,{root:root});' +
      'el.textContent=JSON.stringify(data);}());</script>';
    const portable = html
      .replaceAll('src="' + prefix + '/', 'src="' + relative)
      .replaceAll('href="' + prefix + '/', 'href="' + relative)
      .replace(bootData, (_, open, json, close) => {
        const data = JSON.parse(json);
        delete data.assetPrefix;
        if (data.runtimeConfig) delete data.runtimeConfig.root;
        return open + JSON.stringify(data).replaceAll("<", "\\u003c") + close + loader;
      });
    await fs.writeFile(file, portable);
  } else if (name.endsWith(".js")) {
    const js = await fs.readFile(file, "utf8");
    if (!js.includes(prefix)) continue;
    const literal = new RegExp('(["\\x27])' + prefix.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&") +
      '((?:/[^"\\x27\\\\]*)?)\\1', "g");
    const portable = js.replace(literal, (_, quote, suffix) =>
      "(window." + baseVariable + (suffix ? "+" + JSON.stringify(suffix) : "") + ")");
    if (portable.includes(prefix)) throw new Error("Unconverted base path in " + name);
    await fs.writeFile(file, portable);
  }
}
console.log("Portable ChatVRM export: " + target);

