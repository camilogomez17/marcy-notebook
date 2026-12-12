import MatrixRain from "@/components/MatrixRain";
import CurriculumMedia from "@/components/curriculum-media";
import { books } from "@/lib/curriculum";
export default function Page(){
 return <main className="relative isolate min-h-[100dvh] overflow-hidden bg-neutral-950 p-3 text-white sm:p-10"><MatrixRain/><CurriculumMedia shorts={false} books={books.map(b=>({title:b.title,slug:b.slug,pages:b.pages.map(p=>({title:p.title,slug:p.slug}))}))}/></main>;
}
