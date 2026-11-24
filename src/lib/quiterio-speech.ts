/** Split spoken answers without dropping the end of long catalogue results. */
export function speechChunks(text: string, limit = 1200): string[] {
  const clean = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_#`~]/g, '').trim();
  const chunks: string[] = [];
  let rest = clean;
  while (rest.length > limit) {
    const candidate = rest.slice(0, limit);
    const breakAt = Math.max(candidate.lastIndexOf('. '), candidate.lastIndexOf(' '));
    const end = breakAt > limit / 2 ? breakAt + 1 : limit;
    chunks.push(rest.slice(0, end).trim());
    rest = rest.slice(end).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}