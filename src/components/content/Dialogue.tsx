import type { Inline } from '@/content/types';
import { InlineContent } from './InlineContent';

type DialogueProps = {
  title: Inline[];
  lines: { speaker: string; text: Inline[] }[];
};

/** Conversation as a dark console card (DESIGN `agent-console-card`): speaker label, then the line. */
export function Dialogue({ title, lines }: DialogueProps) {
  return (
    <figure className="tactile-card-matcha m-0 rounded-md p-5 md:p-6">
      <figcaption className="type-mono-label inline-block rounded-pill bg-on-dark/14 px-3 py-1 text-on-dark">
        <InlineContent inlines={title} />
      </figcaption>
      <dl className="m-0 mt-4 grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3 md:gap-x-6">
        {lines.map((line, index) => (
          <div key={index} className="contents">
            <dt className="type-mono-label rounded-pill bg-cohere-black/45 px-2.5 py-0.5 text-center text-muted">
              {line.speaker}
            </dt>
            <dd lang="ja-Latn" className="type-body-large m-0 text-on-dark">
              <InlineContent inlines={line.text} />
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
