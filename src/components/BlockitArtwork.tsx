import React from 'react';
import { Globe, Shield } from 'lucide-react';

/**
 * Exact pixel-grid SVG wordmark for "blockit" matching the screenshot geometry.
 */
export function BlockitWordmark({ className = 'h-6 w-auto' }: { className?: string }) {
  // Grid unit = 4px. Total height = 5 units = 20px.
  // Letters: b(3), l(1), o(3), c(3), k(3), i(1), t(3) with 1-unit gaps -> 3+1+1+1+3+1+3+1+3+1+1+1+3 = 23 units = 92px
  return (
    <svg
      viewBox="0 0 92 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="blockit"
      role="img"
    >
      <g fill="#4A433F">
        {/* b (x: 0..12) */}
        <rect x="0" y="0" width="4.2" height="20" />
        <rect x="3.8" y="8" width="8.2" height="4.2" />
        <rect x="8" y="11.8" width="4" height="4.4" />
        <rect x="3.8" y="16" width="8.2" height="4" />

        {/* l (x: 16..20) */}
        <rect x="16" y="0" width="4" height="20" />

        {/* o (x: 24..36) */}
        <rect x="24" y="8" width="12" height="4.2" />
        <rect x="24" y="11.8" width="4.2" height="4.4" />
        <rect x="31.8" y="11.8" width="4.2" height="4.4" />
        <rect x="24" y="16" width="12" height="4" />

        {/* c (x: 40..52) */}
        <rect x="40" y="8" width="12" height="4.2" />
        <rect x="40" y="11.8" width="4.2" height="4.4" />
        <rect x="40" y="16" width="12" height="4" />

        {/* k (x: 56..68) */}
        <rect x="56" y="0" width="4.2" height="20" />
        <rect x="64" y="8" width="4" height="4.2" />
        <rect x="59.8" y="11.8" width="4.4" height="4.4" />
        <rect x="64" y="16" width="4" height="4" />

        {/* i (x: 72..76) */}
        <rect x="72" y="0" width="4" height="4" />
        <rect x="72" y="8" width="4" height="12" />

        {/* t (x: 80..92) */}
        <rect x="84" y="0" width="4.2" height="20" />
        <rect x="80" y="8" width="12" height="4.2" />
        <rect x="88" y="16" width="4" height="4" />
      </g>
    </svg>
  );
}

const DIGIT_GRIDS: Record<string, number[][]> = {
  '0': [
    [1, 1, 1],
    [1, 0, 1],
    [1, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
  ],
  '1': [[1], [1], [1], [1], [1]],
  '2': [
    [1, 1, 1],
    [0, 0, 1],
    [1, 1, 1],
    [1, 0, 0],
    [1, 1, 1],
  ],
  '3': [
    [1, 1, 1],
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 1],
    [1, 1, 1],
  ],
  '4': [
    [1, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 0, 1],
    [0, 0, 1],
  ],
  '5': [
    [1, 1, 1],
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 1],
    [1, 1, 1],
  ],
  '6': [
    [1, 1, 1],
    [1, 0, 0],
    [1, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ],
  '7': [
    [1, 1, 1],
    [0, 0, 1],
    [0, 0, 1],
    [0, 0, 1],
    [0, 0, 1],
  ],
  '8': [
    [1, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ],
  '9': [
    [1, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 0, 1],
    [1, 1, 1],
  ],
  ':': [[0], [1], [0], [1], [0]],
};

/**
 * Renders chunky Blockit LCD pixel numerals (e.g. "01:16") in burnt terracotta #9B4426.
 */
export function PixelTimeDisplay({
  value,
  dimColon = false,
  className = 'h-[72px] w-auto',
  digitColor = '#9B4426',
  colonColor = '#B97962',
}: {
  value: string;
  dimColon?: boolean;
  className?: string;
  digitColor?: string;
  colonColor?: string;
}) {
  const unit = 12;
  const rects: React.ReactNode[] = [];
  let cursorX = 0;

  const chars = value.split('');
  chars.forEach((ch, idx) => {
    const grid = DIGIT_GRIDS[ch];
    if (!grid) return;
    const cols = grid[0].length;
    const isColon = ch === ':';
    const fill = isColon ? (dimColon ? '#D6B4A7' : colonColor) : digitColor;

    grid.forEach((row, rIdx) => {
      row.forEach((cell, cIdx) => {
        if (cell === 1) {
          rects.push(
            <rect
              key={`${idx}-${rIdx}-${cIdx}`}
              x={cursorX + cIdx * unit}
              y={rIdx * unit}
              width={unit + 0.45}
              height={unit + 0.45}
              fill={fill}
            />,
          );
        }
      });
    });

    // Narrow spacing around colon and generous spacing between digits matching screenshot
    const gap = isColon || chars[idx + 1] === ':' ? unit * 0.9 : unit * 1.15;
    cursorX += cols * unit + (idx < chars.length - 1 ? gap : 0);
  });

  const totalWidth = Math.max(12, cursorX);
  const totalHeight = 5 * unit;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={value}
      role="img"
    >
      {rects}
    </svg>
  );
}

/**
 * Exact stylized luggage/bag icon with 3 bottom square blocks from Screenshot 1.
 */
export function PixelLuggageGraphic({
  active,
  className = 'w-[76px] h-[78px]',
}: {
  active: boolean;
  className?: string;
}) {
  const fill = active ? '#F04E18' : '#7D7774';
  return (
    <svg viewBox="0 0 76 78" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Left wing */}
      <rect x="2" y="15" width="16" height="44" fill={fill} />
      {/* Center body with cutout handle */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M22 4H54V59H22V4ZM29 10V13H47V10H29Z"
        fill={fill}
      />
      {/* Right wing */}
      <rect x="58" y="15" width="16" height="44" fill={fill} />
      {/* 3 bottom squares */}
      <rect x="11" y="66" width="11" height="11" fill={fill} />
      <rect x="33" y="66" width="11" height="11" fill={fill} />
      <rect x="55" y="66" width="11" height="11" fill={fill} />
    </svg>
  );
}

/**
 * Parachute icon inside circular charcoal badge matching Screenshot 1 & top-right header.
 */
export function ParachuteBadgeIcon({ size = 26 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-[#4A433F] text-white shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: size * 0.62, height: size * 0.62 }}
      >
        <path
          d="M4 11C4 6.58 7.58 3 12 3C16.42 3 20 6.58 20 11H4Z"
          fill="currentColor"
        />
        <path
          d="M5.5 11L12 19L18.5 11M9.5 11L12 19L14.5 11"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="20" r="1.4" fill="currentColor" />
      </svg>
    </span>
  );
}

/**
 * Coral padlock icon matching locked slots in Screenshots 1 & 2.
 */
export function CoralLockIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path
        d="M7.5 10V7.5C7.5 5.01 9.51 3 12 3C14.49 3 16.5 5.01 16.5 7.5V10"
        stroke="#E6997E"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="5" y="9.5" width="14" height="11.5" rx="3" fill="#E6997E" />
      <circle cx="12" cy="15.2" r="1.5" fill="#DFDFDE" />
    </svg>
  );
}

/**
 * Renders crisp rounded-square app/website brand tiles matching Screenshot 1's iconic tiles.
 */
export function BrandAppTile({
  brandKey,
  name,
  size = 42,
}: {
  brandKey: string;
  name: string;
  size?: number;
}) {
  const s = size;
  switch (brandKey) {
    case 'whatsapp':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#25D366] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="none">
            <path
              d="M12 3.2C7.14 3.2 3.2 7.14 3.2 12c0 1.67.47 3.24 1.28 4.58L3.4 20.6l4.14-1.05A8.75 8.75 0 0012 20.8c4.86 0 8.8-3.94 8.8-8.8S16.86 3.2 12 3.2z"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M9.6 8.8c-.2-.45-.4-.46-.6-.47h-.5c-.17 0-.45.06-.68.32-.23.26-.9.88-.9 2.14s.92 2.48 1.05 2.65c.13.17 1.78 2.83 4.38 3.85 2.16.85 2.6.68 3.07.64.47-.04 1.5-.62 1.72-1.22.21-.6.21-1.12.15-1.22-.06-.1-.23-.16-.5-.29-.26-.13-1.54-.76-1.78-.85-.24-.09-.41-.13-.58.13-.17.26-.67.85-.82 1.02-.15.17-.3.2-.56.07-.26-.13-1.1-.41-2.1-1.3-.78-.7-1.3-1.56-1.45-1.82-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.09-.17.04-.32-.02-.45-.06-.13-.57-1.4-.79-1.92z"
              fill="white"
            />
          </svg>
        </div>
      );
    case 'instagram':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-gradient-to-b from-[#D2D4D6] to-[#B4B7BA] border border-black/10 shadow-xs"
          style={{ width: s, height: s }}
        >
          <div className="w-[74%] h-[74%] rounded-[8px] bg-[#E5E6E7] border border-black/10 flex items-center justify-center relative">
            <div className="w-[52%] h-[52%] rounded-full bg-[#2E3136] border-[2.5px] border-[#F4F4F4] flex items-center justify-center">
              <div className="w-[42%] h-[42%] rounded-full bg-[#131518]" />
            </div>
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#4A433F]" />
          </div>
        </div>
      );
    case 'youtube':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#141414] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <div className="w-[68%] h-[48%] rounded-[6px] bg-[#FF0000] flex items-center justify-center">
            <svg viewBox="0 0 12 12" className="w-[46%] h-[46%]" fill="white">
              <path d="M3 2.2L10 6L3 9.8V2.2Z" />
            </svg>
          </div>
        </div>
      );
    case 'discord':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#5865F2] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <svg viewBox="0 0 24 24" className="w-[62%] h-[62%]" fill="currentColor">
            <path d="M19.27 5.33A17.2 17.2 0 0014.9 4c-.2.35-.43.82-.58 1.18a15.9 15.9 0 00-4.64 0C9.53 4.82 9.3 4.35 9.1 4a17.1 17.1 0 00-4.38 1.33C1.96 9.45 1.2 13.48 1.58 17.45a17.4 17.4 0 005.37 2.71c.43-.59.82-1.22 1.15-1.88-.63-.24-1.24-.53-1.81-.87.15-.11.3-.23.44-.35 3.49 1.62 7.28 1.62 10.73 0 .14.12.29.24.44.35-.57.34-1.18.63-1.81.87.33.66.72 1.29 1.15 1.88a17.3 17.3 0 005.38-2.71c.45-4.61-.76-8.6-3.35-12.12zM8.68 15.02c-1.05 0-1.91-.96-1.91-2.14 0-1.18.85-2.14 1.91-2.14 1.07 0 1.93.96 1.91 2.14 0 1.18-.85 2.14-1.91 2.14zm6.64 0c-1.05 0-1.91-.96-1.91-2.14 0-1.18.85-2.14 1.91-2.14 1.07 0 1.93.96 1.91 2.14 0 1.18-.84 2.14-1.91 2.14z" />
          </svg>
        </div>
      );
    case 'x':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#111111] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <svg viewBox="0 0 24 24" className="w-[54%] h-[54%]" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
      );
    case 'tiktok':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#121212] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <svg viewBox="0 0 24 24" className="w-[56%] h-[56%]" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.81a8.26 8.26 0 004.76 1.5V6.87a4.8 4.8 0 01-1-.18z" />
          </svg>
        </div>
      );
    case 'reddit':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#FF4500] text-white shadow-xs font-bold text-sm"
          style={{ width: s, height: s }}
        >
          r/
        </div>
      );
    case 'facebook':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#1877F2] text-white shadow-xs font-bold text-xl"
          style={{ width: s, height: s }}
        >
          f
        </div>
      );
    case 'twitch':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#9146FF] text-white shadow-xs font-bold text-xs tracking-tight"
          style={{ width: s, height: s }}
        >
          TV
        </div>
      );
    case 'steam':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#1B2838] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <svg viewBox="0 0 24 24" className="w-[56%] h-[56%]" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="15" cy="9" r="3" />
            <circle cx="8" cy="16" r="2.5" />
            <path d="M10 14.5l3.5-3.5" />
          </svg>
        </div>
      );
    case 'telegram':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#26A5E4] text-white shadow-xs"
          style={{ width: s, height: s }}
        >
          <svg viewBox="0 0 24 24" className="w-[56%] h-[56%]" fill="currentColor">
            <path d="M21.2 4.4L2.8 11.5c-.9.35-.89 1.65.02 1.98l4.58 1.63 1.78 5.66c.24.76 1.22.96 1.74.36l2.58-2.96 4.78 3.52c.66.49 1.6.13 1.77-.67l3.08-14.5c.2-.93-.7-1.7-1.93-1.12z" />
          </svg>
        </div>
      );
    case 'netflix':
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#141414] text-[#E50914] shadow-xs font-black text-lg"
          style={{ width: s, height: s }}
        >
          N
        </div>
      );
    default:
      return (
        <div
          className="inline-flex items-center justify-center rounded-[11px] bg-[#4A433F] text-white shadow-xs"
          style={{ width: s, height: s }}
          title={name}
        >
          {brandKey === 'exe' ? (
            <Shield className="w-[50%] h-[50%]" />
          ) : (
            <Globe className="w-[50%] h-[50%]" />
          )}
        </div>
      );
  }
}

/**
 * 4 Bottom Navigation icons matching the exact silhouettes in Screenshots 1 & 2.
 */
export function NavStopwatchIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <rect x="9.5" y="2" width="5" height="2" rx="0.8" fill="currentColor" />
      <circle cx="12" cy="13.5" r="7.5" fill="currentColor" />
      <rect
        x="11.2"
        y="9"
        width="1.6"
        height="4.8"
        rx="0.8"
        fill={active ? '#4A433F' : '#F7F7F6'}
      />
    </svg>
  );
}

export function NavBagIcon({ active, showDot }: { active: boolean; showDot?: boolean }) {
  return (
    <span className="relative inline-flex items-center justify-center">
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
        <rect x="3" y="8" width="3.5" height="11" rx="0.6" fill="currentColor" />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M8 5H16V19H8V5ZM10 7V8.5H14V7H10Z"
          fill="currentColor"
        />
        <rect x="17.5" y="8" width="3.5" height="11" rx="0.6" fill="currentColor" />
      </svg>
      {showDot && (
        <span
          className={`absolute -top-0.5 -right-1 w-2 h-2 ${
            active ? 'bg-[#F04E18]' : 'bg-[#F04E18]'
          }`}
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export function NavGridIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <rect x="4.5" y="4.5" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
      <rect x="13" y="4.5" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
      <rect x="4.5" y="13" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
      <rect x="13" y="13" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
    </svg>
  );
}

export function NavStatsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
      <rect x="5" y="11" width="3" height="8" rx="0.6" fill="currentColor" />
      <rect x="10.5" y="5" width="3" height="14" rx="0.6" fill="currentColor" />
      <rect x="16" y="14" width="3" height="5" rx="0.6" fill="currentColor" />
    </svg>
  );
}
