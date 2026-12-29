import { expect, test } from "@playwright/test";

test("home page offers only the isolated source checkout", async ({ page }) => {
	await page.goto("/");
	await expect(
		page.getByRole("heading", {
			level: 1,
			name: /One workspace for your team and your AI coding agents/i,
		}),
	).toBeVisible();

	const panel = page.getByRole("tabpanel");
	await expect(panel).toContainText("git clone https://github.com/shabirkhan-dev/grid-v1.git");
	await expect(page.getByRole("tab", { name: "Runner only" })).toHaveCount(0);
});

test("the installer is served as a shell script", async ({ request }) => {
	const response = await request.get("/install.sh");
	expect(response.ok()).toBe(true);
	expect(response.headers()["content-type"]).toContain("shellscript");
	const script = await response.text();
	expect(script).toMatch(/^#!\/usr\/bin\/env bash/);
	expect(script).toContain("exit 78");
});

test("visitors can browse the workspace, inspect a feature and read the FAQ", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Next preview" }).click();
	await page.getByRole("button", { name: "Enlarge Agent threads preview" }).click();
	const dialog = page.getByRole("dialog");
	await expect(dialog).toHaveAccessibleName("Agent threads");
	await page.keyboard.press("ArrowRight");
	await expect(dialog).toHaveAccessibleName("File editor");
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
	await page.getByRole("button", { name: "View details for Terminal" }).click();
	await expect(dialog).toHaveAccessibleName("Terminal");
	await page.getByRole("button", { name: "Close details" }).click();
	await page.getByRole("button", { name: "Next step" }).click();
	await expect(page.getByText("Step 2 of 3")).toBeVisible();
	await page.getByText("Which agents can I use?").click();
	await expect(page.getByText(/Agent Client Protocol/)).toBeVisible();
});

test("legacy screenshot slots do not request omitted images", async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await page.goto("/");
	const setup = page.getByRole("region", { name: "Before you send the first message" });
	await expect(setup.getByText(/Historical image omitted/)).toHaveCount(4);
	await expect(setup.getByRole("img")).toHaveCount(0);
});
