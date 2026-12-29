<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/grid-logo-dark.svg">
  <img src=".github/assets/grid-logo-light.svg" alt="Grid" width="260">
</picture>

### Build your company with a team of agents.

One self-hosted workspace for your people, your AI coding agents and your code. The board, the
threads, the files and the terminal, on the machine that holds the project, from any device.

**Legacy v1 source snapshot** · Any AI provider · Isolated developer checkout ·
[MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-Apache-2.0)

[**Source repository**](https://github.com/shabirkhan-dev/grid-v1) · [Run from source](#install) · [What works today](#what-works-today) · [Docs](apps/docs/content/docs/portable.mdx)

</div>

> **Legacy Grid v1 — source only.** This is the original Solid console, not the newer Grid product. The one-line installer, service management, automatic updates and production deployment are intentionally disabled in this public snapshot.

---

## Why Grid

A task, its code, the agent working on it and the terminal running it usually live in four
different places. Grid puts them around the **project folder**, so the context is already there:

1. **Plan.** Tasks live on the project's board, for people and agents alike.
2. **Ask.** Start a thread in the project and say what you want built.
3. **Watch it work.** The agent runs in the real folder. Every command, edit, diff and test
   streams into the thread, and it asks before doing anything you haven't allowed.
4. **Carry on anywhere.** Close the laptop and pick the thread up on your phone. The work kept
   going on the machine with the code.

Agents are workers in the project, not a chat box next to it. Grid is not tied to one AI provider,
one machine or one deployment platform: the execution machine is disposable, while projects,
threads and context persist.

## See it

The original Grid v1 console includes threads, a project board, a file editor, a persistent
terminal, model selection and Inbox, in desktop and phone layouts. Run the source in an
isolated development environment to explore them. Historical screenshots and the introductory
recording are intentionally not bundled in this public snapshot.

## What works today

| Area | What you can do |
| --- | --- |
| **Workspaces** | A workspace is the company: it owns projects and environments, and people join by invite. Self-hosted setup starts from a one-time link. |
| **Projects and board** | Link project folders, then plan tasks from backlog to done, owned by people or agents, with notes per project. |
| **Agent threads** | Talk to Claude Code, Codex, opencode and Antigravity, or any agent that speaks ACP. Replies, tool calls, diffs and approvals stream live, and threads resume after a restart. Pick the model, effort and mode per thread. |
| **Composer** | `@` to mention files, `/` for commands, attach images and files, dictate by voice, and choose the branch or a fresh worktree from the git control under the box. |
| **Files and terminals** | Browse the project, edit files in the browser with conflict-safe saves, and use persistent terminals on the project's machine. |
| **Git and pull requests** | Worktrees per thread when you want them; a project's pull requests with checks and reviews, and "fix with an agent" to hand a failing PR to an agent on its own branch. |
| **Inbox and notifications** | One inbox for approvals, finished and failed runs, review requests and failing checks, with push notifications to your devices. |
| **Environments** | Run projects on this machine, on a paired Grid instance, or in a GitHub Codespace managed from Grid. |
| **Phone and offline** | The console installs as an app; recent screens open instantly and the shell reopens offline. Live agent and terminal work needs the runner. |

Grid is a working development workspace today, not yet the full startup operating system in its
mission: deployment, operations and business management are later product areas. The
[project reference](PROJECT.md) explains the architecture and where data lives.

## Install

This repository is an archival, source-only release. The old installer and upgrade tools shared
names and data paths with other Grid installations, so they are disabled. **Do not install this
over an existing Grid, connect it to Grid 2, or point it at an existing Grid database.**

Use a new, dedicated development VM or isolated Codespace with no Grid 2 services, credentials,
Docker volumes, host mounts or production data. Install [Bun](https://bun.sh) **1.4.2**, then:

```bash
git clone https://github.com/shabirkhan-dev/grid-v1.git
cd grid-v1
bun install --frozen-lockfile
env -u DATABASE_URL -u GRID_DATABASE_URL -u GRID_PUBLIC_URL -u TS_AUTH_KEY \
  GRID_DATA_DIR="$PWD/.grid-v1-dev" GRID_PROJECTS_DIR="$PWD/.grid-v1-dev/projects" \
  GRID_PORT=18080 GRID_API_PORT=14000 GRID_RUNNER_PORT=14100 GRID_PAIRING=0 MACHINES_MANAGED=false \
  bun run grid
```

Open the one-time setup link printed by the launcher inside that isolated environment. Use only
the local VM network; the original gateway binds to all interfaces, so do not expose it publicly.
Stop the launcher with Ctrl+C. Its data and project files stay in the dedicated checkout directory.
Never reuse ports, a database, a pairing token or a provider account intended for another Grid.

See the [source-only guide](apps/docs/content/docs/portable.mdx) and
[development commands](PROJECT.md#development-commands). The preserved code is a legacy
snapshot, not a supported production deployment or a security-maintained release.

## How it works

```
 browser / phone ──▶ console (Solid 2 PWA)
                          │
                ┌─────────┴──────────┐
                ▼                    ▼
        API (Hono on Bun)     runner (Bun) ── agent CLIs · terminals · files · git
        people, projects,          │
        tasks, notes               └──▶ paired Grid environments and Codespaces
        (PostgreSQL)
```

- **Console:** the product interface, a Vite + Solid 2 app that installs as a PWA.
- **API:** identity, workspaces, projects, tasks and notes, on Hono with PostgreSQL.
- **Runner:** lives on the machine with the code. It drives agent CLIs, keeps threads in SQLite,
  and serves terminals, files and git to the console. Other machines join as paired environments.

One `bun run grid` runs all three behind a single port, so a whole Grid is one disposable bundle.

## Release scope

This is an archival v1 source snapshot. Private planning records, optional vendored skills,
unverified UI captures and deployment automations are not included. It does not describe a
current product roadmap.

## Repository map

| Path | Role |
| --- | --- |
| `apps/console` | Solid 2 product interface and installable PWA |
| `apps/runner` | Bun service for agents, chat sessions, terminals, project files, and environments |
| `apps/launcher` | `bun run grid`: setup and one-port gateway |
| `apps/api` | The Grid API (Hono on Bun) for identity, projects, tasks, notes, and billing |
| `apps/web` | Next.js landing page; the Solid console is the product |
| `apps/docs` | Setup, API, architecture, and deployment guides |
| `packages/` | Shared tokens, UI, logging, and TypeScript configuration |
| `.agents/` | Project board, plans, ownership, and agent work rules |

Grid uses Bun workspaces. See [PROJECT.md](PROJECT.md) for development commands and technical
boundaries, [DESIGN.md](DESIGN.md) for the interface language, and [AGENTS.md](AGENTS.md) before
contributing code. Documentation source lives in `apps/docs/content/docs/`.

## License

Choose either [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-Apache-2.0).

The paid Flow Icons pack from the original development repository is not bundled here.
The console uses its existing generic file icons instead. Third-party code and marks retain their
own licenses; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
