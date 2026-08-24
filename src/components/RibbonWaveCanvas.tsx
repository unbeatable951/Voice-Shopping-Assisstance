import React, { useEffect, useRef } from "react";

interface RibbonWaveCanvasProps {
  mode?: "circular" | "horizontal";
  isListening?: boolean;
  intensity?: number;
  className?: string;
  width?: number;
  height?: number;
}

export const RibbonWaveCanvas: React.FC<RibbonWaveCanvasProps> = ({
  mode = "circular",
  isListening = true,
  intensity = 1,
  className = "",
  width = 360,
  height = 360,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const activeSpeed = isListening ? 0.025 : 0.008;
      const baseAmplitude = isListening ? 24 * intensity : 10 * intensity;
      time += activeSpeed;

      if (mode === "circular") {
        const centerX = width / 2;
        const centerY = height / 2;
        const baseRadius = Math.min(width, height) * 0.32;
        const numRibbons = 24;

        ctx.save();
        ctx.translate(centerX, centerY);

        for (let i = 0; i < numRibbons; i++) {
          const ribbonOffset = (i / numRibbons) * Math.PI * 2;
          const harmonic = i % 2 === 0 ? 3 : 5;
          const alpha = 0.15 + (i / numRibbons) * 0.55;

          ctx.beginPath();
          for (let angle = 0; angle <= Math.PI * 2 + 0.1; angle += 0.04) {
            const wave1 = Math.sin(angle * harmonic + time + ribbonOffset) * baseAmplitude;
            const wave2 = Math.cos(angle * 2 - time * 1.5 + ribbonOffset) * (baseAmplitude * 0.5);
            const r = baseRadius + wave1 + wave2;

            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;

            if (angle === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }

          // Create vibrant emerald/neon green gradient
          const gradient = ctx.createLinearGradient(-baseRadius, -baseRadius, baseRadius, baseRadius);
          gradient.addColorStop(0, `rgba(0, 255, 135, ${alpha})`);
          gradient.addColorStop(0.5, `rgba(16, 229, 122, ${alpha * 0.8})`);
          gradient.addColorStop(1, `rgba(5, 150, 105, ${alpha * 0.4})`);

          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.2;
          ctx.shadowColor = "rgba(0, 255, 135, 0.4)";
          ctx.shadowBlur = isListening ? 12 : 4;
          ctx.stroke();
        }

        ctx.restore();
      } else {
        // Horizontal waveform mode
        const centerY = height / 2;
        const numLayers = 16;

        for (let layer = 0; layer < numLayers; layer++) {
          const layerProgress = layer / numLayers;
          const alpha = 0.18 + layerProgress * 0.65;
          const layerOffset = layer * 0.25;

          ctx.beginPath();
          ctx.moveTo(0, centerY);

          for (let x = 0; x <= width; x += 3) {
            const normalizedX = x / width;
            // Envelope so ends taper to center
            const envelope = Math.sin(normalizedX * Math.PI);
            const freq1 = 0.035;
            const freq2 = 0.07;

            const wave =
              (Math.sin(x * freq1 + time * 2 + layerOffset) * baseAmplitude +
                Math.cos(x * freq2 - time + layerOffset * 2) * (baseAmplitude * 0.6)) *
              envelope;

            const y = centerY + wave;
            ctx.lineTo(x, y);
          }

          const gradient = ctx.createLinearGradient(0, 0, width, 0);
          gradient.addColorStop(0, `rgba(0, 255, 135, ${alpha * 0.2})`);
          gradient.addColorStop(0.3, `rgba(0, 255, 135, ${alpha})`);
          gradient.addColorStop(0.7, `rgba(16, 229, 122, ${alpha})`);
          gradient.addColorStop(1, `rgba(5, 150, 105, ${alpha * 0.2})`);

          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.4;
          ctx.shadowColor = "rgba(0, 255, 135, 0.35)";
          ctx.shadowBlur = isListening ? 10 : 3;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mode, isListening, intensity, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={`block select-none pointer-events-none ${className}`}
    />
  );
};
