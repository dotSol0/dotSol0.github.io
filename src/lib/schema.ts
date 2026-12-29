import { z } from "zod";
import { DEFAULT_FOREGROUND } from "./defaults";

/**
 * The whole site is one document: site settings, a theme, and an ordered list
 * of sections ("categories"). Each section has a layout kind and holds cards.
 * The editor reads and writes this document; the public pages render it.
 */

const id = z.string().min(1).max(64);
/** "YYYY-MM", or empty when unknown. */
const month = z.string().regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/, "Use YYYY-MM");
/** "YYYY-MM-DD", or empty. */
const day = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use YYYY-MM-DD");
/** A local path ("/design/..", "/uploads/..") or an http(s) URL. Empty means "use the placeholder". */
const imageRef = z
  .string()
  .max(2048)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//.test(v), "Must be a path or http(s) URL");
const linkUrl = z
  .string()
  .max(2048)
  .refine(
    (v) => v === "" || v.startsWith("/") || v.startsWith("#") || /^(https?:|mailto:)/.test(v),
    "Must be http(s), mailto:, a path or #anchor",
  );
const color = z.string().regex(/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, "Use #rrggbb or #rrggbbaa");

export const featureSchema = z.object({
  id,
  title: z.string().max(200),
  detail: z.string().max(4000),
});

export const milestoneSchema = z.object({
  id,
  date: month,
  title: z.string().max(200),
  detail: z.string().max(4000),
});

export const updateSchema = z.object({
  id,
  date: day,
  title: z.string().max(300),
  body: z.string().max(20000),
  image: imageRef,
});

export const linkSchema = z.object({
  id,
  label: z.string().max(120),
  url: linkUrl,
});

export const TRACES = ["none", "trace-1", "trace-2", "trace-3", "trace-4"] as const;

export const itemSchema = z.object({
  id,
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes"),
  /** Organization, project name, or link label. */
  title: z.string().min(1).max(200),
  /** Role (experience), tag line (project). */
  subtitle: z.string().max(200),
  /** One or two sentences, shown at the top of the detail page. */
  summary: z.string().max(1000),
  /** Long form. Blank lines separate paragraphs. */
  description: z.string().max(40000),
  image: imageRef,
  startDate: month,
  endDate: month,
  current: z.boolean(),
  /** Overrides the computed date text, e.g. "MHacks 2026". */
  dateLabel: z.string().max(80),
  /** External URL. Inquiry links use it directly; other cards show it on the detail page. */
  url: linkUrl,
  tags: z.array(z.string().max(60)).max(30),
  features: z.array(featureSchema).max(100),
  timeline: z.array(milestoneSchema).max(200),
  updates: z.array(updateSchema).max(500),
  links: z.array(linkSchema).max(30),
  trace: z.enum(TRACES),
  visible: z.boolean(),
  /** Keep it off its section's list (e.g. it only appears as the featured card). */
  hideFromList: z.boolean(),
});

export const SECTION_KINDS = ["experience", "projects", "inquiries", "play"] as const;
export const RESERVED_SECTION_IDS = ["admin", "api", "uploads", "design", "_next"];

export const sectionSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes")
    .refine((v) => !RESERVED_SECTION_IDS.includes(v), "That id is reserved"),
  kind: z.enum(SECTION_KINDS),
  title: z.string().min(1).max(80),
  navLabel: z.string().max(40),
  showInNav: z.boolean(),
  visible: z.boolean(),
  /** Background image for the "play" surface. */
  image: imageRef,
  items: z.array(itemSchema).max(500),
});

const solidColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use #rrggbb");
const percent = z.number().min(0).max(100);

/** The decorative layers drawn over the background. Sizes are pixels; opacities are percentages. */
export const foregroundSchema = z.object({
  aurora: z.object({
    enabled: z.boolean(),
    /** Over the content instead of behind it. */
    inFront: z.boolean(),
    opacity: percent,
    speed: z.number().min(0).max(4),
    /** Percent of the window's height. */
    height: z.number().min(20).max(150),
    colorTop: solidColor,
    colorMiddle: solidColor,
    colorBottom: solidColor,
  }),
  snow: z.object({
    enabled: z.boolean(),
    inFront: z.boolean(),
    opacity: percent,
    speed: z.number().min(0).max(4),
    /** Flakes on a desktop-sized screen; other sizes scale with their area. */
    amount: z.number().min(0).max(600),
    /** Radius of the nearest flakes. */
    size: z.number().min(0.5).max(8),
    /** Negative blows left, positive right. */
    wind: z.number().min(-100).max(100),
    color: solidColor,
  }),
  /** The curved line behind the featured card. */
  line: z.object({
    enabled: z.boolean(),
    opacity: percent,
  }),
});

export const themeSchema = z.object({
  colors: z.object({
    background: color,
    text: color,
    muted: color,
    border: color,
    navSurface: color,
    cardSurface: color,
    sheetSurface: color,
    chapterFrom: color,
    chapterTo: color,
    tintEdge: color,
    tintMiddle: color,
    shadow: color,
  }),
  fonts: z.object({
    display: z.string().min(1).max(80),
    body: z.string().min(1).max(80),
    mono: z.string().min(1).max(80),
  }),
  backgroundImage: imageRef,
  backgroundImageMobile: imageRef,
  tintAngle: z.number().min(0).max(360),
  radius: z.number().min(0).max(40),
  /** Degrees the project tiles tilt, alternating left and right. */
  tilt: z.number().min(0).max(12),
  /** Multiplies the big display type (name, section headings). */
  displayScale: z.number().min(0.5).max(1.5),
  /** Content saved before these layers existed gets the defaults. */
  foreground: foregroundSchema.default(DEFAULT_FOREGROUND),
});

export const siteSchema = z.object({
  monogram: z.string().max(12),
  nickname: z.string().max(40),
  fullName: z.string().max(80),
  identity: z.array(z.string().max(60)).max(6),
  scrollHint: z.string().max(40),
  /** A short self-introduction shown below the name. Blank lines split paragraphs; empty hides it. */
  about: z.string().max(1500).default(""),
  featured: z.object({
    /** "sectionId/itemId", or empty for no featured card. */
    ref: z.string().max(140),
    label: z.string().max(80),
  }),
  metaTitle: z.string().max(120),
  metaDescription: z.string().max(300),
});

export const contentSchema = z
  .object({
    version: z.literal(1),
    site: siteSchema,
    theme: themeSchema,
    sections: z.array(sectionSchema).max(30),
  })
  .superRefine((doc, ctx) => {
    const sectionIds = new Set<string>();
    doc.sections.forEach((s, si) => {
      if (sectionIds.has(s.id)) {
        ctx.addIssue({ code: "custom", path: ["sections", si, "id"], message: `Duplicate section id "${s.id}"` });
      }
      sectionIds.add(s.id);
      const slugs = new Set<string>();
      s.items.forEach((item, ii) => {
        if (slugs.has(item.slug)) {
          ctx.addIssue({
            code: "custom",
            path: ["sections", si, "items", ii, "slug"],
            message: `Duplicate slug "${item.slug}" in ${s.title}`,
          });
        }
        slugs.add(item.slug);
      });
    });
  });

export type Feature = z.infer<typeof featureSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type Update = z.infer<typeof updateSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type SectionKind = Section["kind"];
export type Foreground = z.infer<typeof foregroundSchema>;
export type Theme = z.infer<typeof themeSchema>;
export type Site = z.infer<typeof siteSchema>;
export type Content = z.infer<typeof contentSchema>;
export type Trace = Item["trace"];
