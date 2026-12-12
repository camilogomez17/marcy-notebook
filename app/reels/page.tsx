import Feed from "./feed";
import {books,readLesson} from "@/lib/curriculum";

export default function Page(){
 const reels=books.filter(b=>b.slug==="python"||b.slug==="javascript").flatMap(b=>b.pages.flatMap(p=>{
 const body=(readLesson(p)??"").replace(/^---\s*\n[\s\S]*?\n---\s*\n/,"").replace(/```[\s\S]*?```/g,"").replace(/<!--[^]*?-->/g,"");
 const paragraphs=body.split(/\n\s*\n/).map(s=>s.trim()).filter(s=>s.length>=70&&!/^(#|>|\||[-*]\s|\d+\.\s|\{%|!\[|<)/.test(s));
 return paragraphs.slice(0,3).map((s,i)=>{
 const plain=s.replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[*_`]/g,"").replace(/\s+/g," ").trim();
 const sentences=plain.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)??[plain];
 let excerpt="";for(const sentence of sentences){if((excerpt+sentence).length>420)break;excerpt+=sentence;}
 const content=excerpt.trim()||plain.slice(0,400).replace(/\s+\S*$/,"")+"…";
 return {id:p.slug+"-"+i,title:p.title,slug:p.slug,language:b.slug==="python"?"Python":"JavaScript",text:content};
 }).filter(r=>r.text.length>=60);
 }));
 return <Feed reels={reels}/>;
}
