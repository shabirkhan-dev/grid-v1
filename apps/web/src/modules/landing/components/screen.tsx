import type { screens } from "../data/tour";

export function Screen({
	name,
	alt,
	small = false,
}: {
	name: (typeof screens)[number]["name"];
	alt: string;
	priority?: boolean;
	small?: boolean;
}) {
	return (
		<div
			data-screen={name}
			className={`grid min-h-28 w-full place-items-center rounded-[inherit] border border-border bg-card p-6 text-center text-sm text-muted-foreground ${small ? "" : "home-shot"}`}
		>
			<p>{alt}. Historical image omitted from this public source snapshot.</p>
		</div>
	);
}
