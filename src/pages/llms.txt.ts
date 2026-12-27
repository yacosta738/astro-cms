import type { APIRoute } from "astro";
import { LOCALES_SETTING } from "../i18n/locales";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
	if (!site)
		throw new Error("Astro site must be configured to generate llms.txt");

	const base = import.meta.env.BASE_URL.endsWith("/")
		? import.meta.env.BASE_URL
		: `${import.meta.env.BASE_URL}/`;
	const link = (path: string) => new URL(path, new URL(base, site)).href;
	const locales = Object.entries(LOCALES_SETTING);
	const englishDocs = locales.some(([locale]) => locale === "en")
		? [
				"## Documentation",
				"",
				`- [English overview](${link("en/")}): Starter and navigation.`,
				`- [Setup](${link("en/setup/")}): Create and configure a project.`,
				`- [Features](${link("en/feature/")}): Internationalization components and behavior.`,
				`- [Example blog](${link("en/blog/")}): Sample articles illustrating the theme.`,
				"",
			]
		: [];
	const translations = locales
		.filter(([locale]) => locale !== "en")
		.map(([locale, { label }]) => `- [${label}](${link(`${locale}/`)})`);
	const document = [
		"# Astro i18n CMS Starter",
		"",
		"> Multilingual Astro starter template demonstrating internationalized routing, content pages and blog posts.",
		"",
		...englishDocs,
		...(translations.length
			? ["## Translations", "", ...translations, ""]
			: []),
	].join("\n");

	return new Response(document, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
