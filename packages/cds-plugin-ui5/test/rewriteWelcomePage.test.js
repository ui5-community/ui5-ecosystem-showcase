const assert = require("node:assert/strict");
const { test } = require("node:test");
const { parse } = require("node-html-parser");
const rewriteHTML = require("../lib/rewriteHTML");
const rewriteWelcomePage = require("../lib/rewriteWelcomePage");

// Minimal CAP 10.2 welcome page: the webapps list is a client-side template.
const appTemplate = '<li><a href="${href}" target="_blank" class="app-link">${label}</a></li>';
const agentTemplate = '<li><a href="${href}">${label}</a></li>';
const appInfo = {
	name: "test-cap-app",
	webapps: [{ href: "/flp.html", label: "Launchpad", title: "Keep existing metadata" }],
	agents: [{ href: "/agent", label: "Agent" }],
};
const modernPage = (info = JSON.stringify(appInfo)) => `<!DOCTYPE html><html><head>
<script> document.app_info = ${info} </script></head><body>
<section id="webapps"><ul>${appTemplate}</ul></section>
<section id="agents"><ul>${agentTemplate}</ul></section>
<section id="provided-services"><ul><li>Service</li></ul></section>
</body></html>`;

const rewrite = (html, links = ["/ui5/index.html"], localApps = new Set(["flp.html", "static"])) => {
	let output;
	const warnings = [];
	const req = { headers: { accept: "text/html" } };
	const res = {
		statusCode: 200,
		writeHead() {},
		end(content) {
			output = content;
		},
	};
	// Exercise the same response interception and DOM callback as the plugin.
	rewriteHTML(
		req,
		res,
		() => true,
		(doc) => rewriteWelcomePage(doc, { links, localApps, LOG: { warn: (message) => warnings.push(message) } }),
	);
	res.end(html);
	return { doc: parse(output), output, warnings };
};

const readAppInfo = (doc) => {
	const script = doc.querySelectorAll("script").find((entry) => /^\s*document\.app_info\s*=/.test(entry.rawText));
	return JSON.parse(script.rawText.match(/^\s*document\.app_info\s*=\s*(\{.*\})\s*;?\s*$/s)[1]);
};

// CAP's client substitutes each entry's properties into the list template.
const populateWebapps = (doc) => {
	const ul = doc.querySelector("#webapps ul");
	const template = ul.innerHTML;
	ul.innerHTML = readAppInfo(doc)
		.webapps.map((entry) => template.replace(/\$\{(\w+)\}/g, (_, property) => entry[property] || ""))
		.join("");
	return doc.querySelectorAll("#webapps a");
};

test("CAP 10.2 renders /flp.html alongside discovered UI5 links", () => {
	const { doc, warnings } = rewrite(modernPage());
	const links = populateWebapps(doc);
	assert.deepEqual(
		links.map((link) => link.getAttribute("href")),
		["/flp.html", "/ui5/index.html"],
	);
	assert.equal(links[0].text, "Launchpad");
	assert.equal(links[0].getAttribute("class").trim(), "app-link");
	assert.equal(links[1].getAttribute("class"), "app-link ui5");
	assert.deepEqual(warnings, []);
});

test("preserves CAP data, templates, attributes and unrelated sections", () => {
	const html = modernPage();
	const original = parse(html);
	const { doc } = rewrite(html);
	const info = readAppInfo(doc);
	assert.deepEqual(info.webapps[0], appInfo.webapps[0]);
	assert.equal(info.name, appInfo.name);
	assert.deepEqual(info.agents, appInfo.agents);
	const anchor = doc.querySelector("#webapps a");
	assert.equal(anchor.getAttribute("href"), "${href}");
	assert.equal(anchor.getAttribute("target"), "_blank");
	assert.equal(anchor.text, "${label}");
	for (const id of ["agents", "provided-services"]) {
		assert.equal(doc.querySelector(`#${id}`).toString(), original.querySelector(`#${id}`).toString());
	}
});

test("sorts new links, retains query parameters and avoids duplicate UI5 entries", () => {
	const existing = { href: "/ui5/index.html", label: "Existing UI5 label", custom: true };
	const info = { ...appInfo, webapps: [...appInfo.webapps, existing] };
	const queryLink = "/z/index.html?sap-ui-xx-viewCache=false";
	const links = [queryLink, "/ui5/index.html", "/a/index.html", queryLink];
	const { doc } = rewrite(modernPage(JSON.stringify(info)), links);
	assert.deepEqual(readAppInfo(doc).webapps, [
		appInfo.webapps[0],
		{ ...existing, ui5Class: "ui5" },
		{ href: "/a/index.html", label: "/a/index.html", ui5Class: "ui5" },
		{ href: queryLink, label: "/z/index.html", ui5Class: "ui5" },
	]);
	const rendered = populateWebapps(doc);
	assert.equal(rendered.at(-1).getAttribute("href"), queryLink);
	assert.equal(rendered.at(-1).text, "/z/index.html");
});

test("updates the webapps template even when another list precedes it", () => {
	const html = modernPage().replace('<section id="webapps">', '<ul id="unrelated"><li>Unrelated</li></ul><section id="webapps">');
	const { doc } = rewrite(html);
	assert.equal(doc.querySelector("#unrelated").innerHTML, "<li>Unrelated</li>");
	assert.deepEqual(
		populateWebapps(doc).map((link) => link.getAttribute("href")),
		["/flp.html", "/ui5/index.html"],
	);
});

test("keeps classic apps when lazy loading discovers no UI5 pages", () => {
	const { doc } = rewrite(modernPage(), []);
	assert.deepEqual(readAppInfo(doc), appInfo);
	assert.deepEqual(
		populateWebapps(doc).map((link) => link.getAttribute("href")),
		["/flp.html"],
	);
});

test("can populate an initially empty CAP webapps list", () => {
	const { doc } = rewrite(modernPage(JSON.stringify({ ...appInfo, webapps: [] })));
	assert.deepEqual(
		populateWebapps(doc).map((link) => link.getAttribute("href")),
		["/ui5/index.html"],
	);
});

test("serializes link data without allowing it to terminate the inline script", () => {
	const link = '/ui5/</script><script>alert("test")</script>.html';
	const { doc, output } = rewrite(modernPage(), [link]);
	assert.deepEqual(readAppInfo(doc).webapps.at(-1), { href: link, label: link, ui5Class: "ui5" });
	assert.equal(doc.querySelectorAll("script").length, 1);
	assert.ok(output.includes("\\u003c/script>"));
});

for (const [description, html] of [
	["invalid JSON", modernPage("{invalid}")],
	["missing webapps array", modernPage('{"name":"unknown"}')],
	["non-array webapps", modernPage('{"webapps":null}')],
	["missing app_info script", modernPage().replace(/<script>.*?<\/script>/s, "")],
]) {
	test(`leaves the CAP template intact and warns on ${description}`, () => {
		const original = parse(html);
		const { doc, warnings } = rewrite(html);
		assert.equal(doc.querySelector("#webapps ul").innerHTML, appTemplate);
		assert.deepEqual(
			doc.querySelectorAll("script").map((script) => script.rawText),
			original.querySelectorAll("script").map((script) => script.rawText),
		);
		assert.equal(warnings.length, 1);
	});
}

test("accepts multiline app_info JSON with a trailing semicolon", () => {
	const { doc } = rewrite(modernPage(`${JSON.stringify(appInfo, null, 2)};`));
	assert.equal(readAppInfo(doc).webapps.at(-1).href, "/ui5/index.html");
});

test("keeps the legacy server-rendered welcome page behavior", () => {
	const html = `<!DOCTYPE html><html><head></head><body><ul>
<li><a href="/flp.html">/flp.html</a></li>
<li><a href="/static/index.html">/static/index.html</a></li>
<li><a href="/ui5/webapp/index.html">/ui5/webapp/index.html</a></li>
</ul><ul id="services"><li>Service</li></ul></body></html>`;
	const { doc, warnings } = rewrite(html, ["/z/index.html?test=true", "/a/index.html"]);
	const anchors = doc.querySelector("ul").querySelectorAll("a");
	assert.deepEqual(
		anchors.map((anchor) => anchor.getAttribute("href")),
		["/flp.html", "/static/index.html", "/a/index.html", "/z/index.html?test=true"],
	);
	assert.equal(anchors.at(-1).text, "/z/index.html");
	assert.equal(anchors.at(-1).getAttribute("class"), "ui5");
	assert.equal(doc.querySelector("#services").innerHTML, "<li>Service</li>");
	assert.deepEqual(warnings, []);
});

test("warns when a legacy welcome page contains no application list", () => {
	const { warnings } = rewrite("<html><head></head><body></body></html>");
	assert.equal(warnings.length, 1);
});
