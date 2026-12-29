import { describe, expect, it } from "vitest";
import {
	AGENTS,
	COMMANDS,
	FEATURES,
	INSTALL_URL,
	INSTALLS,
	PRINCIPLES,
	SITE,
	STUDIO,
} from "./landing.data";

describe("landing copy", () => {
	it("points at the real repository", () => {
		expect(SITE.repoUrl).toBe("https://github.com/shabirkhan-dev/grid-v1");
		expect(SITE.docsUrl.startsWith(SITE.repoUrl)).toBe(true);
	});

	it("credits the studio and links to its page about Grid", () => {
		expect(STUDIO.url).toBe("https://rabtx.dev");
		expect(STUDIO.gridPage).toBe(SITE.repoUrl);
	});

	it("offers no sign-in link unless a console is hosted", () => {
		expect(SITE.signInUrl).toBeNull();
	});

	it("states what Grid is without leaving the tagline empty", () => {
		expect(SITE.tagline.length).toBeGreaterThan(10);
		expect(SITE.summary.length).toBeGreaterThan(40);
	});

	it("links to the isolated source setup, never an active installer", () => {
		expect(INSTALL_URL).toBe(SITE.docsUrl);
		expect(INSTALLS).toHaveLength(1);
		expect(INSTALLS[0].command).toBe("git clone https://github.com/shabirkhan-dev/grid-v1.git");
		expect(INSTALLS[0].summary).toContain("source only");
		expect(INSTALLS[0].steps).toHaveLength(3);
		expect(INSTALLS[0].needs).toMatch(/git/);
		for (const [command] of COMMANDS) expect(command).toMatch(/^bun /);
	});

	it("gives every feature and principle a body", () => {
		for (const item of [...FEATURES, ...PRINCIPLES]) {
			expect(item.title.length).toBeGreaterThan(0);
			expect(item.body.length).toBeGreaterThan(20);
		}
		expect(new Set(FEATURES.map((feature) => feature.id)).size).toBe(FEATURES.length);
	});

	it("names the agents the runner drives", () => {
		expect(AGENTS).toContain("Claude Code");
		expect(AGENTS).toContain("Codex");
	});
});
