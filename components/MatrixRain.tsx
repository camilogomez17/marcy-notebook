"use client";

import { useEffect, useRef } from "react";

const TOKENS = [
  {text:"def",color:"#569cd6"},{text:"class",color:"#569cd6"},{text:"return",color:"#c586c0"},{text:"import",color:"#c586c0"},{text:"from",color:"#c586c0"},{text:"if",color:"#c586c0"},{text:"else:",color:"#c586c0"},{text:"for",color:"#c586c0"},{text:"in",color:"#c586c0"},{text:"while",color:"#c586c0"},{text:"self",color:"#9cdcfe"},{text:"__init__",color:"#dcdcaa"},{text:"print()",color:"#dcdcaa"},{text:"range(10)",color:"#dcdcaa"},{text:"True",color:"#569cd6"},{text:"None",color:"#569cd6"},{text:'"hello"',color:"#ce9178"},{text:"42",color:"#b5cea8"},{text:"# TODO",color:"#6a9955"},{text:"[1, 2, 3]",color:"#b5cea8"},{text:"@property",color:"#dcdcaa"},{text:"list",color:"#4ec9b0"},{text:"dict",color:"#4ec9b0"},{text:"value",color:"#9cdcfe"},{text:"==",color:"#d4d4d4"}
];
const token = () => TOKENS[Math.floor(Math.random()*TOKENS.length)];

export default function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let columns: number[] = [];
    let animationFrame = 0;
    const fontSize = 16;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      columns = Array.from({ length: Math.ceil(width / 112) }, () =>
        Math.random() * (height / fontSize)
      );
      context.fillStyle = "#080808";
      context.fillRect(0, 0, width, height);
    };

    const draw = () => {
      context.fillStyle = "rgba(8, 8, 8, 0.075)";
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px "JetBrains Mono", monospace`;

      columns.forEach((position, index) => {
        const glyph = token();
        const x = index * 112;
        const y = position * fontSize;
        context.fillStyle = glyph.color;
        context.fillText(glyph.text, x, y);

        if (y > height && Math.random() > 0.975) {
          columns[index] = 0;
        } else {
          columns[index] += 0.35 + Math.random() * 0.55;
        }
      });

      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    if (!reducedMotion) draw();
    else {
      context.fillStyle = "rgba(8, 8, 8, 0.92)";
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px "JetBrains Mono", monospace`;
      
      columns.forEach((position, index) => {
        const glyph = token();
        context.fillStyle = glyph.color;
        context.fillText(
          glyph.text,
          index * 112,
          (position % Math.max(1, height / fontSize)) * fontSize
        );
      });
    }

    window.addEventListener("resize", resize);
    if (reducedMotion) window.removeEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden="true" />
      <div className="absolute inset-0" style={{background:"radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,.55) 100%)"}} aria-hidden="true" />
    </div>
  );
}
