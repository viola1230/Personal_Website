export const MEDIA_BASE_URL = (
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "/portfolio"
).replace(/\/+$/, "");

export function mediaUrl(file: string): string {
  return `${MEDIA_BASE_URL}/${file.replace(/^\/+/, "")}`;
}
