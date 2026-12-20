'use client';
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions -- Focusable native scroll region supports arrow/Home/End keys without making quotation content a widget. */
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Region remains the existing div scroll-track and ref contract. */
import { ContentText } from '@/components/content/fields';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
const stories = [
  'ruth',
  'kelly-birth-certificate',
  'dawn',
  'kelly-food',
  'ivory',
  'karla',
  'renee',
] as const;
const googleReviews = [
  {
    name: 'Jonathan Gauthier',
    quote: 'Super helpful u honestly save money going here …',
  },
  {
    name: 'Rickland & Lizette Scholz',
    quote: 'This place is a blessing .very helpful and no judgments …',
  },
  { name: 'Don Witt', quote: '… always helpful for him' },
];
// Read directly on Google Maps December 14, 2026. Short verbatim excerpts;
// no inferred dates, ratings, or claim that this is the complete review set.
const googleSource =
  'https://www.google.com/maps/place/Project+Starburst/@43.6974258,-85.4846343,17z/data=!4m8!3m7!1s0x8818d32c0a6f9503:0x6b801c92d8c694eb!8m2!3d43.6974258!4d-85.4846343!9m1!1b1!16s%2Fg%2F1tgzbz50';
export function Testimonials() {
  const track = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState([1, 1]);
  const total = stories.length + googleReviews.length;
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const bounds = element.getBoundingClientRect();
      const visible = Array.from(element.children)
        .map((card, index) => ({ index, bounds: card.getBoundingClientRect() }))
        .filter(
          (card) =>
            card.bounds.right > bounds.left + 25 &&
            card.bounds.left < bounds.right - 25,
        );
      if (visible.length)
        setRange((previous) => {
          const next = [
            visible[0].index + 1,
            visible[visible.length - 1].index + 1,
          ];
          return previous[0] === next[0] && previous[1] === next[1]
            ? previous
            : next;
        });
    };
    update();
    element.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer =
      typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
    observer?.observe(element);
    return () => {
      element.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, []);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    const maximum = element.scrollWidth - element.clientWidth;
    const first = element.children[0] as HTMLElement | undefined;
    const step = (first?.getBoundingClientRect().width ?? 295) + 16;
    const left =
      direction > 0 && element.scrollLeft >= maximum - 3
        ? 0
        : direction < 0 && element.scrollLeft <= 3
          ? maximum
          : Math.min(
              maximum,
              Math.max(0, element.scrollLeft + direction * step),
            );
    element.scrollTo({
      left,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  };
  return (
    <section className="section stories" aria-labelledby="stories-title">
      <h2 id="stories-title">Real Stories, Real Impact</h2>
      <div
        id="community-stories"
        ref={track}
        className="story-track"
        role="region"
        // Keyboard users need focus here to scroll the story track.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        aria-label="Community stories. Swipe or use the arrow keys to read more."
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            move(event.key === 'ArrowRight' ? 1 : -1);
          }
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            event.currentTarget.scrollTo({
              left: event.key === 'Home' ? 0 : event.currentTarget.scrollWidth,
              behavior: 'instant',
            });
          }
        }}
      >
        {stories.map((id) => (
          <blockquote key={id}>
            <p>
              <ContentText fieldId={`stories.${id}.quote`} />
            </p>
            <cite>
              – <ContentText fieldId={`stories.${id}.name`} />
            </cite>
          </blockquote>
        ))}
        {googleReviews.map((review) => (
          <blockquote key={review.name}>
            <p>{review.quote}</p>
            <footer>
              <cite>– {review.name}</cite>
              <a
                className="story-source"
                href={googleSource}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google review excerpt
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </footer>
          </blockquote>
        ))}
      </div>
      <div className="story-controls">
        <button
          aria-label="Previous stories"
          type="button"
          aria-controls="community-stories"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <span className="story-count" aria-live="polite" aria-atomic="true">
          {range[0]}–{range[1]} of {total}
        </span>
        <button
          aria-label="Next stories"
          type="button"
          aria-controls="community-stories"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
