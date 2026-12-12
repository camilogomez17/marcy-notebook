import CurriculumMedia from "@/components/curriculum-media";
import { books } from "@/lib/curriculum";
export default function Page(){
 return <main className="catalog"><h1>Reels</h1><CurriculumMedia shorts={true} books={books.map(b=>({title:b.title,slug:b.slug,pages:b.pages.map(p=>({title:p.title,slug:p.slug}))}))}/></main>;
}
