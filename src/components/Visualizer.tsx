import React, { useEffect, useRef } from "react";

interface VisualizerProps {
  isPlaying: boolean;
  isDJOnAir: boolean;
  accentColor: string; // e.g. "amber", "fuchsia", "cyan", "emerald"
}

export default function Visualizer({ isPlaying, isDJOnAir, accentColor }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        canvas.width = entry.contentRect.width;
        canvas.height = entry.contentRect.height;
      }
    });
    resizeObserver.observe(canvas.parentElement || canvas);

    canvas.width = canvas.parentElement?.clientWidth || 300;
    canvas.height = canvas.parentElement?.clientHeight || 60;

    const barsCount = 20;
    const barWidth = 6;
    const spacing = 4;
    
    // Track random heights to simulate music bands
    const heights = Array(barsCount).fill(5);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Braun-inspired pristine palette
      let color = "#FF5F00"; // Default vintage signal orange
      if (accentColor === "fuchsia") color = "#C026D3";
      if (accentColor === "cyan") color = "#0891B2";
      if (accentColor === "emerald") color = "#059669";
      if (isDJOnAir) color = "#FF5F00"; // On air always flashes iconic red-orange

      const totalWidth = barsCount * (barWidth + spacing) - spacing;
      const startX = (canvas.width - totalWidth) / 2;

      for (let i = 0; i < barsCount; i++) {
        // Target height depending on whether playing or DJ speaking
        let target = 4;
        if (isDJOnAir) {
          // high vocal activity in center
          const distFromCenter = Math.abs(i - barsCount / 2);
          target = Math.max(4, (12 - distFromCenter * 1.5) * (Math.random() * 3 + 1));
        } else if (isPlaying) {
          // classic audio bands
          target = Math.random() * (canvas.height - 10) + 4;
        }

        // smooth transitioning
        heights[i] += (target - heights[i]) * 0.3;

        const x = startX + i * (barWidth + spacing);
        const y = canvas.height - heights[i];

        // Create elegant solid colors or clean subtle gradient without heavy neon slop glow
        const grad = ctx.createLinearGradient(0, y, 0, canvas.height);
        grad.addColorStop(0, color);
        grad.addColorStop(1, "rgba(34, 34, 34, 0.05)");

        ctx.fillStyle = grad;
        
        // Draw round bars
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, heights[i], 1.5); // crisper slightly rounded corners
        ctx.fill();
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
    };
  }, [isPlaying, isDJOnAir, accentColor]);

  return (
    <div id="retro-visualizer-container" className="w-full h-12 bg-[#0A0A0A] rounded-sm border border-[rgba(255,255,255,0.08)] p-1 flex items-center justify-center overflow-hidden shadow-inner">
      <canvas id="visualizer-canvas" ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

