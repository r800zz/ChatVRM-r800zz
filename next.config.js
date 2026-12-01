const { readdirSync } = require("node:fs");
const path = require("node:path");

const exportBuild = process.env.CHATRVM_EXPORT_BUILD;
const vrmaPaths = readdirSync(path.join(__dirname, "public"), { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".vrma"))
  .map((entry) => "/" + encodeURIComponent(entry.name))
  .sort();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The export script prepares a fresh build directory for each export.
  ...(exportBuild ? { distDir: exportBuild, cleanDistDir: false } : {}),
  reactStrictMode: true,
  assetPrefix: process.env.BASE_PATH || "",
  basePath: process.env.BASE_PATH || "",
  trailingSlash: true,
  publicRuntimeConfig: {
    root: process.env.BASE_PATH || "",
    vrmaPaths,
  },
  optimizeFonts: false,
};

module.exports = nextConfig;
