import CurriculumMedia from "@/components/curriculum-media";
import { books } from "@/lib/curriculum";
export default function Page(){
 return <main className="catalog"><h1>Videos</h1><CurriculumMedia shorts={false} books={books.map(b=>({title:b.title,slug:b.slug,pages:b.pages.map(p=>({title:p.title,slug:p.slug}))}))}/></main>;
}
