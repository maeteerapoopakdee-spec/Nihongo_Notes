import { HeroTitle } from '@/components/motion/HeroTitle';
import { MonoLabel } from '@/components/ui/MonoLabel';

type PageHeroProps = {
  /** Small mono label above the title: the page's own name in English (Vocabulary, Oral exam...). */
  eyebrow: string;
  title: string;
  /** Line under the title: counts, facts or the prompt to choose a set. */
  subtitle?: string;
  /** Changes when the chosen set changes, so the title animates in again. */
  titleKey?: string;
};

/**
 * Page opening shared by every page, so all three have the same sizes and spacing at every width:
 * mono label, headline, one muted line. The set chips follow it.
 */
export function PageHero({ eyebrow, title, subtitle, titleKey = '' }: PageHeroProps) {
  return (
    <section className="pt-16 pb-6 text-center md:pt-10 md:pb-8 [@media(max-height:500px)]:py-4">
      <div className="inline-flex items-center gap-2 rounded-pill border-2 border-yuzu-edge bg-yuzu px-4 py-1.5 shadow-[0_3px_0_var(--color-yuzu-edge)]">
        <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
        <MonoLabel className="text-ink">{eyebrow}</MonoLabel>
      </div>
      <HeroTitle key={titleKey} className="type-product-display mt-4 text-ink">
        {title}
      </HeroTitle>
      {subtitle && <p className="type-body-large mt-2.5 text-body-muted">{subtitle}</p>}
    </section>
  );
}
