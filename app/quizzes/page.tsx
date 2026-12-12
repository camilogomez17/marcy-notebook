import { books, readLesson } from "@/lib/curriculum";
import Quiz from "./quiz";
export default function Page(){
 return <main className="catalog"><h1>Quizzes</h1><Quiz books={books.map(b=>({title:b.title,slug:b.slug,pages:b.pages.filter(p=>readLesson(p)).map(p=>({title:p.title,slug:p.slug}))})).filter(b=>b.pages.length)}/></main>;
}
