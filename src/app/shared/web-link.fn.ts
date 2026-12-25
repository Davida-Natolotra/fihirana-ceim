export interface LinkPlatform {
  id: string;
  label: string;
  svgIcon?: string; // Registered brand icon (see brand-icons.ts)
  icon?: string; // Material icon used when there is no brand icon
}

const PLATFORMS: { hosts: RegExp; platform: LinkPlatform }[] = [
  {hosts: /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/, platform: {id: 'youtube', label: 'YouTube', svgIcon: 'brand-youtube'}},
  {hosts: /(^|\.)(spotify\.com|spotify\.link)$/, platform: {id: 'spotify', label: 'Spotify', svgIcon: 'brand-spotify'}},
  {hosts: /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/, platform: {id: 'facebook', label: 'Facebook', svgIcon: 'brand-facebook'}},
  {hosts: /(^|\.)(instagram\.com)$/, platform: {id: 'instagram', label: 'Instagram', svgIcon: 'brand-instagram'}},
  {hosts: /(^|\.)(tiktok\.com)$/, platform: {id: 'tiktok', label: 'TikTok', svgIcon: 'brand-tiktok'}},
  {hosts: /(^|\.)(soundcloud\.com|on\.soundcloud\.com)$/, platform: {id: 'soundcloud', label: 'SoundCloud', svgIcon: 'brand-soundcloud'}},
];

const OTHER: LinkPlatform = {id: 'web', label: 'Site web', icon: 'language'};

// Accepts "youtube.com/..." as well as full URLs; returns null when it is not a web address
export function normalizeWebLink(value: string | null | undefined): string | null {
  const text = (value ?? '').trim();
  if (!text) return null;
  const withScheme = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function linkPlatform(value: string | null | undefined): LinkPlatform | null {
  const link = normalizeWebLink(value);
  if (!link) return null;
  const host = new URL(link).hostname.toLowerCase().replace(/^www\./, '');
  return PLATFORMS.find((p) => p.hosts.test(host))?.platform ?? OTHER;
}
