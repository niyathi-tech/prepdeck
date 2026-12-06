// A–Z, with numbers in natural order: "2 - Scope" comes before "10 - Classes"
export const byName = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
