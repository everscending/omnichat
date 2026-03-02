/**
 * Convert a channel name to a URL-friendly slug
 * - Lowercase
 * - Replace spaces with dashes
 * - Remove special characters
 */
export function channelNameToSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with dashes
    .replace(/[^a-z0-9-]/g, "") // Remove special characters
    .replace(/-+/g, "-") // Replace multiple dashes with single dash
    .replace(/^-|-$/g, ""); // Remove leading/trailing dashes
}

/**
 * Find a channel by its slug
 */
export function findChannelBySlug(
  channels: Array<{ id: string; name: string }>,
  slug: string
): { id: string; name: string } | null {
  return (
    channels.find((channel) => channelNameToSlug(channel.name) === slug) || null
  );
}

