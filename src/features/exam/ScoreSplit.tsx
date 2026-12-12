import { InlineContent } from '@/components/content/InlineContent';
import { Reveal } from '@/components/motion/Reveal';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { plainText } from '@/lib/text';
import { splitNumber, type TableBlock } from './examBlocks';

type ScoreSplitProps = {
  table: TableBlock;
};

/** One card per exam part (DESIGN `capability-card`: top rule only, no box). */
export function ScoreSplit({ table }: ScoreSplitProps) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {table.rows.map((row, index) => {
        const { number, title } = splitNumber(plainText(row[0] ?? []));
        return (
          <li key={index}>
            <Reveal delay={index * 0.08} className="tactile-card h-full rounded-md p-6">
              <div className="flex items-center justify-between gap-4">
                <MonoLabel className="rounded-pill bg-pale-green px-3 py-1 text-primary">
                  {number ? `PART 0${number}` : ''}
                </MonoLabel>
                <MonoLabel className="rounded-pill border border-yuzu-edge bg-yuzu px-3 py-1 text-ink">
                  <InlineContent inlines={row[1] ?? []} /> คะแนน
                </MonoLabel>
              </div>
              <h3 className="type-card-heading mt-4 text-ink">{title}</h3>
              <p className="type-body-large mt-2 text-body-muted">
                <InlineContent inlines={row[2] ?? []} />
              </p>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
