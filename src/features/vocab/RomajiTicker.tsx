type RomajiTickerProps = {
  words: string[];
};

/**
 * Slow continuous strip of words under the hero (DESIGN `trust-logo-strip` feel). Purely decorative,
 * hidden from assistive technology; static and wrapped when reduced motion is requested.
 */
export function RomajiTicker({ words }: RomajiTickerProps) {
  if (words.length === 0) return null;
  return (
    <div aria-hidden="true" className="ticker py-6">
      <div className="ticker-track">
        {[1, 2].map((copy) => (
          <ul
            key={copy}
            data-copy={copy}
            lang="ja-Latn"
            className="flex shrink-0 items-center gap-2.5 pr-2.5"
          >
            {words.map((word, index) => (
              <li
                key={index}
                className="type-caption rounded-pill border-2 border-hairline bg-surface px-4 py-1.5 font-medium whitespace-nowrap text-body-muted shadow-[0_2px_0_var(--color-hairline)]"
              >
                {word}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
