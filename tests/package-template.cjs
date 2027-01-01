const assert = require("node:assert/strict");
const fs = require("node:fs");

assert.ok(fs.existsSync("default.project.json"), "package template must generate a Rojo project");
const project = JSON.parse(fs.readFileSync("default.project.json", "utf8"));
const { name } = JSON.parse(fs.readFileSync("package.json", "utf8"));
assert.equal(project.tree.$path, "out", "the package root must map to the compiled output");
assert.equal(project.name, name.split("/").at(-1), "the Rojo name must match the unscoped package name");

const [packageInfo] = JSON.parse(fs.readFileSync(0, "utf8"));
const packedFiles = new Set(packageInfo.files.map(file => file.path));
assert.ok(packedFiles.has("default.project.json"), "the Rojo project must be included in the tarball");
assert.ok(packedFiles.has("out/index.d.ts"), "the TypeScript declarations must be included in the tarball");
assert.ok(
	packedFiles.has("out/init.lua") || packedFiles.has("out/init.luau"),
	"the compiled package entry point must be included in the tarball",
);
assert.ok(
	![...packedFiles].some(file => file.endsWith(".tsbuildinfo")),
	"compiler build info must stay out of the tarball",
);
