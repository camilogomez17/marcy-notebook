import Link from "next/link";
import MatrixRain from "@/components/MatrixRain";
import CurriculumMedia from "@/components/curriculum-media";
import { books } from "@/lib/curriculum";
export default function Page(){
 return <main className="relative isolate min-h-[100dvh] overflow-hidden bg-neutral-950 p-3 text-white sm:p-10"><MatrixRain/><section className="mx-auto min-h-[70vh] max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-neutral-950/85 shadow-2xl backdrop-blur-xl"><header className="flex items-center gap-3 border-b border-white/10 bg-white/10 px-4 py-3"><Link href="/" aria-label="Return to desktop" className="grid h-7 w-7 place-items-center rounded-full bg-red-400 text-black hover:bg-red-300">×</Link><span aria-hidden="true" className="h-3 w-3 rounded-full bg-yellow-400"/><span aria-hidden="true" className="h-3 w-3 rounded-full bg-green-400"/><h1 className="ml-2 text-sm font-semibold">Tapes</h1></header><div className="p-4 sm:p-8"><CurriculumMedia shorts={false} books={books.map(b=>({title:b.title,slug:b.slug,pages:b.pages.map(p=>({title:p.title,slug:p.slug}))}))}/></div></section></main>;
}
