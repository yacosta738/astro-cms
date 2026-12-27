import type { APIContext } from "astro";
import { afterEach, describe, expect, it, vi } from "vitest";

const locales = vi.hoisted(() => ({
	en: { label: "English" },
	ja: { label: "日本語" },
}));
vi.mock("../../i18n/locales", () => ({ LOCALES_SETTING: locales }));

import { GET } from "../llms.txt";

const context = { site: new URL("https://custom.example/") } as APIContext;

describe("GET /llms.txt", () => {
	afterEach(() => vi.unstubAllEnvs());
	it("uses configured site origin and lists only enabled locales", async () => {
		const response = await GET(context);
		const body = await response.text();
		expect(response.headers.get("content-type")).toBe(
			"text/plain; charset=utf-8",
		);
		expect(body).toContain("https://custom.example/en/setup/");
		expect(body).toContain("https://custom.example/ja/");
		expect(body).not.toContain("astro-cms-dpv.pages.dev");
		expect(body).not.toContain("/es/");
	});

	it.each([
		"/docs",
		"/docs/",
	])("prefixes discovery links for base %s", async (base) => {
		vi.stubEnv("BASE_URL", base);
		const body = await (await GET(context)).text();
		for (const path of ["en/", "en/setup/", "en/feature/", "en/blog/", "ja/"])
			expect(body).toContain(`https://custom.example/docs/${path}`);
		expect(body).not.toContain("https://custom.example/en/");
	});
});
