const wrappingQuotes = /^["'“”‘’]+|["'“”‘’]+$/g;

export const normalizeSearchTerm = (value) =>
  (typeof value === 'string' ? value : '')
    .trim()
    .replace(wrappingQuotes, '')
    .trim();
