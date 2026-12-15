'use client';

import React, { useId } from 'react';

interface SeasonalArcGreetingProps {
  text: string;
  accentColor: string;
  secondaryColor: string;
  width?: number;
}

/**
 * Animated curved semi-circle greeting ("Merry Christmas", "Happy New Year", etc.)
 * designed to arch gracefully above the seasonal scene.
 */
export function SeasonalArcGreeting({
  text,
  accentColor,
  secondaryColor,
  width = 240,
}: SeasonalArcGreetingProps) {
  const uid = useId().replace(/:/g, '');
  const pathId = `arc-path-${uid}`;
  const gradId = `arc-grad-${uid}`;
  const upper = text.toUpperCase();
  const fontSize = upper.length > 18 ? 14.5 : upper.length > 14 ? 16 : 18.5;

  return (
    <svg
      viewBox="0 0 260 72"
      width={width}
      height={Math.round((width * 72) / 260)}
      className="osieka-arc-greeting overflow-visible select-none"
      role="img"
      aria-label={text}
    >
      <defs>
        <path id={pathId} d="M 18,64 A 112,72 0 0,1 242,64" fill="none" />
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={accentColor}>
            <animate
              attributeName="stop-color"
              values={`${accentColor};#D4AF37;${secondaryColor};${accentColor}`}
              dur="4.5s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="50%" stopColor="#D4AF37">
            <animate
              attributeName="stop-color"
              values={`#D4AF37;${accentColor};#D4AF37`}
              dur="4.5s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="100%" stopColor={secondaryColor}>
            <animate
              attributeName="stop-color"
              values={`${secondaryColor};#D4AF37;${accentColor};${secondaryColor}`}
              dur="4.5s"
              repeatCount="indefinite"
            />
          </stop>
        </linearGradient>
      </defs>

      <text
        fill={`url(#${gradId})`}
        fontSize={fontSize}
        fontWeight="800"
        letterSpacing="2.2"
        className="font-osieka-serif"
      >
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {upper}
        </textPath>
      </text>
    </svg>
  );
}
