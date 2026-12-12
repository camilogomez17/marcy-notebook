"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {sections} from "@/lib/sections";
function AppIcon({slug}:{slug:string}){
return <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/25 bg-gradient-to-b from-neutral-600 to-neutral-900 shadow-lg sm:h-16 sm:w-16"><svg viewBox="0 0 48 48" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true">{slug==="bookshelf"?<><rect x="8" y="8" width="9" height="32" rx="1"/><rect x="19" y="5" width="9" height="35" rx="1"/><path d="m31 10 7-2 7 30-7 2z"/></>:slug==="videos"?<><rect x="4" y="10" width="40" height="28" rx="4"/><circle cx="15" cy="21" r="5"/><circle cx="33" cy="21" r="5"/><path d="M14 33h20"/></>:slug==="quizzes"?<><rect x="10" y="6" width="28" height="36" rx="3"/><path d="m16 23 5 5 11-13M17 34h14"/></>:<><rect x="13" y="4" width="22" height="40" rx="5"/><path d="m21 16 10 8-10 8z" fill="currentColor"/></>}</svg></span>
}
export default function Home(){
const [clock,setClock]=useState("");
const [search,setSearch]=useState(false);
const [query,setQuery]=useState("");
useEffect(()=>{const tick=()=>setClock(new Date().toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}));tick();const timer=setInterval(tick,1000*30);return()=>clearInterval(timer)},[]);
useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key==="k"){e.preventDefault();setSearch(v=>!v)}if(e.key==="Escape")setSearch(false)};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler)},[]);
const name=(s:typeof sections[number])=>s.slug==="videos"?"Tapes":s.title;
return <main className="relative isolate flex min-h-[85dvh] flex-col overflow-hidden bg-neutral-950 text-white" style={{backgroundImage:"radial-gradient(ellipse at 80% 85%, #343434 0%, transparent 65%),linear-gradient(145deg,#080808,#202020)"}}>
<div className="flex items-center gap-4 border-b border-white/15 bg-white/5 px-4 py-2 text-xs backdrop-blur-xl"><span className="font-semibold">Marcy Notebook</span><button onClick={()=>setSearch(v=>!v)} className="ml-auto rounded px-2 py-1 hover:bg-white/10" aria-label="Search applications">Search ⌘K</button><time className="hidden sm:block">{clock}</time></div>
<nav aria-label="Desktop applications" className="grid grid-cols-2 gap-6 self-center p-8 sm:ml-auto sm:grid-cols-1 sm:self-end">{sections.map(s=><Link key={s.slug} href={"/"+s.slug} className="flex w-24 flex-col items-center gap-2 rounded-lg p-2 text-center text-xs hover:bg-white/10"><AppIcon slug={s.slug}/>{name(s)}</Link>)}</nav>
{search&&<section role="dialog" aria-label="Application search" className="absolute left-1/2 top-20 z-10 w-[90%] max-w-lg -translate-x-1/2 rounded-xl border border-white/20 bg-neutral-900 p-4 shadow-2xl"><div className="flex gap-2"><input autoFocus aria-label="Search applications" placeholder="Search applications" className="min-w-0 flex-1 rounded bg-neutral-800 p-3" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>setSearch(false)} aria-label="Close search">×</button></div>{sections.filter(s=>(name(s)+" "+s.description).toLowerCase().includes(query.toLowerCase())).map(s=><Link key={s.slug} href={"/"+s.slug} className="block rounded p-3 hover:bg-white/10">{name(s)}<span className="block text-xs text-neutral-400">{s.description}</span></Link>)}</section>}
<nav aria-label="Application dock" className="mx-auto mb-5 mt-auto flex max-w-[95%] items-end gap-2 rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-xl sm:gap-4">{sections.map(s=><Link key={s.slug} href={"/"+s.slug} className="flex flex-col items-center gap-1 text-[10px] transition-transform hover:-translate-y-2 focus-visible:-translate-y-2"><AppIcon slug={s.slug}/>{name(s)}</Link>)}</nav>
</main>
}
