import React from 'react';
import { Globe, Mail, MessageCircle, Github, Linkedin } from 'lucide-react';

export type SocialPlatformId =
  | 'instagram'
  | 'x'
  | 'youtube'
  | 'tiktok'
  | 'threads'
  | 'bluesky'
  | 'behance'
  | 'dribbble'
  | 'figma'
  | 'medium'
  | 'devto'
  | 'substack'
  | 'discord'
  | 'telegram'
  | 'twitch'
  | 'spotify'
  | 'codepen'
  | 'facebook'
  | 'github'
  | 'linkedin'
  | 'whatsapp'
  | 'website';

export interface DetectedSocialLink {
  id: SocialPlatformId;
  label: string;
  url: string;
  hoverClass: string;
}

export function normalizeSafeSocialUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^mailto:/i.test(trimmed)) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function detectSocialPlatform(rawUrl: string): DetectedSocialLink | null {
  const safeUrl = normalizeSafeSocialUrl(rawUrl);
  if (!safeUrl) return null;

  let host = '';
  try {
    host = new URL(safeUrl).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }

  const matchHost = (domains: string[]) =>
    domains.some((domain) => host === domain || host.endsWith(`.${domain}`));

  if (matchHost(['instagram.com', 'instagr.am'])) {
    return { id: 'instagram', label: 'Instagram', url: safeUrl, hoverClass: 'hover:text-pink-400' };
  }
  if (matchHost(['x.com', 'twitter.com'])) {
    return { id: 'x', label: 'X (Twitter)', url: safeUrl, hoverClass: 'hover:text-white' };
  }
  if (matchHost(['youtube.com', 'youtu.be'])) {
    return { id: 'youtube', label: 'YouTube', url: safeUrl, hoverClass: 'hover:text-red-400' };
  }
  if (matchHost(['tiktok.com'])) {
    return { id: 'tiktok', label: 'TikTok', url: safeUrl, hoverClass: 'hover:text-cyan-300' };
  }
  if (matchHost(['threads.net', 'threads.com'])) {
    return { id: 'threads', label: 'Threads', url: safeUrl, hoverClass: 'hover:text-white' };
  }
  if (matchHost(['bsky.app', 'bluesky.social'])) {
    return { id: 'bluesky', label: 'Bluesky', url: safeUrl, hoverClass: 'hover:text-sky-400' };
  }
  if (matchHost(['behance.net'])) {
    return { id: 'behance', label: 'Behance', url: safeUrl, hoverClass: 'hover:text-blue-400' };
  }
  if (matchHost(['dribbble.com'])) {
    return { id: 'dribbble', label: 'Dribbble', url: safeUrl, hoverClass: 'hover:text-pink-400' };
  }
  if (matchHost(['figma.com'])) {
    return { id: 'figma', label: 'Figma', url: safeUrl, hoverClass: 'hover:text-purple-400' };
  }
  if (matchHost(['medium.com'])) {
    return { id: 'medium', label: 'Medium', url: safeUrl, hoverClass: 'hover:text-white' };
  }
  if (matchHost(['dev.to'])) {
    return { id: 'devto', label: 'Dev.to', url: safeUrl, hoverClass: 'hover:text-white' };
  }
  if (matchHost(['substack.com'])) {
    return { id: 'substack', label: 'Substack', url: safeUrl, hoverClass: 'hover:text-orange-400' };
  }
  if (matchHost(['discord.gg', 'discord.com', 'discordapp.com'])) {
    return { id: 'discord', label: 'Discord', url: safeUrl, hoverClass: 'hover:text-indigo-400' };
  }
  if (matchHost(['t.me', 'telegram.me', 'telegram.org'])) {
    return { id: 'telegram', label: 'Telegram', url: safeUrl, hoverClass: 'hover:text-sky-400' };
  }
  if (matchHost(['twitch.tv'])) {
    return { id: 'twitch', label: 'Twitch', url: safeUrl, hoverClass: 'hover:text-purple-400' };
  }
  if (matchHost(['spotify.com', 'open.spotify.com'])) {
    return { id: 'spotify', label: 'Spotify', url: safeUrl, hoverClass: 'hover:text-emerald-400' };
  }
  if (matchHost(['codepen.io'])) {
    return { id: 'codepen', label: 'CodePen', url: safeUrl, hoverClass: 'hover:text-white' };
  }
  if (matchHost(['facebook.com', 'fb.com'])) {
    return { id: 'facebook', label: 'Facebook', url: safeUrl, hoverClass: 'hover:text-blue-400' };
  }
  if (matchHost(['github.com'])) {
    return { id: 'github', label: 'GitHub', url: safeUrl, hoverClass: 'hover:text-[#3B82F6]' };
  }
  if (matchHost(['linkedin.com'])) {
    return { id: 'linkedin', label: 'LinkedIn', url: safeUrl, hoverClass: 'hover:text-[#3B82F6]' };
  }
  if (matchHost(['wa.me', 'whatsapp.com'])) {
    return { id: 'whatsapp', label: 'WhatsApp', url: safeUrl, hoverClass: 'hover:text-emerald-400' };
  }

  return {
    id: 'website',
    label: host,
    url: safeUrl,
    hoverClass: 'hover:text-[#3B82F6]',
  };
}

export const SocialPlatformIcon: React.FC<{
  platform: SocialPlatformId;
  size?: number;
  className?: string;
}> = ({ platform, size = 18, className }) => {
  switch (platform) {
    case 'github':
      return <Github size={size} className={className} />;
    case 'linkedin':
      return <Linkedin size={size} className={className} />;
    case 'whatsapp':
      return <MessageCircle size={size} className={className} />;
    case 'instagram':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'x':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case 'threads':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M15.5 11.5c0 2-1.2 3.5-3.3 3.5-1.6 0-2.7-1-2.7-2.4 0-1.5 1.2-2.4 3-2.4 1.2 0 2.2.3 3 .8 0-2.4-1.2-3.5-3.2-3.5-1.3 0-2.3.5-2.9 1.3" />
        </svg>
      );
    case 'bluesky':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 10.8C9.8 6.8 5.2 3.6 3.2 4.8c-1.5.9-.7 5.2.5 7.4 1 1.8 2.8 2.4 4.7 2.2-2.6.4-4.2 1.8-2.8 4.1 1.4 2.2 4.8.7 6.4-2.5 1.6 3.2 5 4.7 6.4 2.5 1.4-2.3-.2-3.7-2.8-4.1 1.9.2 3.7-.4 4.7-2.2 1.2-2.2 2-6.5.5-7.4-2-1.2-6.6 2-8.8 6Z" />
        </svg>
      );
    case 'behance':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M3 7h5.2a2.3 2.3 0 0 1 0 4.6H3V7Zm0 4.6h5.8a2.5 2.5 0 0 1 0 5H3v-5Z" />
          <path d="M14.5 14h6.5a3.2 3.2 0 1 0-1 2.4" />
          <path d="M15 8h5" />
        </svg>
      );
    case 'dribbble':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
          <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
          <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
        </svg>
      );
    case 'figma':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z" />
          <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" />
          <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z" />
          <path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z" />
          <path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z" />
        </svg>
      );
    case 'discord':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M9 12a1 1 0 1 0 0 .01M15 12a1 1 0 1 0 0 .01" />
          <path d="M7.5 7.5c2.7-1.1 6.3-1.1 9 0" />
          <path d="M7 16.5c3 1.3 7 1.3 10 0" />
          <path d="M15.5 17c0 1 1.5 3 2 3 1.5 0 2.833-1.667 3.5-3 .667-1.667.5-5.833-1.5-11.5-1.457-1.015-3-1.34-4.5-1.5l-.972 1.923a11.913 11.913 0 0 0-4.053 0L9 4c-1.5.16-3.043.485-4.5 1.5-2 5.667-2.167 9.833-1.5 11.5.667 1.333 2 3 3.5 3 .5 0 2-2 2-3" />
        </svg>
      );
    case 'telegram':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case 'twitch':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7" />
        </svg>
      );
    case 'spotify':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M8 15c2.5-1 5.5-1 8 .5" />
          <path d="M7.5 12c3-1.2 6.5-1.2 9.5.6" />
          <path d="M7 9c3.5-1.3 7.5-1.3 11 .7" />
        </svg>
      );
    case 'codepen':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
          <line x1="12" x2="12" y1="22" y2="15.5" />
          <polyline points="22 8.5 12 15.5 2 8.5" />
          <polyline points="2 15.5 12 8.5 22 15.5" />
          <line x1="12" x2="12" y1="2" y2="8.5" />
        </svg>
      );
    case 'facebook':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'medium':
    case 'devto':
    case 'substack':
      return <Mail size={size} className={className} />;
    default:
      return <Globe size={size} className={className} />;
  }
};
