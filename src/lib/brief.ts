/*
  Brief Builder logic, shared by the server render (default sketch) and the browser (live updates),
  so both always produce the same sketch.
*/
import brief from '@/data/brief.json';

export type Selection = { who: string; want: string; from: string };
export type Sketch = { title: string; lines: { pillar: string; text: string }[]; note: string; first: string };

const label = (questionId: string, optionId: string): string =>
  brief.questions.find((q) => q.id === questionId)?.options.find((o) => o.id === optionId)?.label ?? optionId;

export function composeSketch(sel: Selection): Sketch {
  const plan = (brief.plans as Record<string, string[]>)[sel.want] ?? brief.plans.enquiries;
  return {
    title: brief.sketch.titleTemplate.replace('{who}', label('who', sel.who)).replace('{want}', label('want', sel.want)),
    lines: brief.sketch.pillars.map((pillar, i) => ({ pillar, text: plan[i] ?? '' })),
    note: (brief.whoNotes as Record<string, string>)[sel.who] ?? '',
    first: (brief.firstMoves as Record<string, string>)[sel.from] ?? '',
  };
}

/** Plain-text version of a sketch for the contact form's message field. */
export function sketchAsText(sketch: Sketch, from: string): string {
  return [
    brief.sketch.messageIntro,
    '',
    `${sketch.title}, starting from ${from}.`,
    ...sketch.lines.map((l) => `- ${l.pillar}: ${l.text}`),
    sketch.first,
  ].join('\n');
}

export { label as optionLabel };
