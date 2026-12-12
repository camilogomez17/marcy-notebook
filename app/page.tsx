"use client";
import Link from "next/link";
import MatrixRain from "@/components/MatrixRain";

import {sections} from "@/lib/sections";
function AppIcon({slug}:{slug:string}){
return <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/25 shadow-lg sm:h-16 sm:w-16" style={{background:slug==="bookshelf"?"#dbeafe":slug==="videos"?"#fee2e2":slug==="quizzes"?"#dcfce7":"#f3e8ff",color:slug==="bookshelf"?"#1e3a8a":slug==="videos"?"#991b1b":slug==="quizzes"?"#166534":"#6b21a8"}}><svg viewBox="0 0 48 48" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true">{slug==="bookshelf"?<><rect x="8" y="8" width="9" height="32" rx="1"/><rect x="19" y="5" width="9" height="35" rx="1"/><path d="m31 10 7-2 7 30-7 2z"/></>:slug==="videos"?<><rect x="4" y="10" width="40" height="28" rx="4"/><circle cx="15" cy="21" r="5"/><circle cx="33" cy="21" r="5"/><path d="M14 33h20"/></>:slug==="quizzes"?<><rect x="10" y="6" width="28" height="36" rx="3"/><path d="m16 23 5 5 11-13M17 34h14"/></>:<><rect x="13" y="4" width="22" height="40" rx="5"/><path d="m21 16 10 8-10 8z" fill="currentColor"/></>}</svg></span>
}
export default function Home(){
const name=(s:typeof sections[number])=>s.slug==="videos"?"Tapes":s.title;
return <main className="marcy-desktop relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-neutral-950 text-white" ><MatrixRain />
<nav aria-label="Desktop applications" className="grid w-full grid-cols-4 gap-1 self-center px-2 py-6 sm:ml-auto sm:w-auto sm:grid-cols-1 sm:gap-6 sm:self-end sm:p-8">{sections.map(s=><Link key={s.slug} href={"/"+s.slug} className="flex min-w-0 w-full flex-col items-center gap-2 rounded-lg p-1 sm:w-24 sm:p-2 text-center text-xs hover:bg-white/10"><AppIcon slug={s.slug}/>{name(s)}</Link>)}</nav>

<nav aria-label="Resource dock" className="mx-auto mb-5 mt-auto flex max-w-[95%] items-end gap-1 rounded-3xl border border-white/20 bg-white/10 p-2 sm:p-3 shadow-2xl backdrop-blur-xl sm:gap-4">{[{name:"GitHub",url:"https://github.com/repos?q=owner%3A%40me",symbol:"GH",color:"bg-neutral-900 text-white"},{name:"Vercel",url:"https://vercel.com/dashboard",symbol:"▲",color:"bg-black text-white"},{name:"Marcy LMS",url:"https://mls-lms.vercel.app/dashboard",symbol:"MLS",color:"bg-neutral-800 text-white"},{name:"GitBook",url:"https://marcylabschool.gitbook.io/swe",symbol:"▤",color:"bg-blue-100 text-blue-900"},{name:"Calendar",url:"https://calendar.google.com/calendar/u/0/r",symbol:"31",color:"bg-white text-blue-600"},{name:"Python Docs",url:"https://docs.python.org/3/",symbol:"Py",color:"bg-blue-700 text-yellow-300"}].map(a=><a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 flex-col items-center gap-1 text-center text-[9px] sm:text-[10px] transition-transform hover:-translate-y-2 focus-visible:-translate-y-2"><span className={"grid h-10 w-10 place-items-center rounded-2xl border border-white/25 text-xl font-bold shadow-lg sm:h-16 sm:w-16 "+a.color}>{a.symbol}</span>{a.name}</a>)}</nav>
</main>
}
