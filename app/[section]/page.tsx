"use client";
import { use, useState, Suspense } from "react";
import { notFound } from "next/navigation";
import { studySections } from "@/lib/sections";

const lessons = [
 {id:"variables", title:"Variables and types", code:"x = 3\nprint(type(x).__name__)", question:"What is printed?", options:["str","int","float"], answer:1, explanation:"The literal 3 is an integer.", video:"rfscVS0vtbw"},
 {id:"classes", title:"Classes and instances", code:"class Dog:\n    pass\nd = Dog()", question:"What is d?", options:["An instance","A function","A module"], answer:0, explanation:"Calling a class creates an instance.", video:"JeznW_7DlB0"},
 {id:"inheritance", title:"Inheritance", code:"class Animal:\n    pass\nclass Dog(Animal):\n    pass", question:"Which class is the parent?", options:["Dog","Animal","Neither"], answer:1, explanation:"Dog inherits from Animal.", video:"RSl87lqOXDE"},
 {id:"properties", title:"Properties", code:"@property\ndef name(self):\n    return self._name", question:"How is this property read?", options:["obj.name()","obj.name","obj[name]"], answer:1, explanation:"A property getter is accessed like an attribute.", video:"jCzT9XFZ5bw"},
 {id:"polymorphism", title:"Polymorphism", code:"for animal in animals:\n    animal.speak()", question:"Can different classes implement speak differently?", options:["Yes","No"], answer:0, explanation:"Different objects can respond to the same method in different ways.", video:"RSl87lqOXDE"}
];
const button="rounded border border-neutral-500 px-4 py-2 hover:bg-neutral-800 disabled:opacity-50";
export default function StudySection({params}: {params: Promise<{section:string}>}) {
 return <Suspense fallback={<main className="catalog">Loading section…</main>}><Content params={params}/></Suspense>;
}
function Content({params}: {params: Promise<{section:string}>}) {
 const {section:slug}=use(params);
 const section=studySections.find(s=>s.slug===slug);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [query,setQuery]=useState("");
 const [active,setActive]=useState<string|null>(null);
 const [saved,setSaved]=useState(false);
 if(!section) notFound();
 const score=lessons.filter(l=>answers[l.id]===l.answer).length;
 return <main className="catalog"><h1>{section.title}</h1>
 {slug==="quizzes" && <section className="mt-6 space-y-5">
 <p aria-live="polite">Score: {score}/{lessons.length} · Answered: {Object.keys(answers).length}/{lessons.length}</p>
 {lessons.map(l=><article key={l.id} className="rounded border border-neutral-600 p-4 space-y-3"><h2 className="text-xl font-semibold">{l.title}</h2><pre className="overflow-x-auto rounded bg-neutral-900 p-3"><code>{l.code}</code></pre><p>{l.question}</p><div className="flex flex-wrap gap-2">{l.options.map((o,i)=><button key={o} className={button} disabled={answers[l.id]!==undefined} onClick={()=>{setAnswers(a=>({...a,[l.id]:i}));setSaved(false);}}>{o}</button>)}</div>{answers[l.id]!==undefined&&<p role="status">{answers[l.id]===l.answer?"Correct.":"Incorrect."} {l.explanation}</p>}</article>)}
 <div className="flex flex-wrap gap-2"><button className={button} onClick={()=>{setAnswers({});setSaved(false);}}>Retry</button><button className={button} onClick={()=>{try{localStorage.setItem("marcy-quiz-v1",JSON.stringify(answers));setSaved(true);}catch{setSaved(false);}}}>Save progress</button><button className={button} onClick={()=>{try{const raw=localStorage.getItem("marcy-quiz-v1");if(raw){const data=JSON.parse(raw);setAnswers(Object.fromEntries(lessons.filter(l=>Number.isInteger(data[l.id])&&data[l.id]>=0&&data[l.id]<l.options.length).map(l=>[l.id,data[l.id]])));setSaved(false);}}catch{setSaved(false);}}}>Restore progress</button>{saved&&<span role="status">Saved</span>}</div></section>}
 {slug==="videos"&&<section className="mt-6 space-y-4"><p>External sample lessons. Availability depends on YouTube.</p><input aria-label="Search lessons" placeholder="Search topics" value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded border border-neutral-500 p-3"/>{lessons.filter(l=>l.title.toLowerCase().includes(query.toLowerCase())).map(l=><article key={l.id} className="rounded border border-neutral-600 p-4 space-y-3"><h2 className="text-xl font-semibold">{l.title}</h2><button className={button} onClick={()=>setActive(active===l.id?null:l.id)}>{active===l.id?"Close player":"Play lesson"}</button>{active===l.id&&<iframe title={l.title} className="aspect-video w-full" src={"https://www.youtube-nocookie.com/embed/"+l.video} allow="encrypted-media; picture-in-picture" allowFullScreen/>}<p>{l.explanation}</p><a className="underline" href={"https://www.youtube.com/watch?v="+l.video} target="_blank" rel="noreferrer">Open on YouTube</a></article>)}</section>}
 {slug==="reels"&&<section aria-label="Vertical microlearning feed" className="mx-auto mt-6 h-[70dvh] max-w-sm snap-y snap-mandatory overflow-y-auto rounded border border-neutral-600">{lessons.map((l,i)=><article key={l.id} className="flex h-full snap-start flex-col justify-center gap-5 border-b border-neutral-600 p-5"><p className="text-sm text-neutral-400">{i+1}/{lessons.length} · Swipe or scroll</p><h2 className="text-2xl font-bold">{l.title}</h2><pre className="overflow-x-auto rounded bg-neutral-900 p-3 text-sm"><code>{l.code}</code></pre><p>{l.explanation}</p><a href="/quizzes" className="underline">Test yourself</a></article>)}</section>}
 </main>;
}
