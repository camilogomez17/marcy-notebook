"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
function playBackground(ctx:AudioContext,style:number){
 const start=ctx.currentTime;
 const master=ctx.createGain();master.connect(ctx.destination);
 master.gain.setValueAtTime(0,start);master.gain.linearRampToValueAtTime(0.075,start+0.6);master.gain.setValueAtTime(0.075,start+13);master.gain.linearRampToValueAtTime(0,start+15);
 const nodes:OscillatorNode[]=[];
 function note(hz:number,offset:number,duration:number,volume:number,type:OscillatorType="sine"){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),t=start+offset,end=Math.min(start+15,t+duration);
  if(end<=t)return;
  osc.type=type;osc.frequency.value=hz;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+Math.min(.12,(end-t)/3));gain.gain.exponentialRampToValueAtTime(.0001,end);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(end);nodes.push(osc);
 }
 const chords=[[130.81,155.56,196,261.63],[110,130.81,164.81,220],[87.31,130.81,174.61,220],[98,146.83,196,246.94]];
 if(style===0){for(let i=0;i<4;i++)for(const hz of chords[i])note(hz,i*3.75,4.2,.17,"sine");}
 else if(style===1){for(let i=0;i<4;i++){for(const hz of chords[i])note(hz,i*3.75,2.8,.13,"triangle");for(let j=0;j<6;j++){note(chords[i][j%4]*2,i*3.75+j*.625,.38,.10);if(j%2===0)note(55,i*3.75+j*.625,.18,.22);}}}
 else{for(let i=0;i<40;i++){const chord=chords[Math.floor(i/10)];note(chord[0]/2,i*.375,.25,.22,"triangle");note(chord[i%4]*2,i*.375,.18,.10,"triangle");if(i%4===0)note(48,i*.375,.16,.25);}}
 return ()=>{master.disconnect();for(const n of nodes){try{n.stop();}catch{}}};
}
type Book={title:string;slug:string};
type Reel={id:string;title:string;heading:string;text:string;slug:string};
export default function Feed({books}:{books:Book[]}){
 const [category,setCategory]=useState(Math.max(0,books.findIndex(b=>b.slug==="python")));
 const [reel,setReel]=useState<Reel|null>(null);
 const [count,setCount]=useState(0);
 const [muted,setMuted]=useState(true);
 const [music,setMusic]=useState(false);
 const [style,setStyle]=useState(0);
 const audio=useRef<AudioContext|null>(null);
 const sequence=useRef(-1);
 useEffect(()=>()=>{void audio.current?.close();audio.current=null;},[]);
 useEffect(()=>{if(!music||!reel||!audio.current)return;return playBackground(audio.current,style);},[music,reel,style]);
 const [speechAvailable,setSpeechAvailable]=useState(false);
 useEffect(()=>{setSpeechAvailable("speechSynthesis" in window);},[]);

 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 useEffect(()=>{if(!speechAvailable)return;const speech=window.speechSynthesis;speech.cancel();if(!muted&&reel&&!loading){const utterance=new SpeechSynthesisUtterance(reel.text);utterance.lang="en-US";speech.speak(utterance);}return()=>speech.cancel();},[muted,reel,loading,speechAvailable]);
 const seen=useRef<Record<string,string[]>>({});
 const request=useRef(0);
 const touch=useRef<{x:number;y:number}|null>(null);
 const wheel=useRef(0);
 const tabs=useRef<HTMLDivElement>(null);
 const book=books[category];
 async function next(index:number){
  const b=books[index];if(!b)return;
  const token=++request.current;setLoading(true);setError("");setCount(0);setReel(null);
  try{
   const q=new URLSearchParams({book:b.slug,exclude:(seen.current[b.slug]??[]).slice(-80).join(",")});
   const res=await fetch("/api/reels?"+q,{cache:"no-store"});if(!res.ok)throw Error("No reel available");
   const data:Reel=await res.json();if(token!==request.current)return;
   seen.current[b.slug]=[...(seen.current[b.slug]??[]),data.id].slice(-80);setStyle(++sequence.current%3);setReel(data);
  }catch{if(token===request.current)setError("Unable to load a reel. Try again.");}
  finally{if(token===request.current)setLoading(false);}
 }
 useEffect(()=>{void next(category);tabs.current?.children[category]?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});return()=>{request.current++;};},[category]);
 useEffect(()=>{if(!reel)return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setCount(reel.text.length);return;}const t=window.setInterval(()=>setCount(n=>Math.min(n+2,reel.text.length)),28);return()=>window.clearInterval(t);},[reel]);
 function switchBook(delta:number){setCategory(i=>Math.max(0,Math.min(books.length-1,i+delta)));}
 return <main className="relative flex h-[100dvh] flex-col overflow-hidden bg-black text-white">
 <header className="z-10 flex items-center gap-3 px-4 py-3"><Link href="/" aria-label="Return to desktop" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red-400 text-black">×</Link><div ref={tabs} className="flex min-w-0 flex-1 gap-5 overflow-x-auto [scrollbar-width:none]" role="tablist">{books.map((b,i)=><button key={b.slug} role="tab" aria-selected={i===category} onClick={()=>setCategory(i)} className={"shrink-0 border-b-2 pb-2 text-sm "+(i===category?"border-white font-semibold":"border-transparent text-neutral-500")}>{b.title}</button>)}</div>{speechAvailable&&<button type="button" aria-label={muted?"Unmute narration":"Mute narration"} aria-pressed={!muted} onClick={()=>{if(!muted)window.speechSynthesis.cancel();setMuted(m=>!m);}} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>{muted?<path d="m16 9 6 6m0-6-6 6"/>:<><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 5a9 9 0 0 1 0 14"/></>}</svg></button>}<button type="button" aria-label={music?"Mute background music":"Unmute background music"} aria-pressed={music} title={["Ambient","Lo-fi","Cyberpunk"][style]} onClick={()=>{if(music){setMusic(false);return;}try{audio.current??=new AudioContext();void audio.current.resume().then(()=>setMusic(true)).catch(()=>{});}catch{}}} className={"grid h-9 w-9 shrink-0 place-items-center rounded-full "+(music?"bg-white/20":"bg-white/10 text-neutral-500")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>{!music&&<path d="M3 3l18 18"/>}</svg></button></header>
 <div tabIndex={0} aria-label="Learning reel. Swipe up for another reel or sideways to change book." className="relative mx-auto flex min-h-0 w-full max-w-lg flex-1 touch-none flex-col justify-center px-7 pb-20 pt-4 outline-none" onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const start=touch.current;touch.current=null;if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.max(Math.abs(dx),Math.abs(dy))<45)return;if(Math.abs(dx)>Math.abs(dy))switchBook(dx<0?1:-1);else if(!loading)void next(category);}} onWheel={e=>{if(Date.now()-wheel.current<700||Math.max(Math.abs(e.deltaX),Math.abs(e.deltaY))<15)return;wheel.current=Date.now();if(Math.abs(e.deltaX)>Math.abs(e.deltaY))switchBook(e.deltaX>0?1:-1);else if(!loading)void next(category);}} onKeyDown={e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();if(e.key==="ArrowLeft"||e.key==="ArrowRight")switchBook(e.key==="ArrowRight"?1:-1);else if(!loading)void next(category);}}}>
 {loading?<p className="text-center text-sm text-neutral-400">Loading lesson…</p>:error?<button onClick={()=>void next(category)} className="text-center text-sm">{error}</button>:reel&&<><span className="mb-3 text-xs uppercase tracking-widest text-green-300">{book?.title}</span><h1 className="mb-2 text-xl font-semibold">{reel.title}</h1>{reel.heading!==reel.title&&<h2 className="mb-4 text-sm text-neutral-400">{reel.heading}</h2>}<div className="min-h-32 whitespace-pre-wrap break-words font-mono text-sm leading-relaxed sm:text-base">{reel.text.slice(0,count)}{count<reel.text.length&&<span className="text-green-400">▍</span>}</div><footer className="absolute inset-x-7 bottom-8"><Link href={"/learn/"+reel.slug} className="text-sm text-neutral-300 underline">Read full lesson</Link><div className="mt-4 h-0.5 bg-white/10"><div className="h-full bg-white/60" style={{width:count/reel.text.length*100+"%"}}/></div></footer></>}
 </div><button disabled={loading} onClick={()=>void next(category)} aria-label="Next reel" className="absolute bottom-4 right-4 rounded-full bg-white/10 p-3 disabled:opacity-30">↓</button>
 </main>;
}
