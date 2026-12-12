"use client";
import {useState} from "react";
type Book={title:string;slug:string;pages:{title:string;slug:string}[]};
type Question={format:string;prompt:string;code:string;options:string[];answer:string;explanation:string;concept:string};
type Mastery={attempts:number;correct:number;due:number};
const button="rounded border border-neutral-500 px-4 py-2 hover:bg-neutral-800 disabled:opacity-50";
const field="w-full rounded border border-neutral-500 bg-neutral-900 p-3";
export default function Quiz({books}:{books:Book[]}){
 const [book,setBook]=useState(books[0]?.slug??"");
 const [lesson,setLesson]=useState(books[0]?.pages[0]?.slug??"");
 const [difficulty,setDifficulty]=useState("Adaptive");
 const [access,setAccess]=useState("");
 const [questions,setQuestions]=useState<Question[]>([]);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState("");
 const [revealed,setRevealed]=useState(false);
 const [results,setResults]=useState<boolean[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [mastery,setMastery]=useState<Mastery|null>(null);
 const pages=books.find(b=>b.slug===book)?.pages??[];
 const q=questions[index];
 function load():Mastery {try{const m=JSON.parse(localStorage.getItem("marcy-mastery:"+lesson)??"null");if(m&&Number.isFinite(m.attempts)&&Number.isFinite(m.correct)&&Number.isFinite(m.due))return m;}catch{}return {attempts:0,correct:0,due:0};}
 async function generate(){
 setBusy(true);setError("");
 const m=load();setMastery(m);
 const level=difficulty==="Adaptive"?(m.attempts<10?"Beginner":m.correct/m.attempts>=.8?"Advanced":m.correct/m.attempts>=.5?"Intermediate":"Beginner"):difficulty;
 try{const res=await fetch("/api/quiz",{method:"POST",headers:{"Content-Type":"application/json","x-quiz-access":access},body:JSON.stringify({lesson,difficulty:level})});const data=await res.json();if(!res.ok)throw Error(data.error??"Generation failed");setQuestions(data.questions);setIndex(0);setAnswer("");setRevealed(false);setResults([]);}catch(e){setError(e instanceof Error?e.message:"Generation failed");}finally{setBusy(false);}
 }
 function grade(correct:boolean){
 const next=[...results,correct];setResults(next);
 const m=load();const updated={attempts:m.attempts+1,correct:m.correct+Number(correct),due:Date.now()+(correct?3:1)*86400000};setMastery(updated);try{localStorage.setItem("marcy-mastery:"+lesson,JSON.stringify(updated));}catch{}
 }
 return <section className="mt-6 max-w-2xl space-y-5">
 <fieldset disabled={busy||!!q} className="space-y-3"><label className="block">Book<select className={field} value={book} onChange={e=>{setBook(e.target.value);setLesson(books.find(b=>b.slug===e.target.value)?.pages[0]?.slug??"");setMastery(null);}}>{books.map(b=><option key={b.slug} value={b.slug}>{b.title}</option>)}</select></label><label className="block">Lesson<select className={field} value={lesson} onChange={e=>{setLesson(e.target.value);setMastery(null);}}>{pages.map(p=><option key={p.slug} value={p.slug}>{p.title}</option>)}</select></label><label className="block">Difficulty<select className={field} value={difficulty} onChange={e=>setDifficulty(e.target.value)}>{["Adaptive","Beginner","Intermediate","Advanced"].map(d=><option key={d}>{d}</option>)}</select></label><label className="block">Quiz access code<input className={field} type="password" value={access} onChange={e=>setAccess(e.target.value)}/></label><p>10 questions · Multiple choice · Code prediction · Debugging · Written response</p><button className={button} disabled={!lesson||!access||busy} onClick={generate}>{busy?"Generating…":"Generate quiz"}</button></fieldset>
 {error&&<p role="alert">{error}</p>}
 {mastery&&<p>Lesson mastery: {mastery.attempts?Math.round(100*mastery.correct/mastery.attempts):0}% · {mastery.attempts} attempts{mastery.due>0?" · Review "+new Date(mastery.due).toLocaleDateString(): ""}</p>}
 {q&&<article className="space-y-4 rounded border border-neutral-600 p-5"><p>Question {index+1} of 10 · {q.format}</p><progress className="w-full" max={10} value={results.length}/><h2 className="text-xl font-semibold">{q.prompt}</h2>{q.code&&<pre className="overflow-x-auto rounded bg-neutral-900 p-3"><code>{q.code}</code></pre>}
 {q.format==="Multiple choice"?<div className="grid gap-2">{q.options.map(o=><button key={o} disabled={revealed} className={button+(answer===o?" border-white bg-neutral-700":"")} onClick={()=>setAnswer(o)}>{o}</button>)}</div>:<textarea className={field} rows={5} value={answer} disabled={revealed} onChange={e=>setAnswer(e.target.value)} placeholder="Write your answer"/>}
 {!revealed?<button className={button} disabled={!answer.trim()} onClick={()=>{setRevealed(true);if(q.format==="Multiple choice")grade(answer===q.answer);}}>Check answer</button>:<div className="space-y-3"><p className="whitespace-pre-wrap">Model answer: {q.answer}</p><p>{q.explanation}</p><p>Concept: {q.concept}</p>{results.length===index?<div className="flex gap-2"><button className={button} onClick={()=>grade(true)}>I got it right</button><button className={button} onClick={()=>grade(false)}>I need practice</button></div>:<><p role="status">{results[index]?"Correct":"Needs practice"}</p><button className={button} onClick={()=>{setIndex(i=>i+1);setAnswer("");setRevealed(false);}}>{index===9?"Finish":"Next question"}</button></>}</div>}</article>}
 {questions.length>0&&!q&&<div className="space-y-3"><h2 className="text-2xl">Score: {results.filter(Boolean).length}/10</h2><p>Review missed concepts before your next session.</p>{questions.filter((_,i)=>!results[i]).map((item,i)=><p key={i}>{item.concept}: {item.explanation}</p>)}<button className={button} onClick={()=>{setQuestions([]);setIndex(0);setResults([]);}}>New session</button></div>}
 </section>;
}
