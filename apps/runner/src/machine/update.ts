import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

/** Public Grid v1 preserves source development only; its old systemd updater is not safe for another edition. */
const SOURCE_ONLY_REASON = "Grid v1 is source-only. Automatic updates are disabled; use a new isolated checkout.";

export type UpdateRun = {
	state: "running" | "done" | "failed";
	step: string;
	startedAt: string;
	finishedAt: string;
	/** Short commits: what Grid ran before, and what it updates to (once fetched). */
	from: string;
	to: string;
	message: string;
};

export type UpdateStatus = {
	/** Whether this machine can update itself from Grid (a systemd user service, a checkout). */
	available: boolean;
	/** Why not, when it cannot. */
	reason: string | null;
	current: { commit: string; subject: string } | null;
	/** Commits on origin/main this checkout has not got, when last checked. */
	behind: number | null;
	last: UpdateRun | null;
};

type Run = (cmd: string[], cwd: string) => { ok: boolean; out: string };

export type UpdaterOptions = {
	/** The checkout Grid runs from. */
	root?: string;
	statusFile?: string;
	env?: Record<string, string | undefined>;
	run?: Run;
	/** Starts the update in the background, outside this service's processes. */
	launch?: (cmd: string[]) => void;
	which?: (bin: string) => string | null;
	now?: () => number;
};

const localRun: Run = (cmd, cwd) => {
	const result = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
	return { ok: result.exitCode === 0, out: result.stdout.toString().trim() };
};

export class GridUpdater {
	private readonly root: string;
	private readonly run: Run;

	constructor(options: UpdaterOptions = {}) {
		this.root = options.root ?? resolve(import.meta.dir, "../../../..");
		this.run = options.run ?? localRun;
	}

	status(): UpdateStatus {
		const head = existsSync(join(this.root, ".git"))
			? this.run(["git", "log", "-1", "--format=%h%x09%s"], this.root)
			: { ok: false, out: "" };
		const [commit = "", subject = ""] = head.out.split("\t");
		return {
			available: false,
			reason: SOURCE_ONLY_REASON,
			current: head.ok ? { commit, subject } : null,
			behind: null,
			last: null,
		};
	}

	check(): UpdateStatus {
		return this.status();
	}

	start(): boolean {
		throw new Error(SOURCE_ONLY_REASON);
	}
}
