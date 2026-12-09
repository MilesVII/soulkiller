// Usage: node build.mjs [--watch]
import * as esbuild from "esbuild";
import { cp, rm } from "node:fs/promises";

const watch = process.argv.includes("--watch");
const outdir = "dist";

/** Copies static/ (manifest.json, icons, ...) into dist/ after every build. */
const copyStatic = {
	name: "copy-static",
	setup(build) {
		build.onEnd(() => cp("static", outdir, { recursive: true }));
	},
};

await rm(outdir, { recursive: true, force: true });

/** @type {import("esbuild").BuildOptions} */
const options = {
	entryPoints: ["src/content.ts"],
	outdir,
	bundle: true,
	format: "iife",
	target: ["firefox142", "chrome120"],
	sourcemap: watch ? "inline" : false,
	minify: !watch,
	plugins: [copyStatic],
	logLevel: "info",
};

if (watch) {
	const ctx = await esbuild.context(options);
	await ctx.watch();
	// esbuild only watches imported files; pick up edits to static/ too.
	const { watch: fsWatch } = await import("node:fs");
	fsWatch("static", { recursive: true }, () => ctx.rebuild().catch(() => {}));
} else {
	await esbuild.build(options);
}
