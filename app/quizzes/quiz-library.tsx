"use client";
import Link from "next/link";
import Image from "next/image";
import {useState} from "react";

type Lesson={title:string;slug:string};
type Book={title:string;slug:string;sections:{title:string;pages:Lesson[]}[]};

export default function QuizLibrary({books}:{books:Book[]}){
 const [bookId,setBook]=useState("");
 const [sectionId,setSection]=useState<number|null>(null);
 const [lessonId,setLesson]=useState("");
 const [query,setQuery]=useState("");
 const book=books.find(b=>b.slug===bookId);
 const section=sectionId===null?undefined:book?.sections[sectionId];
 const lesson=section?.pages.find(p=>p.slug===lessonId);
 const matches=(title:string)=>title.toLowerCase().includes(query.toLowerCase());
 function back(){setQuery("");if(lesson){setLesson("");}else if(section){setSection(null);}else{setBook("");}}
 const card="flex min-w-0 flex-col items-center gap-3 rounded-xl p-3 text-center text-sm hover:bg-white/10";
 const tile="grid h-20 w-20 place-items-center rounded-2xl border border-white/20 bg-green-100 text-green-900 shadow-lg";
 return <section className="mx-auto min-h-[70vh] max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-neutral-950/85 shadow-2xl backdrop-blur-xl">
 <header className="flex items-center gap-3 border-b border-white/10 bg-white/10 px-4 py-3">
 {book?<button onClick={back} aria-label="Close current menu" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red-400 text-black">×</button>:<Link href="/" aria-label="Return to desktop" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-red-400 text-black">×</Link>}
 <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-yellow-400"/><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-green-400"/>
 <h1 className="ml-2 text-sm font-semibold">{lesson?.title??section?.title??book?.title??"Quizzes"}</h1></header>
 <div className="space-y-5 p-4 sm:p-8">
 {!lesson&&<input type="search" aria-label="Search current menu" placeholder="Search current menu" value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"/>}
 {!book&&<nav aria-label="Curriculum tracks" className="grid grid-cols-2 gap-3 sm:grid-cols-4">{books.filter(b=>matches(b.title)).map(b=>{const lang=b.slug.includes("javascript")?"javascript":b.slug.includes("python")?"python":null;return <button key={b.slug} className={card} onClick={()=>{setBook(b.slug);setQuery("");}}><span className={tile}>{lang?<Image src={"/book-logos/"+lang+".svg"} width={48} height={48} alt="" unoptimized/>:<QuizIcon/>}</span>{b.title}<span className="text-xs text-neutral-400">{b.sections.length} sections</span></button>})}</nav>}
 {book&&!section&&<nav aria-label="Curriculum sections" className="grid grid-cols-2 gap-3 sm:grid-cols-4">{book.sections.map((s,i)=>matches(s.title)&&<button key={i} className={card} onClick={()=>{setSection(i);setQuery("");}}><span className={tile}><QuizIcon/></span>{s.title}<span className="text-xs text-neutral-400">{s.pages.length} lessons</span></button>)}</nav>}
 {section&&!lesson&&<nav aria-label="Lesson quizzes" className="grid gap-3 sm:grid-cols-2">{section.pages.filter(p=>matches(p.title)).map(p=><button key={p.slug} onClick={()=>{setLesson(p.slug);setQuery("");}} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-left hover:bg-white/10"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-green-100 text-green-900"><QuizIcon/></span><span className="min-w-0 text-sm">{p.title}<span className="block text-xs text-neutral-400">Quiz pending</span></span></button>)}</nav>}
 {lesson&&<div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center"><p className="font-medium">Quiz not generated yet</p><p className="mt-2 text-sm text-neutral-400">Questions will be added later.</p><Link className="mt-4 inline-block rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/20" href={"/learn/"+lesson.slug}>Read lesson</Link></div>}
 </div></section>;
}
function QuizIcon(){return <svg aria-hidden="true" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="7" y="3" width="18" height="26" rx="3"/><path d="m11 15 4 4 7-9M11 24h10"/></svg>;}
