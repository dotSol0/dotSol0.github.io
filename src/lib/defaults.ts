import { newId, slugify, uniqueSlug } from "./format";
import type { Foreground, Item, Section, SectionKind, Theme } from "./schema";

export const DEFAULT_FOREGROUND: Foreground = {
  aurora: {
    enabled: true,
    inFront: false,
    opacity: 55,
    speed: 1,
    height: 85,
    colorTop: "#8a5cf0",
    colorMiddle: "#3fb8b0",
    colorBottom: "#6ff0b4",
  },
  snow: {
    enabled: true,
    inFront: true,
    opacity: 70,
    speed: 1,
    amount: 140,
    size: 2.5,
    wind: 15,
    color: "#ffffff",
  },
  line: { enabled: true, opacity: 100 },
};

/** The "winter storm" look from the Figma design. */
export const DEFAULT_THEME: Theme = {
  colors: {
    background: "#1b1b25",
    text: "#f7f6fc",
    muted: "#c2bece",
    border: "#ffffff30",
    navSurface: "#24223070",
    cardSurface: "#29263599",
    sheetSurface: "#aba1cf0d",
    chapterFrom: "#25232e99",
    chapterTo: "#6f657f22",
    tintEdge: "#11111bac",
    tintMiddle: "#3f2c606b",
    shadow: "#08071170",
  },
  fonts: {
    display: "Cormorant Garamond",
    body: "Inter",
    mono: "IBM Plex Mono",
  },
  backgroundImage: "/design/winter-atmosphere-desktop.jpg",
  backgroundImageMobile: "/design/winter-atmosphere-mobile.jpg",
  tintAngle: 71.4,
  radius: 3,
  tilt: 2,
  displayScale: 1,
  foreground: DEFAULT_FOREGROUND,
};

export const SECTION_KIND_INFO: Record<SectionKind, { label: string; description: string; cardNoun: string }> = {
  experience: {
    label: "Experience timeline",
    description: "Wide cards that alternate left and right: organization, role and dates.",
    cardNoun: "experience",
  },
  projects: {
    label: "Project grid",
    description: "Tilted image tiles in three staggered columns, each with its own page.",
    cardNoun: "project",
  },
  inquiries: {
    label: "Contact links",
    description: "The closing section: a large heading and a row of links.",
    cardNoun: "link",
  },
  play: {
    label: "Play surface",
    description: "A framed atmospheric panel reserved for experiments.",
    cardNoun: "piece",
  },
};

export function blankItem(title: string, takenSlugs: Iterable<string>, kind: SectionKind): Item {
  return {
    id: newId(),
    slug: uniqueSlug(slugify(title), takenSlugs),
    title,
    subtitle: "",
    summary: "",
    description: "",
    image: "",
    startDate: "",
    endDate: "",
    current: false,
    dateLabel: "",
    url: "",
    tags: [],
    features: [],
    timeline: [],
    updates: [],
    links: [],
    trace: kind === "experience" ? "trace-1" : "none",
    visible: true,
    hideFromList: false,
  };
}

export function blankSection(kind: SectionKind, title: string, takenIds: Iterable<string>): Section {
  return {
    id: uniqueSlug(slugify(title), takenIds),
    kind,
    title,
    navLabel: title,
    showInNav: kind !== "play",
    visible: true,
    image: kind === "play" ? "/design/play-atmosphere.jpg" : "",
    items: [],
  };
}

/** Sections whose cards open a detail page. */
export function hasDetailPages(kind: SectionKind): boolean {
  return kind === "experience" || kind === "projects" || kind === "play";
}
