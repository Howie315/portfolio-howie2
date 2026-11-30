/** Apply each scene's resolution budget, including its mobile cap. */
export const getScenePixelRatio = (
  maxDpr: number,
  mobileMaxDpr = maxDpr,
): number => {
  if (typeof window === "undefined") return 1;

  const cap = window.innerWidth <= 600 ? mobileMaxDpr : maxDpr;

  return Math.min(window.devicePixelRatio || 1, cap);
};
