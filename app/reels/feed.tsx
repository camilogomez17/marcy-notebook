"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";

type Reel={id:string;title:string;language:string;text:string;slug:string};
export default function Feed({reels}:{reels:Reel[]}){
 const [order,setOrder]=useState(reels);
 const [active,setActive]=useState(0);
 const [count,setCount]=useState(0);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{const shuffled=[...reels];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}setOrder(shuffled);},[reels]);
 const current=order[active];
 useEffect(()=>{setCount(0);if(!current)return; if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setCount(current.text.length);return;}const timer=window.setInterval(()=>setCount(n=>Math.min(n+2,current.text.length)),28);return()=>window.clearInterval(timer);},[current]);
 function move(delta:number){const next=Math.max(0,Math.min(order.length-1,active+delta));root.current?.children[next]?.scrollIntoView({block:"start",behavior:"smooth"});}
 return <main className="relative h-[100dvh] overflow-hidden bg-black text-white">
 <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-lg items-center gap-3 bg-gradient-to-b from-black to-transparent p-4"><Link href="/" aria-label="Return to desktop" className="grid h-8 w-8 place-items-center rounded-full bg-red-400 text-black">×</Link><h1 className="font-semibold">Reels</h1><span className="ml-auto text-xs text-neutral-400">{order.length?active+1:0} / {order.length}</span></header>
 <div ref={root} tabIndex={0} aria-label="Learning reels" onKeyDown={e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();move(e.key==="ArrowDown"?1:-1);}}} onScroll={e=>{const el=e.currentTarget;setActive(Math.max(0,Math.min(order.length-1,Math.round(el.scrollTop/el.clientHeight))));}} className="mx-auto h-full max-w-lg snap-y snap-mandatory overflow-y-auto overscroll-contain">
 {order.map((r,i)=><article key={r.id} className="relative flex h-full snap-start snap-always flex-col justify-center border-b border-white/10 bg-neutral-950 px-7 pb-24 pt-20">
 <span className={"mb-4 text-xs font-semibold uppercase tracking-widest "+(r.language==="Python"?"text-blue-300":"text-yellow-300")}>{r.language}</span>
 <h2 className="mb-5 text-xl font-semibold">{r.title}</h2>
 <div className="min-h-32 whitespace-pre-wrap break-words font-mono text-base leading-relaxed text-neutral-200">{i===active?r.text.slice(0,count):""}{i===active&&count<r.text.length&&<span aria-hidden="true" className="text-green-400">▍</span>}</div>
 <footer className="absolute inset-x-7 bottom-8"><Link href={"/learn/"+r.slug} className="text-sm text-neutral-300 underline">Read full lesson</Link><div className="mt-4 h-0.5 bg-white/10"><div className="h-full bg-white/60" style={{width:(i===active?count/r.text.length*100:0)+"%"}}/></div></footer>
 </article>)}
 {!order.length&&<p className="p-24 text-center">No lesson excerpts available.</p>}
 </div>
 <nav aria-label="Reel navigation" className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-3 sm:flex"><button disabled={active===0} onClick={()=>move(-1)} className="rounded-full bg-white/10 p-3 disabled:opacity-30" aria-label="Previous reel">↑</button><button disabled={active>=order.length-1} onClick={()=>move(1)} className="rounded-full bg-white/10 p-3 disabled:opacity-30" aria-label="Next reel">↓</button></nav>
 </main>;
}
