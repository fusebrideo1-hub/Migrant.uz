export function stripMarkers(text: string): string {
  return text.replace(/\[green\](.*?)\[\/green\]/g, '$1');
}

export function extractKeywords(text: string): string[] {
  return [...text.matchAll(/\[green\](.*?)\[\/green\]/g)].map((m) => m[1]);
}

export function firstKeyword(text: string): string {
  return extractKeywords(text)[0] ?? stripMarkers(text).slice(0, 30);
}
