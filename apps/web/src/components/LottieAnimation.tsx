'use client';

import React, { useEffect, useState } from 'react';
import { Lottie } from 'lottie-react';

const animationCache = new Map<string, object>();

interface LottieAnimationProps {
  src: string; // e.g. '/animations/snowman.json'
  className?: string;
  style?: React.CSSProperties;
  loop?: boolean;
  autoplay?: boolean;
  ariaLabel?: string;
}

export function LottieAnimation({
  src,
  className,
  style,
  loop = true,
  autoplay = true,
  ariaLabel,
}: LottieAnimationProps) {
  const [data, setData] = useState<object | null>(() => animationCache.get(src) || null);

  useEffect(() => {
    let mounted = true;
    const cached = animationCache.get(src);
    if (cached) {
      setData(cached);
      return;
    }

    fetch(src)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (mounted && json) {
          animationCache.set(src, json);
          setData(json);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [src]);

  if (!data) {
    return <span className={className} style={{ display: 'inline-block', ...style }} aria-hidden="true" />;
  }

  return (
    <span
      className={className}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', ...style }}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <Lottie
        src={data}
        loop={autoplay ? loop : false}
        autoplay={autoplay}
        style={{ width: '100%', height: '100%' }}
      />
    </span>
  );
}
