import MatrixRain from "@/components/MatrixRain";
import QuizLibrary from "./quiz-library";
import { books } from "@/lib/curriculum";

export default function Page() {
  return <main className="relative isolate min-h-[100dvh] overflow-hidden bg-neutral-950 p-3 text-white sm:p-10">
    <MatrixRain />
    <QuizLibrary books={books.filter(b=>b.pages.length).map(b=>({title:b.title,slug:b.slug,sections:[...(b.sections[0]?.start===0?[]:[{title:"Overview",start:0}]),...b.sections].map((s,i,all)=>({title:s.title,pages:b.pages.slice(s.start,all[i+1]?.start??b.pages.length).map(p=>({title:p.title,slug:p.slug}))})).filter(s=>s.pages.length)}))}/>
  </main>;
}
