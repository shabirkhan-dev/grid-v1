import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** A deliberately disabled legacy installer, safe even for old incoming links. */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
	const script = await readFile(join(process.cwd(), "../../scripts/bash/install.sh"), "utf8");
	return new Response(script, {
		headers: {
			"content-type": "text/x-shellscript; charset=utf-8",
			"cache-control": "public, max-age=300",
		},
	});
}
