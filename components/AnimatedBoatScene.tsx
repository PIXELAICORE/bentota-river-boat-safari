'use client';

import { useEffect, useRef, useState } from 'react';
import { SafariImage } from './SafariImage';

interface AnimatedBoatSceneProps {
  src: string;
  alt: string;
  title: string;
  paused: boolean;
}

interface WakeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export function AnimatedBoatScene({
  src,
  alt,
  title,
  paused,
}: AnimatedBoatSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
      setHasError(false);
    };
    img.onerror = () => {
      setHasError(true);
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    if (!loaded || hasError || !canvasRef.current || !imgRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = 0;
    let startTime = performance.now();

    // Wake foam & water glint particles trailing from the boat stern & bow
    const particles: WakeParticle[] = [];
    const spawnWakeParticle = (w: number, h: number, driftX: number) => {
      // Stern wake trails behind the boat (approx x: 52%..57%, y: 63%..67%)
      const fromBow = Math.random() < 0.25;
      const baseX = fromBow ? w * 0.24 + driftX : w * 0.55 + driftX;
      const baseY = fromBow ? h * 0.635 : h * 0.645;
      particles.push({
        x: baseX + (Math.random() - 0.5) * 14,
        y: baseY + (Math.random() - 0.5) * 8,
        vx: fromBow ? 0.45 + Math.random() * 0.4 : 0.9 + Math.random() * 1.1,
        vy: (Math.random() - 0.45) * 0.28,
        radius: 1.5 + Math.random() * 3.5,
        alpha: 0.28 + Math.random() * 0.24,
        life: 0,
        maxLife: 65 + Math.random() * 55,
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      resize();
      const img = imgRef.current;
      if (!img) return;

      const w = canvas.width;
      const h = canvas.height;
      const elapsed = paused || prefersReduced ? 0 : (now - startTime) * 0.001;

      // Cover-fit image geometry with subtle camera tracking pan
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = w / h;
      const zoom = 1.08 + Math.sin(elapsed * 0.22) * 0.025;

      let drawW: number;
      let drawH: number;
      if (canvasAspect > imgAspect) {
        drawW = w * zoom;
        drawH = drawW / imgAspect;
      } else {
        drawH = h * zoom;
        drawW = drawH * imgAspect;
      }

      // Smooth lateral cruise pan + gentle buoyant vertical heave
      const panX = Math.sin(elapsed * 0.28) * (drawW - w) * 0.42;
      const bobY = Math.sin(elapsed * 1.35) * (h * 0.004);
      const offsetX = (w - drawW) * 0.5 + panX;
      const offsetY = (h - drawH) * 0.5 + bobY;

      ctx.clearRect(0, 0, w, h);

      // 1. Draw upper canopy, palms & boat hull cleanly
      const waterStartRatio = 0.61;
      const waterStartY = Math.floor(h * waterStartRatio);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, waterStartY + 2);
      ctx.clip();
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();

      // 2. Draw displaced, shimmering river water reflection below waterline
      const stripHeight = 4;
      for (let sy = waterStartY; sy < h; sy += stripHeight) {
        const depthRatio = (sy - waterStartY) / Math.max(1, h - waterStartY);
        const waveShift =
          Math.sin(sy * 0.065 - elapsed * 2.8) * (1.2 + depthRatio * 4.5) +
          Math.cos(sy * 0.03 + elapsed * 1.6) * (0.6 + depthRatio * 2.0);

        // Source coordinates mapped from destination y
        const srcY = ((sy - offsetY) / drawH) * img.naturalHeight;
        const srcH = (stripHeight / drawH) * img.naturalHeight;

        if (srcY >= 0 && srcY + srcH <= img.naturalHeight) {
          ctx.drawImage(
            img,
            0,
            srcY,
            img.naturalWidth,
            Math.max(1, srcH),
            offsetX + waveShift,
            sy,
            drawW,
            stripHeight + 0.75
          );
        }
      }

      // 3. Draw animated V-shaped boat wake lines & sunlit river ripples
      if (!paused && !prefersReduced) {
        if (particles.length < 48 && Math.random() < 0.55) {
          spawnWakeParticle(w, h, panX * 0.45);
        }

        // Subtle V-wake lines trailing behind the boat stern
        const sternX = w * 0.54 + panX * 0.45;
        const sternY = h * 0.655 + bobY;
        const wakePhase = (elapsed * 0.7) % 1;

        for (let k = 0; k < 3; k++) {
          const p = (wakePhase + k * 0.33) % 1;
          const alpha = (1 - p) * 0.24;
          const spread = 18 + p * w * 0.26;
          const trailLen = 35 + p * w * 0.32;

          ctx.strokeStyle = `rgba(226, 245, 240, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, (1 - p) * 2.4);
          ctx.beginPath();
          ctx.moveTo(sternX, sternY);
          ctx.quadraticCurveTo(
            sternX + trailLen * 0.45,
            sternY + spread * 0.28,
            sternX + trailLen,
            sternY + spread * 0.55
          );
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(sternX - w * 0.04, sternY + 4);
          ctx.quadraticCurveTo(
            sternX + trailLen * 0.42,
            sternY - spread * 0.12,
            sternX + trailLen * 0.92,
            sternY - spread * 0.24
          );
          ctx.stroke();
        }

        // Bow ripple ring at the wooden prow
        const bowX = w * 0.235 + panX * 0.45;
        const bowY = h * 0.64 + bobY;
        const bowRing = (elapsed * 0.95) % 1;
        ctx.strokeStyle = `rgba(235, 250, 246, ${((1 - bowRing) * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(
          bowX + bowRing * 28,
          bowY + bowRing * 6,
          14 + bowRing * 32,
          3 + bowRing * 7,
          -0.08,
          0,
          Math.PI * 2
        );
        ctx.stroke();

        // Update & draw gentle water wake foam particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.radius += 0.045;
          pt.life += 1;

          const progress = pt.life / pt.maxLife;
          if (progress >= 1) {
            particles.splice(i, 1);
            continue;
          }

          const currentAlpha = pt.alpha * (1 - progress);
          ctx.fillStyle = `rgba(230, 248, 244, ${currentAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, pt.radius * 2.2, pt.radius * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!paused && !prefersReduced) {
        animationId = window.requestAnimationFrame(drawFrame);
      }
    };

    animationId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationId);
    };
  }, [loaded, hasError, paused]);

  if (hasError) {
    return (
      <SafariImage
        src={src}
        alt={alt}
        fallbackTitle={title}
        priority
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <SafariImage
          src={src}
          alt={alt}
          fallbackTitle={title}
          priority
          className="w-full h-full object-cover"
        />
      )}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className={`w-full h-full block transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
