"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
// Short, simplified melodic motifs from traditional and public-domain compositions.
// Eight synthesized instruments and three tempo presets; no third-party recordings.
const melodies: [string,string][] = [
 [
  "Ode to Joy",
  "E E F G G F E D C C D E E D D"
 ],
 [
  "Twinkle Twinkle Little Star",
  "C C G G A A G F F E E D D C"
 ],
 [
  "Frère Jacques",
  "C D E C C D E C E F G E F G"
 ],
 [
  "Mary Had a Little Lamb",
  "E D C D E E E D D D E G G"
 ],
 [
  "London Bridge",
  "G A G F E F G D E F E F G"
 ],
 [
  "Row Row Row Your Boat",
  "C C C D E E D E F G"
 ],
 [
  "Old MacDonald",
  "G G G D E E D B B A A G"
 ],
 [
  "Brahms Lullaby",
  "E E G E E G E G C5 B A A G"
 ],
 [
  "Amazing Grace",
  "G3 C E C E D C A3 G3 G3 C E C E D G"
 ],
 [
  "Auld Lang Syne",
  "G3 C C C E D C D E C C E G A"
 ],
 [
  "Greensleeves",
  "A3 C D E F E D B3 G3 A3 B3 C A3 A3"
 ],
 [
  "Für Elise",
  "E5 D#5 E5 D#5 E5 B D5 C5 A"
 ],
 [
  "Beethoven Fifth",
  "G G G Eb F F F D"
 ],
 [
  "Bach Minuet in G (Petzold)",
  "D5 G A B C5 D5 G G E5 C5 D5 E5 F#5 G5"
 ],
 [
  "When the Saints Go Marching In",
  "C E F G C E F G C E F G E C E D"
 ],
 [
  "Yankee Doodle",
  "C C D E C E D G3 C C D E C B3 G3"
 ],
 [
  "Jingle Bells",
  "E E E E E E E G C D E"
 ],
 [
  "Silent Night",
  "G A G E G A G E D5 D5 B C5 C5 G"
 ],
 [
  "Deck the Halls",
  "G F E D C D E C D E F D E D C"
 ],
 [
  "Joy to the World",
  "C5 B A G F E D C G A A B B C5"
 ],
 [
  "Scarborough Fair (traditional)",
  "A3 A3 E E B C5 B A C5 B G E"
 ],
 [
  "Oh Susanna",
  "C D E G G A G E C D E E D C D"
 ],
 [
  "Camptown Races",
  "G G E G A G E E D E D"
 ],
 [
  "My Bonnie Lies over the Ocean",
  "G3 E D C D C A3 G3 E D C C B3 C D"
 ],
 [
  "For He's a Jolly Good Fellow",
  "G3 C C C B3 C D C C B3 C D"
 ],
 [
  "Happy Birthday",
  "C C D C F E C C D C G F"
 ],
 [
  "Itsy Bitsy Spider",
  "G3 C C C D E E E D C D E C"
 ],
 [
  "Three Blind Mice",
  "E D C E D C G F F E G F F E"
 ],
 [
  "Hickory Dickory Dock",
  "G E E F D D C D E F G"
 ],
 [
  "Pop Goes the Weasel",
  "C C D D E G E C C D D E C"
 ],
 [
  "This Old Man",
  "G E G G E G A G F E D E F E D"
 ],
 [
  "Skip to My Lou",
  "E C E C G E G E F D F D"
 ],
 [
  "She'll Be Coming Round the Mountain",
  "G3 C C C C E G G G E C"
 ],
 [
  "Home on the Range",
  "G3 C C D E C D E F G"
 ],
 [
  "Oh My Darling Clementine",
  "G3 G3 G3 E3 C C C G3 G3 C E E D C"
 ],
 [
  "Red River Valley",
  "G3 C E E E D C D E C G3"
 ],
 [
  "My Country Tis of Thee",
  "C C D B3 C D E E F E D C"
 ],
 [
  "America the Beautiful",
  "G G E E G G D D E F G A"
 ],
 [
  "The Star-Spangled Banner",
  "G E C E G C5 E5 D5 C5 E F# G"
 ],
 [
  "Battle Hymn of the Republic",
  "C C C C C B3 C D E E E D C"
 ],
 [
  "Beautiful Dreamer",
  "G E E D C D E G E D C"
 ],
 [
  "Jeanie with the Light Brown Hair",
  "G E F G C5 B A G E"
 ],
 [
  "My Old Kentucky Home",
  "C E G G A G E C D E"
 ],
 [
  "Home Sweet Home",
  "G3 C C E D C D E F E D"
 ],
 [
  "The Last Rose of Summer",
  "G3 C E G E D C D E C"
 ],
 [
  "Danny Boy (Londonderry Air)",
  "C D E F E F A G E C D E"
 ],
 [
  "Loch Lomond",
  "G3 C C D E G E D C D E"
 ],
 [
  "The Skye Boat Song",
  "G3 C E G E C G3 A3 C D"
 ],
 [
  "The Ash Grove",
  "G3 C E G C5 B A G F E D"
 ],
 [
  "The Water Is Wide",
  "C E F G G A G E F E D C"
 ],
 [
  "Shenandoah",
  "G3 C C C D E F E D C D"
 ],
 [
  "Wayfaring Stranger",
  "A3 A3 C D E E D C A3"
 ],
 [
  "Swing Low Sweet Chariot",
  "G E G E C E D C"
 ],
 [
  "Nobody Knows the Trouble I've Seen",
  "G E G A G E D C"
 ],
 [
  "Go Down Moses",
  "A3 A3 E E D C B3 A3"
 ],
 [
  "Sometimes I Feel Like a Motherless Child",
  "A3 C D E D C A3 G3"
 ],
 [
  "Michael Row the Boat Ashore",
  "C E G E G A G E"
 ],
 [
  "Down by the Riverside",
  "G3 C C C E G G E C"
 ],
 [
  "Rock of Ages",
  "C C E G G F E D C"
 ],
 [
  "Holy Holy Holy (Nicaea)",
  "C C E E G G A A A G E"
 ],
 [
  "Abide with Me",
  "E E D C D G F E D C"
 ],
 [
  "Nearer My God to Thee (Bethany)",
  "G E D C D E F E D"
 ],
 [
  "What a Friend We Have in Jesus",
  "G G A G E C C D E"
 ],
 [
  "Jesus Loves Me",
  "G E E D E G G G A A G E"
 ],
 [
  "Onward Christian Soldiers",
  "G3 C C C D E E E F G"
 ],
 [
  "All Creatures of Our God and King",
  "C C D E C E F G"
 ],
 [
  "Doxology (Old Hundredth)",
  "C C B3 A3 G3 C D E E D C"
 ],
 [
  "Hark the Herald Angels Sing",
  "C F F E F A A G C5 C5 C5 Bb A"
 ],
 [
  "O Come All Ye Faithful",
  "G3 G3 D G3 A3 D E A3 D"
 ],
 [
  "O Christmas Tree",
  "G3 C C C D E E E D E F B3 D C"
 ],
 [
  "We Wish You a Merry Christmas",
  "G3 C C D C B3 A3 A3 D D E D C B3"
 ],
 [
  "The First Noel",
  "E D C D E F G A B A G"
 ],
 [
  "God Rest Ye Merry Gentlemen",
  "A3 A3 E E D C B3 A3 G3 A3 B3 C D E"
 ],
 [
  "Good King Wenceslas",
  "G G G A G G D E D E F# G"
 ],
 [
  "Away in a Manger (Mueller)",
  "G C5 C5 B A A G E D C"
 ],
 [
  "O Little Town of Bethlehem (St Louis)",
  "E E E D E G G F E D"
 ],
 [
  "Carol of the Bells (Shchedryk)",
  "G F# G E G F# G E"
 ],
 [
  "Up on the Housetop",
  "G G E F G C5 A G E C"
 ],
 [
  "Jolly Old Saint Nicholas",
  "E E E E D D D D C E G E"
 ],
 [
  "Angels We Have Heard on High",
  "E E E G G F E F G E D C"
 ],
 [
  "We Three Kings",
  "E D C B3 A3 B3 C B3 A3"
 ],
 [
  "O Holy Night",
  "C E G G A A F A C5"
 ],
 [
  "La Marseillaise",
  "G3 G3 G3 C C D D G E C"
 ],
 [
  "Rule Britannia",
  "C C C D E F G G A G"
 ],
 [
  "Waltzing Matilda",
  "G3 C C C E G G E C"
 ],
 [
  "Funiculì Funiculà",
  "G G G A G E G G A G"
 ],
 [
  "Santa Lucia",
  "G E G E D C D E F G"
 ],
 [
  "La Cucaracha",
  "C C C F A C C C F A"
 ],
 [
  "Cielito Lindo",
  "G E C E G E C E G A G F E"
 ],
 [
  "Hava Nagila",
  "E E G# G# A A G# F E"
 ],
 [
  "Korobeiniki",
  "E5 B C5 D5 C5 B A A C5 E5 D5 C5"
 ],
 [
  "Kalinka",
  "E E F E D C B3 C D E"
 ],
 [
  "Song of the Volga Boatmen",
  "A3 E E D C B3 A3"
 ],
 [
  "Sakura Sakura",
  "A A B A A B A B C5 B A B A F"
 ],
 [
  "Arirang",
  "G A G E G A G E D E G"
 ],
 [
  "Aloha Oe",
  "G E C E G A G E D C"
 ],
 [
  "Can Can (Offenbach)",
  "G E F D C B3 A3 G3 G3 A3 B3 C"
 ],
 [
  "William Tell Overture (Rossini)",
  "G3 G3 G3 C C C G3 C E G"
 ],
 [
  "Eine kleine Nachtmusik",
  "G3 D G3 D G3 D G B G B G"
 ],
 [
  "Mozart Turkish March",
  "B A G# A C5 D5 C5 B C5 E5"
 ]
];
const instruments=[
 {name:"Grand piano",partials:[1,.55,.26,.12,.06],attack:.008,decay:1.2,sustain:false,vibrato:0},
 {name:"Acoustic guitar",partials:[1,.65,.38,.19,.09],attack:.005,decay:.85,sustain:false,vibrato:0},
 {name:"Violin",partials:[1,.72,.48,.33,.22,.15],attack:.09,decay:1,sustain:true,vibrato:.006},
 {name:"Cello",partials:[1,.8,.36,.18,.1],attack:.12,decay:1,sustain:true,vibrato:.004},
 {name:"Harp",partials:[1,.32,.12,.05],attack:.005,decay:1.6,sustain:false,vibrato:0},
 {name:"Flute",partials:[1,.12,.06,.02],attack:.06,decay:1,sustain:true,vibrato:.003},
 {name:"Classical guitar",partials:[1,.4,.2,.08],attack:.009,decay:.7,sustain:false,vibrato:0},
 {name:"Music box",partials:[1,.08,.24,.04,.12],attack:.003,decay:1.5,sustain:false,vibrato:0}
];
const speeds=[.75,1,1.25];
const library=melodies.map(([title,notes])=>({title,notes:notes.split(" ")}));
function frequency(token:string,shift:number){
 const m=/^([A-G])([#b]?)([0-9]?)$/.exec(token);
 if(!m)return 0;
 const pitch:Record<string,number>={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
 const midi=(Number(m[3]||4)+1)*12+pitch[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+shift;
 return 440*2**((midi-69)/12);
}
function shuffledTracks(){const ids=melodies.map((_,i)=>i);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}return ids;}
function playBackground(ctx:AudioContext,instrumentIndex:number,track:number,speed:number){
 const start=ctx.currentTime;
 const master=ctx.createGain();master.connect(ctx.destination);
 master.gain.setValueAtTime(0,start);master.gain.linearRampToValueAtTime(.6,start+.6);master.gain.setValueAtTime(.6,start+13);master.gain.linearRampToValueAtTime(0,start+15);
 const instrument=instruments[instrumentIndex];
 const song=library[track]??library[0];
 const beat=.46/speed;
 const nodes:OscillatorNode[]=[];
 const real=new Float32Array(instrument.partials.length+1);
 const imag=new Float32Array([0,...instrument.partials]);
 const wave=ctx.createPeriodicWave(real,imag);
 for(let i=0;i*beat<15;i++){
  const t=start+i*beat;
  const hz=frequency(song.notes[i%song.notes.length],instrumentIndex===3?-12:0);
  const end=Math.min(start+15,t+(instrument.sustain?beat*.98:Math.max(beat,instrument.decay)));
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.setPeriodicWave(wave);osc.frequency.value=hz;
  const attack=Math.min(instrument.attack,(end-t)/4);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.20,t+attack);
  if(instrument.sustain)gain.gain.setValueAtTime(.16,Math.max(t+attack,end-.08));
  gain.gain.exponentialRampToValueAtTime(.0001,end);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(end);nodes.push(osc);
  if(instrument.vibrato){const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=5.2;depth.gain.value=hz*instrument.vibrato;lfo.connect(depth);depth.connect(osc.frequency);lfo.start(t);lfo.stop(end);nodes.push(lfo);}
 }
 return ()=>{master.disconnect();for(const n of nodes){try{n.stop();}catch{}}};
}
type Book={title:string;slug:string};
type Reel={id:string;title:string;heading:string;text:string;slug:string};
export default function Feed({books}:{books:Book[]}){
 const [category,setCategory]=useState(Math.max(0,books.findIndex(b=>b.slug==="python")));
 const [reel,setReel]=useState<Reel|null>(null);
 const [count,setCount]=useState(0);
 const [muted,setMuted]=useState(true);
 const [music,setMusic]=useState(false);
 const [style,setStyle]=useState(0);
 const [speed,setSpeed]=useState(1);
 const [track,setTrack]=useState(0);
 const tracks=useRef<number[]>([]);
 const lastTrack=useRef(-1);
 const audio=useRef<AudioContext|null>(null);
 const sequence=useRef(-1);
 useEffect(()=>()=>{void audio.current?.close();audio.current=null;},[]);
 useEffect(()=>{if(!music||!reel||!audio.current)return;return playBackground(audio.current,style,track,speed);},[music,reel,style,track,speed]);
 const [speechAvailable,setSpeechAvailable]=useState(false);
 useEffect(()=>{setSpeechAvailable("speechSynthesis" in window);},[]);

 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 useEffect(()=>{if(!speechAvailable)return;const speech=window.speechSynthesis;speech.cancel();if(!muted&&reel&&!loading){const utterance=new SpeechSynthesisUtterance(reel.text);utterance.lang="en-US";utterance.volume=.8;speech.speak(utterance);}return()=>speech.cancel();},[muted,reel,loading,speechAvailable]);
 const seen=useRef<Record<string,string[]>>({});
 const request=useRef(0);
 const touch=useRef<{x:number;y:number}|null>(null);
 const wheel=useRef(0);
 const tabs=useRef<HTMLDivElement>(null);
 const book=books[category];
 async function next(index:number){
  const b=books[index];if(!b)return;
  const token=++request.current;setLoading(true);setError("");setCount(0);setReel(null);
  try{
   const q=new URLSearchParams({book:b.slug,exclude:(seen.current[b.slug]??[]).slice(-80).join(",")});
   const res=await fetch("/api/reels?"+q,{cache:"no-store"});if(!res.ok)throw Error("No reel available");
   const data:Reel=await res.json();if(token!==request.current)return;
   seen.current[b.slug]=[...(seen.current[b.slug]??[]),data.id].slice(-80);const instrumentIndex=++sequence.current%instruments.length;setStyle(instrumentIndex);setSpeed(["Violin","Cello"].includes(instruments[instrumentIndex].name)?1.25:speeds[Math.floor(Math.random()*speeds.length)]);if(!tracks.current.length){tracks.current=shuffledTracks();if(tracks.current[tracks.current.length-1]===lastTrack.current){const a=tracks.current;[a[0],a[a.length-1]]=[a[a.length-1],a[0]];}}const chosen=tracks.current.pop()!;lastTrack.current=chosen;setTrack(chosen);setReel(data);
  }catch{if(token===request.current)setError("Unable to load a reel. Try again.");}
  finally{if(token===request.current)setLoading(false);}
 }
 useEffect(()=>{void next(category);tabs.current?.children[category]?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});return()=>{request.current++;};},[category]);
 useEffect(()=>{if(!reel)return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setCount(reel.text.length);return;}const t=window.setInterval(()=>setCount(n=>Math.min(n+2,reel.text.length)),28);return()=>window.clearInterval(t);},[reel]);
 function switchBook(delta:number){setCategory(i=>Math.max(0,Math.min(books.length-1,i+delta)));}
 return <main className="relative flex h-[100dvh] flex-col overflow-hidden bg-black text-white">
 <header className="z-10 flex items-center gap-3 px-4 py-3"><Link href="/" aria-label="Return to desktop" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red-400 text-black">×</Link><div ref={tabs} className="flex min-w-0 flex-1 gap-5 overflow-x-auto [scrollbar-width:none]" role="tablist">{books.map((b,i)=><button key={b.slug} role="tab" aria-selected={i===category} onClick={()=>setCategory(i)} className={"shrink-0 border-b-2 pb-2 text-sm "+(i===category?"border-white font-semibold":"border-transparent text-neutral-500")}>{b.title}</button>)}</div>{speechAvailable&&<button type="button" aria-label={muted?"Unmute narration":"Mute narration"} aria-pressed={!muted} onClick={()=>{if(!muted)window.speechSynthesis.cancel();setMuted(m=>!m);}} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>{muted?<path d="m16 9 6 6m0-6-6 6"/>:<><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 5a9 9 0 0 1 0 14"/></>}</svg></button>}<button type="button" aria-label={music?"Mute background music":"Unmute background music"} aria-pressed={music} title={library[track].title+" — "+instruments[style].name+" · "+speed+"×"} onClick={()=>{if(music){setMusic(false);return;}try{audio.current??=new AudioContext();void audio.current.resume().then(()=>setMusic(true)).catch(()=>{});}catch{}}} className={"grid h-9 w-9 shrink-0 place-items-center rounded-full "+(music?"bg-white/20":"bg-white/10 text-neutral-500")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>{!music&&<path d="M3 3l18 18"/>}</svg></button></header>
 <div tabIndex={0} aria-label="Learning reel. Swipe up for another reel or sideways to change book." className="relative mx-auto flex min-h-0 w-full max-w-lg flex-1 touch-none flex-col justify-center px-7 pb-20 pt-4 outline-none" onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{const start=touch.current;touch.current=null;if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.max(Math.abs(dx),Math.abs(dy))<45)return;if(Math.abs(dx)>Math.abs(dy))switchBook(dx<0?1:-1);else if(!loading)void next(category);}} onWheel={e=>{if(Date.now()-wheel.current<700||Math.max(Math.abs(e.deltaX),Math.abs(e.deltaY))<15)return;wheel.current=Date.now();if(Math.abs(e.deltaX)>Math.abs(e.deltaY))switchBook(e.deltaX>0?1:-1);else if(!loading)void next(category);}} onKeyDown={e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();if(e.key==="ArrowLeft"||e.key==="ArrowRight")switchBook(e.key==="ArrowRight"?1:-1);else if(!loading)void next(category);}}}>
 {loading?<p className="text-center text-sm text-neutral-400">Loading lesson…</p>:error?<button onClick={()=>void next(category)} className="text-center text-sm">{error}</button>:reel&&<><span className="mb-3 text-xs uppercase tracking-widest text-green-300">{book?.title}</span><h1 className="mb-2 text-xl font-semibold">{reel.title}</h1>{reel.heading!==reel.title&&<h2 className="mb-4 text-sm text-neutral-400">{reel.heading}</h2>}<div className="min-h-32 whitespace-pre-wrap break-words font-mono text-sm leading-relaxed sm:text-base">{reel.text.slice(0,count)}{count<reel.text.length&&<span className="text-green-400">▍</span>}</div><footer className="absolute inset-x-7 bottom-8"><Link href={"/learn/"+reel.slug} className="text-sm text-neutral-300 underline">Read full lesson</Link><div className="mt-4 h-0.5 bg-white/10"><div className="h-full bg-white/60" style={{width:count/reel.text.length*100+"%"}}/></div></footer></>}
 </div><button disabled={loading} onClick={()=>void next(category)} aria-label="Next reel" className="absolute bottom-4 right-4 rounded-full bg-white/10 p-3 disabled:opacity-30">↓</button>
 </main>;
}
