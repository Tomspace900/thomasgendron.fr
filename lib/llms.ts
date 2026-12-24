import { experience } from "@/content/experience";
import { dictionaries, type Locale } from "@/content/i18n";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

/**
 * Génère la version Markdown brute du portfolio (convention llms.txt) à partir
 * de la source de vérité `content/`. Zéro duplication : toute mise à jour de
 * contenu se répercute automatiquement sur `/llms.txt`.
 */
export function buildLlmsTxt(locale: Locale = "fr"): string {
  const dict = dictionaries[locale];
  const fr = locale === "fr";

  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${dict.meta.description}`,
    "",
    `## ${dict.about.number} - ${dict.about.title}`,
    "",
    ...dict.about.body.flatMap((p) => [p, ""]),
    `## ${dict.projects.number} - ${dict.projects.title}`,
    "",
    ...projects.map((p) => {
      const kind = dict.projects.kinds[p.kind];
      const tags = p.tags.join(", ");
      const links: string[] = [];
      if (p.live) {
        links.push(`[${p.liveLabel?.[locale] ?? dict.projects.seeLive}](${p.live})`);
      }
      if (p.extraLink) {
        links.push(`[${p.extraLink.label[locale]}](${p.extraLink.href})`);
      }
      if (p.repo) links.push(`[${dict.projects.seeCode}](${p.repo})`);
      else links.push(dict.projects.privateRepo);
      const desc = dict.projects.items[p.slug];
      const takeaway = dict.projects.takeaways[p.slug];
      return `- **${p.name}** (${kind}, ${p.year} | ${tags}): ${desc} ${takeaway} (${links.join(" · ")})`;
    }),
    "",
    `## ${dict.experience.number} - ${dict.experience.title}`,
    "",
    ...experience.map(
      (e) =>
        `- **${e.title[locale]}** - ${e.place[locale]} (${e.period[locale]}): ${e.description[locale]}`,
    ),
    "",
    `## ${dict.contact.number} - ${dict.contact.title}`,
    "",
    `- ${fr ? "Site" : "Website"}: ${site.url}`,
    `- Email: ${site.email}`,
    `- ${fr ? "CV (PDF)" : "Resume (PDF)"}: ${site.url}${site.cvPath}`,
    `- LinkedIn: ${site.links.linkedin}`,
    `- GitHub: ${site.links.github}`,
    `- Instagram: ${site.links.instagram}`,
    "",
  ];

  return lines.join("\n");
}
