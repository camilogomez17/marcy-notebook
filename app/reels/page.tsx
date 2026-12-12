import Feed from "./feed";
import {books} from "@/lib/curriculum";
export default function Page(){return <Feed books={books.filter(b=>b.pages.length).map(b=>({title:b.title,slug:b.slug}))}/>;}
