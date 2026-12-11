/*
  Content collections: the data the pages are built from, validated at build time.
  A malformed entry fails `npm run build` with a message naming the field.

  pillars   src/content/pillars.json    the four pillars, in display order
  services  src/content/services.json   every service; only launch: true shows on the site
  work      src/content/work/*.md       case studies (empty until real work exists; see T-008)
*/
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pillars = defineCollection({
  loader: file('src/content/pillars.json'),
  schema: z.object({
    /** 1-based display order; also the big "01–04" number on pillar cards. */
    order: z.number().int().min(1),
    name: z.string(),
    /** One-line promise shown on the pillar card. */
    promise: z.string(),
    /** Two or three sentences for the Services page intro to this pillar. */
    intro: z.string(),
    /** Strategy sits in the middle, so it gets the highlighted maroon treatment. */
    highlight: z.boolean().default(false),
    /** Service ids shown as sample pills on the pillar card (3–4). */
    featured: z.array(reference('services')).min(1).max(4),
  }),
});

const services = defineCollection({
  loader: file('src/content/services.json'),
  schema: z.object({
    pillar: reference('pillars'),
    name: z.string(),
    /** One-line outcome, written for the client, not as a job description. */
    summary: z.string(),
    /** Founders flip this to true for each service they are ready to sell. CONTEXT.md section 4. */
    launch: z.boolean().default(false),
  }),
});

const work = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Client name, or the concept name for sample work. */
      client: z.string(),
      /** True for self-initiated concept or sample work; the site labels it as such. Never present a concept as client work. */
      concept: z.boolean().default(false),
      pillars: z.array(reference('pillars')).min(1),
      /** Discipline tags on the work card, e.g. "Brand identity", "Web app". */
      tags: z.array(z.string()).default([]),
      /** One honest result line. Leave empty rather than estimate. */
      result: z.string().optional(),
      summary: z.string(),
      cover: image(),
      coverAlt: z.string(),
      gallery: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      date: z.coerce.date(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { pillars, services, work };
