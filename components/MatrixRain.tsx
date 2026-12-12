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
    let columns: {row:number; word:ReturnType<typeof token>; offset:number; speed:number; progress:number}[] = [];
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
      columns = Array.from({ length: Math.ceil(width / fontSize) }, () => ({row:Math.floor(Math.random()*height/fontSize),word:token(),offset:0,speed:0.25+Math.random()*0.45,progress:1}));
      context.fillStyle = "#080808";
      context.fillRect(0, 0, width, height);
    };

    const draw = () => {
      context.fillStyle = "rgba(8, 8, 8, 0.075)";
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px "JetBrains Mono", monospace`;

      columns.forEach((column, index) => {
        column.progress += column.speed;
        if(column.progress < 1) return;
        column.progress -= 1;
        context.fillStyle = column.word.color;
        context.fillText(column.word.text[column.offset], index * fontSize, column.row * fontSize);
        column.offset++;
        if(column.offset >= column.word.text.length){column.word=token();column.offset=0;}
        column.row++;
        if(column.row*fontSize > height && Math.random()>0.95) column.row=0;
      });

      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    if (!reducedMotion) draw();
    else {
      context.fillStyle = "rgba(8, 8, 8, 0.92)";
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px "JetBrains Mono", monospace`;
      
      columns.forEach((column,index)=>{
        context.fillStyle=column.word.color;
        [...column.word.text].forEach((letter,i)=>context.fillText(letter,index*fontSize,((column.row+i)%Math.max(1,Math.floor(height/fontSize)))*fontSize));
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
