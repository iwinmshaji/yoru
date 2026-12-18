'use client';

import { useEffect, useRef } from 'react';

export default function HeroVideo() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.muted = true;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => (reduceMotion.matches ? video.pause() : video.play().catch(() => {}));
    sync();
    reduceMotion.addEventListener('change', sync);
    return () => reduceMotion.removeEventListener('change', sync);
  }, []);

  return (
    <video
      ref={videoRef}
      className="absolute inset-0 h-full w-full object-cover"
      poster="/hero/yoru-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
    >
      <source src="/hero/yoru-bg.mp4" type="video/mp4" />
    </video>
  );
}
