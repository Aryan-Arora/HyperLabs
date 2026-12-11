/*
  Helpers the pages use to read services and pillars, so the "launch" rule lives in one place.
*/
import { getCollection, type CollectionEntry } from 'astro:content';

export type Pillar = CollectionEntry<'pillars'>;
export type Service = CollectionEntry<'services'>;

/**
  Astro only logs broken references between collections; the build still passes.
  This turns them into a build failure, so a typo in pillars.json or services.json cannot ship.
*/
async function assertContentIntegrity(pillars: Pillar[]): Promise<void> {
  const services = await getCollection('services');
  const serviceIds = new Set(services.map((s) => s.id));
  const pillarIds = new Set(pillars.map((p) => p.id));
  const problems = [
    ...pillars.flatMap((p) =>
      p.data.featured.filter((ref) => !serviceIds.has(ref.id)).map((ref) => `pillars.json "${p.id}" features unknown service "${ref.id}"`),
    ),
    ...services.filter((s) => !pillarIds.has(s.data.pillar.id)).map((s) => `services.json "${s.id}" has unknown pillar "${s.data.pillar.id}"`),
  ];
  if (problems.length) throw new Error(`Content references are broken:\n- ${problems.join('\n- ')}`);
}

/** All four pillars in display order. Fails the build if pillars and services reference missing entries. */
export async function getPillars(): Promise<Pillar[]> {
  const pillars = await getCollection('pillars');
  await assertContentIntegrity(pillars);
  return pillars.sort((a, b) => a.data.order - b.data.order);
}

/** Services switched on for sale (launch: true). Pass `all: true` to include the rest, e.g. for pillar card pills. */
export async function getServices({ all = false }: { all?: boolean } = {}): Promise<Service[]> {
  return getCollection('services', (s) => all || s.data.launch);
}

/** Launched services grouped under their pillar, in pillar order. Pillars with no launched services keep an empty list. */
export async function getServicesByPillar(): Promise<{ pillar: Pillar; services: Service[] }[]> {
  const [pillars, services] = await Promise.all([getPillars(), getServices()]);
  return pillars.map((pillar) => ({
    pillar,
    services: services.filter((s) => s.data.pillar.id === pillar.id),
  }));
}

/** Published work, newest first. Drafts appear only in `npm run dev`. */
export async function getWork(): Promise<CollectionEntry<'work'>[]> {
  const work = await getCollection('work', (w) => import.meta.env.DEV || !w.data.draft);
  return work.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
