<<<<<<< HEAD
/**
 * Helper function to extract @username tags from post/comment text
 */
export const extractMentions = (text: string): string[] => {
  if (!text) return [];
  // Match @username (alphanumeric, underscores, hyphens, dots)
  const matches = text.match(/@([a-zA-Z0-9_.-]+)/g);
  if (!matches) return [];
  // Clean up leading '@' and return unique list
  return Array.from(new Set(matches.map((m) => m.substring(1).trim()).filter(Boolean)));
=======
/**
 * Helper function to extract @username tags from post/comment text
 */
export const extractMentions = (text: string): string[] => {
  if (!text) return [];
  // Match @username (alphanumeric, underscores, hyphens, dots)
  const matches = text.match(/@([a-zA-Z0-9_.-]+)/g);
  if (!matches) return [];
  // Clean up leading '@' and return unique list
  return Array.from(new Set(matches.map((m) => m.substring(1).trim()).filter(Boolean)));
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};