import type { Dictionary } from "./types";

export const en = {
  meta: {
    title: "Thomas Gendron - Full-stack engineer",
    description:
      "Thomas Gendron - full-stack engineer between Paris and Bordeaux. One portfolio, four styles: Graphic, Vercel, Word 97 and .md.",
  },
  header: {
    skipToContent: "Skip to content",
  },
  skins: {
    word: "Word 97",
    riso: "Graphic",
    clean: "Vercel",
    markdown: ".md",
  },
  skinEras: {
    word: { year: "1997", subtitle: "The .doc resume era" },
    riso: { year: "2018", subtitle: "Print & riso studio" },
    clean: { year: "2024", subtitle: "SaaS & design system" },
    markdown: { year: "2026", subtitle: "Structured plain text" },
  },
  manifesto: {
    punch: "Pick a style",
    body: "These days anyone can ship a good-looking front-end in a single prompt. Form proves nothing anymore. So while I was at it, I made four of them, the content stays the same.",
    pick: "Try one:",
    swipeHint: "Swipe a card or pick an era",
    active: "Active",
  },
  word: {
    docTitle: "Microsoft Word - thomasgendron_Resume_FINAL_v5(1).doc",
    menus: ["File", "Edit", "View", "Insert", "Format", "Tools", "?"],
    pageInfo: "Page 1 of 1   Sec 1   At 2.5 cm   Ln 1   Col 1",
    clippy:
      "It looks like you're trying to hire a full-stack developer. Would you like help?",
    figure: "Figure",
    switching: "Switching view, please wait…",
  },
  markdown: {
    fileName: "thomasgendron.md",
    raw: "Raw (.md)",
    rendered: "Rendered",
    copy: "Copy .md",
    copied: "Copied",
    showImages: "Show images",
    hideImages: "Hide images",
    tokensLabel: "tokens",
  },
  hero: {
    hello: "Hi, I'm",
    tagline: "Full-stack engineer, between Paris and Bordeaux.",
    scroll: "Scroll down",
  },
  personas: {
    linkedin: { label: "LinkedIn", tagline: "A bit more formal" },
    github: { label: "GitHub", tagline: "A bit more technical" },
    instagram: { label: "Instagram", tagline: "A bit more personal" },
  },
  about: {
    number: "01",
    title: "In short",
    body: [
      "Hooked on physics and science in general. I discovered programming through its use in scientific analysis first, and got a taste for it.",
      "Today a full-stack engineer at Canal+, on a permanent contract after my final-year internship. Day to day I work on complex applications and architectures: TypeScript, React, Nest, Kube, AWS, Jenkins…",
      "On my own time: I like following a project through every stage, from the first idea all the way to production, experimenting with new tech each time; that's where I learn fastest.",
    ],
  },
  experience: {
    number: "02",
    title: "My path",
  },
  projects: {
    number: "03",
    title: "My projects",
    seeCode: "View code",
    seeLive: "View live",
    privateRepo: "Private repo",
    kinds: {
      perso: "Personal",
      pro: "Work",
      scolaire: "School",
    },
    showMore: "Show more projects",
    showLess: "Show fewer",
    items: {
      geodoku:
        "Daily geographic puzzle: a 3×3 grid of countries to fill by crossing criteria. Self-running grid generation and scheduling algorithms server-side. UI/UX, SEO, monitoring, and the rest.",
      "phase-diversity":
        "Web interface wrapping an existing Python algorithm used by astrophysicists. A research tool to tune optical parameters, visualise the wavefront reconstruction, and follow the tuning of the phase-diversity algorithm.",
      cooked:
        "Voice-first mobile cooking copilot: tell it what's in the fridge or on your grocery list, and it suggests recipes while remembering your habits from one meal to the next.",
      budgette:
        "Personal app to track every account in one place: bank sync or CSV imports, automatic expense categorisation and projections.",
      tomato:
        "Lost-and-found tracking via QR codes, with account-free instant messaging. Web and mobile.",
      "revision-droit":
        "Mobile-first PWA that turns a PDF of lecture notes into a full revision app: summary sheets, key concepts, glossary, true/false quizzes, scenarios, open questions, and an AI chatbot for anything else.",
      sesame:
        "Personal vault: detects purchases, subscriptions, trips and bookings from your inbox and files them. Know when warranties expire, track parcel deliveries, find a hotel booking again, and so on.",
      opheli:
        "Dematerialising medical prescriptions: four-party access - doctor, patient, pharmacist, insurer. A digital entity supporting renewals, generic drugs, reimbursement tracking, and more.",
    },
    takeaways: {
      geodoku:
        "The first side project I pushed this far. A production app that runs, around 100 players every day. I'm proud of it.",
      "phase-diversity":
        "Built for my father, an astronomer. It isn't in production, but astrophysicists use it locally for their research.",
      cooked:
        "Built to be used with flour on your hands. A real playground around voice interfaces and conversational memory.",
      budgette:
        "Born out of spreadsheet fatigue. Learned a lot about bank aggregation and modelling financial flows.",
      tomato:
        "School project, and the jury pushed us to take it to market, offers included. But still too much of a student to see the idea through.",
      "revision-droit":
        "Vibe-coded in a few days for my girlfriend's exams. Surprisingly effective and useful for the little time it took.",
      sesame:
        "Works great for personal use, but the AI cost would never have been viable at scale.",
      opheli:
        "My oldest project here, the first I saw through to the end: launch video, health data. Never meant for production, but a real education.",
    },
  },
  photos: {
    number: "04",
    title: "More personal",
    showMore: "Show more photos",
    showLess: "Show fewer",
  },
  concierge: {
    mute: "Hush",
    unmute: "Wake the concierge",
    muted: "Concierge muted.",
    why: "How I know that",
    whyTitle: "Observed signals",
    offline: "pre-written line (no API key)",
  },
  debrief: {
    number: "05",
    title: "Closing remarks",
    loading: "Reviewing your visit…",
    disclaimer:
      "Written just now from your actual visit. Nothing is stored: it all lives in your tab.",
  },
  contact: {
    number: "06",
    title: "Get in touch",
    catch: "A question? A project? A CTO role? Or maybe just fancy saying hi?",
    emailButton: "Send me an email",
    cvButton: "Download my resume",
    socialsLabel: "Social links",
    marquee: "Open to offers",
  },
  footer: {
    credits: "Designed & built by Thomas Gendron",
  },
} satisfies Dictionary;
