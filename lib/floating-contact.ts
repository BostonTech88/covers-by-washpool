export type ContactRect = { top: number; bottom: number; left: number; right: number };

// Keep the right-hand contact button below content where possible, moving it
// above an overlapping control without changing the page layout.
export function contactTop(
  button: ContactRect,
  obstacles: ContactRect[],
  viewportTop: number,
): number {
  const height = button.bottom - button.top;
  let top = button.top;
  for (let i = 0; i <= obstacles.length; i++) {
    const hits = obstacles.filter(r =>
      r.right > button.left - 8 && r.left < button.right + 8 &&
      r.bottom > top - 8 && r.top < top + height + 8,
    );
    if (!hits.length) return top;
    const next = Math.min(...hits.map(r => r.top)) - height - 8;
    if (next < viewportTop + 8) return top;
    top = next;
  }
  return top;
}
