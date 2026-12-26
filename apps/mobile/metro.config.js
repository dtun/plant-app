let { getDefaultConfig } = require("expo/metro-config");
let { withUniwindConfig } = require("uniwind/metro");
let path = require("path");

let projectRoot = __dirname;
let monorepoRoot = path.resolve(projectRoot, "../..");

let config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

config.resolver.sourceExts = [...(config.resolver?.sourceExts ?? []), "po", "pot"];
config.transformer.babelTransformerPath = require.resolve("@lingui/metro-transformer/expo");

config.resolver.blockList = [/\.test\.[jt]sx?$/];

if (process.env.NODE_ENV !== "production" && !process.env.EAS_BUILD) {
  try {
    let { addLiveStoreDevtoolsMiddleware } = require("@livestore/devtools-expo");
    addLiveStoreDevtoolsMiddleware(config, {
      schemaPath: "./src/livestore/schema.ts",
    });
  } catch (error) {
    console.warn("LiveStore devtools failed to load:", error.message);
  }
}

module.exports = withUniwindConfig(config, {
  cssEntryFile: "./global.css",
  dtsFile: "./uniwind-types.d.ts",
});
