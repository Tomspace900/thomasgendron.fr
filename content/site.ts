export const site = {
  name: "Thomas Gendron",
  givenName: "Thomas",
  familyName: "Gendron",
  url: "https://www.thomasgendron.fr",
  email: "thomas.gendron2000@gmail.com",
  cvPath: "/cv-thomas-gendron.pdf",
  /** Intitulé du poste, partagé par le JSON-LD et la fiche contact (.vcf) */
  jobTitle: { fr: "Ingénieur full-stack", en: "Full-stack engineer" },
  org: "Canal+",
  /**
   * Photo de la fiche contact : chemin d'un JPEG dans /public, embarqué en
   * base64 dans le .vcf (iOS ignore les photos distantes). Vide pour l'instant.
   */
  contactPhoto: null as string | null,
  /** Chemin public de la fiche contact générée par app/contact.vcf */
  vcardPath: "/contact.vcf",
  links: {
    linkedin: "https://linkedin.com/in/gendron-thomas/",
    github: "https://github.com/Tomspace900",
    instagram: "https://instagram.com/thek_nick/",
  },
} as const;
