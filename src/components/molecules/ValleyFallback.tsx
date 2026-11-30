import type { ValleyMood } from "../../quarks/valley";

export interface ValleyFallbackProps {
  mood: ValleyMood;
}

/** Still renders of the same licensed model, without allocating a GPU context. */
const ValleyFallback = ({ mood }: ValleyFallbackProps) => {
  return (
    <picture
      className={`valley-fallback valley-fallback--${mood}`}
      aria-hidden="true"
    >
      <source
        media="(max-width: 600px)"
        srcSet="/models/valley/valley-poster-mobile.webp"
      />
      <img
        src="/models/valley/valley-poster.webp"
        alt=""
        width={1328}
        height={648}
        fetchPriority="high"
      />
    </picture>
  );
};

export default ValleyFallback;
