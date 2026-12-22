/**
 * Adds UI5 application links to the generated CAP welcome page.
 *
 * @param {import("node-html-parser").HTMLElement} doc the HTML document
 * @param {object} options application links and logger
 * @param {string[]} options.links discovered UI5 application links
 * @param {Set<string>} options.localApps classic application folders and HTML files
 * @param {object} options.LOG logger
 * @returns {void}
 */
module.exports = function rewriteWelcomePage(doc, { links, localApps, LOG }) {
	// Keep static application links alongside the discovered UI5 pages.
	const head = doc.getElementsByTagName("head")?.[0];
	head?.insertAdjacentHTML(
		"beforeend",
		`<style>
		a.ui5:after {
			content: "UI5";
			font-weight: bold;
			font-size: 0.5rem;
			vertical-align: super;
			margin: 0.25rem;
			color: #1873B4;
		}
		@media (prefers-color-scheme: dark) {
			a.ui5:after {
				color: #FF5A37;
			}
		}
		#webapps {
			display: block !important;
		}
		</style>`,
	);
	// CAP 10.2 renders webapps from app_info on the client. Preserve its template
	// and existing application data instead of replacing the list's contents.
	const appTemplate = doc.querySelector("#webapps ul a");
	if (appTemplate?.getAttribute("href") === "${href}") {
		const appInfoScript = doc.querySelectorAll("script").find((script) => /^\s*document\.app_info\s*=/.test(script.rawText));
		const appInfoMatch = appInfoScript?.rawText.match(/^\s*document\.app_info\s*=\s*(\{.*\})\s*;?\s*$/s);
		let appInfo;
		try {
			appInfo = JSON.parse(appInfoMatch?.[1]);
		} catch {
			LOG.warn("Could not parse CAP welcome page app_info; leaving the application template unchanged.");
			return;
		}
		if (!Array.isArray(appInfo.webapps)) {
			LOG.warn("CAP welcome page app_info has no webapps array; leaving the application template unchanged.");
			return;
		}

		const ui5Links = new Set(links);
		const existing = new Set(appInfo.webapps.map((entry) => entry.href));
		for (const entry of appInfo.webapps) {
			if (ui5Links.has(entry.href)) entry.ui5Class = "ui5";
		}
		for (const link of [...ui5Links].sort()) {
			if (existing.has(link)) continue;
			appInfo.webapps.push({ href: link, label: link.split("?")[0], ui5Class: "ui5" });
		}
		appTemplate.classList.add("${ui5Class}");
		// A link must not be able to terminate the inline script.
		appInfoScript.textContent = ` document.app_info = ${JSON.stringify(appInfo).replace(/</g, "\\u003c")} `;
		return;
	}

	// Older CAP versions render the application list on the server.
	const ul = doc.getElementsByTagName("ul")?.[0];
	if (ul) {
		const newLis = [];
		const lis = ul.getElementsByTagName("li");
		lis?.forEach((li) => {
			const appDir = li.firstChild?.text?.split("/")?.[1];
			if (localApps.has(appDir)) {
				newLis.push(li.toString());
			}
		});
		newLis.push(
			...links.sort().map((link) => {
				// we remove the query parameters from the link text
				const linkText = link.indexOf("?") === -1 ? link : link.substr(0, link.indexOf("?"));
				// renders a UI5 link ;-)
				return `<li><a class="ui5" href="${link}">${linkText}</a></li>`;
			}),
		);
		ul.innerHTML = newLis.join("\n");
	} else {
		LOG.warn(`Failed to inject application links into CDS index page!`);
	}
};
