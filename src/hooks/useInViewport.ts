import { useEffect, useState, type RefObject } from "react";

export const useInViewport = (
  ref: RefObject<HTMLElement | null>,
  margin = 0,
  threshold = 0,
): boolean => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "function") {
      const observer = new IntersectionObserver(
        ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
        { rootMargin: `${margin}px 0px`, threshold },
      );
      observer.observe(element);
      return () => observer.disconnect();
    }

    const updateBounds = (): void => {
      const rect = element.getBoundingClientRect();
      setVisible(rect.bottom >= -margin && rect.top <= innerHeight + margin);
    };
    updateBounds();
    window.addEventListener("scroll", updateBounds, { passive: true });
    window.addEventListener("resize", updateBounds);
    return () => {
      window.removeEventListener("scroll", updateBounds);
      window.removeEventListener("resize", updateBounds);
    };
  }, [ref, margin, threshold]);

  return visible;
};
