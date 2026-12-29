import { afterAll, describe, expect, it } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Who } from "../auth";
import { machineRequest, type MachineDeps } from "./routes";
import { GridUpdater } from "./update";

const dir = mkdtempSync(join(tmpdir(), "grid-update-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
let n = 0;

/** A checkout with the update script, and a git that answers like one. */
function updater(env: Record<string, string> = { INVOCATION_ID: "x", PATH: "/usr/bin" }) {
	const root = join(dir, `checkout-${++n}`);
	mkdirSync(join(root, ".git"), { recursive: true });
	mkdirSync(join(root, "scripts", "bash"), { recursive: true });
	writeFileSync(join(root, "scripts", "bash", "update-grid.sh"), "");
	const statusFile = join(dir, `status-${n}`, "update-status.json");
	const launched: string[][] = [];
	const ran: string[][] = [];
	let clock = Date.parse("2026-10-07T12:00:00Z");
	const grid = new GridUpdater({
		root,
		statusFile,
		env,
		which: (bin) => (bin === "systemd-run" ? "/usr/bin/systemd-run" : null),
		run: (cmd) => {
			ran.push(cmd);
			if (cmd[1] === "log") return { ok: true, out: "abc1234\tfix: something" };
			if (cmd[1] === "rev-list") return { ok: true, out: "3" };
			return { ok: true, out: "" };
		},
		launch: (cmd) => launched.push(cmd),
		now: () => clock,
	});
	return { grid, statusFile, launched, ran, advance: (ms: number) => (clock += ms) };
}

describe("GridUpdater — source-only release", () => {
	it("reports the local revision but never fetches or starts a service update", () => {
		const { grid, launched, ran, statusFile } = updater();
		expect(grid.status()).toMatchObject({
			available: false,
			reason: expect.stringContaining("source-only"),
			current: { commit: "abc1234", subject: "fix: something" },
			behind: null,
			last: null,
		});
		expect(grid.check().behind).toBeNull();
		expect(() => grid.start()).toThrow("Automatic updates are disabled");
		expect(launched).toHaveLength(0);
		expect(ran.every((cmd) => cmd[0] === "git" && cmd[1] === "log")).toBe(true);
		expect(existsSync(statusFile)).toBe(false);
	});
	it("does not read shared status from another installation", () => {
		const { grid, statusFile } = updater();
		mkdirSync(join(statusFile, ".."), { recursive: true });
		writeFileSync(statusFile, JSON.stringify({ state: "running", message: "Other edition" }));
		expect(grid.status().last).toBeNull();
	});
});

describe("the update routes", () => {
	const deps = (grid: GridUpdater) => ({ updater: grid }) as unknown as MachineDeps;
	const call = (grid: GridUpdater, who: Who, method: string, path: string) =>
		machineRequest(
			new Request(`http://runner${path}`, { method }),
			new URL(`http://runner${path}`),
			who,
			deps(grid),
		);
	const owner: Who = { userId: "u1", workspace: "w", role: "owner" };
	const member: Who = { userId: "u2", workspace: "w", role: "member" };

	it("lets anyone see the version, and only those who manage machines update", async () => {
		const { grid, launched } = updater();
		expect((await call(grid, member, "GET", "/machine/update"))?.status).toBe(200);
		expect((await call(grid, member, "POST", "/machine/update"))?.status).toBe(403);
		expect((await call(grid, member, "POST", "/machine/update/check"))?.status).toBe(403);
		expect(launched).toHaveLength(0);
		expect((await call(grid, owner, "POST", "/machine/update"))?.status).toBe(400);
		expect((await call(grid, owner, "POST", "/machine/update"))?.status).toBe(400);
		expect(launched).toHaveLength(0);
	});

	it("says why when this machine cannot update itself", async () => {
		const { grid } = updater({});
		const response = await call(grid, owner, "POST", "/machine/update");
		expect(response?.status).toBe(400);
		expect(((await response?.json()) as { message: string }).message).toContain("source-only");
	});
});
