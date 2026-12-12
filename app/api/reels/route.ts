import {NextResponse} from "next/server";
import {books,readLesson} from "@/lib/curriculum";

export async function GET(request:Request){
 const params=new URL(request.url).searchParams;
 const book=books.find(b=>b.slug===params.get("book"));
 if(!book)return NextResponse.json({error:"Unknown book"},{status:404});
 const excluded=new Set((params.get("exclude")??"").split(","));
 const candidates:{id:string;title:string;heading:string;text:string;slug:string}[]=[];
 for(const p of book.pages){
  const body=(readLesson(p)??"").replace(/^---\s*\n[\s\S]*?\n---\s*\n/,"").replace(/```[\s\S]*?```/g,"\n\n").replace(/<!--[^]*?-->/g,"");
  let heading=p.title;let index=0;
  for(const block of body.split(/\n(?=#{1,6}\s)|\n\s*\n/)){
   const raw=block.trim();const h=raw.match(/^#{1,6}\s+([^\n]+)/);
   if(h){heading=h[1];continue;}
   if(!raw||/^(>|\||[-*]\s|\d+\.\s|\{%|!\[|<)/.test(raw))continue;
   const plain=raw.replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[*`]/g,"").replace(/\s+/g," ").trim();
   if(plain.length<60)continue;
   const sentences=plain.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)??[plain];
   let chunk="";
   const emit=()=>{if(chunk.trim().length>=60)candidates.push({id:p.slug+"-"+index++,title:p.title,heading,text:chunk.trim(),slug:p.slug});chunk="";};
   for(const sentence of sentences){if(sentence.length>500){emit();continue;}if((chunk+sentence).length>500)emit();chunk+=sentence;}emit();
  }
 }
 const fresh=candidates.filter(c=>!excluded.has(c.id));const pool=fresh.length?fresh:candidates;
 if(!pool.length)return NextResponse.json({error:"No readable chunks"},{status:404});
 return NextResponse.json(pool[Math.floor(Math.random()*pool.length)],{headers:{"Cache-Control":"no-store"}});
}
