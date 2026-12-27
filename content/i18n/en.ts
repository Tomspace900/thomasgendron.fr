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
    word: { year: "1997" },
    riso: { year: "2018" },
    clean: { year: "2024" },
    markdown: { year: "2026" },
  },
  system: {
    pillLabel: "{name} version, {year}. See all 4 versions of the site",
    pillTip: "Switch style",
    pillCue: "Switch style ↓",
    backToPage: "Back to the page",
    switcherLabel: "The 4 versions of the site",
    openCard: "Open the {name} version, {year}",
    conciergeTitle: "Concierge",
    now: "now",
    closeNotification: "Close notification",
    scrollTop: "Thomas Gendron, back to the top of the page",
  },
  word: {
    docTitle: "Microsoft Word - thomasgendron_Resume_FINAL_v5(1).doc",
    menus: ["File", "Edit", "View", "Insert", "Format", "Tools", "?"],
    pageInfo: "Page 1 of 1   Sec 1   At 2.5 cm   Ln 1   Col 1",
    figure: "Figure",
    propertiesTitle: "Properties:",
    propertiesButton: "Properties…",
    tabGeneral: "General",
    tabPreview: "Preview",
    tabTech: "Technical",
    noteLabel: "Note",
    stackLabel: "Stack",
    repoLabel: "Repository",
    urlLabel: "URL",
    okButton: "OK",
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
      "I'm a full-stack engineer at Canal+ on weekdays, and the rest of the time I love wracking my brain to bring all sorts of ideas to life, full of challenges where I learn a ton.",
      "So I have a well-stocked drawer of side projects always simmering away. Fuelled by a fair amount of unsweetened espressos, a few actually made it to real users, and no, not just my mum being polite!",
      "Outside of that, I still find time for my first loves: torn between an ARTE documentary on the Cassini-Huygens mission and one on the wildebeest migration in the Serengeti, cooking a butter chicken, or booking a ticket to anywhere on this huge globe I haven't been yet.",
    ],
  },
  projects: {
    number: "02",
    title: "My projects",
    seeCode: "View code",
    seeLive: "View live",
    privateRepo: "Private repo",
    close: "Close",
    prevImage: "Previous screenshot",
    nextImage: "Next screenshot",
    zoomImage: "View full screen",
    captures: "screenshots",
    kinds: {
      public: "Public",
      pro: "Pro",
      perso: "Personal",
      scolaire: "School",
      archive: "Archived",
    },
    showMore: "Show more projects",
    showLess: "Show fewer",
    summaries: {
      geodoku:
        "Daily 3×3 geographic grid puzzle: cross criteria to find nine valid countries, generated automatically every morning.",
      "phase-diversity":
        "Astronomy research tool: local interface to drive an adaptive-optics Python algorithm and reconstruct the wavefront.",
      cooked:
        "Voice-first mobile cooking copilot: dictate groceries and fridge contents for tailored recipes with memory across meals.",
      budgette:
        "Multi-account tracker without spreadsheets: bank sync or CSV imports, automatic categorisation and projections.",
      sesame:
        "Personal vault extracting purchases, warranties and trips directly from your inbox.",
      "revision-droit":
        "Mobile-first PWA turning a lecture-notes PDF into study sheets, quizzes and an AI tutor.",
      tomato:
        "Lost-and-found tracking via QR codes with account-free instant messaging.",
      opheli:
        "Four-party digital medical prescriptions connecting doctor, patient, pharmacist and insurer.",
    },
    items: {
      geodoku:
        "Daily geographic puzzle: a 3×3 grid of countries to fill by crossing criteria. Self-running grid generation and scheduling algorithms server-side. UI/UX, SEO, monitoring, and the rest.",
      "phase-diversity":
        "Local interface built for astrophysics researchers around a Python phase-diversity algorithm. Defocused FITS image import, optical setup configuration (VLT, ELT...), side-by-side multi-run comparison, iteration tree, live solver logs, and more.",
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
        "Built first for my father, an astronomer, then redesigned and shipped as a pip package (phase-diversity-app). It runs locally by design: researchers can tweak the core algorithm on the fly, and their sensitive data and images never leave their machine.",
      cooked:
        "Built to be used with flour on your hands. Still under construction with plans to open it up later: a real playground around voice interfaces and conversational memory.",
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
  experience: {
    number: "03",
    title: "My path",
  },
  photos: {
    number: "04",
    title: "More personal",
    showMore: "Show more photos",
    showLess: "Show fewer",
  },
  concierge: {
    mute: "Don't disturb me again",
    why: "How I know that",
    offline: "pre-written line (no API key)",
    introNotes: [
      "This site has several faces… Shall we go back in time?",
      "Still in {year}. The 1997 version is worth at least a peek.",
      "Same content, another era: {othersOr}, your pick.",
    ],
    skinNotes: {
      word: "Same content, 1997 edition. All that's missing is the paperclip, and I'll spare you that.",
      riso: "Same content, new outfit: ink everywhere. That's the whole idea.",
      clean:
        "Same content, the sober version. Looks like a startup that just raised money.",
      markdown:
        "Same content, as plain text. One content, four styles: this one doesn't cheat.",
    },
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
    addContact: "Add to contacts",
    qrHint: "Scan with your phone: my card opens straight in your contacts.",
  },
  footer: {
    credits: "Designed & built by Thomas Gendron",
  },
} satisfies Dictionary;
