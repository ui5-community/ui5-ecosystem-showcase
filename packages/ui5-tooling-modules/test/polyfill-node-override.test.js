const { default: test } = require("ava");
const path = require("path");
const vm = require("vm");
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require("fs");
const { tmpdir } = require("os");
const { rollup } = require("rollup");
const nodePolyfills = require("rollup-plugin-polyfill-node");
const nodePolyfillsOverride = require("../lib/rollup-plugin-polyfill-node-override");

// eslint-disable-next-line jsdoc/require-jsdoc
async function bundle(cwd, entryCode) {
	const build = await rollup({
		input: "entry",
		plugins: [
			{
				name: "entry",
				resolveId: (id) => (id === "entry" ? id : null),
				load: (id) => (id === "entry" ? entryCode : null),
			},
			nodePolyfillsOverride({ cwd }),
			// same order as in util.js: the upstream plugin resolves the
			// internal modules of the polyfills (e.g. the http-lib)
			nodePolyfills(),
		],
		onwarn: () => {},
	});
	const { output } = await build.generate({ format: "cjs" });
	return output[0].code;
}

// runs the bundle in a page served via http:// and returns the requested URLs
// eslint-disable-next-line jsdoc/require-jsdoc
function runInHttpPage(code) {
	const urls = [];
	const module = { exports: {} };
	const ctx = {
		module,
		exports: module.exports,
		console,
		setTimeout,
		clearTimeout,
		URL,
		location: { protocol: "http:", host: "localhost:8080" },
		XMLHttpRequest: class {
			open(method, url) {
				urls.push(url);
			}
			setRequestHeader() {}
			send() {}
			abort() {}
		},
	};
	ctx.globalThis = ctx.self = ctx.window = ctx;
	vm.runInNewContext(code, ctx);
	urls.length = 0; // ignore the capability check of the http polyfill
	module.exports.run();
	return urls;
}

test.beforeEach((t) => {
	t.context.tmpDir = mkdtempSync(path.join(tmpdir(), "ui5-polyfill-override-"));
});

test.afterEach.always((t) => {
	rmSync(t.context.tmpDir, { recursive: true, force: true });
});

test("https polyfill requests use https: also when the page is served via http:", async (t) => {
	const code = await bundle(
		t.context.tmpDir,
		`import https, { request } from "node:https";
		export function run() {
			https.get({ hostname: "example.com", path: "/get" });
			request({ hostname: "example.com", path: "/request" }).end();
			https.get("https://example.com/string");
			https.get(new URL("https://example.com/url"));
			https.get({ protocol: "http:", hostname: "example.com", path: "/explicit" });
		}`,
	);
	t.deepEqual(runInHttpPage(code), ["https://example.com/get", "https://example.com/request", "https://example.com/string", "https://example.com/url", "http://example.com/explicit"]);
});

test("http polyfill requests still use the protocol of the page", async (t) => {
	const code = await bundle(t.context.tmpDir, `import http from "http"; export function run() { http.get({ hostname: "example.com", path: "/get" }); }`);
	t.deepEqual(runInHttpPage(code), ["//example.com/get"]);
});

test("project overrides take precedence over the built-in https replacement", async (t) => {
	const overridesDir = path.join(t.context.tmpDir, "_polyfill-overrides_");
	mkdirSync(overridesDir);
	writeFileSync(path.join(overridesDir, "https.js"), `export function get() { return "project override"; } export default { get };`);
	const code = await bundle(t.context.tmpDir, `import https from "https"; export function run() { return https.get(); }`);
	t.true(code.includes("project override"));
	t.false(code.includes(`protocol: "https:"`));
});
